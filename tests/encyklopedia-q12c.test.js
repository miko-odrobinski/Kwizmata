// Q12c: interfejs Encyklopedii – format wzorów, model, wyszukiwanie, filtry, adresy, ładowanie na żądanie, widok i bezpieczeństwo.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { serializuj } from '../narzedzia/encyklopedia/generator.js';
import { zbuduj } from '../narzedzia/encyklopedia/narzedzie.js';
import { walidujHaslo } from '../narzedzia/encyklopedia/walidator.js';
import { zagadnieniaProgramu, kodyWymagan } from '../narzedzia/encyklopedia/program.js';
import { FORMAT_MATEMATYCZNY, TEMATY as TEMATY_SCHEMATU, KLASY as KLASY_SCHEMATU, TYPY as TYPY_SCHEMATU } from '../narzedzia/encyklopedia/schemat.js';
import { normalizuj as normalizujNarzedzia, tokeny as tokenyNarzedzia } from '../narzedzia/encyklopedia/tekst.js';
import * as L from '../public/js/encyklopedia/logika.js';
import { wczytajPodstawy, utworzLadowarkeHasel, tematHasla } from '../public/js/encyklopedia/dane.js';
import { utworzWidok, opisLiczby, nazwaKlasy } from '../public/js/encyklopedia/widok.js';
import { utworzRenderer } from '../public/js/encyklopedia/matematyka.js';

const sciezka = (p) => fileURLToPath(new URL(p, import.meta.url));
const tekst = (p) => readFileSync(sciezka(p), 'utf8');
const json = (p) => JSON.parse(tekst(p));
const program = json('../public/data/program.json');
const demo = zbuduj({ katalog: sciezka('./dane/encyklopedia-demo') });
assert.deepEqual(demo.bledy, [], 'hasło demonstracyjne musi być poprawne');
const modelDemo = L.zbudujModel(program, demo.indeks, demo.mapa);
// Pusty korpus: indeks i mapa zbudowane z programu bez żadnych haseł (publiczne dane mają już hasła klasy IV – Q12e).
const pusty = zbuduj({ katalog: sciezka('./dane/encyklopedia-brak') });
assert.deepEqual(pusty.bledy, []);
const modelPusty = L.zbudujModel(program, pusty.indeks, pusty.mapa);
const ID = 'liczby.demo-porownywanie';

// ---------- format matematyczny ----------

test('format-matematyczny.json jest aktualny i pochodzi z FORMAT_MATEMATYCZNY', () => {
  const plik = tekst('../public/data/encyklopedia/format-matematyczny.json');
  assert.equal(plik, serializuj(FORMAT_MATEMATYCZNY));
  assert.deepEqual(JSON.parse(plik), JSON.parse(JSON.stringify(FORMAT_MATEMATYCZNY)));
  // Zmiana źródła musi być wykrywana jako nieaktualność pliku.
  assert.notEqual(plik, serializuj({ ...FORMAT_MATEMATYCZNY, wersja: FORMAT_MATEMATYCZNY.wersja + 1 }));
  assert.notEqual(plik, serializuj({ ...FORMAT_MATEMATYCZNY, polecenia: { ...FORMAT_MATEMATYCZNY.polecenia, nowe: 0 } }));
});

test('npm run encyklopedia:sprawdz obejmuje format-matematyczny.json i wykrywa brak aktualności', () => {
  const wyjscie = execFileSync(process.execPath, [sciezka('../narzedzia/encyklopedia/narzedzie.js'), 'sprawdz'], { encoding: 'utf8' });
  assert.match(wyjscie, /^OK:/);
  assert.match(tekst('../narzedzia/encyklopedia/narzedzie.js'), /'format-matematyczny\.json': serializuj\(FORMAT_MATEMATYCZNY\)/);
});

test('renderer zbudowany z publicznego JSON-u działa jak z FORMAT_MATEMATYCZNY', () => {
  const publiczny = utworzRenderer(json('../public/data/encyklopedia/format-matematyczny.json'));
  const zrodlo = utworzRenderer(FORMAT_MATEMATYCZNY);
  for (const z of ['\\frac{1}{2} \\lt 0{,}75', '\\sqrt[3]{27}', 'x^2 + \\left( a \\right)', '\\text{cm}^2']) {
    assert.equal(publiczny.html.wzor(z), zrodlo.html.wzor(z));
  }
  assert.equal(publiczny.parsuj('\\nieznane').ok, false);
});

