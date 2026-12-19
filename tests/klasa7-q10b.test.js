// Niezależna kontrola generatorów Q10b: odpowiedź wyliczana wyłącznie z treści
// pytania, własnym parserem i arytmetyką (bez Ulamek i funkcji z generatorów).

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { utworzLosowanie } from '../public/js/rdzen/losowanie.js';
import { utworzPytanie, dobierzPytania } from '../public/js/rdzen/silnik.js';
import { GENERATORY, generatoryZProgramu } from '../public/js/generatory/rejestr.js';

const NOWE = GENERATORY.filter((g) => /^kl7\.(wymierne|potegi|pierwiastki)\./.test(g.id));
const program = JSON.parse(readFileSync(new URL('../public/data/program.json', import.meta.url), 'utf8'));
const SEEDY = 1500;

// --- Liczby: c · ⁿ√r, gdzie c = l/m, a r to liczba bez czynników n-tej potęgi ---
const nwd = (a, b) => (b ? nwd(b, a % b) : a < 0n ? -a : a);
const q = (l, m = 1n) => {
  let [a, b] = [BigInt(l), BigInt(m)];
  if (b < 0n) [a, b] = [-a, -b];
  const d = nwd(a, b) || 1n;
  return { l: a / d, m: b / d, s: 1n, r: 1n };
};
const pierwiastek = (x, s) => {
  assert.equal(x.r, 1n, 'pierwiastek z pierwiastka');
  if (s === 2n) assert.ok(x.l >= 0n, 'pierwiastek kwadratowy z liczby ujemnej');
  const znak = x.l < 0n ? -1n : 1n;
  let r = znak * x.l * x.m ** (s - 1n);
  let c = 1n;
  for (let d = 2n; d ** s <= r; d++) while (r % d ** s === 0n) { r /= d ** s; c *= d; }
  const w = q(znak * c, x.m);
  return r === 1n || r === 0n ? w : { ...w, s, r };
};
const mul = (x, y) => {
  const w = q(x.l * y.l, x.m * y.m);
  if (x.r === 1n) return { ...w, s: y.s, r: y.r };
  if (y.r === 1n) return { ...w, s: x.s, r: x.r };
  assert.equal(x.s, y.s);
  const p = pierwiastek(q(x.r * y.r), x.s);
  return { ...q(w.l * p.l, w.m * p.m), s: p.s, r: p.r };
};
const odwr = (x) => {
  assert.ok(x.l !== 0n, 'dzielenie przez zero');
  if (x.r === 1n) return q(x.m, x.l);
  // 1 / (c·ⁿ√r) = ⁿ√(r^(n−1)) / (c·r)
  return mul(q(x.m, x.l * x.r), pierwiastek(q(x.r ** (x.s - 1n)), x.s));
};
const add = (x, y) => {
  if (x.l === 0n) return y;
  if (y.l === 0n) return x;
  assert.ok(x.r === y.r && x.s === y.s, 'suma różnych pierwiastków');
  const w = q(x.l * y.m + y.l * x.m, x.m * y.m);
  return w.l === 0n ? w : { ...w, s: x.s, r: x.r };
};
const neg = (x) => ({ ...x, l: -x.l });
const sub = (x, y) => add(x, neg(y));
const pow = (x, n) => {
  let w = q(1n);
  for (let i = 0n; i < (n < 0n ? -n : n); i++) w = mul(w, x);
  return n < 0n ? odwr(w) : w;
};
const klucz = (x) => `${x.l}/${x.m}:${x.r === 1n ? 1n : x.s}:${x.r}`;
const eq = (x, y) => klucz(x) === klucz(y);
const wymierne = (x) => { assert.equal(x.r, 1n); return x; };
const cmp = (x, y) => {
  wymierne(x); wymierne(y);
  const d = x.l * y.m - y.l * x.m;
  return d < 0n ? -1 : d > 0n ? 1 : 0;
};
// Porównanie dowolnych liczb tej postaci przez ich n-te potęgi (wspólny stopień 6).
const szosta = (x) => { const p = wymierne(pow(x, 6n)); return x.l < 0n ? neg(p) : p; };
const porownaj = (x, y) => cmp(szosta(x), szosta(y));

// --- Parser wyrażeń ---
const GORNE = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const TOKEN = /\d+ \d+\/\d+|\d+\/\d+|0,\(\d+\)|\d{1,3}(?: \d{3})+(?:,\d+)?|\d+(?:,\d+)?|⁻?[⁰¹²³⁴⁵⁶⁷⁸⁹]+|[()+−·:√∛]/g;

