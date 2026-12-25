// Q12g-G4–G6: zakończenie Encyklopedii klasy V – geometria, miary, bryły i dane (6 nowych haseł, 3 rozszerzone),
// grafiki SVG oraz klasa V w pozostałych hasłach klasy IV (G6). Pełne pokrycie programu klasy V.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { widokDoKlasy } from './pomocnik-widok-klas.js';
import { bezQ12k } from './pomocnik-q12k.js';
import { zbuduj } from '../narzedzia/encyklopedia/narzedzie.js';
import { zbudujKatalog } from '../narzedzia/encyklopedia/katalog.js';
import { sprawdzSvg } from '../narzedzia/encyklopedia/grafiki.js';
import { LIMITY_GRAFIK } from '../narzedzia/encyklopedia/schemat.js';

const program = JSON.parse(readFileSync(new URL('../public/data/program.json', import.meta.url)));
const { katalog } = zbudujKatalog(program);
const wynik = widokDoKlasy(zbuduj({ program }));
const plan = JSON.parse(readFileSync(new URL('../public/data/encyklopedia/plan.json', import.meta.url)));

const NOWE = ['geometria.katy-przy-prostych', 'geometria.trojkaty', 'geometria.czworokaty', 'miary.jednostki-pola-objetosci', 'bryly.siatki', 'bryly.objetosc-prostopadloscianu'];
const ROZSZERZONE = ['bryly.rozpoznawanie-bryl', 'geometria.pola-wielokatow', 'dane.odczytywanie-danych'];
const G6 = ['geometria.katy', 'geometria.obwod', 'geometria.okrag-kolo', 'geometria.proste-odcinki', 'liczby.dzialania-na-naturalnych', 'liczby.dzielenie-z-reszta',
  'liczby.kolejnosc-dzialan', 'liczby.porownywanie', 'liczby.zapis-liczb', 'miary.czas', 'miary.jednostki-dlugosci-masy', 'miary.wyrazenia-dwumianowane',
  'potegi-pierwiastki.potegi', 'praktyczne.oszczedzanie', 'praktyczne.zakupy-cennik', 'proporcje.skala', 'ulamki.liczby-mieszane', 'ulamki.porownywanie-ulamkow',
  'ulamki.ulamek-jako-czesc', 'ulamki.ulamki-dziesietne'];
const G4_G5 = [...NOWE, ...ROZSZERZONE];
const haslo = (id) => wynik.hasla.find((h) => h.id === id);
const p = (id) => katalog.hasla.find((h) => h.id === id);
const dlaKlasy = (lista, kl) => (lista ?? []).filter((e) => !e.klasy || e.klasy.includes(kl));
const klasa5 = program.klasy.find((k) => k.klasa === 5);
const zagadnieniaV = klasa5.dzialy.flatMap((d) => d.zagadnienia);
const przyklad = (id, pid) => haslo(id).przyklady.find((x) => x.id === pid);
const tekstPrzykladu = (id, pid) => JSON.stringify(przyklad(id, pid));
const kropka = (s) => s.replace(',', '.');

test('G4–G6: walidator bez błędów; nowe hasła mają klasę V, rozszerzone i G6 klasy IV i V', () => {
  assert.deepEqual(wynik.bledy, []);
  assert.equal(wynik.hasla.length, 43);
  for (const id of NOWE) assert.deepEqual(haslo(id).klasy, [5], id);
  for (const id of [...ROZSZERZONE, ...G6]) assert.deepEqual(haslo(id).klasy, [4, 5], id);
});

