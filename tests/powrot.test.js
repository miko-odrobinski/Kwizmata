// Q20-NAV2: „← Wróć” w Quizie.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { utworzPowrot } from '../public/js/aplikacja/powrot.js';

function scena({ length = 1, state = null } = {}) {
  const ruchy = [];
  const historia = {
    length, state,
    replaceState(s) { this.state = s; },
    go(n) { ruchy.push(n); },
  };
  const powrot = utworzPowrot({ historia, miejsce: { replace: (a) => ruchy.push(a) }, menu: '../fizyka.html' });
  return { historia, powrot, ruchy };
}

test('bez historii „← Wróć” prowadzi do menu przedmiotu, także ze strażnikiem w trakcie quizu', () => {
  const s = scena();
  s.powrot.wroc();
  s.historia.length = 2;
  s.historia.state = { straz: true };
  s.powrot.wroc();
  assert.deepEqual(s.ruchy, ['../fizyka.html', '../fizyka.html']);
});

test('z historią „← Wróć” cofa o stronę, a ze strażnika przeskakuje także wpis quizu', () => {
  const s = scena({ length: 3 });
  s.powrot.wroc();
  s.historia.state = { straz: true };
  s.powrot.wroc();
  assert.deepEqual(s.ruchy, [-1, -2]);
});

test('zapamiętany wpis wygrywa z długością historii (przeładowanie, powrót z Kompendium)', () => {
  const s = scena({ length: 5, state: { poprzednia: false } });
  s.powrot.wroc();
  assert.deepEqual(s.ruchy, ['../fizyka.html']);
});

test('przeładowanie na strażniku: wartość przychodzi dopiero z wpisu quizu', () => {
  const s = scena({ length: 2, state: { straz: true } });
  assert.deepEqual(s.historia.state, { straz: true });
  s.historia.state = { poprzednia: false };
  s.powrot.zapamietaj();
  s.historia.state = { straz: true };
  s.powrot.wroc();
  assert.deepEqual(s.ruchy, ['../fizyka.html']);
});

test('trzy strony quizu: „← Wróć” i „Wróć do menu” obok siebie', () => {
  for (const n of ['quiz.html', 'fizyka/quiz.html', 'chemia/quiz.html']) {
    const html = readFileSync(new URL(`../public/${n}`, import.meta.url), 'utf8');
    assert.match(html, /<nav class="quiz-dol"[^>]*>\s*<button type="button" id="quiz-wstecz">← Wróć<\/button>\s*<button type="button" class="do-menu">Wróć do menu<\/button>\s*<\/nav>/, n);
  }
});