test('stałe widoku zgadzają się ze schematem i tekstem narzędzia', () => {
  assert.deepEqual(Object.keys(L.TEMATY), TEMATY_SCHEMATU);
  assert.deepEqual(Object.keys(L.TYPY), TYPY_SCHEMATU);
  assert.deepEqual(L.KLASY, KLASY_SCHEMATU);
  for (const t of ['Ułamki zwykłe', 'ŁÓDŹ żółć', 'Pole  koła', 'Ąę ćńóśźż', '0,5 i 1.25']) {
    assert.equal(L.normalizuj(t), normalizujNarzedzia(t));
    assert.deepEqual(L.tokeny(t), tokenyNarzedzia(t));
  }
});

// ---------- model ----------

test('model obejmuje klasy IV–VIII, statusy i powiązania z mapą', () => {
  assert.deepEqual(modelDemo.klasy.map((k) => k.klasa), [4, 5, 6, 7, 8]);
  const wszystkie = modelDemo.klasy.flatMap((k) => k.dzialy.flatMap((d) => d.zagadnienia));
  assert.equal(wszystkie.length, 354);
  const rodzaje = new Set(wszystkie.map((z) => z.rodzaj));
  assert.deepEqual([...rodzaje].sort(), ['obowiazkowe', 'rozszerzenie', 'utrwalajace']);
  assert.ok(wszystkie.some((z) => z.planowane), 'są zagadnienia planowane');
  assert.ok(wszystkie.some((z) => z.czescPlanowana), 'są zagadnienia z częścią planowaną');
  const z = L.znajdzZagadnienie(modelDemo, 4, 'kl4.porownywanie').zagadnienie;
  assert.deepEqual(z.hasla, [ID]);
  assert.deepEqual(L.znajdzZagadnienie(modelDemo, 7, 'kl4.porownywanie'), null);
  assert.deepEqual(L.podsumowanieKlas(modelPusty).map((p) => p.hasel), [0, 0, 0, 0, 0]);
  assert.deepEqual(L.podsumowanieKlas(modelDemo).map((p) => p.hasel), [1, 1, 1, 0, 0]);
});

// ---------- wyszukiwanie ----------

const trafienia = (model, q, reszta = {}) => L.wiersze(model, { ...L.pustyStan(), q, ...reszta });
const idHasel = (w) => [...new Set(w.flatMap((r) => r.hasla.map((h) => h.id)))];

test('wyszukiwarka: tytuły, synonimy i tagi, również bez polskich znaków', () => {
  for (const q of ['Porównywanie', 'porownywanie', 'POROWNYWANIE liczb', 'porownyw', 'liczb porow']) {
    assert.deepEqual(idHasel(trafienia(modelDemo, q)), [ID], q);
  }
  for (const q of ['większa', 'wieksza mniejsza', 'znaki nierównosci', 'nierownosci znaki']) {
    assert.deepEqual(idHasel(trafienia(modelDemo, q)), [ID], `synonim: ${q}`);
  }
  for (const q of ['metoda', 'liczby', 'Metoda liczby']) assert.deepEqual(idHasel(trafienia(modelDemo, q)), [ID], `tag: ${q}`);
  assert.deepEqual(trafienia(modelDemo, 'zzzzzz'), []);
  assert.deepEqual(trafienia(modelDemo, 'wieksza zzzz'), []);
  assert.equal(trafienia(modelDemo, '').length, 354);
});

test('wyszukiwarka znajduje też zagadnienia programu bez haseł (nazwa bez polskich znaków)', () => {
  const w = trafienia(modelPusty, 'zaokraglanie');
  assert.ok(w.length >= 2 && w.every((r) => r.hasla.length === 0));
  assert.ok(w.every((r) => /zaokr/.test(L.normalizuj(r.zagadnienie.nazwa))));
  assert.deepEqual(trafienia(modelPusty, 'x'.repeat(40)), []);
});

// ---------- filtry ----------

test('filtry: klasa, dział, rodzaj, temat i „tylko z hasłami”', () => {
  const baza = L.pustyStan();
  const klasa6 = L.wiersze(modelDemo, { ...baza, klasa: 6 });
  assert.ok(klasa6.length > 0 && klasa6.every((r) => r.klasa === 6));
  const dzial = L.wiersze(modelDemo, { ...baza, klasa: 6, dzial: klasa6[0].dzial.id });
  assert.ok(dzial.length > 0 && dzial.every((r) => r.dzial.id === klasa6[0].dzial.id));
  for (const rodzaj of ['obowiazkowe', 'utrwalajace', 'rozszerzenie']) {
    const w = L.wiersze(modelDemo, { ...baza, rodzaj });
    assert.ok(w.length > 0 && w.every((r) => r.zagadnienie.rodzaj === rodzaj), rodzaj);
  }
  const plan = L.wiersze(modelDemo, { ...baza, rodzaj: 'planowane' });
  assert.ok(plan.length > 0 && plan.every((r) => r.zagadnienie.planowane));
  // Hasło demo należy do klas 4–6, nie do 7 i 8.
  assert.deepEqual(L.wiersze(modelDemo, { ...baza, temat: 'liczby' }).map((r) => r.klasa).sort(), [4, 5, 6]);
  assert.deepEqual(L.wiersze(modelDemo, { ...baza, temat: 'liczby', klasa: 7 }), []);
  assert.deepEqual(L.wiersze(modelDemo, { ...baza, temat: 'ulamki' }), []);
  assert.equal(L.wiersze(modelDemo, { ...baza, tylko: true }).length, 3);
  assert.equal(L.wiersze(modelPusty, { ...baza, tylko: true }).length, 0);
  const lacznie = L.wiersze(modelDemo, { ...baza, klasa: 4, rodzaj: 'obowiazkowe', temat: 'liczby', q: 'porownywanie' });
  assert.deepEqual(lacznie.map((r) => r.zagadnienie.id), ['kl4.porownywanie']);
  assert.deepEqual(L.wiersze(modelDemo, { ...baza, klasa: 4, rodzaj: 'rozszerzenie', temat: 'liczby' }), []);
});

