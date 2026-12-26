// Q17: zgodność nazw w hierarchii dział → zagadnienie → hasło oraz nawigacja Kompendium („← Wróć”, „Wróć do menu”, nagłówek).

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { utworzNawigacje } from '../public/js/aplikacja/nawigacja-kompendium.js';

const tekst = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
const json = (p) => JSON.parse(tekst(p));
const program = json('../public/data/program.json');
const indeks = json('../public/data/encyklopedia/indeks.json');
const mapa = json('../public/data/encyklopedia/mapa.json');

const klasa = (k) => program.klasy.find((x) => x.klasa === k);
const zag = (k, id) => klasa(k).dzialy.flatMap((d) => d.zagadnienia).find((z) => z.id === id);
const tytul = (id, k) => { const h = indeks.hasla.find((x) => x.id === id); return h.tytulyKlasowe?.[k] ?? h.tytul; };

test('Q17 hierarchia: każde przypisanie dział → zagadnienie → hasło w klasach IV–VIII prowadzi do hasła tej klasy', () => {
  const poId = new Map(indeks.hasla.map((h) => [h.id, h]));
  for (const k of program.klasy) {
    for (const d of k.dzialy) {
      assert.ok(d.zagadnienia.length, `kl${k.klasa} ${d.id}`);
      for (const z of d.zagadnienia) {
        const ids = mapa.zagadnienia[z.id].klasy[k.klasa].hasla;
        assert.ok(ids.length, `kl${k.klasa} ${z.id}`);
        for (const id of ids) assert.ok(poId.get(id).klasy.includes(k.klasa), `kl${k.klasa} ${z.id} → ${id}`);
      }
    }
  }
});

test('Q17 hierarchia: nazwy obejmują zawartość (klasa IV)', () => {
  assert.equal(zag(4, 'kl4.pole-prostokata').nazwa, 'Pole prostokąta i kwadratu');
  assert.equal(program.wymagania[zag(4, 'kl4.pole-prostokata').wymagania[0]].opis, 'pole prostokąta i kwadratu');
  assert.equal(klasa(4).dzialy.find((d) => d.id === 'miary').nazwa, 'Miary i oszczędzanie');
});

test('Q17 hierarchia: tytuł hasła nie przeczy zagadnieniu, pod którym stoi', () => {
  assert.equal(tytul('liczby.zapis-liczb', 6), 'Zapis liczb: dziesiętny i rzymski'); // pod „Liczby rzymskie”
  assert.equal(tytul('liczby.kolejnosc-dzialan', 6), 'Kolejność działań i wyrażenia arytmetyczne'); // pod „Kolejność działań”
  assert.match(tytul('potegi-pierwiastki.potegi', 6), /liczb naturalnych i ułamków/); // pod „Kwadraty i sześciany”
  assert.match(tytul('geometria.katy', 6), /rodzaje/); // pod „Rodzaje kątów”
  for (const k of [6, 8]) {
    assert.match(tytul('ulamki.ulamek-liczby', k), /Ułamek liczby.*na podstawie jej części.*zmiana o część/, `kl${k}`);
  }
});

// ---------- historia widoków ----------

// Model historii przeglądarki: popstate (tu: wywołanie zapisz) po linku i po cofnięciu.
function przegladarka(start = '', { przed = false } = {}) {
  const baza = 'https://x.test/public/encyklopedia.html';
  const wpisy = [{ stan: null, url: baza + start }];
  let i = 0;
  let nawigacja = null;
  const location = {
    pathname: '/public/encyklopedia.html',
    replace(u) { przejscie = u; },
    search: '',
    get href() { return wpisy[i].url; },
    get hash() { const n = wpisy[i].url.indexOf('#'); const h = n < 0 ? '' : wpisy[i].url.slice(n); return h === '#' ? '' : h; },
  };
  const url = (u) => (u.startsWith('#') ? baza + u : baza);
  const history = {
    get state() { return wpisy[i].stan; },
    get length() { return wpisy.length + (przed ? 1 : 0); },
    replaceState(stan, _t, u) { wpisy[i] = { stan, url: u === undefined ? wpisy[i].url : url(u) }; },
    pushState(stan, _t, u) { wpisy.splice(i + 1); wpisy.push({ stan, url: url(u) }); i += 1; },
    back() { if (i === 0) { wyszla = true; return; } i -= 1; nawigacja.zapisz(); },
  };
  let wyszla = false;
  let przejscie = null;
  nawigacja = utworzNawigacje({ history, location }, 'matematyka.html');
  return {
    nawigacja,
    get hash() { return location.hash; },
    get dlugosc() { return wpisy.length; },
    get wyszla() { return wyszla; },
    get przejscie() { return przejscie; },
    przeladuj() { nawigacja = utworzNawigacje({ history, location }, 'matematyka.html'); this.nawigacja = nawigacja; },
    link(h) { // kliknięcie linku: nowy wpis, a ten sam adres – zastąpienie
      if (url(h) === wpisy[i].url) wpisy[i] = { stan: null, url: url(h) };
      else { wpisy.splice(i + 1); wpisy.push({ stan: null, url: url(h) }); i += 1; }
      nawigacja.zapisz();
    },
    wstecz() { history.back(); },
    dalej() { i += 1; nawigacja.zapisz(); },
  };
}

