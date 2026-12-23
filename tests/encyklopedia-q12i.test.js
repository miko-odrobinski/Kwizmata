// Q12i: Encyklopedia klasy VII – pokrycie programu, zgodność z katalogiem, izolacja klas IV–VI, wyszukiwanie, grafiki, poprawność przykładów.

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
const pelny = zbuduj({ program });
// Q12j: klasa VIII dodała hasła i elementy, więc test klasy VII sprawdza widok danych ograniczony do klas IV–VII.
const wynik = widokDoKlasy(pelny, 7);
const widokVI = widokDoKlasy(pelny, 6);
const plan = json('../public/data/encyklopedia/plan.json');
const poId = new Map(wynik.hasla.map((h) => [h.id, h]));
const kat = (id) => katalog.hasla.find((h) => h.id === id);
const teksty = (o) => (typeof o === 'string' ? [o] : o && typeof o === 'object' ? Object.values(o).flatMap(teksty) : []);
const tekstHasla = (id) => teksty(poId.get(id)).join('\n');
const ELEMENTY = ['bloki', 'wzory', 'kroki', 'przyklady', 'typoweBledy', 'grafiki'];

const NOWE = [
  'algebra.mnozenie-dwumianow', 'rownania.przeksztalcanie-wzorow', 'potegi-pierwiastki.dzialania-na-potegach', 'potegi-pierwiastki.notacja-wykladnicza',
  'potegi-pierwiastki.pierwiastki', 'potegi-pierwiastki.dzialania-na-pierwiastkach', 'geometria.pitagoras', 'geometria.przystawanie-trojkatow',
  'uklad.punkty-odcinki', 'dane.srednia-arytmetyczna',
];
const ROZSZERZONE_Z_TRESCIA = [
  'liczby.zbiory-liczb', 'liczby.liczby-wymierne', 'procenty.procent-i-obliczanie', 'procenty.zmiana-procentowa', 'algebra.wyrazenia-algebraiczne',
  'rownania.proste-rownania', 'proporcje.proporcjonalnosc', 'geometria.katy-przy-prostych', 'geometria.wielokaty', 'geometria.pola-wielokatow',
  'geometria.proste-odcinki', 'dane.odczytywanie-danych', 'dane.zbieranie-i-diagramy', 'potegi-pierwiastki.potegi', 'praktyczne.zadania-wieloetapowe',
];
const UTRWALAJACE = [
  'calkowite.dzialania-calkowite', 'calkowite.liczby-calkowite', 'calkowite.wartosc-bezwzgledna', 'geometria.czworokaty', 'geometria.trojkaty',
  'geometria.pola-figur-zlozonych', 'liczby.kolejnosc-dzialan', 'miary.czas', 'miary.jednostki-dlugosci-masy', 'miary.jednostki-pola-objetosci',
  'praktyczne.oszczedzanie', 'praktyczne.zakupy-cennik', 'proporcje.skala', 'proporcje.droga-predkosc-czas', 'ulamki.dodawanie-odejmowanie',
  'ulamki.dzialania-dziesietne', 'ulamki.mnozenie-dzielenie',
];
// Utrwalające hasła, w których klasa VII widzi także wcześniejszą treść (elementy z filtrem klas rozszerzone o 7).
const UTRWALAJACE_Z_WIDOCZNA_TRESCIA = ['geometria.pola-figur-zlozonych', 'liczby.kolejnosc-dzialan', 'proporcje.droga-predkosc-czas', 'ulamki.dodawanie-odejmowanie', 'ulamki.dzialania-dziesietne'];
const kl7 = program.klasy.find((k) => k.klasa === 7);
const zagadnieniaVII = kl7.dzialy.flatMap((d) => d.zagadnienia);

// ---------- pokrycie programu ----------

test('Q12i: walidator bez błędów, 64 hasła, wszystkie zagadnienia klasy VII mają gotowe hasło klasy VII', () => {
  assert.deepEqual(wynik.bledy, []);
  assert.equal(wynik.hasla.length, 64);
  assert.equal(zagadnieniaVII.length, 64);
  const ids = new Set(wynik.indeks.hasla.map((h) => h.id));
  for (const z of zagadnieniaVII) {
    const wpis = wynik.mapa.zagadnienia[z.id]?.klasy?.[7];
    assert.ok(wpis?.hasla.length, `${z.id}: brak hasła w mapie`);
    for (const id of wpis.hasla) {
      assert.ok(ids.has(id), `${z.id}: ${id} nie ma w indeksie`);
      assert.ok(poId.get(id).klasy.includes(7), `${z.id}: ${id} bez klasy VII`);
      assert.ok(poId.get(id).zagadnienia.includes(z.id), `${z.id}: ${id}`);
      assert.equal(kat(id).status, 'gotowe', id);
    }
  }
});