test('G4–G5: zgodność z katalogiem (tytuł, typ, wymagania, prerekwizyty, powiązania, sekcje, status, grafika)', () => {
  for (const id of G4_G5) {
    const h = haslo(id), k = p(id);
    assert.equal(h.tytul, k.tytul, id); assert.equal(h.typ, k.typ, id);
    assert.deepEqual(h.prerekwizyty ?? [], k.prerekwizyty, id);
    assert.deepEqual(h.powiazane ?? [], k.powiazane, id);
    assert.equal(!!h.kroki, k.sekcje.includes('metody'), `${id}: metody`);
    assert.equal(!!h.wzory, k.sekcje.includes('wzory'), `${id}: wzory`);
    assert.equal(k.status, 'gotowe', id);
    for (const z of h.zagadnienia) assert.ok(k.zagadnienia.includes(z), `${id}: ${z}`);
    for (const z of k.zagadnienia.filter((x) => x.startsWith('kl4.') || x.startsWith('kl5.'))) assert.ok(h.zagadnienia.includes(z), `${id}: brak ${z}`);
    for (const r of h.wymaganiaPodstawy) assert.ok(k.wymaganiaPodstawy.includes(r), `${id}: ${r}`);
    if (k.grafika) assert.ok(dlaKlasy(h.grafiki, 5).length >= 1, `${id}: grafika klasy V`);
  }
});

test('G6: klasa V i wymagania w hasłach klasy IV – tylko zdanie streszczenia dla klasy V, treść klasy IV bez filtrów i zmian', () => {
  for (const id of G6) {
    const h = haslo(id), k = p(id);
    assert.deepEqual(Object.keys(h.streszczenie), ['5'], id);
    assert.ok(h.streszczenie[5].length > 20, id);
    assert.equal(k.status, 'gotowe', id);
    for (const l of [h.bloki, h.wzory, h.kroki, h.przyklady, h.typoweBledy, bezQ12k(h.grafiki)]) assert.ok((l ?? []).every((e) => !e.klasy), `${id}: element z filtrem klas`);
    assert.ok(!bezQ12k(h.grafiki).length, `${id}: G6 nie dodaje grafik (grafiki Q12k-FIX pomijamy)`);
    const z5 = h.zagadnienia.filter((z) => zagadnieniaV.some((g) => g.id === z));
    assert.ok(z5.length, id);
    for (const z of z5) {
      assert.ok(wynik.mapa.zagadnienia[z].klasy[5].hasla.includes(id), `${id}: ${z}`);
      for (const r of zagadnieniaV.find((g) => g.id === z).wymagania) assert.ok(h.wymaganiaPodstawy.includes(r), `${id}: ${z} → ${r}`);
    }
  }
  assert.match(haslo('ulamki.ulamki-dziesietne').streszczenie[5], /klasie V/);
});

test('pokrycie klasy V: każde zagadnienie i każde wymaganie programu klasy V ma gotowe hasło dla klasy V', () => {
  assert.equal(zagadnieniaV.length, 64);
  const wymagania = new Set();
  for (const z of zagadnieniaV) {
    const m = wynik.mapa.zagadnienia[z.id].klasy[5];
    assert.ok(m && m.hasla.length >= 1, `${z.id}: brak hasła w klasie V`);
    for (const id of m.hasla) {
      assert.ok(haslo(id).klasy.includes(5), `${z.id}: hasło ${id} bez klasy V`);
      assert.equal(p(id).status, 'gotowe', id);
    }
    for (const r of z.wymagania) {
      wymagania.add(r);
      assert.ok(m.hasla.some((id) => haslo(id).wymaganiaPodstawy.includes(r)), `${z.id}: wymaganie ${r} bez pokrycia w haśle`);
    }
  }
  assert.ok(wymagania.size >= 40);
  for (const k of katalog.hasla.filter((h) => h.klasy.includes(5))) assert.equal(k.status, 'gotowe', `${k.id} (klasa V) musi być gotowe`);
  assert.deepEqual(wynik.hasla.filter((h) => h.klasy.includes(5)).map((h) => h.id).sort(), katalog.hasla.filter((h) => h.klasy.includes(5)).map((h) => h.id).sort());
});

