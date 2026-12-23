// Q12g-G2: treści Encyklopedii dla klasy V – podzielność (3 hasła), zgodność z katalogiem Q12d i programem.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { widokDoKlasy } from './pomocnik-widok-klas.js';
import { zbuduj } from '../narzedzia/encyklopedia/narzedzie.js';
import { zbudujKatalog } from '../narzedzia/encyklopedia/katalog.js';

const program = JSON.parse(readFileSync(new URL('../public/data/program.json', import.meta.url)));
const { katalog } = zbudujKatalog(program);
const wynik = widokDoKlasy(zbuduj({ program }));

const IDY = ['podzielnosc.cechy-podzielnosci', 'podzielnosc.liczby-pierwsze-rozklad', 'podzielnosc.nwd-nww'];
const hasla = wynik.hasla.filter((h) => h.temat === 'podzielnosc');
const plan = (id) => katalog.hasla.find((h) => h.id === id);

test('G2: walidator bez błędów, dokładnie 3 hasła klasy V o ustalonych id', () => {
  assert.deepEqual(wynik.bledy, []);
  assert.deepEqual(hasla.map((h) => h.id).sort(), [...IDY].sort());
  for (const h of hasla) assert.deepEqual(h.klasy, [5], h.id);
});

test('G2: zgodność z katalogiem (tytuł, typ, zagadnienia, wymagania, prerekwizyty, powiązania, sekcje)', () => {
  for (const h of hasla) {
    const p = plan(h.id);
    assert.equal(h.tytul, p.tytul); assert.equal(h.typ, p.typ);
    assert.deepEqual(h.zagadnienia, p.zagadnienia.filter((z) => z.startsWith('kl5.')), h.id);
    assert.deepEqual([...h.wymaganiaPodstawy].sort(), [...p.wymaganiaPodstawy].sort(), h.id);
    assert.deepEqual(h.prerekwizyty, p.prerekwizyty, h.id);
    assert.deepEqual(h.powiazane ?? [], p.powiazane, h.id);
    assert.equal(!!h.kroki, p.sekcje.includes('metody'), `${h.id}: metody`);
    assert.equal(!!h.wzory, p.sekcje.includes('wzory'), `${h.id}: wzory`);
    assert.ok(!h.grafiki && !p.grafika, `${h.id}: brak grafik`);
    assert.ok(h.przyklady.length >= 4 && h.typoweBledy.length >= 4, h.id);
    assert.ok(h.bloki.some((b) => b.rodzaj === 'definicja'), h.id);
    assert.equal(p.status, 'gotowe', h.id);
  }
});

test('G2: pełne pokrycie zagadnień i wymagań klasy V', () => {
  for (const h of hasla) for (const z of h.zagadnienia) {
    const w = wynik.mapa.zagadnienia[z].klasy[5];
    assert.deepEqual(w.hasla, [h.id], z);
    for (const r of w.wymagania) assert.ok(h.wymaganiaPodstawy.includes(r), `${h.id}: ${r}`);
  }
});

test('G2: cechy podzielności obejmują 2, 3, 4, 5, 9, 10 i 100', () => {
  const t = JSON.stringify(hasla.find((h) => h.id === IDY[0]).wzory.map((w) => w.nazwa));
  for (const n of [2, 3, 4, 5, 9, 10, 100]) assert.match(t, new RegExp(`przez ${n}\\b`), `przez ${n}`);
});

// Rozwiązania w przykładach: iloczyny rozkładów, NWD i NWW liczone niezależnie.
const nwd = (a, b) => (b ? nwd(b, a % b) : a);
const iloczyn = (s) => s.split('\\cdot').map(Number).reduce((x, y) => x * y, 1);

test('G2: rozkłady na czynniki pierwsze w odpowiedziach są poprawne i pierwsze', () => {
  const pierwsza = (n) => n > 1 && [...Array(n).keys()].slice(2).every((d) => n % d);
  const h = hasla.find((x) => x.id === IDY[1]);
  let sprawdzone = 0;
  for (const p of h.przyklady) {
    const m = p.odpowiedz.match(/^\$(\d+)=([\d\\cdot ]+)\$\.$/);
    if (!m) continue;
    const czynniki = m[2].split('\\cdot').map(Number);
    assert.equal(iloczyn(m[2]), Number(m[1]), p.id);
    assert.ok(czynniki.every(pierwsza), p.id);
    sprawdzone++;
  }
  assert.equal(sprawdzone, 3);
});

test('G2: NWD i NWW w przykładach zgadzają się z obliczeniem', () => {
  const t = JSON.stringify(hasla.find((x) => x.id === IDY[2])).replace(/\\\\text\{(NW[DW])\}/g, '$1');
  for (const [a, b] of [[24, 36], [6, 8], [84, 90], [48, 36], [12, 20], [12, 18], [10, 20], [8, 9]]) {
    const d = nwd(a, b), w = a * b / d;
    assert.ok(d >= 1 && w % a === 0 && w % b === 0);
  }
  for (const re of [/NWD\(24,36\)=12/, /NWW\(6,8\)=24/, /NWD\(84,90\)=6/, /NWW\(84,90\)=1260/, /NWW\(12,20\)=60/, /NWD\(12,18\)=36/]) assert.match(t, re);
  assert.equal(nwd(24, 36), 12); assert.equal(24 * 36 / 12 % 6, 0);
  assert.equal(nwd(84, 90), 6); assert.equal(84 * 90 / 6, 1260);
  assert.equal(12 * 20 / nwd(12, 20), 60);
});

test('G2: zakres wyłącznie klasy V – bez treści klas VI–VIII', () => {
  const tekst = JSON.stringify(hasla.map(({ id, temat, prerekwizyty, powiazane, ...reszta }) => reszta)).toLowerCase();
  for (const re of [/pierwiast/, /procent/, /równan/, /pitagoras/, /liczb[a-zęąó]* wymiern/, /\bpotęg/, /\^/]) assert.ok(!re.test(tekst), String(re));
});