test('działy klasy: puste po filtrach są ukrywane', () => {
  const k4 = L.dzialyKlasy(modelDemo, { ...L.pustyStan(), klasa: 4 });
  assert.deepEqual(k4.map((d) => d.id), ['liczby', 'ulamki', 'miary', 'figury', 'dane']);
  const tylko = L.dzialyKlasy(modelDemo, { ...L.pustyStan(), klasa: 4, tylko: true });
  assert.deepEqual(tylko.map((d) => [d.id, d.zagadnien, d.hasel]), [['liczby', 1, 1]]);
  assert.deepEqual(L.dzialyKlasy(modelPusty, { ...L.pustyStan(), klasa: 4, tylko: true }), []);
  assert.deepEqual(L.dzialyKlasy(modelDemo, L.pustyStan()), []);
});

// ---------- adresy i nawigacja ----------

test('adres: odczyt, zapis i obieg stanu zachowują filtry', () => {
  const h = '#klasa=4&dzial=liczby&zag=kl4.porownywanie&rodzaj=obowiazkowe&temat=liczby&q=por%C3%B3wnywanie&tylko=1';
  const { stan, uwagi } = L.odczytajStan(h, modelDemo);
  assert.deepEqual(uwagi, []);
  assert.deepEqual(stan, { klasa: 4, dzial: 'liczby', zag: 'kl4.porownywanie', haslo: null, rodzaj: 'obowiazkowe', temat: 'liczby', q: 'porównywanie', tylko: true, widok: null });
  assert.equal(L.odczytajStan(L.doHasha(stan), modelDemo).stan.q, 'porównywanie');
  assert.deepEqual(L.odczytajStan(L.doHasha(stan), modelDemo).stan, stan);
  // Powrót z hasła: ten sam adres bez `haslo`, filtry zostają.
  const wHasle = L.odczytajStan(L.doHasha(stan, { haslo: ID }), modelDemo).stan;
  assert.equal(wHasle.haslo, ID);
  assert.deepEqual(L.odczytajStan(L.doHasha(wHasle, { haslo: null }), modelDemo).stan, stan);
  assert.equal(L.doHasha(L.pustyStan()), '#');
  assert.equal(L.doHasha({ ...L.pustyStan(), klasa: 5 }, { klasa: null, dzial: 'x' }), '#');
});

test('adres: niepoprawne lub niespójne wartości są odrzucane', () => {
  const s = (h) => L.odczytajStan(h, modelDemo);
  assert.equal(s('#klasa=9').stan.klasa, null);
  assert.ok(s('#klasa=abc').uwagi.includes('klasa'));
  assert.equal(s('#rodzaj=zly&temat=zly').stan.rodzaj, null);
  assert.equal(s('#rodzaj=zly&temat=zly').stan.temat, null);
  assert.equal(s('#dzial=liczby').stan.dzial, null, 'dział bez klasy');
  assert.equal(s('#klasa=4&dzial=nie-ma').stan.dzial, null);
  assert.equal(s('#klasa=7&zag=kl4.porownywanie').stan.zag, null, 'zagadnienie spoza klasy');
  assert.equal(s('#zag=kl5.siatki').stan.klasa, 5, 'klasa wyprowadzona z zagadnienia');
  assert.equal(s(`#q=${'a'.repeat(500)}`).stan.q.length, 80);
  assert.equal(s('').stan.klasa, null);
  assert.equal(s('#__proto__=1&constructor=2').stan.klasa, null);
  assert.equal(s('#rodzaj=constructor&temat=__proto__').stan.rodzaj, null);
});

