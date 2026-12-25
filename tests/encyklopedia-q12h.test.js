// Q12h: Encyklopedia klasy VI – pokrycie programu, zgodność z katalogiem, izolacja klas IV–V, wyszukiwanie, grafiki, poprawność przykładów.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { zbuduj } from '../narzedzia/encyklopedia/narzedzie.js';
import { zbudujKatalog } from '../narzedzia/encyklopedia/katalog.js';
import { serializuj } from '../narzedzia/encyklopedia/generator.js';
import { sprawdzSvg } from '../narzedzia/encyklopedia/grafiki.js';
import { LIMITY_GRAFIK } from '../narzedzia/encyklopedia/schemat.js';
import { tokeny } from '../narzedzia/encyklopedia/tekst.js';
import * as L from '../public/js/encyklopedia/logika.js';
import { widokDoKlasy } from './pomocnik-widok-klas.js';
import { bezQ12kVI } from './pomocnik-q12k.js';

const odczyt = (s) => readFileSync(new URL(s, import.meta.url));
const json = (s) => JSON.parse(odczyt(s));
const program = json('../public/data/program.json');
const { katalog } = zbudujKatalog(program);
const pelny = zbuduj({ program });
// Q12i: klasa VII dodała hasła i elementy, więc test klasy VI sprawdza widok danych ograniczony do klas IV–VI.
const wynik = widokDoKlasy(pelny, 6);
const widokV = widokDoKlasy(pelny, 5);
const plan = json('../public/data/encyklopedia/plan.json');
const poId = new Map(wynik.hasla.map((h) => [h.id, h]));
const kat = (id) => katalog.hasla.find((h) => h.id === id);

const NOWE = [
  'liczby.zbiory-liczb', 'liczby.liczby-wymierne', 'procenty.procent-i-obliczanie', 'procenty.zmiana-procentowa',
  'algebra.wyrazenia-algebraiczne', 'rownania.proste-rownania', 'proporcje.proporcjonalnosc', 'proporcje.droga-predkosc-czas',
  'geometria.pola-figur-zlozonych', 'dane.zbieranie-i-diagramy', 'praktyczne.zadania-wieloetapowe',
];
const ROZSZERZONE_Z_TRESCIA = [
  'liczby.zapis-liczb', 'liczby.dzialania-na-naturalnych', 'liczby.kolejnosc-dzialan', 'ulamki.porownywanie-ulamkow', 'ulamki.ulamek-liczby',
  'potegi-pierwiastki.potegi', 'geometria.proste-odcinki', 'geometria.katy', 'geometria.okrag-kolo', 'bryly.siatki', 'dane.odczytywanie-danych',
];
const kl6 = program.klasy.find((k) => k.klasa === 6);
const zagadnieniaVI = kl6.dzialy.flatMap((d) => d.zagadnienia);

// ---------- pokrycie programu ----------

test('Q12h: walidator bez błędów, 54 hasła, wszystkie zagadnienia klasy VI mają gotowe hasło klasy VI', () => {
  assert.deepEqual(wynik.bledy, []);
  assert.equal(wynik.hasla.length, 54);
  assert.equal(zagadnieniaVI.length, 88);
  const ids = new Set(wynik.indeks.hasla.map((h) => h.id));
  for (const z of zagadnieniaVI) {
    const wpis = wynik.mapa.zagadnienia[z.id]?.klasy?.[6];
    assert.ok(wpis?.hasla.length, `${z.id}: brak hasła w mapie`);
    for (const id of wpis.hasla) {
      assert.ok(ids.has(id), `${z.id}: ${id} nie ma w indeksie`);
      assert.ok(poId.get(id).klasy.includes(6), `${z.id}: ${id} bez klasy VI`);
      assert.ok(poId.get(id).zagadnienia.includes(z.id), `${z.id}: ${id}`);
      assert.equal(kat(id).status, 'gotowe', id);
    }
  }
});

