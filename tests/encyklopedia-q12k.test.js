// Q12k-FIX: regresja poprawek po audycie Q12k (W1–W5, K1–K6): grafiki, potęgi w klasie IV, menu, README, powiązania, krótkie hasła.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { zbuduj } from '../narzedzia/encyklopedia/narzedzie.js';
import { sprawdzSvg } from '../narzedzia/encyklopedia/grafiki.js';
import { zbudujKatalog } from '../narzedzia/encyklopedia/katalog.js';
import { tokeny } from '../narzedzia/encyklopedia/tekst.js';
import * as L from '../public/js/encyklopedia/logika.js';

const odczyt = (s) => readFileSync(new URL(s, import.meta.url), 'utf8');
const json = (s) => JSON.parse(odczyt(s));
const program = json('../public/data/program.json');
const wynik = zbuduj({ program });
const plan = json('../public/data/encyklopedia/plan.json');
const poId = new Map(wynik.hasla.map((h) => [h.id, h]));
const widoczne = (e, k) => !e.klasy || e.klasy.includes(k);
const teksty = (o) => (typeof o === 'string' ? [o] : o && typeof o === 'object' ? Object.values(o).flatMap(teksty) : []);
const GRAFIKI = new URL('../public/data/encyklopedia/grafiki/', import.meta.url);

test('Q12k: walidator bez błędów, katalog i indeks aktualne', () => {
  assert.deepEqual(wynik.bledy, []);
  assert.deepEqual(zbudujKatalog(program).bledy, []);
});

// ---------- W1 ----------

const NOWE_SVG = [
  'bryly/prostopadloscian-elementy.svg', 'dane/tabela-bulki.svg', 'geometria/rodzaje-katow.svg', 'geometria/obwod-wielokatow.svg',
  'geometria/okrag-promien-srednica.svg', 'geometria/pole-prostokata-kratki.svg', 'geometria/rownolegle-prostopadle.svg',
  'geometria/wielokaty-nazwy-przekatne.svg', 'miary/zegar-kalendarz.svg', 'miary/skala-mapa.svg', 'ulamki/modele-czesci-calosci.svg',
];

test('W1: każde hasło z wymaganą grafiką ma grafikę w każdej swojej klasie (11 haseł, 29 widoków było bez grafiki)', () => {
  let braki = 0;
  for (const [id, p] of Object.entries(plan.hasla)) {
    if (!p.grafika) continue;
    const h = poId.get(id);
    for (const k of h.klasy) if (!(h.grafiki ?? []).some((g) => widoczne(g, k))) { braki++; console.error('brak grafiki', id, k); }
  }
  assert.equal(braki, 0);
});

test('W1: 11 nowych SVG – poprawne, z opisem alternatywnym i podpisem, używane przez hasła', () => {
  const uzywane = new Map(wynik.hasla.flatMap((h) => (h.grafiki ?? []).map((g) => [g.plik, g])));
  for (const plik of NOWE_SVG) {
    const tekst = readFileSync(new URL(plik, GRAFIKI), 'utf8');
    assert.deepEqual(sprawdzSvg(tekst), [], plik);
    assert.match(tekst, /role="img"/); assert.match(tekst, /<title>[^<]{5,}<\/title>/); assert.match(tekst, /<desc>[^<]{40,}<\/desc>/);
    const [, w] = tekst.match(/viewBox="0 0 (\d+) \d+"/);
    assert.equal(w, '320', `${plik}: szerokość 320 px (czytelność na telefonie)`);
    const g = uzywane.get(plik);
    assert.ok(g, `${plik} nie jest użyty`);
    assert.ok(g.opis.length >= 40 && g.podpis, plik);
    // najmniejsza czcionka w rysunku: 11 px
    for (const [, s] of tekst.matchAll(/font-size="(\d+(?:\.\d+)?)"/g)) assert.ok(Number(s) >= 11, `${plik}: czcionka ${s}`);
  }
});

