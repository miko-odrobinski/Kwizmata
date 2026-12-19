// Poprawność generatorów klasy V. Odpowiedzi są liczone na nowo z treści zadania,
// własną arytmetyką testu (bez kodu generatorów i bez Ulamek).

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { utworzLosowanie } from '../public/js/rdzen/losowanie.js';
import { utworzPytanie, dobierzPytania } from '../public/js/rdzen/silnik.js';
import { GENERATORY, generatoryZProgramu } from '../public/js/generatory/rejestr.js';
import { dzialyDoWyboru, KLASA } from '../public/js/aplikacja/logika.js';
import { SPRAWDZ_GEOMETRIE } from './sprawdz-geometria5.js';
import { SPRAWDZ_CALKOWITE } from './sprawdz-calkowite5.js';

const program = JSON.parse(readFileSync(new URL('../public/data/program.json', import.meta.url), 'utf8'));
const NOWE = GENERATORY.filter((g) => g.id.startsWith('kl5.'));
const SEEDY = 1500;

// --- Liczby wymierne jako [licznik, mianownik] na BigInt ---
const nwdB = (a, b) => (b === 0n ? (a < 0n ? -a : a) : nwdB(b, a % b));
const q = (l, m = 1n) => {
  const d = nwdB(BigInt(l), BigInt(m)) * (BigInt(m) < 0n ? -1n : 1n);
  return [BigInt(l) / d, BigInt(m) / d];
};
const plus = (a, b) => q(a[0] * b[1] + b[0] * a[1], a[1] * b[1]);
const minus = (a, b) => plus(a, [-b[0], b[1]]);
const razy = (a, b) => q(a[0] * b[0], a[1] * b[1]);
const przez = (a, b) => q(a[0] * b[1], a[1] * b[0]);
const rowne = (a, b) => a[0] * b[1] === b[0] * a[1];
const mniejsze = (a, b) => a[0] * b[1] < b[0] * a[1];

// "1 000", "0,25", "3/4", "1 1/2"
function liczba(t) {
  const s = t.trim();
  let m;
  if ((m = /^(?:(\d+) )?(\d+)\/(\d+)$/.exec(s))) return q(BigInt(m[1] ?? 0) * BigInt(m[3]) + BigInt(m[2]), m[3]);
  if ((m = /^(\d{1,3}(?: \d{3})+|\d+)(?:,(\d+))?$/.exec(s))) {
    const po = m[2] ?? '';
    return q(m[1].replace(/ /g, '') + po, 10n ** BigInt(po.length));
  }
  throw new Error(`Nie jest liczbą: ${t}`);
}
const N = (t) => Number(t.replace(/ /g, ''));
const liczby = (t) => (t.match(/\d+(?: \d{3})*/g) ?? []).map(N);
const jest = (oczekiwana) => (o) => rowne(liczba(o), Array.isArray(oczekiwana) ? oczekiwana : q(oczekiwana));
const zJednostka = (oczekiwana, j) => (o) => o.endsWith(` ${j}`) && jest(oczekiwana)(o.slice(0, -j.length - 1));
const lista = (t) => t.slice(t.lastIndexOf(': ') + 2, -1).split('; ').map(N);

// Nieskracalna liczba mieszana albo ułamek właściwy albo całość.
const nieskracalna = (w) => (o) => {
  const [l, m] = w;
  const c = l / m;
  const r = l % m;
  return o === (r === 0n ? `${c}` : c === 0n ? `${l}/${m}` : `${c} ${r}/${m}`);
};

const nwd = (a, b) => (b === 0 ? a : nwd(b, a % b));
const nww = (a, b) => (a * b) / nwd(a, b);
const ileDzielnikow = (n) => [...Array(n).keys()].filter((i) => n % (i + 1) === 0).length;
const pierwsza = (n) => ileDzielnikow(n) === 2;
const pierwsze = (n) => {
  for (let p = 2; p <= n; p++) if (n % p === 0) return [p, ...(n === p ? [] : pierwsze(n / p))];
  return [];
};
const WYKL = '²³⁴⁵⁶⁷⁸⁹';
const czynnikiZapisu = (s) => s.split(' · ').flatMap((c) => {
  const [, p, w] = /^(\d+)([²³⁴-⁹]?)$/.exec(c);
  return Array(w ? WYKL.indexOf(w) + 2 : 1).fill(Number(p));
});

