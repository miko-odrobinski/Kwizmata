// Niezależna kontrola algebry, proporcji i geometrii klasy VI: odpowiedź wyliczana
// wyłącznie z treści pytania, własną arytmetyką (bez funkcji z generatorów).

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { utworzLosowanie } from '../public/js/rdzen/losowanie.js';
import { utworzPytanie, dobierzPytania } from '../public/js/rdzen/silnik.js';
import { GENERATORY, generatoryZProgramu } from '../public/js/generatory/rejestr.js';

const program = JSON.parse(readFileSync(new URL('../public/data/program.json', import.meta.url), 'utf8'));
const DZIALY = ['algebra', 'proporcje', 'figury', 'pola-bryly'];
const NOWE = GENERATORY.filter((g) => g.id.startsWith('kl6.') && DZIALY.includes(g.id.split('.')[1]));
const SEEDY = 1500;

// --- Wyrażenia z literami ---
const funkcja = (napis) => {
  assert.match(napis, /^[\d xyabn(),+−·:²]+$/, napis);
  const js = napis.replace(/(\d) (?=\d{3})/g, '$1').replace(/,/g, '.').replace(/·/g, '*').replace(/:/g, '/').replace(/−/g, '-').replace(/²/g, '**2');
  const f = Function('x', 'y', 'a', 'b', 'n', `return ${js};`);
  return ({ x = 0, y = 0, a = 0, b = 0, n = 0 }) => f(x, y, a, b, n);
};
const wartosc = (napis, zmienne = {}) => funkcja(napis)(zmienne);
const blisko = (p, q) => Math.abs(p - q) < 1e-9;
const PROBY = [3, 7, 11, 19].map((v) => ({ x: v, y: v + 4, a: v + 1, b: v + 9, n: v + 2 }));
const tozsame = (f, h) => PROBY.every((z) => blisko(f(z), h(z)));

const N = (s) => Number(String(s).replace(/ /g, '').replace(',', '.'));
const liczby = (t) => (t.match(/\d{1,3}(?: \d{3})+|\d+(?:,\d+)?/g) ?? []).map(N);
// Liczba z dozwoloną jednostką.
const jest = (w, jedn = /^$/) => (o) => {
  const m = /^(\d{1,3}(?: \d{3})+|\d+(?:,\d+)?)(.*)$/.exec(o);
  return !!m && jedn.test(m[2].trim()) && blisko(N(m[1]), w);
};
const napis = (w) => (o) => o === w;
const nwd = (a, b) => (b ? nwd(b, a % b) : a);
const stosunek = (a, b) => (o) => {
  const m = /^(\d+) : (\d+)$/.exec(o);
  return !!m && m[1] * b === m[2] * a;
};
const zegarowy = (min) => (o) => /^\d{1,2}:\d{2}$/.test(o) && blisko(N(o.split(':')[0]) * 60 + N(o.split(':')[1]), min);
const trwanie = (min) => (o) => {
  const m = /^(?:(\d+) h)? ?(?:(\d+) min)?$/.exec(o);
  return !!m && Number(m[1] ?? 0) * 60 + Number(m[2] ?? 0) === min;
};
const minuty = (t) => Number(/(\d+) h/.exec(t)?.[1] ?? 0) * 60 + Number(/(\d+) min/.exec(t)?.[1] ?? 0);

