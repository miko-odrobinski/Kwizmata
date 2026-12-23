// Q12f: integracja Encyklopedii – widok haseł według klas, tytuły klasowe, plan haseł (oznaczenia), powiązania z quizem
// i brak martwych odnośników. Dane rzeczywiste (public/data), widok na minimalnym DOM-ie.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { zbudujKatalog, planPubliczny } from '../narzedzia/encyklopedia/katalog.js';
import { serializuj } from '../narzedzia/encyklopedia/generator.js';
import { FORMAT_MATEMATYCZNY } from '../narzedzia/encyklopedia/schemat.js';
import * as L from '../public/js/encyklopedia/logika.js';
import { utworzWidok } from '../public/js/encyklopedia/widok.js';
import { utworzRenderer } from '../public/js/encyklopedia/matematyka.js';
import { wczytajPodstawy } from '../public/js/encyklopedia/dane.js';
import { linkiZagadnienia, adresHasla } from '../public/js/encyklopedia/powiazania.js';
import { dzialyDoWyboru } from '../public/js/aplikacja/logika.js';

const tekst = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
const json = (p) => JSON.parse(tekst(p));
const program = json('../public/data/program.json');
const indeks = json('../public/data/encyklopedia/indeks.json');
const mapa = json('../public/data/encyklopedia/mapa.json');
const plan = json('../public/data/encyklopedia/plan.json');
const model = L.zbudujModel(program, indeks, mapa, plan);
const { katalog } = zbudujKatalog(program);
const idyIndeksu = new Set(indeks.hasla.map((h) => h.id));
const wszystkieZag = new Set(program.klasy.flatMap((k) => k.dzialy.flatMap((d) => d.zagadnienia.map((z) => z.id))));

