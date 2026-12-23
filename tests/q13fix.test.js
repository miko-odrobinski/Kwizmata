import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const plik = (n) => readFileSync(new URL(`../public/${n}`, import.meta.url), 'utf8');

test('quiz.html: MathJax 3.2.2 z SRI i crossorigin, noscript', () => {
  const html = plik('quiz.html');
  const tag = html.match(/<script id="MathJax-script"[\s\S]*?<\/script>/)[0];
  assert.match(tag, /mathjax@3\.2\.2\/es5\/tex-mml-chtml\.js/);
  assert.match(tag, /integrity="sha384-Wuix6BuhrWbjDBs24bXrjf4ZQ5aFeFWBuKkFekO2t8xFU0iNaLQfp2K6\/1Nxveei"/);
  assert.match(tag, /crossorigin="anonymous"/);
  assert.match(html, /<noscript>[^<]*<p>[^<]*JavaScript[^<]*<\/p><\/noscript>/);
});

test('CSP: każda strona ma politykę, a hash skryptu inline quizu się zgadza', () => {
  for (const n of ['index.html', 'quiz.html', 'encyklopedia.html']) {
    const csp = plik(n).match(/Content-Security-Policy" content="([^"]+)"/)[1];
    assert.match(csp, /default-src 'self'/);
    assert.match(csp, /object-src 'none'/);
    assert.doesNotMatch(csp, /script-src[^;]*unsafe-/);
  }
  const html = plik('quiz.html');
  const inline = html.match(/<script>([^<]+)<\/script>/)[1];
  const hash = createHash('sha256').update(inline).digest('base64');
  assert.ok(html.includes(`'sha256-${hash}'`));
});

test('Kompendium: separator okruszków nie wisi na końcu wiersza', () => {
  const css = plik('css/encyklopedia.css');
  assert.match(css, /\.enc-okruszki li:not\(:first-child\)::before/);
  assert.doesNotMatch(css, /\.enc-okruszki li:not\(:last-child\)::after/);
});
