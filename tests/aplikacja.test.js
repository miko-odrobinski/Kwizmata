import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { utworzLosowanie } from '../public/js/rdzen/losowanie.js';
import {
  LICZBY_PYTAN, dzialyDoWyboru, przygotujQuiz, utworzSesje, formatCzasu, formatProcentu, naTex, zlaczJednostki, podzielTex,
} from '../public/js/aplikacja/logika.js';

const program = JSON.parse(readFileSync(new URL('../public/data/program.json', import.meta.url), 'utf8'));
const WSZYSTKIE = ['liczby', 'ulamki', 'miary', 'figury', 'dane'];
const PRZENIESIONE = ['Zapis dziesiętny', 'Porównywanie ułamków dziesiętnych', 'Wyrażenia dwumianowane', 'Prostopadłościan, graniastosłupy i ostrosłupy'];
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
  // Bardzo długa liczba zawija się między grupami tysięcy.
  assert.equal(z('1 000 000 000 000 000 000 000 000'), '1 000 000 000 000 000 000 000 000');
  assert.equal(z('5 kulek, 3 zeszyty, 10 000 osób'), '5 kulek, 3 zeszyty, 10~000 osób');
  // Grupy tysięcy zostają razem; lista liczb i spójnik "a" bez zmian.
  assert.equal(z('1 080 000 i 2 500,5; 120, 300'), '1~080~000 i 2~500,5; 120, 300');
  assert.equal(z('12 a, 3 ha i 5 a = 500 m²'), '12~a, 3~ha i 5~a~=~500~m²');
  assert.equal(z('Liczby 3 a 5 oraz między 2 a 7.'), 'Liczby 3 a 5 oraz między 2 a 7.');
  assert.equal(z('Jest −4 °C i 2 a to 200 m².'), 'Jest −4~°C i 2~a to 200~m².');
  assert.equal(naTex(zlaczJednostki('1 3/4 m')), '\\(1\\frac{3}{4}\\)\u00a0m');
});

test('krótkie działania i przypisania zostają razem, długie zawijają się przed znakiem', () => {
  const z = (t) => zlaczJednostki(t).replaceAll('\u00a0', '~');
  assert.equal(z('dla a = 24 i b = 17?'), 'dla a~=~24 i b~=~17?');
  assert.equal(z('PB = 10,7 cm, więc 105 : 7 = 15.'), 'PB~=~10,7~cm, więc 105~:~7~=~15.');
  assert.equal(z('Wynik – 5 zł: reszta.'), 'Wynik – 5~zł: reszta.');
  const dlugie = z('12 + 345 + 678 + 901 + 234 + 567 + 890 = 3627');
  assert.doesNotMatch(dlugie, /[=+]( |$)/);
  assert.ok(dlugie.split(' ').length > 1);
  assert.ok(dlugie.split(' ').every((f) => f.length <= 16), dlugie);
  // Spacja liczby mieszanej zostaje zwykła, więc MathJax nadal ją rozpoznaje.
  assert.equal(naTex(zlaczJednostki('2 1/2 + 3/4')), '\\(2\\frac{1}{2}\\)\u00a0+\u00a0\\(\\frac{3}{4}\\)');
});

// --- Wybór klasy IV/V/VI ---

const KLASA_V = program.klasy.find((k) => k.klasa === 5);
const DZIALY_V = KLASA_V.dzialy.map((d) => d.id);

test('quiz.html: można wybrać klasy IV (domyślnie), V, VI, VII i VIII', () => {
  const html = readFileSync(new URL('../public/quiz.html', import.meta.url), 'utf8');
  const pola = [...html.matchAll(/name="klasa" value="(\d)"([^>]*?)\s*\/>/g)].map((m) => [m[1], m[2].trim()]);
  assert.deepEqual(pola, [['4', 'checked'], ['5', ''], ['6', ''], ['7', ''], ['8', '']]);
});

test('klasa V: działy i zagadnienia z podstawy pp2017, bez planowanych', () => {
  for (const poziom of [1, 2, 3]) {
    const dzialy = dzialyDoWyboru(program, poziom, 5);
    assert.deepEqual(dzialy.map((d) => d.id), DZIALY_V);
    for (const d of dzialy) {
      const oczekiwane = KLASA_V.dzialy.find((x) => x.id === d.id).zagadnienia
        .filter((z) => z.status !== 'planowane' && (z.poziomy ?? [1, 2, 3]).includes(poziom))
        .map((z) => z.nazwa);
      assert.deepEqual(d.zagadnienia, oczekiwane, `${d.id} p${poziom}`);
    }
    assert.ok(!dzialy.flatMap((d) => d.zagadnienia).includes('Siatki brył'));
  }
  for (const klasa of [3, 9]) {
    assert.throws(() => dzialyDoWyboru(program, 1, klasa), RangeError);
    assert.throws(() => przygotujQuiz(program, { dzialy: ['dane'], liczba: 20, poziom: 1, klasa }), RangeError);
  }
});

test('klasa V: każdy dział, para działów i całość dają komplet bez powtórek', () => {
  const zestawy = [DZIALY_V, ...DZIALY_V.flatMap((a, i) => [[a], ...DZIALY_V.slice(i + 1).map((b) => [a, b])])];
  for (const dzialy of zestawy) {
    for (const poziom of [1, 2, 3]) {
      for (const liczba of LICZBY_PYTAN) {
        const opis = `${dzialy} p${poziom} n${liczba}`;
        const w = przygotujQuiz(program, { dzialy, liczba, poziom, klasa: 5 }, utworzLosowanie(opis));
        assert.ok(w.kompletny, `${opis}: ${w.pytania.length}`);
        assert.equal(new Set(w.pytania.map((p) => p.klucz)).size, liczba, opis);
        assert.equal(new Set(w.pytania.map((p) => p.tresc)).size, liczba, opis);
        for (const p of w.pytania) {
          assert.ok(dzialy.includes(p.dzial), opis);
          assert.equal(new Set(p.odpowiedzi).size, 4, opis);
          assert.ok(p.omowienie, opis);
        }
      }
    }
  }
});

