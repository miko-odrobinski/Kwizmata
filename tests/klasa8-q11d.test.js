// Q11d: niezależna kontrola prawdopodobieństwa i zadań egzaminacyjnych klasy VIII.
// Wynik każdego zadania jest liczony od nowa z samej treści (własny parser warunków,
// własne przeliczenia), bez korzystania z funkcji generatorów.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { utworzLosowanie } from '../public/js/rdzen/losowanie.js';
import { utworzPytanie, dobierzPytania } from '../public/js/rdzen/silnik.js';
import { GENERATORY, generatoryZProgramu } from '../public/js/generatory/rejestr.js';

const program = JSON.parse(readFileSync(new URL('../public/data/program.json', import.meta.url), 'utf8'));
const VIII = program.klasy.find((k) => k.klasa === 8);
const zagadnienia = VIII.dzialy.flatMap((d) => d.zagadnienia);
const ID_PRAWD = ['wyniki', 'obliczanie-prawdopodobienstwa', 'rozumowanie'].map((n) => `kl8.prawdopodobienstwo.${n}`);
const ID_EGZ = ['zadania-egzaminacyjne', 'wybor-metody', 'bledy-w-rozwiazaniu'].map((n) => `kl8.praktyczne.${n}`);
const NOWE = GENERATORY.filter((g) => [...ID_PRAWD, ...ID_EGZ].includes(g.id));
const ZIARNA = 250;

const rowne = (a, b) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));
const dec = (s) => Number(s.replace(/\u00a0/g, '').replace(/(\d) (?=\d{3}(?!\d))/g, '$1').replace('−', '-').replace(',', '.'));
const liczbyZ = (s) => (s.replace(/(\d) (?=\d{3}(?!\d))/g, '$1').match(/\d+(?:,\d+)?/g) ?? []).map(dec);
const pytanie = (g, poziom, seed) => utworzPytanie(g, { los: utworzLosowanie(seed), poziom, limitProb: 1 }).pytanie;
function* pytania(id, poziom, ile = ZIARNA) {
  const g = NOWE.find((x) => x.id === id);
  for (let s = 0; s < ile; s++) yield pytanie(g, poziom, s);
}
const wartOdp = (o) => { // "3/8", "15%", "1 962,50 zł", "9 h"
  const t = o.replace(/\u00a0/g, ' ').replace(/ ?(zł|%|min|h|l|cm|m)$/, '');
  return t.includes('/') ? Number(t.split('/')[0]) / Number(t.split('/')[1]) : dec(t);
};
function tylkoDobra(p, warunek) {
  p.odpowiedzi.forEach((o, i) => assert.equal(Boolean(warunek(o)), i === p.indeksPoprawnej, `${p.tresc} | ${o} | ${p.odpowiedzi.join(' ; ')}`));
}
const liczbowo = (p, w) => tylkoDobra(p, (o) => rowne(wartOdp(o), w));

// --- Własny parser warunków na liczbach całkowitych ---

const jestPierwsza = (n) => n > 1 && [...Array(Math.max(n - 2, 0)).keys()].every((i) => n % (i + 2) !== 0);
function atom(t) {
  let m;
  t = t.trim();
  if (t === 'parzysta') return (n) => n % 2 === 0;
  if (t === 'nieparzysta') return (n) => n % 2 === 1;
  if (t === 'pierwsza') return jestPierwsza;
  if (t === 'kwadratem liczby naturalnej') return (n) => Number.isInteger(Math.sqrt(n));
  if ((m = /^dzielnikiem liczby (\d+)$/.exec(t))) return (n) => Number(m[1]) % n === 0;
  if ((m = /^(?:podzielna )?przez (\d+)$/.exec(t)) || (m = /^podzielna przez (\d+)$/.exec(t))) return (n) => n % Number(m[1]) === 0;
  if ((m = /^niepodzielna przez (\d+)$/.exec(t))) return (n) => n % Number(m[1]) !== 0;
  if ((m = /^większa od (\d+)$/.exec(t))) return (n) => n > Number(m[1]);
  if ((m = /^mniejsza od (\d+)$/.exec(t))) return (n) => n < Number(m[1]);
  throw new Error(`nieznany warunek: ${t}`);
}
function warunek(t) {
  const m = /^(.+?)(?: (i|lub) |, ale )(.+)$/.exec(t);
  if (!m) return atom(t);
  const [a, b] = [atom(m[1]), atom(m[3])];
  return m[2] === 'lub' ? (n) => a(n) || b(n) : (n) => a(n) && b(n);
}
const ile = (N, f) => [...Array(N).keys()].filter((i) => f(i + 1)).length;
const NWD = (a, b) => (b ? NWD(b, a % b) : a);
const ulamekStr = (k, n) => `${k / NWD(k, n)}/${n / NWD(k, n)}`;
const zrodlo = (tresc) => {
  if (tresc.includes('sześcienną kostką')) return [6, 'liczba oczek'];
  const N = Number(/od 1 do (\d+)/.exec(tresc)[1]);
  return [N, 'liczba na wylosowanej kartce'];
};
const opisZ = (tresc) => /(?:że |zdarzeniu: |A: „)(?:liczba oczek|liczba na wylosowanej kartce) jest ([^?”]+)[?”]/.exec(tresc)[1];

