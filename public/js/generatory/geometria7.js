// Klasa VII – geometria płaska: kąty przy prostych równoległych, przystawanie
// trójkątów, twierdzenie Pitagorasa i wielokąty foremne. Zadania opisane słownie
// (bez rysunków).

import { u, dz, formy, rozne } from './pomoc.js';
import { pierw, trzyRozne } from './pomoc7.js';
import { rodzina, liczba, wybor, zPierwiastka } from './zadania7.js';

const g = rodzina('kl7.figury', 'figury');
const PROSTE = 'Proste równoległe a i b przecięto prostą c.';

// --- Kąty przy prostych równoległych ---

const PARY = {
  odpowiadajacy: ['odpowiadających', 'Kąty odpowiadające przy prostych równoległych mają równe miary', (x) => x],
  naprzemianlegly: ['naprzemianległych', 'Kąty naprzemianległe przy prostych równoległych mają równe miary', (x) => x],
  jednostronny: ['jednostronnych wewnętrznych', 'Kąty jednostronne wewnętrzne przy prostych równoległych dają razem 180°', (x) => 180 - x],
};

const katy = g('katy-przy-prostych', 'kl7.katy-przy-prostych', [
  ['odpowiadajacy', 'naprzemianlegly', 'jednostronny'],
  ['rownanie', 'stosunek', 'roznica', 'rownoleglosc'],
  ['zygzak', 'trojkat', 'trapez', 'rownanie-jednostronne'],
], (los, poziom, typ, id) => {
  if (PARY[typ]) {
    const [nazwa, regula, f] = PARY[typ];
    const a = los.calkowita(25, 155);
    return liczba(los, id(a), `${PROSTE} Kąt α przy prostej a ma ${a}°. Jaką miarę ma kąt przy prostej b, który tworzy z kątem α parę kątów ${nazwa}?`, f(a), '°',
      [180 - f(a), Math.abs(90 - a), 360 - a, f(a) + 10], `${regula}: ${typ === 'jednostronny' ? `180° − ${a}° = ${f(a)}°` : `ta miara to ${a}°`}.`);
  }
  if (typ === 'rownanie') {
    const x = los.calkowita(12, 40);
    const k = los.calkowita(2, 4);
    const n = los.calkowita(5, 30);
    const kat = x + n;
    const m = kat - k * x;
    const rodzaj = los.wybierz(['odpowiadające', 'naprzemianległe']);
    const lewy = m < 0 ? `${k}x − ${-m}` : m > 0 ? `${k}x + ${m}` : `${k}x`;
    return liczba(los, id(rodzaj, k, m, n), `${PROSTE} Dwa kąty ${rodzaj} mają miary (${lewy})° oraz (x + ${n})°. Jaką miarę ma każdy z tych kątów?`, kat, '°',
      [x, 180 - kat, kat + n, kat - n],
      `Kąty ${rodzaj} są równe: ${lewy} = x + ${n}, więc x = ${x}. Miara kąta: ${x} + ${n} = ${kat}.`);
  }
  if (typ === 'stosunek') {
    const [p, q] = los.wybierz([[1, 2], [1, 3], [2, 3], [1, 4], [1, 5], [4, 5], [2, 7], [3, 7], [5, 7], [7, 8], [7, 11], [5, 13], [1, 8]]);
    const jeden = 180 / (p + q);
    const ktory = los.wybierz(['większy', 'mniejszy']);
    const w = jeden * (ktory === 'większy' ? Math.max(p, q) : Math.min(p, q));
    return liczba(los, id(p, q, ktory), `${PROSTE} Miary dwóch kątów jednostronnych wewnętrznych są w stosunku ${p} : ${q}. Jaką miarę ma ${ktory} z nich?`, w, '°',
      [180 - w, jeden, u(90 * Math.max(p, q), p + q), u(360 * Math.min(p, q), p + q)],
      `Kąty jednostronne wewnętrzne dają razem 180°. Udziałów jest ${p} + ${q} = ${p + q}, jeden to 180 : ${p + q} = ${jeden} stopni, a ${ktory} kąt ma ${w / jeden} ${formy(w / jeden, 'taki udział', 'takie udziały', 'takich udziałów')}: ${w / jeden} · ${jeden} = ${w}.`);
  }
  if (typ === 'roznica') {
    const d = 2 * los.calkowita(4, 55);
    const ktory = los.wybierz(['większy', 'mniejszy']);
    const w = ktory === 'większy' ? 90 + d / 2 : 90 - d / 2;
    return liczba(los, id(d, ktory), `${PROSTE} Z dwóch kątów jednostronnych wewnętrznych jeden jest o ${d}° większy od drugiego. Jaką miarę ma ${ktory} z nich?`, w, '°',
      [180 - w, 180 - d, d, w + d / 2],
      `Suma tych kątów to 180°. Mniejszy: (180° − ${d}°) : 2 = ${90 - d / 2}°, większy: ${90 - d / 2}° + ${d}° = ${90 + d / 2}°.`);
  }
  if (typ === 'rownoleglosc') {
    const rodzaj = los.wybierz(['jednostronne wewnętrzne', 'naprzemianległe', 'odpowiadające']);
    const suma = rodzaj === 'jednostronne wewnętrzne';
    const a = los.calkowita(35, 85);
    const para = (x, y) => `${x}° i ${y}°`;
    const dobra = para(a, suma ? 180 - a : a);
    const pula = suma ? [para(a, a), para(a, 90 - a), para(a, 180 - a + 10), para(a, 180 - a - 10)]
      : [para(a, 180 - a), para(a, 90 - a), para(a, a + 10), para(a, a - 10)];
    return wybor(los, id(rodzaj, a), `Prosta c przecina proste a i b, tworząc parę kątów: ${rodzaj}. Przy których miarach tych kątów proste a i b są równoległe?`, dobra, pula,
      suma ? `Proste są równoległe, gdy kąty jednostronne wewnętrzne dają razem 180°: ${a}° + ${180 - a}° = 180°.`
        : `Proste są równoległe, gdy kąty ${rodzaj} są równe, czyli dla pary ${dobra}.`);
  }
  const a = los.calkowita(25, 70);
  const b = los.calkowita(25, 70);
  if (typ === 'zygzak') {
    return liczba(los, id(a, b), `Proste a i b są równoległe, punkt A leży na a, punkt B na b, a punkt C między tymi prostymi. Punkty A i B leżą po tej samej stronie prostej prostopadłej do a, przechodzącej przez C. Odcinek AC tworzy z prostą a kąt ostry ${a}°, a odcinek BC z prostą b kąt ostry ${b}°. Jaką miarę ma kąt ACB?`, a + b, '°',
      [180 - a - b, Math.abs(a - b), 180 - a, 360 - a - b],
      `Prowadzimy przez C prostą równoległą do a i b. Dzieli ona kąt ACB na dwa kąty naprzemianległe do danych: ${a}° + ${b}° = ${a + b}°.`);
  }
  if (typ === 'trojkat') {
    return liczba(los, id(a, b), `Przez wierzchołek C trójkąta ABC poprowadzono prostą DE równoległą do AB. Punkt C leży między D i E, a punkt D po tej stronie co A. Kąt DCA ma ${a}°, a kąt ECB ma ${b}°. Jaką miarę ma kąt ACB?`, 180 - a - b, '°',
      [a + b, 180 - a, 180 - b, Math.abs(a - b)],
      `Kąty DCA, ACB i BCE tworzą razem kąt półpełny, więc kąt ACB ma 180° − ${a}° − ${b}° = ${180 - a - b}°. (Kąty DCA i ECB są równe kątom A i B jako naprzemianległe.)`);
  }
  if (typ === 'trapez') {
    const c = a + 2 * los.calkowita(3, 30);
    return liczba(los, id(a, c), `W trapezie ABCD boki AB i CD są równoległe. Kąt przy wierzchołku A ma ${a}°, a przy wierzchołku C ma ${c}°. Ile wynosi suma miar kątów przy wierzchołkach B i D?`, 360 - a - c, '°',
      [a + c, 180 - a, 180 - c, 180 + c - a],
      `Kąty przy ramieniu są jednostronne wewnętrzne, więc kąt D to 180° − ${a}° = ${180 - a}°, a kąt B to 180° − ${c}° = ${180 - c}°. Razem: ${180 - a}° + ${180 - c}° = ${360 - a - c}°.`);
  }
  const x = los.calkowita(15, 45);
  const k = los.calkowita(2, 3);
  const n = los.calkowita(2, 20);
  const m = 180 - (x + n) - k * x;
  const drugi = m < 0 ? `${k}x − ${-m}` : m > 0 ? `${k}x + ${m}` : `${k}x`;
  const w = 180 - x - n;
  return liczba(los, id(k, m, n), `${PROSTE} Kąty jednostronne wewnętrzne mają miary (x + ${n})° oraz (${drugi})°. Jaką miarę ma drugi z tych kątów?`, w, '°',
    [x + n, x, 180 - x, w + n],
    `Suma kątów to 180°: x + ${n} + ${drugi} = 180, więc x = ${x}. Drugi kąt: 180 − (${x} + ${n}) = ${w}.`);
});

