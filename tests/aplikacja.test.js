import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { utworzLosowanie } from '../public/js/rdzen/losowanie.js';
import {
  LICZBY_PYTAN, dzialyDoWyboru, przygotujQuiz, utworzSesje, formatCzasu, formatProcentu, naTex, zlaczJednostki,
} from '../public/js/aplikacja/logika.js';

const program = JSON.parse(readFileSync(new URL('../public/data/program.json', import.meta.url), 'utf8'));
const WSZYSTKIE = ['liczby', 'ulamki', 'miary', 'figury', 'dane'];
const PRZENIESIONE = ['Zapis dziesiętny', 'Porównywanie ułamków dziesiętnych', 'Wyrażenia dwumianowane', 'Prostopadłościan'];
const nazwy = (poziom) => dzialyDoWyboru(program, poziom).flatMap((d) => d.zagadnienia);

test('działy i zagadnienia: poziom 3 pomija cztery przeniesione do klasy V', () => {
  for (const p of [1, 2, 3]) assert.deepEqual(dzialyDoWyboru(program, p).map((d) => d.id), WSZYSTKIE);
  assert.deepEqual(nazwy(1), nazwy(2));
  assert.deepEqual(nazwy(1).filter((n) => !nazwy(3).includes(n)).sort(), [...PRZENIESIONE].sort());
});

test('zagadnienia i działy bez generatorów nie są pokazywane', () => {
  const sztuczny = { klasy: [{ klasa: 4, dzialy: [{ id: 'x', nazwa: 'X', zagadnienia: [{ id: 'z', nazwa: 'Z', generatory: ['brak'] }] }] }] };
  assert.deepEqual(dzialyDoWyboru(sztuczny, 1), []);
});

test('każdy zestaw działów, poziom i liczba: komplet, równy podział, bez powtórek', () => {
  for (let maska = 1; maska < 32; maska++) {
    const dzialy = WSZYSTKIE.filter((_, i) => maska & (1 << i));
    for (const poziom of [1, 2, 3]) {
      for (const liczba of LICZBY_PYTAN) {
        const w = przygotujQuiz(program, { dzialy, liczba, poziom }, utworzLosowanie(`${maska}:${poziom}:${liczba}`));
        const opis = `${dzialy} p${poziom} n${liczba}`;
        assert.ok(w.kompletny, opis);
        assert.equal(new Set(w.pytania.map((p) => p.klucz)).size, liczba, opis);
        assert.equal(new Set(w.pytania.map((p) => p.tresc)).size, liczba, opis);
        const ile = dzialy.map((d) => w.pytania.filter((p) => p.dzial === d).length);
        assert.equal(ile.reduce((a, b) => a + b), liczba, opis);
        assert.ok(Math.max(...ile) - Math.min(...ile) <= 1, `${opis}: ${ile}`);
        for (const p of w.pytania) assert.equal(new Set(p.odpowiedzi).size, 4, opis);
      }
    }
  }
});

test('braki: pusty i niepełny zestaw nie zawieszają', () => {
  const sztuczny = (generatory) => ({ klasy: [{ klasa: 4, dzialy: [{ id: 'x', nazwa: 'X', zagadnienia: [{ id: 'z', nazwa: 'Z', generatory }] }] }] });
  const pusty = przygotujQuiz(sztuczny(['brak']), { dzialy: ['x'], liczba: 20, poziom: 1 });
  assert.equal(pusty.pytania.length, 0);
  assert.equal(pusty.kompletny, false);
  // Jeden generator: zestaw może być niepełny, a braki muszą się zgadzać.
  const maly = przygotujQuiz(sztuczny(['kl4.figury.proste']), { dzialy: ['x'], liczba: 30, poziom: 1 }, utworzLosowanie(1));
  assert.equal(maly.kompletny, maly.pytania.length === 30);
  assert.equal(maly.braki.brakujace, 30 - maly.pytania.length);
});

test('nieprawidłowa konfiguracja jest odrzucana', () => {
  assert.throws(() => przygotujQuiz(program, { dzialy: [], liczba: 20, poziom: 1 }), RangeError);
  assert.throws(() => przygotujQuiz(program, { dzialy: ['dane'], liczba: 21, poziom: 1 }), RangeError);
  assert.throws(() => przygotujQuiz(program, { dzialy: ['dane'], liczba: 20, poziom: 4 }), RangeError);
});

test('timer: 2 minuty na pytanie według zegara, jedno zakończenie', () => {
  const s = utworzSesje(20, 1000);
  assert.equal(s.pozostalo(1000), 2_400_000);
  assert.equal(s.czyMinal(2_400_999), false);
  assert.equal(s.czyMinal(2_401_000), true);
  assert.deepEqual(s.zakoncz(61_000), { czas: 60_000, poCzasie: false });
  assert.equal(s.zakoncz(62_000), null);
  assert.ok(s.czyZakonczona());
  // Uśpiony telefon: czas rozwiązania nie przekracza limitu.
  assert.deepEqual(utworzSesje(20, 0).zakoncz(9_999_999), { czas: 2_400_000, poCzasie: true });
  assert.throws(() => utworzSesje(0, 0), RangeError);
});

test('formaty czasu, procentu i ułamków', () => {
  assert.equal(formatCzasu(2_400_000, Math.ceil), '40:00');
  assert.equal(formatCzasu(999, Math.ceil), '0:01');
  assert.equal(formatCzasu(61_900), '1:01');
  assert.equal(formatProcentu(19, 20), '95%');
  assert.equal(formatProcentu(28, 30), '93,3%');
  assert.equal(formatProcentu(1999, 2000), '99,9%');
  assert.equal(naTex('Od: 1 3/4 < 10/4.'), 'Od: \\(1\\frac{3}{4}\\) < \\(\\frac{10}{4}\\).');
  assert.equal(naTex('1 000 zł, 5 : 6'), '1 000 zł, 5 : 6');
});

test('liczba i jednostka nie są rozdzielane przy zawijaniu', () => {
  const z = (t) => zlaczJednostki(t).replaceAll('\u00a0', '~');
  assert.equal(z('20 cm, 5 mm, 3 m i 2 km; 7 g, 4 kg.'), '20~cm, 5~mm, 3~m i 2~km; 7~g, 4~kg.');
  assert.equal(z('2,50 zł za 12 cm² i 8 m³'), '2,50~zł za 12~cm² i 8~m³');
  assert.equal(z('12 500 m to 12 km 500 m'), '12~500~m to 12~km 500~m');
  assert.equal(z('1 3/4 m'), '1 3/4~m');
  assert.equal(z('5 kulek, 3 zeszyty, 10 000 osób'), '5 kulek, 3 zeszyty, 10 000 osób');
  assert.equal(naTex(zlaczJednostki('1 3/4 m')), '\\(1\\frac{3}{4}\\)\u00a0m');
});