test('klasa w konfiguracji: brak "klasa" to klasa IV z tym samym losowaniem', () => {
  const quiz = (dodatkowe) => przygotujQuiz(program, { dzialy: WSZYSTKIE, liczba: 30, poziom: 2, ...dodatkowe }, utworzLosowanie(11)).pytania;
  assert.deepEqual(quiz({}), quiz({ klasa: 4 }));
  // Wspólne identyfikatory działów nie mieszają klas.
  assert.ok(quiz({}).every((p) => program.klasy[0].dzialy.some((d) => d.zagadnienia.some((z) => z.id === p.zagadnienie))));
});

const KLASA_VI = program.klasy.find((k) => k.klasa === 6);
const DZIALY_VI = KLASA_VI.dzialy.map((d) => d.id);
const PLANOWANE_VI = ['Cięciwy i promienie na rysunku', 'Siatki brył'];

test('klasa VI: 86 aktywnych zagadnień pp2017, bez dwóch planowanych', () => {
  const widoczne = new Set();
  for (const poziom of [1, 2, 3]) {
    const dzialy = dzialyDoWyboru(program, poziom, 6);
    assert.deepEqual(dzialy.map((d) => d.id), DZIALY_VI);
    for (const d of dzialy) for (const n of d.zagadnienia) widoczne.add(`${d.id}:${n}`);
  }
  assert.equal(widoczne.size, 86);
  for (const nazwa of PLANOWANE_VI) assert.ok(![...widoczne].some((w) => w.endsWith(`:${nazwa}`)), nazwa);
});

test('klasa VI: każdy dział i całość dają komplet, deterministycznie i bez powtórek', () => {
  for (const dzialy of [DZIALY_VI, ...DZIALY_VI.map((d) => [d])]) {
    for (const poziom of [1, 2, 3]) {
      for (const liczba of LICZBY_PYTAN) {
        const opis = `${dzialy} p${poziom} n${liczba}`;
        const quiz = () => przygotujQuiz(program, { dzialy, liczba, poziom, klasa: 6 }, utworzLosowanie(opis));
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
      }
    }
  }
});

test('fragment z ułamkiem i krótkim działaniem nie jest łamany', () => {
  const dziel = (t) => podzielTex(naTex(zlaczJednostki(t))).filter((_, i) => i % 2);
  assert.deepEqual(dziel('Zatem 1/2 + 3/4 = 5/4. Dalej (2/3).'), [
    '\\(\\frac{1}{2}\\)\u00a0+\u00a0\\(\\frac{3}{4}\\)\u00a0=\u00a0\\(\\frac{5}{4}\\).',
    '(\\(\\frac{2}{3}\\)).',
  ]);
  // Długie wyrażenie ma nadal miejsca łamania.
  assert.ok(dziel('1/2 + 3/4 + 5/6 + 7/8 + 9/10 + 11/12').length > 1);
});

// --- Klasa VIII w interfejsie ---

const KLASA_VIII = program.klasy.find((k) => k.klasa === 8);
const UKRYTE_VIII = ['kl6.siatki', 'kl6.rysowanie-okregu', 'kl8.katy-w-okregu', 'kl8.zadania-otwarte'];

test('klasa VIII: 98 aktywnych zagadnień pp2017, cztery planowane ukryte', () => {
  const nazwy = new Map(KLASA_VIII.dzialy.flatMap((d) => d.zagadnienia).map((z) => [z.id, z.nazwa]));
  const widoczne = new Set();
  for (const poziom of [1, 2, 3]) {
    for (const d of dzialyDoWyboru(program, poziom, 8)) d.zagadnienia.forEach((n) => widoczne.add(n));
  }
  assert.equal(widoczne.size, 98);
  for (const id of UKRYTE_VIII) assert.ok(!widoczne.has(nazwy.get(id)), id);
});

test('klasa VIII: quizy 20/25/30 na poziomach 1–3, wszystkie działy i pojedyncze', () => {
  const wszystkie = KLASA_VIII.dzialy.map((d) => d.id);
  for (const dzialy of [wszystkie, ...wszystkie.map((d) => [d])]) {
    for (const poziom of [1, 2, 3]) {
      const dostepne = new Set(dzialyDoWyboru(program, poziom, 8).map((d) => d.id));
      if (!dzialy.every((d) => dostepne.has(d))) continue;
      for (const liczba of LICZBY_PYTAN) {
        const opis = `${dzialy} p${poziom} n${liczba}`;
        const w = przygotujQuiz(program, { dzialy, liczba, poziom, klasa: 8 }, utworzLosowanie(opis));
        assert.ok(w.pytania.length > 0, opis);
        for (const p of w.pytania) assert.ok(!UKRYTE_VIII.includes(p.zagadnienie), opis);
      }
    }
  }
  const a = przygotujQuiz(program, { dzialy: wszystkie, liczba: 30, poziom: 2, klasa: 8 }, utworzLosowanie(5)).pytania;
  const b = przygotujQuiz(program, { dzialy: wszystkie, liczba: 30, poziom: 2, klasa: 8 }, utworzLosowanie(5)).pytania;
  assert.deepEqual(a, b);
});