test('Q12h: każde wymaganie podstawy z zagadnień klasy VI jest w jakimś haśle klasy VI', () => {
  const wymagania = new Set(zagadnieniaVI.flatMap((z) => z.wymagania));
  const pokryte = new Set(wynik.hasla.filter((h) => h.klasy.includes(6)).flatMap((h) => h.wymaganiaPodstawy));
  assert.ok(wymagania.size > 20);
  for (const w of wymagania) assert.ok(pokryte.has(w), `brak wymagania ${w}`);
});

test('Q12h: plan klasy VI – wszystkie hasła klasy VI z planu są gotowe, a nowych haseł jest 11', () => {
  const planVI = Object.entries(plan.hasla).filter(([, h]) => h.klasy.includes(6)).map(([id]) => id);
  const gotowe = wynik.hasla.filter((h) => h.klasy.includes(6)).map((h) => h.id);
  assert.deepEqual(gotowe.sort(), planVI.sort());
  assert.equal(planVI.length, 53);
  assert.deepEqual(wynik.hasla.filter((h) => h.klasy.length === 1 && h.klasy[0] === 6).map((h) => h.id).sort(), [...NOWE].sort());
  assert.equal(katalog.hasla.filter((h) => h.status === 'gotowe').length, 72); // Q12j: 64 hasła IV–VII + 8 nowych haseł klasy VIII
});

test('Q12h: statusy w katalogu – „gotowe” dokładnie dla haseł z treścią, pozostałe „do-napisania”', () => {
  const z = new Set(wynik.wszystkie.map((h) => h.id));
  for (const h of katalog.hasla) assert.equal(h.status, z.has(h.id) ? 'gotowe' : 'do-napisania', h.id);
});

test('Q12h: pliki publiczne (indeks, mapa, format) i plan są aktualne', () => {
  assert.equal(odczyt('../public/data/encyklopedia/indeks.json').toString('utf8'), serializuj(wynik.indeks));
  assert.equal(odczyt('../public/data/encyklopedia/mapa.json').toString('utf8'), serializuj(wynik.mapa));
  assert.equal(wynik.indeks.liczbaHasel, 72); // Q12j: 64 hasła IV–VII + 8 nowych haseł klasy VIII
  assert.equal(Object.keys(plan.hasla).length, 72);
});

// ---------- nowe hasła ----------

test('Q12h: nowe hasła – zgodne z katalogiem, klasa VI, wszystkie elementy z filtrem [6], pełna struktura', () => {
  for (const id of NOWE) {
    const h = poId.get(id), p = kat(id);
    assert.ok(h, id);
    assert.deepEqual(h.klasy, [6], id);
    assert.equal(h.tytul, p.tytul); assert.equal(h.temat, p.temat); assert.equal(h.typ, p.typ);
    assert.deepEqual(h.prerekwizyty, p.prerekwizyty, id);
    assert.deepEqual(h.powiazane ?? [], p.powiazane, id);
    assert.equal(!!h.kroki, p.sekcje.includes('metody'), `${id}: metody`);
    assert.equal(!!h.wzory, p.sekcje.includes('wzory'), `${id}: wzory`);
    assert.ok(h.bloki.some((b) => b.rodzaj === 'definicja'), `${id}: definicja`);
    assert.ok(h.przyklady.length >= 3, `${id}: przykłady`);
    assert.ok((h.typoweBledy ?? []).length >= 3, `${id}: błędy`);
    for (const pr of h.przyklady) assert.ok(pr.kroki.length >= 1 && pr.odpowiedz, `${id}/${pr.id}`);
    for (const l of [h.bloki, h.wzory, h.kroki, h.przyklady, h.typoweBledy, h.grafiki]) for (const e of l ?? []) assert.deepEqual(e.klasy, [6], `${id}/${e.id}`);
    for (const z of h.zagadnienia) assert.ok(z.startsWith('kl6.'), `${id}: ${z}`);
    for (const w of h.wymaganiaPodstawy ?? []) assert.ok(p.wymaganiaPodstawy.includes(w), `${id}: ${w}`);
  }
});

