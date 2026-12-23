// Q12a: schemat haseł, walidator, indeks, mapa, determinizm i komplet pola `rodzaj` w program.json.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { walidujHaslo, waliduj, sprawdzMatematyke, sprawdzTekst, znajdzCykle } from '../narzedzia/encyklopedia/walidator.js';
import { zbudujIndeks, zbudujMape, serializuj } from '../narzedzia/encyklopedia/generator.js';
import { zagadnieniaProgramu, kodyWymagan, przypisaniaProgramu } from '../narzedzia/encyklopedia/program.js';
import { normalizuj, tokeny } from '../narzedzia/encyklopedia/tekst.js';
import { wczytajPliki, zbuduj } from '../narzedzia/encyklopedia/narzedzie.js';
import { TEMATY, KLASY, FORMAT_MATEMATYCZNY, POLECENIA_TEX } from '../narzedzia/encyklopedia/schemat.js';

const wczytaj = (sciezka) => readFileSync(new URL(sciezka, import.meta.url), 'utf8');
const program = JSON.parse(wczytaj('../public/data/program.json'));

// Mały program testowy: dwa zagadnienia, klasy 4–5 i 5–6, wymagania obu podstaw.
const prog = {
  wersjaPodstawy: 'pp2026',
  wymagania: { 'M.IV-VI.1.2': { opis: 'x' } },
  podstawy: { pp2017: { wymagania: { 'M.IV-VI.I.5': { opis: 'x' } }, wymaganiaVII_VIII: {} } },
  klasy: [
    { klasa: 4, dzialy: [{ id: 'd', zagadnienia: [{ id: 'kl4.a', nazwa: 'Ułamki zwykłe', wymagania: ['M.IV-VI.1.2'] }] }] },
    { klasa: 5, wersjaPodstawy: 'pp2017', dzialy: [{ id: 'd', zagadnienia: [{ id: 'kl4.a', nazwa: 'Ułamki zwykłe', wymagania: ['M.IV-VI.I.5'] }, { id: 'kl5.b', nazwa: 'Żółć', wymagania: [], wymaganiaPlanowane: ['M.IV-VI.I.5'] }] }] },
    { klasa: 6, wersjaPodstawy: 'pp2017', dzialy: [{ id: 'd', zagadnienia: [{ id: 'kl5.b', nazwa: 'Żółć', wymagania: [] }] }] },
  ],
};
const ctx = { zagadnienia: zagadnieniaProgramu(prog), kody: kodyWymagan(prog) };

const haslo = (nad = {}) => ({
  id: 'ulamki.skracanie', tytul: 'Skracanie ułamków', temat: 'ulamki', typ: 'metoda', klasy: [4, 5],
  zagadnienia: ['kl4.a'], wymaganiaPodstawy: ['M.IV-VI.1.2'], synonimy: ['upraszczanie ułamka'],
  streszczenie: { 4: 'Dzielimy licznik i mianownik przez to samo.' },
  bloki: [{ id: 'def', rodzaj: 'definicja', tekst: 'Skracanie to dzielenie $\\frac{a}{b}$ przez $n$.' },
    { id: 'kl5', rodzaj: 'uwaga', tekst: 'Użyj NWD.', klasy: [5] }],
  wzory: [{ id: 'w1', nazwa: 'Skracanie', zapis: '\\frac{a \\cdot n}{b \\cdot n} = \\frac{a}{b}' }],
  kroki: [{ id: 'k1', tekst: 'Znajdź wspólny dzielnik.' }],
  przyklady: [{ id: 'p1', tresc: 'Skróć $\\frac{4}{8}$.', kroki: [{ id: 's1', tekst: 'Dziel przez 4.', zapis: '\\frac{4:4}{8:4}' }], odpowiedz: '$\\frac{1}{2}$' }],
  typoweBledy: [{ id: 'b1', blad: 'Dzielenie tylko licznika.', poprawnie: 'Dziel oba.' }],
  ...nad,
});
const plik = (hasla, temat = 'ulamki') => ({ plik: `${temat}.json`, dane: { temat, hasla } });
const kody = (r) => r.bledy.map((b) => b.kod);
const sciezki = (bl) => bl.map((b) => b.sciezka);

