import test from 'node:test';
import assert from 'node:assert/strict';
import { utworzLosowanie } from '../public/js/rdzen/losowanie.js';
import { ocenaZaWynik, ocenOdpowiedzi } from '../public/js/rdzen/ocena.js';

const ciag = (seed) => {
  const los = utworzLosowanie(seed);
  return Array.from({ length: 20 }, () => los.liczba());
};

test('ten sam seed daje ten sam ciąg, inny seed inny', () => {
  assert.deepEqual(ciag(123), ciag(123));
  assert.deepEqual(ciag('klasa-6b'), ciag('klasa-6b'));
  assert.notDeepEqual(ciag(1), ciag(2));
  assert.deepEqual(ciag(0), ciag(0));
});

test('bez seeda: seed jest ujawniony i pozwala odtworzyć ciąg', () => {
  const los = utworzLosowanie();
  const kopia = utworzLosowanie(los.seed);
  assert.equal(los.liczba(), kopia.liczba());
});

test('zakresy, wybór i tasowanie dla wielu seedów', () => {
  for (let seed = 0; seed < 500; seed++) {
    const los = utworzLosowanie(seed);
    const x = los.liczba();
    assert.ok(x >= 0 && x < 1);
    const c = los.calkowita(-3, 3);
    assert.ok(Number.isInteger(c) && c >= -3 && c <= 3);
    assert.equal(los.calkowita(7, 7), 7);
    const tab = [1, 2, 3, 4, 5];
    assert.deepEqual(los.tasuj(tab).sort(), tab);
  }
  const los = utworzLosowanie(1);
  assert.throws(() => los.calkowita(2, 1), RangeError);
  assert.throws(() => los.wybierz([]), RangeError);
  assert.deepEqual(los.tasuj([]), []);
});

test('progi ocen bez zaokrąglania', () => {
  for (const [p, m, ocena] of [
    [20, 20, 6], [19, 20, 5], [17, 20, 4], [14, 20, 3], [10, 20, 2], [9, 20, 1], [0, 20, 1],
    [199, 200, 5], [9999, 10000, 5],
    [9499, 10000, 4], [8499, 10000, 3], [6999, 10000, 2], [4999, 10000, 1],
    [1, 1, 6], [0, 1, 1],
  ]) {
    assert.equal(ocenaZaWynik(p, m), ocena, `${p}/${m}`);
  }
});

test('zgodność z dotychczasową funkcją quizu dla 1..200 pytań', () => {
  const stara = (s, t) => {
    const p = (s / t) * 100;
    return p === 100 ? 6 : p >= 95 ? 5 : p >= 85 ? 4 : p >= 70 ? 3 : p >= 50 ? 2 : 1;
  };
  for (let m = 1; m <= 200; m++) {
    for (let p = 0; p <= m; p++) assert.equal(ocenaZaWynik(p, m), stara(p, m), `${p}/${m}`);
  }
});

test('błędne wyniki są odrzucane', () => {
  for (const [p, m] of [[0, 0], [-1, 5], [6, 5], [1.5, 5], [1, NaN]]) {
    assert.throws(() => ocenaZaWynik(p, m), RangeError);
  }
});

test('ocena odpowiedzi, także pominiętych', () => {
  const pytania = [{ indeksPoprawnej: 0 }, { indeksPoprawnej: 2 }];
  const wynik = ocenOdpowiedzi(pytania, [0]);
  assert.equal(wynik.punkty, 1);
  assert.equal(wynik.ocena, 2);
  assert.deepEqual(wynik.poprawne, [true, false]);
});