test('link #haslo=<id> z kontekstem klasy', () => {
  const a = L.odczytajStan(`#haslo=${ID}&klasa=5`, modelDemo);
  assert.equal(a.stan.haslo, ID);
  assert.equal(a.stan.klasa, 5);
  assert.deepEqual(a.uwagi, []);
  const b = L.odczytajStan(`#haslo=${ID}`, modelDemo);
  assert.equal(b.stan.klasa, 4, 'bez klasy: pierwsza klasa hasła');
  const c = L.odczytajStan(`#haslo=${ID}&klasa=8`, modelDemo);
  assert.equal(c.stan.klasa, 4);
  assert.ok(c.uwagi.includes('klasa-poza-haslem'));
  const d = L.odczytajStan('#haslo=liczby.nie-ma&klasa=5', modelDemo);
  assert.ok(d.uwagi.includes('brak-hasla'));
  assert.equal(d.stan.haslo, 'liczby.nie-ma');
  assert.equal(L.odczytajStan(`#haslo=${ID}&klasa=6&zag=kl4.porownywanie`, modelDemo).stan.zag, 'kl4.porownywanie');
  assert.equal(L.odczytajStan(`#haslo=${ID}&klasa=6&zag=kl5.siatki`, modelDemo).stan.zag, null, 'zagadnienie nie z tego hasła');
});

test('treść hasła zależy od klasy (warianty)', () => {
  const h = demo.hasla[0];
  const t4 = L.trescDlaKlasy(h, 4);
  const t6 = L.trescDlaKlasy(h, 6);
  assert.equal(t4.bloki.length, 1);
  assert.equal(t6.bloki.length, 2);
  assert.equal(t4.kroki.length, 1);
  assert.equal(t6.kroki.length, 2);
  assert.match(t4.streszczenie, /cyfra po cyfrze/);
  assert.equal(t6.streszczenie, null);
  assert.deepEqual(L.trescDlaKlasy({ bloki: [] }, 4).wzory, []);
});

// ---------- ładowanie na żądanie ----------

const fabrykaFetch = (pliki, dziennik = []) => async (adres) => {
  dziennik.push(adres);
  if (!(adres in pliki)) return { ok: false, status: 404, json: async () => ({}) };
  return { ok: true, status: 200, json: async () => structuredClone(pliki[adres]) };
};

test('dane: podstawy ładują się bez haseł, pliki haseł dopiero na żądanie i z pamięcią podręczną', async () => {
  const hasla = JSON.parse(tekst('./dane/encyklopedia-demo/hasla/liczby.json'));
  const pliki = {
    'data/program.json': program, 'data/encyklopedia/indeks.json': demo.indeks, 'data/encyklopedia/mapa.json': demo.mapa,
    'data/encyklopedia/format-matematyczny.json': json('../public/data/encyklopedia/format-matematyczny.json'),
    'data/encyklopedia/hasla/liczby.json': hasla,
  };
  const dz = [];
  const f = fabrykaFetch(pliki, dz);
  const dane = await wczytajPodstawy(f);
  assert.equal(dane.indeks.liczbaHasel, 1);
  assert.ok(!dz.some((a) => a.includes('/hasla/')), 'podstawy nie ładują haseł');
  const lad = utworzLadowarkeHasel(f);
  assert.deepEqual(lad.zaladowane(), []);
  assert.equal((await lad.haslo(ID)).tytul, 'Porównywanie liczb (demo)');
  await lad.haslo(ID);
  assert.equal(dz.filter((a) => a.includes('/hasla/')).length, 1, 'jeden plik, raz');
  assert.equal(await lad.haslo('liczby.brak'), null);
  await assert.rejects(lad.haslo('ulamki.cos'), /404/);
  await assert.rejects(lad.haslo('../../x.y'), /nieprawidłowy temat/);
  assert.equal(tematHasla(ID), 'liczby');
});

test('dane: błąd sieci nie jest zapamiętywany (ponowienie działa), zły format jest odrzucany', async () => {
  let dziala = false;
  const f = async () => (dziala ? { ok: true, status: 200, json: async () => ({ temat: 'liczby', hasla: [{ id: ID }] }) } : { ok: false, status: 503, json: async () => ({}) });
  const lad = utworzLadowarkeHasel(f);
  await assert.rejects(lad.haslo(ID));
  dziala = true;
  assert.equal((await lad.haslo(ID)).id, ID);
  await assert.rejects(wczytajPodstawy(async () => ({ ok: true, status: 200, json: async () => ({}) })), /format/);
  await assert.rejects(wczytajPodstawy(async () => { throw new TypeError('offline'); }), /offline/);
});

// ---------- widok na minimalnym DOM-ie ----------