test('schemat: poprawne hasło przechodzi, a jego bloki pokrywają wszystkie klasy', () => {
  assert.deepEqual(walidujHaslo(haslo(), ctx), []);
  assert.deepEqual(KLASY, [4, 5, 6, 7, 8]);
  assert.ok(TEMATY.includes('ulamki'));
});

test('schemat: pola wymagane, nieznane pola, typy i formaty', () => {
  const { id, ...bezId } = haslo();
  assert.deepEqual(sciezki(walidujHaslo(bezId, ctx)), ['id']);
  assert.deepEqual(sciezki(walidujHaslo(haslo({ dodatek: 1 }), ctx)), ['dodatek']);
  assert.deepEqual(sciezki(walidujHaslo(haslo({ id: 'Ulamki skracanie' }), ctx)), ['id']);
  assert.deepEqual(sciezki(walidujHaslo(haslo({ id: 'liczby.skracanie' }), ctx)), ['id']);
  assert.deepEqual(sciezki(walidujHaslo(haslo({ typ: 'inny' }), ctx)), ['typ']);
  assert.deepEqual(sciezki(walidujHaslo(haslo({ temat: 'nie-ma' }), ctx)).sort(), ['id', 'temat']);
  assert.deepEqual(sciezki(walidujHaslo(haslo({ klasy: [5, 4] }), ctx)), ['klasy']);
  assert.equal(sciezki(walidujHaslo(haslo({ klasy: [3] }), ctx))[0], 'klasy');
  assert.deepEqual(sciezki(walidujHaslo(haslo({ tytul: ' ' }), ctx)), ['tytul']);
  assert.deepEqual(sciezki(walidujHaslo(haslo({ bloki: [] }), ctx)).includes('bloki'), true);
  assert.equal(walidujHaslo(null, ctx).length, 1);
});

test('schemat: warianty klas – filtr elementu i brak treści dla klasy', () => {
  assert.deepEqual(sciezki(walidujHaslo(haslo({ bloki: [{ id: 'a', rodzaj: 'tekst', tekst: 'x', klasy: [4, 7] }] }), ctx)).sort(), ['bloki', 'bloki[0].klasy']);
  const tylko4 = haslo({ bloki: [{ id: 'a', rodzaj: 'tekst', tekst: 'x', klasy: [4] }] });
  assert.deepEqual(walidujHaslo(tylko4, ctx).map((b) => b.kod), ['warianty']);
  assert.deepEqual(sciezki(walidujHaslo(haslo({ streszczenie: { 8: 'x' } }), ctx)), ['streszczenie.8']);
});

test('schemat: id lokalne unikalne, przykład wymaga kroków', () => {
  const dubel = haslo({ bloki: [{ id: 'a', rodzaj: 'tekst', tekst: 'x' }, { id: 'a', rodzaj: 'tekst', tekst: 'y' }] });
  assert.deepEqual(sciezki(walidujHaslo(dubel, ctx)), ['bloki[1].id']);
  const bezKrokow = haslo({ przyklady: [{ id: 'p', tresc: 'x', kroki: [], odpowiedz: 'y' }] });
  assert.deepEqual(sciezki(walidujHaslo(bezKrokow, ctx)), ['przyklady[0].kroki']);
  const dubelKrokow = haslo({ przyklady: [{ id: 'p', tresc: 'x', odpowiedz: 'y', kroki: [{ id: 'k', tekst: 'a' }, { id: 'k', tekst: 'b' }] }] });
  assert.deepEqual(sciezki(walidujHaslo(dubelKrokow, ctx)), ['przyklady[0].kroki[1].id']);
});