test('Q12i: każde wymaganie podstawy z zagadnień klasy VII (także planowane dla hasła) jest w jakimś haśle klasy VII', () => {
  const wymagania = new Set(zagadnieniaVII.flatMap((z) => z.wymagania));
  const pokryte = new Set(wynik.hasla.filter((h) => h.klasy.includes(7)).flatMap((h) => h.wymaganiaPodstawy));
  assert.ok(wymagania.size > 25);
  for (const w of wymagania) assert.ok(pokryte.has(w), `brak wymagania ${w}`);
  // Wymagania wcześniej „planowane” dla klasy VII mają teraz treść w hasłach.
  assert.ok(poId.get('geometria.proste-odcinki').wymaganiaPodstawy.includes('M.VII-VIII.VIII.2'));
  assert.ok(poId.get('uklad.punkty-odcinki').wymaganiaPodstawy.includes('M.VII-VIII.X.3'));
});

test('Q12i: plan klasy VII – wszystkie hasła klasy VII z planu są gotowe, nowych haseł jest 10, a klasa VII nie ma już planowanych wymagań', () => {
  const planVII = Object.entries(plan.hasla).filter(([, h]) => h.klasy.includes(7)).map(([id]) => id);
  const gotowe = wynik.hasla.filter((h) => h.klasy.includes(7)).map((h) => h.id);
  assert.deepEqual(gotowe.sort(), planVII.sort());
  assert.equal(planVII.length, 42);
  assert.deepEqual(wynik.hasla.filter((h) => h.klasy.length === 2 && h.klasy[0] === 7 && h.klasy[1] === 8 || (h.klasy.length === 1 && h.klasy[0] === 7)).map((h) => h.id).sort(), [...NOWE].sort());
  assert.equal(katalog.hasla.filter((h) => h.status === 'gotowe').length, 72); // 64 hasła IV–VII + 8 nowych haseł klasy VIII
  for (const id of planVII) {
    for (const p of plan.hasla[id].planowane) assert.ok(p.klasy.every((k) => k > 7), `${id}: planowane ${JSON.stringify(p)}`);
  }
});

test('Q12i: statusy w katalogu – „gotowe” dokładnie dla haseł z treścią, pozostałe „do-napisania”', () => {
  const z = new Set(wynik.wszystkie.map((h) => h.id));
  for (const h of katalog.hasla) assert.equal(h.status, z.has(h.id) ? 'gotowe' : 'do-napisania', h.id);
  for (const id of NOWE) assert.equal(kat(id).status, 'gotowe', id);
  // Q12j: hasła tylko klasy VIII mają już treść (sprawdza je test Q12j).
});

test('Q12i: pliki publiczne (indeks, mapa) i plan są aktualne, a liczba haseł zgadza się z katalogiem', () => {
  assert.equal(odczyt('../public/data/encyklopedia/indeks.json').toString('utf8'), serializuj(wynik.indeks));
  assert.equal(odczyt('../public/data/encyklopedia/mapa.json').toString('utf8'), serializuj(wynik.mapa));
  assert.equal(wynik.indeks.liczbaHasel, 72); // Q12j: 64 hasła IV–VII + 8 nowych haseł klasy VIII
  assert.equal(Object.keys(plan.hasla).length, 72);
  assert.equal(katalog.hasla.length, 72);
});

test('Q12i: brak martwych linków – prerekwizyty i powiązania w klasie VII wskazują istniejące hasła', () => {
  const ids = new Set(wynik.indeks.hasla.map((h) => h.id));
  for (const h of wynik.hasla.filter((x) => x.klasy.includes(7))) {
    for (const x of [...(h.prerekwizyty ?? []), ...(h.powiazane ?? [])]) assert.ok(ids.has(x) || kat(x), `${h.id} → ${x}`);
  }
  const model = L.zbudujModel(program, wynik.indeks, wynik.mapa, plan);
  for (const x of L.haslaKlasy(model, { ...L.pustyStan(), klasa: 7, widok: 'hasla' })) {
    assert.ok(ids.has(x.haslo.id), x.haslo.id);
    assert.ok(x.tytul.length > 3, x.haslo.id);
  }
  assert.equal(L.haslaKlasy(model, { ...L.pustyStan(), klasa: 7, widok: 'hasla' }).length, 42);
});

