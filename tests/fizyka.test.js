import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { zbudujFizyke } from '../narzedzia/fizyka/narzedzie.js';
import { sprawdzSvg } from '../narzedzia/encyklopedia/grafiki.js';
import { dzialyDoWyboru, przygotujQuiz } from '../public/js/aplikacja/logika.js';
import { utworzLosowanie } from '../public/js/rdzen/losowanie.js';
import { utworzPytanie } from '../public/js/rdzen/silnik.js';
import { FIZYKA } from '../public/fizyka/js/przedmiot.js';
import { GENERATORY_FIZYKI } from '../public/fizyka/js/generatory/rejestr.js';
import { rysunekPytania } from '../public/fizyka/js/rysunki.js';

const DANE = new URL('../public/fizyka/data/', import.meta.url);
const json = (n) => JSON.parse(readFileSync(new URL(n, DANE), 'utf8'));
const program = json('program.json');
const mapa = json('encyklopedia/mapa.json');
const { bledy, hasla, pliki } = zbudujFizyke();
const zagadnienia = program.klasy.flatMap((k) => k.dzialy.flatMap((d) => d.zagadnienia.map((z) => ({ ...z, klasa: k.klasa }))));
const KODY = Object.keys(program.wymagania);
const generator = new Map(GENERATORY_FIZYKI.map((g) => [g.id, g]));

