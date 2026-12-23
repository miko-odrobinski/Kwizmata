// Q11b: niezależna kontrola matematyki. Wynik każdego zadania jest liczony od nowa
// z samej treści (własny parser zapisu szkolnego), bez funkcji generatorów.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { utworzLosowanie } from '../public/js/rdzen/losowanie.js';
import { utworzPytanie, dobierzPytania } from '../public/js/rdzen/silnik.js';
import { GENERATORY, generatoryZProgramu } from '../public/js/generatory/rejestr.js';

const program = JSON.parse(readFileSync(new URL('../public/data/program.json', import.meta.url), 'utf8'));
// Generatory Q11b; geometrię klasy VIII (Q11c) sprawdza klasa8-q11c.test.js.
const DZIALY_Q11B = /^kl8\.(liczby|potegi|procenty|algebra|rownania)\./;
const NOWE = GENERATORY.filter((g) => DZIALY_Q11B.test(g.id));
const ZIARNA = 600;

// --- Obliczanie wyrażeń ---

const GORNE = '⁰¹²³⁴⁵⁶⁷⁸⁹';
function wartosc(napis, zmienne = {}) {
  const t = napis.replace(/(\d) (?=\d{3}(?!\d))/g, '$1').replace(/\[/g, '(').replace(/\]/g, ')')
    // Liczba mieszana "3 1/2" to jedna liczba.
    .replace(/(\d+) (\d+)\/(\d+)/g, '($1+$2/$3)')
    .match(/\d+(?:,\d+)?|⁻?[⁰¹²³⁴⁵⁶⁷⁸⁹]+|[a-zA-Z]|[-−+·:/()√∛²³]/g) ?? [];
  let i = 0;
  const suma = () => {
    let w = iloczyn();
    while (t[i] === '+' || t[i] === '−') w = t[i++] === '+' ? w + iloczyn() : w - iloczyn();
    return w;
  };
  const iloczyn = () => {
    let w = ulamek();
    for (;;) {
      if (t[i] === '·') { i++; w *= ulamek(); } else if (t[i] === ':') { i++; w /= ulamek(); } else return w;
    }
  };
  const ulamek = () => {
    let w = znak();
    while (t[i] === '/') { i++; w /= znak(); }
    return w;
  };
  const znak = () => (t[i] === '−' ? (i++, -znak()) : niejawny());
  // Mnożenie bez znaku: 3x, 2(x + 1), 4√5, ab.
  const niejawny = () => {
    let w = potega();
    while (t[i] !== undefined && /^(\d|[a-zA-Z]|\(|√|∛)/.test(t[i])) w *= potega();
    return w;
  };
  const potega = () => {
    let w = atom();
    while (t[i] !== undefined && /^[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]/.test(t[i])) {
      const e = [...t[i++]].map((c) => (c === '⁻' ? '-' : GORNE.indexOf(c))).join('');
      w **= Number(e);
    }
    return w;
  };
  const atom = () => {
    const c = t[i++];
    if (c === '(') { const w = suma(); assert.equal(t[i++], ')', napis); return w; }
    if (c === '√') return Math.sqrt(potega());
    if (c === '∛') return Math.cbrt(potega());
    if (/^\d/.test(c)) return Number(c.replace(',', '.'));
    assert.ok(c in zmienne, `zmienna ${c} w "${napis}"`);
    return zmienne[c];
  };
  const w = suma();
  assert.equal(i, t.length, `nierozpoznane: ${napis}`);
  return w;
}
// Tolerancja względna; bezwzględna tylko dla porównań z zerem.
const rowne = (a, b) => Math.abs(a - b) <= Math.max(1e-9 * Math.max(Math.abs(a), Math.abs(b)), 1e-11);
// "x + 3 = 5" → lewa minus prawa.
const roznicaStron = (r, z) => { const [a, b] = r.split(' = '); return wartosc(a, z) - wartosc(b, z); };
// Równanie liniowe a·x + b = 0.
const liniowe = (r) => { const b = roznicaStron(r, { x: 0 }); return [roznicaStron(r, { x: 1 }) - b, b]; };
const liczby = (s) => (s.replace(/(\d) (?=\d{3}(?!\d))/g, '$1').match(/−?\d+(?:,\d+)?/g) ?? []).map((n) => wartosc(n));
const bezJednostki = (o) => o.replace(/^(o|około) /, '').replace(/ ?(zł|°C|cm²|cm|kg|g|h|%|p\.p\.)$/, '');
const PUNKTY = [{ x: 1.7, y: -2.3 }, { x: -3.1, y: 0.6 }, { x: 5.2, y: 4.4 }];

// Dokładnie poprawna odpowiedź spełnia warunek, pozostałe nie.
function tylkoDobra(p, warunek) {
  p.odpowiedzi.forEach((o, i) => assert.equal(Boolean(warunek(o)), i === p.indeksPoprawnej, `${p.tresc} | ${o} | ${p.odpowiedzi}`));
}
const liczbowo = (p, w) => tylkoDobra(p, (o) => rowne(wartosc(bezJednostki(o)), w));
const wyrazenie = (p, s) => tylkoDobra(p, (o) => PUNKTY.every((z) => rowne(wartosc(o, z), wartosc(s, z))));

// Zmiany procentowe w kolejności z treści.
const zmiany = (s) => [...s.matchAll(/(podwyższono|obniżono) o (\d+)%/g)].map((m) => 1 + (m[1] === 'podwyższono' ? 1 : -1) * m[2] / 100);

const SPRAWDZ = {
  'wyrazenia-wymierne': {
    nawiasy: (p, t) => liczbowo(p, wartosc(t.slice('Oblicz: '.length, -1))),
    kreska: (p, t) => liczbowo(p, wartosc(t.slice('Oblicz: '.length, -1))),
    ulamki: (p, t) => liczbowo(p, wartosc(t.slice('Oblicz: '.length, -1))),
    temperatura: (p, t) => { const [a, b, c] = liczby(t); liczbowo(p, a + b - c); },
    saldo: (p, t) => { const [d, n, r, k] = liczby(t); liczbowo(p, d + n * r - k); },
  },
  'szacowanie-i-przyblizenia': {
    iloczyn: (p, t) => najblizsze(p, wartosc(/iloczynu (.+)\?/.exec(t)[1])),
    iloraz: (p, t) => najblizsze(p, wartosc(/ilorazu (.+)\?/.exec(t)[1])),
    przyblizenie: (p, t) => {
      const [, x, co] = /liczbę (.+) do (.+)\.$/.exec(t);
      const skala = 10 ** ['jedności', 'części dziesiątych', 'części setnych', 'części tysięcznych'].indexOf(co);
      const v = wartosc(x);
      liczbowo(p, Math.sign(v) * Math.round(Math.abs(v) * skala) / skala);
    },
    mozliwa: (p, t) => {
      const [, co, w] = /do (jedności|części dziesiątych) .* równa (.+)\. Która/.exec(t);
      const skala = co === 'jedności' ? 1 : 10;
      tylkoDobra(p, (o) => Math.round(wartosc(o) * skala + 1e-7) === Math.round(wartosc(w) * skala));
    },
    wystarczy: (p, t) => { const [n, a, b] = liczby(t); liczbowo(p, Math.ceil(n * a + b - 1e-9)); },
  },
  'zastosowania-poteg': {
    wspolna: (p, t) => {
      const [, w, b] = /Zapisz (.+) w postaci jednej potęgi liczby (\d)/.exec(t);
      liczbowo(p, wartosc(w));
      assert.ok(p.odpowiedzi.every((o) => o.startsWith(b) && /^\d[⁰¹²³⁴⁵⁶⁷⁸⁹]+$/.test(o)), p.tresc);
    },
    wylacz: (p, t) => liczbowo(p, wartosc(t.slice('Oblicz: '.length, -1))),
    'ile-razy': (p, t) => { const [, a, b] = /liczba (\S+) jest większa od liczby (\S+)\?/.exec(t); liczbowo(p, wartosc(a) / wartosc(b)); },
    porownaj: (p, t) => {
      const [, lista, co] = /liczb: (.+) jest (największa|najmniejsza)/.exec(t);
      const v = lista.split('; ').map((s) => wartosc(s));
      liczbowo(p, co === 'największa' ? Math.max(...v) : Math.min(...v));
    },
  },
  'notacja-w-zadaniach': {
    iloczyn: (p, t) => notacja(p, wartosc(/Oblicz (.+) i zapisz/.exec(t)[1])),
    iloraz: (p, t) => notacja(p, wartosc(/Oblicz (.+) i zapisz/.exec(t)[1])),
    suma: (p, t) => notacja(p, wartosc(/Oblicz (.+) i zapisz/.exec(t)[1])),
    kontekst: (p, t) => { const l = t.match(/[\d,]+ · 10⁻?[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g); notacja(p, wartosc(l[0]) * wartosc(l[1])); },
    'ile-razy': (p, t) => { const l = t.match(/[\d,]+ · 10⁻?[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g); notacja(p, wartosc(l[0]) / wartosc(l[1])); },
  },
  'zastosowania-pierwiastkow': {
    suma: (p, t) => liczbowo(p, wartosc(t.slice('Oblicz: '.length, -1))),
    nawias: (p, t) => liczbowo(p, wartosc(t.slice('Oblicz: '.length, -1))),
    kwadrat: (p, t) => liczbowo(p, 4 * Math.sqrt(liczby(t)[0])),
    calkowite: (p, t) => {
      const [, a, b] = /większych od (.+) i mniejszych od (.+)\?/.exec(t);
      let n = 0;
      for (let k = -100; k <= 100; k++) if (k > wartosc(a) && k < wartosc(b)) n++;
      liczbowo(p, n);
    },
  },
  'kolejne-zmiany': {
    cena: (p, t) => liczbowo(p, zmiany(t).reduce((a, b) => a * b, liczby(t)[0])),
    laczna: (p, t) => {
      const [a, b] = zmiany(t);
      tylkoDobra(p, (o) => {
        const m = /(wzrosła|spadła) o ([\d,]+)%/.exec(o);
        return m && rowne(1 + (m[1] === 'wzrosła' ? 1 : -1) * wartosc(m[2]) / 100, a * b);
      });
    },
    poczatek: (p, t) => liczbowo(p, wartosc(/wynosi ona (\d[\d ]*) zł/.exec(t)[1]) / zmiany(t).reduce((a, b) => a * b)),
    punkty: (p, t) => {
      const [a, b] = liczby(t);
      const proc = t.includes('O ile procent ');
      tylkoDobra(p, (o) => rowne(wartosc(bezJednostki(o)), proc ? ((b - a) / a) * 100 : b - a) && o.endsWith(proc ? '%' : 'p.p.'));
    },
    lokata: (p, t) => { const [k, r] = liczby(t); liczbowo(p, k * (1 + r / 100) ** 2); },
    oferta: (p, t) => { const [n, s, a, b] = liczby(t); liczbowo(p, n * (1 - a / 100) * (1 - b / 100) - n * (1 - s / 100)); },
  },
  'calosc-i-praktyka': {
    czesci: (p, t) => { const [a, b, r] = liczby(t); liczbowo(p, (r * 100) / (100 - a - b)); },
    reszta: (p, t) => { const [a, b, z] = liczby(t); liczbowo(p, z / (1 - a / 100) / (1 - b / 100)); },
    roznica: (p, t) => { const [a, b, r] = liczby(t); liczbowo(p, (r * 100) / (a - b)); },
    woda: (p, t) => { const [m, s, w] = liczby(t); liczbowo(p, (m * s) / (m + w)); },
    // Po dosypaniu x gramów: (m·p + x) / (m + x) = q.
    sol: (p, t) => { const [m, a, b] = liczby(t); liczbowo(p, (m * (b - a) / 100) / (1 - b / 100)); },
  },
  przeksztalcenia: {
    nawiasy: (p, t) => wyrazenie(p, t.slice('Uprość wyrażenie: '.length, -1)),
    iloczyny: (p, t) => wyrazenie(p, t.slice('Uprość wyrażenie: '.length, -1)),
    wylacz: (p, t) => {
      wyrazenie(p, /czynnik: (.+)\.$/.exec(t)[1]);
      // Czynnik przed nawiasem jest największy: współczynniki w nawiasie są względnie pierwsze.
      const [, w] = /\((.+)\)/.exec(p.odpowiedzi[p.indeksPoprawnej]);
      let [a, b] = liczby(w.replace('−', '+')).map(Math.abs);
      while (b) [a, b] = [b, a % b];
      assert.equal(a, 1, p.tresc);
    },
    pole: (p, t) => {
      const [, a, b, c] = /bokach \((.+?)\) cm i \((.+?)\) cm wycięto kwadrat o boku (\d+)/.exec(t);
      wyrazenie(p, `(${a})(${b}) − ${c} · ${c}`);
    },
  },
  'wartosci-po-uproszczeniu': {
    uprosc: (p, t) => { const [, w, x] = /wyrażenia (.+) dla x = (.+)\.$/.exec(t); liczbowo(p, wartosc(w, { x: wartosc(x) })); },
    zaleznosc: (p, t) => {
      const [, znak, s, w] = /że a (\+|−) b = (.+)\. Oblicz wartość wyrażenia (.+)\.$/.exec(t);
      const a = 3.7;
      const b = znak === '+' ? wartosc(s) - a : a - wartosc(s);
      liczbowo(p, wartosc(w, { a, b }));
    },
    roznica: (p, t) => {
      const [, P, Q, x] = /wyrażenia (.+) odejmij wartość wyrażenia (.+) dla x = (.+)\.$/.exec(t);
      liczbowo(p, wartosc(P, { x: wartosc(x) }) - wartosc(Q, { x: wartosc(x) }));
    },
  },
  'rownania-zlozone': {
    nawiasy: rozwiaz, ulamki: rozwiaz, dziesietne: rozwiaz,
    parametr: (p, t) => {
      const [, k, r] = /liczba (\S+) jest rozwiązaniem równania (.+)\?/.exec(t);
      tylkoDobra(p, (o) => rowne(roznicaStron(r, { x: wartosc(k), m: wartosc(o) }), 0));
    },
    'ile-rozwiazan': (p, t) => {
      const [a, b] = liniowe(/o równaniu (.+)\?/.exec(t)[1]);
      const ma = !rowne(a, 0) ? 'ma dokładnie jedno rozwiązanie' : rowne(b, 0) ? 'każda liczba je spełnia' : 'nie ma rozwiązań';
      tylkoDobra(p, (o) => o === ma);
    },
  },
  'zadania-rownaniami': {
    bilety: (p, t) => {
      const [n, a, b, s] = liczby(t);
      const ulg = (a * n - s) / (a - b);
      liczbowo(p, t.endsWith('ulgowych?') ? ulg : n - ulg);
    },
    spotkanie: (p, t) => { const [s, a, b] = liczby(t); liczbowo(p, s / (a + b)); },
    'trzy-osoby': (p, t) => {
      const [k, m, s] = liczby(t);
      const b = (s - k) / (m + 2);
      liczbowo(p, { Ola: b + k, Basia: b, Celina: m * b }[/ma (\w+)\?$/.exec(t)[1]]);
    },
    mieszanka: (p, t) => { const [a, b, n, c] = liczby(t); liczbowo(p, (n * (c - a)) / (b - a)); },
    poscig: (p, t) => { const [a, h, b] = liczby(t); liczbowo(p, (a * h) / (b - a)); },
    prostokat: (p, t) => {
      const [d, obw] = liczby(t);
      const m = t.includes('dwukrotność') ? 2 : 3;
      const a = (obw / 2 + d) / (m + 1);
      liczbowo(p, a * (m * a - d));
    },
    interpretacja: (p, t) => {
      const [n, , , s] = liczby(t);
      const mozliwe = [];
      for (let k = 0; k <= n; k++) if (2 * k + 5 * (n - k) === s) mozliwe.push(k);
      tylkoDobra(p, (o) => (mozliwe.length ? o === `Tak: monet po 2 zł jest ${mozliwe[0]}.` : o.startsWith('Nie')));
    },
  },
  'wzory-wieloetapowe': {
    wyznacz: (p, t) => {
      const [, wzor, co] = /Ze wzoru (.+) wyznacz (\w)\./.exec(t);
      // Podstawiamy wyznaczoną wielkość do wzoru wyjściowego dla dodatnich danych.
      const probki = [{ a: 3, b: 2, h: 5, n: 4, m: 6, v: 7, x: 2.5, d: 3, c: 9, P: 900, V: 500, s: 40, y: 60, S: 80, E: 90 },
        { a: 4, b: 1.5, h: 2, n: 3, m: 2, v: 3, x: 6, d: 5, c: 11, P: 1500, V: 800, s: 55, y: 90, S: 120, E: 70 }];
      tylkoDobra(p, (o) => probki.every((z) => {
        const w = wartosc(o.slice(co.length + 3), z);
        return w > 0 && rowne(roznicaStron(wzor, { ...z, [co]: w }), 0);
      }));
    },
    oblicz: (p, t) => {
      const [, wzor, co, dane] = /wzór (.+)\. Oblicz (\w), gdy (.+)\. Wszystkie/.exec(t);
      const z = Object.fromEntries(dane.split(', ').map((d) => d.split(' = ')).map(([n, v]) => [n, Number(v)]));
      tylkoDobra(p, (o) => wartosc(o) > 0 && rowne(roznicaStron(wzor, { ...z, [co]: wartosc(o) }), 0));
    },
  },
};

function rozwiaz(p, t) {
  const [a, b] = liniowe(/równanie: (.+)\.$/.exec(t)[1]);
  assert.ok(!rowne(a, 0), t);
  liczbowo(p, -b / a);
}
// Oszacowanie: najbliższe wynikowi, a pozostałe różnią się co najmniej pięciokrotnie.
function najblizsze(p, dokladnie) {
  tylkoDobra(p, (o) => { const s = wartosc(bezJednostki(o)) / dokladnie; return s > 0.85 && s < 1.15; });
  for (const o of p.odpowiedzi) {
    const s = wartosc(bezJednostki(o)) / dokladnie;
    assert.ok((s > 0.85 && s < 1.15) || s > 5 || s < 0.2, p.tresc);
  }
}
function notacja(p, w) {
  // Także dla bardzo małych liczb porównujemy względnie.
  tylkoDobra(p, (o) => Math.abs(wartosc(o) / w - 1) < 1e-9);
  const m = wartosc(p.odpowiedzi[p.indeksPoprawnej].split(' · ')[0]);
  assert.ok(m >= 1 && m < 10, p.tresc);
}

// Równości liczbowe w omówieniu (bez niewiadomych): obie strony muszą być równe.
const ZNAKI = '[\\d ,()+−·:/√∛²³⁰¹⁴⁵⁶⁷⁸⁹⁻]';
const LEWA = new RegExp(`(?:^|[\\p{L}%°²³] |: )((?:[\\d(√∛]|−(?=[\\d(√]))${ZNAKI}*)$`, 'u');
const PRAWA = new RegExp(`^((?:[\\d(√∛]|−(?=[\\d(√]))${ZNAKI}*?(?<=[\\d)²³⁰¹⁴⁵⁶⁷⁸⁹]))(?=$|[.°]| \\p{L})`, 'u');
function sprawdzRownosci(omowienie) {
  let ile = 0;
  for (const zdanie of omowienie.split(/(?<=[^ ])\. |(?<! ): |, |; |\.$/)) {
    const czesci = zdanie.split(' = ');
    for (let i = 1; i < czesci.length; i++) {
      const l = LEWA.exec(czesci[i - 1]);
      const r = PRAWA.exec(czesci[i]);
      if (!l || !r) continue;
      assert.ok(rowne(wartosc(l[1]), wartosc(r[1])), `${l[1]} = ${r[1]} | ${omowienie}`);
      ile++;
    }
  }
  return ile;
}

let wszystkieRownosci = 0;
for (const gen of NOWE) {
  test(`${gen.id}: wynik, dystraktory, omówienie, klucz i determinizm na poziomach 1–3`, () => {
    const nazwa = gen.id.split('.')[2];
    const widziane = new Set();
    let rownosci = 0;
    const klucze = new Map();
    for (const poziom of [1, 2, 3]) {
      for (let seed = 0; seed < ZIARNA; seed++) {
        const losuj = () => utworzPytanie(gen, { los: utworzLosowanie(`${seed}:${poziom}`), poziom, limitProb: 1 });
        const w = losuj();
        // Jedna próba może nie dać trzech dystraktorów; silnik losuje wtedy ponownie.
        if (!w.ok) { assert.match(w.powod, /mniej niż 3/, `${gen.id} p${poziom} s${seed}`); continue; }
        const p = w.pytanie;
        assert.deepEqual(losuj().pytanie, p);
        const typ = p.klucz.split(':')[1];
        widziane.add(typ);
        assert.equal(new Set(p.odpowiedzi).size, 4, p.tresc);
        assert.doesNotMatch([p.tresc, p.omowienie, ...p.odpowiedzi].join(' | '), /undefined|NaN|null|Infinity|\[object|\+ −|− −|(?<![\d,])1x|\d\.\d/, `${p.tresc} ${p.omowienie}`);
        SPRAWDZ[nazwa][typ](p, p.tresc);
        rownosci += sprawdzRownosci(p.omowienie);
        // Omówienie pokazuje metodę i kończy się właściwym wynikiem.
        const dobra = p.odpowiedzi[p.indeksPoprawnej];
        assert.ok(p.omowienie.length > 40 && p.omowienie.includes(dobra.replace(/^(\w = |o |około )/, '').replace(/\.$/, '')), `${p.tresc} | ${dobra} | ${p.omowienie}`);
        // Ten sam klucz to to samo zadanie, czyli ta sama odpowiedź.
        const poprzednia = klucze.get(p.klucz);
        if (poprzednia !== undefined && !/^(wylacz|przeksztalcenia)$/.test(typ)) assert.equal(dobra, poprzednia, p.klucz);
        klucze.set(p.klucz, dobra);
      }
    }
    assert.deepEqual([...widziane].sort(), Object.keys(SPRAWDZ[nazwa]).sort(), gen.id);
    assert.ok(widziane.size >= 2);
    wszystkieRownosci += rownosci;
  });
}

test('Q11b: równości w omówieniach zostały rzeczywiście sprawdzone', () => {
  assert.ok(wszystkieRownosci > 10_000, `${wszystkieRownosci}`);
});

test('Q11b: każdy nowy generator jest w programie klasy VIII i tylko tam', () => {
  const mapa = (klasa) => generatoryZProgramu(program, { klasa }).generatory;
  const osme = mapa(8).filter((g) => DZIALY_Q11B.test(g.id));
  assert.deepEqual(osme.map((g) => g.id).sort(), NOWE.map((g) => g.id).sort());
  for (const g of osme) {
    const zrodlo = NOWE.find((x) => x.id === g.id);
    assert.deepEqual([g.dzial, g.zagadnienie], [zrodlo.dzial, zrodlo.zagadnienie], g.id);
  }
  for (const klasa of [4, 5, 6, 7]) assert.ok(mapa(klasa).every((g) => !g.id.startsWith('kl8.')));
});

test('Q11b: quizy 20/25/30 z pięciu działów, poziomy 1–3, komplet i determinizm', () => {
  const dzialy = ['liczby-dzialania', 'potegi-pierwiastki', 'procenty-proporcje', 'algebra', 'rownania'];
  const tylkoNowe = { generatory: NOWE, dzialy };
  const pelne = generatoryZProgramu(program, { klasa: 8, dzialy });
  for (const pula of [pelne, tylkoNowe]) {
    for (const poziom of [1, 2, 3]) {
      for (const liczba of [20, 25, 30]) {
        for (let seed = 0; seed < 20; seed++) {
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