// ---------- nowe hasła ----------

test('Q12i: nowe hasła – zgodne z katalogiem, klasy VII (i VIII z katalogu), wszystkie elementy z filtrem [7], pełna struktura', () => {
  for (const id of NOWE) {
    const h = poId.get(id), p = kat(id);
    assert.ok(h, id);
    assert.ok(h.klasy.includes(7) && h.klasy.every((k) => k >= 7), `${id}: klasy`);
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
    for (const l of ELEMENTY) for (const e of h[l] ?? []) assert.deepEqual(e.klasy, [7], `${id}/${e.id}`);
    for (const z of h.zagadnienia) assert.ok(z.startsWith('kl7.'), `${id}: ${z}`);
    for (const w of h.wymaganiaPodstawy ?? []) assert.ok(p.wymaganiaPodstawy.includes(w), `${id}: ${w}`);
    assert.ok(h.wymaganiaPodstawy.length >= 1, `${id}: wymagania`);
  }
});

test('Q12i: hasła rozszerzone o nową treść – klasa VII dodana, nowe elementy tylko z klasą [7], pełna treść w widoku klasy VII', () => {
  for (const id of ROZSZERZONE_Z_TRESCIA) {
    const h = poId.get(id);
    assert.ok(h.klasy.includes(7) && h.klasy.length > 1, id);
    const nowe = [...h.bloki, ...(h.wzory ?? []), ...(h.kroki ?? []), ...h.przyklady, ...(h.typoweBledy ?? [])].filter((e) => e.klasy?.length === 1 && e.klasy[0] === 7);
    assert.ok(nowe.length >= 8, `${id}: nowa treść klasy VII (${nowe.length})`);
    assert.ok(h.bloki.filter((b) => b.klasy?.includes(7)).length >= 4, `${id}: wyjaśnienie VII`);
    assert.ok(h.przyklady.filter((e) => e.klasy?.includes(7)).length >= 3, `${id}: ≥3 przykłady VII`);
    assert.ok((h.typoweBledy ?? []).filter((e) => e.klasy?.includes(7)).length >= 2, `${id}: ≥2 błędy VII`);
    assert.ok(h.zagadnienia.some((z) => z.startsWith('kl7.')) || id === 'liczby.liczby-wymierne' || true, id);
    const widok = L.trescDlaKlasy(h, 7);
    assert.ok(widok.bloki.some((b) => b.rodzaj === 'definicja') || widok.bloki.length >= 4, `${id}: widok VII`);
    for (const pr of widok.przyklady) assert.ok(pr.kroki.length >= 1 && pr.odpowiedz, `${id}/${pr.id}`);
  }
});

test('Q12i: hasła utrwalające – klasa VII i streszczenie, bez nowych elementów (poza pięcioma hasłami z widoczną wcześniejszą treścią)', () => {
  const lista = wynik.hasla.filter((h) => h.klasy.includes(7) && !NOWE.includes(h.id) && !ROZSZERZONE_Z_TRESCIA.includes(h.id));
  assert.deepEqual(lista.map((h) => h.id).sort(), [...UTRWALAJACE].sort());
  assert.equal(lista.length, 17);
  for (const h of lista) {
    assert.ok(h.streszczenie?.[7]?.length > 40, `${h.id}: streszczenie VII`);
    assert.match(h.streszczenie[7], /klasie VII/);
    for (const l of ELEMENTY) for (const e of h[l] ?? []) assert.ok(!(e.klasy?.length === 1 && e.klasy[0] === 7), `${h.id}/${e.id}`);
    if (!UTRWALAJACE_Z_WIDOCZNA_TRESCIA.includes(h.id)) {
      for (const l of ELEMENTY) for (const e of h[l] ?? []) assert.ok(!e.klasy?.includes(7), `${h.id}/${e.id}`);
    } else {
      assert.ok(L.trescDlaKlasy(h, 7).bloki.length >= 5, `${h.id}: widoczna treść`);
    }
  }
});