const PORZADKOWE = ['pierwsz', 'drug', 'trzec', 'czwart', 'piąt', 'szóst', 'siódm', 'ósm', 'dziewiąt', 'dziesiąt', 'jedenast'];
const numer = (slowo) => PORZADKOWE.findIndex((p) => slowo.startsWith(p) && !(p === 'dziesiąt' && slowo.startsWith('dziewiąt'))) + 1;

const L = '(\\d+(?: \\d{3})*(?:,\\d+)?)';
const czytaj = (wzor, t) => new RegExp(wzor.replaceAll('#', L)).exec(t);

const SPRAWDZ = {
  ...SPRAWDZ_GEOMETRIE,
  ...SPRAWDZ_CALKOWITE,
  'os-liczbowa': (t) => {
    let m;
    if ((m = czytaj('odcinek od # do # podzielono na (\\d+) (?:równe|równych) części\\. (.+)$', t))) {
      const [a, b, n] = [N(m[1]), N(m[2]), Number(m[3])];
      if (m[4].startsWith('Jaką długość')) return jest(q(b - a, n));
      const k = numer(/oznacza (\S+) punkt/.exec(m[4])[1]);
      return jest(plus(q(a), q((b - a) * k, n)));
    }
    if ((m = czytaj('Pierwsza kreska oznacza liczbę #, a (\\S+) – liczbę #\\. Jaką liczbę oznacza (\\S+) kreska', t))) {
      const [a, i, b, j] = [N(m[1]), numer(m[2]), N(m[3]), numer(m[4])];
      return jest(plus(q(a), q((b - a) * (j - 1), i - 1)));
    }
    if ((m = czytaj('w połowie między # a #\\?', t))) return jest(q(N(m[1]) + N(m[2]), 2));
    m = czytaj('Punkt A oznacza liczbę #, a punkt S – liczbę #\\.', t);
    return jest(2 * N(m[2]) - N(m[1]));
  },
  'cechy-podzielnosci': (t) => {
    let m;
    if ((m = /liczb (nie )?dzieli się przez (\d+):/.exec(t))) return (o) => (N(o) % Number(m[2]) === 0) !== Boolean(m[1]);
    if ((m = czytaj('Przez którą liczbę dzieli się #:', t))) return (o) => N(m[1]) % N(o) === 0;
    if ((m = /w liczbie (\S*□\S*(?: \S+)?), aby otrzymać liczbę podzielną przez (\d+)/.exec(t))) {
      return (o) => N(m[1].replace('□', o)) % Number(m[2]) === 0;
    }
    m = /jednocześnie przez (\d+) i przez (\d+):/.exec(t);
    return (o) => N(o) % Number(m[1]) === 0 && N(o) % Number(m[2]) === 0;
  },
  'liczby-pierwsze': (t) => {
    let m;
    if ((m = /liczb jest (pierwsza|złożona):/.exec(t))) return (o) => (m[1] === 'pierwsza' ? pierwsza(N(o)) : !pierwsza(N(o)) && N(o) > 1);
    if ((m = /dzielników ma liczba (\d+)/.exec(t))) return jest(ileDzielnikow(Number(m[1])));
    if (t.startsWith('Ile liczb pierwszych')) return jest(lista(t).filter(pierwsza).length);
    let n = Number(/większa od (\d+)/.exec(t)[1]) + 1;
    while (!pierwsza(n)) n++;
    return jest(n);
  },
  'nwd-nww': (t) => {
    let m;
    if ((m = /wielokrotnością liczby (\d+):/.exec(t))) return (o) => N(o) % Number(m[1]) === 0;
    if (t.includes('w jednej paczce')) {
      const [x, y] = liczby(t);
      return jest((x + y) / nwd(x, y));
    }
    if (/O \d+:\d\d odjechały/.test(t)) {
      const [, x, y, g, min] = /co (\d+) min.*co (\d+) min\. O (\d+):(\d\d)/.exec(t).map(Number);
      const koniec = g * 60 + min + nww(x, y);
      return (o) => o === `${Math.floor(koniec / 60)}:${String(koniec % 60).padStart(2, '0')}`;
    }
    const [a, b] = liczby(t);
    if (t.startsWith('O ile najmniejsza')) return jest(nww(a, b) - nwd(a, b));
    return jest(/dzielnik liczb|paczki/.test(t) ? nwd(a, b) : nww(a, b));
  },
  'rozklad-na-czynniki': (t) => {
    let m;
    const zapis = (o) => String(czynnikiZapisu(o));
    if ((m = /rozkładem liczby (\d+) na/.exec(t))) return (o) => zapis(o) === String(pierwsze(Number(m[1])));
    if ((m = /na czynniki pierwsze ([\d ·²³⁴-⁹]+)\?/.exec(t))) return jest(czynnikiZapisu(m[1]).reduce((a, b) => a * b));
    if ((m = /w miejscu □: (\d+) = (.+)\?/.exec(t))) {
      const reszta = m[2].split(' · ').filter((x) => x !== '□').reduce((s, x) => s * Number(x), 1);
      return (o) => pierwsza(N(o)) && reszta * N(o) === Number(m[1]);
    }
    if ((m = /największy czynnik pierwszy liczby (\d+)\?/.exec(t))) return jest(Math.max(...pierwsze(Number(m[1]))));
    if ((m = /suma różnych czynników pierwszych liczby (\d+)\?/.exec(t))) {
      return jest([...new Set(pierwsze(Number(m[1])))].reduce((a, b) => a + b));
    }
    if ((m = /pierwsze iloczynu (\d+) · (\d+)\?/.exec(t))) {
      // Rozkład: same liczby pierwsze, w kolejności rosnącej.
      return (o) => o === pierwsze(Number(m[1]) * Number(m[2])).join(' · ');
    }
    return jest(new Set(pierwsze(Number(/rozkładzie liczby (\d+)/.exec(t)[1]))).size);
  },
  'wspolny-mianownik': (t) => {
    const f = [...t.split('ułamek równy')[0].matchAll(/(\d+)\/(\d+)/g)].map((x) => [Number(x[1]), Number(x[2])]);
    const m = f.map((x) => x[1]).reduce(nww);
    if (t.includes('najmniejszy wspólny mianownik ułamków')) return jest(m);
    if (t.startsWith('Sprowadź')) {
      const czesci = f.map(([l, mian]) => `${(l * m) / mian}/${m}`);
      return (o) => o === `${czesci.slice(0, -1).join(', ')} i ${czesci.at(-1)}`;
    }
    const M = /mianownikiem (\d+)/.exec(t);
    if (M) assert.equal(Number(M[1]), m, t);
    const [, l, mian] = /ułamek równy (\d+)\/(\d+)/.exec(t);
    return jest((Number(l) * m) / Number(mian));
  },
  'rozne-mianowniki': (t) => {
    const X = '((?:\\d+ )?\\d+/\\d+)';
    let m;
    if ((m = new RegExp(`^Oblicz: ${X} (\\+|−) ${X}\\.`).exec(t))) return nieskracalna((m[2] === '+' ? plus : minus)(liczba(m[1]), liczba(m[3])));
    if ((m = new RegExp(`dodać do ${X}, aby otrzymać ${X}\\?`).exec(t))) return nieskracalna(minus(liczba(m[2]), liczba(m[1])));
    m = new RegExp(`pomalowano ${X} płotu, a po południu ${X} płotu`).exec(t);
    const w = plus(liczba(m[1]), liczba(m[2]));
    assert.ok(!mniejsze(q(1), w), t);
    return nieskracalna(t.includes('została do pomalowania') ? minus(q(1), w) : w);
  },
  'mnozenie-ulamkow': (t) => {
    const X = '(\\d+ \\d+/\\d+|\\d+/\\d+|\\d+)';
    let m;
    if ((m = new RegExp(`porcji po ${X} litra można nalać z ${X} litr`).exec(t))) {
      const w = przez(liczba(m[2]), liczba(m[1]));
      assert.equal(w[1], 1n, t);
      return jest(w);
    }
    if ((m = new RegExp(`odwrotność liczby ${X}\\?`).exec(t))) return nieskracalna(przez(q(1), liczba(m[1])));
    m = new RegExp(`^Oblicz: ${X} (·|:) ${X}\\.`).exec(t);
    return nieskracalna((m[2] === '·' ? razy : przez)(liczba(m[1]), liczba(m[3])));
  },
  'ulamek-liczby': (t) => {
    const u = [...t.matchAll(/(\d+)\/(\d+)/g)].map((m) => [Number(m[1]), Number(m[2])]);
    const n = liczby(t.replace(/\d+\/\d+/g, ''));
    const czesc = ([l, m], x) => {
      assert.equal((x * l) % m, 0, t);
      return (x * l) / m;
    };
    if (t.startsWith('Trasa')) return zJednostka(n[0] - czesc(u[0], n[0]), 'km');
    if (t.startsWith('W sadzie')) return jest(czesc(u[1], n[0] - czesc(u[0], n[0])));
    if (t.startsWith('O ile różnią')) return jest(Math.abs(czesc(u[0], n[0]) - czesc(u[1], n[1])));
    return jest(czesc(u[0], n[0]));
  },
  'os-ulamki': (t) => {
    let m;
    if ((m = czytaj('odcinek od # do # podzielono na 10 równych części\\. Który z kolei.*liczbę #\\?', t))) {
      const [a, b, x] = [m[1], m[2], m[3]].map(liczba);
      return (o) => rowne(plus(a, razy(minus(b, a), q(numer(o), 10))), x);
    }
    if ((m = czytaj('Punkt A oznacza liczbę #, a punkt S – liczbę #\\.', t))) {
      const [a, s] = [liczba(m[1]), liczba(m[2])];
      return jest(minus(razy(s, q(2)), a));
    }
    if ((m = czytaj('odcinek od # do # .*Punkt P to (\\S+), a punkt Q to (\\S+) punkt', t))) {
      const [a, b] = [liczba(m[1]), liczba(m[2])];
      return jest(razy(minus(b, a), q(numer(m[4]) - numer(m[3]), 10)));
    }
    if ((m = czytaj('odcinek od # do # podzielono na (\\d+) (?:równe|równych) części\\. Jaką liczbę oznacza (\\S+) punkt', t))) {
      const [a, b] = [liczba(m[1]), liczba(m[2])];
      const w = plus(a, razy(minus(b, a), q(numer(m[4]), Number(m[3]))));
      if (!t.includes('Nie skracaj')) return jest(w);
      // Mianownik odpowiada liczbie części na jedną jedność.
      const n = BigInt(m[3]) / (b[0] - a[0]);
      const l = (w[0] * n) / w[1];
      return (o) => o === (l > n ? `${l / n} ${l % n}/${n}` : `${l}/${n}`);
    }
    m = czytaj('w połowie między # a #\\?', t);
    return jest(przez(plus(liczba(m[1]), liczba(m[2])), q(2)));
  },
  'zaokraglanie-dziesietnych': (t) => {
    let n;
    // Od wyniku zaokrąglenia do liczby: liczone w częściach tysięcznych.
    const tys = (s) => Math.round(Number(s.replace(',', '.')) * 1000);
    const pasuje = (x, w, miejsc) => {
      const krok = 10 ** (3 - miejsc);
      return Math.floor((tys(x) + krok / 2) / krok) * krok === tys(w);
    };
    const miejscRzedu = (s) => (/całości/.test(s) ? 0 : /dziesiątych/.test(s) ? 1 : 2);
    if ((n = /^Jaka jest (najmniejsza|największa) liczba z (\S+) cyfr\S+ po przecinku.*do (.+) daje ([\d,]+)\?/.exec(t))) {
      const po = n[2] === 'jedną' ? 1 : 2;
      const krok = 10 ** (3 - po);
      const dobre = [...Array(70000 / krok).keys()].map((i) => i * krok).filter((v) => pasuje(String(v / 1000), n[4], miejscRzedu(n[3])));
      const cel = n[1] === 'najmniejsza' ? dobre[0] : dobre.at(-1);
      return (o) => new RegExp(`^\\d+,\\d{${po}}$`).test(o) && tys(o) === cel;
    }
    if ((n = /w liczbie ([\d,]+)□, aby po zaokrągleniu do (.+) otrzymać ([\d,]+):/.exec(t))) {
      return (o) => pasuje(n[1] + o, n[3], miejscRzedu(n[2]));
    }
    const miejsca = /(pełnych złotych|do całości)/.test(t) ? 0 : /części dziesiątych/.test(t) ? 1 : 2;
    const zaokr = ([l, m]) => {
      const s = 10n ** BigInt(miejsca);
      return (l * s * 2n + m) / (2n * m);
    };
    const forma = (o) => (miejsca ? new RegExp(`^\\d+,\\d{${miejsca}}$`) : /^\d+$/).test(o);
    let m;
    if ((m = czytaj('daje #:', t))) {
      assert.ok(forma(m[1]), t);
      return (o) => q(zaokr(liczba(o)), 10n ** BigInt(miejsca)).join() === liczba(m[1]).join();
    }
    const x = liczba(czytaj('(?:liczbę|kosztuje|długość|waży) # ', t)[1]);
    const w = q(zaokr(x), 10n ** BigInt(miejsca));
    return (o) => {
      const [liczbowa, jednostka] = o.split(' ');
      return forma(liczbowa) && rowne(liczba(liczbowa), w) && (!jednostka || t.includes(` ${jednostka}.`));
    };
  },
  'mnozenie-dziesietnych': (t) => {
    let m;
    if ((m = czytaj('^Kilogram owoców kosztuje # zł\\. Ile kosztuje # kg', t))) return zJednostka(razy(liczba(m[1]), liczba(m[2])), 'zł');
    if ((m = czytaj('długości # m pocięto na kawałki po # m', t))) {
      const w = przez(liczba(m[1]), liczba(m[2]));
      assert.equal(w[1], 1n, t);
      return jest(w);
    }
    m = czytaj('^Oblicz: # (·|:) #\\.', t);
    return jest((m[2] === '·' ? razy : przez)(liczba(m[1]), liczba(m[3])));
  },
};