// --- Przystawanie trójkątów ---

const BBB = 'BBB (bok–bok–bok)';
const BKB = 'BKB (bok–kąt–bok)';
const KBK = 'KBK (kąt–bok–kąt)';
const ZADNA = 'żadna – trójkąty nie muszą być przystające';
const CECHY = [BBB, BKB, KBK, ZADNA];
const NAZWY = [['ABC', 'DEF'], ['KLM', 'PRS'], ['ABC', 'KLM'], ['PQR', 'XYZ']];

// Boki trójkąta o różnych długościach spełniające nierówność trójkąta.
function boki(los, max) {
  for (;;) {
    const t = rozne(3, () => los.calkowita(4, max));
    const [a, b, c] = [...t].sort((x, y) => x - y);
    if (a + b > c) return t;
  }
}

// Pytanie o cechę dla dwóch trójkątów z równymi elementami.
function cecha(los, id, rodzaj, max) {
  const [t, s] = los.wybierz(NAZWY);
  const [A, B, C] = t;
  const [D, E, F] = s;
  const [c, a, b] = boki(los, max);
  const x = los.calkowita(35, 75);
  const y = los.calkowita(35, 75);
  const bok = (p, q, r, v, ile) => `${p}${q} = ${r}${v} = ${ile} cm`;
  const kat = (p, q, ile) => `kąty przy ${p} i ${q} mają po ${ile}°`;
  const dane = {
    BBB: [[bok(A, B, D, E, c), bok(B, C, E, F, a), bok(A, C, D, F, b)], BBB, 'Równe są odpowiednio wszystkie trzy boki.'],
    BKB: [[bok(A, B, D, E, c), bok(A, C, D, F, b), kat(A, D, x)], BKB, `Równe kąty leżą między parami równych boków (przy wierzchołkach ${A} i ${D}).`],
    KBK: [[bok(A, B, D, E, c), kat(A, D, x), kat(B, E, y)], KBK, 'Równe boki leżą między parami równych kątów.'],
    // Kąt 30° naprzeciw krótszego z boków: istnieją dwa różne takie trójkąty.
    SSK: [[bok(A, B, D, E, 2 * c), bok(B, C, E, F, c + 1 + (a % (c - 1))), kat(A, D, 30)], ZADNA, 'Kąt nie leży między danymi bokami i znajduje się naprzeciw krótszego z nich, więc z takich danych można zbudować dwa różne trójkąty.'],
    KKK: [[kat(A, D, x), kat(B, E, y), kat(C, F, 180 - x - y)], ZADNA, 'Równe kąty dają ten sam kształt, ale boki mogą mieć różne długości (np. jeden trójkąt może być powiększeniem drugiego).'],
  }[rodzaj];
  return wybor(los, id(rodzaj, t, s, ...dane[0]), `W trójkątach ${t} i ${s} zachodzi: ${dane[0].join('; ')}. Czy te dane wystarczają, by stwierdzić przystawanie trójkątów? Wskaż odpowiednią cechę albo odpowiedź „żadna”.`, dane[1], CECHY, dane[2]);
}