test('walidator: unikalność id między plikami i zgodność nazwy pliku z tematem', () => {
  const r = waliduj([plik([haslo()]), plik([haslo()], 'ulamki'), { plik: 'inny.json', dane: { temat: 'ulamki', hasla: [] } }], prog);
  assert.deepEqual(kody(r).sort(), ['schemat', 'unikalnosc']);
  assert.equal(waliduj([plik([haslo()])], prog).bledy.length, 0);
  assert.deepEqual(kody(waliduj([{ plik: 'x.json', dane: [] }], prog)), ['schemat']);
  const zlyTemat = waliduj([plik([haslo({ id: 'liczby.a', temat: 'liczby' })])], prog);
  assert.deepEqual(kody(zlyTemat), ['schemat']);
});

test('walidator: zgodność z program.json – zagadnienia, klasy, wymagania', () => {
  assert.deepEqual(kody(waliduj([plik([haslo({ zagadnienia: ['kl9.zly'] })])], prog)), ['program']);
  // klasa 6 nie występuje w zagadnieniu kl4.a
  assert.deepEqual(kody(waliduj([plik([haslo({ klasy: [4, 5, 6] })])], prog)), ['program']);
  // zagadnienie nie występuje w klasach hasła (kl5.b jest w klasach 5–6, hasło tylko dla 4 + kl4.a)
  assert.deepEqual(kody(waliduj([plik([haslo({ klasy: [4], bloki: [{ id: 'a', rodzaj: 'tekst', tekst: 'x' }], zagadnienia: ['kl4.a', 'kl5.b'] })])], prog)), ['program']);
  assert.deepEqual(kody(waliduj([plik([haslo({ wymaganiaPodstawy: ['M.IV-VI.9.9'] })])], prog)), ['program']);
  // wymaganie istnieje, ale nie należy do powiązanych zagadnień
  assert.deepEqual(kody(waliduj([plik([haslo({ zagadnienia: ['kl4.a'], wymaganiaPodstawy: ['M.IV-VI.1.2', 'M.IV-VI.I.5'] })])], prog)), []);
  assert.deepEqual(kody(waliduj([plik([haslo({ klasy: [5, 6], streszczenie: { 5: 'x' }, zagadnienia: ['kl5.b'], wymaganiaPodstawy: ['M.IV-VI.1.2'] })])], prog)), ['program']);
  // wymagania planowane zagadnienia też są uznawane
  assert.deepEqual(kody(waliduj([plik([haslo({ klasy: [5, 6], streszczenie: { 5: 'x' }, zagadnienia: ['kl5.b'], wymaganiaPodstawy: ['M.IV-VI.I.5'] })])], prog)), []);
});

test('walidator: prerekwizyty – cykle, odwołania osierocone, samoodwołania', () => {
  const a = (id, nad = {}) => haslo({ id: `ulamki.${id}`, ...nad });
  const ok = waliduj([plik([a('a'), a('b', { prerekwizyty: ['ulamki.a'] }), a('c', { prerekwizyty: ['ulamki.a', 'ulamki.b'], powiazane: ['ulamki.a'] })])], prog);
  assert.deepEqual(ok.bledy, []);
  const cykl = waliduj([plik([a('a', { prerekwizyty: ['ulamki.c'] }), a('b', { prerekwizyty: ['ulamki.a'] }), a('c', { prerekwizyty: ['ulamki.b'] })])], prog);
  assert.deepEqual(kody(cykl), ['cykl']);
  assert.match(cykl.bledy[0].komunikat, /ulamki\.a → ulamki\.c → ulamki\.b → ulamki\.a/);
  assert.deepEqual(kody(waliduj([plik([a('a', { prerekwizyty: ['ulamki.a'] })])], prog)), ['cykl']);
  const sierota = waliduj([plik([a('a', { prerekwizyty: ['ulamki.nie-ma'], powiazane: ['liczby.nie-ma'] })])], prog);
  assert.deepEqual(kody(sierota), ['osierocone', 'osierocone']);
  assert.deepEqual(kody(waliduj([plik([a('a', { powiazane: ['ulamki.a'] })])], prog)), ['osierocone']);
  assert.deepEqual(znajdzCykle(new Map()), []);
});

