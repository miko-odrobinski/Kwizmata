import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const adres = (n) => new URL(`../public/${n}`, import.meta.url);
const plik = (n) => readFileSync(adres(n), 'utf8');
const linki = (n) => [...plik(n).matchAll(/<a href="([^"]+)"/g)].map((m) => m[1]);
const STRONY = ['index.html', 'matematyka.html', 'fizyka.html', 'chemia.html'];

test('strona główna: trzy przedmioty, chemia oznaczona „W przygotowaniu”', () => {
  assert.deepEqual(linki('index.html'), ['matematyka.html', 'fizyka.html', 'chemia.html']);
  const menu = plik('index.html');
  assert.match(menu, /<strong>Fizyka<\/strong><small>Quiz i Kompendium<\/small>/);
  assert.match(menu, /<strong>Chemia<\/strong><small>W przygotowaniu<\/small>/);
  assert.equal(menu.match(/W przygotowaniu/g).length, 1);
});

test('matematyka: Quiz i Kompendium pod dotychczasowymi adresami oraz powrót do przedmiotów', () => {
  assert.deepEqual(linki('matematyka.html'), ['quiz.html', 'encyklopedia.html', 'index.html']);
});

test('chemia: informacja i powrót, bez quizu, formularzy i skryptów', () => {
  assert.deepEqual(linki('chemia.html'), ['index.html']);
  assert.match(plik('chemia.html'), /W przygotowaniu/);
  assert.doesNotMatch(plik('chemia.html'), /<(script|form|input|button)\b/);
});

test('fizyka: Quiz i Kompendium z powrotem do przedmiotów', () => {
  assert.deepEqual(linki('fizyka.html'), ['fizyka/quiz.html', 'fizyka/encyklopedia.html', 'index.html']);
  assert.match(plik('fizyka/quiz.html'), /<body data-przedmiot="fizyka" data-menu="\.\.\/fizyka\.html">/);
  assert.match(plik('fizyka/encyklopedia.html'), /<a class="do-menu enc-menu" href="\.\.\/fizyka\.html">Menu<\/a>/);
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
  assert.match(quiz, /dataset\.menu \?\? 'matematyka\.html'/);
  assert.match(quiz, /location\.replace\(MENU\)/);
  assert.doesNotMatch(plik('quiz.html'), /data-menu|data-przedmiot/);
  assert.doesNotMatch(quiz, /index\.html/);
  assert.match(plik('encyklopedia.html'), /<a class="do-menu enc-menu" href="matematyka\.html">Menu<\/a>/);
});
