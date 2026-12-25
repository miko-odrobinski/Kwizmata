import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { zbudujChemie } from '../narzedzia/chemia/narzedzie.js';
import { sprawdzSvg } from '../narzedzia/encyklopedia/grafiki.js';
import { dzialyDoWyboru, przygotujQuiz } from '../public/js/aplikacja/logika.js';
import { utworzLosowanie } from '../public/js/rdzen/losowanie.js';
import { utworzPytanie } from '../public/js/rdzen/silnik.js';
import { rysunekPytania as rysunekMatematyki } from '../public/js/generatory/rysunki.js';
import { CHEMIA } from '../public/chemia/js/przedmiot.js';
import { GENERATORY_CHEMII } from '../public/chemia/js/generatory/rejestr.js';
import { rysunekPytania } from '../public/chemia/js/rysunki.js';
import * as D from '../public/chemia/js/generatory/dane.js';

const DANE = new URL('../public/chemia/data/', import.meta.url);
const json = (n) => JSON.parse(readFileSync(new URL(n, DANE), 'utf8'));
const program = json('program.json');
const mapa = json('encyklopedia/mapa.json');
const { bledy, hasla, pliki } = zbudujChemie();
const zagadnienia = program.klasy.flatMap((k) => k.dzialy.flatMap((d) => d.zagadnienia.map((z) => ({ ...z, klasa: k.klasa }))));
const KODY = Object.keys(program.wymagania);
const generator = new Map(GENERATORY_CHEMII.map((g) => [g.id, g]));
const tekstOdp = (o) => (typeof o === 'string' ? o : o.tekst);

test('program chemii: 79 wymagań szczegółowych, klasy VII i VIII jako podział nieurzędowy', () => {
  assert.equal(KODY.length, 79);
  assert.deepEqual(program.klasy.map((k) => k.klasa), [7, 8]);
  assert.equal(program.wersjaPodstawy, 'pp2017');
  assert.ok(program.uwagaPodzial && program.zrodlo.url);
  for (const z of zagadnienia) assert.ok(z.id.startsWith(`chem${z.klasa}.`), z.id);
});

test('generatory: deklarują wymagania, a każde wymaganie zagadnienia ma swój generator', () => {
  for (const z of zagadnienia) {
    const sprawdzane = new Set(z.generatory.flatMap((id) => generator.get(id).wymagania));
    for (const kod of z.wymagania) {
      // X.2 w zagadnieniu o kwasach tłuszczowych pytają banki zagadnienia o tłuszczach
      if (z.id === 'chem8.kwasy-tluszczowe' && kod.endsWith('.X.2')) continue;
      assert.ok(sprawdzane.has(kod.replace('C.VII-VIII.', '')), `${z.id}: żaden generator nie pyta o ${kod}`);
    }
  }
  for (const g of GENERATORY_CHEMII) {
    const dozwolone = new Set(zagadnienia.filter((z) => z.generatory.includes(g.id)).flatMap((z) => z.wymagania));
    for (const w of g.wymagania) assert.ok(dozwolone.has(`C.VII-VIII.${w}`), `${g.id}: obcy kod ${w}`);
  }
});

test('pokrycie: wymaganie → zagadnienie → generator → hasło', () => {
  const haslo = new Map(hasla.map((h) => [h.id, h]));
  for (const kod of KODY) {
    const zz = zagadnienia.filter((z) => z.wymagania.includes(kod));
    assert.ok(zz.length, `brak zagadnienia: ${kod}`);
    for (const z of zz) {
      assert.ok(z.generatory.length, z.id);
      for (const g of z.generatory) assert.ok(generator.has(g), `${z.id}: brak generatora ${g}`);
      const ids = mapa.zagadnienia[z.id]?.klasy?.[z.klasa]?.hasla ?? [];
      assert.ok(ids.some((id) => haslo.get(id).wymaganiaPodstawy.includes(kod)), `${z.id}: brak hasła dla ${kod}`);
    }
  }
  const uzyte = new Set(zagadnienia.flatMap((z) => z.generatory));
  assert.deepEqual([...generator.keys()].filter((id) => !uzyte.has(id)), []);
});