test('W1: nowe rysunki są dopasowane do klas (klasa IV bez treści spoza programu)', () => {
  const g = (id, plik) => poId.get(id).grafiki.find((x) => x.plik === plik);
  assert.deepEqual(g('bryly.rozpoznawanie-bryl', 'bryly/prostopadloscian-elementy.svg').klasy, [4]);
  assert.deepEqual(g('bryly.rozpoznawanie-bryl', 'bryly/bryly-rozne.svg').klasy, [4]); // Q17: klasa IV ma ten sam rysunek z prostszym podpisem (klasy 5, 6, 8 – osobny wpis)
  assert.deepEqual(g('geometria.katy', 'geometria/rodzaje-katow.svg').klasy, [4, 5]);
  assert.deepEqual(g('geometria.okrag-kolo', 'geometria/okrag-promien-srednica.svg').klasy, [4, 5]);
  assert.deepEqual(g('geometria.proste-odcinki', 'geometria/rownolegle-prostopadle.svg').klasy, [4, 5]);
  // rysunek elementów okręgu z cięciwą i łukiem nie trafia do klas IV–V
  assert.ok(!poId.get('geometria.okrag-kolo').grafiki.some((x) => /okrag-elementy/.test(x.plik) && (x.klasy ?? []).some((k) => k < 6)));
  // oznaczenie „Grafika w przygotowaniu” znika dla wszystkich klas
  for (const [id, p] of Object.entries(plan.hasla)) if (p.grafika) {
    const wpis = wynik.indeks.hasla.find((h) => h.id === id);
    for (const k of poId.get(id).klasy) assert.ok(wpis.grafikiKlasy.includes(k), `${id} kl.${k}`);
  }
});

test('W1: pliki SVG wskazane przez hasła istnieją; brak niepodpiętych nowych plików', () => {
  for (const h of wynik.hasla) for (const g of h.grafiki ?? []) assert.ok(existsSync(new URL(g.plik, GRAFIKI)), g.plik);
});

test('W1: matematyka na rysunkach jest poprawna (obwody, pole, suma, skala)', () => {
  const tekst = (p) => readFileSync(new URL(p, GRAFIKI), 'utf8');
  const obwod = tekst('geometria/obwod-wielokatow.svg');
  assert.ok(obwod.includes('2 · 12 + 2 · 7') && obwod.includes('= 38 cm') && 2 * 12 + 2 * 7 === 38);
  assert.ok(obwod.includes('4 · 9') && obwod.includes('= 36 cm') && 4 * 9 === 36);
  assert.ok(obwod.includes('5 + 6 + 7') && obwod.includes('= 18 cm') && 5 + 6 + 7 === 18);
  const pole = tekst('geometria/pole-prostokata-kratki.svg');
  assert.equal((pole.match(/<line /g) ?? []).length, 7 + 4, '8 kolumn i 5 rzędów kratek');
  assert.ok(pole.includes('P = 8 · 5 = 40 cm²'));
  assert.ok(tekst('dane/tabela-bulki.svg').includes('+ 22 + 30 = 115') && 18 + 25 + 20 + 22 + 30 === 115);
  const mapa = tekst('miary/skala-mapa.svg');
  assert.ok(mapa.includes('1 : 100 000') && mapa.includes('3 cm na mapie → 3 km w terenie') && (300000 / 100000) === 3 * 1);
  assert.ok(tekst('ulamki/modele-czesci-calosci.svg').includes('3/4') && tekst('ulamki/modele-czesci-calosci.svg').includes('2/5'));
  assert.ok(tekst('bryly/prostopadloscian-elementy.svg').includes('ściana – 6') && tekst('bryly/prostopadloscian-elementy.svg').includes('krawędź – 12') && tekst('bryly/prostopadloscian-elementy.svg').includes('wierzchołek – 8'));
});

// ---------- K1, K2 ----------

test('K1: etykiety w kwadrat-ulamka.svg mieszczą się w obrazie', () => {
  const s = readFileSync(new URL('potegi/kwadrat-ulamka.svg', GRAFIKI), 'utf8');
  for (const [, x, anchor, tekst] of s.matchAll(/<text x="([\d.]+)"[^>]*text-anchor="(\w+)"[^>]*>([^<]*)<\/text>/g)) {
    const szer = tekst.length * 6.4; // zapas: ok. 6,4 px na znak przy 12 px pogrubionym
    const od = anchor === 'end' ? Number(x) - szer : anchor === 'middle' ? Number(x) - szer / 2 : Number(x);
    const do_ = od + szer;
    assert.ok(od >= 0 && do_ <= 320, `${tekst}: ${od}–${do_}`);
  }
  assert.doesNotMatch(s, /<text x="8" /);
});