// Zdarzenia na kostce lub w worku (zadania „rodzaj”).
function rodzajKostka(t) {
  let m;
  const wyniki = [1, 2, 3, 4, 5, 6];
  let f;
  if ((m = /^wypadnie mniej niż (\d+) oczek$/.exec(t))) f = (n) => n < Number(m[1]);
  else if ((m = /^wypadnie więcej niż (\d+) oczek$/.exec(t))) f = (n) => n > Number(m[1]);
  else if ((m = /^wypadnie co najmniej (\d+) ocz/.exec(t))) f = (n) => n >= Number(m[1]);
  else if ((m = /^wypadnie (?:dokładnie )?(\d+) ocz/.exec(t))) f = (n) => n === Number(m[1]);
  else if (t === 'wypadnie parzysta liczba oczek') f = (n) => n % 2 === 0;
  else if ((m = /^liczba oczek będzie (.+)$/.exec(t))) f = warunek(m[1]);
  else throw new Error(`zdarzenie: ${t}`);
  const k = wyniki.filter(f).length;
  return k === 6 ? 'pewne' : k === 0 ? 'niemożliwe' : 'możliwe, ale niepewne';
}
function rodzajKula(t, r, b) {
  const ma = { czerwoną: r, niebieską: b, zieloną: 0, białą: 0 };
  let m;
  if ((m = /^wylosujemy kulę (\p{L}+) lub (\p{L}+)$/u.exec(t))) return ma[m[1]] + ma[m[2]] === r + b ? 'pewne' : 'możliwe, ale niepewne';
  if ((m = /^wylosujemy kulę (\p{L}+) i (\p{L}+) jednocześnie$/u.exec(t))) return 'niemożliwe';
  if ((m = /^wylosujemy kulę, która nie jest (\p{L}+)$/u.exec(t))) {
    const sk = { zielona: 0, biała: 0, czerwona: r, niebieska: b }[m[1]];
    return sk === 0 ? 'pewne' : sk === r + b ? 'niemożliwe' : 'możliwe, ale niepewne';
  }
  if ((m = /^wylosujemy kulę (\p{L}+)$/u.exec(t))) return ma[m[1]] === 0 ? 'niemożliwe' : ma[m[1]] === r + b ? 'pewne' : 'możliwe, ale niepewne';
  throw new Error(`zdarzenie: ${t}`);
}

// Kule w treści: "9 czerwonych kul, 4 niebieskie kule i 3 zielone kule".
const KOLORY = ['czerwon', 'niebiesk', 'zielon'];
function sklad(tresc) {
  const w = /W worku znajdują się ([^.]+)\./.exec(tresc)[1];
  return KOLORY.map((k) => { const m = new RegExp(`(\\d+) ${k}`).exec(w); return m ? Number(m[1]) : 0; });
}
const nazwaKoloru = (k) => KOLORY.findIndex((x) => k.startsWith(x));

// --- Prawdopodobieństwo ---

test('Q11d: wyniki – rodzaj zdarzenia, zliczanie wyników sprzyjających i wszystkich', () => {
  let n = 0;
  for (const poziom of [1, 2, 3]) {
    for (const p of pytania('kl8.prawdopodobienstwo.wyniki', poziom)) {
      n++;
      const t = p.tresc;
      let m;
      if ((m = /Które z poniższych zdarzeń jest (pewne|niemożliwe|możliwe, ale niepewne)\?/.exec(t))) {
        const kula = t.startsWith('W worku');
        const [r, b] = kula ? sklad(t) : [0, 0];
        const rodzaj = (o) => { const z = o[0].toLowerCase() + o.slice(1); return kula ? rodzajKula(z, r, b) : rodzajKostka(z); };
        tylkoDobra(p, (o) => rodzaj(o) === m[1]);
      } else if (/Ile jest wszystkich możliwych (?:wyników|ciągów wyników|par)/.test(t)) {
        let w;
        if (t.startsWith('W worku')) w = sklad(t).reduce((a, b) => a + b);
        else if ((m = /^Na (\d+) jednakowych kartkach/.exec(t))) w = Number(m[1]);
        else if ((m = /^Na osobnych jednakowych kartkach napisano litery słowa (\S+) /.exec(t))) w = [...m[1]].length;
        else if ((m = /^Rzucamy (\d+) (?:raz|razy)/.exec(t)) && /monet/.test(t) && !/kostk/.test(t)) w = 2 ** Number(m[1]);
        else if (/jeden raz symetryczną monetą i jeden raz symetryczną sześcienną/.test(t)) w = 12;
        else if (/dwiema symetrycznymi sześciennymi kostkami/.test(t)) w = 36;
        else if (/sześcienną kostką i dwa razy monetą/.test(t)) w = 24;
        else if ((m = /W jednym worku jest (\d+) .*, a w drugim (\d+) /.exec(t))) w = Number(m[1]) * Number(m[2]);
        else throw new Error(t);
        liczbowo(p, w);
      } else if (/Ile wyników sprzyja zdarzeniu przeciwnemu/.test(t)) {
        const [N] = zrodlo(t);
        const k = Number(/sprzyja (\d+) wynik/.exec(t)[1]);
        const f = warunek(opisZ(t));
        assert.equal(ile(N, f), k, t);
        liczbowo(p, N - k);
      } else if (/Ile wyników sprzyja zdarzeniu: /.test(t)) {
        const [N] = zrodlo(t);
        liczbowo(p, ile(N, warunek(opisZ(t))));
      } else throw new Error(`nieznane pytanie: ${t}`);
    }
  }
  assert.equal(n, 3 * ZIARNA);
});

