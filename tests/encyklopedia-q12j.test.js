// Q12j: Encyklopedia klasy VIII – pokrycie programu, zgodność z katalogiem, izolacja klas IV–VII, wyszukiwanie, grafiki, poprawność przykładów.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { zbuduj } from '../narzedzia/encyklopedia/narzedzie.js';
import { zbudujKatalog } from '../narzedzia/encyklopedia/katalog.js';
import { serializuj } from '../narzedzia/encyklopedia/generator.js';
import { sprawdzSvg } from '../narzedzia/encyklopedia/grafiki.js';
import { LIMITY_GRAFIK } from '../narzedzia/encyklopedia/schemat.js';
import { tokeny } from '../narzedzia/encyklopedia/tekst.js';
import * as L from '../public/js/encyklopedia/logika.js';
import { widokDoKlasy } from './pomocnik-widok-klas.js';

const odczyt = (s) => readFileSync(new URL(s, import.meta.url));
const json = (s) => JSON.parse(odczyt(s));
const program = json('../public/data/program.json');
const { katalog } = zbudujKatalog(program);
const wynik = zbuduj({ program });
const widokVII = widokDoKlasy(wynik, 7);
const plan = json('../public/data/encyklopedia/plan.json');
const poId = new Map(wynik.hasla.map((h) => [h.id, h]));
const kat = (id) => katalog.hasla.find((h) => h.id === id);
const teksty = (o) => (typeof o === 'string' ? [o] : o && typeof o === 'object' ? Object.values(o).flatMap(teksty) : []);
const tekstHasla = (id) => teksty(poId.get(id)).join('\n');
const ELEMENTY = ['bloki', 'wzory', 'kroki', 'przyklady', 'typoweBledy', 'grafiki'];
const tylko8 = (e) => e.klasy?.length === 1 && e.klasy[0] === 8;

const NOWE = [
  'geometria.dlugosc-okregu-pole-kola', 'geometria.luk-wycinek-pierscien', 'geometria.katy-w-okregu', 'geometria.symetralna-dwusieczna',
  'geometria.symetria', 'geometria.dowody', 'bryly.graniastoslupy-ostroslupy', 'dane.prawdopodobienstwo',
];
const ROZSZERZONE = [
  'liczby.zaokraglanie-szacowanie', 'liczby.kolejnosc-dzialan', 'liczby.zbiory-liczb', 'potegi-pierwiastki.dzialania-na-potegach',
  'potegi-pierwiastki.notacja-wykladnicza', 'potegi-pierwiastki.dzialania-na-pierwiastkach', 'procenty.zmiana-procentowa', 'algebra.wyrazenia-algebraiczne',
  'rownania.proste-rownania', 'rownania.przeksztalcanie-wzorow', 'geometria.trojkaty', 'geometria.czworokaty', 'geometria.pitagoras',
  'bryly.rozpoznawanie-bryl', 'bryly.objetosc-prostopadloscianu', 'uklad.punkty-odcinki', 'praktyczne.zadania-wieloetapowe', 'dane.srednia-arytmetyczna',
];
const kl8 = program.klasy.find((k) => k.klasa === 8);
const zagadnieniaVIII = kl8.dzialy.flatMap((d) => d.zagadnienia);

// ---------- pokrycie programu ----------

test('Q12j: walidator bez błędów, 72 hasła, wszystkie 102 zagadnienia klasy VIII mają gotowe hasło klasy VIII', () => {
  assert.deepEqual(wynik.bledy, []);
  assert.equal(wynik.hasla.length, 72);
  assert.equal(zagadnieniaVIII.length, 102);
  const ids = new Set(wynik.indeks.hasla.map((h) => h.id));
  for (const z of zagadnieniaVIII) {
    const wpis = wynik.mapa.zagadnienia[z.id]?.klasy?.[8];
    assert.ok(wpis?.hasla.length, `${z.id}: brak hasła w mapie`);
    for (const id of wpis.hasla) {
      assert.ok(ids.has(id), `${z.id}: ${id} nie ma w indeksie`);
      assert.ok(poId.get(id).klasy.includes(8), `${z.id}: ${id} bez klasy VIII`);
      assert.ok(poId.get(id).zagadnienia.includes(z.id), `${z.id}: ${id}`);
      assert.equal(kat(id).status, 'gotowe', id);
    }
  }
});

