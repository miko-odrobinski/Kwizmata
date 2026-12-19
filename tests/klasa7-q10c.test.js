// Niezależna kontrola generatorów Q10c: odpowiedź wyliczana wyłącznie z treści
// pytania, własnym parserem i arytmetyką (bez Ulamek i funkcji z generatorów).

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { utworzLosowanie } from '../public/js/rdzen/losowanie.js';
import { utworzPytanie, dobierzPytania } from '../public/js/rdzen/silnik.js';
import { GENERATORY, generatoryZProgramu } from '../public/js/generatory/rejestr.js';

const DZIALY = ['procenty', 'algebra', 'rownania', 'proporcje'];
const NOWE = GENERATORY.filter((g) => /^kl7\.(procenty|algebra|rownania|proporcje)\./.test(g.id));
const program = JSON.parse(readFileSync(new URL('../public/data/program.json', import.meta.url), 'utf8'));
const SEEDY = 1500;

// --- Liczby wymierne ---
const nwd = (a, b) => (b ? nwd(b, a % b) : a < 0n ? -a : a);
const q = (l, m = 1n) => {
  let [a, b] = [BigInt(l), BigInt(m)];
  assert.ok(b !== 0n, 'dzielenie przez zero');
  if (b < 0n) [a, b] = [-a, -b];
  const d = nwd(a, b) || 1n;
  return { l: a / d, m: b / d };
};
const add = (x, y) => q(x.l * y.m + y.l * x.m, x.m * y.m);
const sub = (x, y) => q(x.l * y.m - y.l * x.m, x.m * y.m);
const mul = (x, y) => q(x.l * y.l, x.m * y.m);
const div = (x, y) => q(x.l * y.m, x.m * y.l);
const eq = (x, y) => x.l === y.l && x.m === y.m;
const abs = (x) => (x.l < 0n ? q(-x.l, x.m) : x);
const sto = q(100);
const proc = (p, n) => div(mul(p, n), sto);

// --- Parser: liczby (także mieszane), litery, ² ³, mnożenie domyślne ---
const TOKEN = /\d+ \d+\/\d+|\d{1,3}(?: \d{3})+(?:,\d+)?|\d+(?:,\d+)?|[a-zA-Z]|[()+−·:/²³]/g;
function parsuj(napis) {
  const t = napis.match(TOKEN) ?? [];
  assert.equal(t.join('').replace(/ /g, ''), napis.replace(/ /g, ''), `nierozpoznane: ${napis}`);
  let i = 0;
  const liczba = (s) => {
    const m = /^(\d+) (\d+)\/(\d+)$/.exec(s);
    if (m) return q(BigInt(m[1]) * BigInt(m[3]) + BigInt(m[2]), BigInt(m[3]));
    const [c, r = ''] = s.replace(/ /g, '').split(',');
    return q(BigInt(c + r), 10n ** BigInt(r.length));
  };
  const atom = () => {
    const s = t[i++];
    let w;
    if (s === '(') {
      const v = suma();
      assert.equal(t[i++], ')', napis);
      w = v;
    } else if (/^[a-zA-Z]$/.test(s)) {
      w = (e) => { assert.ok(e[s], `brak wartości ${s} w ${napis}`); return e[s]; };
    } else {
      assert.match(s ?? '', /^\d/, napis);
      const v = liczba(s);
      w = () => v;
    }
    while (t[i] === '²' || t[i] === '³') {
      const [baza, n] = [w, t[i++] === '²' ? 2 : 3];
      w = (e) => Array.from({ length: n }).reduce((acc) => mul(acc, baza(e)), q(1));
    }
    return w;
  };
  const czlon = () => {
    let w = atom();
    // "3x", "2(x + 1)", "(x + 1)(x − 2)".
    while (t[i] === '(' || /^[a-zA-Z]$/.test(t[i] ?? '')) {
      const [a, b] = [w, atom()];
      w = (e) => mul(a(e), b(e));
    }
    return w;
  };
  const czynnik = () => {
    if (t[i] !== '−') return czlon();
    i++;
    const v = czynnik();
    return (e) => sub(q(0), v(e));
  };
  const iloczyn = () => {
    let w = czynnik();
    while (['·', ':', '/'].includes(t[i])) {
      const [op, a, b] = [t[i++], w, czynnik()];
      w = op === '·' ? (e) => mul(a(e), b(e)) : (e) => div(a(e), b(e));
    }
    return w;
  };
  function suma() {
    let w = iloczyn();
    while (t[i] === '+' || t[i] === '−') {
      const [op, a, b] = [t[i++], w, iloczyn()];
      w = op === '+' ? (e) => add(a(e), b(e)) : (e) => sub(a(e), b(e));
    }
    return w;
  }
  const wynik = suma();
  assert.equal(i, t.length, napis);
  return wynik;
}
const W = (s, e = {}) => parsuj(s)(e);
const N = (s) => W(s.replace(/ (zł|cm²|cm|kg|km|mm|m\/s|dag|g|l|m|osób|osoby|sztuk|sztuki)$/, '').replace(/%$/, ''));
const liczbaT = (v) => (o) => eq(N(o), v);