test('Q11d: obliczanie – prawdopodobieństwo liczone od nowa z treści', () => {
  const typy = new Set();
  for (const poziom of [1, 2, 3]) {
    for (const p of pytania('kl8.prawdopodobienstwo.obliczanie-prawdopodobienstwa', poziom)) {
      const t = p.tresc;
      let m;
      if (t.startsWith('W worku znajdują się') && /Losujemy jedną kulę\. Ile wynosi prawdopodobieństwo, że/.test(t)) {
        const s = sklad(t);
        const N = s.reduce((a, b) => a + b);
        if ((m = /że wylosowana kula NIE będzie (\p{L}+)\?/u.exec(t))) liczbowo(p, (N - s[nazwaKoloru(m[1])]) / N);
        else if ((m = /że będzie ona (\p{L}+) lub (\p{L}+)\?/u.exec(t))) liczbowo(p, (s[nazwaKoloru(m[1])] + s[nazwaKoloru(m[2])]) / N);
        else if ((m = /że będzie ona (\p{L}+)\?/u.exec(t))) liczbowo(p, s[nazwaKoloru(m[1])] / N);
        else throw new Error(t);
        typy.add('kule');
      } else if (/dołożono/.test(t)) {
        const [r, b] = sklad(t.split('Do worka')[0]);
        const dod = /dołożono (\d+) (czerwon|niebiesk)/.exec(t);
        const k = Number(dod[1]);
        liczbowo(p, (r + (dod[2] === 'czerwon' ? k : 0)) / (r + b + k));
        typy.add('dolozono');
      } else if (/wyjęto/.test(t)) {
        const [r, b] = sklad(t);
        const k = Number(/wyjęto (\d+) niebiesk/.exec(t)[1]);
        liczbowo(p, r / (r + b - k));
        typy.add('wyjeto');
      } else if (/Czerwonych jest (\d+), a prawdopodobieństwo/.test(t)) {
        const r = Number(/Czerwonych jest (\d+)/.exec(t)[1]);
        const [a, b] = /wynosi (\d+)\/(\d+)\./.exec(t).slice(1).map(Number);
        liczbowo(p, (r * b) / a - r);
        typy.add('liczba-kul');
      } else if (/jeden raz symetryczną monetą i jeden raz/.test(t)) {
        const [, strona, spojnik, opis] = /wypadnie (orzeł|reszka) (i|lub) liczba oczek będzie ([^?]+)\?/.exec(t);
        const f = warunek(opis);
        let k = 0;
        for (const s of ['orzeł', 'reszka']) for (let d = 1; d <= 6; d++) k += spojnik === 'i' ? (s === strona && f(d) ? 1 : 0) : (s === strona || f(d) ? 1 : 0);
        liczbowo(p, k / 12);
        typy.add('moneta-kostka');
      } else if (/dwiema symetrycznymi sześciennymi kostkami/.test(t)) {
        const opis = /że ([^?]+)\?/.exec(t)[1];
        let f;
        if ((m = /^suma oczek jest równa (\d+)$/.exec(opis))) f = (a, b) => a + b === Number(m[1]);
        else if ((m = /^suma oczek jest większa od (\d+)$/.exec(opis))) f = (a, b) => a + b > Number(m[1]);
        else if (/iloczyn jest nieparzysty/.test(opis)) f = (a, b) => (a * b) % 2 === 1;
        else if ((m = /różnią się o (\d+)$/.exec(opis))) f = (a, b) => Math.abs(a - b) === Number(m[1]);
        else throw new Error(opis);
        let k = 0;
        for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if (f(a, b)) k++;
        liczbowo(p, k / 36);
        typy.add('dwie-kostki');
      } else if (/Rzucamy 3 razy symetryczną monetą/.test(t)) {
        const z = /zdarzenia: ([^?]+)\?/.exec(t)[1];
        const f = { 'dokładnie jeden orzeł': (o) => o === 1, 'dokładnie dwa orły': (o) => o === 2, 'co najmniej jeden orzeł': (o) => o >= 1,
          'co najmniej dwie reszki': (o) => 3 - o >= 2, 'same orły lub same reszki': (o) => o === 0 || o === 3 }[z];
        let k = 0;
        for (let i = 0; i < 8; i++) if (f((i & 1) + ((i >> 1) & 1) + ((i >> 2) & 1))) k++;
        liczbowo(p, k / 8);
        typy.add('trzy-monety');
      } else {
        const [N] = zrodlo(t);
        const opis = /że (?:liczba oczek|liczba na wylosowanej kartce) jest ([^?]+)\?/.exec(t)[1];
        const k = ile(N, warunek(opis));
        if (/w procentach/.test(t)) liczbowo(p, (100 * k) / N);
        else liczbowo(p, k / N);
        typy.add('kartki');
      }
    }
  }
  assert.equal(typy.size, 8, [...typy].join());
});