test('Q12j: każde wymaganie podstawy z zagadnień klasy VIII jest w jakimś haśle klasy VIII, a plan nie ma już planowanych wymagań', () => {
  const wymagania = new Set(zagadnieniaVIII.flatMap((z) => z.wymagania));
  const pokryte = new Set(wynik.hasla.filter((h) => h.klasy.includes(8)).flatMap((h) => h.wymaganiaPodstawy ?? []));
  assert.ok(wymagania.size > 25);
  for (const w of wymagania) assert.ok(pokryte.has(w), `brak wymagania ${w}`);
  // wymagania uzupełnione w hasłach rozszerzonych o klasę VIII
  assert.ok(poId.get('liczby.zbiory-liczb').wymaganiaPodstawy.includes('M.VII-VIII.XII.1'));
  assert.ok(poId.get('bryly.objetosc-prostopadloscianu').wymaganiaPodstawy.includes('M.VII-VIII.XI.2'));
  assert.ok(poId.get('bryly.rozpoznawanie-bryl').wymaganiaPodstawy.includes('M.VII-VIII.XI.1'));
  assert.ok(poId.get('praktyczne.zadania-wieloetapowe').wymaganiaPodstawy.includes('M.VII-VIII.III.4'));
  assert.ok(poId.get('praktyczne.zadania-wieloetapowe').zagadnienia.includes('kl8.zadania-otwarte'));
  for (const h of Object.values(plan.hasla)) assert.deepEqual(h.planowane, []);
});

test('Q12j: plan klasy VIII – wszystkie hasła klasy VIII z planu są gotowe, nowych haseł jest 8, katalog ma 72 hasła gotowe', () => {
  const planVIII = Object.entries(plan.hasla).filter(([, h]) => h.klasy.includes(8)).map(([id]) => id);
  const gotowe = wynik.hasla.filter((h) => h.klasy.includes(8)).map((h) => h.id);
  assert.deepEqual(gotowe.sort(), planVIII.sort());
  assert.equal(planVIII.length, 63);
  assert.deepEqual(wynik.hasla.filter((h) => h.klasy.length === 1 && h.klasy[0] === 8).map((h) => h.id).sort(), [...NOWE].sort());
  assert.equal(katalog.hasla.filter((h) => h.klasy.includes(8)).length, 63);
  assert.equal(katalog.hasla.filter((h) => h.status === 'gotowe').length, 72);
});

test('Q12j: statusy w katalogu – „gotowe” dokładnie dla haseł z treścią (wszystkie 72), brak „do-napisania”', () => {
  const z = new Set(wynik.hasla.map((h) => h.id));
  for (const h of katalog.hasla) assert.equal(h.status, z.has(h.id) ? 'gotowe' : 'do-napisania', h.id);
  assert.equal(katalog.hasla.filter((h) => h.status === 'do-napisania').length, 0);
  for (const id of NOWE) assert.equal(kat(id).status, 'gotowe', id);
});

test('Q12j: pliki publiczne (indeks, mapa) i plan są aktualne, a liczba haseł zgadza się z katalogiem', () => {
  assert.equal(odczyt('../public/data/encyklopedia/indeks.json').toString('utf8'), serializuj(wynik.indeks));
  assert.equal(odczyt('../public/data/encyklopedia/mapa.json').toString('utf8'), serializuj(wynik.mapa));
  assert.equal(wynik.indeks.liczbaHasel, 72);
  assert.equal(Object.keys(plan.hasla).length, 72);
  assert.equal(katalog.hasla.length, 72);
});

test('Q12j: brak martwych linków – prerekwizyty i powiązania wskazują istniejące hasła, widok klasy VIII ma 63 hasła z tytułami', () => {
  const ids = new Set(wynik.indeks.hasla.map((h) => h.id));
  for (const h of wynik.hasla) for (const x of [...(h.prerekwizyty ?? []), ...(h.powiazane ?? [])]) assert.ok(ids.has(x), `${h.id} → ${x}`);
  const model = L.zbudujModel(program, wynik.indeks, wynik.mapa, plan);
  const lista = L.haslaKlasy(model, { ...L.pustyStan(), klasa: 8, widok: 'hasla' });
  assert.equal(lista.length, 63);
  for (const x of lista) { assert.ok(ids.has(x.haslo.id), x.haslo.id); assert.ok(x.tytul.length > 3, x.haslo.id); }
  assert.equal(L.haslaWPrzygotowaniu(model, 8).length, 0);
  for (const k of model.klasy) for (const d of k.dzialy) for (const z of d.zagadnienia) assert.ok(z.hasla.length, `${z.id}: zagadnienie bez hasła`);
});

// ---------- nowe hasła ----------

test('Q12j: nowe hasła – zgodne z katalogiem, tylko klasa VIII, wszystkie elementy z filtrem [8], pełna struktura', () => {
  for (const id of NOWE) {
    const h = poId.get(id), p = kat(id);
    assert.ok(h, id);
    assert.deepEqual(h.klasy, [8], `${id}: klasy`);
    assert.equal(h.tytul, p.tytul); assert.equal(h.temat, p.temat); assert.equal(h.typ, p.typ);
    assert.deepEqual(h.prerekwizyty, p.prerekwizyty, id);
    assert.deepEqual(h.powiazane ?? [], p.powiazane, id);
    assert.equal(!!h.kroki, p.sekcje.includes('metody'), `${id}: metody`);
    assert.equal(!!h.wzory, p.sekcje.includes('wzory'), `${id}: wzory`);
    assert.ok(h.bloki.some((b) => b.rodzaj === 'definicja'), `${id}: definicja`);
    assert.ok(h.bloki.length >= 6, `${id}: wyjaśnienia`);
    assert.ok(h.przyklady.length >= 5, `${id}: przykłady`);
    assert.ok((h.typoweBledy ?? []).length >= 4, `${id}: błędy`);
    for (const pr of h.przyklady) assert.ok(pr.kroki.length >= 1 && pr.odpowiedz, `${id}/${pr.id}`);
    for (const l of ELEMENTY) for (const e of h[l] ?? []) assert.deepEqual(e.klasy, [8], `${id}/${e.id}`);
    for (const z of h.zagadnienia) assert.ok(z.startsWith('kl8.'), `${id}: ${z}`);
    for (const w of h.wymaganiaPodstawy ?? []) assert.ok(p.wymaganiaPodstawy.includes(w), `${id}: ${w}`);
    assert.ok((h.synonimy ?? []).length >= 4, `${id}: synonimy`);
  }
  // dwa hasła rozszerzenia nie mają kodów podstawy, pozostałe mają
  for (const id of NOWE.filter((i) => !['geometria.luk-wycinek-pierscien', 'geometria.katy-w-okregu'].includes(i))) assert.ok(poId.get(id).wymaganiaPodstawy.length >= 1, id);
});