// Równoważność wyrażeń: zgodność w wielu punktach.
const LITERY = 'abcdhmnrstvxyzPVLSKFC'.split('');
const PUNKTY = Array.from({ length: 6 }, (_, k) => Object.fromEntries(LITERY.map((z, j) => [z, q(BigInt((j + 2) * (k + 3) * 7 + j * j + 11), BigInt(2 * k + 1))])));
const rowne = (f, g) => PUNKTY.every((e) => eq(f(e), g(e)));
const tozsame = (oczekiwane) => (o) => rowne(parsuj(o), oczekiwane);
const wyr = (s) => tozsame(parsuj(s));

// --- Równania ---
const strony = (r) => r.split(' = ').map(parsuj);
const spelnia = (r, x, litera = 'x') => { const [L, P] = strony(r); return eq(L({ [litera]: x }), P({ [litera]: x })); };
function rozwiaz(r) {
  const [L, P] = strony(r);
  const f = (v) => sub(L({ x: q(v) }), P({ x: q(v) }));
  const [f0, f1] = [f(0), f(1)];
  const k = sub(f1, f0);
  assert.ok(k.l !== 0n, r);
  assert.ok(eq(f(7), add(f0, mul(k, q(7)))), `nie jest liniowe: ${r}`);
  return div(sub(q(0), f0), k);
}
const calkowite = (s) => s.match(/\d+/g).map((x) => q(x));
// Liczba naturalna spełniająca warunek (jedyna w zakresie).
function jedyna(warunek, max = 20000) {
  const t = [];
  for (let k = 1; k <= max; k++) if (warunek(k)) t.push(k);
  assert.equal(t.length, 1);
  return liczbaT(q(t[0]));
}
const D = (s) => Number(s.replace(/ /g, ''));

const paryT = (o) => [...o.matchAll(/\(([\d ]+); ([\d ,]+)\)/g)].map((m) => [N(m[1]), N(m[2])]);
const stalyIloraz = (o) => paryT(o).every(([x, y], _, t) => eq(div(y, x), div(t[0][1], t[0][0])));
const PROPORCJE = /obwód kwadratu|koszt jabłek|droga i czas przy stałej|obwód trójkąta|masa gwoździ|szerokości 5 cm|drukarki o stałej|koszt paliwa|jednakowych książek|po jednej cenie/;

// Opis sposobu przekształcenia wzoru wykonany na liczbach.
const WZORY = ['P = a · b', 's = v · t', 'L = 4 · a', 'm = d · V', 'y = x + b', 'v = s/t', 'L = 2a + 2b', 'P = a · h/2',
  'y = ax + b', 'L = 2a + b', 'V = a · b · c', 'P = (a + b) · h/2', 'F = 9C/5 + 32', 'K = s + c · n',
  'P = 2(ab + bc + ac)', 'S = (a + b + c)/3'];
// Punkt spełniający wzór: losowe wartości po prawej, lewa strona wyliczona.
function punkty(wzor) {
  const [lewa, prawa] = wzor.split(' = ');
  return PUNKTY.map((e) => ({ ...e, [lewa]: W(prawa, e) }));
}
const przeksztalcony = (wzor, co) => (o) => {
  assert.ok(o.startsWith(`${co} = `), o);
  const f = parsuj(o.slice(co.length + 3));
  return punkty(wzor).every((e) => eq(f(e), e[co]));
};
const SPOSOBY = {
  'P = a · b|a': 'Obie strony dzielimy przez b', 's = v · t|t': 'Obie strony dzielimy przez v', 'L = 4 · a|a': 'Obie strony dzielimy przez 4',
  'm = d · V|V': 'Obie strony dzielimy przez d', 'y = x + b|x': 'Od obu stron odejmujemy b', 'v = s/t|s': 'Obie strony mnożymy przez t',
  'L = 2a + 2b|a': 'Odejmujemy 2b, a potem dzielimy przez 2', 'P = a · h/2|h': 'Mnożymy przez 2, a potem dzielimy przez a',
  'v = s/t|t': 'Mnożymy przez t, a potem dzielimy przez v', 'y = ax + b|x': 'Odejmujemy b, a potem dzielimy przez a',
  'L = 2a + b|a': 'Odejmujemy b, a potem dzielimy przez 2', 'V = a · b · c|c': 'Obie strony dzielimy przez a · b',
  'P = (a + b) · h/2|h': 'Mnożymy przez 2, a potem dzielimy przez a + b', 'P = (a + b) · h/2|a': 'Mnożymy przez 2, dzielimy przez h i odejmujemy b',
  'F = 9C/5 + 32|C': 'Odejmujemy 32, mnożymy przez 5 i dzielimy przez 9', 'K = s + c · n|n': 'Odejmujemy s, a potem dzielimy przez c',
  'P = 2(ab + bc + ac)|c': 'Grupujemy wyrazy z c, odejmujemy 2ab i dzielimy przez 2a + 2b', 'S = (a + b + c)/3|c': 'Mnożymy przez 3, a potem odejmujemy a i b',
};