test('Q11d: rozumowanie – jednakowo/niejednakowo, ocena rozumowania, porównanie, kostka obciążona, koło', () => {
  const JEDNAKOWO = (o) => /^(Rzut symetryczną monetą|Rzut symetryczną sześcienną kostką –|Losowanie jednej z \d+ jednakowych)/.test(o);
  const typy = new Set();
  for (const poziom of [1, 2, 3]) {
    for (const p of pytania('kl8.prawdopodobienstwo.rozumowanie', poziom)) {
      const t = p.tresc;
      let m;
      if (/wszystkie możliwe wyniki są jednakowo prawdopodobne\?$/.test(t)) { tylkoDobra(p, JEDNAKOWO); typy.add('tak'); }
      else if (/NIE są jednakowo prawdopodobne\?$/.test(t)) { tylkoDobra(p, (o) => !JEDNAKOWO(o)); typy.add('nie'); }
      else if (/Która ocena tego rozumowania jest prawdziwa\?/.test(t)) {
        let prawdziwe;
        if (/dokładnie jednego orła/.test(t)) prawdziwe = '1/2';
        else if (/co najmniej jednego orła/.test(t)) prawdziwe = '3/4';
        else if ((m = /sumy (\d+) wynosi 1\/11/.exec(t))) prawdziwe = ulamekStr(6 - Math.abs(Number(m[1]) - 7), 36);
        else if (/dokładnie dwóch orłów/.test(t)) prawdziwe = '3/8';
        else if (/Są dwa kolory/.test(t)) {
          const [r, b] = /W worku jest (\d+) .* i (\d+) /.exec(t).slice(1).map(Number);
          prawdziwe = ulamekStr(r, r + b);
        } else throw new Error(t);
        // Poprawna: zdanie o błędzie z wartością prawdziwą i uzasadnieniem opartym na rozróżnieniu wyników.
        const dobry = (o) => o.startsWith('Błąd: ') && o.endsWith(`Prawidłowa wartość to ${prawdziwe}.`)
          && /rozróżnić|nie są jednakowo|nie ma jednakowych|liczba orłów|trzeba liczyć kule|nie są jednakowo prawdopodobne/.test(o);
        const dobre = p.odpowiedzi.filter(dobry);
        assert.equal(dobre.length, 1, t);
        assert.equal(p.odpowiedzi.indexOf(dobre[0]), p.indeksPoprawnej, t);
        assert.ok(p.odpowiedzi.some((o) => o.startsWith('Rozumowanie jest poprawne')), t);
        typy.add('ocena');
      } else if (/W którym worku jest większe prawdopodobieństwo/.test(t)) {
        const [r1, a1, r2, a2] = [...t.matchAll(/(\d+) (?:czerwon|niebiesk)/g)].map((x) => Number(x[1]));
        const [p1, p2] = [r1 / (r1 + a1), r2 / (r2 + a2)];
        const dobra = rowne(p1, p2) ? 'W obu workach prawdopodobieństwo jest takie samo' : p1 > p2 ? 'W worku I' : 'W worku II';
        tylkoDobra(p, (o) => o === dobra);
        typy.add('porownanie');
      } else if (/Kostka jest obciążona/.test(t)) {
        const tab = [...t.matchAll(/(\d) – (0,\d+)/g)].map((x) => dec(x[2]));
        assert.equal(tab.length, 5);
        const szosta = 1 - tab.reduce((a, b) => a + b);
        liczbowo(p, /parzystej liczby/.test(t) ? tab[1] + tab[3] + szosta : szosta);
        typy.add('obciazona');
      } else if (/Koło fortuny/.test(t)) {
        const katy = [...t.matchAll(/ – (\d+)°/g)].map((x) => Number(x[1]));
        assert.equal(katy.reduce((a, b) => a + b), 360);
        const KOL = ['czerwon', 'niebiesk', 'zielon', 'żółt', 'biał'];
        const i = KOL.findIndex((k) => new RegExp(`sektorze ${k}`).test(t));
        liczbowo(p, katy[i] / 360);
        typy.add('kolo');
      } else throw new Error(t);
    }
  }
  assert.equal(typy.size, 6, [...typy].join());
});