// ---------- minimalny DOM ----------
class Wezel {
  constructor(nazwa, doc) { this.nazwa = nazwa; this.ownerDocument = doc; this.dzieci = []; this.atr = {}; this.className = ''; }
  appendChild(d) { this.dzieci.push(d); return d; }
  append(...ds) { for (const d of ds) this.appendChild(d); }
  setAttribute(k, v) { this.atr[k] = String(v); }
  removeAttribute(k) { delete this.atr[k]; }
  addEventListener() {}
  focus() {}
  set textContent(t) { this.dzieci = t === '' ? [] : [{ textContent: String(t) }]; }
  get textContent() { return this.dzieci.map((d) => d.textContent).join(''); }
  wszystkie(f, wynik = []) { for (const d of this.dzieci) { if (d.nazwa && f(d)) wynik.push(d); if (d.dzieci) d.wszystkie?.(f, wynik); } return wynik; }
}
const nowyWidok = (m = model) => {
  const doc = { createElement: (n) => new Wezel(n, doc), createTextNode: (t) => ({ textContent: t }), createDocumentFragment: () => new Wezel('#frag', doc) };
  const korzen = doc.createElement('div');
  const hasla = {};
  const lad = { haslo: async (id) => (hasla[id] ??= JSON.parse(tekst(`../public/data/encyklopedia/hasla/${id.split('.')[0]}.json`)).hasla.find((h) => h.id === id) ?? null) };
  const w = utworzWidok({ doc, model: m, renderer: utworzRenderer(FORMAT_MATEMATYCZNY), ladowarka: lad, korzen, stanEl: doc.createElement('p') });
  return { korzen, pokaz: async (hash) => { const { stan, uwagi } = L.odczytajStan(hash, m); await w.pokaz(stan, uwagi); await new Promise((r) => setImmediate(r)); } };
};
const hrefy = (korzen) => korzen.wszystkie((n) => n.nazwa === 'a').map((a) => a.atr.href);
const idZHrefu = (h) => new URLSearchParams(h.replace(/^[^#]*#/, '')).get('haslo');

// ---------- plan haseł i mapowanie ----------

test('plan.json jest aktualny względem katalogu Q12d i zawiera 72 hasła (32 z grafiką, 2 z planowanymi wymaganiami klas VII–VIII)', () => {
  assert.equal(tekst('../public/data/encyklopedia/plan.json'), serializuj(planPubliczny(katalog)));
  const p = Object.values(plan.hasla);
  assert.equal(p.length, 72);
  assert.equal(p.filter((h) => h.grafika).length, 32);
  assert.equal(p.filter((h) => h.planowane.length).length, 2);
});

test('mapowanie: każde z 129 zagadnień należy do hasła z planu, relacje wiele-do-jednego zachowane', () => {
  assert.equal(wszystkieZag.size, 129);
  const pokryte = new Set(Object.values(plan.hasla).flatMap((h) => h.zagadnienia));
  assert.deepEqual([...wszystkieZag].filter((z) => !pokryte.has(z)), []);
  assert.deepEqual([...pokryte].filter((z) => !wszystkieZag.has(z)), []);
  assert.ok(Object.values(plan.hasla).some((h) => h.zagadnienia.length > 1), 'jedno hasło dla wielu zagadnień');
  // każde zagadnienie ma dokładnie jedno hasło w planie
  const licznik = new Map();
  for (const h of Object.values(plan.hasla)) for (const z of h.zagadnienia) licznik.set(z, (licznik.get(z) ?? 0) + 1);
  assert.ok([...licznik.values()].every((n) => n === 1));
});

test('brak martwych odnośników: mapa → indeks → plan, hasła indeksu istnieją w plikach', () => {
  for (const [z, w] of Object.entries(mapa.zagadnienia)) {
    assert.ok(wszystkieZag.has(z), z);
    for (const id of w.hasla) assert.ok(idyIndeksu.has(id), `${z} → ${id}`);
    for (const [k, wk] of Object.entries(w.klasy)) for (const id of wk.hasla) assert.ok(model.hasla.get(id).klasy.includes(Number(k)), `${z} kl.${k} → ${id}`);
  }
  for (const id of idyIndeksu) {
    assert.ok(plan.hasla[id], `${id} nie ma w planie`);
    assert.ok(JSON.parse(tekst(`../public/data/encyklopedia/hasla/${id.split('.')[0]}.json`)).hasla.some((h) => h.id === id), `${id} bez treści`);
  }
});

test('wczytajPodstawy: plan jest opcjonalny – jego brak nie blokuje Encyklopedii', async () => {
  const pliki = { 'program.json': program, 'encyklopedia/indeks.json': indeks, 'encyklopedia/mapa.json': mapa, 'encyklopedia/format-matematyczny.json': json('../public/data/encyklopedia/format-matematyczny.json'), 'encyklopedia/plan.json': plan };
  const fetchZ = (bez) => async (a) => {
    const k = a.replace(/^.*data\//, '');
    return k === bez ? { ok: false, status: 404, json: async () => ({}) } : { ok: true, status: 200, json: async () => pliki[k] };
  };
  assert.equal(Object.keys((await wczytajPodstawy(fetchZ(null))).plan.hasla).length, 72);
  assert.equal((await wczytajPodstawy(fetchZ('encyklopedia/plan.json'))).plan, null);
  const bezPlanu = L.zbudujModel(program, indeks, mapa, null);
  assert.equal(bezPlanu.plan.size, 0);
});

// ---------- widok haseł według klas ----------

test('haslaKlasy: tylko hasła przypisane do klasy, bez duplikatów, z tytułem klasowym', () => {
  const stan = (klasa) => ({ ...L.pustyStan(), klasa, widok: 'hasla' });
  for (const k of L.KLASY) {
    const lista = L.haslaKlasy(model, stan(k));
    assert.equal(new Set(lista.map((x) => x.haslo.id)).size, lista.length);
    for (const x of lista) { assert.ok(x.haslo.klasy.includes(k)); assert.equal(x.tytul, L.tytulHasla(x.haslo, k)); }
  }
  assert.equal(L.haslaKlasy(model, stan(4)).length, 28);
  assert.equal(L.haslaKlasy(model, stan(5)).length, 42, 'klasa V: hasła Q12g-G1–G6 (całe pokrycie klasy V)');
  assert.equal(L.haslaKlasy(model, stan(6)).length, 53, 'klasa VI: hasła Q12h (pełne pokrycie klasy VI)');
  assert.equal(L.haslaKlasy(model, stan(7)).length, 42, 'klasa VII: hasła Q12i (pełne pokrycie klasy VII)');
  assert.equal(L.haslaKlasy(model, stan(8)).length, 0, 'klasa VIII: treści jeszcze nie ma');
  const bryly = L.haslaKlasy(model, stan(4)).find((x) => x.haslo.id === 'bryly.rozpoznawanie-bryl');
  assert.equal(bryly.tytul, 'Prostopadłościan i graniastosłupy');
  assert.notEqual(bryly.tytul, bryly.haslo.tytul);
});

test('haslaWPrzygotowaniu: hasła z planu bez treści dla klasy (także gotowe tylko dla niższej klasy); razem z gotowymi pokrywają plan klasy', () => {
  for (const k of L.KLASY) {
    const gotowe = L.haslaKlasy(model, { ...L.pustyStan(), klasa: k }).map((x) => x.haslo.id);
    const wPrzyg = L.haslaWPrzygotowaniu(model, k).map((x) => x.id);
    const planKlasy = Object.entries(plan.hasla).filter(([, h]) => h.klasy.includes(k)).map(([id]) => id);
    assert.deepEqual([...gotowe, ...wPrzyg].sort(), planKlasy.sort(), `klasa ${k}`);
    assert.ok(wPrzyg.every((id) => !gotowe.includes(id)));
  }
});

test('stan: widok=hasla przechodzi tam i z powrotem, wymaga klasy i znika w widoku hasła/zagadnienia', () => {
  const { stan } = L.odczytajStan('#klasa=5&widok=hasla', model);
  assert.equal(stan.widok, 'hasla');
  assert.equal(L.doHasha(stan), '#klasa=5&widok=hasla');
  assert.equal(L.odczytajStan('#widok=hasla', model).stan.widok, null);
  assert.equal(L.odczytajStan('#klasa=5&widok=cos', model).stan.widok, null);
  assert.equal(L.doHasha(stan, { haslo: 'bryly.rozpoznawanie-bryl', klasa: 4 }).includes('widok'), false);
  assert.equal(L.doHasha(L.pustyStan()), '#');
});

test('widok klasy IV → Hasła: tytuły klasowe, linki tylko do istniejących haseł, oznaczenie grafiki', async () => {
  const v = nowyWidok();
  await v.pokaz('#klasa=4&widok=hasla');
  const t = v.korzen.textContent;
  assert.match(t, /Klasa IV – hasła/);
  assert.match(t, /Prostopadłościan i graniastosłupy/);
  assert.doesNotMatch(t, /Prostopadłościan i rozpoznawanie brył/);
  assert.match(t, /Grafika w przygotowaniu/);
  const idy = hrefy(v.korzen).map(idZHrefu).filter(Boolean);
  assert.equal(idy.length, 28);
  for (const id of idy) assert.ok(idyIndeksu.has(id));
  assert.ok(hrefy(v.korzen).some((h) => h.includes('widok=hasla')), 'przełącznik widoku');
});

test('widok klasy VIII → Hasła: brak martwych linków, lista „W przygotowaniu” z oznaczeniami, bez pustych elementów', async () => {
  const v = nowyWidok();
  await v.pokaz('#klasa=8&widok=hasla');
  const t = v.korzen.textContent;
  assert.match(t, /W przygotowaniu \(\d+\)/);
  assert.match(t, /Dla tej klasy nie ma jeszcze gotowych haseł/);
  assert.match(t, /Część planowana/);
  assert.match(t, /Grafika w przygotowaniu/);
  assert.equal(hrefy(v.korzen).map(idZHrefu).filter(Boolean).length, 0);
  const pozycje = v.korzen.wszystkie((n) => n.className === 'enc-pozycja');
  assert.equal(pozycje.length, L.haslaWPrzygotowaniu(model, 8).length);
  assert.ok(pozycje.every((p) => p.textContent.trim().length > 3));
});

test('widok działów i zagadnień: „Hasło w przygotowaniu” zamiast „Brak haseł”, tytuł z planu', async () => {
  const v = nowyWidok();
  // Klasy V–VII mają już hasła dla wszystkich zagadnień (Q12g-G6, Q12h, Q12i), więc „w przygotowaniu” sprawdzamy w klasie VIII.
  const dzialVI = L.znajdzKlase(model, 8).dzialy.find((d) => d.zagadnienia.some((x) => !x.hasla.length));
  await v.pokaz(`#klasa=8&dzial=${dzialVI.id}`);
  assert.match(v.korzen.textContent, /Hasło w przygotowaniu/);
  assert.doesNotMatch(v.korzen.textContent, /Brak haseł/);
  const z = L.znajdzKlase(model, 8).dzialy.flatMap((d) => d.zagadnienia).find((x) => !x.hasla.length && model.planPoZagadnieniu.has(x.id));
  await v.pokaz(`#klasa=8&zag=${z.id}`);
  const tytul = model.plan.get(model.planPoZagadnieniu.get(z.id)[0]).tytul;
  assert.ok(v.korzen.textContent.includes(`Hasło „${tytul}” jest w przygotowaniu`));
});

test('każde zagadnienie bez gotowego hasła ma hasło w planie (żadne nie wisi bez oznaczenia)', () => {
  for (const k of model.klasy) for (const d of k.dzialy) for (const z of d.zagadnienia) {
    if (!z.hasla.length) assert.ok(model.planPoZagadnieniu.has(z.id), z.id);
  }
});

test('strona hasła: grafika i planowane wymagania są opisane, hasło bez oznaczeń nie ma uwag', async () => {
  const v = nowyWidok();
  // Hasło klasy IV z wymaganą grafiką, której jeszcze nie ma (hasła G4–G5 mają już rysunki).
  await v.pokaz('#haslo=miary.czas&klasa=4');
  assert.ok(v.korzen.textContent.includes('Grafika do tego hasła jest w przygotowaniu'));
  // Q12h: klasa VI ma już treść, więc hasło geometria.katy nie jest oznaczone jako „planowane” dla klasy VI.
  await v.pokaz('#haslo=geometria.katy&klasa=6');
  assert.doesNotMatch(v.korzen.textContent, /dopiero planowana/);
  await v.pokaz('#haslo=geometria.proste-odcinki&klasa=4');
  assert.match(v.korzen.textContent, /\(klasa VIII\) jest dopiero planowana/);
  const czyste = [...idyIndeksu].find((id) => !plan.hasla[id].grafika && !plan.hasla[id].planowane.length);
  await v.pokaz(`#haslo=${czyste}&klasa=4`);
  assert.equal(v.korzen.wszystkie((n) => n.className === 'enc-uwaga').length, 0);
});

// ---------- quiz → hasło ----------

test('linkiZagadnienia: tylko z mapy, tylko gotowe hasła, globalne id w #haslo, tytuł klasowy', () => {
  const l = linkiZagadnienia(mapa, indeks, 4, 'kl4.prostopadloscian');
  assert.deepEqual(l.map((x) => x.id), ['bryly.rozpoznawanie-bryl']);
  assert.equal(l[0].tytul, 'Prostopadłościan i graniastosłupy');
  assert.equal(l[0].href, 'encyklopedia.html#haslo=bryly.rozpoznawanie-bryl&klasa=4&zag=kl4.prostopadloscian');
  assert.equal(adresHasla('a.b', 5), 'encyklopedia.html#haslo=a.b&klasa=5');
  assert.deepEqual(linkiZagadnienia(mapa, indeks, 5, 'kl4.prostopadloscian').map((x) => x.id), ['bryly.rozpoznawanie-bryl'], 'klasa V ma to hasło od G5');
  assert.deepEqual(linkiZagadnienia(mapa, indeks, 7, 'kl4.prostopadloscian'), [], 'klasa bez przypisania');
  assert.deepEqual(linkiZagadnienia(mapa, indeks, 4, 'nie.ma'), []);
  assert.deepEqual(linkiZagadnienia(null, null, 4, 'kl4.cennik'), []);
  // hasło z mapy, którego nie ma w indeksie (jeszcze bez treści), nie daje linku
  const bezTresci = { zagadnienia: { z: { klasy: { 4: { hasla: ['bryly.brak'] } } } } };
  assert.deepEqual(linkiZagadnienia(bezTresci, indeks, 4, 'z'), []);
});

test('quiz: dzialyDoWyboru podaje id zagadnień równoległe do nazw, a linki z quizu kl. IV trafiają w istniejące hasła', () => {
  let linki = 0;
  for (const k of L.KLASY) for (const poziom of [1, 2, 3]) for (const d of dzialyDoWyboru(program, poziom, k)) {
    assert.equal(d.zagadnieniaId.length, d.zagadnienia.length);
    for (const id of d.zagadnieniaId) {
      assert.ok(wszystkieZag.has(id), id);
      for (const l of linkiZagadnienia(mapa, indeks, k, id)) {
        linki++;
        assert.ok(idyIndeksu.has(idZHrefu(l.href)));
        assert.ok(model.hasla.get(l.id).zagadnienia.includes(id), 'hasło należy do zagadnienia');
      }
    }
  }
  assert.ok(linki > 0);
});

test('quiz.js i definicje.html: powiązania i linki są podpięte, quiz działa bez danych Encyklopedii', () => {
  const quiz = tekst('../public/js/quiz.js');
  assert.match(quiz, /from '\.\/encyklopedia\/powiazania\.js'/);
  assert.match(quiz, /catch \{ encyklopedia = null; \}/);
  assert.match(tekst('../public/definicje.html'), /href="encyklopedia\.html"/);
});
