// Szybki wybór poziomu przed wczytaniem programu (wspólny quiz, wszystkie przedmioty).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const element = () => {
  const sluchacze = {};
  return {
    dataset: {}, style: {}, classList: { add() {}, toggle() {} }, hidden: false, disabled: true, textContent: '', dzieci: [], sluchacze,
    addEventListener(typ, fn) { (sluchacze[typ] ??= []).push(fn); },
    append(...d) { this.dzieci.push(...d); },
    replaceChildren(...d) { this.dzieci = d; },
  };
};

for (const [nazwa, katalog] of [['matematyka', 'data'], ['fizyka', 'fizyka/data'], ['chemia', 'chemia/data']]) {
  test(`${nazwa}: wybór poziomu przed wczytaniem programu nie psuje quizu`, async () => {
    const wezly = new Map();
    const wezel = (id) => wezly.get(id) ?? wezly.set(id, element()).get(id);
    const poziomy = [1, 2, 3].map(element);
    let wybrany = '1';
    globalThis.document = {
      body: { dataset: nazwa === 'matematyka' ? {} : { przedmiot: nazwa } },
      createElement: element,
      getElementById: wezel,
      addEventListener() {},
      querySelector(s) {
        if (s === '#liczby') return wezel('liczby');
        return { value: s.includes('poziom') ? wybrany : s.includes('klasa') ? '7' : '10' };
      },
      querySelectorAll: (s) => (s === 'input[name="poziom"]' ? poziomy : []),
    };
    globalThis.window = { addEventListener() {}, removeEventListener() {}, scrollTo() {} };
    globalThis.history = { state: null, pushState() {}, replaceState() {}, back() {} };
    globalThis.location = { replace() {} };
    let wydajProgram;
    const czeka = new Promise((r) => { wydajProgram = r; });
    globalThis.fetch = async (url) => {
      if (url !== 'data/program.json') return { ok: false };
      await czeka;
      return { ok: true, json: async () => JSON.parse(readFileSync(new URL(`../public/${katalog}/program.json`, import.meta.url), 'utf8')) };
    };

    await import(`../public/js/quiz.js?${nazwa}`);
    wybrany = '3';
    for (const p of poziomy) for (const fn of p.sluchacze.change) assert.doesNotThrow(fn);
    assert.equal(wezel('dzialy').dzieci.length, 0);

    wydajProgram();
    for (let i = 0; i < 200 && wezel('generuj').disabled; i++) await new Promise((r) => setTimeout(r, 5));
    assert.equal(wezel('generuj').disabled, false);
    assert.ok(wezel('dzialy').dzieci.length > 0);
    assert.equal(wezel('blad').textContent, '');
  });
}
