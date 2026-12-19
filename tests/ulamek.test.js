import test from 'node:test';
import assert from 'node:assert/strict';
import { Ulamek } from '../public/js/rdzen/ulamek.js';
import { utworzLosowanie } from '../public/js/rdzen/losowanie.js';

const u = (l, m) => new Ulamek(l, m);

test('skracanie i normalizacja znaku oraz zera', () => {
  assert.equal(String(u(6, 8)), '3/4');
  assert.equal(String(u(3, -6)), '-1/2');
  assert.equal(String(u(-4, -2)), '2');
  assert.equal(String(u(0, -7)), '0');
  assert.equal(u(0, -7).mianownik, 1n);
});

test('działania', () => {
  assert.equal(String(u(1, 2).dodaj(u(1, 3))), '5/6');
  assert.equal(String(u(1, 3).odejmij(u(1, 2))), '-1/6');
  assert.equal(String(u(-2, 3).pomnoz(u(3, 4))), '-1/2');
  assert.equal(String(u(1, 2).podziel(u(-1, 4))), '-2');
  assert.equal(String(u(0).podziel(5)), '0');
  assert.equal(String(u(-3, 5).odwrotnosc()), '-5/3');
});

test('porównywanie, także ujemnych i bardzo dużych', () => {
  assert.equal(u(1, 3).porownaj(u(1, 2)), -1);
  assert.equal(u(-1, 3).porownaj(u(-1, 2)), 1);
  assert.equal(u(2, 4).porownaj(u(1, 2)), 0);
  assert.ok(u(10n ** 30n + 1n, 10n ** 30n).porownaj(1) === 1);
});

test('dzielenie przez zero i błędne dane', () => {
  assert.throws(() => u(1, 0), RangeError);
  assert.throws(() => u(1, 2).podziel(0), RangeError);
  assert.throws(() => u(0).odwrotnosc(), RangeError);
  assert.throws(() => u(0.5), TypeError);
  assert.throws(() => u(Number.MAX_SAFE_INTEGER + 1), TypeError);
});

test('parsowanie zapisów liczbowych', () => {
  for (const [zapis, wynik] of [
    ['-3', '-3'], ['\u22123', '-3'], ['2/4', '1/2'], ['1 1/2', '3/2'], ['-1 1/2', '-3/2'],
    ['0,50', '1/2'], ['0.5', '1/2'], ['50%', '1/2'], ['1 000', '1000'], ['-0', '0'],
  ]) {
    assert.equal(String(Ulamek.parsuj(zapis)), wynik, zapis);
  }
  for (const zapis of ['1/0', 'abc', '', '2 cm', 'x=2']) assert.equal(Ulamek.parsuj(zapis), null, zapis);
});

test('własności działań dla wielu seedów', () => {
  for (let seed = 0; seed < 300; seed++) {
    const los = utworzLosowanie(seed);
    const los1 = () => u(los.calkowita(-50, 50), los.calkowita(1, 50) * los.wybierz([-1, 1]));
    const a = los1();
    const b = los1();
    assert.ok(a.dodaj(b).odejmij(b).rowny(a));
    assert.ok(a.porownaj(b) === -b.porownaj(a) || a.rowny(b));
    if (!b.rowny(0)) assert.ok(a.podziel(b).pomnoz(b).rowny(a));
    assert.ok(a.mianownik > 0n);
  }
});