test('Q20 „Wróć”: cofa kolejne widoki, a na początku bez historii prowadzi do menu przedmiotu', () => {
  const p = przegladarka();
  p.link('#klasa=4');
  p.link('#klasa=4&dzial=miary');
  assert.equal(p.nawigacja.wroc(), 'cofnij');
  assert.equal(p.hash, '#klasa=4');
  assert.equal(p.nawigacja.wroc(), 'cofnij');
  assert.equal(p.hash, '');
  assert.equal(p.przejscie, null);
  assert.equal(p.nawigacja.wroc(), 'menu');
  assert.equal(p.przejscie, 'matematyka.html');
  assert.equal(p.wyszla, false);
});

test('Q20 „Wróć”: przy pierwszym wejściu z innej strony cofa do niej', () => {
  for (const start of ['', '#haslo=geometria.obwod&klasa=4&zag=kl4.obwod']) {
    const p = przegladarka(start, { przed: true });
    assert.equal(p.nawigacja.wroc(), 'cofnij', start);
    assert.equal(p.wyszla, true, start);
    assert.equal(p.przejscie, null, start);
  }
});

test('Q20 „Wróć”: bezpośredni link w nowej karcie prowadzi do menu przedmiotu', () => {
  const p = przegladarka('#haslo=geometria.obwod&klasa=4&zag=kl4.obwod');
  assert.equal(p.nawigacja.wroc(), 'menu');
  assert.equal(p.przejscie, 'matematyka.html');
});

test('Q20 „Wróć”: wpisy „w przód” i przeładowanie nie udają poprzedniej strony', () => {
  const p = przegladarka();
  p.link('#klasa=4');
  p.wstecz(); // historia ma 2 wpisy, ale przed bieżącym nie ma nic
  p.przeladuj();
  assert.equal(p.nawigacja.wroc(), 'menu');
  assert.equal(p.wyszla, false);
});

test('Q17 historia: ponowny klik bieżącego linku i przeglądarkowe Wstecz/Dalej nie rozjeżdżają licznika', () => {
  const p = przegladarka();
  p.link('#klasa=5');
  p.link('#klasa=5');
  p.wstecz();
  assert.equal(p.hash, '');
  p.dalej();
  assert.equal(p.nawigacja.wroc(), 'cofnij');
  assert.equal(p.hash, '');
  assert.equal(p.wyszla, false);
});

test('Q17 szukanie: jeden wpis na całe szukanie, „Wróć” wraca do widoku sprzed szukania', () => {
  const p = przegladarka();
  p.link('#klasa=4');
  assert.equal(p.nawigacja.szukanie('#klasa=4&q=u'), 'pokaz');
  assert.equal(p.nawigacja.szukanie('#klasa=4&q=ula'), 'pokaz');
  assert.equal(p.nawigacja.szukanie('#klasa=4&q=ula'), null);
  assert.equal(p.dlugosc, 3);
  p.nawigacja.wroc();
  assert.equal(p.hash, '#klasa=4');
});

test('Q17 szukanie: wyczyszczone pole usuwa wpis szukania z drogi powrotnej', () => {
  const p = przegladarka();
  p.link('#klasa=4');
  p.nawigacja.szukanie('#klasa=4&q=u');
  assert.equal(p.nawigacja.szukanie('#klasa=4'), 'cofnij');
  p.nawigacja.wroc();
  assert.equal(p.hash, '');
  assert.equal(p.wyszla, false);
});

