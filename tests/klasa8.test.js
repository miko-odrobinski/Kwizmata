// Struktura programu klasy VIII: mapowanie na istniejące generatory, pokrycie, blokada w UI.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { utworzLosowanie } from '../public/js/rdzen/losowanie.js';
import { utworzPytanie, dobierzPytania } from '../public/js/rdzen/silnik.js';
import { GENERATORY, generatoryZProgramu } from '../public/js/generatory/rejestr.js';
import { PODSTAWY, dzialyDoWyboru, przygotujQuiz } from '../public/js/aplikacja/logika.js';

const program = JSON.parse(readFileSync(new URL('../public/data/program.json', import.meta.url), 'utf8'));
const VIII = program.klasy.find((k) => k.klasa === 8);
const zagadnienia = VIII.dzialy.flatMap((d) => d.zagadnienia);
const planowane = zagadnienia.filter((z) => z.status === 'planowane');
const aktywne = zagadnienia.filter((z) => z.generatory.length);
const pula = () => generatoryZProgramu(program, { klasa: 8, wersja: 'pp2017' });
const { wymagania: wczesniejsze, wymaganiaVII_VIII: wymagania } = program.podstawy.pp2017;

test('klasa VIII: podstawa pp2017, zatwierdzone działy, liczby zagadnień', () => {
  assert.deepEqual([VIII.wersjaPodstawy, VIII.podzial], ['pp2017', 'dydaktyczny']);
  assert.deepEqual(VIII.dzialy.map((d) => d.nazwa), ['Liczby i działania', 'Potęgi i pierwiastki', 'Procenty i proporcjonalność',
    'Wyrażenia algebraiczne', 'Równania i zadania tekstowe', 'Geometria płaska', 'Koła i okręgi', 'Geometria przestrzenna',
    'Symetrie', 'Układ współrzędnych', 'Statystyka i prawdopodobieństwo', 'Zadania egzaminacyjne i praktyczne']);
  assert.equal(new Set(zagadnienia.map((z) => z.id)).size, zagadnienia.length);
  assert.deepEqual([zagadnienia.length, aktywne.length, planowane.length], [102, 98, 4]);
});

test('klasa VIII: rodzaje i identyfikatory wymagań', () => {
  for (const z of zagadnienia) {
    assert.equal(z.status === 'planowane', z.generatory.length === 0, z.id);
    assert.ok(z.wymagania.every((id) => wymagania[id] || wczesniejsze[id]), z.id);
    const zVII = z.wymagania.some((id) => wymagania[id]);
    assert.equal(z.rodzaj, zVII ? 'obowiązkowe' : z.wymagania.length ? 'utrwalające' : 'rozszerzenie', z.id);
  }
});

test('klasa VIII: generatory V–VII zachowane, nowe tylko kl8 za nimi', () => {
  const dawne = new Map(program.klasy.filter((k) => k.klasa >= 5 && k.klasa <= 7)
    .flatMap((k) => k.dzialy.flatMap((d) => d.zagadnienia.map((z) => [z.id, z]))));
  const znane = new Set(GENERATORY.map((g) => g.id));
  for (const z of aktywne) {
    assert.ok(z.generatory.every((id) => znane.has(id)), z.id);
    const d = dawne.get(z.id);
    // Zagadnienia istniejące tylko w klasie VIII mają wyłącznie generatory kl8.
    if (!d) { assert.ok(z.id.startsWith('kl8.') && z.generatory.every((id) => id.startsWith('kl8.')), z.id); continue; }
    assert.deepEqual([z.generatory.slice(0, d.generatory.length), z.poziomy, z.typyRozszerzajace], [d.generatory, d.poziomy, d.typyRozszerzajace], z.id);
    assert.ok(z.generatory.slice(d.generatory.length).every((id) => id.startsWith('kl8.')), z.id);
    assert.ok(d.wymagania.every((id) => z.wymagania.includes(id)), z.id);
  }
});

test('klasa VIII: 14 wymagań klasy VIII i ich pokrycie', () => {
  const osme = Object.entries(wymagania).filter(([, w]) => w.klasa === 8);
  assert.equal(osme.length, 14);
  for (const [id, w] of osme) {
    assert.ok(zagadnienia.some((z) => z.wymagania.includes(id)), id);
    assert.equal(w.pokrycie !== 'brak', aktywne.some((z) => z.wymagania.includes(id)), id);
  }
  assert.deepEqual(osme.filter(([, w]) => w.pokrycie === 'częściowe').map(([id]) => id),
    ['M.VII-VIII.VIII.8', 'M.VII-VIII.XI.1', 'M.VII-VIII.XI.2', 'M.VII-VIII.XI.3', 'M.VII-VIII.XII.1', 'M.VII-VIII.XII.2',
      'M.VII-VIII.XV.1', 'M.VII-VIII.XV.2', 'M.VII-VIII.XV.3', 'M.VII-VIII.XV.4']);
  assert.deepEqual(osme.filter(([, w]) => w.pokrycie === 'pełne').map(([id]) => id),
    ['M.VII-VIII.XIV.1', 'M.VII-VIII.XIV.2', 'M.VII-VIII.XIV.3', 'M.VII-VIII.XIV.4']);
  assert.ok(osme.filter(([, w]) => w.pokrycie !== 'pełne').every(([, w]) => w.pokrycie === 'brak' || w.pomija));
  // Komplet VII–VIII: każde pokryte wymaganie klasy VII jest też w puli klasy VIII.
  for (const [id, w] of Object.entries(wymagania)) {
    if (w.klasa === 7) assert.equal(aktywne.some((z) => z.wymagania.includes(id)), w.pokrycie !== 'brak', id);
  }
});

test('klasa VIII: aktywna pula bez planowanych, deterministyczna na każdym poziomie', () => {
  const { generatory } = pula();
  assert.equal(generatory.length, aktywne.flatMap((z) => z.generatory).length);
  assert.ok(generatory.every((g) => g.dostepny !== false && !planowane.some((z) => z.id === g.zagadnienie)));
  for (const gen of generatory) {
    for (const poziom of gen.poziomy ?? [1, 2, 3]) {
      for (let seed = 0; seed < 10; seed++) {
        const w = utworzPytanie(gen, { los: utworzLosowanie(seed), poziom });
        assert.ok(w.ok, `${gen.id} p${poziom}: ${w.powod}`);
      }
    }
  }
  for (const poziom of [1, 2, 3]) {
    const quiz = () => dobierzPytania({ ...pula(), liczba: 30, poziom, los: utworzLosowanie(8) }).pytania;
    assert.equal(quiz().length, 30);
    assert.deepEqual(quiz(), quiz());
  }
});

test('klasa VIII: zablokowana w aplikacji i na stronie', () => {
  assert.equal(PODSTAWY[8], undefined);
  assert.throws(() => dzialyDoWyboru(program, 1, 8), RangeError);
  assert.throws(() => przygotujQuiz(program, { dzialy: ['algebra'], liczba: 20, poziom: 1, klasa: 8 }), RangeError);
  const html = readFileSync(new URL('../public/quiz.html', import.meta.url), 'utf8');
  assert.match(html, /name="klasa" value="8" disabled/);
});