class Wezel {
  constructor(nazwa, doc) { this.nazwa = nazwa; this.ownerDocument = doc; this.dzieci = []; this.atr = {}; this.className = ''; this.sluchacze = {}; this.rodzic = null; }
  get firstChild() { return this.dzieci[0] ?? null; }
  removeChild(d) { this.dzieci = this.dzieci.filter((x) => x !== d); return d; }
  appendChild(d) {
    if (d.nazwa === '#frag') { for (const x of [...d.dzieci]) this.appendChild(x); d.dzieci = []; return d; }
    d.rodzic = this; this.dzieci.push(d); return d;
  }
  append(...ds) { for (const d of ds) this.appendChild(d); }
  setAttribute(k, v) { this.atr[k] = String(v); }
  removeAttribute(k) { delete this.atr[k]; }
  addEventListener(z, f) { (this.sluchacze[z] ??= []).push(f); }
  focus() { this.ownerDocument.fokus = this; }
  set textContent(t) { this.dzieci = t === '' ? [] : [new Tekst(String(t), this.ownerDocument)]; }
  get textContent() { return this.dzieci.map((d) => d.textContent).join(''); }
  querySelector(sel) {
    const id = sel.replace('#', '');
    const szukaj = (n) => { for (const d of n.dzieci) { if (d.atr?.id === id) return d; const r = d.dzieci && szukaj(d); if (r) return r; } return null; };
    return szukaj(this);
  }
  wszystkie(f, wynik = []) { for (const d of this.dzieci) { if (d.nazwa && f(d)) wynik.push(d); if (d.dzieci) d.wszystkie(f, wynik); } return wynik; }
}
class Tekst { constructor(t, doc) { this.textContent = t; this.ownerDocument = doc; } }
const nowyDoc = () => {
  const doc = { fokus: null };
  doc.createElement = (n) => new Wezel(n, doc);
  doc.createTextNode = (t) => new Tekst(t, doc);
  doc.createDocumentFragment = () => new Wezel('#frag', doc);
  return doc;
};

const widokDemo = (model = modelDemo, ladowarka) => {
  const doc = nowyDoc();
  const korzen = doc.createElement('div');
  const stanEl = doc.createElement('p');
  const hasla = JSON.parse(tekst('./dane/encyklopedia-demo/hasla/liczby.json'));
  const lad = ladowarka ?? { haslo: async (id) => hasla.hasla.find((h) => h.id === id) ?? null };
  const w = utworzWidok({ doc, model, renderer: utworzRenderer(FORMAT_MATEMATYCZNY), ladowarka: lad, korzen, stanEl });
  return { doc, korzen, stanEl, pokaz: (hash, o) => { const { stan, uwagi } = L.odczytajStan(hash, model); return w.pokaz(stan, uwagi, o); } };
};
const linki = (korzen) => korzen.wszystkie((n) => n.nazwa === 'a').map((a) => a.atr.href);
const czekaj = () => new Promise((r) => setImmediate(r));

test('widok: strona startowa pokazuje klasy IV–VIII i informację o braku haseł', async () => {
  const v = widokDemo(modelPusty);
  await v.pokaz('#');
  const t = v.korzen.textContent;
  for (const k of ['Klasa IV', 'Klasa V', 'Klasa VI', 'Klasa VII', 'Klasa VIII']) assert.match(t, new RegExp(k));
  assert.match(t, /Treść haseł jest w przygotowaniu/);
  assert.match(t, /0 haseł/);
  assert.equal(v.stanEl.textContent, 'Wybierz klasę');
  assert.ok(linki(v.korzen).includes('#klasa=6'));
});

test('widok: klasa → dział → zagadnienie → hasło, każdy krok jest linkiem i niesie filtry', async () => {
  const v = widokDemo();
  await v.pokaz('#klasa=4&rodzaj=obowiazkowe');
  assert.ok(linki(v.korzen).some((h) => h.startsWith('#klasa=4&dzial=liczby&zag=kl4.porownywanie&rodzaj=obowiazkowe')), 'wiersze zachowują filtr rodzaju');
  await v.pokaz('#klasa=4');
  assert.ok(linki(v.korzen).includes('#klasa=4&dzial=liczby'));
  await v.pokaz('#klasa=4&dzial=liczby&rodzaj=obowiazkowe');
  const wiersz = linki(v.korzen).find((h) => h.includes('zag=kl4.porownywanie') && !h.includes('haslo'));
  assert.equal(wiersz, '#klasa=4&dzial=liczby&zag=kl4.porownywanie&rodzaj=obowiazkowe');
  await v.pokaz(wiersz);
  assert.match(v.korzen.textContent, /Porównywanie liczb \(demo\)/);
  assert.ok(linki(v.korzen).includes(`#haslo=${ID}&klasa=4&dzial=liczby&zag=kl4.porownywanie&rodzaj=obowiazkowe`));
  assert.ok(linki(v.korzen).includes('#klasa=4&dzial=liczby&rodzaj=obowiazkowe'), 'okruszki wracają do działu z filtrem');
  await v.pokaz(`#haslo=${ID}&klasa=4&dzial=liczby&zag=kl4.porownywanie&rodzaj=obowiazkowe`);
  await czekaj();
  assert.ok(linki(v.korzen).includes('#klasa=4&dzial=liczby&zag=kl4.porownywanie&rodzaj=obowiazkowe'), 'powrót do listy zachowuje filtry');
});