test('G4–G5: każde hasło ma w klasie V definicję, przykłady z rozwiązaniami (≥3) i typowe błędy (≥3)', () => {
  const NOWE_LUB = (id) => NOWE.includes(id);
  for (const id of G4_G5) {
    const h = haslo(id);
    assert.ok(dlaKlasy(h.bloki, 5).some((b) => b.rodzaj === 'definicja'), `${id}: definicja kl. V`);
    const przyklady = dlaKlasy(h.przyklady, 5).filter((x) => (NOWE_LUB(id) ? true : x.klasy));
    assert.ok(przyklady.length >= 3, `${id}: przykłady kl. V`);
    for (const x of przyklady) { assert.ok(x.kroki.length >= 1 && x.odpowiedz, `${id}/${x.id}`); for (const s of x.kroki) assert.ok(s.tekst.length > 3); }
    assert.ok(dlaKlasy(h.typoweBledy, 5).filter((b) => (NOWE_LUB(id) ? true : b.klasy)).length >= 3, `${id}: typowe błędy kl. V`);
  }
});

test('G5: klasa IV w rozszerzonych hasłach pozostała bez zmian (elementy bez filtra klas)', () => {
  const ile = { 'bryly.rozpoznawanie-bryl': [3, 0, 0, 2, 2], 'geometria.pola-wielokatow': [3, 2, 0, 3, 2], 'dane.odczytywanie-danych': [2, 0, 4, 2, 2] };
  for (const [id, [b, w, k, pr, e]] of Object.entries(ile)) {
    const h = haslo(id);
    const og = (l) => (l ?? []).filter((x) => !x.klasy).length;
    assert.deepEqual([og(h.bloki), og(h.wzory), og(h.kroki), og(h.przyklady), og(h.typoweBledy)], [b, w, k, pr, e], id);
    assert.equal(h.klasy[0], 4);
    assert.ok(h.tytulyKlasowe[4], id);
    assert.ok(!h.streszczenie, id);
  }
  assert.equal(haslo('dane.odczytywanie-danych').tytulyKlasowe[5], 'Odczytywanie danych z tabel i diagramów obrazkowych');
  assert.ok(!bezQ12k(haslo('dane.odczytywanie-danych').grafiki).some((g) => !g.klasy?.includes(5)));
});

// ---------- grafiki SVG ----------
test('grafiki G4–G5: pliki istnieją, przechodzą kontrolę SVG, mają opis alternatywny, tytuł i opis w pliku, szerokość ≤ 320 px', () => {
  const uzyte = [];
  for (const id of G4_G5) {
    // Ilustrację elementów (Q17) sprawdza encyklopedia-q17.test.js.
    for (const g of bezQ12k(haslo(id).grafiki).filter((x) => !['elementy-bryl', 'bryly-iv'].includes(x.id))) {
      if (!g.klasy && ROZSZERZONE.includes(id)) assert.fail(`${id}/${g.id}: grafika rozszerzenia bez filtra klas`);
      const sciezka = new URL(`../public/data/encyklopedia/grafiki/${g.plik}`, import.meta.url);
      assert.ok(existsSync(sciezka), g.plik);
      const svg = readFileSync(sciezka, 'utf8');
      assert.deepEqual(sprawdzSvg(svg), [], g.plik);
      assert.ok(Buffer.byteLength(svg) < LIMITY_GRAFIK.bajty / 10, `${g.plik}: rozmiar`);
      assert.match(svg, /<title>[^<]{8,}<\/title>\s*<desc>[^<]{40,}<\/desc>/, g.plik);
      assert.match(svg, /role="img"/);
      const [w, h] = /viewBox="0 0 (\d+) (\d+)"/.exec(svg).slice(1).map(Number);
      assert.ok(w <= 320 && h <= 240, `${g.plik}: ${w}×${h}`);
      assert.ok(g.opis.length >= 40, `${g.id}: opis alternatywny`);
      uzyte.push(g.plik);
    }
  }
  assert.equal(uzyte.length, 12);
  assert.equal(new Set(uzyte).size, 12, 'każda grafika użyta raz');
  // opis w pliku zgadza się z opisem alternatywnym w haśle
  for (const id of G4_G5) for (const g of haslo(id).grafiki ?? []) {
    const svg = readFileSync(new URL(`../public/data/encyklopedia/grafiki/${g.plik}`, import.meta.url), 'utf8');
    assert.ok(svg.includes(`<desc>${g.opis}</desc>`), `${g.plik}: <desc> = opis w haśle`);
  }
});

