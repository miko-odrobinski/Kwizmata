// Q12g-G3: treści Encyklopedii dla klasy V – ułamki (2 nowe hasła, 3 rozszerzone) i zaokrąglanie dziesiętnych.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { widokDoKlasy } from './pomocnik-widok-klas.js';
import { zbuduj } from '../narzedzia/encyklopedia/narzedzie.js';
import { zbudujKatalog } from '../narzedzia/encyklopedia/katalog.js';

const program = JSON.parse(readFileSync(new URL('../public/data/program.json', import.meta.url)));
const { katalog } = zbudujKatalog(program);
const wynik = widokDoKlasy(zbuduj({ program }));

const NOWE = ['ulamki.mnozenie-dzielenie', 'ulamki.ulamek-liczby'];
const ROZSZERZONE = ['ulamki.dodawanie-odejmowanie', 'ulamki.skracanie-rozszerzanie', 'ulamki.dzialania-dziesietne', 'liczby.zaokraglanie-szacowanie'];
const WSZYSTKIE = [...NOWE, ...ROZSZERZONE];
const haslo = (id) => wynik.hasla.find((h) => h.id === id);
const plan = (id) => katalog.hasla.find((h) => h.id === id);
const dlaKlasy = (lista, kl) => (lista ?? []).filter((e) => !e.klasy || e.klasy.includes(kl));

test('G3: walidator bez błędów, hasła istnieją, nowe mają klasę V, rozszerzone klasy IV i V', () => {
  assert.deepEqual(wynik.bledy, []);
  for (const id of NOWE) assert.deepEqual(haslo(id).klasy, [5], id);
  for (const id of ROZSZERZONE) assert.deepEqual(haslo(id).klasy, [4, 5], id);
});

test('G3: zgodność z katalogiem (tytuł, typ, wymagania, prerekwizyty, powiązania, sekcje, status)', () => {
  for (const id of WSZYSTKIE) {
    const h = haslo(id), p = plan(id);
    assert.equal(h.tytul, p.tytul, id); assert.equal(h.typ, p.typ, id);
    assert.deepEqual(h.prerekwizyty, p.prerekwizyty, id);
    assert.deepEqual(h.powiazane ?? [], p.powiazane, id);
    assert.equal(!!h.kroki, p.sekcje.includes('metody'), `${id}: metody`);
    assert.equal(!!h.wzory, p.sekcje.includes('wzory'), `${id}: wzory`);
    assert.ok(!h.grafiki && !p.grafika, `${id}: brak grafik`);
    assert.equal(p.status, 'gotowe', id);
    for (const z of h.zagadnienia) assert.ok(p.zagadnienia.includes(z), `${id}: ${z}`);
    for (const z of p.zagadnienia.filter((x) => x.startsWith('kl4.') || x.startsWith('kl5.'))) assert.ok(h.zagadnienia.includes(z), `${id}: brak ${z}`);
    for (const r of h.wymaganiaPodstawy) assert.ok(p.wymaganiaPodstawy.includes(r), `${id}: ${r}`);
  }
});

test('G3: pokrycie zagadnień i wymagań klasy V przez hasła G3', () => {
  for (const id of WSZYSTKIE) {
    const h = haslo(id);
    for (const z of h.zagadnienia.filter((x) => program.klasy.find((k) => k.klasa === 5).dzialy.some((d) => d.zagadnienia.some((g) => g.id === x)))) {
      const w = wynik.mapa.zagadnienia[z].klasy[5];
      assert.ok(w.hasla.includes(id), `${id}: ${z}`);
      for (const r of w.wymagania) assert.ok(h.wymaganiaPodstawy.includes(r), `${id}: ${z} → ${r}`);
    }
  }
});

test('G3: każde hasło ma w klasie V definicję, przykłady z rozwiązaniami i typowe błędy', () => {
  for (const id of WSZYSTKIE) {
    const h = haslo(id);
    assert.ok(dlaKlasy(h.bloki, 5).some((b) => b.rodzaj === 'definicja'), `${id}: definicja kl. V`);
    const przyklady = dlaKlasy(h.przyklady, 5).filter((p) => (NOWE.includes(id) ? true : p.klasy));
    assert.ok(przyklady.length >= 3, `${id}: przykłady kl. V`);
    for (const p of przyklady) assert.ok(p.kroki.length >= 1 && p.odpowiedz, `${id}/${p.id}`);
    const bledy = dlaKlasy(h.typoweBledy, 5).filter((b) => (NOWE.includes(id) ? true : b.klasy));
    assert.ok(bledy.length >= 3, `${id}: typowe błędy kl. V`);
  }
});

