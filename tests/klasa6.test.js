// Struktura programu klasy VI: mapowanie na rejestr, podstawa pp2017, dostępność w UI.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { utworzLosowanie } from '../public/js/rdzen/losowanie.js';
import { utworzPytanie, dobierzPytania } from '../public/js/rdzen/silnik.js';
import { GENERATORY, generatoryZProgramu } from '../public/js/generatory/rejestr.js';
import { PODSTAWY } from '../public/js/aplikacja/logika.js';

const program = JSON.parse(readFileSync(new URL('../public/data/program.json', import.meta.url), 'utf8'));
const klasa = (nr) => program.klasy.find((k) => k.klasa === nr);
const VI = klasa(6);
const zagadnienia = VI.dzialy.flatMap((d) => d.zagadnienia);
const planowane = zagadnienia.filter((z) => z.status === 'planowane');
const pula = () => generatoryZProgramu(program, { klasa: 6, wersja: 'pp2017' });

// Komplet wymagań klas IV–VI z załącznika nr 2, Dz.U. 2024 poz. 996: liczba punktów w działach.
const PUNKTY = { I: 5, II: 15, III: 5, IV: 14, V: 7, VI: 3, VII: 5, VIII: 6, IX: 8, X: 5, XI: 7, XII: 9, XIII: 2, XIV: 7 };
const WSZYSTKIE = Object.entries(PUNKTY).flatMap(([r, n]) => Array.from({ length: n }, (_, i) => `M.IV-VI.${r}.${i + 1}`));

test('klasa VI: podstawa pp2017, zatwierdzone działy, unikalne zagadnienia', () => {
  assert.deepEqual([VI.wersjaPodstawy, VI.podzial], ['pp2017', 'dydaktyczny']);
  assert.deepEqual(VI.dzialy.map((d) => d.nazwa), ['Liczby naturalne i podzielność', 'Ułamki zwykłe i dziesiętne',
    'Liczby całkowite', 'Procenty', 'Algebra', 'Proporcje i zależności', 'Figury płaskie', 'Pola figur i bryły',
    'Dane i statystyka', 'Zadania praktyczne']);
  assert.equal(new Set(zagadnienia.map((z) => z.id)).size, zagadnienia.length);
  assert.equal(generatoryZProgramu(program, { klasa: 6, wersja: 'pp2026' }).generatory.length, 0);
});

test('klasa VI: każde wymaganie IV–VI jest przypisane i ma wpis w rejestrze pp2017', () => {
  const { wymagania } = program.podstawy.pp2017;
  assert.deepEqual(Object.keys(wymagania).sort(), [...WSZYSTKIE].sort());
  assert.deepEqual([...new Set(zagadnienia.flatMap((z) => [...z.wymagania, ...(z.wymaganiaPlanowane ?? [])]))].sort(), [...WSZYSTKIE].sort());
});

test('klasa VI: rodzaje – utrwalające z klasy V, planowane bez generatorów, rozszerzenia bez wymagań', () => {
  const zV = new Map(klasa(5).dzialy.flatMap((d) => d.zagadnienia).map((z) => [z.id, z]));
  for (const z of zagadnienia) {
    assert.equal(z.status === 'planowane', z.generatory.length === 0, z.id);
    assert.equal(z.rodzaj === 'rozszerzenie', z.wymagania.length === 0, z.id);
    if (z.rodzaj === 'utrwalające') assert.deepEqual(z.generatory, zV.get(z.id).generatory, z.id);
    else assert.ok(['obowiązkowe', 'rozszerzenie'].includes(z.rodzaj), z.id);
  }
  // Wymaganie bez pokrycia występuje tylko w zagadnieniach planowanych.
  for (const [id, w] of Object.entries(program.podstawy.pp2017.wymagania)) {
    if (w.pokrycie === 'brak') assert.ok(zagadnienia.every((z) => !z.wymagania.includes(id) || !z.generatory.length), id);
  }
});

test('klasa VI: arytmetyka i procenty – 12 zagadnień mapowanych 1:1 na rejestr', () => {
  const dzialy = VI.dzialy.filter((d) => ['liczby', 'ulamki', 'procenty'].includes(d.id));
  const nowe = dzialy.flatMap((d) => d.zagadnienia.filter((z) => z.rodzaj !== 'utrwalające').map((z) => ({ ...z, dzial: d.id })));
  assert.deepEqual(dzialy.map((d) => nowe.filter((z) => z.dzial === d.id).length), [3, 6, 3]);
  for (const z of nowe) {
    assert.equal(z.status, undefined, z.id);
    assert.deepEqual(z.generatory, [`kl6.${z.dzial}.${z.id.slice(4)}`], z.id);
    assert.equal(GENERATORY.find((g) => g.id === z.generatory[0])?.zagadnienie, z.id, z.id);
  }
  assert.deepEqual(GENERATORY.filter((g) => /^kl6\.(liczby|ulamki|procenty)\./.test(g.id)).map((g) => g.id).sort(), nowe.flatMap((z) => z.generatory).sort());
  assert.deepEqual(nowe.filter((z) => z.rodzaj === 'rozszerzenie').map((z) => z.id), ['kl6.inne-procenty']);
  // Pozostałe działy sprawdza kolejny test; część czeka na następne etapy.
  assert.ok(planowane.every((z) => !nowe.some((n) => n.id === z.id)));
});