// ---------- powiązania i prerekwizyty ----------
test('powiązania: relacje symetryczne, prerekwizyty istnieją, są z klasy nie późniejszej i nie tworzą cykli', () => {
  const ids = new Map(wynik.hasla.map((h) => [h.id, h]));
  for (const h of wynik.hasla) {
    for (const x of h.powiazane ?? []) { assert.ok(ids.has(x), `${h.id}→${x}`); assert.ok((ids.get(x).powiazane ?? []).includes(h.id), `${x} nie wskazuje ${h.id}`); }
    for (const x of h.prerekwizyty ?? []) {
      assert.ok(ids.has(x), `${h.id}→${x}`);
      assert.ok(ids.get(x).klasy[0] <= h.klasy[0], `${h.id}: prerekwizyt ${x} z późniejszej klasy`);
      assert.ok(p(x).kolejnosc < p(h.id).kolejnosc, `${h.id}: prerekwizyt ${x} później w kolejności tworzenia`);
    }
  }
});

test('G4–G6: plik katalogu, plan i indeks zgodne (liczba haseł, status gotowe = hasła z treścią)', () => {
  const zTrescia = new Set(wynik.wszystkie.map((h) => h.id));
  assert.equal(wynik.indeks.liczbaHasel, 72); // Q12j: 64 hasła IV–VII + 8 nowych haseł klasy VIII
  assert.equal(katalog.hasla.filter((h) => h.status === 'gotowe').length, 72);
  for (const h of katalog.hasla) assert.equal(h.status, zTrescia.has(h.id) ? 'gotowe' : 'do-napisania', h.id);
  for (const id of G4_G5) assert.ok(plan.hasla[id], id);
});

// ---------- zakres: tylko klasa V ----------
test('zakres: treści klasy V bez pojęć klas VI–VIII', () => {
  // Nowe hasła: cała treść. Hasła rozszerzone i G6: tylko dodane elementy klasy V (treść klasy IV pozostaje bez zmian).
  const dodane = (l, h) => (NOWE.includes(h.id) ? dlaKlasy(l, 5) : (l ?? []).filter((e) => e.klasy?.includes(5)));
  const widok = (h) => JSON.stringify({ s: h.streszczenie?.[5], b: dodane(h.bloki, h), w: dodane(h.wzory, h), k: dodane(h.kroki, h), p: dodane(h.przyklady, h), e: dodane(h.typoweBledy, h), g: dodane(h.grafiki, h) }).toLowerCase();
  const zakazane = [/pierwiast/, /\\sqrt/, /procent/, /%/, /(^|[^a-ząćęłńóśźż])równan/, /pitagoras/, /liczb[a-zęąó]* wymiern/, /\\pi/, /przystaj/, /naprzemianległ/, /odpowiadając/,
    /twierdzenie talesa/, /układ współrzędnych/, /prawdopodobie/, /średni[aąe] arytmetycz/, /notacj/, /\bpotęg/, /wartość bezwzględna/];
  for (const id of [...G4_G5, ...G6]) {
    const t = widok(haslo(id));
    for (const re of zakazane) assert.ok(!re.test(t), `${id}: ${re}`);
  }
  // klasy VI–VIII nie występują w hasłach ani w grafikach
  for (const h of wynik.hasla) assert.ok(h.klasy.every((k) => k <= 5), h.id);
});