const przystawanie = g('przystawanie', 'kl7.przystawanie', [
  ['cecha', 'odpowiedni', 'obwod'],
  ['cecha-pulapka', 'brakujacy', 'kat'],
  ['przekatne', 'srodek', 'trzeci-kat', 'gwarancja', 'wniosek'],
], (los, poziom, typ, id) => {
  if (typ === 'cecha') return cecha(los, id, los.wybierz(['BBB', 'BKB', 'KBK']), 15);
  if (typ === 'cecha-pulapka') return cecha(los, id, los.wybierz(['BKB', 'KBK', 'SSK', 'KKK']), 20);
  const [t, s] = los.wybierz(NAZWY);
  const [A, B, C] = t;
  const [D, E, F] = s;
  const przystaja = `Trójkąty ${t} i ${s} są przystające, przy czym wierzchołkom ${A}, ${B}, ${C} odpowiadają kolejno ${D}, ${E}, ${F}.`;
  if (typ === 'odpowiedni') {
    const i = los.calkowita(0, 2);
    const pary = [[A + B, D + E], [B + C, E + F], [A + C, D + F]];
    return wybor(los, id(t, s, i), `${przystaja} Który odcinek jest równy odcinkowi ${pary[i][0]}?`, pary[i][1], [...pary.map((p) => p[1]), pary[(i + 1) % 3][0]],
      `Odpowiadające sobie boki łączą odpowiadające sobie wierzchołki, więc ${pary[i][0]} = ${pary[i][1]}.`);
  }
  if (typ === 'obwod') {
    const [c, a, b] = boki(los, 20);
    return liczba(los, id(t, s, c, a, b), `${przystaja} ${A}${B} = ${c} cm, ${B}${C} = ${a} cm, ${A}${C} = ${b} cm. Ile wynosi obwód trójkąta ${s}?`, a + b + c, 'cm',
      [a + c, 2 * (a + b + c), a + b + c - b + a, (a + b + c) * 3],
      `Trójkąty przystające mają równe boki, więc i równe obwody: ${c} + ${a} + ${b} = ${a + b + c} cm.`);
  }
  if (typ === 'brakujacy') {
    const jaka = los.wybierz(['BKB', 'BBB', 'KBK']);
    const [c, , b] = boki(los, 20);
    const x = los.calkowita(30, 80);
    const [dane, dobra, pula] = {
      BKB: [`${A}${B} = ${D}${E} = ${c} cm oraz ${A}${C} = ${D}${F} = ${b} cm`, `kąt przy ${A} jest równy kątowi przy ${D}`,
        [`kąt przy ${B} jest równy kątowi przy ${E}`, `kąt przy ${C} jest równy kątowi przy ${F}`, `obwód trójkąta ${t} jest większy od ${b + c} cm`]],
      BBB: [`${A}${B} = ${D}${E} = ${c} cm oraz ${A}${C} = ${D}${F} = ${b} cm`, `${B}${C} = ${E}${F}`,
        [`${A}${B} = ${D}${F}`, `${B}${C} = ${D}${E}`, `${B}${C} > ${Math.abs(b - c)} cm`]],
      KBK: [`${A}${B} = ${D}${E} = ${c} cm, a kąty przy ${A} i ${D} mają po ${x}°`, `kąt przy ${B} jest równy kątowi przy ${E}`,
        [`${B}${C} > ${A}${B}`, `${A}${C} = ${D}${E}`, `kąt przy ${B} ma więcej niż ${x}°`]],
    }[jaka];
    return wybor(los, id(jaka, t, s, dane), `O trójkątach ${t} i ${s} wiadomo, że ${dane}. Który dodatkowy warunek pozwala użyć cechy ${jaka}?`, dobra, pula,
      `W cesze ${jaka} ${jaka === 'BKB' ? 'kąt musi leżeć między danymi bokami' : jaka === 'BBB' ? 'potrzebna jest równość trzeciej pary boków' : 'potrzebne są oba kąty przy danym boku'}, czyli: ${dobra}.`);
  }
  if (typ === 'kat') {
    const x = los.calkowita(30, 85);
    const y = los.calkowita(30, 85);
    return liczba(los, id(t, s, x, y), `${przystaja} Kąt przy ${A} ma ${x}°, a kąt przy ${B} ma ${y}°. Jaką miarę ma kąt przy wierzchołku ${F}?`, 180 - x - y, '°',
      [x + y, x, y, 180 - x],
      `Wierzchołkowi ${F} odpowiada ${C}. Kąt przy ${C} to 180° − ${x}° − ${y}° = ${180 - x - y}°.`);
  }
  if (typ === 'przekatne') {
    const [a, b] = rozne(2, () => los.calkowita(3, 30));
    const opis = 'Odcinki AC i BD przecinają się w punkcie S, który jest środkiem każdego z nich.';
    if (los.calkowita(0, 1)) {
      return wybor(los, id('cecha', a, b), `${opis} Wiadomo, że AS = ${a} cm i BS = ${b} cm. Która cecha najprościej uzasadnia, że trójkąty ABS i CDS są przystające?`, BKB, CECHY,
        'AS = CS i BS = DS (S jest środkiem), a kąty ASB i CSD są wierzchołkowe, więc równe i leżą między tymi bokami.');
    }
    const c = los.calkowita(Math.abs(a - b) + 1, a + b - 1);
    return liczba(los, id('obwod', a, b, c), `${opis} AS = ${a} cm, BS = ${b} cm, AB = ${c} cm. Ile wynosi obwód trójkąta CDS?`, a + b + c, 'cm',
      [2 * a + 2 * b + c, 2 * (a + b + c), a + b, a + c],
      `Trójkąty ABS i CDS są przystające (BKB: równe połówki odcinków i kąty wierzchołkowe), więc CD = AB. Obwód: ${a} + ${b} + ${c} = ${a + b + c} cm.`);
  }
  if (typ === 'srodek') {
    const ramie = los.calkowita(8, 30);
    const pol = los.calkowita(2, ramie - 2);
    const opis = `W trójkącie ABC boki AC i BC mają po ${ramie} cm, a punkt D jest środkiem boku AB.`;
    if (los.calkowita(0, 1)) {
      return wybor(los, id('cecha', ramie, pol), `${opis} AB = ${2 * pol} cm. Która cecha najprościej uzasadnia, że trójkąty ADC i BDC są przystające?`, BBB, CECHY,
        'AC = BC, AD = BD (D jest środkiem AB), a bok CD jest wspólny – równe są trzy pary boków.');
    }
    const x = los.calkowita(15, 70);
    return liczba(los, id('kat', ramie, x), `${opis} Kąt ACD ma ${x}°. Jaką miarę ma kąt ACB?`, 2 * x, '°', [x, 90 - x, 180 - 2 * x, 180 - x],
      `Trójkąty ADC i BDC są przystające (BBB), więc kąt BCD też ma ${x}°. Kąt ACB: 2 · ${x} = ${2 * x}.`);
  }
  if (typ === 'trzeci-kat') {
    const [y, z] = rozne(2, () => los.calkowita(35, 75));
    const a = los.calkowita(4, 30);
    return wybor(los, id(t, s, y, z, a), `W trójkątach ${t} i ${s}: ${B}${C} = ${E}${F} = ${a} cm, kąty przy ${A} i ${D} mają po ${180 - y - z}°, a przy ${B} i ${E} po ${y}°. Które uzasadnienie przystawania jest poprawne?`,
      `KBK, po obliczeniu, że kąty przy ${C} i ${F} też są równe`,
      [`BKB, bo znamy bok i dwa kąty`, 'BBB, bo trójkąty o równych kątach mają równe boki', ZADNA, `KBK, bo kąty przy ${A} i ${B} leżą przy boku ${B}${C}`],
      `Kąty przy ${C} i ${F} mają po 180° − ${180 - y - z}° − ${y}° = ${z}°. Teraz równy bok leży między parami równych kątów (KBK).`);
  }
  if (typ === 'gwarancja') {
    const [c, a, b] = boki(los, 20);
    const x = los.calkowita(35, 70);
    const y = los.calkowita(35, 70);
    const dobre = [`boki ${c} cm, ${a} cm, ${b} cm`, `boki ${c} cm i ${b} cm oraz kąt ${x}° między nimi`, `bok ${c} cm oraz kąty ${x}° i ${y}° przy tym boku`];
    const dobra = los.wybierz(dobre);
    return wybor(los, id(dobra, a, x, y), 'Który zestaw danych gwarantuje, że wszystkie zbudowane według niego trójkąty są przystające?', dobra,
      [`kąty ${x}°, ${y}° i ${180 - x - y}°`, `boki ${2 * c} cm i ${c + 1} cm oraz kąt 30° naprzeciw boku ${c + 1} cm`, `dwa boki: ${c} cm i ${b} cm`, `bok ${c} cm i jeden kąt ${x}°`],
      `Przystawanie gwarantują cechy BBB, BKB i KBK. Tu spełniony jest komplet danych jednej z nich: ${dobra}.`);
  }
  const [c, a, b] = boki(los, 25);
  return liczba(los, id(t, s, c, a, b), `W trójkątach ${t} i ${s}: ${A}${B} = ${D}${E} = ${c} cm, ${A}${C} = ${D}${F} = ${b} cm, a kąty przy ${A} i ${D} są równe. ${B}${C} = ${a} cm. Ile wynosi długość ${E}${F}?`, a, 'cm',
    [c, b, b + c - a, a + c],
    `Trójkąty są przystające (BKB), a odcinkowi ${E}${F} odpowiada ${B}${C}, więc ma on długość ${a} cm.`);
});

