import test from 'node:test';
import assert from 'node:assert/strict';
import { utworzLosowanie } from '../public/js/rdzen/losowanie.js';
import { Ulamek } from '../public/js/rdzen/ulamek.js';
import { utworzPytanie, dobierzPytania, podzielMiedzyDzialy } from '../public/js/rdzen/silnik.js';
import { generatorSumy, generatorStaly } from './pomocnicze.js';

const zbuduj = (wynik, seed = 1) =>
  utworzPytanie(generatorStaly(wynik), { los: utworzLosowanie(seed), poziom: 1, limitProb: 3 });

const trzyDzialy = () => [
  generatorSumy('a1', 'A', { zagadnienie: 'x' }),
  generatorSumy('a2', 'A', { zagadnienie: 'y' }),
  generatorSumy('a3', 'A', { zagadnienie: 'z' }),
  generatorSumy('b1', 'B'),
  generatorSumy('c1', 'C'),
];

const dobierz = (opcje) =>
  dobierzPytania({ generatory: trzyDzialy(), liczba: 20, poziom: 1, los: utworzLosowanie(opcje?.seed ?? 1), ...opcje });

test('4 odpowiedzi, jedna poprawna, losowa kolejność (500 seedów)', () => {
  const pozycje = new Set();
  for (let seed = 0; seed < 500; seed++) {
    const { ok, pytanie } = zbuduj({ poprawna: new Ulamek(1, 2), dystraktory: ['1/3', '2/3', '1/4', '3/4', '2/4'] }, seed);
    assert.ok(ok);
    assert.equal(pytanie.odpowiedzi.length, 4);
    assert.equal(new Set(pytanie.odpowiedzi.map((o) => String(Ulamek.parsuj(o)))).size, 4);
    assert.equal(pytanie.odpowiedzi.filter((o) => Ulamek.parsuj(o).rowny(new Ulamek(1, 2))).length, 1);
    assert.equal(pytanie.odpowiedzi[pytanie.indeksPoprawnej], '1/2');
    pozycje.add(pytanie.indeksPoprawnej);
  }
  assert.equal(pozycje.size, 4);
});

test('równoważne odpowiedzi nie przechodzą', () => {
  for (const dystraktory of [
    ['0,5', '2', '3'],
    ['50%', '2', '3'],
    ['2', '4/2', '3'],
    ['2', '2', '3'],
    [{ tekst: '50 cm', wartosc: new Ulamek(1, 2) }, '2', '3'],
    [0.25, '2', '3'],
    ['', '2', '3'],
  ]) {
    const wynik = zbuduj({ poprawna: '1/2', dystraktory });
    assert.equal(wynik.ok, false, JSON.stringify(dystraktory, (k, v) => (typeof v === 'bigint' ? `${v}` : v)));
    assert.match(wynik.powod, /3 różne dystraktory/);
  }
});

test('ten sam tekst przy różnych wartościach nie przechodzi', () => {
  const wynik = zbuduj({ poprawna: { tekst: 'A', wartosc: 1 }, dystraktory: [{ tekst: 'A', wartosc: 2 }, 'B', 'C'] });
  assert.equal(wynik.ok, false);
});

test('odpowiedzi tekstowe są dozwolone', () => {
  assert.ok(zbuduj({ poprawna: 'ostry', dystraktory: ['prosty', 'rozwarty', 'pełny'] }).ok);
});

test('błędny wynik lub wyjątek: limit prób i jawny powód', () => {
  let wywolania = 0;
  const zepsuty = { id: 'z', dzial: 'A', generuj: () => { wywolania++; throw new Error('bum'); } };
  const wynik = utworzPytanie(zepsuty, { los: utworzLosowanie(1), poziom: 1, limitProb: 7 });
  assert.deepEqual([wynik.ok, wynik.proby, wywolania], [false, 7, 7]);
  assert.match(wynik.powod, /limit prób.*bum/);
  assert.equal(zbuduj({ poprawna: 1, dystraktory: null }).ok, false);
});

test('poziomy 1-3 trafiają do generatora, inne są odrzucane', () => {
  for (const poziom of [1, 2, 3]) {
    const wynik = dobierz({ poziom });
    assert.ok(wynik.kompletny && wynik.pytania.every((p) => p.poziom === poziom));
  }
  for (const poziom of [0, 4, '1', undefined]) assert.throws(() => dobierz({ poziom }), RangeError);
});

test('generator bez obsługi poziomu jest pomijany i zgłaszany', () => {
  const generatory = [generatorSumy('a', 'A', { poziomy: [1] }), generatorSumy('b', 'B')];
  const wynik = dobierzPytania({ generatory, liczba: 4, poziom: 3, los: utworzLosowanie(1) });
  assert.equal(wynik.pytania.length, 4);
  assert.deepEqual(wynik.braki.dzialy, [{ dzial: 'A', zaplanowane: 2, uzyskane: 0 }]);
  assert.match(wynik.braki.generatory[0].powod, /brak poziomu 3/);
});

test('podział równy, reszta losowo', () => {
  const zReszta = new Set();
  for (let seed = 0; seed < 100; seed++) {
    const plan = podzielMiedzyDzialy(11, ['A', 'B', 'C'], utworzLosowanie(seed));
    assert.deepEqual([...plan.values()].sort(), [3, 4, 4]);
    zReszta.add([...plan].find(([, n]) => n === 3)[0]);
  }
  assert.equal(zReszta.size, 3);
  assert.deepEqual([...podzielMiedzyDzialy(2, ['A', 'B', 'C'], utworzLosowanie(1)).values()].sort(), [0, 1, 1]);
  assert.equal(podzielMiedzyDzialy(5, [], utworzLosowanie(1)).size, 0);
  assert.throws(() => podzielMiedzyDzialy(-1, ['A'], utworzLosowanie(1)), RangeError);
});