function oblicz(napis) {
  const t = napis.match(TOKEN) ?? [];
  assert.equal(t.join('').replace(/ /g, ''), napis.replace(/ /g, ''), `nierozpoznane: ${napis}`);
  let i = 0;
  const liczba = (s) => {
    let m = /^0,\((\d+)\)$/.exec(s);
    if (m) return q(BigInt(m[1]), 10n ** BigInt(m[1].length) - 1n);
    m = /^(?:(\d+) )?(\d+)\/(\d+)$/.exec(s);
    if (m) return q(BigInt(m[1] ?? 0) * BigInt(m[3]) + BigInt(m[2]), BigInt(m[3]));
    assert.match(s, /^[\d ]+(,\d+)?$/, napis);
    const [c, r = ''] = s.replace(/ /g, '').split(',');
    return q(BigInt(c + r), 10n ** BigInt(r.length));
  };
  const atom = () => {
    if (t[i] === '(') { i++; const v = suma(); assert.equal(t[i++], ')', napis); return v; }
    if (t[i] === '√' || t[i] === '∛') { const s = t[i++] === '√' ? 2n : 3n; return pierwiastek(atom(), s); }
    const v = liczba(t[i++]);
    // "3√5" – liczba przed pierwiastkiem.
    return t[i] === '√' || t[i] === '∛' ? mul(v, atom()) : v;
  };
  const potegowanie = () => {
    let v = atom();
    while (t[i] && /^⁻?[⁰¹²³⁴⁵⁶⁷⁸⁹]+$/.test(t[i])) {
      const s = t[i++];
      const n = BigInt([...s.replace('⁻', '')].map((c) => GORNE.indexOf(c)).join(''));
      v = pow(v, s.startsWith('⁻') ? -n : n);
    }
    return v;
  };
  const czynnik = () => (t[i] === '−' ? (i++, neg(czynnik())) : potegowanie());
  const iloczyn = () => {
    let v = czynnik();
    while (t[i] === '·' || t[i] === ':') v = t[i++] === '·' ? mul(v, czynnik()) : mul(v, odwr(czynnik()));
    return v;
  };
  const suma = () => {
    let v = iloczyn();
    while (t[i] === '+' || t[i] === '−') v = t[i++] === '+' ? add(v, iloczyn()) : sub(v, iloczyn());
    return v;
  };
  const wynik = suma();
  assert.equal(i, t.length, napis);
  return wynik;
}
const W = (s) => oblicz(s);

// Odpowiedź bez jednostki.
const beJedn = (o, jedn) => { assert.ok(o.endsWith(` ${jedn}`), o); return o.slice(0, -jedn.length - 1); };
const rowna = (v) => (o) => eq(W(o), v);
const rownaJ = (v, jedn) => (o) => eq(W(beJedn(o, jedn)), v);
const podstawaWykladnik = (o) => {
  const m = /^(.*?)([⁰¹²³⁴⁵⁶⁷⁸⁹]+)$/.exec(o);
  if (!m) return null;
  return [W(m[1]), BigInt([...m[2]].map((c) => GORNE.indexOf(c)).join(''))];
};
// "Jedna potęga": zapis z wykładnikiem o właściwej wartości.
const jednaPotega = (v) => (o) => podstawaWykladnik(o) !== null && !/[·:]/.test(o) && eq(W(o), v);
const ekstremum = (opcje, wielkosc) => {
  const posortowane = [...opcje].sort((a, b) => porownaj(W(a), W(b)));
  assert.notEqual(porownaj(W(posortowane[0]), W(posortowane[1])), 0);
  const cel = wielkosc ? posortowane.at(-1) : posortowane[0];
  return (o) => o === cel;
};
const lista = (s) => s.split('; ');
const RELACJE = { '>': (c) => c > 0, '≥': (c) => c >= 0, '<': (c) => c < 0, '≤': (c) => c <= 0 };
const SLOWA = { 'większe od': '>', 'nie mniejsze niż': '≥', 'mniejsze od': '<', 'nie większe niż': '≤' };
const calkowite = (warunek) => Array.from({ length: 101 }, (_, i) => i - 50).filter((k) => warunek(q(k)));
const sci = (o) => {
  const m = /^(\d+(?:,\d+)?) · 10(⁻?[⁰¹²³⁴⁵⁶⁷⁸⁹]+)$/.exec(o);
  return !!m && porownaj(W(m[1]), q(1)) >= 0 && porownaj(W(m[1]), q(10)) < 0;
};
const miedzy = (o, jedn = '') => {
  const m = new RegExp(`^między (\\d+)${jedn} a (\\d+)${jedn}$`).exec(o);
  assert.ok(m && Number(m[2]) === Number(m[1]) + 1, o);
  return [q(m[1]), q(m[2])];
};
// Czy (√x ± √y) leży powyżej a? Dokładnie, przez dwukrotne podnoszenie do kwadratu.
const wiekszeOd = (x, y, znak, a) => {
  if (znak === '+') {
    const reszta = a * a - x - y;
    return reszta < 0n || 4n * x * y > reszta * reszta;
  }
  // √x > a + √y  ⇔  x − a² − y > 2a√y
  const reszta = x - a * a - y;
  return reszta > 0n && reszta * reszta > 4n * a * a * y;
};