test('widok: hasło renderuje wzory przez renderer, warianty klas i ukrywa puste sekcje', async () => {
  const v = widokDemo();
  await v.pokaz(`#haslo=${ID}&klasa=6`);
  await czekaj();
  const t = v.korzen.textContent;
  assert.match(t, /Uwaga/);
  assert.match(t, /Cena 5\$ to nie wzór/);
  assert.match(t, /Wyrównaj miejsca po przecinku/);
  for (const s of ['Wzory', 'Jak to zrobić', 'Przykłady', 'Typowe błędy']) assert.match(t, new RegExp(s));
  assert.doesNotMatch(t, /Warto znać wcześniej|Zobacz także/, 'puste sekcje są ukryte');
  assert.ok(v.korzen.wszystkie((n) => /\bm-ul\b/.test(n.className)).length >= 2, 'ułamki zostały złożone przez renderer');
  assert.doesNotMatch(t, /\\frac|\\lt/, 'brak surowego TeX-a');
  assert.ok(v.korzen.wszystkie((n) => n.atr['aria-current'] === 'true').length === 1);
  await v.pokaz(`#haslo=${ID}&klasa=4`);
  await czekaj();
  assert.doesNotMatch(v.korzen.textContent, /Wyrównaj miejsca|Cena 5/);
  assert.match(v.korzen.textContent, /Porównujemy liczby naturalne cyfra po cyfrze/);
});

test('widok: puste stany mają czytelny komunikat', async () => {
  const v = widokDemo(modelPusty);
  await v.pokaz('#klasa=4&dzial=liczby&zag=kl4.porownywanie');
  assert.match(v.korzen.textContent, /nie ma jeszcze haseł/);
  await v.pokaz('#klasa=5&zag=kl5.siatki');
  assert.match(v.korzen.textContent, /dopiero planowane/);
  await v.pokaz('#temat=liczby');
  assert.match(v.korzen.textContent, /Nic nie znaleziono dla: liczby/);
  assert.ok(linki(v.korzen).includes('#'), 'jest link „Wyczyść filtry”');
  await v.pokaz('#q=zzzzzz');
  assert.match(v.korzen.textContent, /Nic nie znaleziono dla: „zzzzzz”/);
  await v.pokaz('#klasa=4&tylko=1');
  assert.match(v.korzen.textContent, /Brak działów|Brak zagadnień|Nic nie znaleziono/);
  await v.pokaz(`#haslo=${ID}&klasa=4`);
  assert.match(v.korzen.textContent, /Nie znaleziono hasła/);
  await v.pokaz('#haslo=liczby.nie-ma');
  assert.match(v.korzen.textContent, /Takiego hasła nie ma/);
});

test('widok: błąd ładowania hasła pokazuje alert i przycisk ponowienia; spóźniona odpowiedź nie nadpisuje nowego widoku', async () => {
  let odrzuc;
  const v = widokDemo(modelDemo, { haslo: () => new Promise((_, r) => { odrzuc = r; }) });
  await v.pokaz(`#haslo=${ID}&klasa=4`);
  assert.match(v.korzen.textContent, /Ładowanie hasła/);
  odrzuc(new Error('offline'));
  await czekaj();
  assert.match(v.korzen.textContent, /Nie udało się wczytać hasła/);
  const przyciski = v.korzen.wszystkie((n) => n.nazwa === 'button');
  assert.equal(przyciski.length, 1);
  assert.equal(przyciski[0].atr.type, 'button');
  // spóźniona odpowiedź
  let rozwiaz;
  const v2 = widokDemo(modelDemo, { haslo: () => new Promise((r) => { rozwiaz = r; }) });
  await v2.pokaz(`#haslo=${ID}&klasa=4`);
  await v2.pokaz('#klasa=4');
  rozwiaz(demo.hasla[0]);
  await czekaj();
  assert.doesNotMatch(v2.korzen.textContent, /Porównujemy liczby/);
});