// Q17: opis diagramów obrazkowych (dotąd tylko klasa V) obejmuje też VI–VIII – te elementy są wspólne, nie kopiowane.
const PIKTOGRAMY_Q17 = ['b3', 'b4', 'b5', 'k5', 'k6', 'p3', 'p4', 'e3', 'e4', 'e5', 'piktogram'];
const zQ17 = (h, e) => h.id === 'dane.odczytywanie-danych' && PIKTOGRAMY_Q17.includes(e.id);

test('Q12h: hasła rozszerzone o nową treść – klasa VI dodana, nowe elementy tylko z klasą [6], pełna treść', () => {
  for (const id of ROZSZERZONE_Z_TRESCIA) {
    const h = poId.get(id);
    assert.ok(h.klasy.includes(6) && h.klasy.length > 1, id);
    const nowe = [...h.bloki, ...(h.wzory ?? []), ...(h.kroki ?? []), ...h.przyklady, ...(h.typoweBledy ?? [])].filter((e) => e.klasy?.includes(6));
    assert.ok(nowe.length >= 8, `${id}: treść klasy VI`);
    for (const e of nowe.filter((x) => !zQ17(h, x))) assert.deepEqual(e.klasy, [6], `${id}/${e.id}: element klasy VI nie może należeć też do IV–V`);
    assert.ok(h.przyklady.filter((e) => e.klasy?.includes(6)).length >= 3, `${id}: ≥3 przykłady VI`);
    assert.ok((h.typoweBledy ?? []).filter((e) => e.klasy?.includes(6)).length >= 3, `${id}: ≥3 błędy VI`);
    assert.ok(h.bloki.filter((b) => b.klasy?.includes(6)).length >= 2, `${id}: wyjaśnienie VI`);
    assert.ok(h.zagadnienia.some((z) => z.startsWith('kl6.')), id);
  }
});

test('Q12h: hasła utrwalające – klasa VI i jedno zdanie streszczenia, bez nowych elementów', () => {
  const rozszerzone = wynik.hasla.filter((h) => h.klasy.includes(6) && h.klasy.length > 1 && !ROZSZERZONE_Z_TRESCIA.includes(h.id));
  assert.equal(rozszerzone.length, 31);
  for (const h of rozszerzone) {
    assert.ok(h.streszczenie?.[6]?.length > 40, `${h.id}: streszczenie VI`);
    assert.match(h.streszczenie[6], /klasie VI/);
    for (const l of [h.bloki, h.wzory, h.kroki, h.przyklady, h.typoweBledy, bezQ12kVI(h.grafiki)]) for (const e of l ?? []) assert.ok(!e.klasy?.includes(6), `${h.id}/${e.id}`); // Q12k-FIX W1: wspólne rysunki klas IV–VI pomijamy
  }
});

// ---------- izolacja klas IV–V ----------

test('Q12h: widok klas IV–V – bez zagadnień, wariantów i elementów klasy VI; ID i hasła IV–V zachowane', () => {
  assert.equal(widokV.hasla.length, 43);
  for (const h of widokV.hasla) {
    assert.ok(h.klasy.every((k) => k <= 5), h.id);
    assert.ok(h.zagadnienia.every((z) => !z.startsWith('kl6.')), h.id);
    assert.ok(!h.tytulyKlasowe?.[6] && !h.synonimyKlasowe?.[6] && !h.streszczenie?.[6], h.id);
    for (const l of [h.bloki, h.wzory, h.kroki, h.przyklady, h.typoweBledy, h.grafiki]) for (const e of l ?? []) assert.ok(!e.klasy || e.klasy.every((k) => k <= 5), `${h.id}/${e.id}`);
  }
  for (const k of [4, 5]) {
    const stare = katalog.hasla.filter((h) => h.klasy.includes(k) && !h.klasy.includes(6) === false || (h.klasy.includes(k) && h.status === 'gotowe'));
    for (const h of stare) assert.ok(poId.has(h.id), `${h.id} zachowane`);
  }
});