test('Kompendium chemii: poprawne, kompletne hasła i aktualne pliki', () => {
  assert.deepEqual(bledy, []);
  assert.equal(hasla.length, 60);
  for (const h of hasla) {
    assert.ok(h.bloki.some((b) => b.rodzaj === 'definicja' || b.rodzaj === 'tekst'), h.id);
    assert.ok(h.przyklady.length && h.typoweBledy.length, h.id);
  }
  for (const [n, tresc] of Object.entries(pliki)) assert.equal(readFileSync(new URL(`encyklopedia/${n}`, DANE), 'utf8').replace(/\r\n/g, '\n'), tresc, n);
});

test('rysunki: każdy plik SVG jest bezpieczny i używany; piktogramy i wykresy w quizie', () => {
  const korzen = new URL('encyklopedia/grafiki/', DANE);
  const svg = readdirSync(korzen, { recursive: true }).map((p) => p.replaceAll('\\', '/')).filter((p) => p.endsWith('.svg'));
  const uzyte = new Set(hasla.flatMap((h) => (h.grafiki ?? []).map((g) => g.plik)));
  assert.deepEqual(svg.filter((p) => !uzyte.has(p)), []);
  for (const p of svg) assert.deepEqual(sprawdzSvg(readFileSync(new URL(p, korzen), 'utf8')), [], p);
  for (const klucz of ['x:pikt:GHS06', 'chem7.rozpuszczalnosc.wykres:rozp:kno3:2']) {
    assert.deepEqual(sprawdzSvg(decodeURIComponent(rysunekPytania(klucz).src.split(',')[1])), [], klucz);
  }
});

test('quiz: każdy dział na każdym poziomie daje 30 różnych pytań tylko ze swojej klasy', () => {
  for (const klasa of [7, 8]) {
    for (const poziom of [1, 2, 3]) {
      const dzialy = dzialyDoWyboru(program, poziom, klasa, CHEMIA);
      assert.equal(dzialy.length, 5);
      for (const d of dzialy) {
        const w = przygotujQuiz(program, { dzialy: [d.id], liczba: 30, poziom, klasa }, utworzLosowanie(`${klasa}${poziom}${d.id}`), CHEMIA);
        assert.equal(w.pytania.length, 30, `${klasa}/${poziom}/${d.id}`);
        assert.equal(new Set(w.pytania.map((p) => p.tresc)).size, 30);
        for (const p of w.pytania) assert.ok(p.generator.startsWith(`chem${klasa}.`), p.generator);
      }
    }
  }
});

// ---------- kontrola chemiczna ----------

const losowe = (g, fn, ile = 300) => {
  for (const poziom of [1, 2, 3]) {
    const los = utworzLosowanie(`${g.id}:${poziom}`);
    for (let i = 0; i < ile; i++) {
      const w = utworzPytanie(g, { los, poziom, limitProb: 1 });
      assert.ok(w.ok, `${g.id} p${poziom}: ${w.powod}`);
      const p = w.pytanie;
      const [typ, ...a] = p.klucz.slice(g.id.length + 1).split(':');
      fn({ typ, a, p, dobra: tekstOdp(p.odpowiedzi[p.indeksPoprawnej]), zle: p.odpowiedzi.filter((_, j) => j !== p.indeksPoprawnej).map(tekstOdp) });
    }
  }
};