test('Q12j: hasła rozszerzone – klasa VIII dodana, nowe elementy tylko z klasą [8], wyjaśnienia, przykłady i błędy w widoku klasy VIII', () => {
  for (const id of ROZSZERZONE) {
    const h = poId.get(id);
    assert.ok(h.klasy.includes(8) && h.klasy.length > 1, id);
    const t = L.trescDlaKlasy(h, 8);
    const wlasne = (l) => (h[l] ?? []).filter(tylko8);
    assert.ok(wlasne('bloki').length >= 2, `${id}: bloki tylko VIII`);
    assert.ok(wlasne('przyklady').length >= 2, `${id}: przykłady tylko VIII`);
    assert.ok(wlasne('typoweBledy').length >= 1, `${id}: błędy tylko VIII`);
    assert.ok(t.bloki.length >= 4, `${id}: wyjaśnienie VIII`);
    assert.ok(t.przyklady.length >= 3, `${id}: ≥3 przykłady VIII`);
    assert.ok(t.typoweBledy.length >= 2, `${id}: ≥2 błędy VIII`);
    assert.ok(h.streszczenie[8].length > 60 && /klasie VIII/.test(h.streszczenie[8]), `${id}: streszczenie VIII`);
    assert.ok((h.synonimyKlasowe?.[8] ?? []).length >= 4, `${id}: synonimy klasy VIII`);
    for (const pr of t.przyklady) assert.ok(pr.kroki.length >= 1 && pr.odpowiedz, `${id}/${pr.id}`);
  }
});

test('Q12j: hasła utrwalające – klasa VIII, streszczenie klasy VIII, widoczna treść wcześniejszych klas, bez elementów tylko dla VIII', () => {
  const lista = wynik.hasla.filter((h) => h.klasy.includes(8) && !NOWE.includes(h.id) && !ROZSZERZONE.includes(h.id));
  assert.equal(lista.length, 63 - NOWE.length - ROZSZERZONE.length);
  for (const h of lista) {
    assert.match(h.streszczenie?.[8] ?? '', /klasie VIII/, `${h.id}: streszczenie VIII`);
    for (const l of ELEMENTY) for (const e of h[l] ?? []) assert.ok(!tylko8(e), `${h.id}/${e.id}`);
    const t = L.trescDlaKlasy(h, 8);
    assert.ok(t.bloki.length >= 2 && t.przyklady.length >= 2, `${h.id}: widoczna treść w klasie VIII`);
  }
});

test('Q12j: nazwy klasowe tytułów, synonimów i streszczeń dotyczą tylko klas haseł; synonimy klasowe nie dublują listy ogólnej', () => {
  for (const h of wynik.hasla) {
    for (const k of Object.keys(h.tytulyKlasowe ?? {})) { assert.ok(h.klasy.includes(Number(k)), `${h.id}: tytuł ${k}`); assert.notEqual(h.tytulyKlasowe[k], h.tytul, h.id); }
    for (const k of Object.keys(h.synonimyKlasowe ?? {})) {
      assert.ok(h.klasy.includes(Number(k)), `${h.id}: synonimy ${k}`);
      for (const s of h.synonimyKlasowe[k]) assert.ok(!(h.synonimy ?? []).includes(s), `${h.id}: ${s}`);
    }
    for (const k of Object.keys(h.streszczenie ?? {})) assert.ok(h.klasy.includes(Number(k)), `${h.id}: streszczenie ${k}`);
  }
  assert.equal(poId.get('bryly.rozpoznawanie-bryl').tytulyKlasowe[8], 'Graniastosłupy i ostrosłupy: rodzaje i rozpoznawanie');
  assert.equal(poId.get('bryly.rozpoznawanie-bryl').tytulyKlasowe[4], 'Prostopadłościan, graniastosłupy i ostrosłupy');
});

// ---------- izolacja klas IV–VII ----------