test('klasa V: każdy nowy generator ma niezależny weryfikator', () => {
  assert.deepEqual(NOWE.map((g) => g.id.split('.')[2]).sort(), Object.keys(SPRAWDZ).sort());
});

for (const g of NOWE) {
  const nazwa = g.id.split('.')[2];
  test(`${g.id}: ${SEEDY} seedów × poziomy 1–3`, () => {
    const odpowiedziKlucza = new Map();
    const kluczeTresci = new Map();
    const typy = [new Set(), new Set(), new Set()];
    for (const poziom of [1, 2, 3]) {
      for (let seed = 0; seed < SEEDY; seed++) {
        const opis = `seed ${seed}, poziom ${poziom}`;
        const surowe = g.generuj(utworzLosowanie(seed), poziom);
        assert.equal(surowe.dystraktory.length, 3, `${opis}: ${surowe.tresc}`);
        const wynik = utworzPytanie(g, { los: utworzLosowanie(seed), poziom, limitProb: 1 });
        assert.ok(wynik.ok, `${opis}: ${wynik.powod} ${JSON.stringify(surowe, (k, v) => (typeof v === 'bigint' ? String(v) : v))}`);
        const { tresc, odpowiedzi, indeksPoprawnej, omowienie, klucz } = wynik.pytanie;
        const kontekst = `${opis}: ${tresc} ${JSON.stringify(odpowiedzi)}`;
        const dobra = odpowiedzi[indeksPoprawnej];

        assert.equal(new Set(odpowiedzi).size, 4, kontekst);
        assert.deepEqual(odpowiedzi.flatMap((o, i) => (SPRAWDZ[nazwa](tresc)(o) ? [i] : [])), [indeksPoprawnej], kontekst);
        assert.ok(omowienie.includes(dobra), `${kontekst} | ${omowienie}`);
        assert.doesNotMatch(tresc + odpowiedzi.join() + omowienie, /undefined|NaN|null|Infinity|(^|\s)-\d/, kontekst);
        if (g.dzial !== 'calkowite') assert.doesNotMatch(tresc + odpowiedzi.join() + omowienie, /−\d/, kontekst);

        // Te same dane w innej kolejności to ten sam klucz i ta sama odpowiedź.
        assert.equal(odpowiedziKlucza.get(klucz) ?? dobra, dobra, `${klucz}: ${kontekst}`);
        const uporzadkowana = tresc.replace(/: ([^:?]+; [^:?]+)\?$/, (_, l) => `: ${l.split('; ').sort().join('; ')}?`);
        assert.equal(kluczeTresci.get(uporzadkowana) ?? klucz, klucz, kontekst);
        odpowiedziKlucza.set(klucz, dobra);
        kluczeTresci.set(uporzadkowana, klucz);
        typy[poziom - 1].add(klucz.split(':')[1].replace(/^[·:]$/, (z) => `znak${z}`));
      }
    }
    // Kilka typów rozumowania na każdym poziomie.
    for (const t of typy) assert.ok(t.size >= 2, `${nazwa}: ${[...t]}`);
  });
}