test('Q12h: elementy klasy VI i nowe hasła nie zawierają treści klas VII–VIII', () => {
  const ZAKAZANE = [/pierwiast/, /pitagoras/, /liczb[a-zęąó]* rzeczywist/, /układ współrzędnych/, /funkcj/, /nierówno/, /układ równań/, /wzory skróconego/, /pole koła/, /obwód koła/, /\\pi/, /twierdzenie talesa/, /logarytm/, /prawdopodobie/, /średni[a-z]* arytmetyczn/, /sinus|cosinus|tangens/];
  const zbierz = (h) => {
    const wszystkie = [...h.bloki, ...(h.wzory ?? []), ...(h.kroki ?? []), ...h.przyklady, ...(h.typoweBledy ?? [])];
    const ze = h.klasy.length === 1 ? wszystkie : wszystkie.filter((e) => e.klasy?.includes(6));
    return JSON.stringify([ze, h.klasy.includes(6) ? h.streszczenie?.[6] : null, h.tytulyKlasowe?.[6], h.synonimyKlasowe?.[6]]).toLowerCase();
  };
  for (const h of wynik.hasla.filter((x) => x.klasy.includes(6))) {
    const t = zbierz(h);
    for (const re of ZAKAZANE) assert.ok(!re.test(t), `${h.id}: ${re}`);
  }
});

test('Q12h: wyszukiwanie – frazy, synonimy i zagadnienia klasy VI nie wyciekają do IV–V, a działają w VI', () => {
  const zIndeksu = new Map(wynik.indeks.hasla.map((h) => [h.id, h]));
  const frazyWspolne = (h) => new Set([
    ...tokeny(h.tytul), ...(h.synonimy ?? []).flatMap(tokeny),
    ...Object.entries(h.tytulyKlasowe ?? {}).filter(([k]) => k !== '6').flatMap(([, t]) => tokeny(t)),
    ...Object.entries(h.synonimyKlasowe ?? {}).filter(([k]) => k !== '6').flatMap(([, s]) => s.flatMap(tokeny)),
  ]);
  const nazwaZag = new Map(program.klasy.flatMap((k) => k.dzialy.flatMap((d) => d.zagadnienia.map((z) => [z.id, z.nazwa]))));
  let sprawdzone = 0;
  for (const h of wynik.hasla.filter((x) => x.klasy.includes(6) && x.klasy.length > 1)) {
    const w = zIndeksu.get(h.id);
    const szuk = (k) => w.szukajKlasowe?.[k] ?? w.szukaj;
    const wspolne = frazyWspolne(h);
    for (const z of h.zagadnienia.filter((x) => x.startsWith('kl4.') || x.startsWith('kl5.'))) tokeny(nazwaZag.get(z)).forEach((t) => wspolne.add(t));
    const tylko6 = new Set([
      ...tokeny(h.tytulyKlasowe?.[6] ?? ''), ...(h.synonimyKlasowe?.[6] ?? []).flatMap(tokeny),
      ...h.zagadnienia.filter((x) => x.startsWith('kl6.')).flatMap((z) => tokeny(nazwaZag.get(z))),
    ]);
    for (const t of [...tylko6].filter((x) => !wspolne.has(x))) {
      for (const k of h.klasy.filter((x) => x <= 5)) assert.ok(!szuk(k).includes(t), `${h.id}: „${t}” przecieka do klasy ${k}`);
      assert.ok(szuk(6).includes(t), `${h.id}: „${t}” nie działa w klasie 6`);
      sprawdzone++;
    }
  }
  assert.ok(sprawdzone > 50, `sprawdzone tokeny: ${sprawdzone}`);
});