test('Q12j: widok klas IV–VII – bez zagadnień, wariantów i elementów klasy VIII; hasła IV–VII zachowane', () => {
  assert.equal(widokVII.hasla.length, 64);
  for (const h of widokVII.hasla) {
    assert.ok(h.klasy.every((k) => k <= 7), h.id);
    assert.ok(h.zagadnienia.every((z) => !z.startsWith('kl8.')), h.id);
    assert.ok(!h.tytulyKlasowe?.[8] && !h.synonimyKlasowe?.[8] && !h.streszczenie?.[8], h.id);
    for (const l of ELEMENTY) for (const e of h[l] ?? []) assert.ok(!e.klasy || e.klasy.every((k) => k <= 7), `${h.id}/${e.id}`);
  }
  for (const id of NOWE) assert.ok(!widokVII.hasla.some((h) => h.id === id), `${id} nie istnieje w widoku IV–VII`);
});

test('Q12j: klasy IV–VII nie widzą elementów klasy VIII, a liczba haseł w tych klasach nie zmieniła się', () => {
  const model = L.zbudujModel(program, wynik.indeks, wynik.mapa, plan);
  for (const h of wynik.hasla.filter((x) => x.klasy.some((k) => k <= 7))) {
    for (const k of [4, 5, 6, 7].filter((x) => h.klasy.includes(x))) {
      const t = L.trescDlaKlasy(h, k);
      for (const l of ELEMENTY) for (const e of t[l]) assert.ok(!tylko8(e), `${h.id}/${e.id} w klasie ${k}`);
    }
    for (const l of ELEMENTY) for (const e of h[l] ?? []) if (e.klasy) assert.ok(e.klasy.every((k) => h.klasy.includes(k)), `${h.id}/${e.id}: klasy elementu poza klasami hasła`);
  }
  const stan = (klasa) => ({ ...L.pustyStan(), klasa, widok: 'hasla' });
  assert.deepEqual([4, 5, 6, 7].map((k) => L.haslaKlasy(model, stan(k)).length), [28, 42, 53, 42]);
  // klasa VIII dziedziczy widoczną treść klasy VII i dokłada własną
  const procent = poId.get('procenty.zmiana-procentowa');
  assert.ok(L.trescDlaKlasy(procent, 7).bloki.length >= 6);
  assert.ok(L.trescDlaKlasy(procent, 8).bloki.length > L.trescDlaKlasy(procent, 7).bloki.length);
});

test('Q12j: nowa treść klasy VIII nie wprowadza pojęć spoza programu klasy VIII ani niedozwolonych poleceń TeX', () => {
  const ZAKAZANE = [/funkcj/, /układ równań/, /wzory skróconego/, /twierdzenie talesa/, /logarytm/, /sinus|cosinus|tangens/, /\\alpha|\\beta|\\gamma/, /\\to\b/];
  const zbierz = (h) => {
    const wszystkie = [...h.bloki, ...(h.wzory ?? []), ...(h.kroki ?? []), ...h.przyklady, ...(h.typoweBledy ?? [])];
    return teksty([wszystkie.filter((e) => e.klasy?.includes(8)), h.streszczenie?.[8], h.tytulyKlasowe?.[8], h.synonimyKlasowe?.[8]]).join('\n').toLowerCase();
  };
  for (const h of wynik.hasla.filter((x) => x.klasy.includes(8))) {
    const t = zbierz(h);
    for (const re of ZAKAZANE) assert.ok(!re.test(t), `${h.id}: ${re}`);
  }
});

test('Q12j: wyszukiwanie – frazy, synonimy i zagadnienia klasy VIII nie wyciekają do IV–VII, a działają w VIII', () => {
  const zIndeksu = new Map(wynik.indeks.hasla.map((h) => [h.id, h]));
  const frazyWspolne = (h) => new Set([
    ...tokeny(h.tytul), ...(h.synonimy ?? []).flatMap(tokeny),
    ...Object.entries(h.tytulyKlasowe ?? {}).filter(([k]) => k !== '8').flatMap(([, t]) => tokeny(t)),
    ...Object.entries(h.synonimyKlasowe ?? {}).filter(([k]) => k !== '8').flatMap(([, s]) => s.flatMap(tokeny)),
  ]);
  const nazwaZag = new Map(program.klasy.flatMap((k) => k.dzialy.flatMap((d) => d.zagadnienia.map((z) => [z.id, z.nazwa]))));
  let sprawdzone = 0;
  for (const h of wynik.hasla.filter((x) => x.klasy.includes(8) && x.klasy.some((k) => k <= 7))) {
    const w = zIndeksu.get(h.id);
    const szuk = (k) => w.szukajKlasowe?.[k] ?? w.szukaj;
    const wspolne = frazyWspolne(h);
    for (const z of h.zagadnienia.filter((x) => /^kl[4567]\./.test(x))) tokeny(nazwaZag.get(z)).forEach((t) => wspolne.add(t));
    const tylko = new Set([
      ...tokeny(h.tytulyKlasowe?.[8] ?? ''), ...(h.synonimyKlasowe?.[8] ?? []).flatMap(tokeny),
      ...h.zagadnienia.filter((x) => x.startsWith('kl8.')).flatMap((z) => tokeny(nazwaZag.get(z))),
    ]);
    for (const t of [...tylko].filter((x) => !wspolne.has(x))) {
      for (const k of h.klasy.filter((x) => x <= 7)) assert.ok(!szuk(k).includes(t), `${h.id}: „${t}” przecieka do klasy ${k}`);
      assert.ok(szuk(8).includes(t), `${h.id}: „${t}” nie działa w klasie 8`);
      sprawdzone++;
    }
  }
  assert.ok(sprawdzone > 40, `sprawdzone tokeny: ${sprawdzone}`);
});

