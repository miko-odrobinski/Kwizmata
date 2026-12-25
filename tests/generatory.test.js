// Poprawność generatorów klasy IV. Odpowiedzi są liczone na nowo z samej treści
// zadania, własną arytmetyką testu (bez kodu generatorów i bez Ulamek).

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { utworzLosowanie } from '../public/js/rdzen/losowanie.js';
import { utworzPytanie, dobierzPytania } from '../public/js/rdzen/silnik.js';
import { GENERATORY, generatoryZProgramu } from '../public/js/generatory/rejestr.js';
import { SREDNIE_KLASY_VII } from '../public/js/generatory/dane.js';
import { przygotujQuiz } from '../public/js/aplikacja/logika.js';

const program = JSON.parse(readFileSync(new URL('../public/data/program.json', import.meta.url), 'utf8'));
const SEEDY = 600;

// --- Liczby wymierne jako [licznik, mianownik] na BigInt ---
const nwd = (a, b) => (b === 0n ? (a < 0n ? -a : a) : nwd(b, a % b));
const q = (l, m = 1n) => {
  const d = nwd(BigInt(l), BigInt(m));
  return [BigInt(l) / d, BigInt(m) / d];
};
const plus = (a, b) => q(a[0] * b[1] + b[0] * a[1], a[1] * b[1]);
const minus = (a, b) => plus(a, [-b[0], b[1]]);
const por = (a, b) => Number(a[0] * b[1] - b[0] * a[1] > 0n) - Number(a[0] * b[1] - b[0] * a[1] < 0n);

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
const rowne = (a, b) => por(a, b) === 0;

const RZYM = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
const zRzymskiej = (s) => [...s].reduce((w, z, i) => w + (RZYM[z] < RZYM[s[i + 1]] ? -RZYM[z] : RZYM[z]), 0);

const W_BAZOWEJ = { mm: 1, cm: 10, dm: 100, m: 1000, km: 1000000, g: 1, dag: 10, kg: 1000, t: 1000000, zł: 100, gr: 1 };
const DWUMIAN = { zł: 100, cm: 10, m: 100, km: 1000, kg: 1000 };
const minuty = (t) => { const [h, m] = t.split(':').map(Number); return 60 * h + m; };
const trwanie = (t) => { const m = /^(?:(\d+) h)? ?(?:(\d+) min)?$/.exec(t); return 60 * Number(m[1] ?? 0) + Number(m[2] ?? 0); };

// Sprawdzenie opcji: liczba z opcjonalną jednostką równa oczekiwanej.
const jest = (oczekiwana, jednostka) => (o) => {
  if (jednostka) {
    if (!o.endsWith(` ${jednostka}`)) return false;
    o = o.slice(0, -jednostka.length - 1);
  }
  return rowne(liczba(o), Array.isArray(oczekiwana) ? oczekiwana : q(oczekiwana));
};
const napis = (oczekiwany) => (o) => o === oczekiwany;

function skrajna(tresc) {
  const [, rodzaj, lista] = /jest (największa|najmniejsza): (.+)\?$/.exec(tresc);
  const w = lista.split('; ').map(liczba).sort(por);
  return jest(rodzaj === 'największa' ? w.at(-1) : w[0]);
}

function wyrazenie(t) {
  const js = t.replaceAll('·', '*').replaceAll(':', '/').replaceAll('−', '-').replaceAll('²', '**2').replaceAll('³', '**3').replaceAll(' ', '');
  assert.match(js, /^[\d+\-*/()]+$/);
  return Function(`return ${js}`)();
}

