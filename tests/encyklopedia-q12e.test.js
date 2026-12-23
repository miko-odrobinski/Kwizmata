// Q12e: treści Encyklopedii dla klasy IV – kompletność 28/28, zgodność z katalogiem Q12d i programem, struktura haseł.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { widokDoKlasy } from './pomocnik-widok-klas.js';
import { zbuduj } from '../narzedzia/encyklopedia/narzedzie.js';
import { serializuj } from '../narzedzia/encyklopedia/generator.js';
import { zbudujKatalog } from '../narzedzia/encyklopedia/katalog.js';
import { przypisaniaProgramu } from '../narzedzia/encyklopedia/program.js';

const wczytaj = (s) => readFileSync(new URL(s, import.meta.url), 'utf8');
const program = JSON.parse(wczytaj('../public/data/program.json'));
const { katalog } = zbudujKatalog(program);
const plan = katalog.hasla.filter((h) => h.klasy.includes(4));
const wynik = widokDoKlasy(zbuduj({ program }));
// Widok klasy IV: Q12g dodaje hasła klasy V i warianty klasy V w hasłach IV, więc elementy z filtrem klas bez IV odpadają.
const widokIV = (h) => {
  const dla = (l) => l?.filter((e) => !e.klasy || e.klasy.includes(4)).map(({ klasy, ...e }) => e);
  const { bloki, wzory, kroki, przyklady, typoweBledy, ...reszta } = h;
  const w = { ...reszta, klasy: [4], powiazane: h.powiazane?.filter((x) => wynik.hasla.find((y) => y.id === x)?.klasy.includes(4)), zagadnienia: h.zagadnienia.filter((z) => z.startsWith('kl4.')), bloki: dla(bloki) };
  for (const [k, l] of Object.entries({ wzory, kroki, przyklady, typoweBledy })) if (l) w[k] = dla(l);
  return w;
};
const hasla4 = wynik.hasla.filter((h) => h.klasy.includes(4)).map(widokIV);

test('walidator Q12a: brak błędów, 28 haseł', () => {
  assert.deepEqual(wynik.bledy, []);
  assert.equal(hasla4.length, 28);
  assert.equal(plan.length, 28);
});

test('pliki publiczne indeks.json i mapa.json są aktualne', () => {
  assert.equal(wczytaj('../public/data/encyklopedia/indeks.json'), serializuj(wynik.indeks));
  assert.equal(wczytaj('../public/data/encyklopedia/mapa.json'), serializuj(wynik.mapa));
  assert.equal(wynik.indeks.liczbaHasel, 64); // Q12i: 54 hasła klas IV–VI + 10 nowych haseł klasy VII
});

test('hasła zgodne z katalogiem Q12d: id, tytuł, temat, typ, wymagania, prerekwizyty', () => {
  const poId = new Map(hasla4.map((h) => [h.id, h]));
  const ids = new Set(plan.map((p) => p.id));
  assert.deepEqual([...poId.keys()].sort(), [...ids].sort());
  for (const p of plan) {
    const h = poId.get(p.id);
    assert.equal(h.tytul, p.tytul); assert.equal(h.temat, p.temat); assert.equal(h.typ, p.typ);
    assert.deepEqual(h.klasy, [4]);
    assert.deepEqual(h.zagadnienia, p.zagadnienia.filter((z) => z.startsWith('kl4.')));
    for (const w of h.wymaganiaPodstawy) assert.ok(p.wymaganiaPodstawy.includes(w), `${p.id}: ${w}`);
    assert.deepEqual(h.prerekwizyty ?? [], p.prerekwizyty.filter((x) => ids.has(x)), p.id);
    assert.deepEqual(h.powiazane ?? [], p.powiazane.filter((x) => ids.has(x)), p.id);
  }
});

test('każde zagadnienie klasy IV (36) ma dokładnie jedno hasło i pełne pokrycie wymagań', () => {
  const kl4 = przypisaniaProgramu(program).filter((p) => p.klasa === 4);
  assert.equal(kl4.length, 36);
  for (const p of kl4) {
    const hasla = wynik.mapa.zagadnienia[p.id].klasy[4].hasla;
    assert.equal(hasla.length, 1, p.id);
    const h = wynik.hasla.find((x) => x.id === hasla[0]);
    for (const w of p.wymagania) assert.ok(h.wymaganiaPodstawy.includes(w), `${h.id}: ${w}`);
  }
});

test('struktura: sekcje z katalogu, 1–3 przykłady z rozwiązaniem, typowe błędy, bez materiału wyższych klas', () => {
  for (const p of plan) {
    const h = hasla4.find((x) => x.id === p.id);
    assert.ok(h.bloki.some((b) => b.rodzaj === 'definicja'), `${h.id}: definicja`);
    assert.ok(h.przyklady.length >= 1 && h.przyklady.length <= 3, `${h.id}: przykłady`);
    for (const pr of h.przyklady) assert.ok(pr.kroki.length >= 1 && pr.odpowiedz, `${h.id}/${pr.id}`);
    assert.equal(!!h.wzory, p.sekcje.includes('wzory'), `${h.id}: wzory`);
    assert.equal(!!h.kroki, p.sekcje.includes('metody'), `${h.id}: metody`);
    assert.equal(!!h.typoweBledy?.length, p.sekcje.includes('typowe-bledy'), `${h.id}: błędy`);
    for (const el of [...h.bloki, ...(h.wzory ?? []), ...(h.kroki ?? []), ...h.przyklady, ...(h.typoweBledy ?? [])]) assert.equal(el.klasy, undefined);
  }
});

test('treść klasy IV nie zawiera pojęć wyższych klas', () => {
  const tekst = JSON.stringify(hasla4.map(({ id, temat, prerekwizyty, powiazane, ...reszta }) => reszta)).toLowerCase();
  for (const re of [/pierwiast/, /procent/, /(^|[^a-ząćęłńóśźż])równan/, /pitagoras/, /ujemn/, /nwd|nww/, /proporcj/]) assert.ok(!re.test(tekst), String(re));
});