test('rozdział, rotacja i brak powtórek (200 seedów, liczby 0..25)', () => {
  for (let seed = 0; seed < 200; seed++) {
    const liczba = seed % 26;
    const wynik = dobierz({ seed, liczba });
    assert.ok(wynik.kompletny);
    assert.equal(wynik.pytania.length, liczba);
    assert.equal(new Set(wynik.pytania.map((p) => p.klucz)).size, liczba);
    const n = Object.values(wynik.uzyskane);
    assert.ok(Math.max(...n) - Math.min(...n) <= 1);
    const zagadnienia = ['x', 'y', 'z'].map((z) => wynik.pytania.filter((p) => p.zagadnienie === z).length);
    assert.ok(Math.max(...zagadnienia) - Math.min(...zagadnienia) <= 1);
  }
});

test('powtarzalność dla seeda', () => {
  assert.deepEqual(dobierz({ seed: 42 }), dobierz({ seed: 42 }));
  assert.notDeepEqual(dobierz({ seed: 42 }).pytania, dobierz({ seed: 43 }).pytania);
});

test('zadania równoważne (ten sam klucz lub treść) nie powtarzają się', () => {
  const odp = { poprawna: 1, dystraktory: [2, 3, 4] };
  const tenSamKlucz = ['g1', 'g2'].map((id) => ({ id, dzial: id, generuj: () => ({ klucz: 'k', tresc: id, omowienie: '', ...odp }) }));
  const taSamaTresc = ['g1', 'g2'].map((id) => ({ id, dzial: id, generuj: () => ({ klucz: id, tresc: 'T', omowienie: '', ...odp }) }));
  for (const generatory of [tenSamKlucz, taSamaTresc]) {
    const wynik = dobierzPytania({ generatory, liczba: 2, poziom: 1, los: utworzLosowanie(1), limitProb: 5 });
    assert.equal(wynik.pytania.length, 1);
    assert.equal(wynik.kompletny, false);
    assert.equal(wynik.braki.brakujace, 1);
  }
});

test('wyczerpanie puli: tyle unikalnych, ile się da', () => {
  for (let seed = 0; seed < 50; seed++) {
    // zakres 2 na poziomie 1: tylko 1+1, 1+2, 2+2
    const wynik = dobierzPytania({
      generatory: [generatorSumy('m', 'A', { zakres: 2 })],
      liczba: 10, poziom: 1, los: utworzLosowanie(seed), limitProb: 200,
    });
    assert.equal(wynik.pytania.length, 3);
    assert.equal(wynik.braki.brakujace, 7);
    assert.match(wynik.braki.generatory[0].powod, /powtórzone zadanie/);
  }
});

test('niedostępne generatory: uzupełnianie z innych działów i raport', () => {
  const generatory = [
    { ...generatorSumy('off', 'A'), dostepny: false },
    { id: 'err', dzial: 'B', generuj: () => null },
    generatorSumy('c', 'C'),
    generatorSumy('d', 'D'),
  ];
  const opcje = { generatory, liczba: 10, poziom: 1, limitProb: 3, dzialy: ['A', 'B', 'C', 'D', 'E'] };
  const wynik = dobierzPytania({ ...opcje, los: utworzLosowanie(5) });
  assert.ok(wynik.kompletny);
  assert.deepEqual(wynik.uzyskane, { A: 0, B: 0, C: 5, D: 5, E: 0 });
  assert.deepEqual(wynik.braki.dzialy.map((d) => d.dzial), ['A', 'B', 'E']);
  assert.deepEqual(wynik.braki.generatory.map((g) => g.generator).sort(), ['err', 'off']);

  const bez = dobierzPytania({ ...opcje, los: utworzLosowanie(5), uzupelniaj: false });
  assert.equal(bez.pytania.length, 4);
  assert.equal(bez.braki.brakujace, 6);
});

test('brak generatorów i błędna konfiguracja', () => {
  const pusty = dobierzPytania({ generatory: [], liczba: 3, poziom: 1, los: utworzLosowanie(1) });
  assert.deepEqual([pusty.pytania.length, pusty.kompletny, pusty.braki.brakujace], [0, false, 3]);
  const g = generatorSumy('a', 'A');
  assert.throws(() => dobierz({ generatory: [g, g] }), TypeError);
  assert.throws(() => dobierz({ generatory: [{ id: 'x' }] }), TypeError);
  assert.throws(() => dobierz({ limitProb: 0 }), RangeError);
});

test('uzupełnianie nigdy nie sięga do niewybranych działów', () => {
  let wywolaniaC = 0;
  const c = generatorSumy('c', 'C');
  const niewybrany = { ...c, generuj: (los, poziom) => { wywolaniaC++; return c.generuj(los, poziom); } };
  const pusty = { id: 'a', dzial: 'A', generuj: () => null };
  for (let seed = 0; seed < 100; seed++) {
    const opcje = { liczba: 10, poziom: 1, limitProb: 3, uzupelniaj: true };

    const wynik = dobierzPytania({
      ...opcje, generatory: [pusty, generatorSumy('b', 'B'), niewybrany], dzialy: ['A', 'B'], los: utworzLosowanie(seed),
    });
    assert.equal(wynik.pytania.length, 10);
    assert.ok(wynik.pytania.every((p) => p.dzial === 'B'));

    const bezPytan = dobierzPytania({
      ...opcje, generatory: [pusty, niewybrany], dzialy: ['A'], los: utworzLosowanie(seed),
    });
    assert.deepEqual([bezPytan.pytania.length, bezPytan.braki.brakujace], [0, 10]);
  }
  assert.equal(wywolaniaC, 0);
});
