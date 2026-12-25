import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const adres = (n) => new URL(`../public/${n}`, import.meta.url);
const plik = (n) => readFileSync(adres(n), 'utf8');
const linki = (n) => [...plik(n).matchAll(/<a href="([^"]+)"/g)].map((m) => m[1]);
const STRONY = ['index.html', 'matematyka.html', 'fizyka.html', 'chemia.html'];

test('strona główna: trzy przedmioty, fizyka i chemia oznaczone „W przygotowaniu”', () => {
  assert.deepEqual(linki('index.html'), ['matematyka.html', 'fizyka.html', 'chemia.html']);
  const menu = plik('index.html');
  for (const nazwa of ['Fizyka', 'Chemia']) assert.match(menu, new RegExp(`<strong>${nazwa}</strong><small>W przygotowaniu</small>`));
  assert.equal(menu.match(/W przygotowaniu/g).length, 2);
});

test('matematyka: Quiz i Kompendium pod dotychczasowymi adresami oraz powrót do przedmiotów', () => {
  assert.deepEqual(linki('matematyka.html'), ['quiz.html', 'encyklopedia.html', 'index.html']);
});

test('fizyka i chemia: informacja i powrót, bez quizu, formularzy i skryptów', () => {
  for (const n of ['fizyka.html', 'chemia.html']) {
    assert.deepEqual(linki(n), ['index.html'], n);
    assert.match(plik(n), /W przygotowaniu/);
    assert.doesNotMatch(plik(n), /<(script|form|input|button)\b/, n);
  }
});

test('strony menu: polski język, viewport, CSP i działające linki', () => {
  for (const n of STRONY) {
    const html = plik(n);
    assert.match(html, /<html lang="pl">/, n);
    assert.match(html, /name="viewport" content="width=device-width, initial-scale=1\.0"/, n);
    assert.match(html, /Content-Security-Policy" content="default-src 'self';[^"]*object-src 'none'/, n);
    for (const l of linki(n)) assert.ok(existsSync(adres(l)), `${n} → ${l}`);
  }
});

test('menu w Quizie i Kompendium prowadzi do menu matematyki', () => {
  const quiz = plik('js/quiz.js');
  assert.match(quiz, /location\.replace\('matematyka\.html'\)/);
  assert.match(quiz, /location\.href = 'matematyka\.html'/);
  assert.doesNotMatch(quiz, /index\.html/);
  assert.match(plik('encyklopedia.html'), /<a class="do-menu enc-menu" href="matematyka\.html">Menu<\/a>/);
});