test('Q12h: wyszukiwanie w interfejsie – frazy klasy VI znajdują hasła w VI, a nie w IV i V', () => {
  const model = L.zbudujModel(program, wynik.indeks, wynik.mapa, plan);
  const ids = (q, klasa) => new Set(L.wiersze(model, { ...L.pustyStan(), q, ...(klasa ? { klasa } : {}) }).flatMap((r) => r.hasla.map((h) => h.id)));
  const PRZYPADKI = [
    ['miliard', 'liczby.zapis-liczb'], ['wykres liniowy', 'dane.odczytywanie-danych'], ['kątomierz', 'geometria.katy'],
    ['cięciwa', 'geometria.okrag-kolo'], ['półprosta', 'geometria.proste-odcinki'], ['kwadrat ułamka', 'potegi-pierwiastki.potegi'],
    ['liczba na podstawie części', 'ulamki.ulamek-liczby'], ['rozdzielność', 'liczby.dzialania-na-naturalnych'],
  ];
  for (const [q, id] of PRZYPADKI) {
    assert.ok(ids(q, 6).has(id), `VI znajduje „${q}”`);
    assert.ok(!ids(q, 4).has(id), `IV nie znajduje „${q}”`);
    assert.ok(!ids(q, 5).has(id), `V nie znajduje „${q}”`);
    assert.ok(ids(q).has(id), `bez klasy znajduje „${q}”`);
  }
  // Hasła klasy VI (nowe) nie pojawiają się w wyszukiwaniu klas IV–V.
  for (const k of [4, 5]) for (const id of NOWE) assert.ok(!ids('', k).has(id), `${id} w klasie ${k}`);
});

// ---------- grafiki ----------