// Wzorzec treści → predykat poprawnej odpowiedzi.
const REGULY = [
  [/^Która z liczb: (.+) jest (największa|najmniejsza)\?$/, ([, l, n], p) => {
    assert.deepEqual([...lista(l)].sort(), [...p.odpowiedzi].sort());
    return ekstremum(p.odpowiedzi, n === 'największa');
  }],
  [/^Która z liczb: (.+) jest (ujemna|dodatnia)\?$/, ([, , rodzaj]) => (o) => (rodzaj === 'ujemna' ? W(o).l < 0n : W(o).l > 0n)],
  [/^Które wyrażenie ma (największą|najmniejszą) wartość: (.+)\?$/, ([, n], p) => ekstremum(p.odpowiedzi, n === 'największą')],
  [/^Jaka liczba jest przeciwna do liczby (.+)\?$/, ([, a]) => rowna(neg(W(a)))],
  [/^Jaka liczba jest odwrotna do liczby (.+)\?$/, ([, a]) => rowna(odwr(W(a)))],
  [/^Oblicz sumę liczby przeciwnej do (.+) i liczby odwrotnej do (.+)\.$/, ([, a, b]) => rowna(add(neg(W(a)), odwr(W(b))))],
  [/^Jaka jest odległość na osi liczbowej między liczbami (.+) i (.+)\?$/, ([, a, b]) => { const d = sub(W(a), W(b)); return rowna(d.l < 0n ? neg(d) : d); }],
  [/^Punkt na osi liczbowej odpowiada liczbie (.+)\. Jaka liczba leży w odległości (.+) na (prawo|lewo) od niego\?$/, ([, a, d, k]) => rowna(k === 'prawo' ? add(W(a), W(d)) : sub(W(a), W(d)))],
  [/^Które dwie liczby leżą na osi liczbowej w odległości (.+) od liczby (.+)\?$/, ([, d, a]) => (o) => {
    const [x, y] = o.split(' oraz ').map(W);
    return eq(x, sub(W(a), W(d))) && eq(y, add(W(a), W(d)));
  }],
  [/^Która liczba (spełnia warunek|nie spełnia warunku) x ([<>≤≥]) (.+)\?$/, ([, czy, r, a]) => (o) => RELACJE[r](cmp(W(o), W(a))) === !czy.startsWith('nie')],
  [/^Na osi liczbowej w punkcie (.+) narysowano kółko (zamalowane|niezamalowane) i zaznaczono wszystko na (prawo|lewo) od niego\./, ([, a, kolko, strona]) => (o) => o === `x ${strona === 'prawo' ? (kolko === 'zamalowane' ? '≥' : '>') : (kolko === 'zamalowane' ? '≤' : '<')} ${a}`],
  [/^Który warunek opisuje wszystkie liczby (większe od|nie mniejsze niż|mniejsze od|nie większe niż) (.+)\?$/, ([, s, a]) => (o) => o === `x ${SLOWA[s]} ${a}`],
  [/^Jaka jest (najmniejsza|największa) liczba całkowita spełniająca warunek x ([<>≤≥]) (.+)\?$/, ([, n, r, a]) => {
    const t = calkowite((k) => RELACJE[r](cmp(k, W(a))));
    assert.equal(r === '>' || r === '≥', n === 'najmniejsza');
    return rowna(q(n === 'najmniejsza' ? t[0] : t.at(-1)));
  }],
  [/^Ile liczb całkowitych spełnia jednocześnie warunki x ([>≥]) (.+) oraz x ([<≤]) (.+)\?$/, ([, r1, a, r2, b]) => rowna(q(calkowite((k) => RELACJE[r1](cmp(k, W(a))) && RELACJE[r2](cmp(k, W(b)))).length))],

  [/^Który iloczyn jest równy potędze (.+)\?$/, ([, w]) => (o) => {
    const [b, n] = podstawaWykladnik(w);
    const czynniki = o.split(' · ');
    return BigInt(czynniki.length) === n && czynniki.every((c) => eq(W(c), b));
  }],
  [/^Zapisz w postaci potęgi: (.+)\.$/, ([, w]) => (o) => {
    const [b, n] = podstawaWykladnik(o) ?? [];
    const czynniki = w.split(' · ');
    return !!b && !o.startsWith('−') && BigInt(czynniki.length) === n && czynniki.every((c) => eq(W(c), b));
  }],
  [/^Zapisz iloczyn (.+) z użyciem potęg\.$/, ([, w]) => (o) => {
    const ile = {};
    for (const c of w.split(' · ')) ile[c] = (ile[c] ?? 0) + 1;
    return o.split(' · ').sort().join() === Object.entries(ile).map(([c, n]) => `${c}${[...String(n)].map((z) => GORNE[z]).join('')}`).sort().join();
  }],
  [/^Zapisz sumę (.+) w postaci jednej potęgi\.$/, ([, w]) => jednaPotega(W(w))],
  [/^Zapisz w postaci jednej potęgi: (.+)\.$/, ([, w]) => jednaPotega(W(w))],
  [/^Zapisz liczbę (.+) jako potęgę o podstawie (\d)\.$/, ([, w, c]) => (o) => o.startsWith(c) && jednaPotega(W(w))(o)],
  [/^Zapisz w postaci potęgi liczby (\d): (.+)\.$/, ([, c, w]) => (o) => o.startsWith(c) && jednaPotega(W(w))(o)],
  [/^Jaki wykładnik należy wpisać w miejsce k, aby zachodziła równość (.+) = (.+)\?$/, ([, lewa, prawa]) => (o) => eq(W(lewa.replace('ᵏ', [...o].map((z) => GORNE[z]).join(''))), W(prawa))],
  [/^Jaki wykładnik należy wpisać w miejsce k w równości (.+) = (.+) · 10ᵏ\?$/, ([, a, m]) => (o) => eq(W(a), mul(W(m), pow(q(10), BigInt(o.replace('−', '-')))))],

  [/^Zapisz w notacji wykładniczej liczbę (.+)\.$/, ([, a]) => (o) => sci(o) && eq(W(o), W(a))],
  [/ to ([\d ,]+) (?:km|sztuk|m|g)\. Jak zapisać tę liczbę w notacji wykładniczej\?$/, ([, a]) => (o) => sci(o) && eq(W(o), W(a))],
  [/^Liczbę (.+) zapisz w notacji wykładniczej\.$/, ([, a]) => (o) => sci(o) && eq(W(o), W(a))],
  [/^Która liczba jest równa (.+ · 10.+)\?$/, ([, a]) => rowna(W(a))],

  [/^Pierwiastek (kwadratowy|sześcienny) z pewnej liczby jest równy (\d+)\./, ([, s, x]) => rowna(pow(q(x), s === 'kwadratowy' ? 2n : 3n))],
  [/^Sześcian ma objętość (\d+) cm³\. Oblicz (pole powierzchni całkowitej|sumę długości wszystkich krawędzi)/, ([, v, co]) => {
    const a = wymierne(pierwiastek(q(v), 3n));
    return co.startsWith('pole') ? rownaJ(mul(q(6), mul(a, a)), 'cm²') : rownaJ(mul(q(12), a), 'cm');
  }],
  [/^Kwadratow[ay] (?:płytka|dywan|plakat|serweta) ma pole (\d+) dm²\. (.+)$/, ([, pole, pytanie]) => {
    const a = wymierne(pierwiastek(q(pole), 2n));
    return rownaJ(pytanie.includes('obwód') ? mul(q(4), a) : a, 'dm');
  }],
  [/^Między którymi kolejnymi liczbami całkowitymi leży liczba (√|∛)(\d+)\?$/, ([, z, n]) => (o) => {
    const [a, b] = miedzy(o);
    const x = W(`${z}${n}`);
    return porownaj(a, x) < 0 && porownaj(x, b) < 0;
  }],
  [/^Między którymi kolejnymi liczbami całkowitymi leży wartość wyrażenia √(\d+) (\+|−) √(\d+)\?$/, ([, x, znak, y]) => (o) => {
    const [a, b] = miedzy(o).map((v) => v.l);
    return wiekszeOd(BigInt(x), BigInt(y), znak, a) && !wiekszeOd(BigInt(x), BigInt(y), znak, b);
  }],
  [/^Która liczba leży między (\d+) a (\d+)\?$/, ([, a, b]) => (o) => porownaj(q(a), W(o)) < 0 && porownaj(W(o), q(b)) < 0],
  [/^Jaka liczba całkowita a spełnia warunek a ≤ (.+) < a \+ 1\?$/, ([, x]) => (o) => porownaj(W(o), W(x)) <= 0 && porownaj(W(x), add(W(o), q(1))) < 0],
  [/^Jaka jest najmniejsza liczba całkowita większa od (.+)\?$/, ([, x]) => (o) => porownaj(W(o), W(x)) > 0 && porownaj(sub(W(o), q(1)), W(x)) <= 0],
  [/^Która liczba jest (większa|mniejsza) od (.+)\?$/, ([, k, x]) => (o) => porownaj(W(o), W(x)) === (k === 'większa' ? 1 : -1)],
  [/^Kwadratowy ogród ma pole (\d+) m²\./, ([, pole]) => (o) => {
    const [a, b] = miedzy(o, ' m').map((v) => v.l * v.l);
    return a < BigInt(pole) && BigInt(pole) < b;
  }],
  [/^Wyłącz czynnik przed znak pierwiastka: (.+)\.$/, ([, x]) => (o) => {
    const m = /^(\d+)(√|∛)(\d+)$/.exec(o);
    // Postać wyłączona do końca: pod pierwiastkiem nie zostaje żaden czynnik.
    return !!m && eq(W(o), W(x)) && W(`${m[2]}${m[3]}`).l === 1n;
  }],
  [/^Włącz czynnik pod znak pierwiastka: (.+)\.$/, ([, x]) => (o) => /^[√∛]\d+$/.test(o) && eq(W(o), W(x))],
  [/^Oblicz i wyłącz czynnik przed znak pierwiastka: (.+)\.$/, ([, w]) => rowna(W(w))],
  [/^Prostokąt ma boki długości (.+) cm i (.+) cm\. Jakie jest jego pole\?$/, ([, a, b]) => rownaJ(mul(W(a), W(b)), 'cm²')],
  [/^Oblicz: (.+)\.$/, ([, w]) => rowna(W(w))],
];

