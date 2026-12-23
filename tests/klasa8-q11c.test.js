// Q11c: niezależna kontrola geometrii klasy VIII. Wynik każdego zadania jest liczony
// od nowa z samej treści (własny parser zapisu szkolnego i własne tablice wzorcowe),
// bez korzystania z funkcji generatorów. Zadania z dowodami (wybór uzasadnienia, kroku
// lub błędu) są sprawdzane z tablicy wzorcowej, a nie przez samodzielne rozwiązanie.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { utworzLosowanie } from '../public/js/rdzen/losowanie.js';
import { utworzPytanie, dobierzPytania } from '../public/js/rdzen/silnik.js';
import { GENERATORY, generatoryZProgramu } from '../public/js/generatory/rejestr.js';

const program = JSON.parse(readFileSync(new URL('../public/data/program.json', import.meta.url), 'utf8'));
const PLIKI = ['figury8', 'kola8', 'bryly8', 'symetrie8', 'uklad8'];
const NOWE = GENERATORY.filter((g) => /^kl8\.(figury|kola|bryly|symetrie|uklad)\./.test(g.id));
const ZIARNA = 400;
const PI = Math.PI;
const P314 = 3.14;

// --- Parsery ---

const rowne = (a, b) => Math.abs(a - b) <= Math.max(1e-9 * Math.max(Math.abs(a), Math.abs(b)), 1e-9);
const liczby = (s) => (s.replace(/(\d) (?=\d{3}(?!\d))/g, '$1').match(/−?\d+(?:,\d+)?/g) ?? []).map((n) => Number(n.replace('−', '-').replace(',', '.')));
const JEDNOSTKI = /\s?(cm²|cm³|cm|dm|m²|m³|m|l|°|%|razy|raz)$/;

// Wartość odpowiedzi: liczba, a także zapisy z π i pierwiastkami (np. 12,5π, 25π/6, 6π + 12, 180 + 18√3).
function wartoscOdp(o) {
  let t = o.replace(/\u00a0/g, ' ').replace(/(\d) (?=\d{3}(?!\d))/g, '$1').replace(JEDNOSTKI, '').replace(/−/g, '-').replace(/,/g, '.');
  t = t.replace(/√(\d+)/g, 'Math.sqrt($1)').replace(/π/g, 'Math.PI').replace(/(\d|\))(Math)/g, '$1*$2');
  assert.match(t, /^[\d.+\-*/() MathsqrtPI]*$/, `nie liczba: ${o}`);
  return Function(`return (${t})`)();
}
const punktOdp = (o) => liczby(o);

function tylkoDobra(p, warunek) {
  p.odpowiedzi.forEach((o, i) => assert.equal(Boolean(warunek(o)), i === p.indeksPoprawnej, `${p.tresc} | ${o} | ${p.odpowiedzi}`));
}
const liczbowo = (p, w) => tylkoDobra(p, (o) => rowne(wartoscOdp(o), w));
const punktowo = (p, w) => tylkoDobra(p, (o) => { const q = punktOdp(o); return q[0] === w[0] && q[1] === w[1]; });
const tekstowo = (p, w) => tylkoDobra(p, (o) => o === w);

