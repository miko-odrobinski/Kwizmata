import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const adres = (n) => new URL(`../public/${n}`, import.meta.url);
const plik = (n) => readFileSync(adres(n), 'utf8');
const linki = (n) => [...plik(n).matchAll(/<a href="([^"]+)"/g)].map((m) => m[1]);
const STRONY = ['index.html', 'matematyka.html', 'fizyka.html', 'chemia.html'];

test('strona główna: trzy przedmioty, każdy z Quizem i Kompendium', () => {
  assert.deepEqual(linki('index.html'), ['matematyka.html', 'fizyka.html', 'chemia.html']);
  const menu = plik('index.html');
  assert.match(menu, /<strong>Fizyka<\/strong><small>Quiz i Kompendium<\/small>/);
  assert.match(menu, /<strong>Chemia<\/strong><small>Quiz i Kompendium<\/small>/);
  assert.doesNotMatch(menu, /W przygotowaniu/);
});

test('matematyka: Quiz i Kompendium pod dotychczasowymi adresami oraz powrót do przedmiotów', () => {
  assert.deepEqual(linki('matematyka.html'), ['quiz.html', 'encyklopedia.html', 'index.html']);
});

test('chemia: Quiz i Kompendium z powrotem do przedmiotów', () => {
  assert.deepEqual(linki('chemia.html'), ['chemia/quiz.html', 'chemia/encyklopedia.html', 'index.html']);
  assert.match(plik('chemia/quiz.html'), /<body data-przedmiot="chemia" data-menu="\.\.\/chemia\.html">/);
  assert.match(plik('chemia/encyklopedia.html'), /<a class="do-menu enc-menu" href="\.\.\/index\.html">Wróć do menu<\/a>/);
});

test('fizyka: Quiz i Kompendium z powrotem do przedmiotów', () => {
  assert.deepEqual(linki('fizyka.html'), ['fizyka/quiz.html', 'fizyka/encyklopedia.html', 'index.html']);
  assert.match(plik('fizyka/quiz.html'), /<body data-przedmiot="fizyka" data-menu="\.\.\/fizyka\.html">/);
  assert.match(plik('fizyka/encyklopedia.html'), /<a class="do-menu enc-menu" href="\.\.\/index\.html">Wróć do menu<\/a>/);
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

test('„Wróć do menu” prowadzi do wyboru przedmiotów, a powrót awaryjny do menu przedmiotu', () => {
  const quiz = plik('js/quiz.js');
  assert.match(quiz, /dataset\.menu \?\? 'matematyka\.html'/);
  assert.match(quiz, /function opuscQuiz\(cel = MENU\)/);
  assert.match(quiz, /location\.replace\(cel\)/);
  assert.match(quiz, /wyjscie\.popros\(MENU_GLOWNE\)/);
  assert.doesNotMatch(plik('quiz.html'), /data-menu|data-przedmiot/);
  assert.match(plik('encyklopedia.html'), /<a class="do-menu enc-menu" href="index\.html">Wróć do menu<\/a>/);
  for (const [n, menu] of [['encyklopedia.html', 'matematyka.html'], ['fizyka/encyklopedia.html', '../fizyka.html'], ['chemia/encyklopedia.html', '../chemia.html']]) {
    assert.ok(plik(n).includes(`data-menu="${menu}"`), n);
  }
});

test('strona główna: trzy przedmioty mają ten sam złoty styl ze wspólnych klas', () => {
  const klasy = [...plik('index.html').matchAll(/<a href="[^"]+" class="([^"]*)"/g)].map((m) => m[1]);
  assert.deepEqual(klasy, Array(3).fill('menu-button glowny'));
  const css = plik('css/style.css');
  assert.match(css, /\.menu-button\.glowny\s*\{[^}]*background-color:\s*var\(--zloto\)/);
  assert.match(css, /\.glowny:hover:not\(:disabled\)\s*\{[^}]*background-color:\s*var\(--jasne-zloto\)/);
});