// --- Twierdzenie Pitagorasa ---

// Maszt: [odległość od podstawy, wysokość złamania, złamana część] w metrach.
const MASZTY = [[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [9, 12, 15], [12, 9, 15], [12, 16, 20]];
const TROJKI = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 40, 41]];
function trojka(los, maxK, ile = TROJKI.length) {
  const [a, b, c] = TROJKI[los.calkowita(0, ile - 1)];
  const k = los.calkowita(1, maxK);
  return [a * k, b * k, c * k];
}
const kw = (x) => x * x;

const pitagoras = g('pitagoras', 'kl7.pitagoras', [
  ['przeciwprostokatna', 'przyprostokatna', 'drabina'],
  ['przekatna', 'niewymierna', 'trasa', 'obwod'],
  ['romb', 'trapez', 'rownoramienny', 'kwadrat', 'maszt'],
], (los, poziom, typ, id) => {
  const [a, b, c] = trojka(los, poziom === 1 ? 4 : 6, poziom === 1 ? 3 : 4);
  if (typ === 'przeciwprostokatna') {
    return liczba(los, id(a, b), `Przyprostokątne trójkąta prostokątnego mają ${a} cm i ${b} cm. Jaką długość ma przeciwprostokątna?`, c, 'cm',
      [a + b, kw(c), b + 1, Math.abs(b - a)],
      `Z twierdzenia Pitagorasa: c² = ${a}² + ${b}² = ${kw(a)} + ${kw(b)} = ${kw(c)}, więc c = ${c} cm.`);
  }
  if (typ === 'przyprostokatna') {
    return liczba(los, id(a, c), `W trójkącie prostokątnym przeciwprostokątna ma ${c} cm, a jedna z przyprostokątnych ${a} cm. Jaką długość ma druga przyprostokątna?`, b, 'cm',
      [c - a, c + a, kw(b), a],
      `b² = ${c}² − ${a}² = ${kw(c)} − ${kw(a)} = ${kw(b)}, więc b = ${b} cm.`);
  }
  if (typ === 'drabina') {
    return liczba(los, id(a, c), `Drabinę o długości ${c} dm oparto o pionową ścianę. Jej dolny koniec stoi na poziomym podłożu ${a} dm od ściany. Na jakiej wysokości drabina dotyka ściany?`, b, 'dm',
      [c - a, c + a, kw(b), c],
      `Drabina jest przeciwprostokątną: h² = ${c}² − ${a}² = ${kw(b)}, więc h = ${b} dm.`);
  }
  if (typ === 'przekatna') {
    return liczba(los, id(a, b), `Prostokątny ekran ma boki ${a} cm i ${b} cm. Jaką długość ma jego przekątna?`, c, 'cm',
      [a + b, 2 * (a + b), kw(c), c + 2],
      `Przekątna dzieli prostokąt na trójkąty prostokątne: d² = ${a}² + ${b}² = ${kw(c)}, d = ${c} cm.`);
  }
  if (typ === 'niewymierna') {
    const [p, q] = rozne(2, () => los.calkowita(1, 12));
    const n = p * p + q * q;
    if (Number.isInteger(Math.sqrt(n))) return null;
    const dobra = zPierwiastka(n);
    const kandydaci = [p + q, Math.abs(q * q - p * p), 2 * n, n + 1].map(zPierwiastka).concat(pierw(p + q, 1));
    return {
      klucz: id(p, q),
      tresc: `Przyprostokątne trójkąta prostokątnego mają ${p} cm i ${q} cm. Ile centymetrów ma przeciwprostokątna?`,
      poprawna: dobra,
      dystraktory: trzyRozne(los, dobra, kandydaci, (i) => zPierwiastka(n + i + 1)),
      omowienie: `c² = ${p}² + ${q}² = ${p * p} + ${q * q} = ${n}, więc c = √${n}. Długości nie wolno dodawać przed podniesieniem do kwadratu.`,
    };
  }
  if (typ === 'trasa') {
    return liczba(los, id(a, b), `Turystka przeszła ${a} km prosto na północ, a potem ${b} km prosto na wschód. O ile kilometrów krótsza od przebytej trasy jest droga w linii prostej od startu do końca?`, a + b - c, 'km',
      [c, a + b, Math.abs(b - a), c - b],
      `W linii prostej: √(${a}² + ${b}²) = √${kw(c)} = ${c} km. Trasa miała ${a} + ${b} = ${a + b} km, różnica to ${a + b} − ${c} = ${a + b - c} km.`);
  }
  if (typ === 'obwod') {
    return liczba(los, id(a, c), `Trójkąt prostokątny ma przeciwprostokątną ${c} cm i przyprostokątną ${a} cm. Ile wynosi jego obwód?`, a + b + c, 'cm',
      [a + c + (c - a), a + c, u(a * b, 2), b],
      `Druga przyprostokątna: √(${c}² − ${a}²) = √${kw(b)} = ${b} cm. Obwód: ${a} + ${b} + ${c} = ${a + b + c} cm.`);
  }
  if (typ === 'romb') {
    return liczba(los, id(a, b), `Przekątne rombu mają ${2 * a} cm i ${2 * b} cm. Ile wynosi obwód tego rombu?`, 4 * c, 'cm',
      [2 * (a + b), c, 2 * a * b, 8 * c],
      `Przekątne rombu przecinają się w połowie pod kątem prostym, więc bok to √(${a}² + ${b}²) = ${c} cm. Obwód: 4 · ${c} = ${4 * c} cm.`);
  }
  if (typ === 'trapez') {
    const g1 = los.calkowita(2, 20);
    return liczba(los, id(a, b, g1), `Trapez równoramienny ma podstawy ${g1 + 2 * a} cm i ${g1} cm oraz wysokość ${b} cm. Jaką długość ma jego ramię?`, c, 'cm',
      [a + b, b, kw(c), 2 * c],
      `Wysokość odcina przy ramieniu odcinek (${g1 + 2 * a} − ${g1}) : 2 = ${a} cm. Ramię: √(${a}² + ${b}²) = √${kw(c)} = ${c} cm.`);
  }
  if (typ === 'rownoramienny') {
    return liczba(los, id(a, c), `Trójkąt równoramienny ma ramiona po ${c} cm i podstawę ${2 * a} cm. Ile wynosi jego pole?`, a * b, 'cm²',
      [2 * a * b, a * c, u(a * b, 2), b],
      `Wysokość dzieli podstawę na połowy: h = √(${c}² − ${a}²) = ${b} cm. Pole: ${2 * a} · ${b} : 2 = ${a * b} cm².`);
  }
  if (typ === 'kwadrat') {
    const k = los.calkowita(2, 30);
    const dobra = pierw(k, 2);
    if (los.calkowita(0, 1)) {
      return {
        klucz: id('przekatna', k),
        tresc: `Kwadrat ma bok ${k} cm. Ile centymetrów ma jego przekątna?`,
        poprawna: dobra,
        dystraktory: trzyRozne(los, dobra, [pierw(2 * k, 1), pierw(k, 3), zPierwiastka(2 * k), pierw(k * k, 1)], (i) => pierw(k + i, 2)),
        omowienie: `d² = ${k}² + ${k}² = 2 · ${k}², więc d = ${dobra.tekst}.`,
      };
    }
    return liczba(los, id('pole', k), `Przekątna kwadratu ma długość ${dobra.tekst} cm. Ile wynosi pole tego kwadratu?`, k * k, 'cm²',
      [2 * k * k, 4 * k, k, u(k * k, 2)],
      `Przekątna kwadratu o boku a ma długość a√2, więc a = ${k} cm, a pole to ${k} · ${k} = ${k * k} cm².`);
  }
  const d = los.calkowita(1, 9);
  const [x, h, s] = los.wybierz(MASZTY);
  return liczba(los, id(x, h, d), `Pionowy maszt złamał się na wysokości ${h} m. Złamana część nie odpadła, a jej wierzchołek dotyka poziomej ziemi ${x} m od podstawy masztu. W jego miejsce postawiono nowy, o ${d} m wyższy od dawnego. Jaką wysokość ma nowy maszt?`, h + s + d, 'm',
    [h + x + d, s + d, h + s, h + s - d],
    `Złamana część to przeciwprostokątna: √(${x}² + ${h}²) = ${s} m. Dawna wysokość: ${h} + ${s} = ${h + s} m, nowa: ${h + s} + ${d} = ${h + s + d} m.`);
});