// --- Opisy słowne wyrażeń ---
const OPISY = [
  [/^liczbę o (\d+) większą od (\w)$/, (z, k) => z + k],
  [/^liczbę o (\d+) mniejszą od (\w)$/, (z, k) => z - k],
  [/^liczbę (\d+) razy większą od (\w)$/, (z, k) => z * k],
  [/^liczbę (\d+) razy mniejszą od (\w)$/, (z, k) => z / k],
  [/^sumę liczby (\d+) razy większej od (\w) i liczby (\d+)$/, (z, k, m) => k * z + m],
  [/^iloczyn liczby (\d+) i sumy liczb (\w) oraz (\d+)$/, (z, k, m) => k * (z + m)],
  [/^różnicę liczby (\w) i liczby (\d+), podzieloną przez (\d+)$/, (z, m, k) => (z - m) / k, 'litera-pierwsza'],
  [/^liczbę o (\d+) mniejszą od ilorazu liczb (\w) i (\d+)$/, (z, m, k) => z / k - m, 'litera-druga'],
];
function zOpisu(opis) {
  for (const [wzor, f, uklad] of OPISY) {
    const m = wzor.exec(opis);
    if (!m) continue;
    const litera = m.slice(1).find((s) => /^[a-z]$/.test(s));
    const [p, q] = m.slice(1).filter((s) => s !== litera).map(Number);
    if (!uklad && /^liczbę /.test(opis)) return (v) => f(v[litera], p);
    return (v) => f(v[litera], p, q);
  }
  throw new Error(`nieznany opis: ${opis}`);
}
const wyrazenie = (f) => (o) => tozsame(funkcja(o), f);

// --- Równania ---
const spelnia = (rownanie, x) => {
  const [l, p] = rownanie.split(' = ');
  return blisko(wartosc(l, { x }), wartosc(p, { x }));
};

// Rozwiązanie równania liniowego wyznaczone z dwóch wartości obu stron.
const pierwiastek = (rownanie) => {
  const [l, p] = rownanie.split(' = ');
  const roznica = (x) => wartosc(l, { x }) - wartosc(p, { x });
  return -roznica(0) / (roznica(1) - roznica(0));
};

const BOKI = { kwadratu: 4, 'trójkąta równobocznego': 3, 'pięciokąta foremnego': 5, 'sześciokąta foremnego': 6 };
const OBWODY = [
  [/kwadratu o boku a/, ({ a }) => a + a + a + a],
  [/równobocznego o boku a/, ({ a }) => a + a + a],
  [/sześciokąta foremnego o boku a/, ({ a }) => 6 * a],
  [/trapezu równoramiennego/, ({ a, b }) => a + a + a + b],
  [/deltoidu/, ({ a, b }) => a + a + b + b],
  [/trójkąta równoramiennego/, ({ a, b }) => a + a + b],
  [/prostokąta/, ({ a, b }) => a + b + a + b],
  [/pięciokąta/, ({ a, b }) => a + a + a + b + b],
  [/sześciokąta/, ({ a, b }) => a + a + b + b + b + b],
];
const POJECIA = [[/początek i koniec/, 'odcinek'], [/początek, ale nie ma końca/, 'półprosta'], [/bez początku i końca/, 'prosta'], [/położenie/, 'punkt'], [/którą można zmierzyć/, 'odcinek'], [/razem z tymi punktami/, 'odcinek'], [/dokładnie jeden koniec/, 'półprosta'], [/po obu stronach punktu/, 'półprosta'], [/przedłużać bez końca w obie/, 'prosta'], [/kropkę/, 'punkt']];
const pary = (n) => { let w = 0; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) w++; return w; };
const ile = (t) => Number(/(\d+) (?:różne |różnych )?punkt/.exec(t)[1]);
const CM = /^cm$/;

const miaryKatow = (t) => Object.fromEntries([...t.matchAll(/([αβγδ]) = (\d+)°(?: ([+−]) (\d+)°)?/g)].map((m) => [m[1], Number(m[2]) + (m[3] === '−' ? -1 : 1) * Number(m[4] ?? 0)]));
const skrajny = (miary, t) => {
  const v = Object.values(miary);
  const w = /największy/.test(t) ? Math.max(...v) : Math.min(...v);
  assert.equal(v.filter((x) => x === w).length, 1, t);
  return Object.keys(miary).find((k) => miary[k] === w);
};