test('program fizyki: 106 wymagań (97 obowiązkowych), podział na klasy VII i VIII oznaczony jako nieurzędowy', () => {
  assert.equal(KODY.length, 106);
  assert.equal(KODY.filter((k) => !program.wymagania[k].fakultatywne).length, 97);
  assert.deepEqual(program.klasy.map((k) => k.klasa), [7, 8]);
  assert.equal(program.wersjaPodstawy, 'pp2017');
  assert.ok(program.uwagaPodzial);
  for (const z of zagadnienia) assert.ok(z.id.startsWith(`fiz${z.klasa}.`), z.id);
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

test('Kompendium fizyki: poprawne, kompletne hasła i aktualne pliki', () => {
  assert.deepEqual(bledy, []);
  assert.equal(hasla.length, 63);
  for (const h of hasla) {
    assert.ok(h.bloki.some((b) => b.rodzaj === 'definicja' || b.rodzaj === 'tekst'), h.id);
    for (const klasa of h.klasy) assert.ok(h.przyklady.some((p) => (p.klasy ?? h.klasy).includes(klasa)), `${h.id}: brak przykładu dla klasy ${klasa}`);
    assert.ok(h.typoweBledy.length, h.id);
  }
  for (const [n, tresc] of Object.entries(pliki)) assert.equal(readFileSync(new URL(`encyklopedia/${n}`, DANE), 'utf8').replace(/\r\n/g, '\n'), tresc, n);
});

test('rysunki: każdy plik SVG jest bezpieczny i używany', () => {
  const korzen = new URL('encyklopedia/grafiki/', DANE);
  const pliki_ = readdirSync(korzen, { recursive: true }).map((p) => p.replaceAll('\\', '/')).filter((p) => p.endsWith('.svg'));
  const uzyte = new Set(hasla.flatMap((h) => (h.grafiki ?? []).map((g) => g.plik)));
  assert.deepEqual(pliki_.filter((p) => !uzyte.has(p)), []);
  for (const p of pliki_) assert.deepEqual(sprawdzSvg(readFileSync(new URL(p, korzen), 'utf8')), [], p);
});

test('quiz: każdy dział na każdym poziomie daje 30 różnych pytań tylko ze swojej klasy', () => {
  for (const klasa of [7, 8]) {
    for (const poziom of [1, 2, 3]) {
      const dzialy = dzialyDoWyboru(program, poziom, klasa, FIZYKA);
      assert.equal(dzialy.length, klasa === 7 ? 7 : 6);
      for (const d of dzialy) {
        const w = przygotujQuiz(program, { dzialy: [d.id], liczba: 30, poziom, klasa }, utworzLosowanie(`${klasa}${poziom}${d.id}`), FIZYKA);
        assert.equal(w.pytania.length, 30, `${klasa}/${poziom}/${d.id}`);
        assert.equal(new Set(w.pytania.map((p) => p.tresc)).size, 30);
        for (const p of w.pytania) assert.ok(p.generator.startsWith(`fiz${klasa}.`), p.generator);
      }
    }
  }
});

// ---------- niezależne przeliczenie zadań rachunkowych z danych w kluczu ----------

const liczba = (s) => {
  if (s.includes('/')) { const [a, b] = s.split('/').map(Number); return a / b; }
  return Number(s);
};
const odpowiedz = (tekst) => {
  const m = /^[−-]?\d[\d\s]*(,\d+)?/.exec(tekst);
  return m ? Number(m[0].replace(/\s/g, '').replace(',', '.').replace('−', '-')) : NaN;
};
const punkty = (s) => s.split(';').map((p) => p.split(',').map(Number));
const odcinek = (pts, i) => (pts[i + 1][1] - pts[i][1]) / (pts[i + 1][0] - pts[i][0]);
const E = { M: 6, k: 3, h: 2, '': 0, c: -2, m: -3, 'µ': -6 };

const WZORY = {
  'informacje-i-wykresy.dane': { prop: ([k, , x]) => k * x },
  'przedrostki.oblicz': { '*': (a, [, z, na, x]) => liczba(x) * 10 ** (E[z] - E[na]) },
  'niepewnosc-i-cyfry.oblicz': {
    cz: ([cyfry, miejsce, ile]) => { const n = 10 ** (String(cyfry).length - ile); return (Math.round(cyfry / n) * n) / 10 ** miejsce; },
  },
  'predkosc.oblicz': {
    v: ([s, t]) => s / t, s: ([v, t]) => v * t, t: ([s, v]) => s / v, kmh: ([v]) => v * 3.6, ms: ([v]) => v / 3.6,
    czas: ([x, pol, jed]) => x * 60 + pol, sr: ([s1, t1, s2, t2]) => (s1 + s2) / (t1 + t2), mix: ([s, min]) => s / (min / 60),
  },
  'ruch-jednostajny.oblicz': { s2: ([s1, t1, t2]) => (s1 / t1) * t2 },
  'przyspieszenie.oblicz': {
    a: ([v0, vk, t]) => (vk - v0) / t, dv: ([a, t]) => a * t, vk: ([v0, a, t]) => v0 + a * t, t: ([dv, a]) => dv / a, ham: ([dv, t]) => dv / t,
  },
  'wyznaczanie-predkosci.oblicz': { dosw: ([s, t]) => s / t },
  'sila-wypadkowa.oblicz': { F: (sily) => Math.abs(sily.reduce((a, x) => a + (x.endsWith('p') ? 1 : -1) * parseInt(x, 10), 0)) },
  'druga-zasada.oblicz': { F: ([m, a]) => m * a, a: ([F, m]) => F / m, m: ([F, a]) => F / a, opory: ([c, T, m]) => (c - T) / m },
  'ciezar-i-spadek.oblicz': { F: ([m]) => m * 10, m: ([F]) => F / 10, v: ([t]) => 10 * t, g: ([g]) => g / 100 },
  'pomiar-sily.oblicz': { dz: ([d, n]) => d * n, masa: ([F]) => F / 10 },
  'praca.oblicz': { W: ([F, s]) => F * s, F: ([W, s]) => W / s, s: ([W, F]) => W / F, h: ([m, h]) => m * 10 * h },
  'moc.oblicz': { P: ([W, t]) => W / t, W: ([P, t]) => P * t, t: ([W, P]) => W / P, kW: ([kW, min]) => kW * 1000 * min * 60 },
  'rodzaje-energii.oblicz': {
    Ep: ([m, h]) => m * 10 * h, dEp: ([m, a, b]) => m * 10 * (b - a), Ek: ([m, v]) => (m * v * v) / 2,
    dEk: ([m, a, b]) => (m * (b * b - a * a)) / 2, h: ([, h]) => h,
  },
  'zasada-zachowania-energii.oblicz': { Ek: ([m, h]) => m * 10 * h, v: ([h]) => Math.sqrt(20 * h), hmax: ([v]) => (v * v) / 20 },
  'temperatura.oblicz': { CK: ([c, p]) => c + p, KC: ([k, p]) => k - p },
  'gestosc.oblicz': {
    rho: ([m, V]) => m / V, m: ([r, V]) => r * V, V: ([r, m]) => m / r, kl: ([a, b, c, m]) => m / (a * b * c),
    cyl: ([V0, V1, m]) => m / (V1 - V0), jed: ([r]) => r * 1000,
  },
  'cisnienie-i-parcie.oblicz': { p: ([F, S]) => F / S, F: ([p, S]) => p * S, S: ([F, p]) => F / p, cm: ([F, S]) => F / (S / 10000) },
  'prawo-pascala.oblicz': { prasa: ([F, S1, S2]) => (F / S1) * S2 },
  'cisnienie-hydrostatyczne.oblicz': { p: ([r, h]) => r * 10 * h, h: ([r, p]) => p / (r * 10), rho: ([p, h]) => p / (10 * h) },
  'wypor-i-plywanie.oblicz': { Fw: ([r, V]) => r * 10 * (V / 1000), dF: ([a, b]) => a - b, V: ([r, F]) => (F / (r * 10)) * 1000 },
  'ladunek-elementarny.oblicz': { Q: ([n]) => (n * 1.6) / 10 ** Math.floor(Math.log10(n * 1.6)), n: ([q]) => q / 1.6 },
  'prad-i-natezenie.oblicz': { I: ([q, t]) => q / t, q: ([I, t]) => I * t, t: ([q, I]) => q / I, min: ([I, m]) => I * m * 60 },
  'napiecie.oblicz': { W: ([U, q]) => U * q, U: ([W, q]) => W / q, q: ([W, U]) => W / U },
  'opor.oblicz': { R: ([U, I]) => U / I, I: ([U, R]) => U / R, U: ([R, I]) => R * I, mA: ([R, I]) => R * (I / 1000) },
  'praca-i-moc-pradu.oblicz': { P: ([U, I]) => U * I, W: ([P, t]) => P * t, kWh: ([P, h]) => P * h, I: ([P, U]) => P / U },
  'drgania.oblicz': { T: ([n, t]) => t / n, f: ([n, t]) => n / t, n: ([f, t]) => f * t, fT: ([T]) => 1 / T },
  'fale-mechaniczne.oblicz': { v: ([l, f]) => l * f, lam: ([v, f]) => v / f, f: ([v, l]) => v / l, T: ([l, T]) => l / T },
  'odbicie-i-rozproszenie.oblicz': { kat: ([a]) => a, pow: ([a]) => 2 * (90 - a) },
  'zwierciadlo-plaskie.oblicz': { za: ([d]) => d, miedzy: ([d]) => 2 * d },
  'wykres-drgan.wykres': {
    xt: ([dane, co]) => { const [A, T] = String(dane).split(',').map(Number); return { A, T, f: 1 / T, droga: 4 * A }[co]; },
  },
  'wykresy-ruchu.wykres': {
    st: ([dane, co, i]) => { const p = punkty(dane); return co === 'droga' ? p.find(([t]) => t === i)[1] : odcinek(p, i); },
    vt: ([dane, co, i]) => {
      // punkty schodkowego v(t): pary (początek, koniec) każdego odcinka
      const p = punkty(dane);
      const pola = p.slice(1).map((b, j) => (b[0] - p[j][0]) * b[1]).filter((x, j) => p[j + 1][0] > p[j][0]);
      return co === 'cala' ? pola.reduce((a, b) => a + b, 0) : pola[i];
    },
  },
  'wykresy-predkosci.wykres': { vt: ([dane, co]) => { const p = punkty(dane); return co === 'a' ? Math.abs(odcinek(p, 0)) : Math.abs(p[1][1] - p[0][1]); } },
  'stany-skupienia.wykres': { topn: ([dane]) => punkty(dane)[1][1] },
};

test('zadania rachunkowe: poprawna odpowiedź zgadza się z niezależnym przeliczeniem', () => {
  const rachunkowe = GENERATORY_FIZYKI.filter((g) => /\.(oblicz|dane|wykres)$/.test(g.id));
  for (const g of rachunkowe) {
    const nazwa = g.id.replace(/^fiz\d\./, '');
    const wzory = WZORY[nazwa];
    assert.ok(wzory, `brak wzoru kontrolnego: ${g.id}`);
    for (const poziom of [1, 2, 3]) {
      const los = utworzLosowanie(`${g.id}:${poziom}`);
      for (let i = 0; i < 300; i++) {
        const w = utworzPytanie(g, { los, poziom, limitProb: 1 });
        assert.ok(w.ok, `${g.id} p${poziom}: ${w.powod}`);
        const p = w.pytanie;
        const [typ, ...reszta] = p.klucz.slice(g.id.length + 1).split(':');
        const argumenty = reszta.map((x) => (Number.isNaN(liczba(x)) ? x : liczba(x)));
        if (typ === 'plywa') { // odpowiedź opisowa: porównanie ciężaru z wyporem
          const [ciezar, wypor] = argumenty;
          assert.match(p.odpowiedzi[p.indeksPoprawnej], ciezar > wypor ? /ton|opad/i : ciezar < wypor ? /unos/i : /zawieszone/i, p.klucz);
          continue;
        }
        const oczekiwana = wzory['*'] ? wzory['*'](argumenty, [typ, ...reszta]) : wzory[typ]?.(argumenty);
        const dobra = p.odpowiedzi[p.indeksPoprawnej];
        const tekst = typeof dobra === 'string' ? dobra : dobra.tekst;
        if (Number.isFinite(oczekiwana)) {
          assert.ok(Math.abs(odpowiedz(tekst) - oczekiwana) < 1e-9 * Math.max(1, Math.abs(oczekiwana)), `${p.klucz}: ${tekst} ≠ ${oczekiwana}`);
        } else assert.fail(`${g.id}: nieobsłużony klucz ${p.klucz}`);
        const rysunek = rysunekPytania(p.klucz);
        if (g.id.endsWith('.wykres')) {
          assert.ok(rysunek, p.klucz);
          assert.deepEqual(sprawdzSvg(decodeURIComponent(rysunek.src.split(',')[1])), [], p.klucz);
        } else assert.equal(rysunek, null, p.klucz);
      }
    }
  }
});

test('banki pytań: poprawna odpowiedź nie powtarza się wśród dystraktorów, treści są unikatowe', () => {
  const bledne = [];
  for (const g of GENERATORY_FIZYKI.filter((x) => x.pozycje)) {
    const tresci = new Set();
    for (const [, tresc, poprawna, dystraktory, omowienie] of g.pozycje) {
      if (new Set([poprawna, ...dystraktory]).size !== 4 || tresci.has(tresc) || !omowienie) bledne.push(`${g.id}: ${tresc}`);
      tresci.add(tresc);
    }
  }
  assert.deepEqual(bledne, []);
});

// ---------- regresje Q18b-FIX ----------

const losowe = (id, fn, ile = 400) => {
  for (const poziom of [1, 2, 3]) {
    const los = utworzLosowanie(`reg:${id}:${poziom}`);
    for (let i = 0; i < ile; i++) {
      const p = utworzPytanie(generator.get(id), { los, poziom, limitProb: 1 }).pytanie;
      const [typ, ...a] = p.klucz.slice(id.length + 1).split(':');
      fn({ typ, a, p, poziom });
    }
  }
};
const grafika = (n) => readFileSync(new URL(`encyklopedia/grafiki/${n}.svg`, DANE), 'utf8');

test('regresja: realistyczne prędkości, przyspieszenia, napięcia i dokładność', () => {
  losowe('fiz7.przyspieszenie.oblicz', ({ typ, a, p }) => {
    const [x, y, z] = a.map(liczba);
    if (typ === 'ham') assert.ok(x <= 12 && x / y <= 4, p.klucz);
    if (typ === 'vk') assert.ok(x + y * z <= 40 && y <= 6, p.klucz);
    if (typ === 'a') assert.ok(y <= 40 && (y - x) / z <= 6, p.klucz);
    if (typ === 'dv') assert.ok(x <= 6 && x * y <= 40, p.klucz);
    if (typ === 't') assert.ok(x <= 40 && y <= 6, p.klucz);
  });
  losowe('fiz8.opor.oblicz', ({ typ, a, p }) => {
    const [x, y] = a.map(liczba);
    const U = typ === 'R' || typ === 'I' ? x : typ === 'U' ? x * y : (x * y) / 1000;
    assert.ok(U > 0 && U <= 24, p.klucz);
  });
  for (const k of [7, 8]) losowe(`fiz${k}.niepewnosc-i-cyfry.oblicz`, ({ a, p }) => assert.notEqual(Number(a[0]) % 10, 0, p.klucz));
  losowe('fiz8.ladunek-elementarny.oblicz', ({ p }) => {
    for (const o of p.odpowiedzi) assert.doesNotMatch(o.tekst ?? o, /^\d{3,}.*×/, p.klucz);
    assert.doesNotMatch(p.tresc, /\d{3,} × 10/);
  });
});

test('regresja: siatka wykresów ruchu i drgań pozwala odczytać każdą wartość', () => {
  for (const id of ['fiz7.wykresy-ruchu.wykres', 'fiz7.wykresy-predkosci.wykres', 'fiz8.wykres-drgan.wykres']) {
    losowe(id, ({ p }) => {
      const svg = decodeURIComponent(rysunekPytania(p.klucz).src.split(',')[1]);
      const linie = [...svg.matchAll(/<line x1="([\d.]+)" y1="([\d.]+)" x2="([\d.]+)" y2="([\d.]+)"/g)].map((m) => m.slice(1).map(Number));
      const poziome = [...new Set(linie.filter(([x1, y1, , y2]) => x1 === 46 && y1 === y2).map((l_) => l_[1]))].sort((a, b) => a - b);
      const odstepy = poziome.slice(1).map((y, i) => y - poziome[i]);
      // jedna kratka to jedna jednostka i ma co najmniej 5 px; wszystkie kratki równe
      assert.ok(Math.min(...odstepy) >= 4.9 && Math.max(...odstepy) - Math.min(...odstepy) < 0.25, p.klucz);
      const opisy = [...svg.matchAll(/y="([\d.]+)" font-size="13" text-anchor="end" fill="#222222"[^>]*>(−?\d+)</g)].map((m) => [Number(m[1]) - 4, Number(m[2].replace('−', '-'))]);
      const [a, b] = opisy;
      assert.ok(Math.abs(Math.abs((a[0] - b[0]) / (a[1] - b[1])) - odstepy[0]) < 0.25, p.klucz);
    }, 150);
  }
});

test('regresja: klasa VII bez wahadła, okresu i amplitudy', () => {
  // wahadło jako przykład przemian energii (fiz7.zasada-zachowania-energii) należy do kl. VII i zostaje
  for (const g of GENERATORY_FIZYKI.filter((x) => /^fiz7\.(zjawisko|doswiadczenia)/.test(x.id) && x.pozycje)) {
    for (const p of g.pozycje) assert.doesNotMatch(JSON.stringify(p), /wahad|wahni|okres|amplitud/i, g.id);
  }
  const wspolne = hasla.find((h) => h.id === 'pomiary.doswiadczenia-i-bezpieczenstwo');
  assert.doesNotMatch(JSON.stringify(wspolne), /wahad|wahni|okres|amplitud/i);
});

test('regresja: geometria i fizyka poprawionych rysunków', () => {
  // butelka: koniec strumienia wynika z zasięgu 2·√(h·H), woda na y = 30, podłoże na y = 172
  const strumienie = [...grafika('materia/cisnienie-hydrostatyczne').matchAll(/M100 (\d+) Q(\d+) \1 (\d+) 172/g)].map((m) => m.slice(1).map(Number));
  assert.equal(strumienie.length, 3);
  for (const [y, xs, xk] of strumienie) {
    assert.ok(Math.abs(xk - 100 - 2 * Math.sqrt((y - 30) * (172 - y))) <= 1, String(y));
    assert.ok(Math.abs(xs - (100 + xk) / 2) <= 0.5);
  }
  assert.ok(strumienie[1][2] > strumienie[2][2] && strumienie[2][2] > strumienie[0][2]);

  // zwierciadło: odbicie względem normalnej paraboli trafia w F
  const z = grafika('optyka/zwierciadlo-wklesle');
  const F = z.match(/<circle cx="(\d+)" cy="90"/).slice(1).map(Number)[0];
  const odbite = [...z.matchAll(/<line x1="(\d+)" y1="(\d+)" x2="(\d+)" y2="90" stroke="#1f5fa8"/g)].map((m) => m.slice(1).map(Number));
  assert.equal(odbite.length, 4);
  for (const [x, y, xk] of odbite) {
    assert.equal(xk, F);
    assert.ok(Math.abs(x - (275 - (y - 90) ** 2 / 225)) < 0.6, 'punkt na zwierciadle');
    const n = [1, (2 * (y - 90)) / 225];
    const [nx, ny] = n.map((v) => v / Math.hypot(...n));
    const [rx, ry] = [1 - 2 * nx * nx, -2 * nx * ny];
    assert.ok(Math.abs(y + (ry / rx) * (F - x) - 90) < 1.5, 'promień przez F');
  }

  // rozproszenie: każdy promień odbity spełnia prawo odbicia względem swojego odcinka
  const r = grafika('optyka/rozproszenie');
  const pow = r.match(/<path d="M([^"]+)"/)[1].split(' L').map((t) => t.split(' ').map(Number));
  const linie = [...r.matchAll(/<line x1="([\d.]+)" y1="([\d.]+)" x2="([\d.]+)" y2="([\d.]+)"/g)].map((m) => m.slice(1).map(Number));
  assert.equal(linie.length, 8);
  const jedn = (x, y) => [x / Math.hypot(x, y), y / Math.hypot(x, y)];
  for (let i = 0; i < 8; i += 2) {
    const [x1, y1, hx, hy] = linie[i];
    const [, , kx, ky] = linie[i + 1];
    const j = pow.findIndex((p, k) => k + 1 < pow.length && p[0] <= hx && pow[k + 1][0] >= hx);
    const t = jedn(pow[j + 1][0] - pow[j][0], pow[j + 1][1] - pow[j][1]);
    const d = jedn(hx - x1, hy - y1);
    const o = jedn(kx - hx, ky - hy);
    const wzdluz = (v) => v[0] * t[0] + v[1] * t[1];
    const wpoprzek = (v) => v[0] * t[1] - v[1] * t[0];
    assert.ok(Math.abs(wzdluz(d) - wzdluz(o)) < 0.02 && Math.abs(wpoprzek(d) + wpoprzek(o)) < 0.02, String(i / 2));
  }

  // załamanie w wodzie: sin α / sin β ≈ 1,33
  const w = grafika('optyka/zalamanie').match(/x1="160" y1="100" x2="([\d.]+)" y2="([\d.]+)"/).slice(1).map(Number);
  assert.ok(Math.abs(Math.sin(Math.atan(90 / 80)) / Math.sin(Math.atan((w[0] - 160) / (w[1] - 100))) - 1.33) < 0.02);

  // bezpiecznik: brak przewodu łączącego bezpośrednio oba przewody zasilające
  assert.doesNotMatch(grafika('elektrycznosc/bezpiecznik'), /y1="55" x2="(\d+)" y2="110"/);
});