test('Q12h: grafiki klasy VI – pliki istnieją, są poprawne, mają opis, podpis w pliku i mieszczą się w 320 px', () => {
  const grafiki = wynik.hasla.flatMap((h) => bezQ12kVI(h.grafiki).filter((g) => g.klasy?.includes(6) && !zQ17(h, g)).map((g) => ({ h, g }))); // Q12k-FIX W1: rysunki wspólne dla klas IV–VI liczy tests/encyklopedia-q12k.test.js
  assert.equal(grafiki.length, 20, 'liczba grafik klasy VI');
  const pliki = new Set();
  for (const { h, g } of grafiki) {
    assert.deepEqual(g.klasy, [6], `${h.id}/${g.id}`);
    const sciezka = `../public/data/encyklopedia/grafiki/${g.plik}`;
    assert.ok(existsSync(new URL(sciezka, import.meta.url)), g.plik);
    const bajty = odczyt(sciezka);
    assert.deepEqual(sprawdzSvg(bajty), [], g.plik);
    assert.ok(g.opis.length >= 40, `${g.plik}: opis alternatywny`);
    const svg = bajty.toString('utf8');
    assert.match(svg, /<title>[^<]+<\/title>/);
    assert.ok(svg.includes(`<desc>${g.opis}</desc>`), `${g.plik}: <desc> równy opisowi`);
    const vb = svg.match(/viewBox="0 0 (\d+) (\d+)"/);
    assert.ok(vb && Number(vb[1]) <= 320 && Number(vb[2]) <= 240, `${g.plik}: viewBox`);
    assert.match(svg, /width="320"/, `${g.plik}: szerokość 320 px`);
    assert.ok(!/font-size="([0-9.]+)"/.test(svg) || [...svg.matchAll(/font-size="([0-9.]+)"/g)].every((m) => Number(m[1]) >= 10), `${g.plik}: tekst czytelny (≥ 10)`);
    const napisy = [...svg.matchAll(/<text[^>]*>(.*?)<\/text>/g)].map((m) => m[1]);
    assert.ok(napisy.length >= 1, `${g.plik}: brak napisów`);
    for (const n of napisy) assert.ok(n.length <= 60 && !/kol\.|size:|bold:|\bT\(|=>|\{|\}/.test(n), `${g.plik}: podejrzany napis „${n}”`);
    pliki.add(g.plik);
  }
  assert.equal(pliki.size, 20, 'każda grafika to osobny plik');
  for (const h of wynik.hasla) assert.ok((h.grafiki ?? []).length <= LIMITY_GRAFIK.najwiecejNaHaslo, h.id);
  // katalog nie wymaga grafiki, której brak (wymagane grafiki klasy VI istnieją)
  for (const id of NOWE.filter((i) => kat(i).grafika)) assert.ok(poId.get(id).grafiki?.length, `${id}: wymagana grafika`);
});

test('Q12h: każdy plik SVG w katalogu grafik jest używany przez hasło (brak osieroconych plików)', async () => {
  const { readdirSync } = await import('node:fs');
  const baza = new URL('../public/data/encyklopedia/grafiki/', import.meta.url);
  const uzyte = new Set(wynik.wszystkie.flatMap((h) => (h.grafiki ?? []).map((g) => g.plik)));
  for (const kat1 of readdirSync(baza, { withFileTypes: true }).filter((d) => d.isDirectory())) {
    for (const p of readdirSync(new URL(`${kat1.name}/`, baza)).filter((n) => n.endsWith('.svg'))) assert.ok(uzyte.has(`${kat1.name}/${p}`), `${kat1.name}/${p}`);
  }
});

// ---------- poprawność matematyczna ----------

test('Q12h: kluczowe wyniki w przykładach i grafikach są poprawne', () => {
  const tekst = (id) => JSON.stringify(poId.get(id));
  const ma = (id, ...fragmenty) => { const t = tekst(id); for (const f of fragmenty) assert.ok(t.includes(f), `${id}: ${f}`); };
  assert.equal(758 * 306, 231948); ma('liczby.dzialania-na-naturalnych', '231\\\\,948', '348');
  assert.equal(8352 / 24, 348);
  assert.equal(6500004 - 2718359, 3781645); ma('liczby.dzialania-na-naturalnych', '3\\\\,781\\\\,645');
  assert.equal(25 * 4 * 36, 3600); assert.equal(98 * 7, 686); assert.equal(12 * 53, 636); assert.equal(148 * 24, 3552);
  assert.equal(2 * (4 * 2 + 4 * 3 + 2 * 3), 52); ma('bryly.siatki', '52');
  assert.equal(2 * (7 + 5), 24);
  assert.equal(12 / 2 * 5, 30); ma('ulamki.ulamek-liczby', '30');
  assert.equal(40 + 40 / 4, 50); assert.equal(40 - 40 / 8 * 3, 25); assert.equal(120 - 120 / 4, 90);
  assert.ok(Math.abs(10 / 12 - 9 / 12 - 1 / 12) < 1e-12); assert.ok(Math.abs(21 / 24 - 20 / 24 - 1 / 24) < 1e-12);
  assert.equal(0.3 ** 2, 0.09); assert.ok(Math.abs(0.2 ** 3 - 0.008) < 1e-12);
  assert.equal(5 * 30, 150); assert.equal(3 * 30, 90); assert.equal(40 + 25, 65);
  assert.equal(12 + 8 + 6 + 4, 30); // diagram słupkowy: razem 30
  assert.equal(17 - 8, 9); assert.equal(20 - 10, 10);
  const svgSlup = odczyt('../public/data/encyklopedia/grafiki/dane/diagram-slupkowy.svg').toString('utf8');
  for (const w of ['12', '8', '6', '4']) assert.ok(svgSlup.includes(`>${w}</text>`), `diagram: ${w}`);
  const svgLin = odczyt('../public/data/encyklopedia/grafiki/dane/wykres-liniowy.svg').toString('utf8');
  for (const w of ['8', '12', '17', '20', '15', '10']) assert.ok(svgLin.includes(`>${w}</text>`), `wykres: ${w}`);
});

test('Q12h: teksty nie zawierają placeholderów ani niedokończonych sformułowań', () => {
  const t = JSON.stringify(wynik.hasla.filter((h) => h.klasy.includes(6)));
  for (const re of [/\bTODO\b|FIXME|lorem ipsum/i, /\?\?\?/, /undefined|NaN/, /\bnull\b/]) assert.ok(!re.test(t), String(re));
});