// --- Zadania egzaminacyjne ---

test('Q11d: zadania egzaminacyjne – wynik liczony od nowa', () => {
  const typy = new Set();
  for (const poziom of [1, 2, 3]) {
    for (const p of pytania('kl8.praktyczne.zadania-egzaminacyjne', poziom)) {
      const t = p.tresc;
      const n = liczbyZ(t);
      let m;
      if (/ścieżkę o szerokości/.test(t)) {
        const [a, b, s, c] = n;
        liczbowo(p, ((a + 2 * s) * (b + 2 * s) - a * b) * c); typy.add('sciezka');
      } else if (/rabatu na cały rachunek/.test(t)) {
        const [x, px, y, py, r] = n;
        liczbowo(p, (x * px + y * py) * (100 - r) / 100); typy.add('rabat');
      } else if (/W piekarni/.test(t)) {
        const dane = [...t.matchAll(/ – (\d+)/g)].map((q) => Number(q[1]));
        const cena = dec(/kosztuje ([\d,]+) zł/.exec(t)[1]);
        const dni = Number(/za (\d+) dni/.exec(t)[1]);
        liczbowo(p, (dane.reduce((a, b) => a + b) / 5) * dni * cena); typy.add('tabela');
      } else if (/akwarium/.test(t)) {
        const [a, b, h, q] = n;
        liczbowo(p, (a * b * h) / 1000 / q); typy.add('akwarium');
      } else if (/Okrągły blat/.test(t)) {
        const [d, c] = n;
        liczbowo(p, (3.14 * (d / 2) ** 2 / 10000) * c); typy.add('stol');
      } else if (/Na mapie/.test(t)) {
        const l = Number(/wynosi (\d+) cm/.exec(t)[1]);
        const skala = Number(/1 : ([\d ]+)/.exec(t)[1].replace(/ /g, ''));
        const v = Number(/prędkością (\d+) km/.exec(t)[1]);
        liczbowo(p, ((l * skala) / 100000 / v) * 60); typy.add('mapa');
      } else if (/doliczył/.test(t)) {
        const [c, mm, r] = n;
        liczbowo(p, (c * (100 + mm) * (100 - r)) / 10000 - c); typy.add('marza');
      } else if (/przekątna/.test(t)) {
        const [a, d, cena] = n;
        const b = Math.sqrt(d * d - a * a);
        assert.ok(Number.isInteger(b), t);
        liczbowo(p, 2 * (a + b) * cena); typy.add('pitagoras');
      } else if (/Basen ma kształt/.test(t)) {
        const [a, b, h, pr] = n;
        liczbowo(p, a * b * h * 1000 * (100 - pr) / 100); typy.add('basen');
      } else if (/Kasia ma o/.test(t)) {
        const [k, d] = n;
        liczbowo(p, k + d); // x + k + d = 2x
        typy.add('rownanie');
      } else if (/Oferta I/.test(t)) {
        const [A, b, B, d] = n;
        liczbowo(p, (A - B) / (d - b)); typy.add('oferty');
      } else if (/lokatę/.test(t)) {
        const [K, r] = n;
        liczbowo(p, K + K * r / 100 * 0.81); typy.add('lokata');
      } else throw new Error(t);
      assert.equal(m, undefined);
    }
  }
  assert.equal(typy.size, 12, [...typy].join());
});

// Wyrażenie z zapisu szkolnego → liczba.
const wyr = (s, x) => {
  const e = s.replace(/(\d) (?=\d{3}(?!\d))/g, '$1').replace(/,/g, '.').replace(/·/g, '*').replace(/:/g, '/').replace(/−/g, '-').replace(/½/g, '0.5')
    .replace(/π/g, 'Math.PI').replace(/√/g, 'Math.sqrt').replace(/²/g, '**2').replace(/(\d|\))\s*(Math)/g, '$1*$2').replace(/(\d)x/g, '$1*x');
  assert.match(e, /^[\d.+\-*/() Mathsqrtpix]*$/i, s);
  return Function('x', `return (${e})`)(x);
};