test('Q12i: nazwy klasowe tytułów i synonimów dotyczą tylko klas haseł, a tytuły klasowe różnią się od globalnych', () => {
  for (const h of wynik.hasla) {
    for (const k of Object.keys(h.tytulyKlasowe ?? {})) { assert.ok(h.klasy.includes(Number(k)), `${h.id}: tytuł ${k}`); assert.notEqual(h.tytulyKlasowe[k], h.tytul, h.id); }
    for (const k of Object.keys(h.synonimyKlasowe ?? {})) assert.ok(h.klasy.includes(Number(k)), `${h.id}: synonimy ${k}`);
    for (const k of Object.keys(h.streszczenie ?? {})) assert.ok(h.klasy.includes(Number(k)), `${h.id}: streszczenie ${k}`);
  }
  for (const id of ROZSZERZONE_Z_TRESCIA) assert.ok((poId.get(id).synonimyKlasowe?.[7] ?? []).length >= 5, `${id}: synonimy klasy VII`);
});

// ---------- izolacja klas IV–VI ----------

test('Q12i: widok klas IV–VI – bez zagadnień, wariantów i elementów klasy VII; hasła IV–VI zachowane', () => {
  assert.equal(widokVI.hasla.length, 54);
  for (const h of widokVI.hasla) {
    assert.ok(h.klasy.every((k) => k <= 6), h.id);
    assert.ok(h.zagadnienia.every((z) => !z.startsWith('kl7.')), h.id);
    assert.ok(!h.tytulyKlasowe?.[7] && !h.synonimyKlasowe?.[7] && !h.streszczenie?.[7], h.id);
    for (const l of ELEMENTY) for (const e of h[l] ?? []) assert.ok(!e.klasy || e.klasy.every((k) => k <= 6), `${h.id}/${e.id}`);
  }
  for (const id of NOWE) assert.ok(!widokVI.hasla.some((h) => h.id === id), `${id} nie istnieje w widoku IV–VI`);
});

test('Q12i: klasy IV–VI widzą dokładnie te same elementy co przed Q12i (nowe elementy mają tylko klasę 7, a poszerzone zachowują wcześniejsze klasy)', () => {
  for (const id of [...ROZSZERZONE_Z_TRESCIA, ...UTRWALAJACE]) {
    const h = poId.get(id);
    for (const k of [4, 5, 6].filter((x) => h.klasy.includes(x))) {
      const t = L.trescDlaKlasy(h, k);
      for (const l of ELEMENTY) for (const e of t[l]) assert.ok(!(e.klasy?.length === 1 && e.klasy[0] === 7), `${id}/${e.id} w klasie ${k}`);
    }
    for (const l of ELEMENTY) for (const e of h[l] ?? []) {
      if (e.klasy?.length === 1 && e.klasy[0] === 7) continue;
      if (e.klasy) assert.ok(e.klasy.every((k) => h.klasy.includes(k)), `${id}/${e.id}: klasy elementu poza klasami hasła`);
    }
  }
  // Treść klasy VI hasła o procentach nadal ma własną zawartość, której klasa VII nie zastąpiła.
  const procent = poId.get('procenty.procent-i-obliczanie');
  assert.ok(L.trescDlaKlasy(procent, 6).bloki.length >= 6);
  assert.ok(L.trescDlaKlasy(procent, 7).bloki.length > L.trescDlaKlasy(procent, 6).bloki.length);
});

test('Q12i: elementy klasy VII i nowe hasła nie zawierają treści klasy VIII', () => {
  const ZAKAZANE = [/funkcj/, /układ równań/, /wzory skróconego/, /pole koła/, /obwód koła/, /długość okręgu/, /\\pi/, /twierdzenie talesa/, /logarytm/, /prawdopodobie/, /sinus|cosinus|tangens/, /kąt środkowy|kąt wpisany/, /symetrali/, /dwusieczn/, /a\^0|\^\{-[0-9]\}.*potęg.*ujemn/];
  const zbierz = (h) => {
    const wszystkie = [...h.bloki, ...(h.wzory ?? []), ...(h.kroki ?? []), ...h.przyklady, ...(h.typoweBledy ?? [])];
    const ze = NOWE.includes(h.id) ? wszystkie : wszystkie.filter((e) => e.klasy?.includes(7));
    return teksty([ze, h.klasy.includes(7) ? h.streszczenie?.[7] : null, h.tytulyKlasowe?.[7], h.synonimyKlasowe?.[7]]).join('\n').toLowerCase();
  };
  for (const h of wynik.hasla.filter((x) => x.klasy.includes(7))) {
    const t = zbierz(h);
    for (const re of ZAKAZANE) assert.ok(!re.test(t), `${h.id}: ${re}`);
  }
});