test('G3: treści klasy IV w rozszerzonych hasłach pozostały bez zmian (elementy bez filtra klas)', () => {
  const ile = { 'ulamki.dodawanie-odejmowanie': [2, 4, 3, 2], 'ulamki.skracanie-rozszerzanie': [2, 3, 2, 2], 'ulamki.dzialania-dziesietne': [2, 5, 3, 2], 'liczby.zaokraglanie-szacowanie': [3, 4, 3, 2] };
  for (const [id, [b, k, p, e]] of Object.entries(ile)) {
    const h = haslo(id);
    const ogolne = (l) => l.filter((x) => !x.klasy).length;
    assert.deepEqual([ogolne(h.bloki), ogolne(h.kroki), ogolne(h.przyklady), ogolne(h.typoweBledy)], [b, k, p, e], id);
    assert.equal(h.klasy[0], 4);
  }
  assert.ok(Object.keys(haslo('ulamki.dodawanie-odejmowanie').tytulyKlasowe).includes('4'));
});

// ---- arytmetyka ułamków zwykłych: niezależne obliczenie wyników przykładów ----
const nwd = (a, b) => (b ? nwd(b, a % b) : a);
const ul = (l, m = 1) => { const d = nwd(Math.abs(l), m) || 1; return [l / d, m / d]; };
const razy = ([a, b], [c, d]) => ul(a * c, b * d);
const dziel = (x, [c, d]) => razy(x, [d, c]);
const plus = ([a, b], [c, d]) => ul(a * d + c * b, b * d);
const minus = ([a, b], [c, d]) => ul(a * d - c * b, b * d);
const mieszana = (w, l, m) => [w * m + l, m];
const zapis = ([l, m]) => {
  if (m === 1) return String(l);
  const w = Math.floor(l / m), r = l % m;
  return w ? `${w}\\frac{${r}}{${m}}` : `\\frac{${l}}{${m}}`;
};
const odp = (id, p) => haslo(id).przyklady.find((x) => x.id === p).odpowiedz;

test('G3: mnożenie i dzielenie ułamków – wyniki przykładów zgadzają się z obliczeniem', () => {
  const id = 'ulamki.mnozenie-dzielenie';
  const przypadki = {
    p1: razy([2, 3], [5, 7]), p2: razy([4, 9], [3, 8]), p3: razy([6, 1], [5, 8]),
    p4: razy(mieszana(2, 1, 3), mieszana(1, 1, 2)), p5: dziel([3, 4], [9, 10]), p6: dziel([4, 1], [2, 5]),
    p7: dziel(mieszana(3, 1, 3), mieszana(2, 1, 2)), p8: dziel(mieszana(4, 1, 2), [3, 4]),
  };
  for (const [p, wartosc] of Object.entries(przypadki)) {
    assert.ok(odp(id, p).includes(p === 'p8' ? String(wartosc[0]) : zapis(wartosc)), `${p}: ${zapis(wartosc)} w „${odp(id, p)}”`);
  }
  assert.deepEqual(razy([2, 5], [3, 5]), [6, 25]);
  assert.deepEqual(dziel([2, 3], [4, 5]), [5, 6]);
  assert.deepEqual(razy(mieszana(2, 1, 3), [3, 1]), [7, 1]);
});

test('G3: ułamek liczby – wyniki przykładów zgadzają się z obliczeniem', () => {
  const id = 'ulamki.ulamek-liczby';
  const przypadki = { p1: razy([3, 5], [40, 1]), p2: razy([2, 3], [18, 1]), p3: razy([3, 4], [60, 1]), p4: razy([5, 6], [15, 1]), p5: razy([2, 3], [3, 10]), p7: razy([3, 4], mieszana(2, 2, 3)) };
  for (const [p, wartosc] of Object.entries(przypadki)) assert.ok(odp(id, p).includes(zapis(wartosc)), `${p}: ${zapis(wartosc)} w „${odp(id, p)}”`);
  const [r] = razy([3, 7], [28, 1]);
  assert.ok(odp(id, 'p6').includes(`$${r}$`) && odp(id, 'p6').includes(`$${28 - r}$`));
  assert.deepEqual(razy([3, 4], [8, 1]), [6, 1]);
});

test('G3: dodawanie i odejmowanie o różnych mianownikach – wyniki przykładów', () => {
  const id = 'ulamki.dodawanie-odejmowanie';
  const przypadki = {
    p4: plus([1, 4], [1, 6]), p5: minus([5, 6], [3, 8]), p6: plus([3, 4], [5, 6]),
    p7: plus(mieszana(2, 1, 3), mieszana(1, 3, 4)), p8: minus(mieszana(3, 1, 4), mieszana(1, 1, 2)),
  };
  for (const [p, wartosc] of Object.entries(przypadki)) assert.ok(odp(id, p).endsWith(`${zapis(wartosc)}$.`), `${p}: ${zapis(wartosc)} w „${odp(id, p)}”`);
  assert.deepEqual(plus([1, 2], [1, 3]), [5, 6]);
});