test('Q11d: wybór metody – wyrażenia i równania sprawdzone numerycznie', () => {
  const typy = new Set();
  for (const poziom of [1, 2, 3]) {
    for (const p of pytania('kl8.praktyczne.wybor-metody', poziom)) {
      const t = p.tresc;
      let m;
      if (/Które równanie/.test(t)) {
        const nn = Number(/razem mają (\d+) zł/.exec(t)?.[1]);
        let x;
        if (/o (\d+)% więcej/.test(t)) x = nn / (2 + Number(/o (\d+)% więcej/.exec(t)[1]) / 100);
        else if (/ razy więcej/.test(t)) x = nn / (1 + Number(/ma (\d+) razy/.exec(t)[1]));
        else if ((m = /o (\d+) zł więcej/.exec(t))) x = (nn - Number(m[1])) / 2;
        else if (/średnia z sześciu ocen wyniosła ([\d,]+)/.test(t)) {
          const cel = dec(/wyniosła ([\d,]+)/.exec(t)[1]);
          const oc = /ocen: ([\d, ]+)\./.exec(t)[1].split(', ').map(Number);
          x = 6 * cel - oc.reduce((a, b) => a + b);
        } else throw new Error(t);
        const spelnia = (o) => { const [l, r] = o.split(' = '); return rowne(wyr(l.replace(/x : (\d)/, 'x / $1'), x), wyr(r, x)); };
        tylkoDobra(p, spelnia);
        typy.add('rownanie');
        continue;
      }
      const n = liczbyZ(t);
      let wartosc;
      if (/pole ścieżki/.test(t)) { const [a, b, s] = n; wartosc = (a + 2 * s) * (b + 2 * s) - a * b; typy.add('sciezka'); }
      else if (/podwyższono o/.test(t)) { const [C, pp, q] = n; wartosc = C * (1 + pp / 100) * (1 - q / 100); typy.add('podwyzka'); }
      else if (/przed obniżką/.test(t)) { const [pp, po] = n; wartosc = po / (1 - pp / 100); typy.add('przed'); }
      else if (/Pierścień/.test(t)) { const [R, r] = n; wartosc = Math.PI * (R * R - r * r); typy.add('pierscien'); }
      else if (/trójkącie równoramiennym/.test(t)) { const [pod, ram] = n; wartosc = 0.5 * pod * Math.sqrt(ram * ram - (pod / 2) ** 2); typy.add('trojkat'); }
      else if (/nie będzie ona czerwona/.test(t)) { const [r, b, z] = n; wartosc = (b + z) / (r + b + z); typy.add('prawdop'); }
      else throw new Error(t);
      tylkoDobra(p, (o) => rowne(wyr(o), wartosc));
    }
  }
  assert.equal(typy.size, 7, [...typy].join());
});

test('Q11d: błędy w rozwiązaniu – pierwszy błąd jest w wskazanym kroku, wcześniejsze kroki są poprawne', () => {
  const typy = new Set();
  for (const poziom of [1, 2, 3]) {
    for (const p of pytania('kl8.praktyczne.bledy-w-rozwiazaniu', poziom)) {
      const t = p.tresc;
      let reszta = /Rozwiązanie: 1\. (.+?) W (?:którym|rozwiązaniu)/.exec(t)[1];
      const kroki = [];
      for (const i of [4, 3, 2]) { const w = reszta.lastIndexOf(` ${i}. `); kroki.unshift(reszta.slice(w + 4)); reszta = reszta.slice(0, w); }
      kroki.unshift(reszta);
      assert.equal(kroki.length, 4, t);
      const dobra = p.odpowiedzi[p.indeksPoprawnej];
      const nr = Number(/kroku (\d)/.exec(dobra)[1]);
      let bladNr;
      let m;
      if (/podwyższono o/.test(t)) {
        const [C, pp] = liczbyZ(t);
        assert.ok(rowne(dec(/= ([\d,]+) zł/.exec(kroki[0])[1]), C * (1 + pp / 100)), t);
        const o = dec(/czyli ([\d,]+) zł/.exec(kroki[1])[1]);
        assert.ok(!rowne(o, C * (1 + pp / 100) * pp / 100) && rowne(o, C * pp / 100)); // obniżka z ceny początkowej – błąd
        bladNr = 2; typy.add('podwyzka');
      } else if (/średnią arytmetyczną/.test(t)) {
        const w = liczbyZ(t.split('Rozwiązanie')[0].split(': ')[1]);
        const dziel = Number(/Dzielę sumę przez (\d+)/.exec(kroki[2])[1]);
        assert.ok(dziel !== w.length && w.reduce((a, b) => a + b) === dec(/= (\d+)\./.exec(kroki[1])[1]), t);
        bladNr = 3; typy.add('srednia');
      } else if (/Uczeń oblicza prawdopodobieństwo/.test(t)) {
        const [r, b] = /(\d+) czerwonych i (\d+) niebieskich/.exec(t).slice(1).map(Number);
        assert.ok(/P = (\d+) : (\d+)\./.test(kroki[2]) && !kroki[2].includes(`: ${r + b}`), t);
        assert.ok(kroki[1].includes(`wszystkich kul ${r + b}`), t);
        bladNr = 3; typy.add('prawdop');
      } else if (/zamienia jej pole/.test(t)) {
        const [a, b] = liczbyZ(/Podłoga pokoju ma wymiary (\d+) m × (\d+) m/.exec(t).slice(1).join(' '));
        assert.ok(kroki[2].includes(`${a * b * 100} cm²`) && a * b * 100 !== a * b * 10000);
        bladNr = 3; typy.add('jednostki');
      } else if (/Drabina/.test(t)) {
        assert.match(kroki[1], /^Oznaczam wysokość przez h i zapisuję: (\d+)² \+ (\d+)² = h²\.$/);
        const [a, c] = /zapisuję: (\d+)² \+ (\d+)²/.exec(kroki[1]).slice(1).map(Number);
        assert.ok(c > a && t.includes(`o długości ${c} m`)); // przeciwprostokątna c nie może być po tej samej stronie co a²
        bladNr = 2; typy.add('pitagoras');
      } else if (/przyjmując π/.test(t)) {
        const d = Number(/średnicę (\d+) cm/.exec(t)[1]);
        assert.ok(kroki[2].includes(`${d}²`) && !kroki[2].includes(`${d / 2}²`));
        bladNr = 3; typy.add('pole-kola');
      } else if (/Akwarium/.test(t)) {
        const [a, b, h] = /dno (\d+) cm × (\d+) cm i wysokość (\d+) cm/.exec(t).slice(1).map(Number);
        assert.ok(kroki[0].includes(`= ${(a * b * h).toLocaleString('pl-PL').replace(/\u00a0/g, ' ')} cm³`) || kroki[0].includes(`${a * b * h}`) || kroki[0].replace(/ /g, '').includes(String(a * b * h)));
        assert.ok(/· 1000/.test(kroki[2]) && /^1 litr to 1 dm³, czyli 1000 cm³\.$/.test(kroki[1]));
        bladNr = 3; typy.add('objetosc');
      } else if (/Uczeń rozwiązuje równanie/.test(t)) {
        const [a, k, mm, c] = liczbyZ(/równanie (\d+)\(x \+ (\d+)\) = (\d+)x − (\d+)/.exec(t).slice(1).join(' '));
        const poprawne = (a * k + c) / (mm - a);
        // krok 2 ma błędny znak, więc wynik z kroku 4 różni się od poprawnego
        assert.ok(kroki[1].includes(`${a * k} − ${c}`), t);
        assert.ok(!new RegExp(`x = ${poprawne}(?![\\d/,])`).test(kroki[3]) || (a * k - c) / (mm - a) === poprawne, t);
        bladNr = 2; typy.add('rownanie');
      } else throw new Error(t);
      assert.equal(nr, bladNr, t);
      assert.equal(m, undefined);
    }
  }
  assert.equal(typy.size, 8, [...typy].join());
});