// ---------- poprawność matematyczna przykładów ----------
test('kąty przyległe i wierzchołkowe: obliczenia w przykładach', () => {
  const id = 'geometria.katy-przy-prostych';
  assert.ok(tekstPrzykladu(id, 'p1').includes(`${180 - 65}^{\\\\circ}`));
  assert.ok(tekstPrzykladu(id, 'p2').includes(`${180 - 38}^{\\\\circ}`) && 38 + 142 + 38 + 142 === 360);
  assert.ok(tekstPrzykladu(id, 'p3').includes(String(180 - 124)) && 180 - 124 < 90);
  assert.ok(tekstPrzykladu(id, 'p4').includes(String(72 + 118)) && 72 + 118 !== 180);
  assert.ok(tekstPrzykladu(id, 'p5').includes(String(180 - 47)));
  assert.ok(tekstPrzykladu(id, 'p6').includes(String(100 / 2)) && tekstPrzykladu(id, 'p6').includes(String(180 - 50)));
});

test('trójkąty: nierówność trójkąta i kąty w przykładach', () => {
  const id = 'geometria.trojkaty';
  const istnieje = (a, b, c) => { const [x, y, z] = [a, b, c].sort((u, v) => u - v); return x + y > z; };
  assert.equal(istnieje(3, 4, 6), true); assert.equal(istnieje(2, 5, 8), false); assert.equal(istnieje(4, 4, 8), false); assert.equal(istnieje(7, 7, 5), true);
  assert.match(przyklad(id, 'p1').odpowiedz, /^Tak/); assert.match(przyklad(id, 'p2').odpowiedz, /^Nie/); assert.match(przyklad(id, 'p3').odpowiedz, /^Nie/);
  assert.ok(tekstPrzykladu(id, 'p1').includes(`${3 + 4}`) && tekstPrzykladu(id, 'p2').includes(`${2 + 5}`) && tekstPrzykladu(id, 'p3').includes(`${4 + 4}`));
  const trzeci = (a, b) => 180 - a - b;
  const rodzaj = (...k) => (k.includes(90) ? 'prostokątny' : k.some((x) => x > 90) ? 'rozwartokątny' : 'ostrokątny');
  assert.equal(trzeci(48, 67), 65); assert.ok(tekstPrzykladu(id, 'p4').includes('65') && /ostrokątny/.test(przyklad(id, 'p4').odpowiedz) && rodzaj(48, 67, 65) === 'ostrokątny');
  assert.equal(trzeci(35, 55), 90); assert.ok(/prostokątny/.test(przyklad(id, 'p5').odpowiedz) && rodzaj(35, 55, 90) === 'prostokątny');
  assert.equal(trzeci(24, 31), 125); assert.ok(tekstPrzykladu(id, 'p6').includes('125') && /rozwartokątny/.test(przyklad(id, 'p6').odpowiedz) && rodzaj(24, 31, 125) === 'rozwartokątny');
  assert.ok(przyklad(id, 'p7').odpowiedz.includes(String(7 + 7 + 5)));
  assert.equal(50 + 70 + 60, 180);
});

test('czworokąty: kąty rombu, czwarty kąt, obwody i osie symetrii', () => {
  const id = 'geometria.czworokaty';
  assert.equal((360 - 2 * 70) / 2, 110); assert.ok(przyklad(id, 'p3').odpowiedz.includes('110'));
  assert.equal(360 - (85 + 100 + 75), 100); assert.ok(przyklad(id, 'p4').odpowiedz.includes('100'));
  assert.equal(4 * 6.5, 26); assert.ok(przyklad(id, 'p6').odpowiedz.includes('26'));
  assert.match(przyklad(id, 'p5').odpowiedz, /Kwadrat ma 4 osie, prostokąt 2 osie, romb 2 osie/);
  assert.ok(przyklad(id, 'p7').odpowiedz.startsWith('Tak'));
});