test('klasa V: poziom 3 ułamków różni się budową zadań, nie tylko liczbami', () => {
  const g = (nazwa) => NOWE.find((x) => x.id.endsWith(`.${nazwa}`));
  const ile = (t) => new Set(t.split('ułamek równy')[0].match(/\d+\/\d+/g)).size;
  for (let seed = 0; seed < 1500; seed++) {
    for (const poziom of [1, 2, 3]) {
      const { tresc } = g('wspolny-mianownik').generuj(utworzLosowanie(seed), poziom);
      const mianowniki = [...tresc.split('ułamek równy')[0].matchAll(/\/(\d+)/g)].map((x) => Number(x[1]));
      assert.equal(mianowniki.length, poziom === 3 ? 3 : 2, tresc);
      if (poziom === 3) {
        const [a, b, c] = mianowniki;
        assert.ok(nww(nww(a, b), c) > Math.max(nww(a, b), nww(a, c), nww(b, c)), tresc);
        assert.ok(ile(tresc) >= 2, tresc);
      }
    }
    for (const poziom of [1, 2, 3]) {
      const { tresc } = g('rozne-mianowniki').generuj(utworzLosowanie(seed), poziom);
      assert.equal(tresc.includes('została do pomalowania'), poziom === 3 && tresc.startsWith('Rano'), tresc);
      const m = /(\d+) (\d+)\/(\d+)(?: (\+|−) |, aby otrzymać )(\d+) (\d+)\/(\d+)/.exec(tresc);
      assert.equal(Boolean(m), poziom === 3 && !tresc.startsWith('Rano'), tresc);
      if (!m) continue;
      let x = q(m[2], m[3]);
      let y = q(m[6], m[7]);
      // W "dodać do y, aby otrzymać x" odjemna stoi na drugim miejscu.
      if (!m[4]) [x, y] = [y, x];
      if (m[4] === '+') assert.ok(mniejsze(q(1), plus(x, y)), tresc);
      else assert.ok(mniejsze(x, y), tresc);
    }
  }
});