test('znaczniki matematyczne: poprawne i błędne zapisy', () => {
  for (const ok of ['\\frac{a}{b}', '2^{3} \\cdot 5', 'x^2 + y_1', '\\sqrt{16} = 4', '\\left( \\frac{1}{2} \\right)', '50\\%', 'a \\lt b', '\\text{cm}^2', '\\frac{1}{\\frac{2}{3}}']) {
    assert.deepEqual(sprawdzMatematyke(ok), [], ok);
  }
  for (const zle of ['', '\\frac{a}', '\\frac a b', '\\nieznane{x}', '{a', 'a}', 'x^', '\\left( x', 'x \\right)', '\\x', '\\sqrt', 'a $ b']) {
    assert.ok(sprawdzMatematyke(zle).length > 0, `„${zle}”`);
  }
  assert.deepEqual(sprawdzTekst('Cena to 5 \\$, a $\\frac{1}{2}$ to połowa.'), []);
  assert.ok(sprawdzTekst('Brak zamknięcia $x').length);
  assert.ok(sprawdzTekst('Pusty $$ znacznik').length);
  assert.ok(sprawdzTekst('<b>html</b>').length);
  assert.ok(sprawdzTekst('$\\frac{1}$').length);
  assert.deepEqual(sciezki(walidujHaslo(haslo({ wzory: [{ id: 'w', nazwa: 'x', zapis: '\\frac{1}' }] }), ctx)), ['wzory[0].zapis']);
  assert.deepEqual([...new Set(sciezki(walidujHaslo(haslo({ wzory: [{ id: 'w', nazwa: 'x', zapis: '$a$' }] }), ctx)))], ['wzory[0].zapis']);
});

test('indeks: polskie znaki, synonimy i dane z program.json bez duplikowania', () => {
  assert.equal(normalizuj('Łódź – żółć, ĄĆĘŃÓŚŹŻ'), 'lodz – zolc, acenoszz');
  assert.deepEqual(tokeny('Ułamek 0,5 i 1/2'), ['ulamek', '0,5', 'i', '1', '2']);
  const h = haslo({ tytul: 'Skracanie ułamków', synonimy: ['Upraszczanie Łamań', 'redukcja'] });
  const indeks = zbudujIndeks([h], prog);
  assert.equal(indeks.liczbaHasel, 1);
  const w = indeks.hasla[0];
  assert.deepEqual(w.frazy, ['redukcja', 'skracanie ulamkow', 'upraszczanie laman']);
  assert.deepEqual(w.szukaj, ['laman', 'redukcja', 'skracanie', 'ulamki', 'ulamkow', 'upraszczanie', 'zwykle']);
  assert.deepEqual(w.synonimy, ['Upraszczanie Łamań', 'redukcja']);
  assert.deepEqual(Object.keys(w), ['id', 'tytul', 'temat', 'typ', 'klasy', 'zagadnienia', 'synonimy', 'frazy', 'szukaj']);
  assert.equal(JSON.stringify(indeks).includes('"bloki"'), false);
});

test('mapa: zagadnienie → hasła ogółem i per klasa, z podstawą, rodzajem i wymaganiami', () => {
  const h1 = haslo({ id: 'ulamki.b' });
  const h2 = haslo({ id: 'ulamki.a', klasy: [5, 6], zagadnienia: ['kl4.a', 'kl5.b'], streszczenie: undefined });
  const z = zbudujMape([h1, h2], prog).zagadnienia;
  assert.deepEqual(Object.keys(z), ['kl4.a', 'kl5.b']);
  assert.deepEqual(z['kl4.a'].hasla, ['ulamki.a', 'ulamki.b']);
  assert.deepEqual(Object.keys(z['kl4.a'].klasy), ['4', '5']);
  assert.deepEqual(z['kl4.a'].klasy[4], { podstawa: 'pp2026', rodzaj: null, wymagania: ['M.IV-VI.1.2'], hasla: ['ulamki.b'] });
  assert.deepEqual(z['kl4.a'].klasy[5].hasla, ['ulamki.a', 'ulamki.b']);
  assert.equal(z['kl4.a'].klasy[5].podstawa, 'pp2017'); // klasa V ma własną podstawę, klasa IV dziedziczy z programu
  assert.deepEqual(z['kl5.b'].klasy[5].wymaganiaPlanowane, ['M.IV-VI.I.5']);
  assert.equal('wymaganiaPlanowane' in z['kl5.b'].klasy[6], false);
  const pusta = zbudujMape([], prog).zagadnienia;
  assert.deepEqual(pusta['kl4.a'].hasla, []);
  assert.deepEqual(pusta['kl4.a'].klasy[4].hasla, []);
});