const sumaAtomow = (w) => Object.values(D.rozbierz(w).atomy).reduce((x, y) => x + y, 0);
const R = (id, i) => D.ROZPUSZCZALNOSC[id][1][i];
const WZORY = {
  'chem7.atom-i-uklad.oblicz': (typ, [z]) => {
    const powloki = z <= 2 ? [z] : z <= 10 ? [2, z - 2] : z <= 18 ? [2, 8, z - 10] : [2, 8, 8, z - 18];
    if (typ === 'powloki' || typ === 'okres') return powloki.length;
    if (typ === 'wal') return powloki.at(-1);
    if (typ === 'grupa') return z === 2 ? 18 : z <= 2 || powloki.length === 4 || powloki.at(-1) <= 2 ? powloki.at(-1) : powloki.at(-1) + 10;
    return null;
  },
  // zapisAZ: argumenty to Z, A i „n”/„p” – o co pyta zadanie
  'chem7.skladniki-atomu.oblicz': (typ, [x, y, co]) => (typ === 'A' ? x + y : typ === 'n' || co === 'n' ? y - x : x),
  'chem7.czasteczki.zapisy': (typ, [k, w]) => (typ === 'atomy' ? k * sumaAtomow(w) : null),
  'chem7.jony.oblicz': (typ, [z, q]) => (typ === 'e' ? z - q : typ === 'p' ? z : null),
  'chem7.rownania.masa': (typ, [x, y]) => (typ === 'suma' ? x + y : x - y),
  'chem7.powietrze-i-gazy.oblicz': (typ, [V, u]) => V * u,
  'chem7.rozpuszczalnosc.oblicz': (typ, [id, i, k]) => ({ odczyt: () => R(id, i), woda: () => R(id, i) * k, roznica: () => R(id, k) - R(id, i) }[typ]?.() ?? null),
  'chem7.rozpuszczalnosc.wykres': (typ, [id, i]) => R(id, i),
  'chem7.stezenie.oblicz': (typ, [x, y, z]) => ({
    ms: () => (x * y) / 100, mr: () => (x * 100) / y, woda: () => y - (x * y) / 100, cp: () => (x / y) * 100,
    gestosc: () => (x * y * z) / 100, rozp: () => (x / (100 + x)) * 100, roz: () => x / z,
  })[typ](),
  'chem7.gestosc.oblicz': (typ, [x, y]) => ({ m: x * y, rho: x / y, V: x / y })[typ],
  'chem8.alkany.szereg': null,
};
const ulamek = (x) => {
  const [a, b = 1] = x.split('/').map(Number);
  return Number.isNaN(a / b) ? x : a / b;
};
const liczba = (tekst) => Number(/^[−-]?\d[\d\s\u00a0]*(,\d+)?/.exec(tekst)?.[0].replace(/\s/g, '').replace(',', '.').replace('−', '-') ?? NaN);

test('zadania rachunkowe: poprawna odpowiedź zgadza się z niezależnym przeliczeniem', () => {
  const sprawdzone = new Map();
  for (const g of GENERATORY_CHEMII.filter((x) => !x.pozycje)) {
    const wzor = WZORY[g.id] ?? (/^chem8\..*(alkan|alken|eten)/.test(g.id) ? (typ, [rodzaj, n]) => (typ === 'wodor' ? { an: 2 * n + 2, en: 2 * n, yn: 2 * n - 2 }[rodzaj] : null) : null);
    if (!wzor) continue;
    losowe(g, ({ typ, a, p, dobra }) => {
      const oczekiwana = wzor(typ, a.map((x) => ulamek(x)));
      if (oczekiwana === null || oczekiwana === undefined) return;
      sprawdzone.set(g.id, (sprawdzone.get(g.id) ?? 0) + 1);
      assert.ok(Math.abs(liczba(dobra) - oczekiwana) < 1e-9 * Math.max(1, Math.abs(oczekiwana)), `${p.klucz}: ${dobra} ≠ ${oczekiwana}`);
    });
  }
  for (const id of Object.keys(WZORY).filter((x) => WZORY[x])) assert.ok(sprawdzone.get(id), `nic nie przeliczono: ${id}`);
});

