// Q11e: regresje po audycie klasy VIII – istnienie figur, odmiana, realizm danych, zapis liczb,
// zróżnicowanie poziomów i opis pokrycia podstawy programowej.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { utworzLosowanie } from '../public/js/rdzen/losowanie.js';
import { utworzPytanie } from '../public/js/rdzen/silnik.js';
import { GENERATORY } from '../public/js/generatory/rejestr.js';
import { normalizujZapis } from '../public/js/generatory/pomoc8.js';

const program = JSON.parse(readFileSync(new URL('../public/data/program.json', import.meta.url), 'utf8'));
const KL8 = GENERATORY.filter((g) => g.id.startsWith('kl8.'));
const gen = (id) => KL8.find((g) => g.id === id);
const pytanie = (g, poziom, seed) => utworzPytanie(g, { los: utworzLosowanie(`q11e|${g.id}|${poziom}|${seed}`), poziom, limitProb: 1 }).pytanie;
function* pytania(id, poziom, ile) {
  for (let s = 0; s < ile; s++) yield pytanie(gen(id), poziom, s);
}
const dec = (s) => Number(s.replace(/\u00a0/g, '').replace(/(\d) (?=\d{3}(?!\d))/g, '$1').replace('−', '-').replace(',', '.'));
const poprawna = (p) => p.odpowiedzi[p.indeksPoprawnej];

test('Q11e K1: pole-dwusieczna opisuje trójkąt, który istnieje', () => {
  let ile = 0;
  for (const poziom of [1, 2, 3]) {
    for (const p of pytania('kl8.symetrie.symetralna-wlasnosci', poziom, 400)) {
      const m = p.tresc.match(/wynosi (\d+) cm, a ([A-Z])([A-Z]) = (\d+) cm i ([A-Z])([A-Z]) = (\d+) cm\. Ile wynosi pole trójkąta/);
      if (!m) continue;
      ile++;
      const [x, ab, bc] = [Number(m[1]), Number(m[4]), Number(m[7])];
      assert.ok(x * (ab + bc) <= ab * bc, `trójkąt nie istnieje: x=${x}, ab=${ab}, bc=${bc}`);
      const pole = x * (ab + bc) / 2;
      assert.ok(pole <= (ab * bc) / 2, 'pole większe niż ½·ab·bc');
      assert.equal(dec(poprawna(p).replace(/ cm².*/, '')), pole);
    }
  }
  assert.ok(ile >= 20, `za mało próbek pole-dwusieczna: ${ile}`);
});

test('Q11e W3: omówienie symetrii środkowej nie używa iloczynu skalarnego', () => {
  for (const poziom of [1, 2, 3]) {
    for (const p of pytania('kl8.symetrie.symetria-srodkowa', poziom, 200)) {
      assert.doesNotMatch(p.omowienie, /skalarn/);
    }
  }
});

// Błędne formy, które wystąpiły w audycie (liczebnik 2–4, 22–24… z rzeczownikiem w dopełniaczu).
const ZLE_FORMY = [
  /(?<![\d,])(?:\d*[02-9])?[2-4] (?:monet|paczek|zwojów|krawędzi|wierzchołków|litrów|grup)\b/,
  /\bwypadł reszka\b/,
  /\b(?:zwiększono|zmniejszono) [^.?]* razy\b/,
  /(?<![\d,])1 razy/,
  /p\.p\.\./,
  /skalarn/,
];
const NIEPOPRAWNY_ZAPIS = [
  [/(?<![\d,])\d{5,}(?!\d)/, 'liczba od 5 cyfr bez grupowania tysięcy'],
  [/\d,\d(?=[ \u00a0]zł)/, 'kwota z jednym miejscem po przecinku'],
  [/\d,\d{3,}[ \u00a0]zł/, 'kwota z ułamkiem grosza'],
  [/(?<= )[·:×+−] −\d(?![\d,/a-zπ√²³])/, 'liczba ujemna po działaniu bez nawiasu'],
];