// Każda równość w omówieniu musi być prawdziwa. Sprawdzane są łańcuchy
// liczbowe; fragmenty z literami i słowami rozdzielają wyrażenia.
const WYRAZENIE = '[\\d√∛(−][\\d ,/()+−·:√∛⁰¹²³⁴⁵⁶⁷⁸⁹⁻]*';
const ROWNOSCI = new RegExp(`${WYRAZENIE}(?: = ${WYRAZENIE})+`, 'g');
function przytnij(s) {
  let w = s.trim().replace(/[ ,:;·(+−]+$/, '');
  const ile = (z) => w.split(z).length - 1;
  while (ile('(') < ile(')') && w.endsWith(')')) w = w.slice(0, -1).trim();
  while (ile('(') > ile(')') && w.startsWith('(')) w = w.slice(1).trim();
  return w;
}
function sprawdzRownosci(omowienie) {
  let ile = 0;
  // Dzielenie to " : " ze spacjami; dwukropek przy słowie tylko wprowadza wyliczenie.
  for (const [ciag] of omowienie.replace(/(?<! ):|,(?= )/g, '.').matchAll(ROWNOSCI)) {
    const strony = ciag.split(' = ').map(przytnij);
    // Urwany koniec po literze (np. "k = 6 : 2") ma po obu stronach liczby.
    if (strony.some((x) => !x)) continue;
    const wartosci = strony.map(W);
    for (const v of wartosci.slice(1)) assert.ok(eq(v, wartosci[0]), `fałszywa równość "${ciag}" w: ${omowienie}`);
    ile++;
  }
  return ile;
}

test('Q10b: odpowiedź, dystraktory, omówienie i determinizm na każdym poziomie', () => {
  assert.equal(NOWE.length, 9);
  const uzyte = new Set();
  let rownosci = 0;
  for (const gen of NOWE) {
    for (const poziom of [1, 2, 3]) {
      const typy = new Set();
      for (let seed = 0; seed < SEEDY; seed++) {
        const w = utworzPytanie(gen, { los: utworzLosowanie(seed), poziom, limitProb: 1 });
        assert.ok(w.ok, `${gen.id} p${poziom} seed ${seed}: ${w.powod}`);
        const p = w.pytanie;
        const opis = `${gen.id} p${poziom} seed ${seed}: ${p.tresc} ${JSON.stringify(p.odpowiedzi)}`;
        const i = REGULY.findIndex(([wzor]) => wzor.test(p.tresc));
        assert.ok(i >= 0, `brak reguły: ${opis}`);
        uzyte.add(i);
        const [wzor, regula] = REGULY[i];
        const dobra = regula(wzor.exec(p.tresc), p);
        assert.equal(p.odpowiedzi.length, 4, opis);
        assert.deepEqual(p.odpowiedzi.map((o) => !!dobra(o)), p.odpowiedzi.map((_, j) => j === p.indeksPoprawnej), opis);
        assert.doesNotMatch(`${p.tresc} ${p.odpowiedzi.join(' ')} ${p.omowienie}`, /undefined|NaN|null|Infinity|\[object|-\d|\b1[√∛]|\b0[√∛]/, opis);
        rownosci += sprawdzRownosci(p.omowienie);
        assert.ok(p.omowienie.length >= 20, opis);
        typy.add(p.klucz.split(':')[1]);
        if (seed % 100 === 0) assert.deepEqual(utworzPytanie(gen, { los: utworzLosowanie(seed), poziom }), utworzPytanie(gen, { los: utworzLosowanie(seed), poziom }));
      }
      assert.ok(typy.size >= 2, `${gen.id} p${poziom}: za mało typów rozumowania`);
    }
  }
  assert.deepEqual(REGULY.map((_, i) => i).filter((i) => !uzyte.has(i)), [], 'nieużyte reguły');
  assert.ok(rownosci > 10000, `sprawdzone równości: ${rownosci}`);
});

test('Q10b: ten sam klucz to to samo zadanie', () => {
  for (const gen of NOWE) {
    for (const poziom of [1, 2, 3]) {
      const poKluczu = new Map();
      for (let seed = 0; seed < SEEDY; seed++) {
        const p = utworzPytanie(gen, { los: utworzLosowanie(seed), poziom }).pytanie;
        // Równe wartości w różnym zapisie (np. (−0,5)⁴ i (−1/2)⁴) to ta sama odpowiedź.
        let poprawna = p.odpowiedzi[p.indeksPoprawnej];
        try { poprawna = klucz(W(poprawna)); } catch { /* odpowiedź słowna */ }
        if (poKluczu.has(p.klucz)) assert.equal(poprawna, poKluczu.get(p.klucz), `${p.klucz}: ${p.tresc}`);
        else poKluczu.set(p.klucz, poprawna);
      }
      assert.ok(poKluczu.size >= 30, `${gen.id} p${poziom}: ${poKluczu.size}`);
    }
  }
});

test('Q10b: quizy 20/25/30 z trzech działów i z każdego osobno, bez powtórzeń', () => {
  const dzialy = ['wymierne', 'potegi', 'pierwiastki'];
  for (const wybrane of [dzialy, ...dzialy.map((d) => [d])]) {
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

test('Q10b: program.json – mapowanie, statusy i pokrycie', () => {
  const VII = program.klasy.find((k) => k.klasa === 7);
  const z = VII.dzialy.slice(0, 3).flatMap((d) => d.zagadnienia.map((x) => ({ ...x, dzial: d.id })));
  assert.ok(z.every((x) => x.status !== 'planowane' && x.generatory.length === 1));
  assert.deepEqual(z.flatMap((x) => x.generatory).filter((id) => id.startsWith('kl7.')).sort(), NOWE.map((g) => g.id).sort());
  for (const gen of NOWE) {
    const wpis = z.find((x) => x.generatory[0] === gen.id);
    assert.deepEqual([gen.dzial, gen.zagadnienie], [wpis.dzial, wpis.id], gen.id);
  }
  const { wymaganiaVII_VIII: w } = program.podstawy.pp2017;
  for (const id of ['I.1', 'I.2', 'I.3', 'I.4', 'I.5', 'II.1', 'II.2', 'II.3', 'II.4', 'II.5']) assert.equal(w[`M.VII-VIII.${id}`].pokrycie, 'pełne', id);
  assert.equal(w['M.VII-VIII.X.1'].pokrycie, 'częściowe');
});