test('mapa: 354 przypisania na 129 unikalnych id – żadna klasa, zagadnienie ani podstawa nie ginie', () => {
  const przypisania = przypisaniaProgramu(program);
  assert.equal(przypisania.length, 354);
  assert.equal(new Set(przypisania.map((p) => p.id)).size, 129);
  const z = zbudujMape([], program).zagadnienia;
  assert.deepEqual(Object.keys(z), [...zagadnieniaProgramu(program).keys()]);
  const wMapie = Object.entries(z).flatMap(([id, w]) => Object.entries(w.klasy).map(([k, v]) => ({ id, klasa: +k, ...v })));
  assert.equal(wMapie.length, 354);
  const klucz = (x) => `${x.klasa}|${x.id}`;
  assert.deepEqual(wMapie.map(klucz).sort(), przypisania.map(klucz).sort());
  // Podstawa wynika z klasy: IV – pp2026, V–VIII – pp2017, a kody wymagań nie mieszają podstaw.
  const kodyPp2026 = new Set(Object.keys(program.wymagania));
  for (const w of wMapie) {
    assert.equal(w.podstawa, w.klasa === 4 ? 'pp2026' : 'pp2017', klucz(w));
    const kody = [...w.wymagania, ...(w.wymaganiaPlanowane ?? [])];
    assert.ok(kody.every((k) => kodyPp2026.has(k) === (w.podstawa === 'pp2026')), klucz(w));
  }
  // Liczba przypisań na klasę zgodna z program.json.
  const naKlase = (k) => wMapie.filter((w) => w.klasa === k).length;
  assert.deepEqual([4, 5, 6, 7, 8].map(naKlase), [36, 64, 88, 64, 102]);
  // Hasło trafia do klasy tylko wtedy, gdy zagadnienie w niej występuje i klasa jest w klasach hasła.
  const h = haslo({ id: 'ulamki.x', klasy: [4, 5], zagadnienia: ['kl4.rzymskie'], wymaganiaPodstawy: undefined });
  delete h.wymaganiaPodstawy; delete h.streszczenie;
  const r = zbudujMape([h], program).zagadnienia['kl4.rzymskie'];
  assert.deepEqual(Object.entries(r.klasy).filter(([, v]) => v.hasla.length).map(([k]) => +k), [4, 5]);
  assert.deepEqual(r.hasla, ['ulamki.x']);
});