test('Q11e W1/W2/W5: odmiana, jednoznaczne „k razy” i jednolity zapis w kl8.*', () => {
  let ile = 0;
  for (const g of KL8) {
    for (const poziom of [1, 2, 3]) {
      for (let s = 0; s < 60; s++) {
        const p = pytanie(g, poziom, s);
        const calosc = [p.tresc, ...p.odpowiedzi, p.omowienie].join(' | ');
        ile++;
        for (const re of ZLE_FORMY) assert.doesNotMatch(calosc, re, `${g.id} L${poziom}: ${calosc}`);
        for (const [re, opis] of NIEPOPRAWNY_ZAPIS) assert.doesNotMatch(calosc, re, `${g.id} L${poziom} (${opis}): ${calosc}`);
      }
    }
  }
  assert.ok(ile >= 38 * 3 * 60);
});

test('Q11e W5: normalizujZapis – przypadki z audytu', () => {
  assert.equal(normalizujZapis('2 · -9 − (−4)'), '2 · (−9) − (−4)');
  assert.equal(normalizujZapis('10568,75 zł | 9975 zł'), '10 568,75 zł | 9975 zł');
  assert.equal(normalizujZapis('20,6 zł'), '20,60 zł');
  assert.equal(normalizujZapis('o 5 p.p..'), 'o 5 p.p.');
  assert.equal(normalizujZapis('1 razy, 21 razy'), '1 raz, 21 razy');
  assert.equal(normalizujZapis('π ≈ 3,14159'), 'π ≈ 3,14159');
  assert.equal(normalizujZapis('1953125 l'), '1 953 125 l');
});

test('Q11e W1: poprawne formy w typach z audytu', () => {
  const tresci = (id, poziom, ile = 150) => [...pytania(id, poziom, ile)].map((p) => `${p.tresc} ${p.omowienie}`).join(' | ');
  const kule = [1, 2, 3].map((l) => tresci('kl8.prawdopodobienstwo.obliczanie-prawdopodobienstwa', l)).join(' ');
  assert.doesNotMatch(kule, /wypadł reszka/);
  assert.match(kule, /wypadła reszka|wypadł orzeł/);
});

test('Q11e W4: srednia-brakujaca ma całkowitą szóstą ocenę 1–6', () => {
  let ile = 0;
  for (const poziom of [1, 2, 3]) {
    for (const p of pytania('kl8.praktyczne.wybor-metody', poziom, 400)) {
      const m = p.tresc.match(/Marta ma pięć ocen: ([\d, ]+)\. Chce, aby średnia z sześciu ocen wyniosła ([\d,]+)\./);
      if (!m) continue;
      ile++;
      const oceny = m[1].split(', ').map(Number);
      assert.equal(oceny.length, 5);
      assert.ok(oceny.every((o) => o >= 1 && o <= 6));
      const x = 6 * dec(m[2]) - oceny.reduce((a, b) => a + b, 0);
      assert.ok(Number.isInteger(x) && x >= 1 && x <= 6, `szósta ocena ${x} dla ${m[1]} i średniej ${m[2]}`);
      assert.equal(poprawna(p), `(${oceny.join(' + ')} + x) : 6 = ${m[2]}`);
    }
  }
  assert.ok(ile >= 10, `za mało próbek średniej: ${ile}`);
});