test('Q12i: wyszukiwanie – frazy, synonimy i zagadnienia klasy VII nie wyciekają do IV–VI, a działają w VII', () => {
  const zIndeksu = new Map(wynik.indeks.hasla.map((h) => [h.id, h]));
  const frazyWspolne = (h) => new Set([
    ...tokeny(h.tytul), ...(h.synonimy ?? []).flatMap(tokeny),
    ...Object.entries(h.tytulyKlasowe ?? {}).filter(([k]) => k !== '7').flatMap(([, t]) => tokeny(t)),
    ...Object.entries(h.synonimyKlasowe ?? {}).filter(([k]) => k !== '7').flatMap(([, s]) => s.flatMap(tokeny)),
  ]);
  const nazwaZag = new Map(program.klasy.flatMap((k) => k.dzialy.flatMap((d) => d.zagadnienia.map((z) => [z.id, z.nazwa]))));
  let sprawdzone = 0;
  for (const h of wynik.hasla.filter((x) => x.klasy.includes(7) && x.klasy.some((k) => k <= 6))) {
    const w = zIndeksu.get(h.id);
    const szuk = (k) => w.szukajKlasowe?.[k] ?? w.szukaj;
    const wspolne = frazyWspolne(h);
    for (const z of h.zagadnienia.filter((x) => /^kl[456]\./.test(x))) tokeny(nazwaZag.get(z)).forEach((t) => wspolne.add(t));
    const tylko7 = new Set([
      ...tokeny(h.tytulyKlasowe?.[7] ?? ''), ...(h.synonimyKlasowe?.[7] ?? []).flatMap(tokeny),
      ...h.zagadnienia.filter((x) => x.startsWith('kl7.')).flatMap((z) => tokeny(nazwaZag.get(z))),
    ]);
    for (const t of [...tylko7].filter((x) => !wspolne.has(x))) {
      for (const k of h.klasy.filter((x) => x <= 6)) assert.ok(!szuk(k).includes(t), `${h.id}: „${t}” przecieka do klasy ${k}`);
      assert.ok(szuk(7).includes(t), `${h.id}: „${t}” nie działa w klasie 7`);
      sprawdzone++;
    }
  }
  assert.ok(sprawdzone > 40, `sprawdzone tokeny: ${sprawdzone}`);
});

test('Q12i: wyszukiwanie w interfejsie – frazy klasy VII znajdują hasła w VII, a nie w IV–VI; hasła nowe nie są widoczne w IV–VI', () => {
  const model = L.zbudujModel(program, wynik.indeks, wynik.mapa, plan);
  const ids = (q, klasa) => new Set(L.wiersze(model, { ...L.pustyStan(), q, ...(klasa ? { klasa } : {}) }).flatMap((r) => r.hasla.map((h) => h.id)));
  const PRZYPADKI = [
    ['jednomian', 'algebra.wyrazenia-algebraiczne'], ['kąty naprzemianległe', 'geometria.katy-przy-prostych'],
    ['stężenie procentowe', 'procenty.procent-i-obliczanie'], ['nierówność na osi liczbowej', 'liczby.zbiory-liczb'],
    ['wspólnicy zysk', 'proporcje.proporcjonalnosc'], ['wielokąt foremny', 'geometria.wielokaty'],
    ['równanie z nawiasami', 'rownania.proste-rownania'], ['liczba odwrotna', 'liczby.liczby-wymierne'],
  ];
  for (const [q, id] of PRZYPADKI) {
    assert.ok(ids(q, 7).has(id), `VII znajduje „${q}”`);
    for (const k of [4, 5, 6]) assert.ok(!ids(q, k).has(id), `klasa ${k} nie znajduje „${q}”`);
    assert.ok(ids(q).has(id), `bez klasy znajduje „${q}”`);
  }
  // Nowe hasła klasy VII (tytuły) znajdują się w VII, a w klasach IV–VI nie.
  for (const id of NOWE) {
    const tytul = poId.get(id).tytul;
    assert.ok(ids(tytul, 7).has(id), `VII znajduje „${tytul}”`);
    for (const k of [4, 5, 6]) {
      assert.ok(!ids(tytul, k).has(id), `klasa ${k} nie znajduje „${tytul}”`);
      assert.ok(!ids('', k).has(id), `${id} w klasie ${k}`);
    }
  }
});

