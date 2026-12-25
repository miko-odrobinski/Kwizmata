import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const korzen = new URL('../', import.meta.url);
const plik = (n) => readFileSync(new URL(n, korzen), 'utf8');

test('marka: wszystkie strony i nagłówek mówią „Kwizmata”, z podpisem autora', () => {
  assert.match(plik('index.html'), /<title>Kwizmata – matematyka, fizyka, chemia<\/title>/);
  assert.match(plik('public/index.html'), /<title>Kwizmata – matematyka, fizyka, chemia<\/title>/);
  assert.match(plik('public/index.html'), /<h1>Kwizmata<\/h1>/);
  assert.match(plik('public/index.html'), /by Miko Odrobiński/);
  assert.match(plik('public/quiz.html'), /<title>Kwizmata – quiz<\/title>/);
  assert.match(plik('public/encyklopedia.html'), /<title>Kompendium matematyczne – Kwizmata<\/title>/);
  assert.match(plik('public/js/encyklopedia/encyklopedia.js'), /'Kompendium matematyczne – Kwizmata'/);
  assert.match(plik('README.md'), /^# Kwizmata/);
  assert.equal(JSON.parse(plik('package.json')).name, 'kwizmata');
});

test('marka: w kodzie i dokumentacji nie został stary tytuł „Quizwanie” (poza adresem repozytorium)', () => {
  const trafienia = [];
  const przejdz = (dir) => {
    for (const n of readdirSync(new URL(dir, korzen))) {
      if (['node_modules', '.git', 'tests'].includes(n)) continue;
      const sciezka = join(dir, n);
      if (statSync(new URL(sciezka, korzen)).isDirectory()) { przejdz(`${sciezka}/`); continue; }
      if (!/\.(html|js|css|json|md|svg)$/.test(n)) continue;
      const linie = plik(sciezka).split('\n').filter((l) => /quizwani/i.test(l) && !l.includes('github.io/quizwanie/'));
      if (linie.length) trafienia.push(sciezka);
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