test('Q17 strona: nagłówek prowadzi do wyboru klas, na dole „← Wróć” i „Wróć do menu”', () => {
  const html = tekst('../public/encyklopedia.html');
  assert.match(html, /<h1><a id="enc-poczatek"[^>]*href="#"[^>]*>Kompendium matematyczne<\/a><\/h1>/);
  assert.match(html, /<nav class="enc-dol"[\s\S]*<button type="button" id="enc-wstecz"[^>]*>← Wróć<\/button>\s*<a class="do-menu enc-menu" href="index\.html">Wróć do menu<\/a>\s*<\/nav>/);
  assert.match(tekst('../public/css/encyklopedia.css'), /\.enc-dol \{[^}]*display:\s*flex/);
});

// ---------- Q17: domknięcie dydaktyczne ----------

const { GENERATORY, generatoryZProgramu } = await import('../public/js/generatory/rejestr.js');
const { utworzLosowanie } = await import('../public/js/rdzen/losowanie.js');

test('Q17 graniastosłupy i ostrosłupy: generator tylko w klasie IV, bez siatek, pól i objętości', () => {
  const ID = 'kl4.figury.graniastoslupy';
  for (const k of [4, 5, 6, 7, 8]) {
    assert.equal(generatoryZProgramu(program, { klasa: k }).generatory.some((g) => g.id === ID), k === 4, `kl${k}`);
  }
  assert.equal(zag(4, 'kl4.prostopadloscian').nazwa, 'Prostopadłościan, graniastosłupy i ostrosłupy');
  const g = GENERATORY.find((x) => x.id === ID);
  for (const poziom of [1, 2]) {
    const formy = new Set();
    for (let seed = 0; seed < 1000; seed++) {
      const p = g.generuj(utworzLosowanie(seed), poziom);
      assert.doesNotMatch(`${p.tresc} ${p.omowienie}`, /siatk|\bpol[ea]\b|objętoś|undefined|\b[234] (?:ścian bocznych|wierzchołków|boków)\b/i);
      formy.add(p.klucz.split(':')[2]);
    }
    assert.ok(formy.size >= 4, `p${poziom}: ${[...formy]}`);
  }
});

test('Q17 diagramy obrazkowe: klasy V–VIII mają wyjaśnienie, kroki, przykłady, błędy i rysunek', async () => {
  const { trescDlaKlasy } = await import('../public/js/encyklopedia/logika.js');
  const h = json('../public/data/encyklopedia/hasla/dane.json').hasla.find((x) => x.id === 'dane.odczytywanie-danych');
  for (const k of [5, 6, 7, 8]) {
    const t = trescDlaKlasy(h, k);
    for (const [pole, ids] of [['bloki', ['b3', 'b4', 'b5']], ['kroki', ['k5', 'k6']], ['przyklady', ['p3', 'p4']], ['typoweBledy', ['e3', 'e4', 'e5']], ['grafiki', ['piktogram']]]) {
      for (const id of ids) assert.equal(t[pole].filter((e) => e.id === id).length, 1, `kl${k} ${id}`);
    }
    assert.match(tytul('dane.odczytywanie-danych', k), /diagram/, `kl${k}`);
  }
  assert.ok(!trescDlaKlasy(h, 4).bloki.some((e) => e.id === 'b3'), 'klasa IV bez zmian');
});

test('Q17 hasło: pod treścią nie ma już „Wróć do listy”', () => {
  assert.doesNotMatch(tekst('../public/js/encyklopedia/widok.js'), /Wróć do listy|enc-wroc/);
});