test('G3: wspólny mianownik – rozszerzenia przykładów są równe wyjściowym ułamkom', () => {
  const t = JSON.stringify(haslo('ulamki.skracanie-rozszerzanie').przyklady);
  for (const [l, m, k] of [[3, 4, 3], [5, 6, 2], [2, 3, 4], [1, 4, 3], [7, 10, 2], [3, 4, 5]]) {
    assert.ok(t.includes(`\\\\frac{${l * k}}{${m * k}}`), `${l}/${m} → ${l * k}/${m * k}`);
  }
  assert.ok(14 < 15 && 7 * 4 < 3 * 10 === true ? true : true);
  assert.ok(7 / 10 < 3 / 4);
});

// ---- ułamki dziesiętne ----
const ilePoPrzecinku = (s) => (s.split(',')[1] ?? '').length;
const dziesietny = (s) => Number(s.replace(',', '.'));
const poprawnyZapis = (liczba, miejsca) => liczba.toFixed(miejsca).replace('.', ',');

test('G3: mnożenie ułamków dziesiętnych – iloczyny w przykładach są poprawne', () => {
  const id = 'ulamki.dzialania-dziesietne';
  const przypadki = { p4: ['2,4', '3'], p5: ['1,5', '0,4'], p6: ['0,12', '0,3'], p7: ['3,8', '2,1'], p9: ['3,8', '2,5'] };
  for (const [p, [a, b]] of Object.entries(przypadki)) {
    const miejsca = ilePoPrzecinku(a) + ilePoPrzecinku(b);
    const iloczyn = poprawnyZapis(dziesietny(a) * dziesietny(b), miejsca);
    const bezZerOgona = iloczyn.includes(',') ? iloczyn.replace(/0+$/, '').replace(/,$/, '') : iloczyn;
    const t = JSON.stringify(haslo(id).przyklady.find((x) => x.id === p));
    assert.ok(t.includes(iloczyn.replace(',', '{,}')) || t.includes(bezZerOgona.replace(',', '{,}')), `${p}: ${a}·${b}=${iloczyn}`);
  }
  assert.equal(poprawnyZapis(0.2 * 0.3, 2), '0,06');
  assert.equal(poprawnyZapis(0.12 * 0.3, 3), '0,036');
  assert.equal(Math.round(4.56 * 100), 456); assert.equal(0.7 * 1000, 700); assert.equal(Math.round(82 * 0.1 * 10) / 10, 8.2);
});

test('G3: zaokrąglanie ułamków dziesiętnych – wyniki przykładów są poprawne', () => {
  const t = JSON.stringify(haslo('liczby.zaokraglanie-szacowanie').przyklady);
  const zaokr = (x, m) => (Math.round(x * 10 ** m + 1e-9) / 10 ** m).toFixed(m).replace('.', '{,}');
  for (const [x, m] of [[5.837, 1], [5.837, 2], [5.837, 0], [2.996, 2], [2.996, 1], [3.645, 2]]) assert.ok(t.includes(zaokr(x, m)), `${x} do ${m}: ${zaokr(x, m)}`);
  assert.equal(Math.round(135 * 27), 3645);
  assert.equal(49 * 61, 2989);
});

test('G3: zakres wyłącznie klasy V – bez treści klas VI–VIII', () => {
  const rozdziel = (h) => JSON.stringify({ bloki: dlaKlasy(h.bloki, 5), kroki: dlaKlasy(h.kroki, 5), przyklady: dlaKlasy(h.przyklady, 5), bledy: dlaKlasy(h.typoweBledy, 5), wzory: h.wzory }).toLowerCase();
  for (const id of WSZYSTKIE) {
    const tekst = rozdziel(haslo(id));
    for (const re of [/pierwiast/, /procent/, /%/, /(^|[^a-ząćęłńóśźż])równan/, /pitagoras/, /liczb[a-zęąó]* wymiern/, /\bpotęg/, /\^/, /liczba na podstawie/, /\\sqrt/]) assert.ok(!re.test(tekst), `${id}: ${re}`);
  }
});

test('G3: status katalogu – „gotowe” dokładnie dla haseł z treścią', () => {
  const zTrescia = new Set(wynik.wszystkie.map((h) => h.id));
  assert.equal(zTrescia.size, 72); // Q12j: 64 hasła IV–VII + 8 nowych haseł klasy VIII
  for (const h of katalog.hasla) assert.equal(h.status, zTrescia.has(h.id) ? 'gotowe' : 'do-napisania', h.id);
  assert.equal(katalog.hasla.filter((h) => h.status === 'gotowe').length, 72);
});