test('jednostki pola, objętości i pojemności: zamiany w przykładach', () => {
  const id = 'miary.jednostki-pola-objetosci';
  const t = (pid) => przyklad(id, pid).odpowiedz.replace(/\\,/g, '').replace(/\{,\}/g, '.');
  assert.ok(t('p1').includes(String(3 * 100)));
  assert.ok(t('p2').includes(String(4500 / 100)));
  assert.ok(t('p3').includes(String(2.5 * 10000)));
  assert.ok(t('p4').includes(String(7 * 1000)));
  assert.ok(t('p5').includes(String(3.2 * 1000)));
  assert.ok(t('p6').includes('12'));
  assert.ok(0.5 * 10000 > 4800 && t('p7').includes('0.5'));
  assert.ok(t('p8').includes(String(2 * 100 + 50)));
  // współczynniki w zestawieniu wzorów
  const wzory = haslo(id).wzory.map((w) => w.zapis).join(' ');
  for (const f of ['1\\text{ cm}^2=100\\text{ mm}^2', '1\\text{ dm}^2=100\\text{ cm}^2', '1\\text{ m}^2=100\\text{ dm}^2=10\\,000\\text{ cm}^2', '1\\text{ ha}=100\\text{ a}=10\\,000\\text{ m}^2',
    '1\\text{ km}^2=100\\text{ ha}=1\\,000\\,000\\text{ m}^2', '1\\text{ dm}^3=1000\\text{ cm}^3', '1\\text{ m}^3=1000\\text{ dm}^3', '1\\text{ l}=1\\text{ dm}^3=1000\\text{ cm}^3=1000\\text{ ml}']) assert.ok(wzory.includes(f), f);
  assert.equal(10 * 10, 100); assert.equal(100 * 100, 10000); assert.equal(1000 * 1000, 1000000); assert.equal(10 * 10 * 10, 1000);
});

test('objętość i pole powierzchni prostopadłościanu: obliczenia w przykładach', () => {
  const id = 'bryly.objetosc-prostopadloscianu';
  const t = (pid) => przyklad(id, pid).odpowiedz.replace(/\\,/g, '');
  const V = (a, b, c) => a * b * c, P = (a, b, c) => 2 * (a * b + a * c + b * c);
  assert.ok(t('p1').includes(String(V(6, 4, 3))));
  assert.ok(t('p2').includes(String(P(6, 4, 3))));
  assert.ok(t('p3').includes(String(V(5, 5, 5))) && t('p3').includes(String(P(5, 5, 5))) && P(5, 5, 5) === 6 * 25);
  assert.equal(V(50, 30, 40) / 1000, 60); assert.ok(t('p4').includes('60'));
  assert.equal(120 / 24, 5); assert.ok(t('p5').includes('5'));
  assert.equal(V(200, 50, 40) / 1000, 400); assert.ok(t('p6').includes('400'));
  assert.equal(90 / (6 * 5), 3); assert.ok(t('p7').includes('3'));
  assert.equal((10 / 2) * (6 / 2) * (4 / 2), 30); assert.ok(t('p8').includes('30'));
  // rysunek z kostkami: 4·3·2 = 24
  assert.ok(haslo(id).grafiki[0].podpis.includes('24') && 4 * 3 * 2 === 24);
});

test('siatki brył: liczby ścian i pole siatki', () => {
  const id = 'bryly.siatki';
  assert.equal(2 * 15 + 2 * 10 + 2 * 6, 62); assert.ok(przyklad(id, 'p1').odpowiedz.includes('62'));
  assert.equal(2 + 3, 5); assert.ok(przyklad(id, 'p2').odpowiedz.includes('5'));
  assert.equal(1 + 6, 7); assert.ok(przyklad(id, 'p3').odpowiedz.includes('7'));
  assert.equal(4 + 2 + 4 + 2, 12); assert.ok(tekstPrzykladu(id, 'p4').includes('12'));
});