test('Q17 wymagania 4.18 i 4.19: przypisane w klasie IV i pokryte pytaniami o oba rodzaje brył', () => {
  const z = zag(4, 'kl4.prostopadloscian');
  assert.deepEqual(z.wymagania, ['M.IV-VI.4.18', 'M.IV-VI.4.19']);
  for (const id of z.wymagania) {
    assert.equal(program.wymagania[id].pokrycie, 'pełne', id);
    assert.ok(!program.wymagania[id].pomija, id);
  }
  const g = GENERATORY.find((x) => x.id === 'kl4.figury.graniastoslupy');
  for (const poziom of [1, 2, 3]) {
    const pytania = Array.from({ length: 2000 }, (_, seed) => g.generuj(utworzLosowanie(seed), poziom));
    for (const bryla of ['graniastoslup', 'ostroslup']) {
      const formy = new Set(pytania.filter((p) => p.klucz.split(':')[1] === bryla).map((p) => p.klucz.split(':')[2]));
      const oczekiwane = poziom === 1 ? ['nazwa', 'liczba', 'boczne', 'podstawy'] : ['nazwa', 'liczba', 'odwrotnie'];
      for (const f of oczekiwane) assert.ok(formy.has(f), `p${poziom} ${bryla}: ${f}`);
    }
    // Jednoznaczność: ta sama treść to zawsze ten sam klucz i ta sama odpowiedź; dystraktory różne od niej.
    const znane = new Map();
    for (const p of pytania) {
      assert.equal(new Set([p.poprawna, ...p.dystraktory].map(String)).size, 4, p.tresc);
      const podpis = `${p.klucz}|${p.poprawna}`;
      assert.equal(znane.get(p.tresc) ?? podpis, podpis, p.tresc);
      znane.set(p.tresc, podpis);
    }
  }
});

test('Q17 Kompendium kl. IV opisuje ostrosłupy; klasy V–VIII bez zmian zakresu', async () => {
  const { trescDlaKlasy } = await import('../public/js/encyklopedia/logika.js');
  const h = json('../public/data/encyklopedia/hasla/bryly.json').hasla.find((x) => x.id === 'bryly.rozpoznawanie-bryl');
  const iv = trescDlaKlasy(h, 4);
  for (const [pole, ids] of [['bloki', ['b4', 'b6', 'b7']], ['przyklady', ['p4']], ['typoweBledy', ['e3']]]) {
    for (const id of ids) assert.ok(iv[pole].some((e) => e.id === id), id);
  }
  for (const id of ['b8', 'b9']) assert.ok(iv.bloki.some((e) => e.id === id), id);
  assert.ok(!iv.bloki.some((e) => e.id === 'b5'), 'opis brył obrotowych klasy V nie wszedł do klasy IV');
  assert.deepEqual(iv.grafiki.map((g) => g.plik), ['bryly/prostopadloscian-elementy.svg', 'bryly/bryly-rozne.svg', 'bryly/elementy-graniastoslupa-ostroslupa.svg']);
  for (const k of [5, 6, 8]) assert.ok(!trescDlaKlasy(h, k).bloki.some((e) => ['b8', 'b9'].includes(e.id)), `kl${k}`);
  assert.equal(tytul(h.id, 4), zag(4, 'kl4.prostopadloscian').nazwa);
  assert.ok(h.wymaganiaPodstawy.includes('M.IV-VI.4.18'));
});

const R = await import('../public/js/generatory/rysunki.js');
const { utworzPytanie } = await import('../public/js/rdzen/silnik.js');
const linie = (svg) => [...svg.matchAll(/<line x1="([\d.-]+)" y1="([\d.-]+)" x2="([\d.-]+)" y2="([\d.-]+)"[^>]*?(stroke-dasharray)?[^>]*?\/>/g)];

