// Struktura programu klasy VII: mapowanie na rejestr, podstawa pp2017, dostępność w UI.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { utworzLosowanie } from '../public/js/rdzen/losowanie.js';
import { utworzPytanie, dobierzPytania } from '../public/js/rdzen/silnik.js';
import { GENERATORY, generatoryZProgramu } from '../public/js/generatory/rejestr.js';
import { PODSTAWY, dzialyDoWyboru } from '../public/js/aplikacja/logika.js';

const program = JSON.parse(readFileSync(new URL('../public/data/program.json', import.meta.url), 'utf8'));
const zagadnieniaKlasy = (nr) => program.klasy.find((k) => k.klasa === nr).dzialy.flatMap((d) => d.zagadnienia);
const VII = program.klasy.find((k) => k.klasa === 7);
const zagadnienia = zagadnieniaKlasy(7);
const planowane = zagadnienia.filter((z) => z.status === 'planowane');
const pula = () => generatoryZProgramu(program, { klasa: 7, wersja: 'pp2017' });
const wymagania = program.podstawy.pp2017.wymaganiaVII_VIII;

// Liczba punktów w działach klas VII–VIII, Dz.U. 2024 poz. 996.
const PUNKTY = { I: 5, II: 5, III: 4, IV: 4, V: 5, VI: 5, VII: 3, VIII: 8, IX: 2, X: 6, XI: 3, XII: 2, XIII: 3, XIV: 4, XV: 4 };

test('klasa VII: podstawa pp2017, zatwierdzone działy, unikalne zagadnienia', () => {
  assert.deepEqual([VII.wersjaPodstawy, VII.podzial], ['pp2017', 'dydaktyczny']);
  assert.deepEqual(VII.dzialy.map((d) => d.nazwa), ['Liczby wymierne', 'Potęgi', 'Pierwiastki', 'Procenty', 'Algebra', 'Równania',
    'Proporcjonalność', 'Geometria płaska', 'Pola figur i układ współrzędnych', 'Statystyka i dane', 'Zadania praktyczne']);
  assert.equal(new Set(zagadnienia.map((z) => z.id)).size, zagadnienia.length);
  assert.deepEqual([zagadnienia.length, planowane.length], [64, 0]);
});

test('klasa VII: komplet wymagań VII–VIII, pokrycie zgodne z mapowaniem', () => {
  const wszystkie = Object.entries(PUNKTY).flatMap(([r, n]) => Array.from({ length: n }, (_, i) => `M.VII-VIII.${r}.${i + 1}`));
  assert.deepEqual(Object.keys(wymagania), wszystkie);
  const znane = { ...program.podstawy.pp2017.wymagania, ...wymagania };
  for (const z of zagadnienia) assert.ok(z.wymagania.every((id) => znane[id]), z.id);
  for (const [id, w] of Object.entries(wymagania)) {
    const wpisy = zagadnienia.filter((z) => z.wymagania.includes(id));
    const zaplanowane = zagadnienia.some((z) => z.wymaganiaPlanowane?.includes(id));
    assert.ok(w.opis && (w.pokrycie === 'częściowe' ? w.pomija : ['pełne', 'brak'].includes(w.pokrycie) && !w.pomija), id);
    // Pokrycie rejestru jest wspólne dla klas VII i VIII.
    const obuKlas = [...zagadnienia, ...zagadnieniaKlasy(8)].filter((z) => z.wymagania.includes(id));
    assert.equal(w.pokrycie !== 'brak', obuKlas.some((z) => z.generatory.length), id);
    // Materiał klasy VIII nie ma zagadnień w klasie VII; pozostałe wymagania mają co najmniej jedno.
    assert.equal(wpisy.length > 0 || zaplanowane, w.klasa === 7, id);
  }
});

test('klasa VII: rodzaje, planowane bez generatorów, generatory IV–VI zachowane', () => {
  const wczesniejsze = new Map([...zagadnieniaKlasy(5), ...zagadnieniaKlasy(6)].map((z) => [z.id, z]));
  for (const z of zagadnienia) {
    assert.equal(z.status === 'planowane', z.generatory.length === 0, z.id);
    const zVII = z.wymagania.some((id) => wymagania[id]);
    // Jedyne rozszerzenie bez wymagań: działania na ujemnych ułamkach.
    assert.equal(z.rodzaj, zVII ? 'obowiązkowe' : z.wymagania.length ? 'utrwalające' : 'rozszerzenie', z.id);
    // Generatory klasy VII są dopisywane za wcześniejszymi, bez ich podmiany.
    if (z.id.startsWith('kl7.')) continue;
    const dawne = wczesniejsze.get(z.id).generatory;
    assert.deepEqual(z.generatory.slice(0, dawne.length), dawne, z.id);
    assert.ok(z.generatory.slice(dawne.length).every((id) => id.startsWith('kl7.')), z.id);
  }
});

test('klasa VII: proporcjonalność odwrotna oznaczona jako rozszerzenie', () => {
  const z = zagadnienia.find((x) => x.id === 'kl6.proporcjonalnosc');
  assert.deepEqual(z.typyRozszerzajace.typy, ['odwrotnie']);
  const gen = GENERATORY.find((g) => g.id === z.generatory[0]);
  let widziane = 0;
  for (let seed = 0; seed < 100; seed++) {
    const { klucz, tresc } = gen.generuj(utworzLosowanie(seed), 3);
    const odwrotne = klucz.split(':')[1] === 'odwrotnie';
    assert.equal(odwrotne, /malarzy/.test(tresc), tresc);
    widziane += odwrotne;
  }
  assert.ok(widziane > 0);
});

test('klasa VII: aktywna pula bez planowanych, deterministyczna na każdym poziomie', () => {
  const { generatory } = pula();
  assert.equal(generatory.length, zagadnienia.flatMap((z) => z.generatory).length);
  assert.ok(generatory.every((g) => g.dostepny !== false && !planowane.some((z) => z.id === g.zagadnienie)));
  for (const gen of generatory) {
    for (const poziom of gen.poziomy ?? [1, 2, 3]) {
      for (let seed = 0; seed < 30; seed++) {
        const w = utworzPytanie(gen, { los: utworzLosowanie(seed), poziom });
        assert.ok(w.ok, `${gen.id} p${poziom}: ${w.powod}`);
      }
    }
  }
  for (const poziom of [1, 2, 3]) {
    const quiz = () => dobierzPytania({ ...pula(), liczba: 30, poziom, los: utworzLosowanie(7) }).pytania;
    assert.equal(quiz().length, 30);
    assert.deepEqual(quiz(), quiz());
  }
});

test('klasa VII: dostępna w aplikacji (pp2017) i na stronie', () => {
  assert.equal(PODSTAWY[7], 'pp2017');
  assert.deepEqual(dzialyDoWyboru(program, 1, 7).map((d) => d.id), VII.dzialy.map((d) => d.id));
  const html = readFileSync(new URL('../public/quiz.html', import.meta.url), 'utf8');
  assert.doesNotMatch(html, /name="klasa" value="7"[^>]*disabled/);
});