const SPRAWDZ = {
  wzory: (t) => {
    let m;
    if ((m = /^Oblicz wartość wyrażenia (.+) dla (.+)\.$/.exec(t))) {
      const zmienne = Object.fromEntries([...m[2].matchAll(/(\w) = (\d+)/g)].map((x) => [x[1], Number(x[2])]));
      return jest(wartosc(m[1], zmienne));
    }
    if (/^Który wzór opisuje obwód/.test(t)) {
      const f = OBWODY.find(([w]) => w.test(t))[1];
      return (o) => tozsame(funkcja(o.replace('L = ', '')), f);
    }
    if ((m = /^Wzór \w = (.+) opisuje .+ dla a = (\d+) i b = (\d+)\?/.exec(t))) return jest(wartosc(m[1], { a: +m[2], b: +m[3] }));
    if ((m = /jeśli P = (\d+) i a = (\d+)\?/.exec(t))) return jest(m[1] / m[2]);
    if ((m = /jeśli L = (\d+) i a = (\d+)\?/.exec(t))) return jest((m[1] - 2 * m[2]) / 2);
    if ((m = /A = (.+) oraz B = (.+) \(w złotych\).+dla n = (\d+)\?/.exec(t))) return jest(Math.abs(wartosc(m[1], { n: +m[3] }) - wartosc(m[2], { n: +m[3] })), /^zł$/);
    const [, start, stawka] = /K = (\d+) \+ (\d+) · n/.exec(t);
    if ((m = /Jaki jest koszt dla n = (\d+)\?/.exec(t))) return jest(+start + stawka * m[1], /^zł$/);
    return jest((/Zapłacono (\d+) zł/.exec(t)[1] - start) / stawka);
  },
  'wyrazenia-algebraiczne': (t) => {
    let m;
    if ((m = /^Które wyrażenie oznacza (liczbę|sumę|iloczyn|różnicę)(.+)\?$/.exec(t))) return wyrazenie(zOpisu(m[1] + m[2]));
    if ((m = /^Dokończ zdanie: wyrażenie (.+) oznacza…$/.exec(t))) {
      const f = funkcja(m[1]);
      return (o) => tozsame(zOpisu(o), f);
    }
    if ((m = /^Bok (.+) ma długość (\w) cm\./.exec(t))) return wyrazenie((v) => BOKI[m[1]] * v[m[2]]);
    if ((m = /ma w skarbonce (\w) zł\. (?:Ze|Do) skarbonki (wyjęto|dołożono) (\d+) zł/.exec(t))) return wyrazenie((v) => v[m[1]] + (m[2] === 'wyjęto' ? -1 : 1) * m[3]);
    if ((m = /^Kupiono (\d+) .+ po x zł i (\d+) .+ po y zł/.exec(t))) {
      const koszt = (v) => m[1] * v.x + m[2] * v.y;
      const banknot = /banknotem (\d+) zł/.exec(t);
      return wyrazenie(banknot ? (v) => banknot[1] - koszt(v) : koszt);
    }
    m = /^(?:Uprość|Usuń nawias i uprość) wyrażenie: (.+)\.$/.exec(t);
    return wyrazenie(funkcja(m[1]));
  },
  rownania: (t) => {
    let m;
    if ((m = /^Rozwiąż równanie: (.+)\.$/.exec(t) ?? /^Która liczba spełnia równanie (.+)\?$/.exec(t))) return (o) => /^\d+$/.test(o) && spelnia(m[1], +o);
    if ((m = /^Które równanie spełnia liczba (\d+)\?$/.exec(t))) return (o) => spelnia(o, +m[1]);
    if (/^(Pomyślaną liczbę|Do pomyślanej)/.test(t)) {
      const [p, q, c] = liczby(t);
      const lewa = /^Pomyślaną/.test(t) ? ({ x }) => p * x + q : ({ x }) => q * (x + p);
      return (o) => {
        const [l, r] = o.split(' = ');
        return +r === c && tozsame(funkcja(l), lewa);
      };
    }
    if ((m = /^Za (\d+) .+ i przewodnik za (\d+) zł zapłacono razem (\d+) zł/.exec(t))) return jest((m[3] - m[2]) / m[1], /^zł$/);
    const razem = +/mają razem (\d+)/.exec(t)[1];
    if ((m = /ich (\d+) razy więcej/.exec(t))) return jest(razem / (+m[1] + 1));
    return jest((razem - /ich o (\d+) więcej/.exec(t)[1]) / 2);
  },
  'droga-predkosc-czas': (t) => {
    let m;
    const n = liczby(t);
    if ((m = /z prędkością (\d+) km\/h\. Jaką drogę pokona w ciągu (\d+) h/.exec(t))) return jest(m[1] * m[2], /^km$/);
    if ((m = /pokonuje (\d+) km w ciągu (\d+) h/.exec(t))) return jest(m[1] / m[2], /^km\/h$/);
    if ((m = /ma do pokonania (\d+) km i porusza się z prędkością (\d+) km\/h/.exec(t))) return jest(m[1] / m[2], /^h$/);
    if ((m = /z prędkością (\d+) km\/h przez (.+)\. Jaką drogę/.exec(t))) return jest((m[1] * minuty(m[2])) / 60, /^km$/);
    if ((m = /pokonuje (\d+) km w czasie (.+), poruszając/.exec(t))) return jest((m[1] * 60) / minuty(m[2]), /^km\/h$/);
    if (/^Ile metrów na sekundę/.test(t)) return jest((n[0] * 1000) / 3600, /^m\/s$/);
    if (/^Ile kilometrów na godzinę/.test(t)) return jest((n[0] * 3600) / 1000, /^km\/h$/);
    if ((m = /odległych o (\d+) km .+ prędkością (\d+) km\/h, drugi (\d+) km\/h/.exec(t))) return jest(m[1] / (+m[2] + +m[3]), /^h$/);
    if ((m = /o godzinie (\d+):(\d+) i ma do pokonania (\d+) km ze stałą prędkością (\d+) km\/h/.exec(t))) return zegarowy(+m[1] * 60 + +m[2] + (m[3] * 60) / m[4]);
    if ((m = /prędkością (\d+) m\/s, a pojazd B z prędkością (\d+) km\/h/.exec(t))) return jest(Math.abs(m[1] * 3.6 - m[2]), /^km\/h$/);
    m = /prędkością (\d+) km\/h\. Przejeżdża (\d+) km, odpoczywa (\d+) min i przejeżdża jeszcze (\d+) km/.exec(t);
    return trwanie(((+m[2] + +m[4]) * 60) / m[1] + +m[3]);
  },
  proporcjonalnosc: (t) => {
    let m;
    const n = liczby(t);
    if (/^W klubie/.test(t)) return stosunek(n[0], n[1]);
    if ((m = /^Jaki jest stosunek wielkości (\d+) (\w+) do wielkości (\d+) (\w+)\?/.exec(t))) {
      const SI = { cm: 1, m: 100, dag: 1, kg: 100, min: 1, h: 60 };
      return stosunek(m[1] * SI[m[2]], m[3] * SI[m[4]]);
    }
    if ((m = /^(\d+) jednakow.+? (\d+) zł\. Ile (?:kosztuje|kosztują) (\d+)/.exec(t))) return jest((m[2] / m[1]) * m[3], /^zł$/);
    if ((m = /^Przepis dla (\d+) osób wymaga ([\d ]+) g .+ dla (\d+) osób/.exec(t))) return jest((N(m[2]) / m[1]) * m[3], /^g$/);
    if ((m = /o długości (\d+) cm pocięto na dwie części w stosunku (\d+) : (\d+)\. .+ma (\p{L}+) część/u.exec(t))) {
      const [s, a, b] = [+m[1], +m[2], +m[3]];
      const czesc = { pierwsza: a, druga: b, większa: Math.max(a, b) }[m[4]];
      return jest((s / (a + b)) * czesc, CM);
    }
    if ((m = /w stosunku (\d+) : (\d+)\. Czerwonych jest (\d+)/.exec(t))) return jest((m[3] / m[1]) * m[2], /^kul(ka|ki|ek)$/);
    if ((m = /dzielą ([\d ]+) zł w stosunku (\d+) : (\d+) : (\d+)/.exec(t))) {
      const u = [+m[2], +m[3], +m[4]];
      return jest((N(m[1]) / (u[0] + u[1] + u[2])) * Math.max(...u), /^zł$/);
    }
    if ((m = /w stosunku (\d+) : (\d+), a dłuższa ma o (\d+) cm/.exec(t))) return jest((m[3] / (m[2] - m[1])) * (+m[1] + +m[2]), CM);
    m = /^(\d+) malarzy .+ w (\d+) dni\. W ile dni zrobi to (\d+)/.exec(t);
    assert.ok(m, t);
    return jest((m[1] * m[2]) / m[3], /^(dzień|dni|dnia)$/);
  },
  'punkty-i-odcinki': (t) => {
    let m;
    const n = liczby(t);
    if (/^Co /.test(t)) return napis(POJECIA.find(([w]) => w.test(t))[1]);
    if (/Ile jest wszystkich odcinków/.test(t)) return jest(pary(ile(t)));
    if ((m = /w tych punktach jest (\d+)\. Ile punktów/.exec(t))) return (o) => /^\d+$/.test(o) && pary(+o) === +m[1];
    if (/półprostych/.test(t)) return jest(2 * ile(t));
    if (/Odległość prostej|odległość między prostymi/i.test(t) && /równoległe/.test(t)) {
      const [p, q] = n;
      // Położenia prostych na osi prostopadłej: k w zerze, l w odległości p.
      const k = 0;
      const prostaM = /l leży między/.test(t) ? p + q : p - q;
      assert.ok(prostaM > 0, t);
      return jest(prostaM - k, CM);
    }
    if (/prostopadły do prostej k/.test(t)) {
      const dlugosci = [...t.matchAll(/P[ABCD] = ([\d,]+) cm/g)].map((x) => N(x[1]));
      assert.equal(dlugosci.length, 4, t);
      const wskazany = /Odcinek P([ABCD]) jest prostopadły/.exec(t);
      if (wskazany) assert.equal(N(new RegExp(`P${wskazany[1]} = ([\\d,]+)`).exec(t)[1]), Math.min(...dlugosci), t);
      return jest(Math.min(...dlugosci), CM);
    }
    if ((m = /środek odcinka/.exec(t))) return jest((n[0] + n[1]) / 2, CM);
    if (/kolejno punkty B i C/.test(t)) return jest(n[0] - n[1] - n[2], CM);
    if (/AB = [\d,]+ cm, a BC/.test(t)) return jest(n[0] + n[1], CM);
    return jest(n[0] - n[1], CM);
  },
  'mierzenie-katow': (t) => {
    let m;
    if ((m = /wierzchołkiem kąta (\w)(\w)(\w)\?/.exec(t))) return napis(`punkt ${m[2]}`);
    if ((m = /ramionami kąta (\w)(\w)(\w)\?/.exec(t))) return napis(`półproste ${m[2]}${m[1]} i ${m[2]}${m[3]}`);
    if (/kolejności od najmniejszego/.test(t)) {
      const miary = miaryKatow(t);
      return napis(Object.keys(miary).sort((a, b) => miary[a] - miary[b]).join(', '));
    }
    if (/^Dane są kąty/.test(t)) return napis(skrajny(miaryKatow(t), t));
    const katZegara = (h) => { const k = (h % 12) * 30; return Math.min(k, 360 - k); };
    if (/mniejszy z nich o godzinach/.test(t)) {
      const godziny = [...t.matchAll(/(\d+):00/g)].map((x) => +x[1]);
      const h = skrajny(Object.fromEntries(godziny.map((g) => [g, katZegara(g)])), t);
      return napis(`o ${h}:00`);
    }
    if ((m = /o godzinie (\d+):00 tworzą dwa kąty/.exec(t))) return jest(360 - 2 * katZegara(+m[1]), /^°$/);
    if ((m = /^Kąt α ma (\d+)°\. Kąt β jest o (\d+)° większy od α, kąt γ o (\d+)° mniejszy od β, a kąt δ dwa razy/.exec(t))) {
      const [a, p, q] = m.slice(1).map(Number);
      return napis(skrajny({ α: a, β: a + p, γ: a + p - q, δ: 2 * a }, t));
    }
    m = /^Kąt α ma (\d+)°\. Kąt β jest o (\d+)° większy od α, a kąt γ jest (\d+) razy/.exec(t);
    const [a, p, q] = m.slice(1).map(Number);
    return jest(Math.abs(q * a - (a + p)), /^°$/);
  },
  'pola-zlozone': (t) => {
    const n = liczby(t);
    if (/^Figura składa się z dwóch/.test(t)) return jest(n[0] * n[1] + n[2] * n[3], /^cm²$/);
    if (/^Z rogu prostokątnej kartki/.test(t)) return jest(n[0] * n[1] - n[2] ** 2, /^cm²$/);
    if (/domku/.test(t)) return jest(n[0] * n[1] + (n[0] * n[2]) / 2, /^m²$/);
    if (/trójkąt prostokątny/.test(t)) return jest(n[0] * n[1] - (n[2] * n[3]) / 2, /^cm²$/);
    if (/ścieżka/.test(t)) {
      // Ścieżka: dwa długie pasy z narożnikami i dwa krótkie bez nich.
      const [x, y, s] = n;
      return jest(2 * (x + 2 * s) * s + 2 * y * s, /^m²$/);
    }
    if (/wycięto kwadrat o boku \d+ cm\. Pozostała/.test(t)) return jest((n[2] + n[1] ** 2) / n[0], CM);
    if (/^Figura o polu/.test(t)) return jest((n[0] - n[1] * n[2]) / n[3], CM);
    if (/płytek/.test(t)) {
      const [x, y, z, p] = n;
      return jest((x / p) * (y / p) - (z / p) ** 2);
    }
    const [x, y, z] = n;
    return jest(x * 100 * (y * 100) - z * z, /^cm²$/);
  },
};