test('Q17 rysunki: liczba krawędzi (w tym przerywanych) i etykiety zgadzają się z bryłą, nic się nie nakłada', async () => {
  const { sprawdzSvg } = await import('../narzedzia/encyklopedia/grafiki.js');
  // [liczba krawędzi, liczba krawędzi niewidocznych]
  const OCZEKIWANE = {
    prostopadloscian: [12, 3], szescian: [12, 3], g3: [9, 3], g5: [15, 3], g6: [18, 5],
    o3: [6, 3], o4: [8, 3], o5: [10, 3], o6: [12, 5],
  };
  assert.equal(new Set(Object.values(R.BRYLY_DO_ROZPOZNANIA)).size, 12);
  for (const kod of Object.keys(R.BRYLY_DO_ROZPOZNANIA)) {
    const svg = R.rysunekSvg(kod);
    assert.deepEqual(sprawdzSvg(Buffer.from(svg)), [], kod);
    assert.ok(svg.includes(`>${R.BRYLY_DO_ROZPOZNANIA[kod]}</text>`), kod);
    if (!OCZEKIWANE[kod]) continue;
    const k = R.krawedzie(kod);
    assert.deepEqual([k.length, k.filter((x) => !x.widoczna).length], OCZEKIWANE[kod], kod);
    assert.equal(linie(svg).length, OCZEKIWANE[kod][0], kod);
    assert.equal((svg.match(/<line [^>]*stroke-dasharray/g) ?? []).length, OCZEKIWANE[kod][1], kod);
    // Dwie krawędzie o wspólnym końcu nie mogą leżeć prawie na sobie (kąt co najmniej 6°).
    const odcinki = linie(svg).map((m) => [[+m[1], +m[2]], [+m[3], +m[4]]]);
    const takiSam = (a, b) => a[0] === b[0] && a[1] === b[1];
    for (const [i, x] of odcinki.entries()) {
      for (const y of odcinki.slice(i + 1)) {
        for (const a of [0, 1]) {
          for (const b of [0, 1]) {
            if (!takiSam(x[a], y[b])) continue;
            const kat = (p, q) => Math.atan2(q[1] - p[1], q[0] - p[0]);
            const d = Math.abs(kat(x[a], x[1 - a]) - kat(y[b], y[1 - b]));
            assert.ok(Math.min(d, 2 * Math.PI - d) > (6 * Math.PI) / 180, `${kod}: krawędzie się nakładają`);
          }
        }
      }
    }
  }
  // Pionowe krawędzie graniastosłupów (także niewidoczne) nie mogą się zlewać.
  for (const kod of ['g3', 'g5', 'g6']) {
    for (const opisany of [false, true]) {
      const x = linie(R.rysunekSvg(kod, opisany)).filter((m) => m[1] === m[3]).map((m) => Number(m[1])).sort((p, q) => p - q);
      assert.equal(x.length, Number(kod[1]), kod);
      x.slice(1).forEach((v, i) => assert.ok(v - x[i] >= 12, kod + ': ' + x));
    }
  }
  for (const kod of ['g3', 'g5', 'g6', 'o4', 'o5', 'o6']) {
    const svg = R.rysunekSvg(kod, true);
    assert.deepEqual(sprawdzSvg(Buffer.from(svg)), [], kod);
    const { dol, gora, szczyt } = R.wierzcholki(kod);
    assert.deepEqual([...svg.matchAll(/<text [^>]*>([^<]*)<\/text>/g)].map((m) => m[1]), [...dol, ...(gora ?? [szczyt])], kod);
  }
});

test('Q17 rysunki w pytaniach: tylko klasa IV, tekst zastępczy bez odpowiedzi, każda bryła i element osiągalne', () => {
  const g = GENERATORY.find((x) => x.id === 'kl4.figury.graniastoslupy');
  for (const poziom of [1, 2]) {
    const widziane = new Set();
    for (let seed = 0; seed < 3000; seed++) {
      const p = g.generuj(utworzLosowanie(seed), poziom);
      const r = R.rysunekPytania(p.klucz);
      const [, , kod, tryb, rodzaj] = p.klucz.split(':');
      assert.equal(Boolean(r), p.klucz.startsWith('kl4.prostopadloscian:rysunek:'), p.klucz);
      if (!r) continue;
      assert.ok(r.src.startsWith('data:image/svg+xml,'), p.klucz);
      assert.doesNotMatch(r.alt, /słup|walec|walca|stożek|stożka|kula|kuli|sześcian|ścian|podstaw/i);
      widziane.add(tryb === 'bryla' ? `bryla:${kod}` : `opis:${rodzaj}`);
      const opisany = tryb === 'opis';
      assert.equal(decodeURIComponent(r.src.split(',')[1]), R.rysunekSvg(kod, opisany));
    }
    for (const kod of Object.keys(R.BRYLY_DO_ROZPOZNANIA)) assert.ok(widziane.has(`bryla:${kod}`), `p${poziom} ${kod}`);
    for (const e of ['krawedzBoczna', 'krawedzPodstawy', 'scianaBoczna', 'podstawa', 'wierzcholek']) assert.ok(widziane.has(`opis:${e}`), `p${poziom} ${e}`);
  }
  for (const x of GENERATORY.filter((y) => y.id !== g.id)) {
    for (let seed = 0; seed < 20; seed++) {
      const w = utworzPytanie(x, { los: utworzLosowanie(seed), poziom: 1 + (seed % 3) });
      if (w.ok) assert.equal(R.rysunekPytania(w.pytanie.klucz), null, x.id);
    }
  }
});