test('Q12j: wyszukiwanie w interfejsie – frazy klasy VIII znajdują hasła w VIII, a nie w IV–VII; nowe hasła są tylko w VIII', () => {
  const model = L.zbudujModel(program, wynik.indeks, wynik.mapa, plan);
  const ids = (q, klasa) => new Set(L.wiersze(model, { ...L.pustyStan(), q, ...(klasa ? { klasa } : {}) }).flatMap((r) => r.hasla.map((h) => h.id)));
  const PRZYPADKI = [
    ['punkty procentowe', 'procenty.zmiana-procentowa'], ['zadanie o pościgu', 'rownania.proste-rownania'],
    ['wyłączanie wspólnego czynnika przed nawias', 'algebra.wyrazenia-algebraiczne'], ['trójkąt 30-60-90', 'geometria.pitagoras'],
    ['symetria punktu w układzie współrzędnych', 'uklad.punkty-odcinki'], ['kąt zewnętrzny trójkąta', 'geometria.trojkaty'],
    ['dwusieczna kąta równoległoboku', 'geometria.czworokaty'], ['pełny zapis rozwiązania', 'praktyczne.zadania-wieloetapowe'],
  ];
  for (const [q, id] of PRZYPADKI) {
    assert.ok(ids(q, 8).has(id), `VIII znajduje „${q}”`);
    for (const k of [4, 5, 6, 7]) assert.ok(!ids(q, k).has(id), `klasa ${k} nie znajduje „${q}”`);
    assert.ok(ids(q).has(id), `bez klasy znajduje „${q}”`);
  }
  for (const id of NOWE) {
    const tytul = poId.get(id).tytul;
    assert.ok(ids(tytul, 8).has(id), `VIII znajduje „${tytul}”`);
    for (const k of [4, 5, 6, 7]) {
      assert.ok(!ids(tytul, k).has(id), `klasa ${k} nie znajduje „${tytul}”`);
      assert.ok(!ids('', k).has(id), `${id} w klasie ${k}`);
    }
  }
});

// ---------- grafiki ----------