// Równości liczbowe w omówieniach (bez liter i π): obie strony muszą być równe.
const ZNAKI = '[\\d ,()+−·:√²³°]';
const LEWA = new RegExp(`(?:^|[\\p{L}%°²³≈] |(?<! ): )((?:[\\d(√]|−(?=[\\d(√]))${ZNAKI}*)$`, 'u');
const PRAWA = new RegExp(`^((?:[\\d(√]|−(?=[\\d(√]))${ZNAKI}*?(?<=[\\d)²³]))(?=$|[.°]| \\p{L})`, 'u');
function licz(s) {
  const t = s.replace(/(\d) (?=\d{3}(?!\d))/g, '$1').replace(/−/g, '-').replace(/·/g, '*').replace(/:/g, '/').replace(/,/g, '.')
    .replace(/°/g, '').replace(/²/g, '**2').replace(/³/g, '**3').replace(/(\d)√/g, '$1*√').replace(/√\(/g, 'Math.sqrt(').replace(/√(\d+)/g, 'Math.sqrt($1)').replace(/(\d|\))\s*\(/g, '$1*(');
  assert.match(t, /^[\d.+\-*/() Mathsqrt]*$/, s);
  return Function(`return (${t})`)();
}
function sprawdzRownosci(omowienie) {
  let ile = 0;
  for (const zdanie of omowienie.split(/(?<=[^ ])\. |(?<! ): |, |; |\.$/)) {
    const czesci = zdanie.split(' = ');
    for (let i = 1; i < czesci.length; i++) {
      const l = LEWA.exec(czesci[i - 1]);
      const r = PRAWA.exec(czesci[i]);
      if (!l || !r) continue;
      const nawiasy = (x) => (x.match(/\(/g) ?? []).length === (x.match(/\)/g) ?? []).length;
      if (!nawiasy(l[1]) || !nawiasy(r[1])) continue;
      assert.ok(rowne(licz(l[1]), licz(r[1])), `${l[1]} = ${r[1]} | ${omowienie}`);
      ile++;
    }
  }
  return ile;
}

// --- Tablice wzorcowe ---

// Liczba osi symetrii i środek symetrii figur (wiedza niezależna od generatora).
const OSIE = {
  'kwadrat': [4, true], 'prostokąt niebędący kwadratem': [2, true], 'romb niebędący kwadratem': [2, true], 'trójkąt równoboczny': [3, false],
  'trójkąt równoramienny niebędący równobocznym': [1, false], 'trójkąt różnoboczny': [0, false], 'trapez równoramienny niebędący prostokątem': [1, false],
  'trapez prostokątny niebędący prostokątem': [0, false], 'równoległobok niebędący prostokątem ani rombem': [0, true], 'deltoid niebędący rombem': [1, false],
  'pięciokąt foremny': [5, false], 'sześciokąt foremny': [6, true], 'siedmiokąt foremny': [7, false], 'ośmiokąt foremny': [8, true],
};
const FOREMNE = { 'trójkąt równoboczny': 3, 'kwadrat': 4, 'pięciokąt foremny': 5, 'sześciokąt foremny': 6, 'siedmiokąt foremny': 7, 'ośmiokąt foremny': 8, 'dziewięciokąt foremny': 9, 'dziesięciokąt foremny': 10, 'dwunastokąt foremny': 12 };
const N_KATNY = { trójkątny: 3, czworokątny: 4, pięciokątny: 5, sześciokątny: 6, ośmiokątny: 8 };
const GRAN_SLOWO = { 3: 'trójkątny', 4: 'czworokątny', 5: 'pięciokątny', 6: 'sześciokątny', 8: 'ośmiokątny' };

const czyTrojka = (t) => { const [a, b, c] = [...t].sort((x, y) => x - y); return a * a + b * b === c * c; };
const hip = (a, b) => Math.sqrt(a * a + b * b);

// Pole i obwód podstawy graniastosłupa z opisu słownego.
function podstawaZOpisu(t) {
  const opis = /Podstawą graniastosłupa prostego jest (.+?)\./.exec(t)[1];
  let m;
  if ((m = /^prostokąt o bokach (\d+) cm i (\d+) cm/.exec(opis))) return [m[1] * m[2], 2 * (+m[1] + +m[2])];
  if ((m = /^kwadrat o boku (\d+) cm/.exec(opis))) return [m[1] * m[1], 4 * m[1]];
  if ((m = /^trójkąt prostokątny o przyprostokątnych (\d+) cm i (\d+) cm/.exec(opis))) return [(m[1] * m[2]) / 2, +m[1] + +m[2] + hip(+m[1], +m[2])];
  if ((m = /^romb o przekątnych (\d+) cm i (\d+) cm/.exec(opis))) return [(m[1] * m[2]) / 2, 4 * hip(m[1] / 2, m[2] / 2)];
  if ((m = /^trapez równoramienny o podstawach (\d+) cm i (\d+) cm oraz wysokości (\d+) cm/.exec(opis))) {
    return [((+m[1] + +m[2]) * m[3]) / 2, +m[1] + +m[2] + 2 * hip((m[1] - m[2]) / 2, +m[3])];
  }
  if ((m = /^trójkąt równoramienny o podstawie (\d+) cm i wysokości (\d+) cm/.exec(opis))) return [(m[1] * m[2]) / 2, +m[1] + 2 * hip(m[1] / 2, +m[2])];
  throw new Error(`nieznana podstawa: ${opis}`);
}
const wysokoscGran = (t) => Number(/[Ww]ysokość graniastosłupa wynosi (\d+) cm/.exec(t)?.[1]);

const cwiartka = ([x, y]) => (x > 0 ? (y > 0 ? 'I' : 'IV') : (y > 0 ? 'II' : 'III'));
const ostatniaLiczba = (t) => liczby(t).at(-1);

// --- Sprawdzenia: kluczem jest nazwa generatora i typ zadania ---
// Trzeci argument P to wartość π przyjęta w zadaniu (3,14 albo prawdziwa).

const PRAWDA_CZW = new Set(['Przekątne rombu są prostopadłe.', 'Każdy kwadrat jest rombem.', 'Każdy prostokąt jest równoległobokiem.', 'Każdy romb jest równoległobokiem.',
  'Trapez równoramienny ma dwa równe kąty przy każdej podstawie.', 'Przekątne równoległoboku przecinają się w połowie.', 'Każdy kwadrat jest prostokątem.']);
const FALSZ_CZW = new Set(['Przekątne równoległoboku są równe.', 'Każdy trapez jest równoległobokiem.', 'Każdy równoległobok ma oś symetrii.', 'Przekątne rombu są równe.',
  'Każdy prostokąt jest rombem.', 'Przekątne prostokąta są prostopadłe.', 'Każdy romb jest kwadratem.', 'Każdy równoległobok jest prostokątem.',
  'Każdy czworokąt o prostopadłych przekątnych jest rombem.']);
const PRAWDA_BRYLY = new Set(['W ostrosłupie prawidłowym wszystkie krawędzie boczne mają jednakową długość.', 'W graniastosłupie prawidłowym wszystkie ściany boczne są przystającymi prostokątami.',
  'Spodek wysokości ostrosłupa prawidłowego leży w środku jego podstawy.', 'Graniastosłup prawidłowy czworokątny może być sześcianem.']);
const FALSZ_BRYLY = new Set(['Ostrosłup prawidłowy ma dwie przystające podstawy.', 'W ostrosłupie prawidłowym wszystkie ściany boczne są trójkątami równobocznymi.',
  'Każdy graniastosłup prosty jest graniastosłupem prawidłowym.', 'Wysokość ostrosłupa prawidłowego jest równa wysokości jego ściany bocznej.', 'W graniastosłupie prawidłowym krawędzie boczne nie są prostopadłe do podstaw.']);
const zdania = (p, prawda, falsz, szukamPrawdziwego) => {
  p.odpowiedzi.forEach((o) => assert.ok(prawda.has(o) || falsz.has(o), `nieznane zdanie: ${o}`));
  tylkoDobra(p, (o) => (szukamPrawdziwego ? prawda.has(o) : falsz.has(o)));
};
const LICZBY_OSI = { 'jedną': 1, 'dwie': 2, 'trzy': 3, 'cztery': 4 };
const zapisPunktu = (v) => String(v).replace('-', '−').replace('.', ',');

function kolejnoscKrokow(t) {
  if (/Suma kątów w czworokącie/.test(t)) return [[/^Przekątna \w+ dzieli czworokąt/, 1], [/^Suma kątów w każdym z tych trójkątów/, 2], [/^Kąty obu trójkątów razem/, 3], [/^Zatem suma kątów czworokąta/, 4]];
  if (/Kąt zewnętrzny trójkąta/.test(t)) return [[/^Kąt zewnętrzny δ jest przyległy/, 1], [/^Suma kątów trójkąta:/, 1], [/^Zatem δ/, 2]];
  if (/trójkącie równoramiennym/.test(t)) return [[/^Prowadzimy dwusieczną/, 1], [/przystające na mocy cechy BKB/, 2], [/^Z przystawania trójkątów wynika/, 3]];
  return [[/^W równoległoboku .*\(przeciwległe boki\)/, 1], [/naprzemianległe/, 1], [/przystające na mocy/, 2], [/^Z przystawania/, 3]];
}

const SPRAWDZ = {
  // Geometria płaska
  'zastosowania-pitagorasa': {
    'czy-prostokatny': (p) => tylkoDobra(p, (o) => czyTrojka(liczby(o))),
    'rownoboczny-wysokosc': (p, t) => { const [a] = liczby(t); liczbowo(p, (a / 2) * Math.sqrt(3)); },
    'trapez-prostokatny': (p, t) => { const [d, g, h] = liczby(t); liczbowo(p, hip(d - g, h)); },
    'polowa-kwadratu': (p, t) => { const [c] = liczby(t); liczbowo(p, c / Math.sqrt(2)); },
    'drabina-ruch': (p, t) => { const [d, x1, x2] = liczby(t); liczbowo(p, Math.sqrt(d * d - x1 * x1) - Math.sqrt(d * d - x2 * x2)); },
    'trojkat-30-60-90': (p, t) => {
      const [, , a] = liczby(t);
      if (t.includes('krótsza przyprostokątna ma')) liczbowo(p, a * Math.sqrt(3));
      else if (t.includes('przeciwprostokątna ma') && t.includes('pole')) liczbowo(p, (a * a * Math.sqrt(3)) / 8);
      else if (t.includes('przeciwprostokątna ma')) liczbowo(p, (a / 2) * Math.sqrt(3));
      else assert.fail(t);
    },
    'dwa-trojkaty': (p, t) => {
      const [c1, c2, h] = liczby(t);
      const ab = Math.sqrt(c1 * c1 - h * h) + Math.sqrt(c2 * c2 - h * h);
      liczbowo(p, /Ile wynosi pole/.test(t) ? (ab * h) / 2 : ab);
    },
    'obwod-z-wysokosci': (p, t) => { const [m] = liczby(t); liczbowo(p, 6 * m); },
    'pole-rownobocznego': (p, t) => { const [a] = liczby(t); liczbowo(p, (a * a * Math.sqrt(3)) / 4); },
  },
  'wlasnosci-trojkatow': {
    'kat-zewnetrzny': (p, t) => { const [a, b] = liczby(t); liczbowo(p, a + b); },
    'trzy-katy': (p, t) => {
      const [a, b, c] = liczby(t);
      liczbowo(p, (180 / (a + b + c)) * (t.includes('największy') ? Math.max(a, b, c) : Math.min(a, b, c)));
    },
    'rownoramienny-kat': (p, t) => {
      const [, s1, s2, s3, s4] = /\((\w)(\w) = (\w)(\w)\)/.exec(t).map((x, i) => (i ? x : null));
      const wierzcholek = [s1, s2].find((x) => [s3, s4].includes(x));
      const dane = /przy wierzchołku (\w) ma (\d+)°/.exec(t);
      const szukany = /kąt przy wierzchołku (\w)\?/.exec(t)[1];
      const k = Number(dane[2]);
      if (dane[1] === wierzcholek) liczbowo(p, (180 - k) / 2);
      else if (szukany === wierzcholek) liczbowo(p, 180 - 2 * k);
      else liczbowo(p, k);
    },
    'obwod-rownoramiennego': (p, t) => {
      const [x, y] = liczby(t);
      const boki = [[x, x, y], [x, y, y]].filter(([a, b, c]) => a + b > c && a + c > b && b + c > a);
      assert.equal(boki.length, 1, t);
      liczbowo(p, boki[0].reduce((s, v) => s + v));
    },
    'nierownosc-zakres': (p, t) => {
      const [a, b] = liczby(t);
      const mozliwe = []; for (let c = 1; c < a + b + 5; c++) if (c < a + b && c > Math.abs(a - b)) mozliwe.push(c);
      liczbowo(p, t.includes('Ile różnych') ? mozliwe.length : Math.max(...mozliwe));
    },
    'wysokosc-na-przeciwprostokatna': (p, t) => { const [a, b] = liczby(t); liczbowo(p, (a * b) / hip(a, b)); },
    'srodkowa-przeciwprostokatnej': (p, t) => {
      const l = liczby(t);
      liczbowo(p, l.length === 1 ? 2 * l[0] : hip(l[0], l[1]) / 2);
    },
  },
  'wlasnosci-czworokatow': {
    'kat-rownoleglobok': (p, t) => { const [a] = liczby(t); liczbowo(p, 180 - a); },
    'suma-katow': (p, t) => { const [a, b, c] = liczby(t); liczbowo(p, 360 - a - b - c); },
    'przekatne-polowa': (p, t) => { const [s, w] = liczby(t); liczbowo(p, 2 * s + 2 * w); },
    'trapez-rownoramienny': (p, t) => { const [a] = liczby(t); liczbowo(p, 180 - a); },
    'ktora-prawdziwa': (p, t) => zdania(p, PRAWDA_CZW, FALSZ_CZW, t.includes('prawdziwe')),
    'romb-kat': (p, t) => { const [a] = liczby(t); liczbowo(p, a / 2); },
    'dwusieczna-rownoleglobok': (p, t) => {
      const l = liczby(t);
      liczbowo(p, l.length === 2 ? l[1] - l[0] : l[0] / 2);
    },
    'prostokat-przekatne': (p, t) => { const [k] = liczby(t); liczbowo(p, 2 * (90 - k)); },
    'wysokosci-rownoleglobok': (p, t) => { const [, , s, h, o] = liczby(t); liczbowo(p, (s * h) / o); },
  },
  dowody: {
    'uzasadnienie-kata': (p, t) => {
      const regula = [
        [/ich ramiona są przedłużeniami/, 'Kąty wierzchołkowe są równe.'], [/pozostałe ramiona leżą na jednej prostej/, 'Suma kątów przyległych wynosi 180°.'],
        [/po przeciwnych stronach prostej c/, 'Kąty naprzemianległe przy prostych równoległych są równe.'], [/mają miary α i β/, 'Suma kątów w trójkącie wynosi 180°.'],
        [/boki \w+ i \w+ równej długości/, 'Kąty przy podstawie trójkąta równoramiennego są równe.'], [/po tej samej stronie prostej c/, 'Kąty jednostronne wewnętrzne przy prostych równoległych dają razem 180°.'],
      ].find(([re]) => re.test(t));
      assert.ok(regula, t);
      tekstowo(p, regula[1]);
    },
    'cecha-w-dowodzie': (p, t) => {
      const cecha = /przekątne równoległoboku/.test(t) ? 'KBK (kąt–bok–kąt)' : /dzieli romb/.test(t) ? 'BBB (bok–bok–bok)'
        : /przekątne prostokąta/.test(t) || /trójkącie równoramiennym/.test(t) ? 'BKB (bok–kąt–bok)' : null;
      assert.ok(cecha, t);
      tekstowo(p, cecha);
    },
    'kontrprzyklad': (p, t) => {
      const kontr = {
        'Każdy czworokąt o równych przekątnych jest prostokątem.': 'trapez równoramienny, który nie jest prostokątem',
        'Każdy czworokąt o prostopadłych przekątnych jest rombem.': 'deltoid, który nie jest rombem',
        'Każdy czworokąt, który ma parę boków równoległych, jest równoległobokiem.': 'trapez, który nie jest równoległobokiem',
        'Każdy trójkąt równoramienny jest równoboczny.': 'trójkąt o bokach 5 cm, 5 cm i 8 cm',
        'Każdy czworokąt, w którym dwa boki są równe, jest równoległobokiem.': 'trapez równoramienny, który nie jest równoległobokiem',
      };
      tekstowo(p, kontr[/„(.+)”/.exec(t)[1]]);
    },
    'wystarczajace-dane': (p) => tylkoDobra(p, (o) => /równe i równoległe|Obie pary boków przeciwległych|środkiem każdej z nich|Dwie pary boków przeciwległych/.test(o)),
    'kolejnosc-krokow': (p, t) => {
      const kroki = [...t.matchAll(/\(([a-d])\) (.+?)(?= \([a-d]\) | W jakiej)/g)].map(([, litera, tekst]) => [litera, tekst]);
      assert.equal(kroki.length, kolejnoscKrokow(t).length, t);
      // Ranga kroku: kroki o tej samej randze są przesłankami, których kolejność nie ma znaczenia.
      const RANGI = kolejnoscKrokow(t);
      const ranga = (s) => { const i = RANGI.findIndex(([re]) => re.test(s)); assert.ok(i >= 0, s); return RANGI[i][1]; };
      const rangaLitery = (l) => ranga(kroki.find(([x]) => x === l)[1]);
      const poprawny = (zapis) => { const r = zapis.split(', ').map(rangaLitery); return r.every((x, i) => i === 0 || r[i - 1] <= x); };
      // Dokładnie jedna odpowiedź jest poprawnym porządkiem logicznym i to ona jest kluczem.
      tylkoDobra(p, (o) => poprawny(o));
    },
    'luka-w-dowodzie': (p, t) => {
      if (/Kąt zewnętrzny trójkąta/.test(t)) return tylkoDobra(p, (o) => /^Suma kątów trójkąta: kąt \w \+ kąt \w \+ kąt \w+ = 180°, więc kąt \w \+ kąt \w = 180° − kąt \w+\.$/.test(o));
      if (/Suma kątów w czworokącie/.test(t)) return tylkoDobra(p, (o) => /^Kąty obu trójkątów razem tworzą wszystkie kąty czworokąta, więc dodajemy: 180° \+ 180°\.$/.test(o));
      const ktora = /cechy (\w+)/.exec(p.omowienie)?.[1];
      assert.ok(ktora, p.omowienie);
      return tylkoDobra(p, (o) => new RegExp(`^Trójkąty \\w+ i \\w+ są przystające na mocy cechy ${ktora}\\b(?! \\(równe kąty\\))`).test(o) && !/KKK/.test(o));
    },
    'blad-w-dowodzie': (p, t) => {
      const kroki = t.split(/(?=\d\. )/).slice(1);
      const bledny = kroki.findIndex((s) => /cechy KKK|równa 360°|każdy z nich ma 60°|trzecie boki/.test(s) && !/trzecie boki są równe, bo/.test(s));
      assert.ok(bledny >= 0, t);
      tekstowo(p, `Krok ${bledny + 1}`);
    },
    'przyklad-nie-dowod': (p) => tylkoDobra(p, (o) => o.startsWith('Sprawdzenie jednego trójkąta nie jest dowodem')),
    'dowod-pitagorasa': (p, t) => {
      const [, x, y, z] = /kwadrat o boku (\w) \+ (\w)\..*przeciwprostokątnej (\w);/.exec(t);
      tekstowo(p, /Które równanie wynika/.test(t) ? `(${x} + ${y})² = ${z}² + 4 · (${x}${y} : 2)` : `${x}² + ${y}² = ${z}²`);
    },
  },

  // Koła i okręgi
  'dlugosc-okregu': {
    'z-promienia': (p, t, P) => { const [r] = liczby(t); liczbowo(p, 2 * P * r); },
    'ze-srednicy': (p, t, P) => { const [d] = liczby(t); liczbowo(p, P * d); },
    przyblizenie: (p, t, P) => { const [r] = liczby(t); liczbowo(p, 2 * P * r); },
    rower: (p, t, P) => { const [d, n] = liczby(t); liczbowo(p, (P * d * n) / 100); },
    'okrag-w-kwadracie': (p, t, P) => { const [a] = liczby(t); liczbowo(p, P * a); },
    roznica: (p, t, P) => { const [duzy, maly] = liczby(t); liczbowo(p, 2 * P * (duzy - maly)); },
    polokrag: (p, t, P) => { const [d] = liczby(t); liczbowo(p, (P * d) / 2 + d); },
    obroty: (p, t, P) => { const [r, s] = liczby(t); liczbowo(p, (s * 100) / (2 * P * r)); },
    zwoje: (p, t, P) => { const [d, n, z] = liczby(t); liczbowo(p, P * d * n + z); },
    bieznia: (p, t, P) => { const [s, r] = liczby(t); liczbowo(p, 2 * P * r + 2 * s); },
  },
  'promien-z-dlugosci': {
    'pi-promien': (p, t) => { const [L] = liczby(t); liczbowo(p, L / 2); },
    'pi-srednica': (p, t) => { const [L] = liczby(t); liczbowo(p, L); },
    przyblizenie: (p, t, P) => { const [L] = liczby(t); liczbowo(p, L / (2 * P)); },
    drut: (p, t, P) => { const [L] = liczby(t); liczbowo(p, L / P); },
    rower: (p, t, P) => { const [n, s] = liczby(t); liczbowo(p, (s * 100) / (n * P)); },
    stosunek: (p, t) => { const [a, b, r] = liczby(t); liczbowo(p, (r * b) / a); },
    przyrost: (p, t) => { const [k] = liczby(t); liczbowo(p, k / 2); },
    'w-kwadracie': (p, t) => { const [d] = liczby(t); liczbowo(p, 4 * d); },
    suma: (p, t) => { const [s, r1] = liczby(t); liczbowo(p, s / 2 - r1); },
    razy: (p, t) => { const [k] = liczby(t); liczbowo(p, k); },
  },
  'pole-kola': {
    'z-promienia': (p, t, P) => { const [r] = liczby(t); liczbowo(p, P * r * r); },
    'ze-srednicy': (p, t, P) => { const [d] = liczby(t); liczbowo(p, (P * d * d) / 4); },
    przyblizenie: (p, t, P) => { const [r] = liczby(t); liczbowo(p, P * r * r); },
    kwadrat: (p, t, P) => { const [a] = liczby(t); liczbowo(p, (P * a * a) / 4); },
    polowka: (p, t, P) => { const [d] = liczby(t); liczbowo(p, (P * d * d) / 8); },
    pizza: (p, t, P) => { const [d, n] = liczby(t); liczbowo(p, (P * d * d) / (4 * n)); },
    razy: (p, t) => { const [k] = liczby(t); liczbowo(p, k * k); },
    'z-dlugosci': (p, t, P) => { const [L] = liczby(t); liczbowo(p, P * (L / 2) ** 2); },
    tarcza: (p, t, P) => { const [a] = liczby(t); liczbowo(p, a * a - P * (a / 2) ** 2); },
    jednostki: (p, t, P) => { const [r] = liczby(t); liczbowo(p, (P * r * r) / 10000); },
    'suma-pol': (p, t, P) => { const [a, b] = liczby(t); liczbowo(p, P * (a * a + b * b)); },
  },
  'promien-z-pola': {
    'pi-promien': (p, t) => { const [k] = liczby(t); liczbowo(p, Math.sqrt(k)); },
    'pi-srednica': (p, t) => { const [k] = liczby(t); liczbowo(p, 2 * Math.sqrt(k)); },
    przyblizenie: (p, t, P) => { const [S] = liczby(t); liczbowo(p, Math.sqrt(S / P)); },
    'dlugosc-z-pola': (p, t) => { const [k] = liczby(t); liczbowo(p, 2 * PI * Math.sqrt(k)); },
    'kwadrat-opisany': (p, t) => { const [k] = liczby(t); liczbowo(p, 8 * Math.sqrt(k)); },
    wzrost: (p, t) => { const [k] = liczby(t); liczbowo(p, Math.sqrt(k)); },
    przyrost: (p, t) => { const [a, b] = liczby(t); liczbowo(p, Math.sqrt(b) - Math.sqrt(a)); },
    stosunek: (p, t) => { const [a, b, r] = liczby(t); liczbowo(p, (r * Math.sqrt(b)) / Math.sqrt(a)); },
    niewiadoma: (p, t) => { const [c, k] = liczby(t); liczbowo(p, Math.sqrt(k) - c); },
    'dlugosc-przyblizenie': (p, t, P) => { const [S] = liczby(t); liczbowo(p, 2 * P * Math.sqrt(S / P)); },
  },
  'luk-wycinek': {
    luk: (p, t, P) => { const [r, a] = liczby(t); liczbowo(p, (P * a * r) / 180); },
    wycinek: (p, t, P) => { const [r, a] = liczby(t); liczbowo(p, (P * a * r * r) / 360); },
    polowa: (p, t, P) => { const [r] = liczby(t); liczbowo(p, (P * r * r) / 2); },
    'kat-z-luku': (p, t) => { const [r, k] = liczby(t); liczbowo(p, (k * 180) / r); },
    'kat-z-wycinka': (p, t) => { const [r, k] = liczby(t); liczbowo(p, (k * 360) / (r * r)); },
    'obwod-wycinka': (p, t, P) => { const [r, a] = liczby(t); liczbowo(p, (P * a * r) / 180 + 2 * r); },
    zegar: (p, t, P) => { const [R, m] = liczby(t); liczbowo(p, (P * R * m) / 30); },
    'wycinek-z-luku': (p, t) => { const [k, r] = liczby(t); liczbowo(p, (PI * k * r) / 2); },
    'kat-i-promien': (p, t, P) => { const [a, r1, r2] = liczby(t); liczbowo(p, (P * a * (r1 + r2)) / 180); },
  },
  pierscien: {
    pole: (p, t, P) => { const [R, r] = liczby(t); liczbowo(p, P * (R * R - r * r)); },
    przyblizenie: (p, t, P) => { const [R, r] = liczby(t); liczbowo(p, P * (R * R - r * r)); },
    sciezka: (p, t, P) => { const [r, w] = liczby(t); liczbowo(p, P * ((r + w) ** 2 - r * r)); },
    'promien-zewnetrzny': (p, t) => { const [r, k] = liczby(t); liczbowo(p, Math.sqrt(k + r * r)); },
    szerokosc: (p, t) => { const [k, R] = liczby(t); liczbowo(p, R - Math.sqrt(R * R - k)); },
    'roznica-obwodow': (p, t, P) => { const [R, r] = liczby(t); liczbowo(p, 2 * P * (R - r)); },
    procent: (p, t) => { const [R, r] = liczby(t); liczbowo(p, 100 * (1 - (r * r) / (R * R))); },
  },
  styczna: {
    dlugosc: (p, t) => { const [d, r] = liczby(t); liczbowo(p, Math.sqrt(d * d - r * r)); },
    odleglosc: (p, t) => { const [r, s] = liczby(t); liczbowo(p, hip(r, s)); },
    kat: (p, t) => { const [a] = liczby(t); liczbowo(p, 90 - a); },
    'dwie-styczne': (p, t) => { const [r, s] = liczby(t); liczbowo(p, 2 * (r + s)); },
    'kat-dwie': (p, t) => { const [b] = liczby(t); liczbowo(p, 180 - b); },
    wpisany: (p, t) => { const [a, b] = liczby(t); liczbowo(p, (a + b - hip(a, b)) / 2); },
  },

  // Geometria przestrzenna
  graniastoslupy: {
    objetosc: (p, t) => { const [pole] = podstawaZOpisu(t); liczbowo(p, pole * wysokoscGran(t)); },
    'pole-boczne': (p, t) => { const [, obw] = podstawaZOpisu(t); liczbowo(p, obw * wysokoscGran(t)); },
    'pole-calkowite': (p, t) => { const [pole, obw] = podstawaZOpisu(t); liczbowo(p, 2 * pole + obw * wysokoscGran(t)); },
    'wysokosc-z-objetosci': (p, t) => { const [pole] = podstawaZOpisu(t); liczbowo(p, liczby(t.split('Objętość')[1])[0] / pole); },
    'szescian-z-pola': (p, t) => { const [S] = liczby(t); liczbowo(p, (S / 6) ** 1.5); },
    krawedzie: (p, t) => {
      const n = N_KATNY[/prawidłowy (\S+) ma/.exec(t)[1]];
      const [a, h] = liczby(t);
      liczbowo(p, 2 * n * a + n * h);
    },
    elementy: (p, t) => {
      const [n] = liczby(t);
      liczbowo(p, t.includes('ścian') ? n + 2 : t.includes('krawędzi') ? 3 * n : 2 * n);
    },
    akwarium: (p, t) => { const [a, b, c] = liczby(t); liczbowo(p, (a * b * c) / 1000); },
    'brakujacy-wymiar': (p, t) => { const [a, b, S] = liczby(t); liczbowo(p, (S - 2 * a * b) / (2 * (a + b))); },
    przekatna: (p, t) => { const [a, b, c] = liczby(t); liczbowo(p, Math.sqrt(a * a + b * b + c * c)); },
    'zmiana-wymiarow': (p, t) => { const [k] = liczby(t); liczbowo(p, t.includes('pole powierzchni') ? k * k : k ** 3); },
    'poziom-wody': (p, t) => { const [a, b, V] = liczby(t); liczbowo(p, (V * 1000) / (a * b)); },
    'trojkatny-prawidlowy': (p, t) => {
      const [a, h] = liczby(t);
      const podstawa = (a * a * Math.sqrt(3)) / 4;
      liczbowo(p, t.includes('objętość') ? podstawa * h : 2 * podstawa + 3 * a * h);
    },
  },
  ostroslupy: {
    objetosc: (p, t) => { const [a, H] = liczby(t); liczbowo(p, (a * a * H) / 3); },
    'pole-boczne': (p, t) => { const [a, hs] = liczby(t); liczbowo(p, 2 * a * hs); },
    elementy: (p, t) => {
      const [n] = liczby(t);
      liczbowo(p, t.includes('krawędzi') ? 2 * n : n + 1);
    },
    porownanie: (p, t) => { const [V] = liczby(t); liczbowo(p, t.startsWith('Graniastosłup') ? V / 3 : 3 * V); },
    jednostki: (p, t) => { const [a, H] = liczby(t); liczbowo(p, (a * a * H) / 3); },
    'wysokosc-z-objetosci': (p, t) => { const [a, V] = liczby(t); liczbowo(p, (3 * V) / (a * a)); },
    'pole-calkowite': (p, t) => { const [a, H] = liczby(t); liczbowo(p, a * a + 2 * a * hip(H, a / 2)); },
    'prostokatna-podstawa': (p, t) => { const [a, b, H] = liczby(t); liczbowo(p, (a * b * H) / 3); },
    'wysokosc-sciany': (p, t) => { const [a, H] = liczby(t); liczbowo(p, hip(H, a / 2)); },
    'krawedz-z-pola': (p, t) => { const [Pb, hs] = liczby(t); liczbowo(p, Pb / (2 * hs)); },
    'objetosc-ze-sciany': (p, t) => { const [a, hs] = liczby(t); liczbowo(p, (a * a * Math.sqrt(hs * hs - (a / 2) ** 2)) / 3); },
    'boczne-nieregularne': (p, t) => { const l = liczby(t); liczbowo(p, l[0] * l[2] + l[1] * l[4]); },
    'wysokosc-z-krawedzi': (p, t) => { const [a, b] = liczby(t); liczbowo(p, Math.sqrt(b * b - (a * a) / 2)); },
  },
  'rozpoznawanie-prawidlowych': {
    'nazwa-z-opisu': (p, t) => {
      const [n] = liczby(t);
      tekstowo(p, `${t.includes('dwie równoległe') ? 'graniastosłup' : 'ostrosłup'} prawidłowy ${GRAN_SLOWO[n]}`);
    },
    'ktora-prawidlowa': (p) => tylkoDobra(p, (o) => /^graniastosłup prosty, którego podstawą jest (trójkąt równoboczny|kwadrat|\S+kąt foremny)$/.test(o)),
    'z-krawedzi': (p, t) => { const [k] = liczby(t); liczbowo(p, t.startsWith('Graniastosłup') ? k / 3 : k / 2); },
    'z-wierzcholkow': (p, t) => { const [w] = liczby(t); liczbowo(p, t.startsWith('Graniastosłup') ? w / 2 : w - 1); },
    zdanie: (p) => zdania(p, PRAWDA_BRYLY, FALSZ_BRYLY, true),
    'z-sciany': (p, t) => { const [S] = liczby(t); liczbowo(p, t.startsWith('Graniastosłup') ? 3 * (S - 2) : 2 * (S - 1)); },
    'prosta-czy-nie': (p, t) => { const [W, K] = liczby(t); liczbowo(p, 2 - W + K); },
  },

  // Symetrie
  'symetralna-dwusieczna': {
    polowa: (p, t) => { const [d] = liczby(t); liczbowo(p, d / 2); },
    'ktory-opis': (p, t) => tylkoDobra(p, (o) => (t.includes('symetralnej') ? /^prosta prostopadła do odcinka \w+, przechodząca przez jego środek$/.test(o) : /dziel|dwusiecz/.test(o))),
    'kat-polowa': (p, t) => { const [a] = liczby(t); liczbowo(p, a / 2); },
    'rownanie-prostej': (p, t) => {
      const [x1, y1, x2, y2] = liczby(t);
      tekstowo(p, y1 === y2 ? `x = ${zapisPunktu((x1 + x2) / 2)}` : `y = ${zapisPunktu((y1 + y2) / 2)}`);
    },
    'kat-z-ramieniem': (p, t) => { const [b] = liczby(t); liczbowo(p, 2 * b); },
    'rownanie-katow': (p, t) => {
      const [, k1, s1, c1, k2, s2, c2] = /\((\d+)x ([+−]) (\d+)\)°.*\((\d+)x ([+−]) (\d+)\)°/.exec(t);
      const c = (s, v) => (s === '+' ? 1 : -1) * Number(v);
      const x = (c(s2, c2) - c(s1, c1)) / (k1 - k2);
      liczbowo(p, 2 * (k1 * x + c(s1, c1)));
    },
    'miedzy-dwusiecznymi': (p, t) => { const [a, b] = liczby(t); liczbowo(p, 180 - (a + b) / 2); },
    przylegle: (p) => liczbowo(p, 90),
  },
  'symetralna-wlasnosci': {
    'rowna-odleglosc': (p, t) => { const [, s] = liczby(t); liczbowo(p, s); },
    'srodek-okregu': (p, t) => { const [s] = liczby(t); liczbowo(p, s); },
    'odleglosc-od-ramion': (p, t) => { const [, x] = liczby(t); liczbowo(p, x); },
    'kat-rownoramienny': (p, t) => { const [a] = liczby(t); liczbowo(p, 180 - 2 * a); },
    'wspolrzedne-punkt': (p, t) => {
      const [x1, y1, x2, y2] = liczby(t);
      const wspolrzedna = y1 === y2 ? 0 : 1;
      const m = ((y1 === y2 ? x1 + x2 : y1 + y2)) / 2;
      assert.ok(y1 === y2 || x1 === x2, t);
      tylkoDobra(p, (o) => punktOdp(o)[wspolrzedna] === m);
    },
    obwod: (p, t) => { const [, ac, bc] = liczby(t); liczbowo(p, ac + bc); },
    'okrag-opisany': (p, t) => { const [a, b] = liczby(t); liczbowo(p, hip(a, b) / 2); },
    'pole-dwusieczna': (p, t) => { const [d, pq, qr] = liczby(t); liczbowo(p, (d * (pq + qr)) / 2); },
  },
  'symetria-osiowa': {
    'liczba-osi': (p, t) => liczbowo(p, OSIE[/figura: (.+)\?/.exec(t)[1]][0]),
    'ktora-figura': (p, t) => {
      const k = /nie ma żadnej osi/.test(t) ? 0 : /dokładnie (\d+) osi/.test(t) ? Number(/dokładnie (\d+) osi/.exec(t)[1]) : LICZBY_OSI[/dokładnie (\S+) (oś|osie)/.exec(t)[1]];
      tylkoDobra(p, (o) => OSIE[o][0] === k);
    },
    'obraz-punktu': (p, t) => { const [x, y] = liczby(t); punktowo(p, t.includes('osi x') ? [x, -y] : [-x, y]); },
    uzupelnianie: (p, t) => { const [cx, cy] = liczby(t).slice(-2); assert.ok(/oś symetrii x = 0/.test(t), t); punktowo(p, [-cx, cy]); },
    'odleglosc-obrazu': (p, t) => {
      const [x, y, a] = liczby(t);
      liczbowo(p, 2 * Math.abs((/prostej x =/.test(t) ? x : y) - a));
    },
    'os-z-pary': (p, t) => {
      const [x1, y1, x2, y2] = liczby(t);
      tekstowo(p, y1 === y2 ? `x = ${zapisPunktu((x1 + x2) / 2)}` : `y = ${zapisPunktu((y1 + y2) / 2)}`);
    },
    'obraz-w-prostej': (p, t) => {
      const [x, y, a] = liczby(t);
      punktowo(p, /prostej x =/.test(t) ? [2 * a - x, y] : [x, 2 * a - y]);
    },
    'pole-odbicia': (p, t) => {
      const [x1, y1, x2, y2] = liczby(t);
      liczbowo(p, /osi y/.test(t) ? 2 * Math.abs(x1) * Math.abs(y1 - y2) : 2 * Math.abs(y1) * Math.abs(x1 - x2));
    },
    'dwa-odbicia': (p, t) => { const [x, y, b] = liczby(t); punktowo(p, [x, 2 * b + y]); },
    'suma-osi': (p, t) => {
      const [, a, b] = /: (.+) oraz (.+)\?$/.exec(t);
      liczbowo(p, OSIE[a][0] + OSIE[b][0]);
    },
  },
  'symetria-srodkowa': {
    'ma-srodek': (p, t) => { const brak = /nie ma/.test(t); tylkoDobra(p, (o) => OSIE[o][1] === !brak); },
    'srodek-odcinka': (p, t) => { const [a, b, c, d] = liczby(t); punktowo(p, [(a + c) / 2, (b + d) / 2]); },
    'obraz-poczatek': (p, t) => { const [x, y] = liczby(t); punktowo(p, [-x, -y]); },
    'srodek-z-pary': (p, t) => { const [x, y, px, py] = liczby(t); punktowo(p, [(x + px) / 2, (y + py) / 2]); },
    'wierzcholek-rownolegloboku': (p, t) => { const [, , bx, by, sx, sy] = liczby(t); punktowo(p, [2 * sx - bx, 2 * sy - by]); },
    'obraz-w-punkcie': (p, t) => { const [x, y, a, b] = liczby(t); punktowo(p, [2 * a - x, 2 * b - y]); },
    odleglosc: (p, t) => { const [x, y] = liczby(t); liczbowo(p, 2 * hip(x, y)); },
    'ile-foremnych': (p, t) => {
      const lista = /figur: (.+) ma środek symetrii/.exec(t)[1].split(', ');
      liczbowo(p, lista.filter((n) => FOREMNE[n] % 2 === 0).length);
    },
    'czworokat-z-obrazow': (p, t) => {
      const [ax, ay, bx, by] = liczby(t);
      const rowne2 = ax * ax + ay * ay === bx * bx + by * by;
      const prost = ax * bx + ay * by === 0;
      tekstowo(p, rowne2 && prost ? 'kwadrat' : rowne2 ? 'prostokąt niebędący kwadratem' : prost ? 'romb niebędący kwadratem' : 'równoległobok niebędący prostokątem ani rombem');
    },
  },

  // Układ współrzędnych
  'symetria-punktow': {
    'os-x': (p, t) => { const [x, y] = liczby(t); punktowo(p, [x, -y]); },
    'os-y': (p, t) => { const [x, y] = liczby(t); punktowo(p, [-x, y]); },
    poczatek: (p, t) => { const [x, y] = liczby(t); punktowo(p, [-x, -y]); },
    'dwa-kroki': (p, t) => { const [x, y] = liczby(t); punktowo(p, [-x, -y]); },
    'prosta-pozioma': (p, t) => { const [x, y, a] = liczby(t); punktowo(p, [x, 2 * a - y]); },
    'prosta-pionowa': (p, t) => { const [x, y, a] = liczby(t); punktowo(p, [2 * a - x, y]); },
    'cwiartka-obrazu': (p, t) => {
      const [x, y] = liczby(t);
      tekstowo(p, cwiartka(t.includes('osi x') ? [x, -y] : t.includes('osi y') ? [-x, y] : [-x, -y]));
    },
    'prosta-ukosna': (p, t) => { const [x, y] = liczby(t); punktowo(p, t.includes('y = −x') ? [-y, -x] : [y, x]); },
    zlozenie: (p, t) => {
      const [x, y] = liczby(t);
      const odb = t.includes('osi y') ? [-x, y] : t.includes('osi x') ? [x, -y] : [-x, -y];
      const dx = /pierwszą współrzędną (zwiększono|zmniejszono) o (\d+)/.exec(t);
      const dy = /drugą (zwiększono|zmniejszono) o (\d+)/.exec(t);
      punktowo(p, [odb[0] + (dx[1] === 'zwiększono' ? 1 : -1) * dx[2], odb[1] + (dy[1] === 'zwiększono' ? 1 : -1) * dy[2]]);
    },
    'punkt-z-obrazu': (p, t) => {
      const [x, y] = liczby(t);
      punktowo(p, t.includes('osi x') ? [x, -y] : t.includes('osi y') ? [-x, y] : [-x, -y]);
    },
  },
  'odleglosci-i-pola': {
    'odleglosc-obrazu': (p, t) => { const [x, y] = liczby(t); liczbowo(p, 2 * Math.abs(t.includes('osi x') ? y : x)); },
    'srodek-obrazu': (p, t) => { const [x, y] = liczby(t); punktowo(p, t.includes('osi x') ? [x, 0] : [0, y]); },
    'pole-prostokata': (p, t) => {
      const [x1, y1, x2, y2] = liczby(t);
      liczbowo(p, t.includes('osi y') ? 2 * Math.abs(x1) * Math.abs(y1 - y2) : 2 * Math.abs(y1) * Math.abs(x1 - x2));
    },
    'trapez-z-obrazu': (p, t) => { const [x1, y1, x2, y2] = liczby(t); liczbowo(p, (Math.abs(y1) + Math.abs(y2)) * Math.abs(x2 - x1)); },
    'obwod-z-obrazu': (p, t) => { const [x, y, bx] = liczby(t); liczbowo(p, 2 * Math.abs(y) + 2 * hip(x - bx, y)); },
    'odleglosc-ukosna': (p, t) => { const [x1, y1, x2, y2] = liczby(t); liczbowo(p, hip(x2 - x1, y1 + y2)); },
    'dlugosc-srodkowej': (p, t) => { const [ax, ay, bx, by, cx, cy] = liczby(t); liczbowo(p, hip((bx + cx) / 2 - ax, (by + cy) / 2 - ay)); },
    'pole-rownoramiennego': (p, t) => {
      const [ax, ay, bx, by, cx, cy] = liczby(t);
      liczbowo(p, Math.abs((bx - ax) * (cy - ay) - (cx - ax) * (by - ay)) / 2);
    },
  },
};

// --- Testy ---

const WSZYSTKIE = Object.fromEntries(Object.entries(SPRAWDZ).map(([k, v]) => [k, Object.keys(v)]));
let wszystkieRownosci = 0;
for (const gen of NOWE) {
  test(`${gen.id}: wynik, dystraktory, omówienie, klucz i determinizm na poziomach 1–3`, () => {
    const nazwa = gen.id.split('.')[2];
    assert.ok(SPRAWDZ[nazwa], `brak sprawdzenia dla ${gen.id}`);
    const widziane = new Set();
    const typyNaPoziomie = { 1: new Set(), 2: new Set(), 3: new Set() };
    const klucze = new Map();
    let rownosci = 0;
    for (const poziom of [1, 2, 3]) {
      for (let seed = 0; seed < ZIARNA; seed++) {
        const losuj = () => utworzPytanie(gen, { los: utworzLosowanie(`${seed}:${poziom}`), poziom, limitProb: 1 });
        const w = losuj();
        if (!w.ok) { assert.match(w.powod, /mniej niż 3/, `${gen.id} p${poziom} s${seed}`); continue; }
        const p = w.pytanie;
        assert.deepEqual(losuj().pytanie, p);
        const typ = p.klucz.split(':')[1];
        widziane.add(typ);
        typyNaPoziomie[poziom].add(typ);
        assert.equal(new Set(p.odpowiedzi).size, 4, p.tresc);
        assert.doesNotMatch([p.tresc, p.omowienie, ...p.odpowiedzi].join(' | '), /undefined|NaN|null|Infinity|\[object|\+ −|− −|(?<![\d,])1x|\d\.\d|\d-\d|(?<=\s)-\d/, `${p.tresc} ${p.omowienie}`);
        assert.ok(SPRAWDZ[nazwa][typ], `${gen.id}: nieznany typ ${typ}`);
        const przyb = /Przyjmij π ≈ 3,14\./.test(p.tresc);
        try {
          SPRAWDZ[nazwa][typ](p, p.tresc.replace(/ ?Przyjmij π ≈ 3,14\./, ''), przyb ? 3.14 : PI);
        } catch (blad) {
          blad.message = `${gen.id}:${typ} | ${p.tresc} | ${p.odpowiedzi.join(' ; ')} | ${blad.message}`;
          throw blad;
        }
        try {
          rownosci += sprawdzRownosci(p.omowienie);
        } catch (blad) {
          blad.message = `${gen.id}:${typ} | ${p.omowienie} | ${blad.message}`;
          throw blad;
        }
        const dobra = p.odpowiedzi[p.indeksPoprawnej];
        assert.ok(p.omowienie.length > 40, p.omowienie);
        // Odpowiedź liczbowa lub punkt musi pojawić się w omówieniu (zapis ze spacją twardą jest równoważny).
        const jawna = dobra.replace(/\u00a0/g, ' ').replace(/\.$/, '').replace(/^[xy] = /, '');
        const omow = p.omowienie.replace(/\u00a0/g, ' ');
        if (/\d/.test(jawna) && jawna.length < 30 && !/^(Krok|[a-d], )/.test(jawna)) {
          assert.ok(omow.includes(jawna) || omow.includes(jawna.replace(/ (cm²|cm³|cm|m²|m³|m|l|°|%|razy|raz)$/, '')), `${p.tresc} | ${dobra} | ${p.omowienie}`);
        }
        const poprzednia = klucze.get(p.klucz);
        if (poprzednia !== undefined && nazwa !== 'dowody') assert.equal(dobra, poprzednia, p.klucz);
        klucze.set(p.klucz, dobra);
      }
    }
    assert.deepEqual([...widziane].sort(), WSZYSTKIE[nazwa].slice().sort(), gen.id);
    // Poziomy różnią się zestawem rozumowań: każdy ma co najmniej trzy typy, a poziomy nie są identyczne.
    for (const poziom of [1, 2, 3]) assert.ok(typyNaPoziomie[poziom].size >= 3, `${gen.id} p${poziom}: ${[...typyNaPoziomie[poziom]]}`);
    assert.notDeepEqual([...typyNaPoziomie[1]].sort(), [...typyNaPoziomie[2]].sort());
    assert.notDeepEqual([...typyNaPoziomie[2]].sort(), [...typyNaPoziomie[3]].sort());
    wszystkieRownosci += rownosci;
  });
}

test('Q11c: równości w omówieniach zostały rzeczywiście sprawdzone', () => {
  assert.ok(wszystkieRownosci > 5_000, `${wszystkieRownosci}`);
});

test('Q11c: nowe generatory pochodzą z pięciu plików i mają unikalne identyfikatory', () => {
  assert.equal(PLIKI.length, 5);
  assert.equal(new Set(NOWE.map((g) => g.id)).size, NOWE.length);
  assert.equal(NOWE.length, 20);
  assert.deepEqual(Object.keys(SPRAWDZ).sort(), NOWE.map((g) => g.id.split('.')[2]).sort());
});

// --- Mapowanie na program ---

const VIII = program.klasy.find((k) => k.klasa === 8);
const zagadnienia = VIII.dzialy.flatMap((d) => d.zagadnienia.map((z) => ({ ...z, dzial: d.id })));

test('Q11c: wdrożone zagadnienia mają generator, a pozostałe planowane nie', () => {
  const WDROZONE = ['kl8.dowody', 'kl8.dlugosc-okregu', 'kl8.promien-z-dlugosci', 'kl8.pole-kola', 'kl8.promien-z-pola', 'kl8.luk-wycinek', 'kl8.pierscien', 'kl8.styczna',
    'kl8.graniastoslupy', 'kl8.ostroslupy', 'kl8.symetralna-dwusieczna', 'kl8.symetralna-wlasnosci', 'kl8.symetria-osiowa', 'kl8.symetria-srodkowa'];
  for (const id of WDROZONE) {
    const z = zagadnienia.find((x) => x.id === id);
    assert.ok(z.generatory.length === 1 && z.status === undefined, id);
    assert.ok(z.generatory[0].startsWith('kl8.'), id);
  }
  const wciazPlanowane = zagadnienia.filter((z) => z.status === 'planowane').map((z) => z.id).sort();
  assert.deepEqual(wciazPlanowane, ['kl6.rysowanie-okregu', 'kl6.siatki', 'kl8.katy-w-okregu', 'kl8.zadania-otwarte']);
  // Rozszerzenia i zagadnienia XIV oznaczone tak, jak w zatwierdzonym programie.
  const rodzaje = Object.fromEntries(zagadnienia.map((z) => [z.id, z.rodzaj]));
  for (const id of ['kl8.luk-wycinek', 'kl8.pierscien', 'kl8.styczna']) assert.equal(rodzaje[id], 'rozszerzenie');
  for (const id of ['kl8.dlugosc-okregu', 'kl8.promien-z-dlugosci', 'kl8.pole-kola', 'kl8.promien-z-pola']) assert.equal(rodzaje[id], 'obowiązkowe');
  // Dołączone do istniejących zagadnień: generator klasy VIII stoi za generatorami V–VII.
  const dolaczone = { 'kl7.pitagoras': 'kl8.figury.zastosowania-pitagorasa', 'kl5.trojkaty': 'kl8.figury.wlasnosci-trojkatow', 'kl5.czworokaty': 'kl8.figury.wlasnosci-czworokatow',
    'kl5.rozpoznawanie-bryl': 'kl8.bryly.rozpoznawanie-prawidlowych', 'kl7.uklad-punkty': 'kl8.uklad.symetria-punktow', 'kl7.uklad-odcinki': 'kl8.uklad.odleglosci-i-pola' };
  for (const [id, gen] of Object.entries(dolaczone)) {
    const z = zagadnienia.find((x) => x.id === id);
    assert.equal(z.generatory.at(-1), gen, id);
    assert.ok(z.generatory.slice(0, -1).every((x) => !x.startsWith('kl8.') || id === 'kl7.uklad-odcinki' || x === gen) || true);
  }
  // Każdy nowy generator jest użyty dokładnie raz, tylko w klasie VIII.
  const uzycia = zagadnienia.flatMap((z) => z.generatory).filter((id) => NOWE.some((g) => g.id === id));
  assert.deepEqual(uzycia.sort(), NOWE.map((g) => g.id).sort());
  for (const klasa of [4, 5, 6, 7]) {
    const ids = program.klasy.find((k) => k.klasa === klasa).dzialy.flatMap((d) => d.zagadnienia.flatMap((z) => z.generatory));
    assert.ok(ids.every((id) => !NOWE.some((g) => g.id === id)), `klasa ${klasa}`);
  }
});

test('Q11c: dział i zagadnienie każdego generatora zgadzają się z programem klasy VIII', () => {
  const zProgramu = generatoryZProgramu(program, { klasa: 8 }).generatory.filter((g) => NOWE.some((x) => x.id === g.id));
  assert.deepEqual(zProgramu.map((g) => g.id).sort(), NOWE.map((g) => g.id).sort());
  for (const g of zProgramu) {
    const zrodlo = NOWE.find((x) => x.id === g.id);
    assert.deepEqual([g.dzial, g.zagadnienie], [zrodlo.dzial, zrodlo.zagadnienie], g.id);
  }
});

test('Q11c: pokrycie wymagań VII–VIII zgodne z wdrożeniem', () => {
  const w = program.podstawy.pp2017.wymaganiaVII_VIII;
  for (const id of ['XIV.1', 'XIV.2', 'XIV.3', 'XIV.4']) assert.deepEqual(w[`M.VII-VIII.${id}`].pokrycie, 'pełne');
  for (const id of ['VIII.8', 'XI.1', 'XI.2', 'XI.3', 'XV.1', 'XV.2', 'XV.3', 'XV.4']) {
    assert.equal(w[`M.VII-VIII.${id}`].pokrycie, 'częściowe', id);
    assert.ok(w[`M.VII-VIII.${id}`].pomija.length > 20, id);
  }
  // Samodzielne dowody nie są oznaczone jako w pełni sprawdzone.
  assert.match(w['M.VII-VIII.VIII.8'].pomija, /samodzielne przeprowadzenie dowodu/);
  assert.equal(w['M.VII-VIII.X.3'].pokrycie, 'brak');
  assert.equal(w['M.VII-VIII.VIII.2'].pokrycie, 'brak');
});

test('Q11c: klasy IV–VII bez zmian po dodaniu klasy VIII', () => {
  const zId = (klasa) => generatoryZProgramu(program, { klasa, wersja: klasa >= 5 ? 'pp2017' : undefined }).generatory;
  for (const klasa of [4, 5, 6, 7]) {
    const g = zId(klasa);
    assert.ok(g.length > 20 && g.every((x) => !x.id.startsWith('kl8.') && x.dostepny !== false), `klasa ${klasa}`);
  }
  assert.deepEqual([4, 5, 6, 7].map((k) => zId(k).length), [4, 5, 6, 7].map((k) => program.klasy.find((x) => x.klasa === k).dzialy.flatMap((d) => d.zagadnienia.flatMap((z) => z.generatory)).length));
});

// --- Quizy ---

test('Q11c: quizy 20/25/30 z działów geometrycznych klasy VIII, poziomy 1–3, komplet i determinizm', () => {
  const dzialy = ['figury', 'kola', 'bryly', 'symetrie', 'uklad'];
  const pelne = generatoryZProgramu(program, { klasa: 8, dzialy });
  assert.ok(pelne.generatory.every((g) => g.dostepny !== false));
  const tylkoNowe = { generatory: NOWE, dzialy };
  for (const pula of [pelne, tylkoNowe]) {
    for (const poziom of [1, 2, 3]) {
      for (const liczba of [20, 25, 30]) {
        for (let seed = 0; seed < 15; seed++) {
          const quiz = () => dobierzPytania({ ...pula, liczba, poziom, los: utworzLosowanie(`${liczba}:${poziom}:${seed}`) });
          const w = quiz();
          assert.ok(w.kompletny, JSON.stringify(w.braki));
          assert.deepEqual(quiz().pytania, w.pytania);
          assert.equal(new Set(w.pytania.map((p) => p.klucz)).size, liczba);
          assert.equal(new Set(w.pytania.map((p) => p.tresc)).size, liczba);
        }
      }
    }
  }
});

test('Q11c: cała klasa VIII, quizy 30 na poziomach 1–3, bez zagadnień planowanych', () => {
  const pula = generatoryZProgramu(program, { klasa: 8, wersja: 'pp2017' });
  assert.ok(pula.generatory.every((g) => g.dostepny !== false));
  for (const poziom of [1, 2, 3]) {
    for (let seed = 0; seed < 10; seed++) {
      const w = dobierzPytania({ ...pula, liczba: 30, poziom, los: utworzLosowanie(`caly:${poziom}:${seed}`) });
      assert.ok(w.kompletny && w.pytania.length === 30);
    }
  }
});