test('format matematyczny: jedna specyfikacja ograniczonego TeX-a dla schematu i walidatora', () => {
  assert.equal(FORMAT_MATEMATYCZNY.nazwa, 'tex-ograniczony');
  assert.equal(FORMAT_MATEMATYCZNY.polecenia, POLECENIA_TEX);
  for (const [nazwa, n] of Object.entries(POLECENIA_TEX)) {
    if (nazwa === 'left' || nazwa === 'right') continue;
    assert.deepEqual(sprawdzMatematyke(`\\${nazwa}${'{x}'.repeat(n)}`), [], nazwa);
    if (n) assert.ok(sprawdzMatematyke(`\\${nazwa}${'{x}'.repeat(n - 1)}`).length, `${nazwa}: za mało argumentów`);
  }
  for (const s of FORMAT_MATEMATYCZNY.symbole) assert.deepEqual(sprawdzMatematyke(`a\\${s}b`), [], s);
  for (const o of FORMAT_MATEMATYCZNY.ogranicznikiLeftRight) assert.deepEqual(sprawdzMatematyke(`\\left${o} x \\right${o}`), [], o);
  // Wzór w schemacie to czysty TeX; HTML, MathML i znaczniki spoza podzbioru są odrzucane.
  for (const zly of ['<math>x</math>', '\\href{a}{b}', '\\begin{matrix}a\\end{matrix}', '\\\\', '\\def\\x{1}', '\\input{a}']) {
    assert.ok(sprawdzMatematyke(zly).length || /[<>]/.test(zly), zly);
  }
  assert.deepEqual(sciezki(walidujHaslo(haslo({ wzory: [{ id: 'w', nazwa: 'x', zapis: '<b>x</b>' }] }), ctx)).includes('wzory[0].zapis'), true);
});

test('rodzaj: 354 przypisania mają poprawny rodzaj, planowane niezależne od rodzaju, klasy i wymagania spójne', () => {
  const RODZAJE = ['obowiązkowe', 'utrwalające', 'rozszerzenie'];
  const kody = kodyWymagan(program);
  const wszystkie = przypisaniaProgramu(program);
  assert.equal(wszystkie.length, 354);
  // Każde przypisanie ma rodzaj z dozwolonej listy; status „planowane” nie jest rodzajem.
  for (const z of wszystkie) assert.ok(RODZAJE.includes(z.rodzaj), `${z.klasa} ${z.id}: rodzaj „${z.rodzaj}”`);
  // Rozszerzenie nie ma wymagań i występuje tylko w klasach VI–VIII; klasy IV–V nie mają rozszerzeń.
  const rozszerzenia = wszystkie.filter((z) => z.rodzaj === 'rozszerzenie');
  assert.equal(rozszerzenia.length, 8);
  assert.ok(rozszerzenia.every((z) => z.klasa >= 6 && z.wymagania.length === 0 && z.wymaganiaPlanowane.length === 0), 'rozszerzenia bez wymagań, klasy VI–VIII');
  assert.ok(wszystkie.filter((z) => z.klasa <= 5).every((z) => z.wymagania.length > 0 && z.rodzaj !== 'rozszerzenie'));
  // Zagadnienie z wymaganiami nigdy nie jest rozszerzeniem; rozszerzenie nigdy nie jest obowiązkowe ani utrwalające.
  assert.ok(wszystkie.every((z) => (z.rodzaj === 'rozszerzenie') === (z.wymagania.length === 0)));
  // Planowane wymagania są niezależne od rodzaju: istnieją w programie i nie powtarzają się wśród aktywnych.
  const planowane = wszystkie.filter((z) => z.wymaganiaPlanowane.length);
  assert.equal(planowane.length, 7);
  for (const z of planowane) {
    assert.ok(z.wymaganiaPlanowane.every((r) => kody.has(r) && !z.wymagania.includes(r)), `${z.klasa} ${z.id}`);
    assert.ok(z.wymagania.length > 0 && z.rodzaj !== 'rozszerzenie', `${z.klasa} ${z.id}: planowane przy aktywnych wymaganiach`);
  }
  // Klasy i wymagania: komplet klas IV–VIII, aktywne kody istnieją, unikalne id w klasie, podstawa zgodna z klasą.
  assert.deepEqual([...new Set(wszystkie.map((z) => z.klasa))], KLASY);
  assert.equal(new Set(wszystkie.map((z) => `${z.klasa}|${z.id}`)).size, 354);
  for (const z of wszystkie) {
    assert.ok(z.wymagania.every((r) => kody.has(r)), `${z.klasa} ${z.id}`);
    assert.equal(z.podstawa, z.klasa === 4 ? 'pp2026' : 'pp2017', `${z.klasa} ${z.id}`);
  }
});