test('widok: złośliwa treść hasła trafia wyłącznie jako tekst', async () => {
  const zle = { ...demo.hasla[0], tytul: '<img src=x onerror=alert(1)>', bloki: [{ id: 'a', rodzaj: 'tekst', tekst: '<script>alert(1)</script> $\\frac{<b>}{2}$' }] };
  const v = widokDemo(modelDemo, { haslo: async () => zle });
  await v.pokaz(`#haslo=${ID}&klasa=4`);
  await czekaj();
  const tagi = new Set(v.korzen.wszystkie(() => true).map((n) => n.nazwa));
  for (const niedozwolone of ['script', 'img', 'b', 'iframe']) assert.ok(!tagi.has(niedozwolone), niedozwolone);
  assert.match(v.korzen.textContent, /<script>alert\(1\)<\/script>/);
});

test('widok: odmiana liczebników i nazwy klas', () => {
  assert.deepEqual([1, 2, 5, 12, 22, 25, 0].map(opisLiczby.hasel), ['1 hasło', '2 hasła', '5 haseł', '12 haseł', '22 hasła', '25 haseł', '0 haseł']);
  assert.equal(opisLiczby.zagadnien(3), '3 zagadnienia');
  assert.equal(nazwaKlasy(8), 'Klasa VIII');
});

// ---------- statyczne wymagania: bezpieczeństwo, dostępność, brak CDN ----------