test('klasa VI: algebra, proporcje i geometria – 8 z 10 zagadnień podłączonych 1:1', () => {
  const dzialy = VI.dzialy.filter((d) => ['algebra', 'proporcje', 'figury', 'pola-bryly'].includes(d.id));
  const nowe = dzialy.flatMap((d) => d.zagadnienia.filter((z) => z.rodzaj !== 'utrwalające').map((z) => ({ ...z, dzial: d.id })));
  assert.deepEqual(dzialy.map((d) => nowe.filter((z) => z.dzial === d.id).length), [3, 2, 3, 2]);
  assert.deepEqual(nowe.filter((z) => z.status === 'planowane').map((z) => z.id), ['kl6.rysowanie-okregu', 'kl6.siatki']);
  for (const z of nowe.filter((z) => !z.status)) {
    assert.deepEqual(z.generatory, [`kl6.${z.dzial}.${z.id.slice(4)}`], z.id);
    assert.equal(GENERATORY.find((g) => g.id === z.generatory[0])?.zagadnienie, z.id, z.id);
    // Wymagania odłożone nie mają jeszcze pokrycia.
    for (const id of z.wymaganiaPlanowane ?? []) assert.equal(program.podstawy.pp2017.wymagania[id].pokrycie, 'brak', id);
  }
  assert.equal(GENERATORY.filter((g) => g.id.startsWith('kl6.')).length, 12 + 8 + 3);
});

test('klasa VI: metadane Q9c – nazwa kątów i upraszczanie jako rozszerzenie', () => {
  const z = (id) => zagadnienia.find((x) => x.id === id);
  const katy = z('kl6.mierzenie-katow');
  assert.equal(katy.nazwa, 'Rozpoznawanie i porównywanie kątów');
  assert.deepEqual([katy.generatory, katy.wymagania], [['kl6.figury.mierzenie-katow'], ['M.IV-VI.VIII.1', 'M.IV-VI.VIII.5']]);

  const wyr = z('kl6.wyrazenia-algebraiczne');
  assert.deepEqual([wyr.rodzaj, wyr.status, wyr.wymagania], ['obowiązkowe', undefined, ['M.IV-VI.VI.2']]);
  assert.equal(program.podstawy.pp2017.wymagania['M.IV-VI.VI.2'].pokrycie, 'częściowe');
  assert.deepEqual(wyr.typyRozszerzajace.typy, ['uprosc', 'nawiasy']);
  // Oznaczone typy istnieją w generatorze i obejmują dokładnie zadania na upraszczanie.
  const gen = GENERATORY.find((g) => g.id === wyr.generatory[0]);
  const widziane = new Set();
  for (const poziom of [1, 2, 3]) {
    for (let seed = 0; seed < 100; seed++) {
      const { klucz, tresc } = gen.generuj(utworzLosowanie(seed), poziom);
      const typ = klucz.split(':')[1];
      assert.equal(wyr.typyRozszerzajace.typy.includes(typ), /uprość/i.test(tresc), tresc);
      widziane.add(typ);
    }
  }
  assert.ok(wyr.typyRozszerzajace.typy.every((t) => widziane.has(t)));
  assert.deepEqual(['kl6.rysowanie-okregu', 'kl6.siatki'].map((id) => [z(id).status, z(id).generatory]), [['planowane', []], ['planowane', []]]);
});

test('klasa VI: aktywna pula bez planowanych i bez średnich', () => {
  const { generatory } = pula();
  assert.equal(generatory.length, zagadnienia.length - planowane.length);
  const zaimplementowane = new Set(GENERATORY.map((g) => g.id));
  assert.ok(generatory.every((g) => zaimplementowane.has(g.id) && g.dostepny !== false));
  assert.ok(generatory.every((g) => !planowane.some((z) => z.id === g.zagadnienie)));
  assert.doesNotMatch(JSON.stringify(VI), /srednia|średni/i);
});

test('klasa VI: każde podłączone zagadnienie daje pytanie na każdym poziomie, deterministycznie', () => {
  for (const gen of pula().generatory) {
    for (const poziom of [1, 2, 3]) {
      for (let seed = 0; seed < 30; seed++) {
        const w = utworzPytanie(gen, { los: utworzLosowanie(seed), poziom });
        assert.ok(w.ok, `${gen.id} p${poziom}: ${w.powod}`);
      }
    }
  }
  const quiz = () => dobierzPytania({ ...pula(), dzialy: ['liczby', 'ulamki', 'figury'], liczba: 30, poziom: 2, los: utworzLosowanie(6) });
  assert.deepEqual(quiz().pytania, quiz().pytania);
  assert.equal(quiz().pytania.length, 30);
});

test('klasa VI: dostępna w aplikacji i na stronie', () => {
  assert.equal(PODSTAWY[6], 'pp2017');
  const html = readFileSync(new URL('../public/quiz.html', import.meta.url), 'utf8');
  assert.doesNotMatch(html, /name="klasa" value="6"[^>]*disabled/);
});