test('determinizm: kolejność wejścia i powtórzenia nie zmieniają bajtów wyniku', () => {
  const hasla = ['c', 'a', 'b'].map((n) => haslo({ id: `ulamki.${n}`, tytul: `Hasło ${n}`, synonimy: [`syn ${n}`, 'wspólny'] }));
  const wynik = (lista) => serializuj(zbudujIndeks(lista, prog)) + serializuj(zbudujMape(lista, prog));
  const wzor = wynik(hasla);
  assert.equal(wynik([...hasla].reverse()), wzor);
  assert.equal(wynik(structuredClone(hasla)), wzor);
  assert.equal(wzor.includes('\r'), false);
  assert.equal(wzor.endsWith('\n'), true);
  const r1 = waliduj([plik(hasla)], prog), r2 = waliduj([plik([...hasla].reverse())], prog);
  assert.deepEqual(r1.hasla.map((h) => h.id), r2.hasla.map((h) => h.id));
});

test('dane Encyklopedii: struktura katalogu, hasła klasy IV (Q12e), indeks i mapa aktualne', () => {
  const korzen = new URL('../public/data/encyklopedia/', import.meta.url);
  assert.deepEqual(readdirSync(korzen).sort(), ['format-matematyczny.json', 'grafiki', 'hasla', 'indeks.json', 'mapa.json', 'plan.json']);
  assert.deepEqual(wczytajPliki().map((p) => p.plik), ['algebra.json', 'bryly.json', 'calkowite.json', 'dane.json', 'geometria.json', 'liczby.json', 'miary.json', 'podzielnosc.json', 'potegi-pierwiastki.json', 'praktyczne.json', 'procenty.json', 'proporcje.json', 'rownania.json', 'uklad.json', 'ulamki.json']);
  const { bledy, indeks, mapa } = zbuduj({ program });
  assert.deepEqual(bledy, []);
  assert.equal(wczytaj('../public/data/encyklopedia/indeks.json'), serializuj(indeks));
  assert.equal(wczytaj('../public/data/encyklopedia/mapa.json'), serializuj(mapa));
  assert.equal(indeks.liczbaHasel, 64); // Q12i: 54 hasła klas IV–VI + 10 nowych haseł klasy VII
});

test('program.json: pole rodzaj uzupełnione we wszystkich 354 wpisach, reguła spójna z klasami VI–VIII', () => {
  const RODZAJE = ['obowiązkowe', 'utrwalające', 'rozszerzenie'];
  const wpisy = program.klasy.flatMap((k) => k.dzialy.flatMap((d) => d.zagadnienia.map((z) => ({ klasa: k.klasa, ...z }))));
  assert.equal(wpisy.length, 354);
  assert.ok(wpisy.every((z) => RODZAJE.includes(z.rodzaj)), 'każdy wpis ma rodzaj');
  assert.deepEqual(Object.keys(wpisy.find((z) => z.id === 'kl4.porownywanie')).slice(0, 3), ['klasa', 'id', 'nazwa']);
  // Klasy IV–VI: obowiązkowe = zagadnienie pojawia się w klasie pierwszy raz; utrwalające = było w niższej klasie.
  const widziane = new Set();
  for (const k of [4, 5, 6]) {
    const biezace = wpisy.filter((z) => z.klasa === k);
    for (const z of biezace) {
      if (!z.wymagania.length) assert.equal(z.rodzaj, 'rozszerzenie', z.id);
      else assert.equal(z.rodzaj, widziane.has(z.id) ? 'utrwalające' : 'obowiązkowe', `${k} ${z.id}`);
    }
    biezace.forEach((z) => widziane.add(z.id));
  }
  assert.equal(wpisy.filter((z) => z.klasa === 4 && z.rodzaj === 'obowiązkowe').length, 36);
  assert.deepEqual(['obowiązkowe', 'utrwalające'].map((r) => wpisy.filter((z) => z.klasa === 5 && z.rodzaj === r).length), [29, 35]);
});