test('Q9c: 8 nowych generatorów, każdy z niezależnym weryfikatorem', () => {
  assert.equal(NOWE.length, 8);
  assert.deepEqual(NOWE.map((g) => g.id.split('.')[2]).sort(), Object.keys(SPRAWDZ).sort());
});

// Prawdziwość równości w omówieniu; litery zastępowane są podaną wartością.
function rownosci(omowienie, litera, opis) {
  let n = 0;
  // Najpierw podział na zdania, dopiero potem podstawienie liczby za literę.
  for (const czesc of omowienie.replace(/°/g, '').split(/\. |; |, | oraz |(?<=[^\d ]):(?= )/)) {
    const zdanie = czesc.replace(/(?<![\p{L}\d])[xyan](?![\p{L}])/gu, (z) => (litera === null ? z : String(litera)));
    for (const [rownosc] of zdanie.matchAll(/[\d(][\d ,()+−·:²]*(?:= [\d(][\d ,()+−·:²]*)+/g)) {
      const strony = rownosc.split('=').map((x) => wartosc(x.trim().replace(/[ ,:(+−·]+$/, '')));
      for (const s of strony) assert.ok(blisko(s, strony[0]), `${opis}: ${rownosc} | ${omowienie}`);
      n++;
    }
  }
  return n;
}

let rownosciRazem = 0;
for (const g of NOWE) {
  const nazwa = g.id.split('.')[2];
  test(`${g.id}: ${SEEDY} seedów × poziomy 1–3`, () => {
    const odpowiedziKlucza = new Map();
    const kluczeTresci = new Map();
    const typy = [new Set(), new Set(), new Set()];
    for (const poziom of [1, 2, 3]) {
      for (let seed = 0; seed < SEEDY; seed++) {
        const surowe = g.generuj(utworzLosowanie(seed), poziom);
        assert.equal(surowe.dystraktory.length, 3, `seed ${seed} p${poziom}: ${surowe.tresc} ${surowe.dystraktory.map((d) => d.tekst ?? String(d))}`);
        const wynik = utworzPytanie(g, { los: utworzLosowanie(seed), poziom, limitProb: 1 });
        assert.ok(wynik.ok, `seed ${seed} p${poziom}: ${wynik.powod} ${surowe.tresc}`);
        const { tresc, odpowiedzi, indeksPoprawnej, omowienie, klucz } = wynik.pytanie;
        const kontekst = `seed ${seed} p${poziom}: ${tresc} ${JSON.stringify(odpowiedzi)}`;
        const dobra = odpowiedzi[indeksPoprawnej];
        assert.equal(new Set(odpowiedzi).size, 4, kontekst);
        const pasuje = SPRAWDZ[nazwa](tresc);
        assert.deepEqual(odpowiedzi.flatMap((o, i) => (pasuje(o) ? [i] : [])), [indeksPoprawnej], kontekst);
        const bezPrzedrostka = dobra.replace(/^(punkt|o) /, '');
        assert.ok(omowienie.includes(dobra) || omowienie.includes(bezPrzedrostka), `${kontekst} | ${omowienie}`);
        assert.doesNotMatch(tresc + odpowiedzi.join() + omowienie, /undefined|NaN|null|Infinity|\[object|(^|[\s(])[-−]\d|\.\.|  /, kontekst);
        // Równania: za x wstawiane jest rozwiązanie (z odpowiedzi albo z treści pytania).
        const rozwiazanie = /opisuje tę sytuację/.test(tresc) ? pierwiastek(dobra) : /spełnia liczba (\d+)/.exec(tresc)?.[1] ?? /^\d+/.exec(dobra)?.[0] ?? null;
        const litera = nazwa === 'rownania' ? rozwiazanie : nazwa === 'wyrazenia-algebraiczne' ? 7 : null;
        rownosciRazem += rownosci(omowienie, litera, g.id);
        const odp = dobra;
        // Przy wyborze równania treść nie zawiera odpowiedzi, a klucz celowo łączy takie zadania.
        if (!/^Które równanie spełnia/.test(tresc)) assert.equal(odpowiedziKlucza.get(klucz) ?? odp, odp, `${klucz}: ${kontekst}`);
        assert.equal(kluczeTresci.get(tresc) ?? klucz, klucz, kontekst);
        odpowiedziKlucza.set(klucz, odp);
        kluczeTresci.set(tresc, klucz);
        typy[poziom - 1].add(tresc.replace(/[\d αβγδA-Z]+/g, ''));
        assert.deepEqual(g.generuj(utworzLosowanie(seed), poziom), surowe, 'determinizm');
      }
    }
    for (const t of typy) assert.ok(t.size >= 3, `${nazwa}: ${[...t]}`);
    assert.notDeepEqual(typy[0], typy[2]);
  });
}

test('Q9c: sprawdzono wiele równości w omówieniach', () => {
  assert.ok(rownosciRazem > 10000, `${rownosciRazem}`);
});

test('Q9c: quizy 20/25/30 z nowych działów i z całej klasy VI są kompletne', () => {
  const pula = generatoryZProgramu(program, { klasa: 6, wersja: 'pp2017' });
  for (let seed = 0; seed < 60; seed++) {
    for (const poziom of [1, 2, 3]) {
      for (const liczba of [20, 25, 30]) {
        for (const dzialy of [DZIALY, pula.dzialy]) {
          const quiz = () => dobierzPytania({ ...pula, dzialy, liczba, poziom, los: utworzLosowanie(seed) });
          const w = quiz();
          assert.ok(w.kompletny, `${seed} p${poziom} ${liczba}: ${JSON.stringify(w.braki)}`);
          assert.equal(new Set(w.pytania.map((p) => p.klucz)).size, liczba);
          assert.equal(new Set(w.pytania.map((p) => p.tresc)).size, liczba);
          if (seed === 0) assert.deepEqual(quiz().pytania, w.pytania);
        }
      }
    }
  }
});