test('K2: podpisy w katomierz.svg nie nakładają się', () => {
  const s = readFileSync(new URL('geometria/katomierz.svg', GRAFIKI), 'utf8');
  const wys = Number(s.match(/height="(\d+)"/)[1]);
  const ys = [...s.matchAll(/<text x="[\d.]+" y="([\d.]+)"[^>]*>(wierzchołek|środek w wierzchołku[^<]*)<\/text>/g)].map((m) => [m[2], Number(m[1])]);
  assert.equal(ys.length, 2);
  const [a, b] = ys;
  assert.ok(Math.abs(a[1] - b[1]) >= 14, 'różnica linii bazowych ≥ 14 px');
  assert.ok(Math.max(a[1], b[1]) + 4 <= wys, 'podpisy mieszczą się w obrazie');
  assert.deepEqual(sprawdzSvg(s), []);
});

// ---------- W2 ----------

test('W2: potęgi w klasie IV – wyłącznie kwadraty i sześciany', () => {
  const h = poId.get('potegi-pierwiastki.potegi');
  const w4 = ['bloki', 'przyklady', 'typoweBledy', 'kroki', 'wzory'].flatMap((p) => (h[p] ?? []).filter((e) => widoczne(e, 4)));
  const t4 = teksty(w4).join('\n');
  // brak ogólnego zapisu a^n i potęg o wykładniku większym niż 3 (poza zapisem w nawiasie typu 10^2)
  assert.doesNotMatch(t4, /a\^n|\^\{?n\}?|\^\{?[4-9]\}?|\^\{?\d{2,}/);
  assert.doesNotMatch(t4, /\^1(?!\d)/, 'bez a^1');
  assert.doesNotMatch(t4, /2\^5|=32\b/);
  for (const [, wyk] of t4.matchAll(/\^\{?(\d+)\}?/g)) assert.ok(['2', '3'].includes(wyk), `wykładnik ${wyk}`);
  assert.ok(t4.includes('2^3') && t4.includes('5^2'));
  // nie ma kwadratów/sześcianów ułamków w klasie IV
  assert.doesNotMatch(t4, /\\frac/);
});

test('W2: potęgi w klasach V–VIII zachowane; 2^5 i ogólny zapis potęgi tylko w klasach VII–VIII', () => {
  const h = poId.get('potegi-pierwiastki.potegi');
  const tekstKlasy = (k) => teksty(['bloki', 'przyklady', 'typoweBledy'].flatMap((p) => (h[p] ?? []).filter((e) => widoczne(e, k)))).join('\n');
  for (const k of [4, 5, 6]) {
    assert.ok(!tekstKlasy(k).includes('2^5'), `2^5 w kl.${k}`);
    assert.doesNotMatch(tekstKlasy(k), /a\^n|\^1(?!\d)/, `ogólny zapis w kl.${k}`);
  }
  for (const k of [7, 8]) {
    assert.ok(tekstKlasy(k).includes('2^5'), `2^5 w kl.${k}`);
    assert.ok(tekstKlasy(k).includes('a\\cdot a\\cdot a\\cdot a=a^4') && tekstKlasy(k).includes('a^1=a'), `ogólny zapis potęgi w kl.${k}`);
  }
  // zachowane elementy klas VI–VIII (potęgi ułamków i liczb mieszanych, znak potęgi)
  for (const id of ['b5', 'b6', 'b7', 'b8', 'b9']) assert.deepEqual(h.bloki.find((b) => b.id === id).klasy, [6, 7, 8]);
  for (const id of ['b10', 'b11', 'b12', 'b13', 'b14', 'b15']) assert.deepEqual(h.bloki.find((b) => b.id === id).klasy, [7, 8]);
  assert.deepEqual(h.przyklady.map((p) => p.id), ['p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'p7', 'p8', 'p9', 'p10', 'p11', 'p12', 'p13', 'p14']);
  assert.equal(h.przyklady.find((p) => p.id === 'p13').tresc.includes('2^5'), true);
  // przykład p1 dla wszystkich klas: 2^3 oraz 5^2
  const p1 = h.przyklady.find((p) => p.id === 'p1');
  assert.equal(p1.klasy, undefined);
  assert.equal(p1.tresc, 'Oblicz $2^3$ oraz $5^2$.');
  assert.equal(2 ** 3, 8); assert.equal(5 ** 2, 25);
  assert.equal(p1.odpowiedz, '$2^3=8$ oraz $5^2=25$.');
  // każda klasa ma dokładnie jedną definicję „b1”, a b10 (ogólny zapis) tylko VII–VIII
  for (const k of [4, 5, 6, 7, 8]) assert.equal(h.bloki.filter((b) => b.id === 'b1' && widoczne(b, k)).length, 1, `kl.${k}`);
});

test('W2: izolacja wyszukiwania – klasa IV nie widzi słownictwa klas wyższych z tego hasła', () => {
  const wpis = wynik.indeks.hasla.find((h) => h.id === 'potegi-pierwiastki.potegi');
  assert.deepEqual(wpis.klasy, [4, 5, 6, 7, 8]);
  for (const zlyToken of ['ulamka', 'mieszanej', 'ujemnej', 'wykladniku']) assert.ok(!wpis.szukajKlasowe['4'].includes(zlyToken), zlyToken);
  assert.ok(wpis.szukajKlasowe['7'].includes('ujemnej'));
});

// ---------- W4, W5, W6 ----------

test('W4: menu główne ma przyciski „Quiz” i „Kompendium matematyczne”, a linki nie są martwe', () => {
  const menu = odczyt('../public/matematyka.html');
  const linki = [...menu.matchAll(/<a href="([^"]+)" class="menu-button/g)].map((m) => m[1]);
  assert.deepEqual(linki, ['quiz.html', 'encyklopedia.html']);
  for (const l of linki) assert.ok(existsSync(new URL(`../public/${l}`, import.meta.url)), l);
  assert.doesNotMatch(menu, /Definicje|definicje\.html/); assert.match(menu, /<strong>Kompendium matematyczne<\/strong>/);
});

test('W5: README opisuje klasy IV–VIII, lokalne renderowanie, ograniczenia i dostęp do Encyklopedii', () => {
  const r = odczyt('../README.md');
  for (const f of ['klas IV, V, VI, VII i VIII', 'przycisk „Kompendium matematyczne”', 'encyklopedia.html', 'renderowane lokalnie', 'bez CDN', 'Ograniczenia obecnej wersji']) assert.ok(r.includes(f), f);
  assert.match(r, /Kompendium matematyczne działa bez CDN/);
  assert.doesNotMatch(r, /Definicje/);
  assert.doesNotMatch(r, /Encyklopedia wykracza poza materiał klasy IV/);
});

test('W6: pole powierzchni prostopadłościanu – klasa IV bez zmian, realizacja od klasy V', () => {
  const wym = JSON.stringify(program).includes('M.IV-VI');
  assert.ok(wym);
  const kl4 = program.klasy.find((k) => k.klasa === 4);
  assert.doesNotMatch(JSON.stringify(kl4), /pole powierzchni prostopadło/i);
  assert.match(odczyt('../README.md'), /Pole powierzchni prostopadłościanu jest wymaganiem dla klas IV–VI łącznie i jest realizowane od klasy V/);
});

// ---------- K3 ----------

test('K3: powiązania geometria.proste-odcinki i dane.odczytywanie-danych – uzasadnione, symetryczne, bez przecieku klas', () => {
  const pr = poId.get('geometria.proste-odcinki').powiazane;
  const dd = poId.get('dane.odczytywanie-danych').powiazane;
  // proste i odcinki: wysokość jako odcinek prostopadły do podstawy (pola) oraz mierzenie długości odcinków (jednostki długości)
  assert.deepEqual(pr, ['geometria.pola-wielokatow', 'miary.jednostki-dlugosci-masy']);
  // odczytywanie danych: tabele z cennikami oraz jednostki w nagłówkach tabel i na osiach wykresów
  assert.deepEqual(dd, ['miary.jednostki-dlugosci-masy', 'praktyczne.zakupy-cennik']);
  for (const h of wynik.hasla) for (const r of h.powiazane ?? []) {
    assert.ok(poId.has(r), `${h.id} → ${r}`);
    assert.ok(poId.get(r).powiazane?.includes(h.id), `${h.id} ↔ ${r}`);
  }
  // izolacja klas: hasło powiązane istnieje w każdej klasie hasła źródłowego, więc widok klasy IV nie odsyła do treści klas wyższych
  for (const id of ['geometria.proste-odcinki', 'dane.odczytywanie-danych']) for (const r of poId.get(id).powiazane) {
    for (const k of poId.get(id).klasy) assert.ok(poId.get(r).klasy.includes(k), `${id} → ${r} w klasie ${k}`);
  }
  // spójność z katalogiem (generator czyni relację symetryczną)
  const kat = zbudujKatalog(program).katalog.hasla;
  for (const id of ['geometria.proste-odcinki', 'dane.odczytywanie-danych', 'geometria.pola-wielokatow', 'miary.jednostki-dlugosci-masy', 'praktyczne.zakupy-cennik']) {
    assert.deepEqual(poId.get(id).powiazane, kat.find((h) => h.id === id).powiazane, id);
  }
});

test('K3: powiązania w widoku klasy – odwołanie prowadzi do hasła istniejącego w indeksie', () => {
  const model = L.zbudujModel(program, wynik.indeks, wynik.mapa);
  for (const id of ['geometria.proste-odcinki', 'dane.odczytywanie-danych']) for (const r of poId.get(id).powiazane) assert.ok(model.hasla.has(r), r);
});

// ---------- K5 ----------

test('K5: dzielenie z resztą i porównywanie liczb – wyjaśnienia i poprawne przykłady', () => {
  const dz = poId.get('liczby.dzielenie-z-reszta');
  assert.deepEqual(dz.klasy, [4, 5, 6, 8]);
  assert.ok(dz.bloki.length >= 4 && dz.przyklady.length >= 3 && dz.typoweBledy.length >= 3);
  const p3 = dz.przyklady.find((p) => p.id === 'p3');
  assert.match(p3.odpowiedz, /200:7=28/); assert.equal(Math.floor(200 / 7), 28); assert.equal(200 % 7, 4); assert.equal(7 * 28 + 4, 200);
  assert.ok(dz.bloki.some((b) => /5:8=0/.test(b.tekst)) && 5 % 8 === 5 && Math.floor(5 / 8) === 0);
  const po = poId.get('liczby.porownywanie');
  assert.deepEqual(po.klasy, [4, 5, 6]);
  assert.ok(po.bloki.length >= 5 && po.przyklady.length >= 3 && po.typoweBledy.length >= 3);
  const rosnaco = [3120, 998, 3201, 3102].sort((a, b) => a - b);
  assert.deepEqual(rosnaco, [998, 3102, 3120, 3201]);
  assert.match(po.przyklady.find((p) => p.id === 'p3').odpowiedz, /998\\lt 3102\\lt 3120\\lt 3201/);
  assert.ok(4521 > 4512);
  // brak treści spoza programu: tylko liczby naturalne
  const tresc = (h) => teksty(['bloki', 'kroki', 'przyklady', 'typoweBledy'].map((p) => h[p])).join('\n');
  assert.doesNotMatch(tresc(po), /ułam|\\frac|ujemn/);
  assert.doesNotMatch(tresc(dz), /\\frac|ujemn|dziesiętn/);
  assert.ok(tokeny('dzielenie z reszta').length);
});

// ---------- K6 ----------

test('K6: komunikat „Część wymagań … jest dopiero planowana” nie pojawia się w czterech hasłach (dane nie mają planowanych wymagań)', () => {
  for (const id of ['geometria.katy', 'geometria.proste-odcinki', 'praktyczne.zadania-wieloetapowe', 'uklad.punkty-odcinki']) {
    assert.deepEqual(plan.hasla[id].planowane, [], id);
    const model = L.zbudujModel(program, wynik.indeks, wynik.mapa, plan);
    for (const k of poId.get(id).klasy) assert.deepEqual(L.oznaczeniaHasla(model, id, k).planowaneKlasy, [], `${id} kl.${k}`);
  }
  assert.deepEqual(Object.entries(plan.hasla).filter(([, p]) => p.planowane.length), []);
});