test('Q12j: grafiki klasy VIII – pliki istnieją, są poprawne, mają opis, tytuł i opis w pliku i mieszczą się w 320 px', () => {
  const grafiki = wynik.hasla.flatMap((h) => (h.grafiki ?? []).filter(tylko8).map((g) => ({ h, g })));
  assert.equal(grafiki.length, 9, 'liczba grafik klasy VIII');
  const pliki = new Set();
  for (const { g } of grafiki) {
    const sciezka = `../public/data/encyklopedia/grafiki/${g.plik}`;
    assert.ok(existsSync(new URL(sciezka, import.meta.url)), g.plik);
    const bajty = odczyt(sciezka);
    assert.deepEqual(sprawdzSvg(bajty), [], g.plik);
    assert.ok(g.opis.length >= 80, `${g.plik}: opis alternatywny`);
    assert.ok(g.podpis?.length >= 15, `${g.plik}: podpis`);
    const svg = bajty.toString('utf8');
    assert.match(svg, /<title>[^<]+<\/title>/);
    assert.ok(svg.includes(`<desc>${g.opis}</desc>`), `${g.plik}: <desc> równy opisowi`);
    const vb = svg.match(/viewBox="0 0 (\d+) (\d+)"/);
    assert.ok(vb && Number(vb[1]) <= 320 && Number(vb[2]) <= 240, `${g.plik}: viewBox`);
    assert.match(svg, /width="320"/, `${g.plik}: szerokość 320 px`);
    assert.ok([...svg.matchAll(/font-size="([0-9.]+)"/g)].every((m) => Number(m[1]) >= 10), `${g.plik}: tekst czytelny (≥ 10)`);
    const napisy = [...svg.matchAll(/<text[^>]*>(.*?)<\/text>/g)].map((m) => m[1]);
    assert.ok(napisy.length >= 1, `${g.plik}: brak napisów`);
    for (const n of napisy) assert.ok(n.length <= 60 && !/kol\.|size:|bold:|\bT\(|=>|\{|\}/.test(n), `${g.plik}: podejrzany napis „${n}”`);
    assert.ok(!pliki.has(g.plik), `${g.plik}: duplikat`);
    pliki.add(g.plik);
  }
  assert.equal(pliki.size, 9, 'każda grafika to osobny plik');
  for (const h of wynik.hasla) assert.ok((h.grafiki ?? []).length <= LIMITY_GRAFIK.najwiecejNaHaslo, h.id);
  for (const id of NOWE.filter((i) => kat(i).grafika)) assert.ok(L.trescDlaKlasy(poId.get(id), 8).grafiki.length, `${id}: wymagana grafika`);
  assert.ok(L.trescDlaKlasy(poId.get('uklad.punkty-odcinki'), 8).grafiki.some(tylko8), 'symetria w układzie współrzędnych');
});

test('Q12j: każdy plik SVG w katalogu grafik jest używany przez hasło (brak osieroconych plików)', () => {
  const baza = new URL('../public/data/encyklopedia/grafiki/', import.meta.url);
  const uzyte = new Set(wynik.hasla.flatMap((h) => (h.grafiki ?? []).map((g) => g.plik)));
  for (const k of readdirSync(baza, { withFileTypes: true }).filter((d) => d.isDirectory())) {
    for (const p of readdirSync(new URL(`${k.name}/`, baza)).filter((n) => n.endsWith('.svg'))) assert.ok(uzyte.has(`${k.name}/${p}`), `${k.name}/${p}`);
  }
});

test('Q12j: grafiki zawierają poprawne liczby (obwód i pole koła, tabela sum dwóch kostek, współrzędne obrazów punktu)', () => {
  const svg = (p) => odczyt(`../public/data/encyklopedia/grafiki/${p}`).toString('utf8');
  const kolo = svg('geometria/kolo-obwod-pole.svg');
  assert.ok(kolo.includes('L = 10π') && kolo.includes('P = 25π'), 'r = 5: L = 2π·5, P = π·25');
  const kostki = svg('dane/dwie-kostki-tabela.svg');
  assert.ok(kostki.includes('6 z 36') && kostki.includes('1/6'));
  const sumy = [...kostki.matchAll(/<text[^>]*>(\d{1,2})<\/text>/g)].map((m) => Number(m[1]));
  for (let i = 1; i <= 6; i++) for (let j = 1; j <= 6; j++) assert.ok(sumy.includes(i + j), `suma ${i + j}`);
  assert.ok(sumy.filter((x) => x === 7).length >= 6);
  const uklad = svg('uklad/symetria-w-ukladzie.svg');
  for (const t of ['P(3, 2)', 'P₁(3, −2)', 'P₂(−3, 2)', 'P₃(−3, −2)']) assert.ok(uklad.includes(t), t);
});

// ---------- poprawność matematyczna ----------

test('Q12j: kluczowe wyniki w przykładach są poprawne', () => {
  const ma = (id, ...fragmenty) => { const t = tekstHasla(id); for (const f of fragmenty) assert.ok(t.includes(f), `${id}: ${f}`); };
  // zaokrąglanie, kolejność działań
  assert.ok(Math.abs(38.8 * 4.1 - 159.08) < 1e-9); assert.ok(Math.abs(4 * 5.85 + 8.4 - 31.8) < 1e-9);
  ma('liczby.zaokraglanie-szacowanie', '-12{,}75', '4{,}55\\le x\\lt 4{,}65', '32');
  assert.equal((26 - 6) / (9 + 1), 2); assert.equal((7 - 3 * (4 - 6)) / -13, -1); assert.ok(Math.abs((-1 / 3 + 1 / 2) * 12 - 1.5 - 0.5) < 1e-12);
  assert.equal(-7.5 + 11 - 4.5, -1); assert.ok(Math.abs(-120 + 3 * 85 - 64.5 - 70.5) < 1e-12);
  ma('liczby.kolejnosc-dzialan', '70{,}50', '-1', '0{,}5');
  // zbiory liczb
  assert.equal((96 - 12) / 4 + 1, 22); assert.equal(100 - 100 / 5, 80);
  assert.deepEqual([...Array(900).keys()].map((i) => i + 100).filter((n) => String(n).split('').reduce((a, c) => a + Number(c), 0) === 3), [102, 111, 120, 201, 210, 300]);
  assert.equal([...Array(30).keys()].filter((n) => n > 1 && [...Array(n).keys()].every((d) => d < 2 || n % d)).length, 10);
  ma('liczby.zbiory-liczb', '\\frac{96-12}{4}+1=22', '300');
  // potęgi, notacja, pierwiastki
  assert.equal(9 ** 3 * 27 ** 2, 3 ** 12); assert.equal((5 ** 4 + 5 ** 3) / 5 ** 2, 30); assert.equal(2 ** 10 / 4 ** 3, 16);
  assert.ok(3 ** 30 > 2 ** 45 && 9 ** 15 === 3 ** 30 && 8 ** 15 === 2 ** 45); assert.equal(2 ** 10 + 2 ** 9, 3 * 2 ** 9);
  ma('potegi-pierwiastki.dzialania-na-potegach', '3^{12}', '16', '8^{15}');
  assert.equal(4e5 * 5e3, 2e9); assert.ok(Math.abs(3e4 / 6e7 - 5e-4) < 1e-15); assert.equal(3.2e5 + 4e4, 3.6e5); assert.ok(Math.abs(4.8e9 / 1.2e6 - 4000) < 1e-6);
  assert.ok(Math.abs(3e5 * 7200 - 2.16e9) < 1);
  ma('potegi-pierwiastki.notacja-wykladnicza', '2\\cdot 10^9', '5\\cdot 10^{-4}', '3{,}6\\cdot 10^5', '2{,}16\\cdot 10^9');
  assert.ok(Math.abs(Math.sqrt(12) + Math.sqrt(27) - Math.sqrt(3) - 4 * Math.sqrt(3)) < 1e-12);
  assert.ok(Math.abs(Math.sqrt(2) * (Math.sqrt(18) - Math.sqrt(8)) - 2) < 1e-12); assert.ok(Math.abs((Math.sqrt(5) + Math.sqrt(20)) ** 2 - 45) < 1e-9);
  assert.ok(Math.abs(4 * Math.sqrt(48) - 16 * Math.sqrt(3)) < 1e-12);
  assert.equal([...Array(30).keys()].map((i) => i - 15).filter((n) => n > -Math.sqrt(20) && n < Math.sqrt(50)).length, 12);
  ma('potegi-pierwiastki.dzialania-na-pierwiastkach', '4\\sqrt{3}', '16\\sqrt{3}', '45', '12');
  // procenty
  assert.equal(400 * 0.7, 280); assert.ok(Math.abs(400 * 0.8 * 0.9 - 288) < 1e-9); assert.equal(15 / 40, 0.375);
  assert.ok(Math.abs(90 / (0.6 * 0.75) - 200) < 1e-9); assert.equal(30 / 300, 0.1); assert.ok(Math.abs(270 / (1.2 * 0.75) - 300) < 1e-9);
  ma('procenty.zmiana-procentowa', '0{,}8\\cdot 0{,}9=0{,}72', '37{,}5\\%', '200', '10\\%');
  // algebra, równania, wzory
  ma('algebra.wyrazenia-algebraiczne', '4x-2', '-6', '6x(2x+3)', '-6{,}5', '23');
  assert.ok(Math.abs((13 + 2) / 3 - (13 - 1) / 4 - 2) < 1e-12); assert.ok(Math.abs(0.3 * 8 + 1.2 - (0.5 * 8 - 0.4)) < 1e-12);
  assert.equal(2 * (3 - -1) + 1, 9); assert.equal(8 * 20 + 12 * 20, 400); assert.equal(15 * 1, 5 * (1 + 2));
  ma('rownania.proste-rownania', 'x=13', 'x=8', 'm=-1', '6=5', '0=0', 't=3', 't=1', 'x=20');
  assert.equal(3 * 60 / 30, 6); assert.equal(5 / 9 * (86 - 32), 30); assert.equal(30 / 2 - 7, 8);
  ma('rownania.przeksztalcanie-wzorow', 'b=\\frac{2P}{h}-a', 'H=\\frac{3V}{P_p}', 'C=\\frac{5}{9}(F-32)');
  // geometria płaska
  assert.equal(48 + 67 + 65, 180); assert.equal((180 - 40) / 2, 70); assert.equal(13 - 5 + 1, 9);
  assert.equal(Math.hypot(6, 8), 10); assert.equal(6 * 8 / 10, 4.8); assert.equal(30 - 8, 22);
  ma('geometria.trojkaty', '115^\\circ', '70^\\circ', '4\\lt x\\lt 14', '4{,}8', '11');
  assert.equal(12 * 16 / 2, 96); assert.equal(Math.sqrt(13 ** 2 - 5 ** 2), 12);
  ma('geometria.czworokaty', '115^\\circ', '96', '|EC|=4', '110^\\circ', '60');
  assert.ok(Math.abs(8 * Math.sqrt(3) / 2 - 4 * Math.sqrt(3)) < 1e-12); assert.equal(Math.sqrt(25 - 16), 3); assert.equal((14 + 6) * 3 / 2, 30);
  assert.ok(Math.abs(Math.sqrt(2.5 ** 2 - 0.7 ** 2) - 2.4) < 1e-12); assert.equal(Math.sqrt(2.5 ** 2 - 1.5 ** 2), 2); assert.equal(7 ** 2 + 24 ** 2, 25 ** 2);
  ma('geometria.pitagoras', '16\\sqrt{3}', '30', '5\\sqrt{3}', '0{,}4', '625');
  // bryły
  assert.equal(2 * (6 + 18 + 12), 72); assert.equal(Math.sqrt(4 + 9 + 36), 7); assert.equal(240 / 30, 8); assert.equal(2 * (12 + 3 * 5 + 4 * 5), 94);
  ma('bryly.objetosc-prostopadloscianu', '72', 'd=\\sqrt{4+9+36}=\\sqrt{49}=7', '94');
  assert.deepEqual([8 + 2, 3 * 8, 2 * 8], [10, 24, 16]);
  ma('bryly.rozpoznawanie-bryl', '10', '24', '16', 'sześciokąt', '94');
  // układ współrzędnych
  assert.equal(2 * 3 - 7, -1); assert.equal(Math.hypot(3, 4), 5); assert.equal(8 + 5 + 5, 18); assert.equal(6 * 4, 24);
  ma('uklad.punkty-odcinki', '(4,\\ 3)', '18', '24');
  // zadania wieloetapowe
  assert.equal(22 * 14 - 20 * 12, 68); assert.ok(Math.abs(240 * 0.75 * 0.9 - 162) < 1e-9); assert.ok(Math.abs(3.14 * 60 ** 2 - 11304) < 1e-9);
  assert.ok(Math.abs(25 * 10 * 2 * 0.8 * 1000 - 400000) < 1e-6); assert.equal(30 + 0.2 * 100, 50); assert.equal(55 + 20, 75);
  ma('praktyczne.zadania-wieloetapowe', '68', '162', '11\\,304', '400\\,000', '75');
  // średnia
  assert.equal(5 * 4.2 - (4 + 5 + 3 + 4), 5); assert.equal(4 * 14 - 3 * 12, 20);
  ma('dane.srednia-arytmetyczna', '=21', '56-36=20');
});

test('Q12j: nowe hasła – kluczowe wzory i pojęcia (okrąg i koło, łuk, kąty w okręgu, symetria, prawdopodobieństwo, bryły)', () => {
  const ma = (id, ...fragmenty) => { const t = tekstHasla(id); for (const f of fragmenty) assert.ok(t.includes(f), `${id}: ${f}`); };
  ma('geometria.dlugosc-okregu-pole-kola', '2\\pi r', '\\pi r^2');
  ma('geometria.luk-wycinek-pierscien', '\\frac{α}{360^\\circ}', '\\pi(R^2-r^2)', '3\\pi');
  assert.equal(0.25 * 12, 3);
  ma('geometria.katy-w-okregu', '2β');
  ma('geometria.symetralna-dwusieczna', 'symetraln', 'dwusieczn');
  ma('dane.prawdopodobienstwo', '\\frac{1}{6}', '36');
  assert.equal(6 / 36, 1 / 6);
  ma('bryly.graniastoslupy-ostroslupy', 'V=');
  ma('geometria.symetria', 'oś symetrii', 'środek symetrii');
  assert.ok(tekstHasla('geometria.dowody').includes('dowód'));
});

test('Q12j: teksty nie zawierają placeholderów, niedokończonych sformułowań ani niedozwolonych poleceń TeX', () => {
  const t = teksty(wynik.hasla.filter((h) => h.klasy.includes(8))).join('\n');
  for (const re of [/\bTODO\b|FIXME|lorem ipsum/i, /\?\?\?/, /undefined|NaN/, /\bnull\b/, /\\alpha|\\beta|\\Delta|\\to\b/]) assert.ok(!re.test(t), String(re));
  for (const h of wynik.hasla.filter((x) => x.klasy.includes(8))) {
    for (const l of ELEMENTY.filter((x) => x !== 'grafiki')) for (const e of L.trescDlaKlasy(h, 8)[l]) assert.ok(teksty(e).join('').trim().length > 5, `${h.id}/${e.id}: pusty element`);
  }
});

test('Q12j: nowe hasła mają pliki tematów, a pliki tematów nie utraciły haseł klas IV–VII', () => {
  for (const id of NOWE) assert.ok(existsSync(new URL(`../public/data/encyklopedia/hasla/${poId.get(id).temat}.json`, import.meta.url)), id);
  assert.equal(poId.get('geometria.symetria').temat, 'geometria');
  assert.equal(poId.get('dane.prawdopodobienstwo').temat, 'dane');
  assert.equal(poId.get('bryly.graniastoslupy-ostroslupy').temat, 'bryly');
  assert.equal(widokVII.hasla.length, 64);
});

test('Q12j: plakietka „Grafika w przygotowaniu” w klasie VIII – znika, gdy hasło ma grafikę dla klasy VIII', () => {
  const model = L.zbudujModel(program, wynik.indeks, wynik.mapa, plan);
  const graf = (id, klasa) => L.oznaczeniaHasla(model, id, klasa).grafika;
  for (const id of [...NOWE, 'uklad.punkty-odcinki', 'geometria.pitagoras', 'bryly.rozpoznawanie-bryl']) assert.equal(graf(id, 8), null, id);
  // Q12k-FIX W1: hasła, które wcześniej nie miały rysunku w żadnej klasie, mają go teraz także w klasie VIII
  for (const id of ['miary.czas', 'proporcje.skala', 'geometria.obwod']) assert.equal(graf(id, 8), null, id);
  // plakietka zostaje tylko wtedy, gdy hasło naprawdę nie ma rysunku dla klasy
  const m0 = L.zbudujModel(program, { ...wynik.indeks, hasla: wynik.indeks.hasla.map(({ grafikiKlasy, ...h }) => (h.id === 'miary.czas' ? h : { ...h, grafikiKlasy })) }, wynik.mapa, plan);
  assert.equal(L.oznaczeniaHasla(m0, 'miary.czas', 8).grafika, plan.hasla['miary.czas'].grafika);
});