test('klasa V: rozkład na czynniki mieści się w pp2017 II.14', () => {
  const g = NOWE.find((x) => x.id.endsWith('.rozklad-na-czynniki'));
  for (const poziom of [1, 2, 3]) {
    for (let seed = 0; seed < 5000; seed++) {
      const { klucz, omowienie } = g.generuj(utworzLosowanie(seed), poziom);
      const typ = klucz.split(':')[1];
      const n = Number(klucz.split(':')[2]);
      assert.ok(n <= 500, omowienie);
      assert.ok(pierwsze(n).filter((p) => p > 10).length <= 1, `${typ} ${n}`);
    }
  }
});

test('klasa V: równości w omówieniach są prawdziwe', () => {
  const licz = (w) => Function(`return ${w.replace(/(\d) (?=\d{3})/g, '$1').replace(/,/g, '.').replace(/·/g, '*').replace(/:/g, '/').replace(/−/g, '-').replace(/²/g, '**2').replace(/³/g, '**3')}`)();
  let sprawdzone = 0;
  for (const g of NOWE) {
    for (const poziom of [1, 2, 3]) {
      for (let seed = 0; seed < 500; seed++) {
        const { omowienie } = g.generuj(utworzLosowanie(seed), poziom);
        for (const zdanie of omowienie.split(/\. |; |, | oraz | i (?=\d+ =)|(?<=[^\d ]): /)) {
          if (/\d\/\d|[≈□⁴-⁹]/.test(zdanie)) continue;
          for (const [rownosc] of zdanie.matchAll(/[\d(−][\d ,()+−·:²³]*(?:= [\d(−][\d ,()+−·:²³]*)+/g)) {
            const strony = rownosc.split('=').map((x) => licz(x.trim().replace(/[ ,:(+−·.]+$/, '')));
            for (const x of strony) assert.ok(Math.abs(x - strony[0]) < 1e-9, `${g.id}: ${rownosc} | ${omowienie}`);
            sprawdzone++;
          }
        }
      }
    }
  }
  assert.ok(sprawdzone > 5000, `${sprawdzone}`);
});

test('klasa V: diagramy mają klasy 5a–5e, klasa IV zachowuje 4a–4e', () => {
  const tekst = (g, poziom, seed) => {
    const z = g.generuj(utworzLosowanie(seed), poziom);
    return [z.tresc, z.omowienie, ...[z.poprawna, ...z.dystraktory].map((o) => String(o.tekst ?? o))].join(' ');
  };
  const diagramy = NOWE.find((g) => g.id === 'kl5.dane.diagramy');
  const tabela = GENERATORY.find((g) => g.id === 'kl4.dane.tabela');
  let [piate, czwarte] = [false, false];
  for (const poziom of [1, 2, 3]) {
    for (let seed = 0; seed < 500; seed++) {
      const v = tekst(diagramy, poziom, seed);
      const iv = tekst(tabela, poziom, seed);
      assert.doesNotMatch(v, /\b4[a-e]\b/);
      assert.doesNotMatch(iv, /\b5[a-e]\b/);
      piate ||= /\b5[a-e]\b/.test(v);
      czwarte ||= /\b4[a-e]\b/.test(iv);
    }
  }
  assert.ok(piate && czwarte);
});

test('klasa V: program.json wskazuje nowe generatory zgodnie z rejestrem', () => {
  const wpisy = program.klasy[1].dzialy.flatMap((d) => d.zagadnienia.flatMap((z) => z.generatory.map((id) => ({ id, dzial: d.id, z: z.id }))));
  const nowe = wpisy.filter((w) => w.id.startsWith('kl5.'));
  assert.deepEqual(nowe.map((w) => w.id).sort(), NOWE.map((g) => g.id).sort());
  for (const w of nowe) {
    const g = NOWE.find((x) => x.id === w.id);
    assert.deepEqual([g.dzial, g.zagadnienie], [w.dzial, w.z]);
  }
  for (const d of ['liczby', 'podzielnosc', 'ulamki-zwykle', 'ulamki-dziesietne', 'figury', 'pola', 'calkowite', 'dane']) {
    assert.ok(program.klasy[1].dzialy.find((x) => x.id === d).zagadnienia.every((z) => z.generatory.length && !z.status), d);
  }
});

test('klasa V: w bryłach planowane pozostają tylko siatki', () => {
  const bryly = program.klasy[1].dzialy.find((x) => x.id === 'bryly');
  assert.deepEqual(bryly.zagadnienia.filter((z) => z.status).map((z) => z.id), ['kl5.siatki']);
});

test('klasa V: quiz z nowych działów jest kompletny na każdym poziomie', () => {
  const dzialy = ['liczby', 'podzielnosc', 'ulamki-zwykle', 'ulamki-dziesietne', 'figury', 'pola', 'calkowite', 'bryly', 'dane'];
  for (const poziom of [1, 2, 3]) {
    for (let seed = 0; seed < 100; seed++) {
      const wynik = dobierzPytania({ ...generatoryZProgramu(program, { klasa: 5, dzialy }), liczba: 30, poziom, los: utworzLosowanie(seed) });
      assert.ok(wynik.kompletny, `p${poziom} seed ${seed}: ${JSON.stringify(wynik.braki)}`);
    }
  }
});

test('klasa IV: domyślna w aplikacji, bez generatorów klasy V', () => {
  assert.equal(KLASA, 4);
  assert.doesNotMatch(JSON.stringify(program.klasy[0]), /kl5\./);
  for (const poziom of [1, 2, 3]) {
    assert.deepEqual(dzialyDoWyboru(program, poziom), dzialyDoWyboru(program, poziom, 4));
    assert.equal(dzialyDoWyboru(program, poziom).length, program.klasy[0].dzialy.length);
  }
});