// Dla każdego generatora: treść → predykat "czy ta opcja jest poprawna".
const SPRAWDZ = {
  'liczby.porownywanie': skrajna,
  'liczby.zaokraglanie': (t) => {
    const [, n, jak] = /liczbę ([\d ]+) do (.+)\./.exec(t);
    const rzad = { dziesiątek: 10, setek: 100, tysięcy: 1000 }[jak];
    return jest(Math.floor((N(n) + rzad / 2) / rzad) * rzad);
  },
  'liczby.rzymskie': (t) => {
    const a = /liczbę (\d+) w systemie/.exec(t);
    if (a) return (o) => /^[IVXLCDM]+$/.test(o) && zRzymskiej(o) === Number(a[1]);
    return jest(zRzymskiej(/rzymski ([IVXLCDM]+)\?/.exec(t)[1]));
  },
  'liczby.dodawanie-odejmowanie': (t) => {
    const [, a, z, b] = /Oblicz: ([\d ]+) (\+|−) ([\d ]+)\./.exec(t);
    return jest(z === '+' ? N(a) + N(b) : N(a) - N(b));
  },
  'liczby.mnozenie-dzielenie': (t) => {
    const [, a, z, b] = /Oblicz: ([\d ]+) (·|:) ([\d ]+)\./.exec(t);
    return jest(z === '·' ? N(a) * N(b) : q(N(a), N(b)));
  },
  'liczby.porownywanie-roznicowe': (t) => {
    const a = Number(/pudełku A (?:jest|są) (\d+)/.exec(t)[1]);
    const r = /B jest (\d+) razy (więcej|mniej)/.exec(t);
    if (r) return jest(r[2] === 'więcej' ? q(a * Number(r[1])) : q(a, Number(r[1])));
    const [, k, kier] = /B jest o (\d+) kul\S+ (więcej|mniej)/.exec(t);
    return jest(kier === 'więcej' ? a + Number(k) : a - Number(k));
  },
  'liczby.dzielenie-z-reszta': (t) => {
    const [a, b] = liczby(t);
    return napis(`${Math.floor(a / b)} reszta ${a % b}`);
  },
  'liczby.kolejnosc-dzialan': (t) => jest(wyrazenie(/Oblicz: (.+)\./.exec(t)[1])),
  'liczby.potegi': (t) => jest(wyrazenie(/Oblicz: (.+)\./.exec(t)[1])),
  'liczby.szacowanie': (t) => {
    const [, dzialanie, jak] = /działania (.+?)\. Najpierw.*do (\S+)\./.exec(t);
    const r = { dziesiątek: 10, setek: 100, tysięcy: 1000 }[jak];
    const n = dzialanie.split(/ [+−] /).map((x) => Math.round(N(x) / r) * r);
    return jest(dzialanie.includes('−') ? n[0] - n[1] : n.reduce((a, b) => a + b));
  },
  'liczby.zakupy': (t) => {
    const n = liczby(t);
    if (t.startsWith('Jeden')) return jest(n[0] * n[1], 'zł');
    if (t.startsWith('Zestaw')) return jest(q(n[1], n[0]), 'zł');
    return jest(n[2] - n[0] * n[1], 'zł');
  },
  'ulamki.czesc-calosci': (t) => {
    const [m, k] = liczby(t);
    const dopelnienie = /została|innych kolorach/.test(t);
    return (o) => o === `${dopelnienie ? m - k : k}/${m}`;
  },
  'ulamki.iloraz': (t) => {
    const [a, b] = liczby(t);
    return (o) => o === `${a}/${b}`;
  },
  'ulamki.skracanie-rozszerzanie': (t) => {
    const [a, b, k] = liczby(t);
    if (t.startsWith('Skróć')) {
      const [l, m] = q(a, b);
      return (o) => o === `${l}/${m}`;
    }
    const mnoznik = t.includes('mianowniku') ? k / b : k;
    return (o) => o === `${a * mnoznik}/${b * mnoznik}`;
  },
  'ulamki.liczby-mieszane': (t) => {
    if (t.startsWith('Zapisz')) {
      const [l, m] = liczby(t);
      return (o) => /^\d+ \d+\/\d+$/.test(o) && rowne(liczba(o), q(l, m));
    }
    const [c, r, m] = liczby(t);
    return (o) => o === `${c * m + r}/${m}`;
  },
  'ulamki.porownywanie-ulamkow': skrajna,
  'ulamki.dodawanie-ulamkow': (t) => {
    const [, a, z, b] = /Oblicz: (.+) (\+|−) (.+?)\. Nie skracaj/.exec(t);
    const m = BigInt(/\/(\d+)/.exec(a + ' ' + b)[1]);
    const w = (z === '+' ? plus : minus)(liczba(a), liczba(b));
    // Zapis bez skracania, z całościami wyłączonymi.
    const l = (w[0] * m) / w[1];
    const tekst = l % m === 0n ? `${l / m}` : l > m ? `${l / m} ${l % m}/${m}` : `${l}/${m}`;
    return (o) => o === tekst;
  },
  'ulamki.zapis-dziesietny': (t) => {
    const a = /ułamek (\d+\/\d+) w postaci dziesiętnej/.exec(t);
    if (a) return (o) => !o.includes('/') && rowne(liczba(o), liczba(a[1]));
    const [, x, mian] = /liczbę ([\d,]+) w postaci ułamka o mianowniku (\d+)/.exec(t);
    return (o) => o.endsWith(`/${mian}`) && rowne(liczba(o), liczba(x));
  },
  'ulamki.porownywanie-dziesietnych': skrajna,
  'ulamki.dzialania-dziesietne': (t) => {
    const [, a, z, b] = /Oblicz: ([\d,]+) (\+|−) ([\d,]+)\./.exec(t);
    return jest((z === '+' ? plus : minus)(liczba(a), liczba(b)));
  },
  'miary.dlugosc': jednostki,
  'miary.masa': jednostki,
  'miary.zegar': (t) => {
    const [od, doKiedy] = t.match(/\d+:\d\d/g);
    if (doKiedy) return (o) => trwanie(o) === minuty(doKiedy) - minuty(od);
    const trwa = trwanie(/trwają (.+?)\. O której/.exec(t)[1]);
    return (o) => /^\d+:[0-5]\d$/.test(o) && minuty(o) === minuty(od) + trwa;
  },
  'miary.kalendarz': (t) => {
    const m = /^Ile (dni|miesięcy) to (\d+) \S+(?: i (\d+) \S+)?\?$/.exec(t);
    if (m) return jest(Number(m[2]) * (m[1] === 'dni' ? 7 : 12) + Number(m[3] ?? 0));
    const [, d, miesiac, ile] = /Dziś jest (\d+) (\S+)\. Jaka data będzie za (\d+) /.exec(t);
    const nr = ['marca', 'kwietnia', 'maja', 'czerwca', 'lipca', 'sierpnia', 'września', 'października', 'listopada', 'grudnia'].indexOf(miesiac) + 2;
    const data = new Date(Date.UTC(2027, nr, Number(d) + Number(ile)));
    return napis(new Intl.DateTimeFormat('pl-PL', { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(data));
  },
  'miary.dwumianowane': (t) => {
    const [, a, duza, r] = /Zapisz (\d+) (\S+) (\d+) /.exec(t);
    return jest(plus(q(a), q(r, DWUMIAN[duza])), duza);
  },
  'miary.skala': (t) => {
    const k = Number(/1 : (\d+)/.exec(t)[1]);
    if (t.startsWith('Na planie')) {
      const cm = Number(/długość (\d+) cm/.exec(t)[1]) * k;
      return t.includes('Ile metrów') ? jest(q(cm, 100), 'm') : jest(cm, 'cm');
    }
    const [, d, j] = /długość ([\d ]+) (cm|m)\./.exec(t);
    return jest(q(N(d) * (j === 'm' ? 100 : 1), k), 'cm');
  },
  'miary.oszczedzanie': (t) => {
    const n = liczby(t);
    if (t.startsWith('Chcesz')) return jest(q(n[0] - n[1], n[2]));
    const [start, tydzien, ile] = t.startsWith('W skarbonce') ? n : [0, ...n];
    return jest(start + tydzien * ile, 'zł');
  },
  'figury.katy': katy,
  'figury.proste': proste,
  'figury.okrag': (t) => {
    const d = Number(/długość (\d+) cm/.exec(t)[1]);
    const w = t.startsWith('Promień') ? q(2 * d) : q(d, 2);
    return t.includes('milimetrów') ? jest(q(w[0] * 10n, w[1]), 'mm') : jest(w, 'cm');
  },
  'figury.wielokaty': wielokaty,
  'figury.obwod': (t) => {
    const n = liczby(t);
    if (t.startsWith('Prostokąt')) return jest(2 * (n[0] + n[1]), 'cm');
    if (t.startsWith('Wielokąt')) return jest(n.reduce((s, x) => s + x, 0), 'cm');
    return jest(q(n[0] - 2 * n[1], 2), 'cm');
  },
  'figury.pole-prostokata': (t) => {
    const n = liczby(t);
    if (t.startsWith('Prostokąt')) return jest(n[0] * n[1], 'cm²');
    if (t.startsWith('Pole')) return jest(q(n[0], n[1]), 'cm');
    return jest(n[0] * n[0] * n[1], 'cm²');
  },
  'figury.prostopadloscian': bryly,
  'figury.graniastoslupy': graniastoslupy,
  'dane.tabela': tabelaDanych,
  'dane.cennik': cennikDanych,
};

function jednostki(t) {
  const NAZWY = { milimetrów: 'mm', centymetrów: 'cm', decymetrów: 'dm', metrów: 'm', kilometrów: 'km', gramów: 'g', dekagramów: 'dag', kilogramów: 'kg', ton: 't' };
  const [, ile, lewa] = /^Ile (\S+) to (.+)\?$/.exec(t);
  const cel = NAZWY[ile];
  const suma = [...lewa.matchAll(/(\d+(?: \d{3})*) (\D+?)(?= \d|$)/g)].reduce((s, [, n, j]) => s + N(n) * W_BAZOWEJ[j], 0);
  return jest(q(suma, W_BAZOWEJ[cel]), cel);
}

// --- Weryfikatory działu Figury ---

const rodzajKata = (s) => (s === 90 ? 'prosty' : s === 180 ? 'półpełny' : s === 360 ? 'pełny' : s < 90 ? 'ostry' : s < 180 ? 'rozwarty' : 'wklęsły');

function katy(t) {
  const n = liczby(t);
  if (t.startsWith('Dane są miary')) {
    const jaki = /„kąt (\S+)”/.exec(t)[1];
    return (o) => /^\d+°$/.test(o) && rodzajKata(parseInt(o, 10)) === jaki;
  }
  if (t.startsWith('Dane są kąty')) {
    const jaki = /„kąt (\S+)”/.exec(t)[1];
    const miary = [...t.matchAll(/(\d+)°/g)].map((m) => Number(m[1]));
    return jest(miary.filter((x) => rodzajKata(x) === jaki).length);
  }
  if (t.startsWith('O ile stopni')) {
    const cel = /od kąta (\S+)\?/.exec(t)[1];
    return napis(`${{ prostego: 90, półpełnego: 180, pełnego: 360 }[cel] - n[0]}°`);
  }
  if (t.startsWith('O godzinie')) {
    const kat = (n[0] % 12) * 30;
    const mniejszy = Math.min(kat, 360 - kat);
    return napis(rodzajKata(t.includes('większy z nich') ? 360 - mniejszy : mniejszy));
  }
  if (t.includes('podzielono')) return napis(rodzajKata((t.includes('półpełny') ? 180 : 360) - n[0]));
  if (t.includes('sumie')) return napis(rodzajKata(n[0] + n[1]));
  if (t.includes('mniejsza niż')) return napis(rodzajKata(n[1] - n[0]));
  if (t.includes('razy większa')) return napis(rodzajKata(n[0] * n[1]));
  return napis(rodzajKata(n[0]));
}

const POLOZENIA = { równoległe: 'r', prostopadłe: 'p', 'przecinają się, ale nie są prostopadłe': 'u', 'nie można tego ustalić': 'n' };
const miedzy = (x, y) => (x === y ? 'r' : Math.abs(x - y) === 90 ? 'p' : 'u');

function zdaniaProstych(t) {
  const proste = /różne proste (.+?)\. /.exec(t)[1].split(/, | i /);
  const zdania = [
    ...[...t.matchAll(/Prosta (\w) jest (prostopadła|równoległa) do prostej (\w)\./g)].map(([, x, r, y]) => [x, r === 'prostopadła' ? 'p' : 'r', y]),
    ...[...t.matchAll(/Prosta (\w) przecina prostą (\w), ale nie jest do niej prostopadła\./g)].map(([, x, y]) => [x, 'u', y]),
  ];
  return { proste, zdania };
}

// Wszystkie układy kierunków (co 30°) zgodne z treścią. Jeśli para ma w nich
// zawsze to samo położenie, jest ono wyznaczone, w przeciwnym razie nie.
const UKLADY = new Map();
function polozenia(t) {
  const { proste, zdania } = zdaniaProstych(t);
  const id = `${proste.join('')}|${zdania.join(';')}`;
  if (!UKLADY.has(id)) {
    const rozwiazania = [];
    (function dalej(kat) {
      if (zdania.some(([x, r, y]) => x in kat && y in kat && miedzy(kat[x], kat[y]) !== r)) return;
      const x = proste.find((p) => !(p in kat));
      if (!x) rozwiazania.push(kat);
      else for (let k = 0; k < 180; k += 30) dalej({ ...kat, [x]: k });
    })({});
    assert.ok(rozwiazania.length > 0, `sprzeczne dane: ${t}`);
    UKLADY.set(id, rozwiazania);
  }
  return (a, b) => {
    const mozliwe = new Set(UKLADY.get(id).map((k) => miedzy(k[a], k[b])));
    return mozliwe.size === 1 ? [...mozliwe][0] : 'n';
  };
}

function proste(t) {
  if (t.includes('nie przetną się')) return napis('równoległe');
  const kat = /kątów ma (\d+)°/.exec(t);
  if (kat) return napis(Number(kat[1]) === 90 ? 'prostopadłe' : 'przecinają się, ale nie są prostopadłe');
  const stan = polozenia(t);
  const ktora = /jest (równoległa|prostopadła) do prostej (\w)\?/.exec(t);
  if (ktora) {
    const [, slowo, a] = ktora;
    const rel = slowo === 'prostopadła' ? 'p' : 'r';
    const pasuje = zdaniaProstych(t).proste.filter((x) => x !== a && stan(a, x) === rel);
    return (o) => (o === 'żadna z nich' ? pasuje.length === 0 : pasuje.includes(o.replace('prosta ', '')));
  }
  if (t.endsWith('Które zdanie jest prawdziwe?')) {
    return (o) => {
      const [, a, b, r] = /^Proste (\w) i (\w) są (\S+)$/.exec(o);
      return stan(a, b) === POLOZENIA[r];
    };
  }
  const [, a, b] = /proste (\w) i (\w)\?$/.exec(t);
  return (o) => POLOZENIA[o] === stan(a, b);
}

const WIELOKATY = ['trój', 'czworo', 'pięcio', 'sześcio', 'siedmio', 'ośmio', 'dziewięcio', 'dziesięcio'];
const nazwaFigury = (n) => `${WIELOKATY[n - 3]}kąt`;
const figuryW = (t) => [...t.matchAll(new RegExp(`(${WIELOKATY.join('|')})kąt`, 'g'))].map((m) => WIELOKATY.indexOf(m[1]) + 3);
// Przekątne liczone wprost: pary wierzchołków, które nie są sąsiednie.
const paryPrzekatnych = (n) => {
  const pary = [];
  for (let i = 0; i < n; i++) for (let j = i + 2; j < n; j++) if (!(i === 0 && j === n - 1)) pary.push([i, j]);
  return pary;
};
const zWierzcholka = (n) => paryPrzekatnych(n).filter(([a]) => a === 0).length;

function wielokaty(t) {
  const f = figuryW(t);
  const n = liczby(t);
  const odwrotne = /wielokąta wychodz\S+ (\d+) /.exec(t);
  if (odwrotne) return napis(nazwaFigury([3, 4, 5, 6, 7, 8, 9, 10].find((k) => zWierzcholka(k) === Number(odwrotne[1]))));
  const porownanie = /^Który wielokąt ma o (\d+) \S+ (więcej|mniej) niż/.exec(t);
  if (porownanie) return napis(nazwaFigury(f[0] + (porownanie[2] === 'więcej' ? 1 : -1) * Number(porownanie[1])));
  if (t.includes('trójkątów ją podzieliły')) return jest(zWierzcholka(f[0]) + 1);
  if (t.startsWith('O ile więcej')) return jest(f[0] - f[1]);
  if (t.startsWith('Z patyczków')) return jest(n[0] * f[0]);
  if (t.startsWith('Masz')) return jest(q(n[0] - n[1] * f[0], f[1]));
  if (/^Z \d+ patyczków/.test(t)) return jest(q(n[0], f[0]));
  if (t.includes('mają łącznie')) return jest(n.length ? n[0] * f[0] + n[1] * f[1] : f[0] + f[1]);
  if (t.includes('z jednego wierzchołka')) return jest(zWierzcholka(f[0]));
  if (t.includes('wszystkich przekątnych')) return jest(paryPrzekatnych(f[0]).length);
  assert.match(t, /^Ile (boków|wierzchołków|kątów wewnętrznych) ma /);
  return jest(f[0]);
}

// Krawędzie jako pary wierzchołków sześcianu o współrzędnych 0/1; kierunek to jeden z trzech wymiarów.
const KRAWEDZIE = [...Array(8).keys()].flatMap((w) => [0, 1, 2].filter((k) => !(w & (1 << k))).map((k) => ({ wymiar: k, konce: [w, w | (1 << k)] })));
const sumaKrawedzi = (wymiary) => KRAWEDZIE.reduce((s, k) => s + wymiary[k.wymiar], 0);

function bryly(t) {
  const n = liczby(t);
  const licznik = /^Ile (wierzchołków|krawędzi|ścian) ma (?:sześcian|prostopadłościan)\?/.exec(t);
  if (licznik) return jest({ wierzchołków: 8, krawędzi: KRAWEDZIE.length, ścian: 6 }[licznik[1]]);
  const zW0 = KRAWEDZIE.filter((k) => k.konce.includes(0));
  if (t.startsWith('Ile krawędzi wychodzi')) return jest(zW0.length);
  if (t.startsWith('Ile ścian spotyka')) return jest(3);
  if (t.startsWith('Ile krawędzi ma jedna ściana')) return jest(KRAWEDZIE.filter((k) => k.konce.every((w) => !(w & 1))).length);
  if (t.startsWith('Ile ścian ma wspólną')) return jest(2);
  if (t.startsWith('O ile więcej krawędzi niż ścian')) return jest(KRAWEDZIE.length - 6);
  if (t.startsWith('O ile więcej krawędzi niż wierzchołków')) return jest(KRAWEDZIE.length - 8);
  if (t.startsWith('Model szkieletowy')) return jest(KRAWEDZIE.length + 8);
  if (t.includes('krawędzi ma długość')) return jest(KRAWEDZIE.filter((k) => n[k.wymiar] === n[3]).length);
  if (t.includes('pole powierzchni')) return jest(2 * (n[0] * n[1] + n[1] * n[2] + n[2] * n[0]), 'cm²');
  if (t.startsWith('Z drutu')) return jest(n[0] - sumaKrawedzi([n[1], n[1], n[1]]), 'cm');
  if (t.startsWith('Suma długości wszystkich krawędzi sześcianu')) return jest(q(n[0], KRAWEDZIE.length), 'cm');
  if (t.startsWith('Suma długości')) return jest(q(n[0] - sumaKrawedzi([n[1], n[2], 0]), 4), 'cm');
  if (t.includes('Szerokość jest')) return jest(sumaKrawedzi([n[0], n[0] - n[1], n[0] + n[2]]), 'cm');
  if (t.includes('z jednego wierzchołka')) return jest(zW0.reduce((s, k) => s + n[k.wymiar], 0), 'cm');
  if (/(?:Krawędź|krawędzi) sześcianu|sześcianu o krawędzi/.test(t)) return jest(sumaKrawedzi([n[0], n[0], n[0]]), 'cm');
  return jest(sumaKrawedzi(n), 'cm');
}

// Niezależny weryfikator pytań na rysunkach: litery rysunków i nazwy wierzchołków zapisane osobno od generatora.
function pytaniaNaRysunkach(t) {
  const LITERY_BRYL = {
    G: 'graniastosłup trójkątny', H: 'ostrosłup czworokątny', K: 'walec', L: 'prostopadłościan', M: 'ostrosłup trójkątny', N: 'graniastosłup pięciokątny',
    P: 'stożek', R: 'ostrosłup pięciokątny', T: 'sześcian', U: 'graniastosłup sześciokątny', W: 'kula', Z: 'ostrosłup sześciokątny',
  };
  const rysunek = /rysunek oznaczony literą (\p{Lu})\?/u.exec(t);
  if (rysunek) return napis(LITERY_BRYL[rysunek[1]]);

  const [, rodzaj, nazwa] = /(graniastosłupa|ostrosłupa) ([A-Z]+)/.exec(t);
  const pryzma = rodzaj === 'graniastosłupa';
  const n = pryzma ? nazwa.length / 2 : nazwa.length - 1;
  const dol = [...nazwa.slice(0, n)];
  const gora = [...nazwa.slice(n)];
  const nad = (x) => (pryzma ? gora[dol.indexOf(x)] : 'S');
  const zbior = (napisy) => [...napisy].sort().join('');
  const boczne = dol.map((x) => zbior(x + nad(x)));
  const podstawowe = dol.map((x, i) => zbior(x + dol[(i + 1) % n]));
  const sciany = dol.map((x, i) => {
    const y = dol[(i + 1) % n];
    return pryzma ? x + y + nad(y) + nad(x) : `${x}${y}S`;
  });
  // Odpowiedź jest poprawna, gdy ma właściwy zbiór wierzchołków i należy do właściwego rodzaju elementów.
  const jako = (lista) => (o) => lista.some((e) => zbior(e) === zbior(o));
  let m;
  if ((m = /^Która krawędź boczna .* z wierzchołka (\p{Lu})\?/u.exec(t))) return jako([m[1] + nad(m[1])]);
  if ((m = /^Która krawędź (?:dolnej )?podstawy .* należy do ściany bocznej ([A-Z]+)\?/.exec(t))) {
    return jako(podstawowe.filter((k) => [...k].every((x) => m[1].includes(x))));
  }
  if ((m = /^Która ściana boczna .* zawiera krawędź ([A-Z]+)\?/.exec(t))) return jako(sciany.filter((s) => [...m[1]].every((x) => s.includes(x))));
  if (t.startsWith('Który wielokąt jest górną podstawą')) return jako([gora.join('')]);
  if (t.startsWith('Który wielokąt jest')) return jako([dol.join('')]);
  if ((m = /^Który wierzchołek górnej podstawy .* z wierzchołkiem (\p{Lu})\?/u.exec(t))) return napis(nad(m[1]));
  assert.ok(t.startsWith('W którym punkcie') && !pryzma && boczne.length === n, t);
  return napis('S');
}

// Niezależny weryfikator ostrosłupów: model to n-kątna podstawa i jeden wierzchołek połączony z każdym jej wierzchołkiem.
function ostroslupy(t) {
  const RDZENIE = ['trój', 'czworo', 'pięcio', 'sześcio', 'siedmio', 'ośmio'];
  const model = (n) => ({
    wierzchołków: [...Array(n).keys(), 'szczyt'].length,
    krawędzi: [...Array(n).keys()].flatMap((i) => [`p${i}`, `b${i}`]).length,
    ścian: [...Array(n).keys(), 'podstawa'].length,
  });
  const nazwany = /ostrosłup (\S+?)kątny/.exec(t);
  const n = nazwany && RDZENIE.indexOf(nazwany[1]) + 3;
  let m;
  if ((m = /^Ile (wierzchołków|krawędzi|ścian) ma ostrosłup/.exec(t))) return jest(model(n)[m[1]]);
  if (t.startsWith('Ile ścian bocznych') || t.startsWith('Ile krawędzi bocznych')) return jest(n);
  if (t.startsWith('Ile podstaw')) {
    assert.ok(n > 3, `czworościan ma niejednoznaczną podstawę: ${t}`);
    return jest(1);
  }
  if (t.startsWith('Jaki kształt')) return napis('trójkąty');
  if (t.startsWith('Bryła ma jedną podstawę')) {
    return napis(`ostrosłup ${/którą jest (\S+?)kąt,/.exec(t)[1]}kątny`);
  }
  m = /^Ostrosłup ma (\d+) (wierzchołk|krawęd|ści)\S*\. Jaki wielokąt/.exec(t);
  assert.ok(m, t);
  const czesc = { wierzchołk: 'wierzchołków', krawęd: 'krawędzi', ści: 'ścian' }[m[2]];
  const pasujace = [3, 4, 5, 6, 7, 8].filter((x) => model(x)[czesc] === Number(m[1]));
  assert.equal(pasujace.length, 1, t);
  return napis(`${RDZENIE[pasujace[0] - 3]}kąt`);
}

// Niezależny weryfikator: elementy liczone z modelu (dwie podstawy n-kątne i krawędzie łączące je).
function graniastoslupy(t) {
  if (/rysunek oznaczony|krawędź|wierzchołek górnej|Który wielokąt jest|Która ściana|W którym punkcie/i.test(t) && !/^(Ile|O ile|Graniastosłup ma|Ostrosłup ma|Bryła ma)/.test(t)) return pytaniaNaRysunkach(t);
  if (/ostrosłup|^Bryła ma jedną podstawę/i.test(t)) return ostroslupy(t);
  const RDZENIE = ['trój', 'czworo', 'pięcio', 'sześcio', 'siedmio', 'ośmio'];
  const model = (n) => ({
    wierzchołków: [...Array(n).keys()].flatMap((i) => [`g${i}`, `d${i}`]).length,
    krawędzi: [...Array(n).keys()].flatMap((i) => [`g${i}`, `d${i}`, `b${i}`]).length,
    ścian: [...Array(n).keys(), 'góra', 'dół'].length,
  });
  const nazwany = /graniastosłupa? (\S+?)kątn/.exec(t);
  const n = nazwany && RDZENIE.indexOf(nazwany[1]) + 3;
  let m;
  if ((m = /^Ile (wierzchołków|krawędzi|ścian) ma graniastosłup/.exec(t))) return jest(model(n)[m[1]]);
  if (t.startsWith('Ile ścian bocznych')) return jest(n);
  if (t.startsWith('Ile podstaw')) return jest(2);
  if (t.startsWith('Podstawą')) {
    const k = RDZENIE.indexOf(/jest (\S+?)kąt\./.exec(t)[1]) + 3;
    return napis(`graniastosłup ${RDZENIE[k - 3]}kątny`);
  }
  if (t.startsWith('Jaki kształt')) return napis('prostokąty');
  if (t.startsWith('Która z tych brył')) return (o) => ['prostopadłościan', 'sześcian'].includes(o);
  if ((m = /^Graniastosłup ma (\d+) (?:ściany boczne|ścian bocznych)\. Ile ma (wierzchołków|krawędzi)/.exec(t))) return jest(model(Number(m[1]))[m[2]]);
  if ((m = /^Graniastosłup ma (\d+) (wierzchołków|krawędzi|ścian)\. Jaki wielokąt/.exec(t))) {
    const k = [3, 4, 5, 6, 7, 8].find((x) => model(x)[m[2]] === Number(m[1]));
    return napis(`${RDZENIE[k - 3]}kąt`);
  }
  assert.ok(t.startsWith('O ile więcej krawędzi niż wierzchołków'), t);
  return jest(model(n).krawędzi - model(n).wierzchołków);
}

// --- Weryfikatory działu Dane ---

const DZIEN = { poniedziałek: 0, wtorek: 1, środa: 2, środę: 2, czwartek: 3, piątek: 4 };

function daneTabeli(t) {
  const m = /^.+?: ((?:[\p{L}\d]+\s–\u2060\s\d+(?:; )?)+)\. (.+)$/u.exec(t);
  assert.ok(m, t);
  const pary = m[1].split('; ').map((x) => x.split(/\s–\u2060\s/));
  return { nazwy: pary.map((p) => p[0]), v: pary.map((p) => Number(p[1])), pytanie: m[2] };
}

// Pozycje wymienione w pytaniu (dni albo klasy), jako indeksy w kolejności z treści.
const wskazane = (s) => [...s.matchAll(/poniedziałek|wtorek|środ[ęa]|czwartek|piątek|[47][a-e]/g)]
  .map((m) => DZIEN[m[0]] ?? m[0].charCodeAt(1) - 97);

function tabelaDanych(t) {
  const { nazwy, v, pytanie: p } = daneTabeli(t);
  const s = (ids) => ids.reduce((a, i) => a + v[i], 0);
  const wszystkie = [...v.keys()];
  const max = Math.max(...v);
  const min = Math.min(...v);
  const n = liczby(p.replace(/[47][a-e]/g, ''));
  const ids = wskazane(p);
  const gdzie = (x) => napis(nazwy[v.indexOf(x)]);
  let m;
  if (p.startsWith('O ile największa')) return jest(max - min);
  if (/(najwięcej|najmniej)/.test(p)) return gdzie(p.includes('najwięcej') ? max : min);
  if (p.includes('dokładnie')) return gdzie(n[0]);
  if (p.startsWith('Celem')) return jest(n[0] - s(wszystkie));
  if (p.includes('średnio')) return jest(q(s(ids), ids.length));
  if ((m = /^(?:W ile dni|Ile klas) .*?(więcej|mniej) niż/.exec(p))) return jest(v.filter((x) => (m[1] === 'więcej' ? x > n[0] : x < n[0])).length);
  if (/^(W którym dniu|Która klasa)/.test(p)) return gdzie(v[ids[0]] + n[0]);
  if (p.startsWith('O ile więcej')) {
    const [lewa, prawa] = p.split(' niż ');
    return jest(s(wskazane(lewa)) - s(wskazane(prawa)));
  }
  assert.match(p, /łącznie/);
  return jest(s(/od poniedziałku|wszystkie klasy/.test(p) ? wszystkie : ids));
}

// Własny słownik odmiany testu: dowolna forma → nazwa z cennika.
const FORMY = Object.fromEntries([
  'zeszyt zeszyty zeszytów', 'długopis długopisy długopisów', 'linijka linijkę linijki linijek',
  'gumka gumkę gumki gumek', 'ołówek ołówki ołówków', 'blok bloki bloków', 'bułka bułkę bułki bułek',
  'rogalik rogaliki rogalików', 'pączek pączki pączków', 'sok soki soków', 'jogurt jogurty jogurtów',
  'drożdżówka drożdżówkę drożdżówki drożdżówek',
].flatMap((w) => w.split(' ').map((f) => [f, w.split(' ')[0]])));

function cennikDanych(t) {
  const m = /^Cennik: (.+?zł)\. (.+)$/.exec(t);
  assert.ok(m, t);
  const ceny = Object.fromEntries(m[1].split(', ').map((x) => {
    const [, nazwa, c] = /^(\S+)\s–\u2060\s(\d+)\szł$/.exec(x);
    return [nazwa, Number(c)];
  }));
  assert.equal(new Set(Object.values(ceny)).size, 4, t);
  const p = m[2];
  // Towary z pytania w kolejności występowania, z liczbą sztuk (domyślnie 1).
  const zakup = [...p.matchAll(/(?:(\d+)\s)?(\p{L}+)/gu)]
    .filter((x) => Object.hasOwn(FORMY, x[2]))
    .map((x) => {
      assert.ok(FORMY[x[2]] in ceny, t);
      return { n: Number(x[1] ?? 1), c: ceny[FORMY[x[2]]] };
    });
  const koszt = (z) => z.reduce((a, x) => a + x.n * x.c, 0);
  const n = liczby(p);
  if (p.startsWith('Który produkt')) {
    const posortowane = Object.entries(ceny).sort((a, b) => a[1] - b[1]);
    return napis(posortowane.at(p.includes('najdroższy') ? -1 : 0)[0]);
  }
  if (p.startsWith('O ile złotych')) return jest(koszt(zakup.slice(0, 1)) - koszt(zakup.slice(1)), 'zł');
  if (p.includes('średnio')) return jest(q(koszt(zakup), zakup.reduce((a, x) => a + x.n, 0)), 'zł');
  if (p.includes('banknotem')) {
    const kwota = Number(/banknotem (\d+)/.exec(p)[1]);
    assert.ok(kwota > koszt(zakup), t);
    return jest(kwota - koszt(zakup), 'zł');
  }
  if (p.includes('Ile najwięcej')) return jest(Math.floor(n[0] / zakup[0].c));
  if (p.includes('za pozostałe')) return jest(Math.floor((n[0] - zakup[0].c) / zakup[1].c));
  if (p.includes('brakuje')) return jest(koszt(zakup) - n[0], 'zł');
  if (p.startsWith('Zestaw')) return jest(n[1] * (koszt(zakup.slice(0, 2)) - n[0]), 'zł');
  assert.match(p, /[Ii]le zapłacisz/);
  return jest(koszt(zakup), 'zł');
}

// Generatory klasy V mają własne weryfikatory w klasa5.test.js.
const KLASA_IV = GENERATORY.filter((x) => x.id.startsWith('kl4.'));

test('każdy generator ma niezależny weryfikator', () => {
  assert.deepEqual(KLASA_IV.map((g) => g.id).sort(), Object.keys(SPRAWDZ).map((k) => `kl4.${k}`).sort());
});

for (const g of KLASA_IV) {
  test(`${g.id}: ${SEEDY} seedów × poziomy 1–3`, () => {
    const sprawdz = SPRAWDZ[g.id.slice(4)];
    const odpowiedziKlucza = new Map();
    const kluczeTresci = new Map();
    for (const poziom of [1, 2, 3]) {
      for (let seed = 0; seed < SEEDY; seed++) {
        const opis = `seed ${seed}, poziom ${poziom}`;
        const surowe = g.generuj(utworzLosowanie(seed), poziom);
        assert.equal(surowe.dystraktory.length, 3, opis);
        // Pierwsza próba musi się udać: bez polegania na ponowieniach silnika.
        const wynik = utworzPytanie(g, { los: utworzLosowanie(seed), poziom, limitProb: 1 });
        assert.ok(wynik.ok, `${opis}: ${wynik.powod}`);
        const { tresc, odpowiedzi, indeksPoprawnej, omowienie, klucz } = wynik.pytanie;
        const kontekst = `${opis}: ${tresc} ${JSON.stringify(odpowiedzi)}`;

        assert.equal(new Set(odpowiedzi).size, 4, kontekst);
        const dobre = odpowiedzi.map((o, i) => (sprawdz(tresc)(o) ? i : -1)).filter((i) => i >= 0);
        assert.deepEqual(dobre, [indeksPoprawnej], kontekst);
        assert.ok(omowienie.includes(odpowiedzi[indeksPoprawnej]), `${kontekst} | ${omowienie}`);
        assert.doesNotMatch(tresc + odpowiedzi.join() + omowienie, /undefined|NaN|null|Infinity|−\d|-\d/, kontekst);

        // Klucz kanoniczny: ten sam klucz to ta sama odpowiedź, ta sama treść to ten sam klucz.
        const dobra = odpowiedzi[indeksPoprawnej];
        // Wyjątek: w tych zadaniach o prostych odpowiedzią jest litera, a klucz celowo ją pomija.
        // W Danych przy odpowiedzi-nazwie klucz też pomija przypisanie nazw do liczb.
        if (!/^kl4\.(proste:(ktora|zdania)|tabela:(ekstremum|dokladnie|wiecejO)|cennik:skrajny):/.test(klucz)) assert.equal(odpowiedziKlucza.get(klucz) ?? dobra, dobra, `${klucz}: ${kontekst}`);
        assert.equal(kluczeTresci.get(tresc) ?? klucz, klucz, kontekst);
        odpowiedziKlucza.set(klucz, dobra);
        kluczeTresci.set(tresc, klucz);
      }
    }
  });
}

test('program.json: struktura, wymagania i mapowanie 1:1 na rejestr', () => {
  assert.equal(program.wersjaPodstawy, 'pp2026');
  assert.deepEqual(program.klasy.map((k) => [k.klasa, k.podzial]), [[4, 'dydaktyczny'], [5, 'dydaktyczny'], [6, 'dydaktyczny'], [7, 'dydaktyczny'], [8, 'dydaktyczny']]);
  const zagadnienia = program.klasy[0].dzialy.flatMap((d) => d.zagadnienia.map((z) => ({ ...z, dzial: d.id })));
  assert.equal(new Set(zagadnienia.map((z) => z.id)).size, zagadnienia.length);
  const uzyte = new Set();
  for (const z of zagadnienia) {
    assert.ok(z.generatory.length > 0 && z.wymagania.length > 0, z.id);
    for (const w of z.wymagania) {
      assert.ok(program.wymagania[w], w);
      uzyte.add(w);
    }
    for (const id of z.generatory) {
      const g = GENERATORY.find((x) => x.id === id);
      assert.ok(g, `brak generatora ${id}`);
      assert.deepEqual([g.dzial, g.zagadnienie], [z.dzial, z.id]);
    }
  }
  // 4.21 to zatwierdzone wymaganie pp2026, na razie bez aktywnego generatora.
  assert.deepEqual(Object.keys(program.wymagania).sort(), [...uzyte, 'M.IV-VI.4.21'].sort());
  assert.deepEqual(zagadnienia.flatMap((z) => z.generatory).sort(), KLASA_IV.map((g) => g.id).sort());
});

test('program.json: klasa V ma własną podstawę i zgodne przypisania do rejestru', () => {
  const v = program.klasy[1];
  assert.equal(v.wersjaPodstawy, 'pp2017');
  assert.deepEqual(v.dzialy.map((d) => d.nazwa), ['Liczby naturalne', 'Podzielność liczb', 'Ułamki zwykłe', 'Ułamki dziesiętne',
    'Figury płaskie', 'Pola figur', 'Liczby całkowite', 'Bryły i objętość', 'Dane i zadania praktyczne']);
  const zagadnienia = v.dzialy.flatMap((d) => d.zagadnienia);
  assert.equal(new Set(zagadnienia.map((z) => z.id)).size, zagadnienia.length);
  const { wymagania } = program.podstawy.pp2017;
  // Rejestr pp2017 i pokrycie są wspólne dla klas V i VI.
  const obuKlas = program.klasy.slice(1, 3).flatMap((k) => k.dzialy.flatMap((d) => d.zagadnienia));
  assert.deepEqual(Object.keys(wymagania).sort(), [...new Set(obuKlas.flatMap((z) => [...z.wymagania, ...(z.wymaganiaPlanowane ?? [])]))].sort());
  for (const [id, w] of Object.entries(wymagania)) {
    assert.ok(w.opis && (w.pokrycie === 'częściowe' ? w.pomija : ['pełne', 'brak'].includes(w.pokrycie) && !w.pomija), id);
    const pokryte = obuKlas.some((z) => z.generatory.length && z.wymagania.includes(id));
    assert.equal(w.pokrycie !== 'brak', pokryte, id);
  }
  for (const z of zagadnienia) {
    assert.ok(z.wymagania.length > 0, z.id);
    assert.equal(z.status === 'planowane', z.generatory.length === 0, z.id);
  }
  const { generatory } = generatoryZProgramu(program, { klasa: 5 });
  assert.equal(generatory.length, zagadnienia.filter((z) => z.generatory.length).length);
  assert.ok(generatory.every((x) => x.dostepny !== false));
});

test('klasa V: każde podłączone zagadnienie daje pytanie na każdym swoim poziomie', () => {
  for (const gen of generatoryZProgramu(program, { klasa: 5 }).generatory) {
    for (const poziom of gen.poziomy ?? [1, 2, 3]) {
      for (let seed = 0; seed < 50; seed++) {
        const w = utworzPytanie(gen, { los: utworzLosowanie(seed), poziom });
        assert.ok(w.ok, `${gen.id} p${poziom}: ${w.powod}`);
      }
    }
  }
});

test('średnie: tylko w klasie VII, poza klasami IV–VI', () => {
  const ids = ['kl7.statystyka.srednia-tabela', 'kl7.statystyka.srednia-cennik'];
  assert.deepEqual(SREDNIE_KLASY_VII.map((x) => x.id), ids);
  assert.doesNotMatch(JSON.stringify(program.klasy.filter((k) => k.klasa < 7)), /srednia/);
  for (const klasa of [4, 5, 6]) {
    assert.ok(generatoryZProgramu(program, { klasa }).generatory.every((x) => !x.id.includes('srednia') && x.dostepny !== false));
  }
  assert.deepEqual(GENERATORY.filter((x) => x.id.includes('srednia')).map((x) => x.id), ids);
});

test('klasa V: liczba zagadnień podłączonych i planowanych', () => {
  const zagadnienia = program.klasy[1].dzialy.flatMap((d) => d.zagadnienia);
  assert.deepEqual([zagadnienia.length, zagadnienia.filter((z) => z.status === 'planowane').length], [64, 1]);
});

test('druga podstawa dla tej samej klasy korzysta z tych samych generatorów', () => {
  const nowy = structuredClone(program);
  nowy.klasy.push({ ...structuredClone(program.klasy[1]), wersjaPodstawy: 'pp2026' });
  const ids = (wersja) => generatoryZProgramu(nowy, { klasa: 5, wersja }).generatory.map((x) => x.id);
  assert.deepEqual(ids('pp2026'), ids('pp2017'));
  assert.equal(generatoryZProgramu(program, { klasa: 4, wersja: 'pp2017' }).generatory.length, 0);
});

test('wybór wielu działów: komplet, równy podział, bez powtórek', () => {
  const ids = program.klasy[0].dzialy.map((d) => d.id);
  for (let seed = 0; seed < 300; seed++) {
    const los = utworzLosowanie(seed);
    const dzialy = los.tasuj(ids).slice(0, 1 + (seed % ids.length));
    const poziom = 1 + (seed % 3);
    const wybor = generatoryZProgramu(program, { klasa: 4, dzialy });
    const wynik = dobierzPytania({ ...wybor, liczba: 20, poziom, los });
    assert.ok(wynik.kompletny, `${dzialy} p${poziom}: ${JSON.stringify(wynik.braki)}`);
    assert.ok(wynik.pytania.every((p) => dzialy.includes(p.dzial)));
    assert.equal(new Set(wynik.pytania.map((p) => p.klucz)).size, 20);
    assert.equal(new Set(wynik.pytania.map((p) => p.tresc)).size, 20);
    const n = Object.values(wynik.uzyskane);
    assert.ok(Math.max(...n) - Math.min(...n) <= 1);
  }
});

test('obsługa braków: nieznany dział, nieznana klasa, brak generatora', () => {
  const nieznany = generatoryZProgramu(program, { klasa: 4, dzialy: ['liczby', 'brak'] });
  const a = dobierzPytania({ ...nieznany, liczba: 10, poziom: 1, los: utworzLosowanie(1) });
  assert.ok(a.kompletny);
  assert.deepEqual(a.braki.dzialy, [{ dzial: 'brak', zaplanowane: 5, uzyskane: 0 }]);

  const b = dobierzPytania({ ...generatoryZProgramu(program, { klasa: 9 }), liczba: 5, poziom: 1, los: utworzLosowanie(1) });
  assert.deepEqual([b.pytania.length, b.braki.brakujace], [0, 5]);

  const zepsuty = structuredClone(program);
  zepsuty.klasy[0].dzialy[0].zagadnienia[0].generatory = ['kl4.liczby.nie-ma'];
  const c = dobierzPytania({ ...generatoryZProgramu(zepsuty, { klasa: 4 }), liczba: 10, poziom: 2, los: utworzLosowanie(1) });
  assert.ok(c.kompletny);
  assert.deepEqual(c.braki.generatory, [{ generator: 'kl4.liczby.nie-ma', dzial: 'liczby', powod: 'niedostępny' }]);
});

// --- Regresje po audycie dydaktycznym Q4 ---

const g = (nazwa) => GENERATORY.find((x) => x.id.endsWith(`.${nazwa}`));
function* zadania(nazwa, poziom, ile = 3000) {
  for (let seed = 0; seed < ile; seed++) yield utworzPytanie(g(nazwa), { los: utworzLosowanie(seed), poziom, limitProb: 1 }).pytanie;
}
const dobra = (p) => p.odpowiedzi[p.indeksPoprawnej];
const bledne = (p) => p.odpowiedzi.filter((_, i) => i !== p.indeksPoprawnej);
const KONTROLA = () => GENERATORY.flatMap((x) => (x.poziomy ?? [1, 2, 3]).map((p) => [x.id.split('.')[2], p]));

test('K1: boki wielokąta zawsze spełniają nierówność wielokąta', () => {
  for (const p of zadania('obwod', 2)) {
    const boki = /\(w cm\): (.+)\. Jaki/.exec(p.tresc)[1].split(', ').map(Number);
    assert.ok(boki.length >= 3 && 2 * Math.max(...boki) < boki.reduce((a, b) => a + b), p.tresc);
  }
});

test('K2: poprawne formy dni tygodnia', () => {
  const formy = new Set();
  for (const p of zadania('tabela', 2)) {
    assert.doesNotMatch(p.tresc, /w dniu|w wtorek|w środa/);
    for (const m of p.tresc.matchAll(/(?:wypożyczono|niż) (we? \S+?)(?=[ ?])/g)) formy.add(m[1]);
  }
  assert.deepEqual([...formy].sort(), ['w czwartek', 'w piątek', 'w poniedziałek', 'w środę', 'we wtorek']);
});

test('K3: początkowa zawartość skarbonki jest podana', () => {
  for (const p of zadania('oszczedzanie', 1)) assert.match(p.tresc, /^Skarbonka jest pusta\./);
  for (const p of zadania('oszczedzanie', 2)) assert.match(p.tresc, /^W skarbonce jest \d+ zł\./);
});

test('kąty: odpowiedzi rozłożone równomiernie, poziomy się różnią', () => {
  for (const [poziom, ile] of [[1, 4], [2, 6], [3, 5]]) {
    const licznik = {};
    let razem = 0;
    for (const p of zadania('katy', poziom, 20000)) {
      if (!/^(Kąt ma miarę|Miara kąta)/.test(p.tresc)) continue;
      licznik[dobra(p)] = (licznik[dobra(p)] ?? 0) + 1;
      razem++;
    }
    assert.equal(Object.keys(licznik).length, ile, JSON.stringify(licznik));
    for (const n of Object.values(licznik)) assert.ok(Math.abs(n / razem - 1 / ile) < 0.03, JSON.stringify(licznik));
  }
  for (const p of zadania('katy', 3, 500)) assert.doesNotMatch(p.tresc, /^Kąt ma miarę/);
});

test('ułamki: polecenie mówi o skracaniu, a omówienia nie kłamią', () => {
  for (const nazwa of ['czesc-calosci', 'iloraz', 'dodawanie-ulamkow']) {
    for (const poziom of [1, 2, 3]) {
      for (const p of zadania(nazwa, poziom, 600)) assert.match(p.tresc, /Nie skracaj ułamka\./);
    }
  }
  for (const [nazwa, poziom] of KONTROLA()) {
    for (const p of zadania(nazwa, poziom, 100)) assert.doesNotMatch(p.omowienie, /po skróceniu/, nazwa);
  }
  for (const poziom of [1, 2, 3]) {
    for (const p of zadania('zapis-dziesietny', poziom, 1000)) {
      assert.ok(!p.odpowiedzi.some((o) => o.endsWith('/1')), p.tresc);
    }
  }
});

test('typowe błędy są zawsze wśród odpowiedzi', () => {
  for (const poziom of [1, 2]) {
    for (const p of zadania('potegi', poziom)) {
      const [, a, z] = /(\d+)([²³])/.exec(p.tresc);
      const blad = Number(a) * (z === '²' ? 2 : 3);
      if (blad !== N(dobra(p))) assert.ok(bledne(p).includes(String(blad)), p.tresc);
    }
  }
  for (const p of zadania('dodawanie-ulamkow', 2)) {
    const m = /(\d+)\/(\d+) \+ (\d+)\/\d+/.exec(p.tresc);
    if (!m) continue;
    const blad = `${Number(m[1]) + Number(m[3])}/${2 * Number(m[2])}`;
    if (!rowne(liczba(blad), plus(q(m[1], m[2]), q(m[3], m[2])))) assert.ok(bledne(p).includes(blad), `${p.tresc} ${JSON.stringify(p.odpowiedzi)} ${blad}`);
  }
});

test('dystraktory: zaokrąglone, dodatnie i nieabsurdalne', () => {
  for (const [poziom, rzad] of [[1, 10], [2, 100], [3, 1000]]) {
    for (const p of zadania('zaokraglanie', poziom)) {
      for (const o of p.odpowiedzi) assert.equal(N(o) % rzad, 0, p.tresc);
    }
  }
  for (const poziom of [1, 2, 3]) {
    for (const p of zadania('porownywanie-roznicowe', poziom)) {
      const a = Number(/A (?:jest|są) (\d+)/.exec(p.tresc)[1]);
      const limit = 3 * Math.max(a, Number(dobra(p)));
      for (const o of p.odpowiedzi) assert.ok(Number(o) > 0 && Number(o) <= limit, p.tresc);
    }
    for (const p of zadania('liczby-mieszane', poziom)) {
      if (p.tresc.startsWith('Zapisz')) for (const o of p.odpowiedzi) assert.match(o, /^\d+ \d+\/\d+$/, p.tresc);
    }
  }
});

test('język: bez "0 min", form urzędowych i błędnej odmiany', () => {
  for (const [nazwa, poziom] of KONTROLA()) {
    for (const p of zadania(nazwa, poziom, 300)) {
      const tekst = `${p.tresc} ${p.odpowiedzi.join(' | ')} ${p.omowienie}`;
      assert.doesNotMatch(tekst, /(^|[^\d])0 min|sztuk:|po tylu|za tyle|w dniu \S+ek niż/, `${nazwa} p${poziom}: ${tekst}`);
      assert.doesNotMatch(tekst, /(?<![\d,/])[234] (biletów|zeszytów\b(?! kosztuje)|kulek|tygodni\b|lat\b|długopisów i)/, `${nazwa} p${poziom}: ${tekst}`);
    }
  }
});

// Ułamki zwykłe i dzielenie z resztą są sprawdzane osobno. W klasie VI pomijane są też
// zdania z niewiadomą (literą przy znaku działania); sprawdzają je testy klasy VI.
// W klasach IV i V litera "a" jest tylko spójnikiem albo oznaczeniem, więc nie wyłącza kontroli.
const NIEWIADOMA = /(?<!\p{L})[abxyn](?!\p{L})[\s)²]*[·:+−=²]|[·:+−=][\s(]*(?<!\p{L})[abxyn](?!\p{L})/u;
// Potęgi, pierwiastki, liczby ujemne i wyrażenia z literami z klasy VII sprawdzają
// własnymi parserami klasa7-q10b.test.js i klasa7-q10c.test.js, a klasy VIII – klasa8-q11b.test.js.
const pominZdanie = (id, zdanie) => /^(kl7\.(?!statystyka)|kl8\.)/.test(id) || /\d\/\d|reszta|°|≈/.test(zdanie) || (id.startsWith('kl6.') && NIEWIADOMA.test(zdanie));

test('omówienia: filtr nie pomija spójnika „a” w klasach IV i V', () => {
  const zdanie = 'a 20% to dwa razy tyle: 2 · 10 = 25';
  for (const id of ['kl4.x', 'kl5.x', 'kl6.x']) assert.equal(pominZdanie(id, zdanie), false, id);
  assert.equal(pominZdanie('kl5.x', 'Boki to 3 i 4, a potem 2 + 2 = 5'), false);
  assert.equal(pominZdanie('kl6.x', 'więc 2 · x = 10'), true);
  assert.equal(pominZdanie('kl6.x', 'Dla n = 5 mamy tyle'), true);
});

test('omówienia: każda zapisana równość liczbowa jest prawdziwa', () => {
  let sprawdzone = 0;
  const licz = (w) => Function(`return ${w.replace(/(\d) (?=\d{3})/g, '$1').replace(/,/g, '.').replace(/·/g, '*').replace(/:/g, '/').replace(/−/g, '-').replace(/²/g, '**2').replace(/³/g, '**3')}`)();
  for (const [nazwa, poziom] of KONTROLA()) {
    for (const p of zadania(nazwa, poziom, 300)) {
      for (const zdanie of p.omowienie.split(/\. |; |, |(?<=[^\d ]): /)) {
        if (pominZdanie(g(nazwa).id, zdanie)) continue;
        for (const [rownosc] of zdanie.matchAll(/[\d(][\d ,()+−·:²³]*(?:= [\d(][\d ,()+−·:²³]*)+/g)) {
          const strony = rownosc.split("=").map((x) => { const e = x.trim().replace(/[ ,:(+−·]+$/, ""); try { return licz(e); } catch { throw new Error(`${nazwa} p${poziom}: "${rownosc}" | ${p.omowienie}`); } });
          for (const x of strony) assert.ok(Math.abs(x - strony[0]) < 1e-9, `${nazwa} p${poziom}: ${rownosc} | ${p.omowienie}`);
          sprawdzone++;
        }
      }
    }
  }
  assert.ok(sprawdzone > 20000, `${sprawdzone}`);
});

test('program.json: pokrycie pełne i częściowe', () => {
  // "brak" wolno tylko wymaganiu, do którego nie odwołuje się żadne zagadnienie pp2026.
  const powiazane = new Set(program.klasy
    .filter((k) => (k.wersjaPodstawy ?? program.wersjaPodstawy) === program.wersjaPodstawy)
    .flatMap((k) => k.dzialy.flatMap((d) => d.zagadnienia.flatMap((z) => z.wymagania))));
  for (const [id, w] of Object.entries(program.wymagania)) {
    assert.ok(w.opis, id);
    if (w.pokrycie === 'brak') assert.ok(!powiazane.has(id) && !w.pomija, id);
    else assert.ok(w.pokrycie === 'pełne' ? !w.pomija : w.pokrycie === 'częściowe' && w.pomija, id);
  }
  assert.equal(program.wymagania['M.IV-VI.4.3'].pokrycie, 'częściowe');
});

test('dystraktory: pasują do postaci wymaganej w poleceniu', () => {
  const nwd = (a, b) => (b === 0 ? a : nwd(b, a % b));
  for (const poziom of [1, 2, 3]) {
    for (const p of zadania('czesc-calosci', poziom)) {
      for (const o of p.odpowiedzi) assert.ok(liczba(o)[0] < liczba(o)[1], `${p.tresc} ${p.odpowiedzi}`);
    }
    for (const p of zadania('szacowanie', poziom, 1000)) {
      const rzad = 10 ** poziom;
      for (const n of /działania (.+?)\. Najpierw/.exec(p.tresc)[1].split(/ [+−] /)) assert.notEqual(N(n) % rzad, 0, p.tresc);
    }
  }
  for (const p of zadania('skracanie-rozszerzanie', 3)) {
    for (const o of p.odpowiedzi) assert.equal(nwd(...o.split('/').map(Number)), 1, `${p.tresc} ${p.odpowiedzi}`);
  }
});

// --- Dostępność poziomów według klasy ---

const PRZENIESIONE = ['dwumianowane', 'porownywanie-dziesietnych', 'prostopadloscian', 'zapis-dziesietny'];
const nazwaId = (id) => id.split('.')[2];
const dostepne = (klasa, poziom) =>
  generatoryZProgramu(program, { klasa }).generatory.filter((x) => (x.poziomy ?? [1, 2, 3]).includes(poziom));

test('poziomy według klasy: przeniesione zagadnienia mają 1–2 w IV i 3 w V', () => {
  for (const poziom of [1, 2, 3]) {
    const iv = dostepne(4, poziom).map((x) => nazwaId(x.id));
    assert.equal(iv.length, poziom === 3 ? 32 : 37);
    assert.deepEqual(iv.filter((n) => PRZENIESIONE.includes(n)).sort(), poziom === 3 ? [] : PRZENIESIONE);
    const v = dostepne(5, poziom).map((x) => nazwaId(x.id));
    assert.deepEqual(v.filter((n) => PRZENIESIONE.includes(n)).sort(), poziom === 3 ? PRZENIESIONE : []);
  }
});

test('poziomy według klasy: silnik nie wydaje niedostępnych i zgłasza braki', () => {
  for (const klasa of [4, 5]) {
    for (const poziom of [1, 2, 3]) {
      for (let seed = 0; seed < 100; seed++) {
        const wynik = dobierzPytania({ ...generatoryZProgramu(program, { klasa }), liczba: 40, poziom, los: utworzLosowanie(seed) });
        const wolno = new Set(dostepne(klasa, poziom).map((x) => x.id));
        assert.ok(wynik.pytania.every((p) => wolno.has(p.generator)), `kl${klasa} p${poziom}`);
        assert.equal(wynik.kompletny, wolno.size > 0, `kl${klasa} p${poziom}`);
        const zgloszone = wynik.braki.generatory.filter((b) => b.powod === `brak poziomu ${poziom}`);
        assert.equal(zgloszone.length, generatoryZProgramu(program, { klasa }).generatory.length - wolno.size);
      }
    }
  }
});

test('klasa IV: bez tysięcznych i pola powierzchni prostopadłościanu', () => {
  for (const poziom of [1, 2, 3]) {
    for (const x of dostepne(4, poziom)) {
      for (let seed = 0; seed < 2000; seed++) {
        const s = x.generuj(utworzLosowanie(seed), poziom);
        const tekst = [s.tresc, s.poprawna, ...s.dystraktory, s.omowienie].map((t) => String(t?.tekst ?? t)).join(' | ');
        assert.doesNotMatch(tekst, /\d,\d{3}(?!\d)|\d\/1000(?!\d)|tysięczn|pole powierzchni/i, `${x.id} p${poziom} seed ${seed}: ${tekst}`);
      }
    }
  }
});

// --- Regresje różnorodności działu Figury (Q7b) ---

test('proste: każda z czterech odpowiedzi bywa poprawna na każdym poziomie', () => {
  for (const poziom of [1, 2, 3]) {
    const licznik = {};
    for (const p of zadania('proste', poziom)) {
      if (/są względem siebie proste \w i \w\?$/.test(p.tresc)) licznik[dobra(p)] = (licznik[dobra(p)] ?? 0) + 1;
    }
    assert.deepEqual(Object.keys(licznik).sort(), Object.keys(POLOZENIA).sort(), `p${poziom}`);
    const razem = Object.values(licznik).reduce((a, b) => a + b);
    for (const n of Object.values(licznik)) assert.ok(n / razem > 0.2, `p${poziom} ${JSON.stringify(licznik)}`);
  }
});

test('proste: klucz nie zależy od liter ani kolejności zdań', () => {
  const permutacje = (t) => (t.length < 2 ? [t] : t.flatMap((x, i) => permutacje(t.toSpliced(i, 1)).map((r) => [x, ...r])));
  // Własna postać kanoniczna: najmniejszy zapis po wszystkich przemianowaniach prostych.
  const kanon = (tresc) => {
    const { proste: nazwy, zdania } = zdaniaProstych(tresc);
    const [, a, b] = /proste (\w) i (\w)\?$/.exec(tresc);
    return permutacje(nazwy.map((_, i) => i)).map((p) => {
      const nr = (x) => p[nazwy.indexOf(x)];
      const para = (x, y) => [nr(x), nr(y)].sort().join('');
      return `${nazwy.length}:${para(a, b)}:${zdania.map(([x, r, y]) => r + para(x, y)).sort().join()}`;
    }).sort()[0];
  };
  for (const poziom of [1, 2, 3]) {
    const zKluczem = new Map();
    const zPostacia = new Map();
    for (const p of zadania('proste', poziom, 1500)) {
      if (!p.klucz.startsWith('kl4.proste:relacja:')) continue;
      const k = kanon(p.tresc);
      assert.equal(zKluczem.get(p.klucz) ?? k, k, p.tresc);
      assert.equal(zPostacia.get(k) ?? p.klucz, p.klucz, p.tresc);
      zKluczem.set(p.klucz, k);
      zPostacia.set(k, p.klucz);
    }
    assert.ok(zKluczem.size > 3, `p${poziom}`);
  }
});

test('klucze: bliźniacze pytania o wielokąty i bryły mają wspólny klucz', () => {
  const klucze = new Map();
  const zapisz = (wzor, tresc, klucz) => {
    if (!klucze.has(wzor)) klucze.set(wzor, { klucze: new Set(), tresci: new Set() });
    klucze.get(wzor).klucze.add(klucz);
    klucze.get(wzor).tresci.add(tresc);
  };
  for (const poziom of [1, 2]) {
    for (const p of zadania('wielokaty', poziom, 4000)) {
      const e = /^Ile (?:boków|wierzchołków|kątów wewnętrznych) ma (\S+)\?/.exec(p.tresc);
      if (e) zapisz(`elementy ${e[1]}`, p.tresc, p.klucz);
      const r = /^Ile (?:boków|wierzchołków) mają łącznie (\S+ i \S+)\?/.exec(p.tresc);
      if (r) zapisz(`razem ${r[1]}`, p.tresc, p.klucz);
    }
    for (const p of zadania('prostopadloscian', poziom, 4000)) {
      const fakt = /^(.*?)(?:sześcian|prostopadłościan)(\?.*)$/.exec(p.tresc);
      if (fakt && p.klucz.includes(':fakt:')) zapisz(`fakt ${fakt[1]}`, p.tresc, p.klucz);
      if (/(?:suma długości wszystkich|szkielet)/.test(p.tresc) && /^(Krawędź|Prostopadłościan ma wymiary|Ile centymetrów)/.test(p.tresc)) {
        const n = liczby(p.tresc);
        zapisz(`suma ${(n.length === 1 ? [n[0], n[0], n[0]] : n).sort((a, b) => a - b)}`, p.tresc, p.klucz);
      }
    }
  }
  for (const [wzor, w] of klucze) assert.equal(w.klucze.size, 1, `${wzor}: ${[...w.klucze]}`);
  const warianty = (poczatek) => Math.max(...[...klucze].filter(([w]) => w.startsWith(poczatek)).map(([, w]) => w.tresci.size));
  assert.ok(warianty('elementy') === 3 && warianty('razem') === 2 && warianty('fakt') === 2);
});

test('figury: nowe formy zadań występują w quizach klasy IV bez pola powierzchni', () => {
  for (const [nazwa, poziom, ile] of [['katy', 1, 3], ['katy', 2, 5], ['katy', 3, 4], ['proste', 1, 4], ['proste', 2, 3], ['proste', 3, 3], ['wielokaty', 1, 4], ['wielokaty', 2, 5], ['wielokaty', 3, 6], ['prostopadloscian', 1, 5], ['prostopadloscian', 2, 5]]) {
    const formy = new Set([...zadania(nazwa, poziom, 2000)].map((p) => p.klucz.split(':')[1].replace(/^\d+$/, 'miara')));
    assert.ok(formy.size >= ile, `${nazwa} p${poziom}: ${[...formy]}`);
    assert.ok(!formy.has('pole'), nazwa);
  }
});

// --- Regresje działu Dane ---

const typ = (p) => p.klucz.split(':')[1];

test('Dane: liczba typów zadań na poziomach', () => {
  for (const [nazwa, ile] of [['tabela', [6, 6, 5]], ['cennik', [5, 5, 5]]]) {
    for (const poziom of [1, 2, 3]) {
      assert.equal(new Set([...zadania(nazwa, poziom, 600)].map(typ)).size, ile[poziom - 1], `${nazwa} p${poziom}`);
    }
  }
});

test('Dane: typy zadań rozkładają się równo w quizie', () => {
  for (const liczba of [20, 25, 30]) {
    for (const poziom of [1, 2, 3]) {
      for (let seed = 0; seed < 200; seed++) {
        const wynik = dobierzPytania({ ...generatoryZProgramu(program, { klasa: 4, dzialy: ['dane'] }), liczba, poziom, los: utworzLosowanie(seed) });
        assert.ok(wynik.kompletny);
        for (const nazwa of ['tabela', 'cennik']) {
          const licznik = {};
          wynik.pytania.filter((p) => p.generator.endsWith(nazwa)).forEach((p) => { licznik[typ(p)] = (licznik[typ(p)] ?? 0) + 1; });
          const n = Object.values(licznik);
          assert.ok(n.length >= 5 && Math.max(...n) - Math.min(...n) <= 1, `${nazwa} ${seed}: ${JSON.stringify(licznik)}`);
        }
      }
    }
  }
});

test('Dane: ten sam seed daje ten sam quiz', () => {
  const quiz = () => dobierzPytania({ ...generatoryZProgramu(program, { klasa: 4, dzialy: ['dane'] }), liczba: 30, poziom: 2, los: utworzLosowanie(7) }).pytania;
  assert.deepEqual(quiz(), quiz());
});

test('Dane: klucz nie zależy od kolejności danych ani nazw', () => {
  // Niezależny podpis pytania wybierającego pozycję: liczby bez względu na kolejność i nazwy.
  const posortowane = (s) => liczby(s.replace(/[47][a-e]/g, '')).sort((a, b) => a - b).join();
  const przypadki = [
    ['cennik', 1, (p) => typ(p) === 'skrajny' && `${posortowane(p.tresc)}|${p.tresc.includes('najdroższy')}`],
    ['tabela', 1, (p) => typ(p) === 'ekstremum' && `${posortowane(p.tresc)}|${p.tresc.includes('najwięcej')}`],
  ];
  for (const [nazwa, poziom, podpis] of przypadki) {
    const widziane = new Map();
    let przestawione = 0;
    for (const p of zadania(nazwa, poziom, 60000)) {
      const id = podpis(p);
      if (!id) continue;
      const poprzednie = widziane.get(id);
      if (poprzednie && poprzednie.tresc !== p.tresc) {
        assert.equal(p.klucz, poprzednie.klucz, `${p.tresc} / ${poprzednie.tresc}`);
        przestawione++;
      }
      widziane.set(id, p);
    }
    assert.ok(przestawione > 0, `${nazwa}: brak przestawionych danych w próbie`);
  }
});

test('Dane: średnia nie występuje w klasie IV', () => {
  for (const nazwa of ['tabela', 'cennik']) {
    for (const poziom of [1, 2, 3]) {
      for (const p of zadania(nazwa, poziom, 2000)) assert.doesNotMatch(`${p.klucz} ${p.tresc} ${p.omowienie}`, /[śs]redni/i);
    }
  }
  assert.ok(generatoryZProgramu(program, { klasa: 4 }).generatory.every((x) => x.id.startsWith('kl4.')));
});

test('klasa VII: średnie z tabeli i cennika, poziomy, matematyka i klucze', () => {
  assert.deepEqual(SREDNIE_KLASY_VII.map((x) => [x.id, x.poziomy]), [['kl7.statystyka.srednia-tabela', [3]], ['kl7.statystyka.srednia-cennik', [2, 3]]]);
  for (const gen of SREDNIE_KLASY_VII) {
    const sprawdz = gen.id.endsWith('tabela') ? tabelaDanych : cennikDanych;
    for (const poziom of gen.poziomy) {
      const odpowiedzi = new Map();
      for (let seed = 0; seed < SEEDY; seed++) {
        const wynik = utworzPytanie(gen, { los: utworzLosowanie(seed), poziom, limitProb: 1 });
        assert.ok(wynik.ok, `${gen.id} p${poziom} seed ${seed}: ${wynik.powod}`);
        const { tresc, klucz, omowienie, indeksPoprawnej } = wynik.pytanie;
        assert.match(tresc, /średnio/);
        assert.equal(new Set(wynik.pytanie.odpowiedzi).size, 4);
        assert.deepEqual(wynik.pytanie.odpowiedzi.flatMap((o, i) => (sprawdz(tresc)(o) ? [i] : [])), [indeksPoprawnej], tresc);
        assert.ok(omowienie.includes(dobra(wynik.pytanie)), omowienie);
        assert.equal(odpowiedzi.get(klucz) ?? dobra(wynik.pytanie), dobra(wynik.pytanie), klucz);
        odpowiedzi.set(klucz, dobra(wynik.pytanie));
      }
    }
  }
});

test('Dane: stan generatora należy do jednego quizu', () => {
  const quiz = (seed, poziom) => przygotujQuiz(program, { dzialy: ['dane'], liczba: 30, poziom }, utworzLosowanie(seed)).pytania;
  for (const poziom of [1, 2, 3]) {
    const pierwszy = quiz(11, poziom);
    for (let seed = 0; seed < 50; seed++) quiz(seed, 1 + (seed % 3));
    assert.deepEqual(quiz(11, poziom), pierwszy, `p${poziom}`);
    assert.equal(new Set(pierwszy.map((p) => p.klucz)).size, 30);
    assert.equal(new Set(pierwszy.map((p) => p.tresc)).size, 30);
  }
  // Bez podanego losowania każdy quiz dostaje nowe, a więc i czysty stan.
  const a = przygotujQuiz(program, { dzialy: ['dane'], liczba: 20, poziom: 2 });
  const b = przygotujQuiz(program, { dzialy: ['dane'], liczba: 20, poziom: 2 });
  assert.notEqual(a.seed, b.seed);
  // Odtworzenie z seeda po innych quizach daje to samo.
  assert.deepEqual(przygotujQuiz(program, { dzialy: ['dane'], liczba: 20, poziom: 2 }, utworzLosowanie(a.seed)).pytania, a.pytania);
});

test('Dane: liczba nie odrywa się od nazwy', () => {
  const NAZWY = /\d (?:zeszyt|długopis|linij|gum|ołów|blok|buł|rogal|pącz|sok|jogurt|drożdż|zestaw|książ|bilet|kilogram)/;
  for (const nazwa of ['tabela', 'cennik']) {
    for (const poziom of [1, 2, 3]) {
      for (const p of zadania(nazwa, poziom, 1000)) assert.doesNotMatch(p.tresc, NAZWY);
    }
  }
});