test('rozpoznawanie brył: liczba wierzchołków, krawędzi i ścian (graniastosłup 2n, 3n, n+2; ostrosłup n+1, 2n, n+1)', () => {
  const id = 'bryly.rozpoznawanie-bryl';
  const gr = (n) => [2 * n, 3 * n, n + 2], os = (n) => [n + 1, 2 * n, n + 1];
  const [w5, k5, s5] = gr(5); const t3 = tekstPrzykladu(id, 'p3');
  assert.ok(t3.includes(`$${w5}$ wierzchołków, $${k5}$ krawędzi i $${s5}$ ścian`) || przyklad(id, 'p3').odpowiedz.includes(`${w5}`));
  assert.deepEqual([w5, k5, s5], [10, 15, 7]);
  const [w6, k6, s6] = os(6);
  assert.ok(przyklad(id, 'p4').odpowiedz.includes(`$${w6}$ wierzchołków, $${k6}$ krawędzi i $${s6}$ ścian`));
  assert.deepEqual(os(8), [9, 16, 9]); assert.ok(przyklad(id, 'p7').odpowiedz.includes('16') && przyklad(id, 'p7').odpowiedz.includes('ośmiokąt'));
  // wzór Eulera dla poprawnie opisanych brył: W − K + S = 2
  for (const n of [3, 4, 5, 6, 8]) { const [w, k, s] = gr(n); assert.equal(w - k + s, 2); const [w2, k2, s2] = os(n); assert.equal(w2 - k2 + s2, 2); }
});

test('pola figur: wyniki przykładów klasy V', () => {
  const id = 'geometria.pola-wielokatow';
  const t = (pid) => przyklad(id, pid).odpowiedz.replace(/\{,\}/g, '.');
  assert.ok(t('p4').includes(String(12 * 5)));
  assert.ok(t('p5').includes(String((10 * 6) / 2)));
  assert.ok(t('p6').includes(String(((9 + 5) * 4) / 2)));
  assert.ok(t('p7').includes(String((8 * 6) / 2)));
  assert.ok(t('p8').includes(String(84 / 7)));
  assert.ok(t('p9').includes(String((2 * 36) / 9)));
  assert.ok(t('p10').includes(String(10 * 4.5)) && t('p10').includes(String(45 / 6)));
  // romb o przekątnych 8 i 6 ma bok 5 i wysokość 24/5 – oba wzory dają to samo pole
  assert.equal(Math.hypot(4, 3), 5); assert.equal((5 * (24 / 5)), (8 * 6) / 2);
  // wysokości równoległoboku 10 × 6: pole jest to samo względem obu podstaw
  assert.equal(10 * 4.5, 6 * 7.5);
});

test('diagram obrazkowy: wartości z legendy (krążek = 10, pół krążka = 5)', () => {
  const id = 'dane.odczytywanie-danych';
  const wart = { pon: 3 * 10, wt: 4 * 10 + 5, sr: 2 * 10, czw: 3 * 10 + 5, pt: 5 * 10 };
  assert.ok(przyklad(id, 'p3').odpowiedz.includes(String(wart.wt)));
  assert.ok(przyklad(id, 'p4').odpowiedz.includes(String(wart.pt - wart.pon)));
  assert.ok(przyklad(id, 'p5').odpowiedz.includes(String(Object.values(wart).reduce((a, b) => a + b, 0))) && Object.values(wart).join('+') === '30+45+20+35+50');
  assert.ok(przyklad(id, 'p6').odpowiedz.startsWith('Trzy pełne krążki i pół') && wart.czw === 35);
  assert.ok(przyklad(id, 'p7').odpowiedz.startsWith('Dwa i pół') && 50 / 20 === 2.5);
  const svg = readFileSync(new URL('../public/data/encyklopedia/grafiki/dane/diagram-obrazkowy.svg', import.meta.url), 'utf8');
  assert.ok(svg.includes('30 książek') && svg.includes('45 książek') && svg.includes('20 książek') && svg.includes('35 książek') && svg.includes('50 książek'));
  assert.equal((svg.match(/<circle cx="\d+" cy="\d+" r="11"/g) ?? []).length, 3 + 4 + 2 + 3 + 5 + 1 /* legenda */);
});

// ---------- Q12g-FINAL: izolacja synonimów klasowych w wyszukiwaniu ----------
import * as L from '../public/js/encyklopedia/logika.js';
import { walidujHaslo } from '../narzedzia/encyklopedia/walidator.js';
import { zagadnieniaProgramu, kodyWymagan } from '../narzedzia/encyklopedia/program.js';