// Równania wyłuskane z tekstu: składniki to wzory chemiczne (bez wzorów półstrukturalnych z „–” i „=”).
const SKLADNIK = String.raw`\d*(?:[A-Z][a-z]?[₀-₉]*|\((?=[A-Z])|\)[₀-₉]*)+(?:[⁰¹²³⁴⁵⁶⁷⁸⁹]*[⁺⁻])?`;
const STRONA = `${SKLADNIK}(?: \\+ ${SKLADNIK})*`;
const ROWNANIE = new RegExp(`(?<![\\p{L}\\p{N}–=(\\-])${STRONA} → ${STRONA}(?![\\p{L}\\p{N}–=])`, 'gu');
const zTex = (s) => s.replace(/\\rightarrow/g, '→').replace(/\^\{\\text\{([^}]*)\}\}/g, (_, x) => [...x].map((c) => (c === '+' ? '⁺' : c === '−' ? '⁻' : D.gorny(c))).join(''))
  .replace(/_\{(\d+)\}/g, (_, n) => D.dolny(n)).replace(/\\text\{([^}]*)\}/g, '$1').replace(/(^|\s)(\d+) (?=[A-Z(])/g, '$1$2');
// Zapis powstawania jonu („Na → Na⁺”) celowo pomija elektron.
const bezElektronow = (r) => /^([A-Z][a-z]?) → \1[⁰¹²³⁴⁵⁶⁷⁸⁹]*[⁺⁻]$/.test(r);

test('równania w poprawnych odpowiedziach, objaśnieniach i hasłach są zbilansowane (atomy i ładunek)', () => {
  const teksty = [];
  for (const g of GENERATORY_CHEMII) {
    if (g.pozycje) for (const [, tresc, poprawna, , omowienie] of g.pozycje) teksty.push([g.id, tresc], [g.id, poprawna], [g.id, omowienie]);
    else losowe(g, ({ p, dobra }) => teksty.push([g.id, dobra], [g.id, p.omowienie]), 60);
  }
  for (const h of hasla) {
    const zbierz = (x) => {
      if (typeof x === 'string') teksty.push([h.id, x]);
      else if (x && typeof x === 'object') for (const [k, v] of Object.entries(x)) if (k !== 'typoweBledy' && k !== 'zapis') zbierz(v);
    };
    zbierz(h);
    for (const w of h.wzory ?? []) teksty.push([h.id, zTex(w.zapis)]);
  }
  let ile = 0;
  const zle = new Set();
  for (const [skad, t] of teksty) {
    // schematy do samodzielnego zbilansowania są celowo niezbilansowane
    if (/Dobierz współczynniki|schemat/i.test(t)) continue;
    for (const [r] of String(t).matchAll(ROWNANIE)) {
      if (bezElektronow(r)) continue;
      ile += 1;
      let ok = false;
      try { ok = D.czyZbilansowane(r); } catch { /* nieczytelny wzór */ }
      if (!ok) zle.add(`${skad}: ${r}`);
    }
  }
  assert.deepEqual([...zle], []);
  assert.ok(ile > 200, String(ile));
  for (const [, r] of D.ROWNANIA) assert.ok(D.czyZbilansowane(r), r);
  for (const [czast, jonowo] of D.STRACENIA) assert.ok(D.czyZbilansowane(czast) && D.czyZbilansowane(jonowo), czast);
});

test('dobieranie współczynników: tylko poprawna odpowiedź jest zbilansowana', () => {
  for (const id of ['chem7.rownania.bilans', 'chem8.otrzymywanie-soli.rownania']) {
    losowe(generator.get(id), ({ typ, p, dobra, zle }) => {
      if (typ !== 'r' && typ !== 'rown') return;
      assert.ok(D.czyZbilansowane(dobra), p.klucz);
      for (const z of zle) assert.ok(!D.czyZbilansowane(z), `${p.klucz}: ${z}`);
    });
  }
});

test('wzory tlenków i soli są elektrycznie obojętne', () => {
  for (const [s, , w] of D.TLENKI) {
    const { atomy } = D.rozbierz(D.wzorTlenku(s, w));
    assert.equal(atomy[s] * w, atomy.O * 2, s);
  }
  for (const [kation, reszta] of D.SOLE) {
    const wzor = D.wzorSoli(kation, reszta);
    const metal = D.rozbierz(wzor).atomy[kation[0]];
    const atomyReszty = D.rozbierz(reszta[0]).atomy;
    const [e, n] = Object.entries(atomyReszty)[0];
    assert.equal(metal * kation[1], (D.rozbierz(wzor).atomy[e] / n) * reszta[1], wzor);
  }
});

test('banki pytań: cztery różne odpowiedzi, unikatowe treści, znane wymagania', () => {
  const zle = [];
  const tresci = new Set();
  for (const g of GENERATORY_CHEMII.filter((x) => x.pozycje)) {
    for (const [, tresc, poprawna, dystraktory, omowienie, kod] of g.pozycje) {
      if (new Set([poprawna, ...dystraktory]).size !== 4 || tresci.has(tresc) || !omowienie || !KODY.includes(`C.VII-VIII.${kod}`)) zle.push(`${g.id}: ${tresc}`);
      tresci.add(tresc);
    }
  }
  assert.deepEqual(zle, []);
});

test('rysunki matematyki nie dopasowują się do kluczy chemii (odpowiedzi literowe, np. CO)', () => {
  for (const g of GENERATORY_CHEMII) losowe(g, ({ p }) => assert.equal(rysunekMatematyki(p.klucz), null, p.klucz), 20);
});

// ---------- poprawki po audycie Q18c ----------
test('wskaźniki: jedna obronna odpowiedź i jednolity rodzaj gramatyczny', () => {
  losowe(generator.get('chem8.wskazniki-i-ph.zadania'), ({ typ, a, dobra, zle, p }) => {
    if (typ !== 'barwa') return;
    if (a[0] === 'oranż metylowy') assert.equal(dobra, a[1] === '0' ? 'czerwona' : 'żółta', p.klucz);
    for (const o of [dobra, ...zle]) assert.match(o, /a$/, p.klucz);
    for (const o of zle) assert.ok(!['pomarańczowo-żółta', 'pomarańczowa', 'fioletowa', 'zielona'].includes(o), p.klucz);
  });
});

test('krystalizacja: bez NaCl, a 40 °C to 36 g', () => {
  assert.equal(D.ROZPUSZCZALNOSC.nacl[1][2], 36);
  losowe(generator.get('chem7.rozpuszczalnosc.oblicz'), ({ typ, a, p }) => { if (typ === 'roznica') assert.notEqual(a[0], 'nacl', p.klucz); });
});

test('nazwy soli: inna wartościowość tego samego metalu jest wśród odpowiedzi', () => {
  let ile = 0;
  losowe(generator.get('chem8.sole-wzory-i-nazwy.zadania'), ({ typ, a: [metal], dobra, zle, p }) => {
    if (typ !== 'nazwa' || !['Fe', 'Cu', 'Pb'].includes(metal)) return;
    ile += 1;
    const bezLiczby = (n) => n.replace(/\([IV]+\)$/, '');
    assert.ok(zle.some((z) => z !== dobra && bezLiczby(z) === bezLiczby(dobra)), `${p.klucz}: ${zle}`);
  });
  assert.ok(ile > 20);
});

test('piktogramy: wszystkie 9 znaków GHS; rysunki wzorów strukturalnych i zapisu atomu', () => {
  for (let i = 1; i <= 9; i++) assert.ok(rysunekPytania(`x:pikt:GHS0${i}`), `GHS0${i}`);
  const atomy = (klucz) => [...decodeURIComponent(rysunekPytania(klucz).src).matchAll(/>([CHO])<\/text>/g)].reduce((w, [, s]) => ({ ...w, [s]: (w[s] ?? 0) + 1 }), {});
  for (const n of [1, 2, 3, 4]) {
    assert.deepEqual(atomy(`g:struktura:ol:${n}`), { C: n, H: 2 * n + 2, O: 1 });
    assert.deepEqual(atomy(`g:struktura:kwas:${n}`), { C: n, H: 2 * n, O: 2 });
    if (n > 1) {
      assert.deepEqual(atomy(`g:struktura:en:${n}`), { C: n, H: 2 * n });
      assert.deepEqual(atomy(`g:struktura:yn:${n}`), { C: n, H: 2 * n - 2 });
    }
  }
  for (const id of ['chem8.alkeny-i-alkiny.szereg', 'chem8.alkohole.wzory', 'chem8.kwasy-karboksylowe.wzory', 'chem7.skladniki-atomu.oblicz']) {
    let rysunki = 0;
    losowe(generator.get(id), ({ typ, p }) => {
      if (typ !== 'struktura' && typ !== 'zapisAZ') return;
      rysunki += 1;
      assert.deepEqual(sprawdzSvg(decodeURIComponent(rysunekPytania(p.klucz).src.split(',')[1])), [], p.klucz);
    }, 100);
    assert.ok(rysunki, id);
  }
});

test('klasa VII: równania reakcji bez zapisów jonowych', () => {
  const rownania = hasla.find((h) => h.id === 'reakcje.rownania');
  assert.doesNotMatch(JSON.stringify([rownania, generator.get('chem7.rownania.pojecia').pozycje]), /[⁺⁻]|\^\{/);
});