test('Q17 ilustracja w Kompendium jest zgodna z funkcją rysującą; quiz pokazuje rysunek przez <img>', () => {
  assert.equal(tekst('../public/data/encyklopedia/grafiki/bryly/elementy-graniastoslupa-ostroslupa.svg').replace(/\r/g, '').trim(), R.ilustracjaElementow());
  const quiz = tekst('../public/js/quiz.js');
  assert.match(quiz, /czesciRysunku\(pytanie, element\)/);
  assert.doesNotMatch(quiz, /innerHTML/);
});

test('Q17 podpis sześciu brył: w klasie IV bez „wielościanów” i „brył obrotowych”, w starszych jak dotąd', async () => {
  const { trescDlaKlasy } = await import('../public/js/encyklopedia/logika.js');
  const h = json('../public/data/encyklopedia/hasla/bryly.json').hasla.find((x) => x.id === 'bryly.rozpoznawanie-bryl');
  for (const k of [4, 5, 6, 8]) {
    const g = trescDlaKlasy(h, k).grafiki.filter((x) => x.plik === 'bryly/bryly-rozne.svg');
    assert.equal(g.length, 1, `kl${k}: rysunek raz`);
    if (k === 4) assert.doesNotMatch(`${g[0].podpis} ${g[0].opis}`, /wielościan|obrotow/i);
    else assert.equal(g[0].podpis, 'Wybrane bryły: trzy wielościany i trzy bryły obrotowe.', `kl${k}`);
  }
});

// Atrapa elementu DOM: tyle, ile potrzebują części pytania z rysunkiem.
function atrapa(znacznik, klasa, tekstElementu) {
  return {
    znacznik, klasa, textContent: tekstElementu, dzieci: [], atrybuty: {},
    append(...d) { this.dzieci.push(...d); },
    setAttribute(n, w) { this.atrybuty[n] = w; },
  };
}

// Niezależne rozwiązanie zadania wyłącznie na podstawie wersji tekstowej.
function rozwiazZOpisu(opis, pytanie) {
  const zbior = (s) => [...s].sort().join('');
  const RDZENIE = { 3: 'trój', 4: 'czworo', 5: 'pięcio', 6: 'sześcio' };
  if (pytanie === 'Jak nazywa się opisana bryła?') {
    if (/w kształcie kół/.test(opis)) return (o) => o === 'walec';
    if (/w kształcie koła/.test(opis)) return (o) => o === 'stożek';
    if (/tak samo daleko od środka/.test(opis)) return (o) => o === 'kula';
    if (/kwadrat tej samej/.test(opis)) return (o) => o === 'sześcian';
    if (/Wszystkie są prostokątami/.test(opis)) return (o) => o === 'prostopadłościan';
    const n = Number(/(\d) bok/.exec(opis)[1]);
    assert.equal(Number(/pozostałych ścian: (\d)/.exec(opis)[1]), n, opis);
    const rodzaj = /to prostokąt/.test(opis) ? 'graniastosłup' : 'ostrosłup';
    return (o) => o === `${rodzaj} ${RDZENIE[n]}kątny`;
  }
  const dol = /Na dole leżą punkty ([A-Z, ]+),/.exec(opis)[1].split(', ');
  const gora = /Na górze leżą punkty ([A-Z, ]+),/.exec(opis)?.[1].split(', ');
  const szczyt = /Punkt (\p{Lu}) leży wyżej/u.exec(opis)?.[1];
  const obwod = (l) => l.map((x, i) => [x, l[(i + 1) % l.length]]);
  const miedzy = gora ? [.../Odcinki łączą też: (.+)\./.exec(opis)[1].matchAll(/(\p{Lu}) z (\p{Lu})/gu)].map((m) => [m[1], m[2]]) : dol.map((x) => [x, szczyt]);
  const nad = new Map(miedzy);
  const boczne = obwod(dol).map(([a, b]) => (gora ? [a, b, nad.get(b), nad.get(a)] : [a, b, szczyt]).join(''));
  const jeden = (lista) => {
    assert.equal(lista.length, 1, pytanie);
    return (o) => zbior(o) === zbior(lista[0]);
  };
  let m;
  if ((m = /^Która krawędź boczna .* z wierzchołka (\p{Lu})\?/u.exec(pytanie))) return jeden([m[1] + nad.get(m[1])]);
  if ((m = /^Która krawędź .*podstawy .* do ściany bocznej (\p{Lu}+)\?/u.exec(pytanie))) {
    return jeden(obwod(dol).filter((k) => k.every((x) => m[1].includes(x))).map((k) => k.join('')));
  }
  if ((m = /^Która ściana boczna .* krawędź (\p{Lu}+)\?/u.exec(pytanie))) return jeden(boczne.filter((s) => [...m[1]].every((x) => s.includes(x))));
  if (pytanie.startsWith('Który wielokąt jest górną')) return jeden([gora.join('')]);
  if (pytanie.startsWith('Który wielokąt jest')) return jeden([dol.join('')]);
  if ((m = /^Który wierzchołek górnej .* z wierzchołkiem (\p{Lu})\?/u.exec(pytanie))) return (o) => o === nad.get(m[1]);
  assert.ok(pytanie.startsWith('W którym punkcie'), pytanie);
  return (o) => o === szczyt;
}