test('Q11e W4: rabat-rachunek daje kwoty w pełnych groszach i poprawny wynik', () => {
  let ile = 0;
  for (const poziom of [1, 2, 3]) {
    for (const p of pytania('kl8.praktyczne.zadania-egzaminacyjne', poziom, 500)) {
      const m = p.tresc.match(/Kupiono (\d+) kg jabłek po ([\d,]+) zł za kilogram i (\d+) kg gruszek po ([\d,]+) zł za kilogram\. Sklep udzielił (\d+)% rabatu/);
      if (!m) continue;
      ile++;
      const gr = (s) => Math.round(dec(s) * 100);
      const calosc = Number(m[1]) * gr(m[2]) + Number(m[3]) * gr(m[4]);
      const doZaplaty = calosc * (100 - Number(m[5]));
      assert.equal(doZaplaty % 100, 0, `ułamek grosza: ${p.tresc}`);
      assert.equal(Math.round(dec(poprawna(p).replace(/ zł$/, '')) * 100), doZaplaty / 100);
      for (const o of p.odpowiedzi) assert.match(o, /^\d[\d ]*(?:,\d{2})? zł$/, o);
    }
  }
  assert.ok(ile >= 10, `za mało próbek rabatu: ${ile}`);
});

test('Q11e W6: wartosci-po-uproszczeniu różnicuje poziomy', () => {
  const szkielet = (poziom) => new Set([...pytania('kl8.algebra.wartosci-po-uproszczeniu', poziom, 300)].map((p) => p.tresc.replace(/[\d,]+/g, '#').replace(/−/g, '').replace(/[a-z]\b/g, 'v')));
  const [s1, s2, s3] = [1, 2, 3].map(szkielet);
  const jaccard = (a, b) => [...a].filter((x) => b.has(x)).length / new Set([...a, ...b]).size;
  assert.ok(jaccard(s1, s2) < 0.9, `L1 i L2 zbyt podobne: ${jaccard(s1, s2)}`);
  assert.ok(jaccard(s2, s3) < 0.9, `L2 i L3 zbyt podobne: ${jaccard(s2, s3)}`);
});

test('Q11e W6: wyrazenia-wymierne – L1 bez zagnieżdżonych ujemnych, kreska rośnie z poziomem', () => {
  const id = 'kl8.liczby.wyrazenia-wymierne';
  for (const p of pytania(id, 1, 300)) {
    if (/^Oblicz: /.test(p.tresc) && !/\) : \(/.test(p.tresc)) assert.match(p.tresc, /^Oblicz: \d+ − \d+ · \(\d+ − \d+\)\.$/, p.tresc);
  }
  const wynikiKreski = (poziom) => [...pytania(id, poziom, 400)].filter((p) => /^Oblicz: \(.* − .* · .*\) : \(/.test(p.tresc)).map((p) => poprawna(p));
  const [k1, k2, k3] = [1, 2, 3].map(wynikiKreski);
  assert.ok(k1.length > 10 && k2.length > 10 && k3.length > 10, `${k1.length} ${k2.length} ${k3.length}`);
  assert.ok(k1.every((w) => !w.includes(',')), 'L1: wynik całkowity');
  assert.ok(k2.every((w) => /^−?\d+(,5)?$/.test(w)), 'L2: całości lub połówki');
  assert.ok(k3.some((w) => /,[1-46-9]$/.test(w)), 'L3: dziesiąte części');
});

test('Q11e W7: pokrycie V.7 jest częściowe z opisem pominięć, II.10 bez zmian', () => {
  const w = program.podstawy.pp2017.wymagania;
  assert.equal(w['M.IV-VI.V.7'].pokrycie, 'częściowe');
  assert.match(w['M.IV-VI.V.7'].pomija, /liczby mieszane/);
  assert.equal(w['M.IV-VI.II.10'].pokrycie, 'pełne');
  const VIII = program.klasy.find((k) => k.klasa === 8);
  const zag = VIII.dzialy.flatMap((d) => d.zagadnienia);
  assert.equal(zag.length, 102);
  assert.equal(zag.filter((z) => z.generatory?.length).length, 98);
  const v = program.podstawy.pp2017.wymaganiaVII_VIII;
  assert.match(v['M.VII-VIII.XI.3'].pomija, /krawędź podstawy/);
  assert.match(v['M.VII-VIII.VIII.8'].pomija, /równoramiennym/);
});