// --- Wielokąty foremne ---

const NAZWA_N = { 3: 'trójkąt równoboczny', 4: 'kwadrat', 5: 'pięciokąt foremny', 6: 'sześciokąt foremny', 8: 'ośmiokąt foremny', 9: 'dziewięciokąt foremny', 10: 'dziesięciokąt foremny', 12: 'dwunastokąt foremny' };
const MALE = [3, 4, 5, 6, 8, 9, 10, 12];
const KATOWE = [3, 4, 5, 6, 8, 9, 10, 12, 15, 18, 20, 24, 30, 36];
const kat = (n) => (180 * (n - 2)) / n;

const foremne = g('wielokaty-foremne', 'kl7.wielokaty-foremne', [
  ['obwod', 'bok', 'rozpoznanie', 'osie', 'szesciokat'],
  ['kat', 'suma', 'przekatne', 'przerobka'],
  ['ile-bokow', 'srodkowy', 'styk', 'dwa-obwody'],
], (los, poziom, typ, id) => {
  const n = los.wybierz(MALE);
  const a = los.calkowita(2, 25);
  if (typ === 'obwod') {
    return liczba(los, id(n, a), `Ile wynosi obwód figury: ${NAZWA_N[n]} o boku ${a} cm?`, n * a, 'cm',
      [(n - 1) * a, (n + 1) * a, a * a, n + a],
      `Wielokąt foremny ma wszystkie boki równe: ${n} · ${a} = ${n * a} cm.`);
  }
  if (typ === 'bok') {
    return liczba(los, id(n, a), `Obwód figury (${NAZWA_N[n]}) wynosi ${n * a} cm. Jaką długość ma jeden bok?`, a, 'cm',
      [u(n * a, 4), n * a - n, a + n, u(n * a, 2)],
      `Figura ma ${n} ${formy(n, 'równy bok', 'równe boki', 'równych boków')}, więc jeden bok to ${n * a} : ${n} = ${a} cm.`);
  }
  if (typ === 'rozpoznanie') {
    const dobra = los.wybierz([`kwadrat o boku ${a} cm`, `trójkąt o bokach ${a} cm, ${a} cm, ${a} cm`, `sześciokąt o bokach po ${a} cm i kątach po 120°`, `czworokąt o bokach po ${a} cm i kątach prostych`]);
    return wybor(los, id(a, dobra), 'Która z figur jest wielokątem foremnym?', dobra,
      [`prostokąt o bokach ${a} cm i ${a + 3} cm`, `romb o boku ${a} cm i kącie ostrym 60°`, `trójkąt o bokach ${a + 1} cm, ${a + 1} cm, ${a} cm`, `sześciokąt o bokach po ${a} cm i kątach 100°, 130°, 130°, 100°, 130°, 130°`],
      `Wielokąt foremny ma wszystkie boki równe i wszystkie kąty równe. Oba warunki spełnia: ${dobra}.`);
  }
  if (typ === 'osie') {
    return liczba(los, id(n, a), `Ile osi symetrii ma figura: ${NAZWA_N[n]} o boku ${a} cm?`, n, '', [2 * n, n - 2, n + 1, 1],
      `Wielokąt foremny o n bokach ma n osi symetrii, więc ta figura ma ${n} ${formy(n, 'oś', 'osie', 'osi')}. Długość boku nie ma znaczenia.`);
  }
  if (typ === 'szesciokat') {
    const co = los.wybierz(['przekatna', 'obwod']);
    if (co === 'przekatna') {
      return liczba(los, id(co, a), `Sześciokąt foremny o boku ${a} cm dzieli się na 6 trójkątów równobocznych o wspólnym wierzchołku w środku. Jaką długość ma jego najdłuższa przekątna?`, 2 * a, 'cm',
        [a, 3 * a, 6 * a, a + 2],
        `Najdłuższa przekątna przechodzi przez środek i składa się z dwóch boków trójkątów: 2 · ${a} = ${2 * a} cm.`);
    }
    return liczba(los, id(co, a), `Najdłuższa przekątna sześciokąta foremnego ma ${2 * a} cm. Ile wynosi obwód tego sześciokąta?`, 6 * a, 'cm',
      [12 * a, 3 * a, 8 * a, a],
      `Bok jest równy połowie najdłuższej przekątnej, czyli ${a} cm. Obwód: 6 · ${a} = ${6 * a} cm.`);
  }
  if (typ === 'kat') {
    const m = los.wybierz(KATOWE);
    return liczba(los, id(m, a), `Wielokąt foremny ma ${m} ${formy(m, 'bok', 'boki', 'boków')} długości ${a} cm. Jaką miarę ma jego kąt wewnętrzny?`, kat(m), '°',
      [u(360, m), u(180 * (m - 1), m), 180 * (m - 2), u(180, m)],
      `Suma kątów to (${m} − 2) · 180° = ${180 * (m - 2)}°, a wszystkie kąty są równe: ${180 * (m - 2)}° : ${m} = ${kat(m)}°.`);
  }
  if (typ === 'suma') {
    const m = los.calkowita(5, 30);
    return liczba(los, id(m), `Ile wynosi suma kątów wewnętrznych wielokąta foremnego o ${m} bokach?`, 180 * (m - 2), '°',
      [180 * m, 180 * (m - 1), 360, 180 * (m - 3)],
      `Przekątne z jednego wierzchołka dzielą wielokąt na ${m} − 2 = ${m - 2} ${formy(m - 2, 'trójkąt', 'trójkąty', 'trójkątów')}: ${m - 2} · 180° = ${180 * (m - 2)}°.`);
  }
  if (typ === 'przekatne') {
    const m = los.calkowita(5, 40);
    return liczba(los, id(m), `Ile przekątnych wychodzi z jednego wierzchołka wielokąta foremnego o ${m} bokach?`, m - 3, '',
      [m - 2, m - 1, m, u(m, 2)],
      `Z wierzchołka nie prowadzi przekątna do niego samego ani do dwóch sąsiadów: ${m} − 3 = ${m - 3}.`);
  }
  if (typ === 'przerobka') {
    const [p, q] = los.tasuj([3, 4, 5, 6, 8]);
    const k = los.calkowita(1, 6);
    return liczba(los, id(p, q, k), `Z drutu uformowano figurę: ${NAZWA_N[p]} o boku ${q * k} cm. Po rozprostowaniu z całego drutu powstała figura: ${NAZWA_N[q]}. Jaką długość ma jej bok?`, p * k, 'cm',
      [q * k, p * q * k, u(p * q * k, p + q), p * k + q],
      `Długość drutu: ${p} · ${q * k} = ${p * q * k} cm. Bok nowej figury: ${p * q * k} : ${q} = ${p * k} cm.`);
  }
  if (typ === 'ile-bokow') {
    const m = los.wybierz(KATOWE);
    const zadanie = los.wybierz(['bokow', 'obwod']);
    const wstep = `Kąt wewnętrzny wielokąta foremnego ma ${kat(m)}°`;
    const metoda = `Kąt zewnętrzny to 180° − ${kat(m)}° = ${360 / m}°, a wszystkie kąty zewnętrzne dają 360°, więc wielokąt ma 360 : ${360 / m} = ${m} ${formy(m, 'bok', 'boki', 'boków')}.`;
    if (zadanie === 'bokow') {
      return liczba(los, id(zadanie, m), `${wstep}. Ile boków ma ten wielokąt?`, m, '', [u(360, kat(m)), m + 2, m - 2, 2 * m], metoda);
    }
    return liczba(los, id(zadanie, m, a), `${wstep}, a bok ma ${a} cm. Ile wynosi obwód?`, m * a, 'cm', [(m - 2) * a, (m + 2) * a, kat(m), m + a], `${metoda} Obwód: ${m} · ${a} = ${m * a} cm.`);
  }
  if (typ === 'srodkowy') {
    const m = los.wybierz(KATOWE);
    return liczba(los, id(m, a), `Odcinki łączące środek wielokąta foremnego o boku ${a} cm z dwoma sąsiednimi wierzchołkami tworzą kąt ${360 / m}°. Ile wynosi obwód wielokąta?`, m * a, 'cm',
      [(m - 1) * a, (360 / m) * a, u(m * a, 2), 6 * a],
      `Kąty wokół środka dają razem 360°, a 360 : ${360 / m} = ${m}, więc wielokąt ma ${m} ${formy(m, 'bok', 'boki', 'boków')}. Obwód: ${m} · ${a} = ${m * a} cm.`);
  }
  if (typ === 'styk') {
    const [p, q] = los.tasuj([3, 4, 5, 6, 8, 9, 10, 12]);
    const w = 360 - kat(p) - kat(q);
    return liczba(los, id(p, q, a), `Figury ${NAZWA_N[p]} i ${NAZWA_N[q]} o boku ${a} cm mają wspólny bok i nie nachodzą na siebie. Jaką miarę ma kąt przy końcu wspólnego boku leżący na zewnątrz obu figur (dopełniający oba kąty do 360°)?`, w, '°',
      [kat(p) + kat(q), 360 - kat(p), 360 - kat(q), 180 - kat(Math.min(p, q))],
      `Kąty wewnętrzne mają ${kat(p)}° i ${kat(q)}°. Do pełnego kąta brakuje 360° − ${kat(p)}° − ${kat(q)}° = ${w}°.`);
  }
  const [p, q] = los.tasuj([3, 4, 5, 6, 8]);
  const [x, y] = rozne(2, () => los.calkowita(3, 30));
  const w = Math.abs(p * x - q * y);
  if (w === 0) return null;
  return liczba(los, id(p, q, x, y), `Figura A to ${NAZWA_N[p]} o boku ${x} cm, a figura B to ${NAZWA_N[q]} o boku ${y} cm. O ile centymetrów różnią się ich obwody?`, w, 'cm',
    [p * x + q * y, Math.abs(x - y), Math.abs(p - q) * x, w + q],
    `Obwody: ${p} · ${x} = ${p * x} cm i ${q} · ${y} = ${q * y} cm. Różnica: ${Math.max(p * x, q * y)} − ${Math.min(p * x, q * y)} = ${w} cm.`);
});

export default [katy, przystawanie, pitagoras, foremne];