// --- Własności wspólne ---

test('Q11d: dokładnie jedna poprawna, cztery różne odpowiedzi, omówienie z odpowiedzią, bez „0 min” i podwójnych kropek', () => {
  for (const g of NOWE) {
    for (const poziom of [1, 2, 3]) {
      const klucze = new Set();
      for (let s = 0; s < ZIARNA; s++) {
        const p = pytanie(g, poziom, s);
        assert.ok(p, `${g.id} p${poziom} seed ${s}`);
        assert.equal(new Set(p.odpowiedzi).size, 4, p.tresc);
        assert.ok(p.indeksPoprawnej >= 0 && p.indeksPoprawnej < 4);
        assert.ok(p.omowienie.includes('Odpowiedź:'), p.omowienie);
        assert.doesNotMatch(`${p.tresc} ${p.omowienie}`, /\.\.|\bnaN\b|undefined|NaN|\[object|-\d/, p.tresc);
        assert.doesNotMatch(p.odpowiedzi.join(' '), /undefined|NaN/);
        klucze.add(p.tresc);
      }
      assert.ok(klucze.size >= (g.id.includes('rozumowanie') ? 20 : 40), `${g.id} p${poziom}: ${klucze.size} różnych treści`);
    }
  }
});

test('Q11d: omówienia – zapisane równości liczbowe są prawdziwe', () => {
  const TOK = '\\(?\\d+(?: \\d{3})*(?:,\\d+)?\\)?';
  const EXPR = `${TOK}(?: [+−·:] ${TOK})*`;
  const lewa = new RegExp(`(?<![\\d,])(?<![\\d,²³√] ?[+−·:] )(${EXPR})$`, 'u');
  const prawa = new RegExp(`^(${EXPR})(?![\\d,²³/\\p{L}])`, 'u');
  const licz = (s) => Function(`return (${s.replace(/(\d) (?=\d{3}(?!\d))/g, '$1').replace(/,/g, '.').replace(/·/g, '*').replace(/:/g, '/').replace(/−/g, '-')})`)();
  let sprawdzone = 0;
  for (const g of NOWE) {
    for (const poziom of [1, 2, 3]) {
      for (let s = 0; s < ZIARNA; s++) {
        const o = pytanie(g, poziom, s).omowienie;
        const kawalki = o.split(' = ');
        for (let i = 1; i < kawalki.length; i++) {
          const l = lewa.exec(kawalki[i - 1]);
          const r = prawa.exec(kawalki[i]);
          if (!l || !r) continue;
          // Pomijamy wyrażenia, w których przed lewą stroną stoi litera, symbol lub znak działania.
          const par = (x) => (x.match(/\(/g) ?? []).length - (x.match(/\)/g) ?? []).length;
          if (par(l[1]) !== 0 || par(r[1]) !== 0) continue;
          const przed = kawalki[i - 1].slice(0, l.index);
          if (/[\p{L}√²³]$|[√²³]\s*$|[+−·:]\s*$|\($/u.test(przed)) continue;
          if (/^[²³√]|^\//.test(kawalki[i].slice(r[1].length))) continue;
          let lw; let pw; try { [lw, pw] = [licz(l[1]), licz(r[1])]; } catch { throw new Error(`parsowanie: ${l[1]} = ${r[1]} | ${o}`); }
          assert.ok(rowne(lw, pw), `${l[1]} = ${r[1]} | ${o}`);
          sprawdzone++;
        }
      }
    }
  }
  assert.ok(sprawdzone > 800, String(sprawdzone));
});

test('Q11d: kluczowanie – równoważne zadania mają ten sam klucz, różne zadania różne klucze', () => {
  for (const g of NOWE) {
    const wynik = new Map();
    for (let s = 0; s < ZIARNA; s++) {
      const w = utworzPytanie(g, { los: utworzLosowanie(s), poziom: 2, limitProb: 1 });
      const klucz = w.pytanie.klucz ?? w.klucz;
      const k = w.klucz ?? klucz;
      if (k === undefined) continue;
      const prev = wynik.get(k);
      if (prev) assert.equal(prev, w.pytanie.tresc, `${g.id}: klucz ${k} dla różnych treści`);
      wynik.set(k, w.pytanie.tresc);
    }
  }
});

// --- Integracja z programem ---

test('Q11d: mapowanie programu – wdrożone zagadnienia, pozostałe planowane, pokrycie podstawy', () => {
  const z = (id) => zagadnienia.find((x) => x.id === id);
  assert.deepEqual(z('kl8.prawdopodobienstwo').generatory, ID_PRAWD);
  assert.equal(z('kl8.prawdopodobienstwo').status, undefined);
  assert.deepEqual(z('kl6.zadania-wieloetapowe').generatory.slice(0, 2), ['kl6.praktyczne.zadania-wieloetapowe', 'kl7.praktyczne.zadania-praktyczne']);
  assert.deepEqual(z('kl6.zadania-wieloetapowe').generatory.slice(2), ID_EGZ);
  const planowane = zagadnienia.filter((x) => x.status === 'planowane').map((x) => x.id).sort();
  assert.deepEqual(planowane, ['kl6.rysowanie-okregu', 'kl6.siatki', 'kl8.katy-w-okregu', 'kl8.zadania-otwarte']);
  const w = program.podstawy.pp2017.wymaganiaVII_VIII['M.VII-VIII.XII.2'];
  assert.equal(w.pokrycie, 'częściowe');
  assert.ok(w.pomija);
  assert.match(program.podstawy.pp2017.wymagania['M.IV-VI.XIV.5'].pomija, /klasa VIII/);
  // Pula klasy VIII: każdy nowy generator jest w puli i daje pytania na trzech poziomach.
  const { generatory } = generatoryZProgramu(program, { klasa: 8, wersja: 'pp2017' });
  for (const id of [...ID_PRAWD, ...ID_EGZ]) assert.ok(generatory.some((g) => g.id === id && g.dostepny !== false), id);
});

test('Q11d: quizy 20/25/30 na trzech poziomach z samych nowych zagadnień, deterministycznie', () => {
  const pula = generatoryZProgramu(program, { klasa: 8, wersja: 'pp2017' });
  const nowe = pula.generatory.filter((g) => [...ID_PRAWD, ...ID_EGZ].includes(g.id));
  for (const liczba of [20, 25, 30]) {
    for (const poziom of [1, 2, 3]) {
      const quiz = () => dobierzPytania({ generatory: nowe, dzialy: pula.dzialy, liczba, poziom, los: utworzLosowanie(liczba * poziom) });
      const a = quiz();
      assert.equal(a.pytania.length, liczba, `${liczba}/${poziom}`);
      assert.deepEqual(a, quiz());
      assert.equal(new Set(a.pytania.map((p) => p.tresc)).size, liczba);
    }
  }
});

test('Q11d: poziomy są naprawdę różne – typy rozumowania rosną z poziomem', () => {
  for (const id of [...ID_PRAWD, ...ID_EGZ]) {
    const zbiory = [1, 2, 3].map((poziom) => new Set([...pytania(id, poziom, 120)].map((p) => p.tresc.split(/[,.:?]/)[0].replace(/\d+/g, '#'))));
    assert.ok(zbiory[0].size >= 2 && zbiory[1].size >= 2 && zbiory[2].size >= 2, `${id}: ${zbiory.map((s) => s.size)}`);
    assert.notDeepEqual([...zbiory[0]].sort(), [...zbiory[2]].sort(), id);
  }
});
