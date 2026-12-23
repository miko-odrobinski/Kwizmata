// Q12g-G1: treści Encyklopedii dla klasy V (4 hasła) – zgodność z katalogiem Q12d, programem i grafikami SVG.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { widokDoKlasy } from './pomocnik-widok-klas.js';
import { zbuduj } from '../narzedzia/encyklopedia/narzedzie.js';
import { zbudujKatalog } from '../narzedzia/encyklopedia/katalog.js';
import { sprawdzSvg } from '../narzedzia/encyklopedia/grafiki.js';

const wczytaj = (s) => readFileSync(new URL(s, import.meta.url));
const program = JSON.parse(wczytaj('../public/data/program.json'));
const { katalog } = zbudujKatalog(program);
const wynik = widokDoKlasy(zbuduj({ program }));

const IDY = ['liczby.os-liczbowa', 'calkowite.liczby-calkowite', 'calkowite.wartosc-bezwzgledna', 'calkowite.dzialania-calkowite'];
const hasla5 = wynik.hasla.filter((h) => IDY.includes(h.id));
const plan = (id) => katalog.hasla.find((h) => h.id === id);

test('G1: walidator bez błędów, dokładnie 4 hasła klasy V o ustalonych id', () => {
  assert.deepEqual(wynik.bledy, []);
  assert.deepEqual(hasla5.map((h) => h.id).sort(), [...IDY].sort());
  for (const h of hasla5) assert.deepEqual(h.klasy, [5], h.id);
});

test('G1: hasła zgodne z katalogiem Q12d (tytuł, temat, typ, prerekwizyty) i programem klasy V', () => {
  for (const h of hasla5) {
    const p = plan(h.id);
    assert.equal(h.tytul, p.tytul); assert.equal(h.temat, p.temat); assert.equal(h.typ, p.typ);
    assert.deepEqual(h.zagadnienia, p.zagadnienia.filter((z) => z.startsWith('kl5.')), h.id);
    assert.deepEqual([...h.wymaganiaPodstawy].sort(), [...p.wymaganiaPodstawy].sort(), h.id);
    assert.deepEqual(h.prerekwizyty, p.prerekwizyty, h.id);
    assert.deepEqual(h.powiazane ?? [], p.powiazane, h.id);
    assert.equal(!!h.kroki, p.sekcje.includes('metody'), `${h.id}: metody`);
    assert.equal(!!h.wzory, p.sekcje.includes('wzory'), `${h.id}: wzory`);
    assert.ok(h.przyklady.length >= 1 && h.przyklady.length <= 5, h.id);
    assert.ok(h.typoweBledy.length >= 1, h.id);
    assert.ok(h.bloki.some((b) => b.rodzaj === 'definicja'), h.id);
    for (const el of [...h.bloki, ...h.przyklady, ...h.typoweBledy]) assert.equal(el.klasy, undefined);
  }
});

test('G1: każde zagadnienie klasy V z tych haseł ma dokładnie jedno hasło i pełne pokrycie wymagań', () => {
  const zag = new Set(hasla5.flatMap((h) => h.zagadnienia));
  assert.equal(zag.size, 6);
  for (const z of zag) {
    const w = wynik.mapa.zagadnienia[z].klasy[5];
    assert.equal(w.hasla.length, 1, z);
    const h = hasla5.find((x) => x.id === w.hasla[0]);
    for (const r of w.wymagania) assert.ok(h.wymaganiaPodstawy.includes(r), `${h.id}: ${r}`);
  }
});

test('G1: grafiki – 3 pliki SVG z opisem, każdy użyty w haśle, zgodne z katalogiem Q12d', () => {
  const uzyte = hasla5.flatMap((h) => (h.grafiki ?? []).map((g) => ({ ...g, hasloId: h.id })));
  assert.deepEqual(uzyte.map((g) => g.plik).sort(), ['calkowite/odleglosc-od-zera.svg', 'calkowite/os-i-termometr.svg', 'liczby/os-liczbowa.svg']);
  assert.ok(!(hasla5.find((h) => h.id === 'calkowite.dzialania-calkowite').grafiki), 'działania: katalog nie przewiduje grafiki');
  for (const g of uzyte) {
    assert.ok(plan(g.hasloId).grafika, `${g.hasloId}: katalog przewiduje grafikę`);
    const bajty = wczytaj(`../public/data/encyklopedia/grafiki/${g.plik}`);
    assert.deepEqual(sprawdzSvg(bajty), [], g.plik);
    assert.ok(g.opis.length >= 40, `${g.plik}: opis alternatywny`);
    const svg = bajty.toString('utf8');
    assert.match(svg, /<title>[^<]+<\/title>/); assert.match(svg, /<desc>[^<]+<\/desc>/);
    assert.match(svg, /width="320"/, `${g.plik}: szerokość 320 px`);
  }
});

test('G1: zakres wyłącznie klasy V – bez treści klas VI–VIII', () => {
  const tekst = JSON.stringify(hasla5.map(({ id, temat, prerekwizyty, powiazane, grafiki, ...reszta }) => reszta)).toLowerCase();
  for (const re of [/pierwiast/, /procent/, /(^|[^a-ząćęłńóśźż])równan/, /pitagoras/, /liczb[a-zęąó]* wymiern/, /liczb[a-zęąó]* rzeczywist/, /układ współrzędnych/, /\bpotęg/]) {
    assert.ok(!re.test(tekst), String(re));
  }
});

test('G1: status katalogu – „gotowe” dokładnie dla haseł z treścią (klasy IV i V), reszta „do-napisania”', () => {
  const zTrescia = new Set(wynik.wszystkie.map((h) => h.id));
  assert.equal(zTrescia.size, 72); // Q12j: 64 hasła IV–VII + 8 nowych haseł klasy VIII
  for (const h of katalog.hasla) assert.equal(h.status, zTrescia.has(h.id) ? 'gotowe' : 'do-napisania', h.id);
  assert.equal(katalog.hasla.filter((h) => h.status === 'gotowe').length, 72);
});

test('G1: działania całkowite obejmują mnożenie, dzielenie, reguły znaków i kolejność działań', () => {
  const h = hasla5.find((x) => x.id === 'calkowite.dzialania-calkowite');
  const t = JSON.stringify(h);
  for (const re of [/\\\\cdot\(/, /jednakowe znaki|jednakowych znakach/, /nie dzielimy/, /przed dodawaniem/]) assert.match(t, re, String(re));
});