const litery = (jednomian) => [...jednomian.replace(/^−?\d*/, '').matchAll(/([a-z])(²|³)?/g)]
  .flatMap(([, z, n]) => Array(n === '²' ? 2 : n === '³' ? 3 : 1).fill(z)).sort().join('');
const wspolczynnik = (j) => { const m = /^(−)?(\d+)?/.exec(j); return q(BigInt(m[2] ?? 1) * (m[1] ? -1n : 1n)); };
const dane = (s) => Object.fromEntries(s.split(/, | i /).map((x) => { const [n, v] = x.split(' = '); return [n, W(v)]; }));

const PROC = '([\\d ,]+)%';
const L = '([\\d ]+(?:,\\d+)?)';
const re = (s) => new RegExp(`^${s}$`);

// Wzorzec treści → predykat poprawnej odpowiedzi.
const REGULY = [
  // Procenty
  [re(`Ile to jest ${PROC} liczby ${L}\\?`), ([, p, n]) => liczbaT(proc(N(p), N(n)))],
  [re(`${PROC} pewnej liczby to ${L}\\. Jaka to liczba\\?`), ([, p, w]) => liczbaT(div(mul(N(w), sto), N(p)))],
  [re(`.+ zaplanowała na ten miesiąc ${L} .+, a wykonała ${PROC} planu\\. .+`), ([, n, p]) => liczbaT(proc(N(p), N(n)))],
  [re(`.+ zawiera ${PROC} .+\\. Porcja zawiera ${L} g .+\\. Ile gramów waży cała porcja\\?`), ([, p, w]) => liczbaT(div(mul(N(w), sto), N(p)))],
  [re(`Ile to jest ${PROC} z ${PROC} liczby ${L}\\?`), ([, p, r, n]) => liczbaT(proc(N(p), proc(N(r), N(n))))],
  [re(`O ile różnią się liczby: ${PROC} liczby ${L} oraz ${PROC} liczby ${L}\\?`), ([, p, n, r, m]) => liczbaT(abs(sub(proc(N(p), N(n)), proc(N(r), N(m)))))],
  [re(`Jakim procentem liczby ${L} jest liczba ${L}\\?`), ([, b, a]) => liczbaT(div(mul(N(a), sto), N(b)))],
  [re(`.+ liczba wszystkich .+ to ${L}, a .+ to ${L}\\. Jaki procent \\S+ (nie należy|należy) do tej grupy\\?`), ([, n, k, czy]) => {
    const u = div(mul(N(k), sto), N(n));
    return liczbaT(czy === 'należy' ? u : sub(sto, u));
  }],
  [re(`Rozpuszczono ${L} g soli w ${L} g wody\\. .+`), ([, s, w]) => liczbaT(div(mul(N(s), sto), add(N(s), N(w))))],
  [re(`O ile procent liczba ${L} jest (większa|mniejsza) od liczby ${L}\\?`), ([, x, k, b]) => {
    const d = k === 'większa' ? sub(N(x), N(b)) : sub(N(b), N(x));
    assert.ok(d.l > 0n);
    return liczbaT(div(mul(d, sto), N(b)));
  }],
  [re(`Jaki procent wielkości ${L} (m|kg|h|zł) stanowi wielkość ${L} (cm|dag|min|gr)\\?`), ([, a, duza, b]) => liczbaT(div(mul(N(b), sto), mul(N(a), q({ m: 100, kg: 100, h: 60, zł: 100 }[duza]))))],
  [re(`.+ zmieniła się z ${L} na ${L} .+\\. O ile procent (wzrosła|zmalała)\\?`), ([, a, b, k]) => {
    const d = k === 'wzrosła' ? sub(N(b), N(a)) : sub(N(a), N(b));
    assert.ok(d.l > 0n);
    return liczbaT(div(mul(d, sto), N(a)));
  }],
  [re(`.+ \\(początkowo ${L} .+\\) (wzrosła|zmalała) o (\\d+)%\\. (Ile wynosi po tej zmianie|Jak duża była ta zmiana)\\?`), ([, n, k, p, co]) => {
    const d = proc(q(p), N(n));
    return liczbaT(co.startsWith('Jak') ? d : (k === 'wzrosła' ? add : sub)(N(n), d));
  }],
  [re(`.+? (wzrosła|zmalała) o (\\d+)% i teraz wynosi ${L} .+\\. Ile wynosiła przed zmianą\\?`), ([, k, p, po]) => liczbaT(div(mul(N(po), sto), q(100 + (k === 'wzrosła' ? 1 : -1) * p)))],
  [re(`.+ \\(początkowo ${L} .+\\) najpierw (wzrosła|zmalała) o (\\d+)%, a potem (wzrosła|zmalała) o (\\d+)%\\. Ile wynosi po obu zmianach\\?`), ([, n, k, p, m, r]) => {
    const po = proc(q(100 + (k === 'wzrosła' ? 1 : -1) * p), N(n));
    return liczbaT(proc(q(100 + (m === 'wzrosła' ? 1 : -1) * r), po));
  }],
  [re('.+ najpierw (wzrosła|zmalała) o (\\d+)%, a potem (wzrosła|zmalała) o (\\d+)%\\. Jak zmieniła się łącznie .+'), ([, k, p, m, r]) => {
    const d = sub(proc(q(100 + (m === 'wzrosła' ? 1 : -1) * r), q(100 + (k === 'wzrosła' ? 1 : -1) * p)), sto);
    return (o) => {
      const [, znak, ile] = /^(wzrosła|zmalała) o ([\d,]+)%$/.exec(o);
      return eq(znak === 'wzrosła' ? N(ile) : sub(q(0), N(ile)), d);
    };
  }],
  [re(`.+ najpierw (wzrosła|zmalała) o (\\d+)%, potem (wzrosła|zmalała) o (\\d+)% i teraz wynosi ${L} .+\\. Ile wynosiła na początku\\?`), ([, k, p, m, r, w]) => liczbaT(
    div(mul(N(w), q(10000)), q((100 + (k === 'wzrosła' ? 1 : -1) * p) * (100 + (m === 'wzrosła' ? 1 : -1) * r))),
  )],
  [re('Do banku wpłacono ([\\d ]+) zł na lokatę z oprocentowaniem (\\d+)% .+ po 2 latach\\?'), ([, k, s]) => liczbaT(div(mul(N(k), q((100 + Number(s)) ** 2)), q(10000)))],
  [re('Kupiono (\\d+) .+ po (\\d+) zł\\. Od całej kwoty udzielono (\\d+)% rabatu\\. Zapłacono, dając ([\\d ]+) zł\\. .+'), ([, n, c, r, b]) => liczbaT(sub(N(b), proc(q(100 - r), q(n * c))))],

  // Jednomiany i sumy algebraiczne
  [re('Jaki jest współczynnik liczbowy jednomianu (.+?)( po uporządkowaniu)?\\?'), ([, j]) => liczbaT(W(j, Object.fromEntries(LITERY.map((z) => [z, q(1)]))))],
  [re('Który jednomian jest podobny do jednomianu (.+)\\?'), ([, j]) => (o) => litery(o) === litery(j) && wspolczynnik(o).l !== 0n],
  [re('Uporządkuj jednomian: (.+)\\.'), ([, j]) => wyr(j)],
  [re('Zredukuj wyrazy podobne: (.+)\\.'), ([, s]) => wyr(s)],
  [re('Zredukuj wyrazy podobne w sumie (.+) i podaj sumę współczynników .+'), ([, s]) => liczbaT(W(s, Object.fromEntries(LITERY.map((z) => [z, q(1)]))))],
  [re('Wykonaj (?:działanie|mnożenie): (.+)\\.'), ([, s]) => wyr(s)],
  [re('Usuń nawiasy i zredukuj wyrazy podobne: (.+)\\.'), ([, s]) => wyr(s)],
  [re('Jaką sumę algebraiczną trzeba dodać do \\((.+?)\\), aby otrzymać \\((.+)\\)\\?'), ([, a, b]) => wyr(`(${b}) − (${a})`)],
  [re('Oblicz wartość wyrażenia (.+?) dla (.+)\\.'), ([, s, d]) => liczbaT(W(s, dane(d)))],
  [re('Uprość wyrażenie (.+), a potem oblicz jego wartość dla x = (.+)\\.'), ([, s, x]) => liczbaT(W(s, { x: W(x) }))],

  // Rozwiązania zapisane wyrażeniami
  [re('Krótszy bok prostokąta ma x cm, a dłuższy (.+) cm\\. .+'), ([, b]) => wyr(`2(x + ${b})`)],
  [re('.+ ma teraz x lat, a .+ jest o (\\d+) (?:rok|lata|lat) starszy\\. .+ za (\\d+) (?:rok|lata|lat)\\?'), ([, k, m]) => wyr(`(x + ${m}) + (x + ${k} + ${m})`)],
  [re('.+ ma teraz x lat, a .+ jest o (\\d+) (?:rok|lata|lat) starszy\\. Które wyrażenie opisuje sumę ich lat teraz\\?'), ([, k]) => wyr(`x + (x + ${k})`)],
  [re('Klasa uzbierała x zł\\. Kupiono (\\d+) .+ po (\\d+) zł\\. .+'), ([, n, c]) => wyr(`x − ${n} · ${c}`)],
  [re('Jeden bilet kosztował x zł\\. Jego cenę (podniesiono|obniżono) o (\\d+)%\\. .+kupiono (\\d+) .+?(?: i jeden program za (\\d+) zł)?\\. Które .+'), ([, k, p, n, dodatek = '0']) => wyr(`x · ${100 + (k === 'podniesiono' ? 1 : -1) * p}/100 · ${n} + ${dodatek}`)],
  [re('Rowerzysta jechał (\\d+) h z prędkością v km/h, a potem jeszcze (\\d+) h z prędkością o (\\d+) km/h większą\\. .+'), ([, a, b, k]) => wyr(`${a}v + ${b}(v + ${k})`)],
  [re('Z kwadratowej kartki o boku (\\d+) cm wycięto kwadrat o boku x cm\\. .+'), ([, a]) => wyr(`${a} · ${a} − x²`)],
  [re('Liczba n jest najmniejszą z (\\d+) kolejnych liczb (parzystych|całkowitych)\\. .+'), ([, ile, r]) => wyr(Array.from({ length: Number(ile) }, (_, i) => `(n + ${i * (r === 'parzystych' ? 2 : 1)})`).join(' + '))],
  [re('Liczba dwucyfrowa ma cyfrę dziesiątek (\\w) i cyfrę jedności (\\w)\\. .+ opisuje (sumę|różnicę) .+'), ([, c, d, k]) => wyr(`(10${c} + ${d}) ${k === 'sumę' ? '+' : '−'} (10${d} + ${c})`)],

  // Dwumiany
  [re('Po wymnożeniu (.+) i redukcji otrzymujemy sumę\\. Jaki jest (jej wyraz wolny|w niej współczynnik przy x)\\?'), ([, s, co]) => {
    const f = parsuj(s);
    const w = (x) => f({ x: q(x) });
    // Trójmian ax² + bx + c wyznaczony z trzech wartości.
    return liczbaT(co.startsWith('jej') ? w(0) : div(sub(w(1), w(-1)), q(2)));
  }],
  [re('Jaką liczbę należy wpisać w miejsce k, aby równość (.+) = (.+) była prawdziwa dla każdego x\\?'), ([, lewa, prawa]) => (o) => rowne(parsuj(lewa.replace('k', `(${o})`)), parsuj(prawa))],
  [re('Boki prostokąta mają długości (.+) oraz (.+) \\(w cm\\)\\. .+'), ([, a, b]) => wyr(`(${a})(${b})`)],
  [re('Uprość wyrażenie: (.+)\\.'), ([, s]) => wyr(s)],

  // Równania
  [re('Rozwiąż równanie: (.+)\\.'), ([, r]) => liczbaT(rozwiaz(r))],
  [re('Która z podanych liczb spełnia równanie (.+)\\?'), ([, r]) => (o) => spelnia(r, N(o))],
  [re('Które równanie spełnia liczba (.+)\\?'), ([, x]) => (o) => spelnia(o, W(x))],
  [re('Pomyślana liczba pomnożona przez (\\d+) jest o (\\d+) większa niż ta liczba pomnożona przez (\\d+)\\. .+'), ([, a, b, c]) => jedyna((x) => a * x - b === c * x)],
  [re('Jeden bok prostokąta jest o (\\d+) cm dłuższy od drugiego, a obwód wynosi (\\d+) cm\\. .+'), ([, d, o]) => jedyna((x) => 2 * x + 2 * (x + Number(d)) === Number(o))],
  [re('Suma trzech kolejnych liczb naturalnych wynosi (\\d+)\\. Jaka jest (najmniejsza|największa) z nich\\?'), ([, s, k]) => liczbaT(q(Number(s) / 3 + (k === 'najmniejsza' ? -1 : 1)))],
  [re('W portfelu są tylko .+ o nominałach (\\d+) zł i (\\d+) zł, razem (\\d+) .+ o wartości (\\d+) zł\\. .+'), ([, m, d, n, k]) => jedyna((x) => x <= Number(n) && d * x + m * (n - x) === Number(k))],
  [re('Mama jest teraz (\\d) razy starsza niż .+\\. (Za )?(\\d+) (?:rok|lata|lat)(?: temu)? ich wiek w sumie (?:wyniesie|wynosił) (\\d+) (?:rok|lata|lat)\\. .+'), ([, k, przyszlosc, za, s]) => {
    const d = przyszlosc ? Number(za) : -Number(za);
    return jedyna((x) => (x + d) + (k * x + d) === Number(s));
  }],
  [re('Po (podwyżce|obniżce) o (\\d+)% cena .+ wynosi (\\d+) zł\\. .+'), ([, k, p, po]) => jedyna((x) => x * (100 + (k === 'podwyżce' ? 1 : -1) * p) === po * 100)],
  [re('Piłka i plecak kosztują razem ([\\d ]+) zł\\. Plecak jest o (\\d+)% droższy od piłki\\. .+'), ([, s, p]) => jedyna((x) => x * (200 + Number(p)) === D(s) * 100)],
  [re('.+ ma (\\d+) zł i co tydzień odkłada (\\d+) zł, a .+ ma (\\d+) zł i co tydzień odkłada (\\d+) zł\\. .+'), ([, a, b, c, d]) => jedyna((x) => Number(a) + b * x === Number(c) + d * x)],

  // Wzory
  [re('Ze wzoru (.+?)(?: \\(skale temperatury\\))? wyznacz (\\w)\\. Który zapis jest poprawny\\?'), ([, w, co]) => przeksztalcony(w, co)],
  [re('Jak przekształcić obie strony wzoru (.+), aby wyznaczyć (\\w)\\?'), ([, w, co]) => (o) => o === SPOSOBY[`${w}|${co}`]],
  [re('Dany jest wzór (.+)\\. Oblicz (\\w), gdy (.+)\\.'), ([, w, co, d]) => (o) => {
    const [lewa, prawa] = w.split(' = ');
    const e = { ...dane(d), [co]: N(o) };
    return eq(e[lewa], W(prawa, e));
  }],

  // Proporcjonalność
  [re('W której parze wielkości (NIE są|są) wprost proporcjonalne\\?'), ([, k]) => (o) => PROPORCJE.test(o) === (k === 'są')],
  [re('Która tabela \\(pary liczb x; y\\) przedstawia wielkości wprost proporcjonalne\\?'), () => stalyIloraz],
  [re('Wielkości x i y są wprost proporcjonalne: (.+)\\. Ile wynosi iloraz y : x\\?'), ([, t]) => {
    assert.ok(stalyIloraz(t), t);
    const [[x, y]] = paryT(t);
    return liczbaT(div(y, x));
  }],
  [re(`Wielkości x i y są wprost proporcjonalne\\. Dla x = ${L} jest y = ${L}, a dla x = ${L} jest y = ${L}\\. .+`), ([, a, b, c, d]) => (o) => {
    const f = parsuj(o.replace('y = ', ''));
    return eq(f({ x: N(a) }), N(b)) && eq(f({ x: N(c) }), N(d));
  }],
  [re(`Wielkości x i y są wprost proporcjonalne\\. Dla x = ${L} mamy y = ${L}\\. Ile wynosi y dla x = ${L}\\?`), ([, a, b, n]) => liczbaT(div(mul(N(b), N(n)), N(a)))],
  [re(`Samochód zużywa ${L} l paliwa na ${L} km .+ na ${L} km\\?`), ([, y, x, n]) => liczbaT(div(mul(N(y), N(n)), N(x)))],
  [re(`Z kranu w ciągu ${L} minut wypływa ${L} l wody\\. .+ w ciągu ${L} minut .+`), ([, x, y, n]) => liczbaT(div(mul(N(y), N(n)), N(x)))],
  [re(`Drut o długości ${L} m waży ${L} dag\\. Ile dekagramów waży ${L} m takiego drutu\\?`), ([, x, y, n]) => liczbaT(div(mul(N(y), N(n)), N(x)))],
  [re(`Maszyna w ciągu ${L} godzin wytwarza ${L} części\\. .+ w ciągu ${L} godzin .+`), ([, x, y, n]) => liczbaT(div(mul(N(y), N(n)), N(x)))],
  [re(`Sprężyna pod ciężarem ${L} kg wydłuża się o ${L} mm, .+ pod ciężarem ${L} kg\\?`), ([, x, y, n]) => liczbaT(div(mul(N(y), N(n)), N(x)))],
  [re(`Wielkości x i y są wprost proporcjonalne\\. Dla x = ${L} jest y = ${L}\\. Dla jakiego x jest y = ${L}\\?`), ([, x, y, w]) => liczbaT(div(mul(N(w), N(x)), N(y)))],
  [re('.+ ([\\d ]+) (?:cm|zł|dag) podzielono na dwie części proporcjonalnie do liczb (\\d) i (\\d)\\. Ile wynosi (większa|mniejsza) część\\?'), ([, s, a, b, k]) => liczbaT(
    div(mul(N(s), q(Math[k === 'większa' ? 'max' : 'min'](a, b))), q(Number(a) + Number(b))),
  )],
  [re('Trzy osoby zarobiły razem ([\\d ]+) zł\\. Czas ich pracy w godzinach: (.+) – (\\d), (.+) – (\\d), (.+) – (\\d)\\. .+ otrzyma (.+)\\?'), ([, s, a, x, b, y, c, z, kto]) => {
    const t = { [a]: x, [b]: y, [c]: z };
    return liczbaT(div(mul(N(s), q(t[kto])), q(Number(x) + Number(y) + Number(z))));
  }],
  [re('.+ powstaje z .+ w stosunku (\\d) : (\\d)\\. Użyto ([\\d ]+) kg .+\\. .+'), ([, a, b, ile]) => liczbaT(div(mul(N(ile), q(Number(a) + Number(b))), q(a)))],
  [re('Kwotę ([\\d ]+) zł podzielono między osoby: (.+) w stosunku (\\d) : (\\d) : (\\d)\\. (.+) wydaje (\\d+)% swojej części\\. .+'), ([, s, osoby, x, y, z, kto, p]) => {
    const t = [x, y, z].map(Number);
    const czesc = div(mul(N(s), q(t[osoby.split(', ').indexOf(kto)])), q(t[0] + t[1] + t[2]));
    return liczbaT(proc(q(100 - p), czesc));
  }],
  [re('Osoby (.+) dzielą pieniądze w stosunku (\\d) : (\\d) : (\\d)\\. (.+) dostaje o ([\\d ]+) zł więcej niż (.+)\\. .+'), ([, osoby, x, y, z, a, r, b]) => {
    const t = [x, y, z].map(Number);
    const imiona = osoby.split(', ');
    const d = t[imiona.indexOf(a)] - t[imiona.indexOf(b)];
    assert.ok(d > 0);
    return liczbaT(div(mul(N(r), q(t[0] + t[1] + t[2])), q(d)));
  }],
  [re('Liczby kulek czerwonych i białych są w stosunku (\\d) : (\\d), a białych i zielonych w stosunku (\\d) : (\\d)\\. Wszystkich kulek jest ([\\d ]+)\\. .+'), ([, a, b, c, d, n]) => liczbaT(
    div(mul(N(n), q(b * d)), q(a * c + b * c + b * d)),
  )],
];
// Łańcuchy równości liczbowych w omówieniu (bez liter i procentów).
const CIAG = /[\d(−][\d ,/()+−·:²³]*(?: = [\d(−][\d ,/()+−·:²³]*)+/g;
function przytnij(s) {
  let w = s.trim().replace(/[ ,:;·(+−/]+$/, '');
  const ile = (z) => w.split(z).length - 1;
  while (ile('(') < ile(')') && w.endsWith(')')) w = w.slice(0, -1).trim();
  while (ile('(') > ile(')') && w.startsWith('(')) w = w.slice(1).trim();
  return w;
}
function sprawdzRownosci(omowienie) {
  let ile = 0;
  // Dzielenie to " : " ze spacjami; dwukropek przy słowie tylko wprowadza wyliczenie.
  const tekst = omowienie.replace(/(?<! ):|,(?= )|; /g, ' | ');
  for (const m of tekst.matchAll(CIAG)) {
    // Fragment równania z niewiadomą (litera tuż przy ciągu) pomijamy.
    const przed = tekst.slice(0, m.index);
    const po = tekst.slice(m.index + m[0].length);
    if (/[a-zA-Z²³)]\s*[·+−:/]?\s*$/.test(przed) || /^[a-zA-Z]/.test(po)) continue;
    const v = m[0].split(' = ').map((x) => W(przytnij(x)));
    for (const x of v.slice(1)) assert.ok(eq(x, v[0]), `fałszywa równość "${m[0]}" w: ${omowienie}`);
    ile++;
  }
  return ile;
}

test('Q10c: odpowiedź, dystraktory, omówienie i determinizm na każdym poziomie', () => {
  assert.equal(NOWE.length, 13);
  const uzyte = new Set();
  let rownosci = 0;
  for (const gen of NOWE) {
    for (const poziom of [1, 2, 3]) {
      const typy = new Set();
      for (let seed = 0; seed < SEEDY; seed++) {
        const w = utworzPytanie(gen, { los: utworzLosowanie(seed), poziom, limitProb: 1 });
        // Pojedyncza próba może odrzucić zdegenerowane dane; zwykłe losowanie musi się udać.
        const p = w.ok ? w.pytanie : utworzPytanie(gen, { los: utworzLosowanie(seed), poziom }).pytanie;
        assert.ok(p, `${gen.id} p${poziom} seed ${seed}: ${w.powod}`);
        const opis = `${gen.id} p${poziom} seed ${seed}: ${p.tresc} ${JSON.stringify(p.odpowiedzi)}`;
        const i = REGULY.findIndex(([wzor]) => wzor.test(p.tresc));
        assert.ok(i >= 0, `brak reguły: ${opis}`);
        uzyte.add(i);
        const [wzor, regula] = REGULY[i];
        let dobre;
        try { dobre = p.odpowiedzi.map(regula(wzor.exec(p.tresc), p)); } catch (e) { throw new Error(`${opis}: ${e.message}`); }
        assert.equal(p.odpowiedzi.length, 4, opis);
        assert.equal(new Set(p.odpowiedzi).size, 4, opis);
        assert.deepEqual(dobre.map(Boolean), p.odpowiedzi.map((_, j) => j === p.indeksPoprawnej), opis);
        assert.doesNotMatch(`${p.tresc} ${p.odpowiedzi.join(' ')} ${p.omowienie}`, /undefined|NaN|null|Infinity|\[object|(?<![\w/])-\d|(?<![\d,])1[xyab](?![a-z])|(?<![\d,])0[xyab](?![a-z])|\+ −|− −/, opis);
        try { rownosci += sprawdzRownosci(p.omowienie); } catch (e) { throw new Error(`${opis}: ${e.message}`); }
        assert.ok(p.omowienie.length >= 30, opis);
        typy.add(p.klucz.split(':')[1]);
        if (seed % 100 === 0) assert.deepEqual(utworzPytanie(gen, { los: utworzLosowanie(seed), poziom }), utworzPytanie(gen, { los: utworzLosowanie(seed), poziom }));
      }
      assert.ok(typy.size >= 3, `${gen.id} p${poziom}: za mało typów rozumowania (${[...typy]})`);
    }
  }
  assert.deepEqual(REGULY.map((_, i) => i).filter((i) => !uzyte.has(i)), [], 'nieużyte reguły');
  assert.ok(rownosci > 10000, `sprawdzone równości: ${rownosci}`);
});

test('Q10c: ten sam klucz to to samo zadanie', () => {
  for (const gen of NOWE) {
    for (const poziom of [1, 2, 3]) {
      const poKluczu = new Map();
      for (let seed = 0; seed < SEEDY; seed++) {
        const p = utworzPytanie(gen, { los: utworzLosowanie(seed), poziom }).pytanie;
        const poprawna = p.odpowiedzi[p.indeksPoprawnej];
        if (poKluczu.has(p.klucz)) assert.equal(poprawna, poKluczu.get(p.klucz), `${p.klucz}: ${p.tresc}`);
        else poKluczu.set(p.klucz, poprawna);
      }
      assert.ok(poKluczu.size >= 30, `${gen.id} p${poziom}: ${poKluczu.size}`);
    }
  }
});

test('Q10c: quizy 20/25/30 z czterech działów i z każdego osobno, bez powtórzeń', () => {
  for (const wybrane of [DZIALY, ...DZIALY.map((d) => [d])]) {
    for (const liczba of [20, 25, 30]) {
      for (const poziom of [1, 2, 3]) {
        for (let seed = 0; seed < 25; seed++) {
          const quiz = () => dobierzPytania({ ...generatoryZProgramu(program, { klasa: 7, dzialy: wybrane }), liczba, poziom, los: utworzLosowanie(seed) });
          const a = quiz();
          assert.ok(a.kompletny, `${wybrane} ${liczba} p${poziom} s${seed}`);
          assert.equal(new Set(a.pytania.map((p) => p.klucz)).size, liczba);
          assert.equal(new Set(a.pytania.map((p) => p.tresc)).size, liczba);
          assert.deepEqual(a.braki.generatory, []);
          if (seed === 0) assert.deepEqual(a, quiz());
        }
      }
    }
  }
});

test('Q10c: program.json – mapowanie, statusy i pokrycie', () => {
  const VII = program.klasy.find((k) => k.klasa === 7);
  const z = VII.dzialy.filter((d) => DZIALY.includes(d.id)).flatMap((d) => d.zagadnienia.map((x) => ({ ...x, dzial: d.id })));
  assert.ok(z.every((x) => x.status !== 'planowane' && x.generatory.length > 0));
  assert.deepEqual(z.flatMap((x) => x.generatory).filter((id) => id.startsWith('kl7.')).sort(), NOWE.map((g) => g.id).sort());
  for (const gen of NOWE) {
    const wpis = z.find((x) => x.generatory.includes(gen.id));
    assert.deepEqual([gen.dzial, gen.zagadnienie], [wpis.dzial, wpis.id], gen.id);
  }
  const { wymaganiaVII_VIII: w } = program.podstawy.pp2017;
  const czesciowe = ['III.1', 'III.3', 'III.4', 'VI.5', 'VII.1'];
  const wszystkie = [['III', 4], ['IV', 4], ['V', 5], ['VI', 5], ['VII', 3]].flatMap(([r, n]) => Array.from({ length: n }, (_, i) => `${r}.${i + 1}`));
  for (const id of wszystkie) assert.equal(w[`M.VII-VIII.${id}`].pokrycie, czesciowe.includes(id) ? 'częściowe' : 'pełne', id);
});