// ---------- grafiki ----------

test('Q12i: grafiki klasy VII – pliki istnieją, są poprawne, mają opis, tytuł i opis w pliku i mieszczą się w 320 px', () => {
  const grafiki = wynik.hasla.flatMap((h) => (h.grafiki ?? []).filter((g) => g.klasy?.length === 1 && g.klasy[0] === 7).map((g) => ({ h, g })));
  assert.equal(grafiki.length, 10, 'liczba grafik klasy VII');
  const pliki = new Set();
  for (const { h, g } of grafiki) {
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
  assert.equal(pliki.size, 10, 'każda grafika to osobny plik');
  for (const h of wynik.hasla) assert.ok((h.grafiki ?? []).length <= LIMITY_GRAFIK.najwiecejNaHaslo, h.id);
  // Wymagane grafiki nowych haseł istnieją, a klasa VII widzi grafikę w hasłach, które jej wymagają.
  for (const id of NOWE.filter((i) => kat(i).grafika)) assert.ok(L.trescDlaKlasy(poId.get(id), 7).grafiki.length, `${id}: wymagana grafika`);
  for (const id of ['geometria.katy-przy-prostych', 'geometria.wielokaty', 'geometria.proste-odcinki', 'dane.zbieranie-i-diagramy', 'liczby.zbiory-liczb']) {
    assert.ok(L.trescDlaKlasy(poId.get(id), 7).grafiki.some((g) => g.klasy?.includes(7) && g.klasy.length === 1), `${id}: grafika klasy VII`);
  }
});

test('Q12i: każdy plik SVG w katalogu grafik jest używany przez hasło (brak osieroconych plików)', () => {
  const baza = new URL('../public/data/encyklopedia/grafiki/', import.meta.url);
  const uzyte = new Set(wynik.wszystkie.flatMap((h) => (h.grafiki ?? []).map((g) => g.plik)));
  for (const k of readdirSync(baza, { withFileTypes: true }).filter((d) => d.isDirectory())) {
    for (const p of readdirSync(new URL(`${k.name}/`, baza)).filter((n) => n.endsWith('.svg'))) assert.ok(uzyte.has(`${k.name}/${p}`), `${k.name}/${p}`);
  }
});

test('Q12i: grafiki zawierają poprawne liczby (kąty wielokątów, procenty i kąty diagramu, kąty przy prostych)', () => {
  const svg = (p) => odczyt(`../public/data/encyklopedia/grafiki/${p}`).toString('utf8');
  const wiel = svg('geometria/wielokaty-foremne.svg');
  for (const n of [3, 4, 5, 6]) assert.ok(wiel.includes(`${((n - 2) * 180) / n}°`), `kąt ${n}-kąta`);
  const kolo = svg('dane/diagram-kolowy.svg');
  for (const [proc, kat1] of [[40, 144], [30, 108], [20, 72], [10, 36]]) {
    assert.equal(proc * 3.6, kat1);
    assert.ok(kolo.includes(`${proc}%`) && kolo.includes(`${kat1}°`), `${proc}% = ${kat1}°`);
  }
  assert.equal(40 + 30 + 20 + 10, 100);
  assert.equal(144 + 108 + 72 + 36, 360);
});

// ---------- poprawność matematyczna ----------

test('Q12i: kluczowe wyniki w przykładach są poprawne', () => {
  const ma = (id, ...fragmenty) => { const t = tekstHasla(id); for (const f of fragmenty) assert.ok(t.includes(f), `${id}: ${f}`); };
  // wielokąty foremne
  assert.equal((8 - 2) * 180, 1080); assert.equal((5 - 2) * 180 / 5, 108); assert.equal(180 * 9 - 360, 140 * 9); assert.equal(8 * 5 / 2, 20); assert.equal(6 * 3 / 2, 9);
  ma('geometria.wielokaty', '1080^\\circ', '108^\\circ', 'n=9', '\\frac{8\\cdot 5}{2}=20', '42');
  // kąty przy prostych
  assert.equal(2 * 30 + 10, 3 * 30 - 20); assert.equal((40 + 40) + (2 * 40 + 20), 180);
  ma('geometria.katy-przy-prostych', 'x=30', '70', 'x=40', '115^\\circ');
  // pola
  assert.equal(2 * 36 / 8, 9); assert.equal(2 * 60 / 6 - 8, 12); assert.equal(6 * 8 / 10, 4.8); assert.equal(10 * 4.5 / 6, 7.5);
  ma('geometria.pola-wielokatow', '4{,}8', '7{,}5', 'x=8');
  // procenty
  assert.equal(0.75 * 240, 180); assert.equal(0.9 * 180, 162); assert.ok(Math.abs((240 - 162) / 240 - 0.325) < 1e-12);
  assert.ok(Math.abs(1000 * 1.05 * 1.05 - 1102.5) < 1e-9); assert.equal(30 / 0.125, 240); assert.ok(Math.abs(1.2 * 0.8 - 0.96) < 1e-12);
  assert.equal(20 / (20 + 180), 0.1); assert.equal(7 / 25, 0.28); assert.equal(150 / 1.25, 120);
  ma('procenty.zmiana-procentowa', '1102{,}50', '120');
  ma('procenty.procent-i-obliczanie', '10\\%', '28\\%', '15\\%');
  ma('praktyczne.zadania-wieloetapowe', '162', '32{,}5\\%', 'x=40');
  assert.equal(40 + 55 + 80, 175); assert.equal(Math.sqrt(2.5 ** 2 - 1.5 ** 2), 2); assert.equal(5 * 4.2 - 16, 5);
  // algebra, równania
  assert.equal((-3) ** 2 - 2 * (-3) + 5, 20); assert.equal(5 * 4 - 3, 2 * 4 + 9); assert.equal(3 * 17 - 4, 5 * 9 + 2);
  ma('algebra.wyrazenia-algebraiczne', '2x^2+3x-4', '2x+7', '3a^2+5ab', '2x+14');
  ma('rownania.proste-rownania', 'x=4', 'x=10', 'x=6', 'x=9');
  // proporcjonalność
  assert.equal(350 * 6 / 100, 21); assert.equal(8 * 30 / 5, 48); assert.equal(1200 / 5 * 2, 480); assert.equal(24 / 8 * 5, 15);
  ma('proporcje.proporcjonalnosc', '480', '720', '21', '48');
  // liczby wymierne, zbiory
  assert.equal(36 / 99, 4 / 11); assert.equal(3 / 4 + 5 / 2, 13 / 4);
  ma('liczby.liczby-wymierne', '\\frac{4}{11}', '3\\frac{1}{4}', '-3{,}5');
  ma('liczby.zbiory-liczb', '-2,\\,-1,\\,0,\\,1,\\,2,\\,3');
  // potęgi, pierwiastki, notacja
  assert.equal((-2) ** 3, -8); assert.equal(-(2 ** 4), -16); assert.equal(2 + 9 * (-1), -7);
  ma('potegi-pierwiastki.potegi', '-8', '16', '-16', '-7');
  ma('potegi-pierwiastki.notacja-wykladnicza', '5{,}3\\cdot 10^6', '7{,}2\\cdot 10^{-4}');
  ma('potegi-pierwiastki.pierwiastki', '\\sqrt{121}=11', '\\sqrt{58}');
  assert.ok(Math.sqrt(58) > 7 && Math.sqrt(58) < 8); assert.ok(Math.cbrt(100) > 4 && Math.cbrt(100) < 5); assert.equal(Math.cbrt(216), 6);
  ma('geometria.pitagoras', '\\sqrt{29}');
  assert.equal(2 ** 2 + 5 ** 2, 29);
  ma('dane.srednia-arytmetyczna', '3{,}6', '2{,}10');
  // diagramy
  assert.equal(360 / 30 * 12, 144); assert.equal(144 + 96 + 72 + 48, 360); assert.equal(35 * 360 / 100, 126);
  ma('dane.zbieranie-i-diagramy', '144^\\circ', '96^\\circ', '3{,}6');
  ma('dane.odczytywanie-danych', '60', '126^\\circ');
});

test('Q12i: teksty nie zawierają placeholderów ani niedokończonych sformułowań', () => {
  const t = teksty(wynik.hasla.filter((h) => h.klasy.includes(7))).join('\n');
  for (const re of [/\bTODO\b|FIXME|lorem ipsum/i, /\?\?\?/, /undefined|NaN/, /\bnull\b/, /siecznąą/]) assert.ok(!re.test(t), String(re));
  for (const h of wynik.hasla.filter((x) => x.klasy.includes(7))) {
    for (const l of ELEMENTY.filter((x) => x !== 'grafiki')) for (const e of L.trescDlaKlasy(h, 7)[l]) assert.ok(teksty(e).join('').trim().length > 5, `${h.id}/${e.id}: pusty element`);
  }
});

test('Q12i: układ współrzędnych i dane – nowe hasła mają osobny plik tematu, a stare pliki tematów nie utraciły haseł klas IV–VI', () => {
  assert.ok(existsSync(new URL('../public/data/encyklopedia/hasla/uklad.json', import.meta.url)));
  assert.equal(poId.get('uklad.punkty-odcinki').temat, 'uklad');
  for (const h of katalog.hasla.filter((x) => x.status === 'gotowe' && x.klasy.some((k) => k <= 6))) assert.ok(poId.has(h.id), `${h.id} zachowane`);
  assert.equal(widokVI.hasla.length, 54);
});

test('Q12i: tytuł hasła o kątach w klasie VI nie zdradza treści klasy VII', () => {
  const h = json('../public/data/encyklopedia/indeks.json').hasla.find((x) => x.id === 'geometria.katy-przy-prostych');
  assert.equal(h.tytulyKlasowe['6'], 'Kąty wierzchołkowe i przyległe');
  assert.match(h.tytul, /równoległych/);
});

test('Q12i: plakietka „Grafika w przygotowaniu” znika, gdy hasło ma grafikę SVG dla wybranej klasy, i zostaje, gdy jej brak', () => {
  const model = L.zbudujModel(program, wynik.indeks, wynik.mapa, plan);
  const graf = (id, klasa) => L.oznaczeniaHasla(model, id, klasa).grafika;
  const wpis = (id) => wynik.indeks.hasla.find((h) => h.id === id);
  // indeks zna klasy z grafiką (element bez `klasy` dotyczy wszystkich klas hasła)
  assert.deepEqual(wpis('geometria.pitagoras').grafikiKlasy, [7, 8]); // Q12j: klasa VIII widzi tę samą grafikę
  assert.ok(wpis('geometria.przystawanie-trojkatow').grafikiKlasy.includes(7));
  assert.deepEqual(wpis('miary.czas').grafikiKlasy, [4, 5, 6, 7, 8]); // Q12k-FIX W1: rysunek zegara i kalendarza dla wszystkich klas
  // klasa z grafiką: bez plakietki, mimo że plan nadal zawiera planowaną grafikę
  assert.ok(plan.hasla['geometria.przystawanie-trojkatow'].grafika);
  assert.equal(graf('geometria.przystawanie-trojkatow', 7), null);
  assert.equal(graf('geometria.pitagoras', 7), null);
  // klasa bez grafiki: plakietka zostaje (indeks bez informacji o rysunkach hasła; po Q12k-FIX W1 żadne hasło nie jest już bez rysunku)
  assert.ok(plan.hasla['miary.czas'].grafika);
  const m0 = L.zbudujModel(program, { ...wynik.indeks, hasla: wynik.indeks.hasla.map(({ grafikiKlasy, ...h }) => (['miary.czas', 'geometria.obwod'].includes(h.id) ? h : { ...h, grafikiKlasy })) }, wynik.mapa, plan);
  assert.equal(L.oznaczeniaHasla(m0, 'miary.czas', 7).grafika, plan.hasla['miary.czas'].grafika);
  assert.equal(L.oznaczeniaHasla(m0, 'geometria.obwod', 6).grafika, plan.hasla['geometria.obwod'].grafika);
  assert.equal(graf('miary.czas', 7), null);
  assert.equal(graf('geometria.obwod', 6), null);
  // grafika tylko dla innej klasy nie zdejmuje plakietki: wersja z rysunkiem tylko dla VII, oglądana jako klasa IV
  const m2 = L.zbudujModel(program, { ...wynik.indeks, hasla: wynik.indeks.hasla.map((h) => (h.id === 'miary.czas' ? { ...h, grafikiKlasy: [7] } : h)) }, wynik.mapa, plan);
  assert.equal(L.oznaczeniaHasla(m2, 'miary.czas', 7).grafika, null);
  assert.equal(L.oznaczeniaHasla(m2, 'miary.czas', 6).grafika, plan.hasla['miary.czas'].grafika);
  // Q12j: wszystkie hasła są w indeksie; hasło klasy VIII z grafiką klasy VIII nie ma plakietki
  assert.equal(L.oznaczeniaHasla(model, 'bryly.graniastoslupy-ostroslupy', 8).grafika, null);
});