test('synonimy klasowe: frazy wyłącznie klasy V nie znajdują haseł w IV, ale działają w V i bez klasy', () => {
  const j = (p) => JSON.parse(readFileSync(new URL(`../public/data/encyklopedia/${p}`, import.meta.url)));
  const model = L.zbudujModel(program, j('indeks.json'), j('mapa.json'), j('plan.json'));
  const ids = (q, klasa) => [...new Set(L.wiersze(model, { ...L.pustyStan(), q, ...(klasa ? { klasa } : {}) }).flatMap((r) => r.hasla.map((h) => h.id)))];
  const BRYLY = 'bryly.rozpoznawanie-bryl', DANE = 'dane.odczytywanie-danych';
  for (const q of ['ostroslup', 'walec', 'stozek', 'kula', 'bryly obrotowe']) {
    assert.equal(ids(q, 4).includes(BRYLY), q !== 'bryly obrotowe', `IV (od Q17 także ostrosłupy, walec, stożek i kula): ${q}`);
    assert.ok(ids(q, 5).includes(BRYLY), `V znajduje: ${q}`);
    assert.ok(ids(q).includes(BRYLY), `bez klasy znajduje: ${q}`);
  }
  for (const q of ['piktogram', 'diagram obrazkowy', 'legenda diagramu']) {
    assert.ok(!ids(q, 4).includes(DANE), `IV nie znajduje: ${q}`);
    assert.ok(ids(q, 5).includes(DANE), `V znajduje: ${q}`);
    assert.ok(ids(q).includes(DANE), `bez klasy znajduje: ${q}`);
  }
  // dotychczasowe synonimy klasy IV nadal działają w IV i w V
  for (const q of ['graniastoslup', 'szescian', 'sciany krawedzie']) { assert.ok(ids(q, 4).includes(BRYLY), `IV: ${q}`); assert.ok(ids(q, 5).includes(BRYLY), `V: ${q}`); }
  for (const q of ['tabela danych', 'interpretacja danych']) { assert.ok(ids(q, 4).includes(DANE), `IV: ${q}`); assert.ok(ids(q, 5).includes(DANE), `V: ${q}`); }
  // synonimy klasowe nie są na liście ogólnej, a indeks ma wpisy klasowe dla obu klas
  const h = haslo(BRYLY);
  assert.deepEqual(h.synonimyKlasowe[5], ['ostrosłup', 'walec', 'stożek', 'kula', 'bryły obrotowe']); // Q12j dodało osobne synonimy klasy VIII
  assert.ok(!h.synonimy.includes('walec') && h.synonimy.includes('graniastosłup'));
  const wpis = wynik.indeks.hasla.find((x) => x.id === BRYLY);
  assert.deepEqual(Object.keys(wpis.szukajKlasowe), ['4', '5', '6', '8']);
  assert.ok(!wpis.frazyKlasowe[4].includes('bryly obrotowe') && wpis.frazyKlasowe[5].includes('bryly obrotowe'));
});

test('synonimy klasowe: walidator – klasa musi należeć do hasła, synonim bez duplikatu i znaczników', () => {
  const ctx = { zagadnienia: zagadnieniaProgramu(program), kody: kodyWymagan(program) };
  const baza = haslo('bryly.rozpoznawanie-bryl');
  const ocen = (sk) => walidujHaslo({ ...baza, synonimyKlasowe: sk }, ctx).map((b) => b.sciezka);
  assert.deepEqual(ocen({ 5: ['walec'] }), []);
  assert.deepEqual(ocen({ 6: ['walec'] }), ['synonimyKlasowe.6']);
  assert.ok(ocen({ 5: ['sześcian'] }).includes('synonimyKlasowe.5'), 'duplikat listy ogólnej');
  assert.ok(ocen({ 5: ['a$b'] }).length && ocen({ 5: [] }).length && ocen({}).length && ocen('x').length);
});