test('kod interfejsu nie używa innerHTML ani wykonywania kodu', () => {
  const katalog = sciezka('../public/js/encyklopedia/');
  const pliki = readdirSync(katalog).filter((n) => n.endsWith('.js'));
  assert.deepEqual(pliki.sort(), ['dane.js', 'encyklopedia.js', 'grafiki.js', 'logika.js', 'matematyka.js', 'powiazania.js', 'widok.js']);
  for (const p of pliki) {
    const kod = readFileSync(katalog + p, 'utf8').replace(/^\s*\/\/.*$/gm, '').replace(/\s\/\/ .*$/gm, ''); // bez komentarzy
    assert.doesNotMatch(kod, /innerHTML|outerHTML|insertAdjacentHTML|document\.write|\beval\s*\(|new Function|srcdoc/, p);
    assert.doesNotMatch(kod, /https?:\/\//, `${p}: brak adresów zewnętrznych`);
  }
});

test('encyklopedia.html: bez CDN, z etykietami kontrolek, lang i viewport', () => {
  const html = tekst('../public/encyklopedia.html');
  assert.match(html, /<html lang="pl">/);
  assert.match(html, /name="viewport" content="width=device-width, initial-scale=1.0"/);
  assert.doesNotMatch(html, /(src|href)="https?:\/\//);
  assert.doesNotMatch(html, /cdn|mathjax/i);
  for (const id of ['enc-q', 'enc-klasa', 'enc-dzial', 'enc-rodzaj', 'enc-temat', 'enc-tylko']) {
    assert.match(html, new RegExp(`<label[^>]*for="${id}"`), `etykieta dla #${id}`);
    assert.match(html, new RegExp(`id="${id}"`));
  }
  assert.match(html, /role="search"/);
  assert.match(html, /<script type="module" src="js\/encyklopedia\/encyklopedia\.js">/);
  assert.match(html, /css\/encyklopedia-matematyka\.css/);
  assert.doesNotMatch(html, /onclick=|style="/, 'bez inline JS i stylów');
});

test('CSS: przyciski dotykowe ≥ 48 px, brak zewnętrznych importów i poziomego przewijania', () => {
  const css = tekst('../public/css/encyklopedia.css');
  assert.doesNotMatch(css, /@import|url\(\s*['"]?https?:/);
  const blok = css.match(/\.enc-menu,[\s\S]*?\{[\s\S]*?\}/)[0];
  for (const s of ['.enc-menu', '.enc-przycisk', '.enc-karta', '.enc-wiersz', '.enc-haslo-link', '.enc-okruszki a', '.enc-filtry > summary']) assert.ok(blok.includes(s), s);
  assert.match(blok, /min-height:\s*48px/);
  assert.match(css, /\.enc-formularz select[\s\S]*?min-height:\s*48px/);
  assert.match(css, /\.enc \{[^}]*overflow-x:\s*hidden/);
  assert.match(css, /\.enc-wzor \{[^}]*overflow-x:\s*auto/);
});

test('rdzeń quizu pozostaje bez zmian, a index.html nadal przekierowuje do public/index.html (Q12k-FIX W4; Q14: zmiana nazwy w tytule)', () => {
  const lista = execFileSync('git', ['status', '--porcelain', '--', 'public/js/rdzen'], { cwd: sciezka('../'), encoding: 'utf8' });
  assert.equal(lista.trim(), '');
  assert.match(tekst('../index.html'), /<meta http-equiv="refresh" content="0; url=public\/index\.html">/);
});

test('menu główne: przyciski „Quiz” i „Kompendium matematyczne” w tym samym stylu (Q12k-FIX W4)', () => {
  const menu = tekst('../public/matematyka.html');
  assert.doesNotMatch(menu, /definicje/i);
  assert.match(menu, /<a href="encyklopedia\.html" class="menu-button"><strong>Kompendium matematyczne<\/strong>/);
  assert.match(menu, /<a href="quiz\.html" class="menu-button glowny">/);
  assert.equal((menu.match(/class="menu-button[ "]/g) ?? []).length, 2);
});

// ---------- tytuły klasowe (Q12e) ----------

const rzeczywiste = zbuduj({ program });
const modelIV = L.zbudujModel(program, rzeczywiste.indeks, rzeczywiste.mapa);
const ladowarkaIV = { haslo: async (id) => rzeczywiste.hasla.find((h) => h.id === id) ?? null };
const POLE = 'geometria.pola-wielokatow';

test('tytuły klasowe: walidator przyjmuje wariant dla klasy hasła i odrzuca błędne', () => {
  const baza = rzeczywiste.hasla.find((h) => h.id === POLE);
  const ocen = (tk) => walidujHaslo({ ...baza, tytulyKlasowe: tk }, { zagadnienia: zagadnieniaProgramu(program), kody: kodyWymagan(program) });
  assert.deepEqual(ocen({ 4: 'Pola prostokąta' }), []);
  assert.ok(ocen({ 3: 'Pola' }).some((b) => /klasa spoza/.test(b.komunikat)));
  assert.ok(ocen({ 4: '' }).length);
  assert.ok(ocen({ 4: 'Pole $x$' }).length);
  assert.ok(ocen({ 4: baza.tytul }).some((b) => /równy tytułowi globalnemu/.test(b.komunikat)));
  assert.ok(ocen({}).length);
  assert.ok(ocen('x').length);
});

test('tytuły klasowe: 9 haseł IV ma wariant, tytuł globalny i ID bez zmian, indeks niesie warianty', () => {
  const z = rzeczywiste.hasla.filter((h) => h.tytulyKlasowe?.[4]);
  assert.equal(z.length, 9);
  const h = rzeczywiste.hasla.find((x) => x.id === POLE);
  assert.equal(h.tytul, 'Pola prostokąta, równoległoboku, trójkąta i trapezu');
  assert.equal(L.tytulHasla(modelIV.hasla.get(POLE), 4), 'Pola prostokąta i kwadratu');
  assert.equal(L.tytulHasla(modelIV.hasla.get('geometria.obwod'), 4), 'Obwód wielokąta');
  assert.equal(L.tytulHasla(modelIV.hasla.get(POLE), 5), h.tytul, 'klasa bez wariantu: tytuł globalny');
  const wpis = rzeczywiste.indeks.hasla.find((x) => x.id === POLE);
  assert.deepEqual(wpis.tytulyKlasowe, { 4: 'Pola prostokąta i kwadratu' });
  assert.ok(wpis.frazyKlasowe[4].includes('pola prostokata i kwadratu') && !wpis.frazyKlasowe[4].some((f) => f.includes('trapezu')));
  assert.ok(!('tytulyKlasowe' in rzeczywiste.indeks.hasla.find((x) => x.id === 'geometria.obwod')));
});

test('tytuły klasowe: wyszukiwanie w klasie używa tytułu klasowego', () => {
  const ids = (q) => idHasel(trafienia(modelIV, q, { klasa: 4 }));
  assert.ok(ids('kwadratu').includes(POLE));
  assert.ok(ids('pola prostokata i kwadratu').includes(POLE));
  assert.ok(!ids('trapezu').includes(POLE), 'tytuł globalny nie jest używany w klasie z wariantem');
  assert.ok(ids('kolejnosc dzialan').includes('liczby.kolejnosc-dzialan'));
  assert.ok(!ids('wyrazenia arytmetyczne').includes('liczby.kolejnosc-dzialan'));
});

test('tytuły klasowe: widok pokazuje tytuł klasowy w liście, nagłówku, okruszkach i opisie', async () => {
  const v = widokDemo(modelIV, ladowarkaIV);
  await v.pokaz(`#klasa=4&zag=kl4.pole-prostokata`);
  assert.match(v.korzen.textContent, /Pola prostokąta i kwadratu/);
  assert.doesNotMatch(v.korzen.textContent, /równoległoboku/);
  assert.ok(linki(v.korzen).some((a) => a.includes(`haslo=${POLE}`)));
  await v.pokaz(`#klasa=4&haslo=${POLE}`);
  await czekaj();
  assert.equal(v.korzen.querySelector('#enc-tytul').textContent, 'Pola prostokąta i kwadratu');
  assert.doesNotMatch(v.korzen.textContent, /równoległoboku/);
});
