// Q10f: klasa VII w interfejsie — działy, komplet quizów i oceny.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { utworzLosowanie } from '../public/js/rdzen/losowanie.js';
import { ocenOdpowiedzi } from '../public/js/rdzen/ocena.js';
import { LICZBY_PYTAN, KLASA, dzialyDoWyboru, przygotujQuiz, utworzSesje } from '../public/js/aplikacja/logika.js';

const program = JSON.parse(readFileSync(new URL('../public/data/program.json', import.meta.url), 'utf8'));
const VII = program.klasy.find((k) => k.klasa === 7);
const DZIALY = VII.dzialy.map((d) => d.id);

test('klasa VII: w UI 64 aktywne zagadnienia pp2017, domyślna nadal IV', () => {
  assert.equal(KLASA, 4);
  const widoczne = new Set();
  for (const poziom of [1, 2, 3]) {
    const dzialy = dzialyDoWyboru(program, poziom, 7);
    assert.deepEqual(dzialy.map((d) => d.id), DZIALY);
    for (const d of dzialy) {
      const oczekiwane = VII.dzialy.find((x) => x.id === d.id).zagadnienia
        .filter((z) => (z.poziomy ?? [1, 2, 3]).includes(poziom)).map((z) => z.nazwa);
      assert.deepEqual(d.zagadnienia, oczekiwane, `${d.id} p${poziom}`);
      for (const n of d.zagadnienia) widoczne.add(`${d.id}:${n}`);
    }
  }
  assert.equal(widoczne.size, 64);
});

test('klasa VII: całość i każdy dział dają komplet, deterministycznie i bez powtórek', () => {
  for (const dzialy of [DZIALY, ...DZIALY.map((d) => [d])]) {
    for (const poziom of [1, 2, 3]) {
      for (const liczba of LICZBY_PYTAN) {
        const opis = `${dzialy} p${poziom} n${liczba}`;
        const quiz = () => przygotujQuiz(program, { dzialy, liczba, poziom, klasa: 7 }, utworzLosowanie(opis));
        const w = quiz();
        assert.ok(w.kompletny, `${opis}: ${w.pytania.length}`);
        assert.deepEqual(quiz().pytania, w.pytania, opis);
        assert.equal(new Set(w.pytania.map((p) => p.klucz)).size, liczba, opis);
        assert.equal(new Set(w.pytania.map((p) => p.tresc)).size, liczba, opis);
        for (const p of w.pytania) {
          assert.ok(dzialy.includes(p.dzial), opis);
          assert.equal(new Set(p.odpowiedzi).size, 4, opis);
          assert.ok(p.omowienie, opis);
        }
        const dobre = w.pytania.map((p) => p.indeksPoprawnej);
        assert.deepEqual([ocenOdpowiedzi(w.pytania, dobre).punkty, ocenOdpowiedzi(w.pytania, dobre).ocena], [liczba, 6], opis);
        assert.equal(ocenOdpowiedzi(w.pytania, []).ocena, 1, opis);
        assert.equal(utworzSesje(liczba, 0).pozostalo(0), liczba * 120_000);
      }
    }
  }
});
