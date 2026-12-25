import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const korzen = new URL('../', import.meta.url);
const plik = (n) => readFileSync(new URL(n, korzen), 'utf8');

test('marka: wszystkie strony i nagłówek mówią „Kwizmanta”, z podpisem autora', () => {
  assert.match(plik('index.html'), /<title>Kwizmanta – matematyka, fizyka, chemia<\/title>/);
  assert.match(plik('public/index.html'), /<title>Kwizmanta – matematyka, fizyka, chemia<\/title>/);
  assert.match(plik('public/index.html'), /<h1>Kwizmanta<\/h1>/);
  assert.match(plik('public/index.html'), /by Miko Odrobiński/);
  assert.match(plik('public/quiz.html'), /<title>Kwizmanta – quiz<\/title>/);
  assert.match(plik('public/encyklopedia.html'), /<title>Kompendium matematyczne – Kwizmanta<\/title>/);
  assert.match(plik('public/js/encyklopedia/encyklopedia.js'), /'Kompendium matematyczne – Kwizmanta'/);
  assert.match(plik('README.md'), /^# Kwizmanta/);
  assert.match(plik('README.md'), /github\.io\/Kwizmanta\//);
  assert.equal(JSON.parse(plik('package.json')).name, 'kwizmanta');
});

test('marka: w plikach projektu nie zostały poprzednie nazwy ani stare repozytorium', () => {
  const trafienia = [];
  const przejdz = (dir) => {
    for (const n of readdirSync(new URL(dir, korzen))) {
      if (['node_modules', '.git', 'tests'].includes(n)) continue;
      const sciezka = join(dir, n);
      if (statSync(new URL(sciezka, korzen)).isDirectory()) { przejdz(`${sciezka}/`); continue; }
      if (!/\.(html|js|css|json|md|svg|yml)$/.test(n)) continue;
      if (/kwizma(?!n)|quizwani|quiz-matematyka/i.test(plik(sciezka))) trafienia.push(sciezka);
    }
  };
  przejdz('./');
  assert.deepEqual(trafienia, []);
});

test('Kompendium: separator okruszków stoi przed elementem i jest ukrywany na początku wiersza', () => {
  const css = plik('public/css/encyklopedia.css');
  assert.match(css, /\.enc-okruszki li:not\(:first-child\)::before/);
  assert.match(css, /\.enc-okruszki li\.enc-pierwszy-w-wierszu::before\s*\{\s*visibility:\s*hidden/);
  assert.match(plik('public/js/encyklopedia/widok.js'), /enc-pierwszy-w-wierszu/);
});

test('Quiz: pasek czasu jest sticky, ma tło i nad dialogami nie leży', () => {
  const css = plik('public/css/style.css');
  const blok = css.match(/#pasek\s*\{[^}]*\}/)[0];
  assert.match(blok, /position:\s*sticky/);
  assert.match(blok, /top:\s*0/);
  assert.match(blok, /background-color:\s*var\(--tlo\)/);
  assert.match(blok, /z-index:\s*2\b/);
});