test('Q17 dostępność: każda wersja tekstowa daje się rozwiązać i nie nazywa odpowiedzi', () => {
  const g = GENERATORY.find((x) => x.id === 'kl4.figury.graniastoslupy');
  const opisy = new Map();
  let zRysunkiem = 0;
  for (const poziom of [1, 2, 3]) {
    for (let seed = 0; seed < 3000; seed++) {
      const w = utworzPytanie(g, { los: utworzLosowanie(seed), poziom });
      const { klucz, tresc, odpowiedzi, indeksPoprawnej } = w.pytanie;
      const r = R.rysunekPytania(klucz);
      const czesci = R.czesciRysunku(w.pytanie, atrapa);
      if (!r) {
        assert.deepEqual(czesci, []);
        continue;
      }
      zRysunkiem++;
      const [obraz, tekstowa] = czesci;
      assert.deepEqual([obraz.znacznik, tekstowa.znacznik, tekstowa.dzieci[0].znacznik], ['img', 'details', 'summary']);
      assert.match(obraz.alt, /wersja tekstowa/);
      const [, opis, pytanie] = tekstowa.dzieci.map((d) => d.textContent);
      assert.equal(pytanie, r.pytanie ?? tresc);
      assert.doesNotMatch(opis, /słup|walec|walca|stożek|kula|sześcian|prostopadło|podstaw|boczn|krawęd|kątn|undefined/i);
      assert.doesNotMatch(pytanie, /rysun/i);
      const poprawne = odpowiedzi.filter(rozwiazZOpisu(opis, pytanie));
      assert.deepEqual(poprawne, [odpowiedzi[indeksPoprawnej]], `${opis} ${pytanie} ${odpowiedzi}`);
      // Różne bryły i zestawy punktów mają różne opisy.
      const rysunek = `${klucz.split(':')[2]}:${klucz.split(':')[3]}`;
      assert.equal(opisy.get(`${opis}|${klucz.split(':')[3]}`) ?? rysunek, rysunek);
      opisy.set(`${opis}|${klucz.split(':')[3]}`, rysunek);
    }
  }
  assert.ok(zRysunkiem > 3000);
});

test('Q17 dostępność: litery wierzchołków są dla czytnika rozdzielone; inne klasy bez wersji tekstowych', () => {
  const klucz = 'kl4.prostopadloscian:rysunek:g5:opis:scianaBoczna:ABGF';
  const [widoczna, dlaCzytnika] = R.odpowiedzLiterowa(klucz, 'ABGF', atrapa).dzieci;
  assert.deepEqual([widoczna.textContent, widoczna.atrybuty['aria-hidden'], dlaCzytnika.textContent, dlaCzytnika.klasa], ['ABGF', 'true', 'A B G F', 'tylko-dla-czytnika']);
  assert.equal(R.odpowiedzLiterowa(klucz, 'S', atrapa), null);
  assert.equal(R.odpowiedzLiterowa('kl5.cokolwiek', 'ABGF', atrapa), null);
  for (const x of GENERATORY.filter((y) => y.id !== 'kl4.figury.graniastoslupy')) {
    const w = utworzPytanie(x, { los: utworzLosowanie(1), poziom: 1 });
    if (w.ok) assert.deepEqual(R.czesciRysunku(w.pytanie, atrapa), [], x.id);
  }
  assert.match(tekst('../public/css/style.css'), /\.wersja-tekstowa summary \{[^}]*min-height: 48px/);
});
