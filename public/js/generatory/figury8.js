// Klasa VIII – geometria płaska: zastosowania twierdzenia Pitagorasa, własności
// trójkątów i czworokątów oraz proste uzasadnienia i dowody (wybór kroku z czterech
// odpowiedzi – bez samodzielnego zapisu dowodu).

import { u, dz } from './pomoc.js';
import { liczba, wybor } from './zadania7.js';
import { trzyRozne } from './pomoc7.js';
import { nwd } from './ulamki.js';
import { rodzina, pierwJedn, TROJKI, NAZWY } from './pomocgeo8.js';

const g = rodzina('figury', 'figury');
const kw = (x) => x * x;

const czyTrojka = ([x, y, z]) => {
  const [a, b, c] = [x, y, z].sort((p, q) => p - q);
  return kw(a) + kw(b) === kw(c);
};

// --- Zastosowania twierdzenia Pitagorasa ---

const DRABINY = [[13, [[5, 12], [12, 5]]], [15, [[9, 12], [12, 9]]], [17, [[8, 15], [15, 8]]], [20, [[12, 16], [16, 12]]],
  [25, [[7, 24], [15, 20], [20, 15], [24, 7]]], [26, [[10, 24], [24, 10]]], [30, [[18, 24], [24, 18]]], [35, [[21, 28], [28, 21]]]];
const WYSOKOSCI = [[12, [[5, 13], [9, 15], [16, 20], [35, 37]]], [24, [[7, 25], [10, 26]]], [15, [[8, 17], [20, 25]]],
  [20, [[15, 25], [21, 29]]], [8, [[6, 10], [15, 17]]], [40, [[9, 41], [30, 50]]]];

const pitagoras = g('zastosowania-pitagorasa', 'kl7.pitagoras', [
  ['czy-prostokatny', 'rownoboczny-wysokosc', 'trapez-prostokatny'],
  ['trapez-prostokatny', 'polowa-kwadratu', 'drabina-ruch', 'trojkat-30-60-90'],
  ['dwa-trojkaty', 'trojkat-30-60-90', 'pole-rownobocznego', 'obwod-z-wysokosci'],
], (los, poziom, typ, id) => {
  const [a, b, c] = TROJKI[los.calkowita(0, poziom === 1 ? 7 : TROJKI.length - 1)];
  const k = los.calkowita(1, poziom === 1 ? 2 : 3);
  if (typ === 'czy-prostokatny') {
    const wlasciwe = [a * k, b * k, c * k];
    const zle = [[a * k, b * k, c * k + 1], [a * k + 1, b * k + 1, c * k + 1], [a * k, b * k + 2, c * k], [a * k, c * k, a * k + c * k], [a * k + 1, b * k, c * k]].filter((t) => !czyTrojka(t));
    const zapis = (t) => `${[...t].sort((p, q) => p - q).join(' cm, ')} cm`;
    return wybor(los, id(...wlasciwe), 'Który trójkąt o podanych długościach boków jest prostokątny?', zapis(wlasciwe), [zapis(wlasciwe), ...zle.map(zapis)],
      `Trójkąt jest prostokątny, gdy kwadrat najdłuższego boku jest równy sumie kwadratów pozostałych. Dla ${zapis(wlasciwe)}: ${kw(a * k)} + ${kw(b * k)} = ${kw(c * k)} = ${kw(c * k)}. W pozostałych zestawach ta równość nie zachodzi.`);
  }
  if (typ === 'rownoboczny-wysokosc') {
    const m = los.calkowita(2, 15);
    const dobra = pierwJedn(m, 3, 'cm');
    return {
      klucz: id(m),
      tresc: `Trójkąt równoboczny ma bok ${2 * m} cm. Jaką wysokość ma ten trójkąt?`,
      poprawna: dobra,
      dystraktory: trzyRozne(los, dobra, [pierwJedn(2 * m, 3, 'cm'), { tekst: `${m} cm`, wartosc: `${m}|cm` }, pierwJedn(m, 2, 'cm'), pierwJedn(3 * m, 2, 'cm')], (i) => pierwJedn(m + i, 3, 'cm')),
      omowienie: `Wysokość dzieli podstawę na połowy po ${m} cm. Z twierdzenia Pitagorasa h² = ${2 * m}² − ${m}² = ${kw(2 * m)} − ${kw(m)} = ${3 * kw(m)}, więc h = √${3 * kw(m)} = ${m}√3 cm. Odpowiedź: ${dobra.tekst}.`,
    };
  }
  if (typ === 'trapez-prostokatny') {
    const gorna = los.calkowita(3, 12);
    const dolna = gorna + a * k;
    return liczba(los, id(dolna, gorna, b * k), `Trapez prostokątny ma podstawy ${dolna} cm i ${gorna} cm, a jego krótsze ramię, prostopadłe do podstaw, ma ${b * k} cm. Jaką długość ma dłuższe ramię tego trapezu?`, c * k, 'cm',
      [a * k + b * k, b * k, kw(c * k), dolna - gorna],
      `Wysokość odcina z dłuższej podstawy odcinek ${dolna} − ${gorna} = ${a * k} cm. Dłuższe ramię jest przeciwprostokątną trójkąta o przyprostokątnych ${a * k} cm i ${b * k} cm: √(${kw(a * k)} + ${kw(b * k)}) = ${c * k} cm.`);
  }
  if (typ === 'polowa-kwadratu') {
    const m = los.calkowita(2, 15);
    const dobra = pierwJedn(m, 2, 'cm');
    return {
      klucz: id(m),
      tresc: `Trójkąt prostokątny równoramienny ma przeciwprostokątną ${2 * m} cm. Jaką długość ma przyprostokątna?`,
      poprawna: dobra,
      dystraktory: trzyRozne(los, dobra, [{ tekst: `${m} cm`, wartosc: `${m}|cm` }, pierwJedn(2 * m, 2, 'cm'), pierwJedn(m, 3, 'cm'), pierwJedn(2, 2 * m, 'cm')], (i) => pierwJedn(m + i, 2, 'cm')),
      omowienie: `Przyprostokątne są równe, więc 2x² = ${2 * m}² = ${kw(2 * m)}. Stąd x² = ${2 * kw(m)} i x = √${2 * kw(m)} = ${m}√2 cm. Odpowiedź: ${dobra.tekst}.`,
    };
  }
  if (typ === 'drabina-ruch') {
    const [d, pary] = los.wybierz(DRABINY.filter(([, p]) => p.length >= 2));
    const [[x1, h1], [x2, h2]] = (() => {
      const wybrane = los.tasuj(pary).slice(0, 2);
      return wybrane[0][0] < wybrane[1][0] ? wybrane : [wybrane[1], wybrane[0]];
    })();
    return liczba(los, id(d, x1, x2), `Drabina o długości ${d} m opiera się o pionową ścianę, a jej dolny koniec stoi na poziomej ziemi ${x1} m od ściany. O ile metrów obniży się górny koniec drabiny, gdy dolny koniec odsuniemy od ściany do odległości ${x2} m?`, h1 - h2, 'm',
      [x2 - x1, h1 + h2, d - h2, h2],
      `Na początku górny koniec jest na wysokości √(${d}² − ${x1}²) = √${kw(d) - kw(x1)} = ${h1} m. Po odsunięciu: √(${d}² − ${x2}²) = √${kw(d) - kw(x2)} = ${h2} m. Obniżył się o ${h1} − ${h2} = ${h1 - h2} m.`);
  }
  if (typ === 'trojkat-30-60-90') {
    const m = los.calkowita(1, 8);
    if (poziom === 3) {
      const x = 2 * m;
      const pole = pierwJedn(kw(x) / 2, 3, 'cm²');
      return {
        klucz: id('pole', x),
        tresc: `W trójkącie prostokątnym kąty ostre mają 30° i 60°, a przeciwprostokątna ma ${2 * x} cm. Ile wynosi pole tego trójkąta?`,
        poprawna: pole,
        dystraktory: trzyRozne(los, pole, [pierwJedn(kw(x), 3, 'cm²'), { tekst: `${kw(x) / 2} cm²`, wartosc: `${kw(x) / 2}|cm²` }, pierwJedn(kw(x) / 2, 2, 'cm²'), pierwJedn(2 * kw(x), 3, 'cm²')], (i) => pierwJedn(kw(x) / 2 + i, 3, 'cm²')),
        omowienie: `Przyprostokątna leżąca naprzeciw kąta 30° ma połowę przeciwprostokątnej: ${x} cm. Druga przyprostokątna to ${x}√3 cm (z twierdzenia Pitagorasa: ${2 * x}² − ${x}² = ${3 * kw(x)}). Pole: ${x} · ${x}√3 : 2 = ${kw(x) / 2}√3 cm². Odpowiedź: ${pole.tekst}.`,
      };
    }
    const dobra = pierwJedn(m, 3, 'cm');
    return {
      klucz: id('dluzsza', m),
      tresc: `W trójkącie prostokątnym kąty ostre mają 30° i 60°, a krótsza przyprostokątna ma ${m} cm. Jaką długość ma dłuższa przyprostokątna?`,
      poprawna: dobra,
      dystraktory: trzyRozne(los, dobra, [{ tekst: `${2 * m} cm`, wartosc: `${2 * m}|cm` }, pierwJedn(m, 2, 'cm'), pierwJedn(2 * m, 3, 'cm'), pierwJedn(m, 5, 'cm')], (i) => pierwJedn(m + i, 3, 'cm')),
      omowienie: `Przeciwprostokątna jest dwa razy dłuższa od krótszej przyprostokątnej: 2 · ${m} = ${2 * m} cm. Z twierdzenia Pitagorasa druga przyprostokątna ma √(${2 * m}² − ${m}²) = √${3 * kw(m)} = ${m}√3 cm. Odpowiedź: ${dobra.tekst}.`,
    };
  }
  if (typ === 'dwa-trojkaty') {
    const [h, pary] = los.wybierz(WYSOKOSCI);
    const [[x, c1], [y, c2]] = los.tasuj(pary).slice(0, 2);
    const pytaj = los.wybierz(['bok', 'pole']);
    const AB = x + y;
    return liczba(los, id(h, c1, c2, pytaj), `W trójkącie ABC bok AC ma ${c1} cm, a bok BC ma ${c2} cm. Wysokość CD opuszczona na bok AB ma ${h} cm, a punkt D leży między punktami A i B. ${pytaj === 'bok' ? 'Jaką długość ma bok AB?' : 'Ile wynosi pole trójkąta ABC?'}`,
      pytaj === 'bok' ? AB : u(AB * h, 2), pytaj === 'bok' ? 'cm' : 'cm²',
      pytaj === 'bok' ? [Math.abs(x - y), c1 + c2 - h, h + x, c1 + c2] : [AB * h, u(Math.abs(x - y) * h, 2), u((c1 + c2) * h, 2), u(c1 * c2, 2)],
      `Trójkąty ACD i BCD są prostokątne. AD = √(${c1}² − ${h}²) = √${kw(c1) - kw(h)} = ${x} cm oraz DB = √(${c2}² − ${h}²) = √${kw(c2) - kw(h)} = ${y} cm. Zatem AB = ${x} + ${y} = ${AB} cm.${pytaj === 'pole' ? ` Pole: ${AB} · ${h} : 2 = ${dz(u(AB * h, 2))} cm².` : ''}`);
  }
  if (typ === 'pole-rownobocznego') {
    const m = los.calkowita(2, 12);
    const dobra = pierwJedn(kw(m), 3, 'cm²');
    return {
      klucz: id(m),
      tresc: `Trójkąt równoboczny ma bok ${2 * m} cm. Ile wynosi jego pole?`,
      poprawna: dobra,
      dystraktory: trzyRozne(los, dobra, [pierwJedn(kw(2 * m), 3, 'cm²'), { tekst: `${kw(m)} cm²`, wartosc: `${kw(m)}|cm²` }, pierwJedn(2 * kw(m), 3, 'cm²'), pierwJedn(kw(m), 2, 'cm²')], (i) => pierwJedn(kw(m) + i, 3, 'cm²')),
      omowienie: `Wysokość to √(${2 * m}² − ${m}²) = ${m}√3 cm. Pole: ${2 * m} · ${m}√3 : 2 = ${kw(m)}√3 cm². Odpowiedź: ${dobra.tekst}.`,
    };
  }
  const m = los.calkowita(2, 15);
  return liczba(los, id(m, 'o'), `Wysokość trójkąta równobocznego ma ${m}√3 cm. Jaki obwód ma ten trójkąt?`, 6 * m, 'cm', [3 * m, 2 * m, 3 * m * 2 + m, 9 * m],
    `Wysokość trójkąta równobocznego o boku a ma długość (a/2)√3. Z (a/2)√3 = ${m}√3 mamy a : 2 = ${m}, więc a = ${2 * m} cm. Obwód: 3 · ${2 * m} = ${6 * m} cm.`);
});

// --- Własności trójkątów ---

const TRZY_KATY = [[1, 2, 3], [2, 3, 4], [1, 1, 2], [2, 3, 5], [3, 4, 5], [1, 4, 5], [2, 2, 5], [1, 2, 6], [3, 4, 8], [2, 5, 5]];

const trojkaty = g('wlasnosci-trojkatow', 'kl5.trojkaty', [
  ['kat-zewnetrzny', 'rownoramienny-kat', 'trzy-katy'],
  ['nierownosc-zakres', 'trzy-katy', 'obwod-rownoramiennego', 'kat-zewnetrzny'],
  ['obwod-rownoramiennego', 'srodkowa-przeciwprostokatnej', 'wysokosc-na-przeciwprostokatna', 'nierownosc-zakres'],
], (los, poziom, typ, id) => {
  const t = los.wybierz(NAZWY);
  const [A, B, C] = t;
  if (typ === 'kat-zewnetrzny') {
    const [a, b] = [los.calkowita(25, 80), los.calkowita(25, 80)];
    return liczba(los, id(t, a, b), `W trójkącie ${A}${B}${C} kąt przy wierzchołku ${A} ma ${a}°, a kąt przy wierzchołku ${B} ma ${b}°. Jaką miarę ma kąt zewnętrzny tego trójkąta przy wierzchołku ${C}?`, a + b, '°',
      [180 - a - b, 180 - a, 360 - a - b, a],
      `Kąt zewnętrzny jest przyległy do kąta ${A}${C}${B}, który ma 180° − ${a}° − ${b}° = ${180 - a - b}°. Zatem kąt zewnętrzny ma 180° − ${180 - a - b}° = ${a + b}°, czyli tyle, ile suma dwóch pozostałych kątów trójkąta.`);
  }
  if (typ === 'rownoramienny-kat') {
    const wierzcholek = los.wybierz([true, false]);
    if (wierzcholek) {
      const w = 2 * los.calkowita(10, 80);
      return liczba(los, id(t, w), `W trójkącie równoramiennym ${A}${B}${C} (${A}${C} = ${B}${C}) kąt przy wierzchołku ${C} ma ${w}°. Jaką miarę ma kąt przy wierzchołku ${A}?`, (180 - w) / 2, '°',
        [180 - w, w / 2, 180 - 2 * w, 90 - w],
        `Kąty przy podstawie ${A}${B} są równe, a razem z kątem przy ${C} dają 180°. Zatem każdy z nich ma (180° − ${w}°) : 2 = ${(180 - w) / 2}°.`);
    }
    const p = los.calkowita(25, 80);
    return liczba(los, id(t, p, 'p'), `W trójkącie równoramiennym ${A}${B}${C} (${A}${C} = ${B}${C}) kąt przy wierzchołku ${A} ma ${p}°. Jaką miarę ma kąt przy wierzchołku ${C}?`, 180 - 2 * p, '°',
      [180 - p, p, 90 - p, 2 * p],
      `Kąty przy podstawie są równe, więc kąt przy ${B} też ma ${p}°. Kąt przy ${C}: 180° − ${p}° − ${p}° = ${180 - 2 * p}°.`);
  }
  if (typ === 'trzy-katy') {
    const [p, q, r] = TRZY_KATY[los.calkowita(0, TRZY_KATY.length - 1)];
    const jedna = 180 / (p + q + r);
    const najwiekszy = los.wybierz([true, false]);
    const w = jedna * (najwiekszy ? Math.max(p, q, r) : Math.min(p, q, r));
    return liczba(los, id(t, p, q, r, najwiekszy), `Miary kątów trójkąta ${A}${B}${C} są w stosunku ${p} : ${q} : ${r}. Jaką miarę ma ${najwiekszy ? 'największy' : 'najmniejszy'} kąt tego trójkąta?`, w, '°',
      [jedna, 180 - w, 90, w + jedna],
      `Suma kątów trójkąta to 180°. Części jest ${p} + ${q} + ${r} = ${p + q + r}, więc jedna część to 180° : ${p + q + r} = ${jedna}°. ${najwiekszy ? 'Największy' : 'Najmniejszy'} kąt ma ${najwiekszy ? Math.max(p, q, r) : Math.min(p, q, r)} ${najwiekszy ? 'takich części' : 'taką część'}: ${w}°.`);
  }
  if (typ === 'nierownosc-zakres') {
    const a = los.calkowita(3, 12);
    const b = a + los.calkowita(1, 8);
    const ile = los.wybierz([true, false]);
    return liczba(los, id(a, b, ile), `Dwa boki trójkąta mają ${a} cm i ${b} cm. ${ile ? 'Ile różnych całkowitych długości (w centymetrach) może mieć trzeci bok tego trójkąta?' : 'Jaka jest największa całkowita długość trzeciego boku tego trójkąta (w centymetrach)?'}`, ile ? 2 * a - 1 : a + b - 1, ile ? '' : 'cm',
      ile ? [2 * a, a + b - 1, b - a, 2 * a + 1] : [a + b, b - a, a + b - 2, b],
      `Trzeci bok c musi spełniać nierówność trójkąta: ${b} − ${a} < c < ${b} + ${a}, czyli ${b - a} < c < ${a + b}. ${ile ? `Całkowite długości to ${b - a + 1}, …, ${a + b - 1}, a więc ${2 * a - 1} wartości` : `Największa liczba całkowita spełniająca nierówność to ${a + b - 1}`}.`);
  }
  if (typ === 'obwod-rownoramiennego') {
    const p = los.calkowita(2, 12);
    const q = 2 * p + los.calkowita(1, 15);
    return liczba(los, id(p, q), `Dwa boki trójkąta równoramiennego mają ${p} cm i ${q} cm. Jaki obwód ma ten trójkąt?`, p + 2 * q, 'cm',
      [2 * p + q, p + q, 2 * (p + q), 3 * q],
      `Ramiona są równe, więc równe są dwa boki. Gdyby ramiona miały ${p} cm, boki ${p}, ${p}, ${q} nie utworzyłyby trójkąta, bo ${p} + ${p} = ${2 * p} < ${q}. Zatem ramiona mają ${q} cm, a obwód to ${p} + ${q} + ${q} = ${p + 2 * q} cm.`);
  }
  if (typ === 'srodkowa-przeciwprostokatnej') {
    const m = los.calkowita(2, 25);
    const [a, b, c] = TROJKI[los.calkowita(0, 7)];
    const k = los.calkowita(1, 3);
    const wariant = los.wybierz(['przeciwprostokatna', 'srodkowa']);
    if (wariant === 'przeciwprostokatna') {
      return liczba(los, id(m, wariant), `Środkowa trójkąta prostokątnego poprowadzona z wierzchołka kąta prostego ma ${m} cm. Ile centymetrów ma przeciwprostokątna tego trójkąta?`, 2 * m, 'cm', [m, u(m, 2), 4 * m, m + 2],
        `Środek przeciwprostokątnej jest jednakowo oddalony od wszystkich wierzchołków (jest środkiem okręgu opisanego), więc środkowa z wierzchołka kąta prostego to połowa przeciwprostokątnej: ${m} · 2 = ${2 * m} cm.`);
    }
    return liczba(los, id(a * k, b * k, wariant), `Trójkąt prostokątny ma przyprostokątne ${a * k} cm i ${b * k} cm. Jaką długość ma środkowa poprowadzona z wierzchołka kąta prostego?`, u(c * k, 2), 'cm',
      [c * k, a * k, u(a * k + b * k, 2), u(c * k, 4)],
      `Przeciwprostokątna ma √(${kw(a * k)} + ${kw(b * k)}) = ${c * k} cm. Środkowa poprowadzona z wierzchołka kąta prostego jest równa połowie przeciwprostokątnej: ${c * k} : 2 = ${dz(u(c * k, 2))} cm.`);
  }
  // wysokosc-na-przeciwprostokatna
  const [a, b, c] = los.wybierz(TROJKI.filter(([, , z]) => z % 5 === 0));
  const k = los.calkowita(1, 2);
  return liczba(los, id(a * k, b * k), `Trójkąt prostokątny ma przyprostokątne ${a * k} cm i ${b * k} cm. Jaką długość ma wysokość opuszczona na przeciwprostokątną?`, u(a * k * b * k, c * k), 'cm',
    [u(a * k + b * k, 2), u(a * k * b * k, 2), c * k, u(a * k * b * k, a * k + b * k)],
    `Przeciwprostokątna ma √(${kw(a * k)} + ${kw(b * k)}) = ${c * k} cm. Pole trójkąta liczymy na dwa sposoby: ${a * k} · ${b * k} : 2 = ${c * k} · h : 2. Stąd h = ${a * k * b * k} : ${c * k} = ${dz(u(a * k * b * k, c * k))} cm.`);
});

// --- Własności czworokątów ---

const PRAWDA = [
  'Każdy kwadrat jest rombem.', 'Każdy kwadrat jest prostokątem.', 'Każdy romb jest równoległobokiem.', 'Każdy prostokąt jest równoległobokiem.',
  'Przekątne rombu są prostopadłe.', 'Przekątne równoległoboku przecinają się w połowie.', 'Trapez równoramienny ma dwa równe kąty przy każdej podstawie.',
];
const FALSZ = [
  'Każdy romb jest kwadratem.', 'Każdy prostokąt jest rombem.', 'Przekątne równoległoboku są równe.', 'Każdy trapez jest równoległobokiem.',
  'Przekątne prostokąta są prostopadłe.', 'Każdy równoległobok ma oś symetrii.', 'Każdy czworokąt o prostopadłych przekątnych jest rombem.',
];
const WYJASNIENIE = {
  'Każdy kwadrat jest rombem.': 'Kwadrat ma wszystkie boki równe, a to jest własność rombu.',
  'Każdy kwadrat jest prostokątem.': 'Kwadrat ma cztery kąty proste, a to jest własność prostokąta.',
  'Każdy romb jest równoległobokiem.': 'Romb ma przeciwległe boki równoległe, więc jest równoległobokiem.',
  'Każdy prostokąt jest równoległobokiem.': 'Prostokąt ma przeciwległe boki równoległe, więc jest równoległobokiem.',
  'Przekątne rombu są prostopadłe.': 'W rombie przekątne przecinają się pod kątem prostym – to znana własność rombu.',
  'Przekątne równoległoboku przecinają się w połowie.': 'Przekątne równoległoboku dzielą się na połowy w punkcie przecięcia.',
  'Trapez równoramienny ma dwa równe kąty przy każdej podstawie.': 'W trapezie równoramiennym kąty przy tej samej podstawie są równe.',
};
// Kontrprzykłady do zdań fałszywych.
const FALSZ_WYJASNIENIE = {
  'Każdy romb jest kwadratem.': 'romb o kącie 60° ma równe boki, ale nie ma kątów prostych',
  'Każdy prostokąt jest rombem.': 'prostokąt o bokach 2 cm i 3 cm nie ma wszystkich boków równych',
  'Przekątne równoległoboku są równe.': 'w równoległoboku niebędącym prostokątem przekątne mają różne długości',
  'Każdy trapez jest równoległobokiem.': 'trapez może mieć drugą parę boków nierównoległych, a wtedy nie jest równoległobokiem',
  'Przekątne prostokąta są prostopadłe.': 'w prostokącie niebędącym kwadratem przekątne są równe, ale nie są prostopadłe',
  'Każdy równoległobok ma oś symetrii.': 'równoległobok niebędący prostokątem ani rombem ma tylko środek symetrii',
  'Każdy czworokąt o prostopadłych przekątnych jest rombem.': 'deltoid o prostopadłych przekątnych nie ma wszystkich boków równych',
};

const czworokaty = g('wlasnosci-czworokatow', 'kl5.czworokaty', [
  ['kat-rownoleglobok', 'suma-katow', 'przekatne-polowa'],
  ['romb-kat', 'trapez-rownoramienny', 'ktora-prawdziwa', 'przekatne-polowa'],
  ['prostokat-przekatne', 'ktora-prawdziwa', 'wysokosci-rownoleglobok', 'dwusieczna-rownoleglobok'],
], (los, poziom, typ, id) => {
  if (typ === 'kat-rownoleglobok') {
    const a = los.calkowita(35, 85);
    const ostry = los.wybierz([true, false]);
    const dane = ostry ? a : 180 - a;
    return liczba(los, id(dane, ostry), `W równoległoboku ABCD kąt przy wierzchołku A ma ${dane}°. Jaką miarę ma kąt przy wierzchołku B?`, 180 - dane, '°', [dane, 90, 360 - dane, 180 - dane - 10],
      `Kąty przy sąsiednich wierzchołkach równoległoboku są jednostronne wewnętrzne i dają razem 180°. Kąt przy B: 180° − ${dane}° = ${180 - dane}°.`);
  }
  if (typ === 'suma-katow') {
    const [a, b, c] = [los.calkowita(40, 110), los.calkowita(40, 110), los.calkowita(40, 110)];
    if (a + b + c >= 330) return null;
    return liczba(los, id(a, b, c), `W czworokącie ABCD kąty przy wierzchołkach A, B i C mają miary ${a}°, ${b}° i ${c}°. Jaką miarę ma kąt przy wierzchołku D?`, 360 - a - b - c, '°',
      [a + b + c, 360 - a - b, 180 - c, Math.abs(180 - a - b - c) + 10],
      `Suma kątów czworokąta wynosi 360°. Kąt przy D: 360° − ${a}° − ${b}° − ${c}° = ${360 - a - b - c}°.`);
  }
  if (typ === 'przekatne-polowa') {
    const [s, t] = [los.calkowita(3, 20), los.calkowita(3, 20)];
    return liczba(los, id(s, t), `Przekątne równoległoboku ABCD przecinają się w punkcie S, przy czym AS = ${s} cm i BS = ${t} cm. Ile wynosi suma długości obu przekątnych?`, 2 * (s + t), 'cm', [s + t, 4 * (s + t), 2 * s, s * t],
      `Przekątne równoległoboku dzielą się na połowy, więc AC = 2 · ${s} = ${2 * s} cm i BD = 2 · ${t} = ${2 * t} cm. Razem: ${2 * s} + ${2 * t} = ${2 * (s + t)} cm.`);
  }
  if (typ === 'romb-kat') {
    const a = 2 * los.calkowita(15, 40);
    return liczba(los, id(a), `W rombie ABCD kąt ostry przy wierzchołku A ma ${a}°. Jaką miarę ma kąt BAC, czyli kąt między bokiem AB a przekątną AC?`, a / 2, '°', [a, 90 - a / 2, 180 - a, 2 * a],
      `Przekątna rombu jest dwusieczną jego kąta, więc dzieli kąt ${a}° na dwa równe kąty: ${a}° : 2 = ${a / 2}°.`);
  }
  if (typ === 'trapez-rownoramienny') {
    const a = los.calkowita(50, 85);
    return liczba(los, id(a), `W trapezie równoramiennym kąt przy dłuższej podstawie ma ${a}°. Jaką miarę ma kąt przy krótszej podstawie?`, 180 - a, '°', [a, 90 - a, 360 - 2 * a, 180 - 2 * a + 10],
      `Kąty przy ramieniu są jednostronne wewnętrzne, więc dają razem 180°. Kąt przy krótszej podstawie: 180° − ${a}° = ${180 - a}°.`);
  }
  if (typ === 'ktora-prawdziwa') {
    const szukam = los.wybierz([true, false]);
    const dobra = los.wybierz(szukam ? PRAWDA : FALSZ);
    const pula = los.tasuj(szukam ? FALSZ : PRAWDA).slice(0, 3);
    return wybor(los, id(dobra, szukam), `Które zdanie o czworokątach jest ${szukam ? 'prawdziwe' : 'fałszywe'}?`, dobra, [dobra, ...pula],
      szukam ? WYJASNIENIE[dobra] : `Zdanie „${dobra}” jest fałszywe: ${FALSZ_WYJASNIENIE[dobra] ?? 'nie wynika z własności czworokątów'}. Pozostałe zdania są prawdziwe.`);
  }
  if (typ === 'prostokat-przekatne') {
    const a = los.calkowita(15, 40);
    return liczba(los, id(a), `Przekątna prostokąta tworzy z krótszym bokiem kąt ostry ${90 - a}°. Jaką miarę ma kąt ostry, pod którym przecinają się przekątne tego prostokąta?`, 2 * a, '°', [a, 180 - 2 * a, 90 - a, 90 - 2 * a],
      `Przekątne prostokąta są równe i dzielą się na połowy, więc trójkąt utworzony z krótszym bokiem jest równoramienny z kątami przy podstawie ${90 - a}°. Kąt między przekątnymi (naprzeciw krótszego boku): 180° − 2 · ${90 - a}° = ${2 * a}°.`);
  }
  if (typ === 'wysokosci-rownoleglobok') {
    const [p, q] = los.wybierz([[12, 10], [15, 9], [8, 6], [18, 12], [20, 15], [10, 4]]);
    const nww = (p * q) / nwd(p, q);
    const t = los.calkowita(1, 3);
    const [ha, hb] = [(nww * t) / p, (nww * t) / q];
    return liczba(los, id(p, q, t), `Boki równoległoboku mają długości ${p} cm i ${q} cm. Wysokość opuszczona na bok o długości ${p} cm ma ${ha} cm. Jaką długość ma wysokość opuszczona na bok o długości ${q} cm?`, hb, 'cm',
      [ha, u(ha * q, p), nww * t, ha + p - q],
      `Pole równoległoboku jest takie samo, niezależnie od wybranej podstawy: ${p} · ${ha} = ${p * ha} cm². Stąd szukana wysokość to ${p * ha} : ${q} = ${hb} cm.`);
  }
  // dwusieczna-rownoleglobok
  const wariant = los.wybierz(['kat', 'odcinek']);
  if (wariant === 'kat') {
    const a = 2 * los.calkowita(25, 40);
    return liczba(los, id(a, wariant), `W równoległoboku ABCD dwusieczna kąta A przecina bok BC w punkcie E. Kąt A ma ${a}°. Jaką miarę ma kąt AEB?`, a / 2, '°', [a, 180 - a / 2, 90 - a / 2, 180 - a],
      `Dwusieczna dzieli kąt A na dwa kąty po ${a / 2}°. Ponieważ AD ∥ BC, kąt AEB jest naprzemianległy do kąta EAD, więc ma ${a / 2}°.`);
  }
  const ab = los.calkowita(3, 12);
  const bc = ab + los.calkowita(2, 10);
  return liczba(los, id(ab, bc, wariant), `W równoległoboku ABCD boki mają długości AB = ${ab} cm i BC = ${bc} cm. Dwusieczna kąta A przecina bok BC w punkcie E. Jaką długość ma odcinek EC?`, bc - ab, 'cm', [ab, bc, bc + ab, u(bc - ab, 2)],
    `Kąt BEA jest równy kątowi EAD (kąty naprzemianległe), a ten jest równy kątowi BAE (dwusieczna). Trójkąt ABE ma więc dwa równe kąty i jest równoramienny: BE = AB = ${ab} cm. Stąd EC = BC − BE = ${bc} − ${ab} = ${bc - ab} cm.`);
});

// --- Uzasadnienia i proste dowody ---

const LITERY = 'ABCDEFGHKLMNPRTUWXYZ';
// Losowe oznaczenia punktów A, B, C, D, S; zwraca funkcję zamieniającą je w tekście
// (nazwa cechy BBB zostaje bez zmian). Ta sama funkcja musi objąć treść, odpowiedzi i omówienie.
function mapowanie(los) {
  const wybrane = los.tasuj([...LITERY]).slice(0, 5);
  const mapa = { A: wybrane[0], B: wybrane[1], C: wybrane[2], D: wybrane[3], S: wybrane[4] };
  return (tekst) => tekst.replace(/BBB/g, '\u0001').replace(/(?<![\p{L}])[ABCDS]{1,4}(?![\p{L}])/gu, (m) => [...m].map((c) => mapa[c]).join('')).replace(/\u0001/g, 'BBB');
}

const BBB = 'BBB (bok–bok–bok)';
const BKB = 'BKB (bok–kąt–bok)';
const KBK = 'KBK (kąt–bok–kąt)';
const ZADNA = 'żadna z cech przystawania nie ma tu zastosowania';
const CECHY = [BBB, BKB, KBK, ZADNA];

const PODSTAWY = [
  ['wierzcholkowe', 'Proste k i l przecinają się w punkcie S. Kąty α i β leżą naprzeciw siebie przy punkcie S, a ich ramiona są przedłużeniami ramion drugiego kąta. Krok dowodu: „Zatem α = β.”', 'Kąty wierzchołkowe są równe.'],
  ['przylegle', 'Kąty α i β mają wspólne ramię, a ich pozostałe ramiona leżą na jednej prostej. Krok dowodu: „Zatem α + β = 180°.”', 'Suma kątów przyległych wynosi 180°.'],
  ['naprzemianlegle', 'Proste a i b są równoległe, a prosta c przecina je w punktach P i Q. Kąty α i β leżą po przeciwnych stronach prostej c, między prostymi a i b. Krok dowodu: „Zatem α = β.”', 'Kąty naprzemianległe przy prostych równoległych są równe.'],
  ['suma', 'W trójkącie ABC kąty przy wierzchołkach A i B mają miary α i β. Krok dowodu: „Zatem kąt ACB = 180° − α − β.”', 'Suma kątów w trójkącie wynosi 180°.'],
  ['rownoramienny', 'Trójkąt ABC ma boki AC i BC równej długości. Krok dowodu: „Zatem kąt CAB = kąt CBA.”', 'Kąty przy podstawie trójkąta równoramiennego są równe.'],
  ['jednostronne', 'Proste a i b są równoległe, a prosta c przecina je w punktach P i Q. Kąty α i β leżą po tej samej stronie prostej c, między prostymi a i b. Krok dowodu: „Zatem α + β = 180°.”', 'Kąty jednostronne wewnętrzne przy prostych równoległych dają razem 180°.'],
];

const SCENARIUSZE_CECH = [
  ['Dowodzimy, że przekątne prostokąta ABCD są równe. Rozważamy trójkąty ABC i BAD: mają wspólny bok AB, boki BC i AD są równe (przeciwległe boki prostokąta), a kąty ABC i BAD są proste.', BKB,
    'Dwa boki (AB wspólny, BC = AD) i kąt między nimi (kąty proste przy A i B) wystarczają do cechy BKB.'],
  ['Dowodzimy, że przekątne równoległoboku ABCD przecinają się w połowie; S to punkt ich przecięcia. Rozważamy trójkąty ABS i CDS: boki AB i CD są równe, kąty BAS i DCS są równe (naprzemianległe), kąty ABS i CDS są równe (naprzemianległe).', KBK,
    'Równy bok AB = CD leży między parami równych kątów, więc stosujemy cechę KBK.'],
  ['Dowodzimy, że przekątna AC dzieli romb ABCD na dwa trójkąty przystające. Rozważamy trójkąty ABC i ADC: mają wspólny bok AC oraz AB = AD i BC = DC (boki rombu).', BBB,
    'Wszystkie trzy pary boków są równe (AC wspólny, AB = AD, BC = DC), więc stosujemy cechę BBB.'],
  ['Dowodzimy, że w trójkącie równoramiennym ABC (AC = BC) kąty przy podstawie są równe. Dwusieczna kąta C przecina bok AB w punkcie D. Rozważamy trójkąty ACD i BCD: bok CD jest wspólny, AC = BC, a kąty ACD i BCD są równe.', BKB,
    'Równe są dwa boki (CD wspólny, AC = BC) i kąt między nimi (kąty ACD i BCD), więc stosujemy cechę BKB.'],
];

const KONTRPRZYKLADY = [
  ['Każdy czworokąt o równych przekątnych jest prostokątem.', 'trapez równoramienny, który nie jest prostokątem',
    ['kwadrat', 'romb, który nie jest kwadratem', 'równoległobok, który nie jest prostokątem'], 'Przekątne trapezu równoramiennego są równe, a trapez taki nie ma czterech kątów prostych. Kwadrat i prostokąt nie obalają zdania, a romb i równoległobok mają różne przekątne.'],
  ['Każdy czworokąt o prostopadłych przekątnych jest rombem.', 'deltoid, który nie jest rombem',
    ['kwadrat', 'prostokąt, który nie jest kwadratem', 'trapez równoramienny, który nie jest prostokątem'], 'Deltoid ma prostopadłe przekątne, ale nie wszystkie boki są równe. Kwadrat jest rombem, a prostokąt i trapez równoramienny nie mają prostopadłych przekątnych.'],
  ['Każdy czworokąt, który ma parę boków równoległych, jest równoległobokiem.', 'trapez, który nie jest równoległobokiem',
    ['kwadrat', 'romb', 'prostokąt'], 'Trapez ma tylko jedną parę boków równoległych, więc nie jest równoległobokiem. Kwadrat, romb i prostokąt są równoległobokami.'],
  ['Każdy trójkąt równoramienny jest równoboczny.', 'trójkąt o bokach 5 cm, 5 cm i 8 cm',
    ['trójkąt o bokach 6 cm, 6 cm i 6 cm', 'trójkąt o bokach 3 cm, 4 cm i 5 cm', 'trójkąt prostokątny o bokach 6 cm, 8 cm i 10 cm'], 'Trójkąt 5, 5, 8 jest równoramienny, ale nie ma wszystkich boków równych. Pozostałe przykłady albo są równoboczne, albo nie są równoramienne.'],
  ['Każdy czworokąt, w którym dwa boki są równe, jest równoległobokiem.', 'trapez równoramienny, który nie jest równoległobokiem',
    ['kwadrat', 'prostokąt', 'romb'], 'W trapezie równoramiennym ramiona są równe, ale podstawy nie, więc nie jest równoległobokiem. W kwadracie, prostokącie i rombie wszystkie przeciwległe boki są równe.'],
];

const DOWODY = [
  {
    teza: 'Suma kątów w czworokącie ABCD wynosi 360°.',
    kroki: ['Przekątna AC dzieli czworokąt ABCD na trójkąty ABC i ACD.', 'Suma kątów w każdym z tych trójkątów wynosi 180°.',
      'Kąty obu trójkątów razem tworzą wszystkie kąty czworokąta, więc dodajemy: 180° + 180°.', 'Zatem suma kątów czworokąta ABCD wynosi 360°.'],
    zle: ['Kąty czworokąta są równe kątom jednego z trójkątów.', 'Przekątna AC jest dwusieczną kąta A, więc kąty trójkątów są równe.', 'Czworokąt ABCD jest równoległobokiem, więc jego przeciwległe kąty są równe.'],
    luka: 2,
  },
  {
    teza: 'Kąt zewnętrzny trójkąta ABC przy wierzchołku C jest równy sumie kątów przy wierzchołkach A i B.',
    kroki: ['Kąt zewnętrzny δ jest przyległy do kąta ACB, więc δ = 180° − kąt ACB.', 'Suma kątów trójkąta: kąt A + kąt B + kąt ACB = 180°, więc kąt A + kąt B = 180° − kąt ACB.',
      'Zatem δ = kąt A + kąt B.'],
    zle: ['Kąty A i B są równe, bo trójkąt jest równoramienny.', 'Kąt ACB ma 90°, więc kąt A + kąt B = 90°.', 'Kąt zewnętrzny jest równy kątowi ACB, bo są wierzchołkowe.'],
    luka: 1,
    wymienne: [0, 1],
  },
  {
    teza: 'Przekątne równoległoboku ABCD przecinają się w połowie (S to punkt ich przecięcia).',
    kroki: ['W równoległoboku AB = CD (przeciwległe boki).', 'Kąty BAS i DCS oraz kąty ABS i CDS są naprzemianległe przy prostych równoległych, więc są parami równe.',
      'Trójkąty ABS i CDS są przystające na mocy cechy KBK.', 'Z przystawania wynika AS = CS oraz BS = DS.'],
    zle: ['Trójkąty ABS i CDS są przystające na mocy cechy BBB.', 'Trójkąty ABS i CDS są przystające na mocy cechy KKK (równe kąty).', 'Trójkąty ABS i CDS są przystające, bo mają równe pola.'],
    luka: 2,
    wymienne: [0, 1],
  },
  {
    teza: 'W trójkącie równoramiennym ABC (AC = BC) kąty przy podstawie są równe.',
    kroki: ['Prowadzimy dwusieczną kąta C, która przecina bok AB w punkcie D.', 'Trójkąty ACD i BCD są przystające na mocy cechy BKB: AC = BC, bok CD jest wspólny, kąt ACD = kąt BCD.',
      'Z przystawania trójkątów wynika, że kąt CAD = kąt CBD.'],
    zle: ['Trójkąty ACD i BCD są przystające, bo kąt ADC = kąt BDC = 90°.', 'Trójkąty ACD i BCD są przystające na mocy cechy KKK.', 'Kąt CAD i kąt CBD są wierzchołkowe, więc są równe.'],
    luka: 1,
  },
];

const BLEDY = [
  {
    teza: 'W trójkącie równoramiennym ABC (AC = BC) kąty przy podstawie są równe.',
    kroki: ['Prowadzimy dwusieczną kąta C, która przecina bok AB w punkcie D.', 'Trójkąty ACD i BCD są przystające na mocy cechy KKK, bo mają równe kąty.', 'Z przystawania trójkątów wynika, że kąt CAD = kąt CBD.'],
    zly: 2, nic: true,
    dlaczego: 'Równość kątów (KKK) nie jest cechą przystawania trójkątów: trójkąty o równych kątach mogą mieć różne rozmiary. Poprawnie stosujemy cechę BKB, bo AC = BC, CD jest wspólnym bokiem, a kąty ACD i BCD są równe.',
  },
  {
    teza: 'Suma kątów w czworokącie ABCD wynosi 360°.',
    kroki: ['Przekątna AC dzieli czworokąt na dwa trójkąty.', 'W każdym trójkącie suma kątów wynosi 180°.', 'Dwa trójkąty mają razem 6 kątów, więc każdy z nich ma 60°, a suma wynosi 6 · 60° = 360°.', 'Zatem suma kątów czworokąta wynosi 360°.'],
    zly: 3, nic: false,
    dlaczego: 'Kąty trójkąta nie muszą być równe, więc nie wolno przyjmować, że każdy ma 60°. Wystarczy dodać sumy kątów obu trójkątów: 180° + 180° = 360°.',
  },
  {
    teza: 'Przekątne równoległoboku ABCD są równe.',
    kroki: ['Rozważamy trójkąty ABD i BAC.', 'Bok AB jest wspólny, a AD = BC (przeciwległe boki równoległoboku).', 'Trójkąty ABD i BAC są przystające na mocy cechy BBB, bo trzecie boki BD i AC też są równe.', 'Zatem AC = BD.'],
    zly: 3, nic: false,
    dlaczego: 'W kroku 3 przyjęto za prawdziwe to, co chcemy wykazać (równość BD = AC), czyli popełniono błąd „błędnego koła”. Ponadto teza jest fałszywa: przekątne równoległoboku niebędącego prostokątem mają różne długości.',
  },
  {
    teza: 'Kąt zewnętrzny trójkąta ABC przy wierzchołku C jest równy sumie kątów przy wierzchołkach A i B.',
    kroki: ['Kąt zewnętrzny δ jest przyległy do kąta ACB, więc δ = 180° − kąt ACB.', 'Suma kątów trójkąta jest równa 360°, więc kąt A + kąt B = 360° − kąt ACB.', 'Zatem δ = kąt A + kąt B.'],
    zly: 2, nic: true,
    dlaczego: 'Suma kątów trójkąta wynosi 180°, a nie 360°. Poprawnie: kąt A + kąt B = 180° − kąt ACB, czyli δ = kąt A + kąt B.',
  },
];

const dowody = g('dowody', 'kl8.dowody', [
  ['uzasadnienie-kata', 'cecha-w-dowodzie', 'kontrprzyklad'],
  ['luka-w-dowodzie', 'kolejnosc-krokow', 'wystarczajace-dane', 'cecha-w-dowodzie'],
  ['blad-w-dowodzie', 'przyklad-nie-dowod', 'dowod-pitagorasa', 'luka-w-dowodzie'],
], (los, poziom, typ, id) => {
  const m = mapowanie(los);
  if (typ === 'uzasadnienie-kata') {
    const [nazwa, opis, dobra] = los.wybierz(PODSTAWY);
    const sytuacja = { wierzcholkowe: 'kąty wierzchołkowe', przylegle: 'kąty przyległe', naprzemianlegle: 'kąty naprzemianległe przy prostych równoległych', suma: 'trójkąt, w którym znamy dwa kąty',
      rownoramienny: 'trójkąt równoramienny', jednostronne: 'kąty jednostronne wewnętrzne przy prostych równoległych' }[nazwa];
    return wybor(los, id(nazwa), `${opis} Jaka własność uzasadnia ten krok?`, dobra, PODSTAWY.map((p) => p[2]),
      `Opisana sytuacja to: ${sytuacja}. Ten krok uzasadnia więc własność: ${dobra}`);
  }
  if (typ === 'cecha-w-dowodzie') {
    const i = los.calkowita(0, SCENARIUSZE_CECH.length - 1);
    const [opis, cecha, wyjasnienie] = SCENARIUSZE_CECH[i];
    return wybor(los, id(i, 'c'), `${m(opis)} Która cecha przystawania trójkątów uzasadnia ich przystawanie?`, cecha, CECHY, m(wyjasnienie));
  }
  if (typ === 'kontrprzyklad') {
    const [teza, dobra, zle, wyjasnienie] = los.wybierz(KONTRPRZYKLADY);
    return wybor(los, id(teza), `Uczeń twierdzi: „${teza}” Który przykład pokazuje, że to zdanie jest fałszywe?`, dobra, [dobra, ...zle], wyjasnienie);
  }
  if (typ === 'luka-w-dowodzie') {
    const d = los.wybierz(DOWODY);
    const kroki = d.kroki.map((k, j) => (j === d.luka ? `${j + 1}. …………` : `${j + 1}. ${m(k)}`)).join(' ');
    return wybor(los, id(d.teza, 'l'), `Dowodzimy: ${m(d.teza)} ${kroki} Który zapis należy wstawić w miejsce kropek?`, m(d.kroki[d.luka]), [d.kroki[d.luka], ...d.zle].map(m),
      `W kroku ${d.luka + 1} trzeba wstawić uzasadnienie, które wynika z poprzednich kroków i prowadzi do następnego: ${m(d.kroki[d.luka])}`);
  }
  if (typ === 'kolejnosc-krokow') {
    const d = los.wybierz(DOWODY);
    const n = d.kroki.length;
    const kolejnosc = los.tasuj([...Array(n).keys()]);
    const litera = (j) => 'abcd'[j];
    const wzor = [...Array(n).keys()].map((krok) => litera(kolejnosc.indexOf(krok)));
    const poprawna = wzor.join(', ');
    // Wszystkie inne kolejności, z początkiem lub końcem zgodnym z wzorem najpierw (najbardziej przekonujące błędy).
    const permutacje = (t) => (t.length < 2 ? [t] : t.flatMap((x, i) => permutacje([...t.slice(0, i), ...t.slice(i + 1)]).map((r) => [x, ...r])));
    // Przesłanki, których kolejność nie ma znaczenia (d.wymienne), dają równie poprawny dowód – nie mogą być błędnymi odpowiedziami.
    const wymienne = d.wymienne ?? [];
    const kanon = (litery) => litery.map((l) => kolejnosc['abcd'.indexOf(l)]).map((krok) => (wymienne.includes(krok) ? -1 : krok)).join();
    const zle = permutacje([...wzor]).filter((t) => kanon(t) !== kanon(wzor)).map((t) => t.join(', '))
      .sort((x, y) => Number(y[0] === poprawna[0]) - Number(x[0] === poprawna[0]));
    const lista = kolejnosc.map((krok, j) => `(${litera(j)}) ${m(d.kroki[krok])}`).join(' ');
    return wybor(los, id(d.teza, kolejnosc.join('')), `Dowodzimy: ${m(d.teza)} Kroki dowodu podano w przypadkowej kolejności. ${lista} W jakiej kolejności należy je ułożyć, aby otrzymać poprawny dowód?`, poprawna, [poprawna, ...zle],
      `Dowód zaczynamy od kroku wprowadzającego (${m(d.kroki[0]).replace(/\.$/, '')}), a kończymy wnioskiem (${m(d.kroki[n - 1]).replace(/\.$/, '')}). Każdy krok korzysta z poprzednich, więc poprawna kolejność to: ${poprawna}.`);
  }
  if (typ === 'wystarczajace-dane') {
    const dobre = ['Przekątne czworokąta przecinają się w punkcie, który jest środkiem każdej z nich.', 'Dwa boki przeciwległe czworokąta są równe i równoległe.', 'Obie pary boków przeciwległych czworokąta są równe.'];
    const zle = ['Przekątne czworokąta są równe.', 'Dwa boki czworokąta są równe.', 'Przekątne czworokąta są prostopadłe.', 'Dwa przeciwległe kąty czworokąta są proste.', 'Dwie pary sąsiednich boków czworokąta są równe.'];
    const dobra = los.wybierz(dobre);
    return wybor(los, id(dobra), 'Która informacja o czworokącie wystarcza, aby uzasadnić, że jest on równoległobokiem?', dobra, [dobra, ...los.tasuj(zle).slice(0, 3)],
      `Wystarcza informacja: „${dobra}” – to znany warunek wystarczający na równoległobok. Pozostałe informacje spełniają też czworokąty niebędące równoległobokami (np. trapez równoramienny ma równe przekątne, a deltoid ma prostopadłe przekątne i dwie pary równych sąsiednich boków).`);
  }
  if (typ === 'blad-w-dowodzie') {
    const d = los.wybierz(BLEDY);
    const opcje = d.kroki.map((_, j) => `Krok ${j + 1}`);
    const pula = d.nic ? [...opcje, 'W dowodzie nie ma błędu'] : opcje;
    return wybor(los, id(d.teza, 'b'), `Uczeń przeprowadził dowód: ${m(d.teza)} ${d.kroki.map((k, j) => `${j + 1}. ${m(k)}`).join(' ')} W którym kroku występuje błąd?`, `Krok ${d.zly}`, pula, m(d.dlaczego));
  }
  if (typ === 'przyklad-nie-dowod') {
    const [a, b, c] = TROJKI[los.calkowita(0, TROJKI.length - 1)];
    const dobra = 'Sprawdzenie jednego trójkąta nie jest dowodem; dowód musi dotyczyć dowolnego trójkąta prostokątnego.';
    return wybor(los, id(a, b, c), `Uczeń sprawdził, że dla trójkąta o bokach ${a} cm, ${b} cm i ${c} cm zachodzi równość ${a}² + ${b}² = ${c}² (${kw(a)} + ${kw(b)} = ${kw(c)}), i uznał to za dowód twierdzenia Pitagorasa. Który komentarz jest poprawny?`, dobra,
      [dobra, 'Dowód jest poprawny, bo równość jest prawdziwa.', 'Dowód jest poprawny, bo boki tego trójkąta są liczbami całkowitymi.', 'Dowód stanie się poprawny, gdy uczeń sprawdzi jeszcze jeden trójkąt.'],
      'Twierdzenie dotyczy wszystkich trójkątów prostokątnych. Sprawdzenie jednego przykładu (a nawet kilku) nie wykazuje, że zachodzi ono zawsze, więc nie jest dowodem.');
  }
  // dowod-pitagorasa
  const [x, y, z] = los.wybierz([['a', 'b', 'c'], ['p', 'q', 'r'], ['x', 'y', 'z']]);
  const wariant = los.wybierz(['rownanie', 'wniosek']);
  const opis = `W dowodzie twierdzenia Pitagorasa rozważamy kwadrat o boku ${x} + ${y}. W jego wnętrzu ułożono cztery przystające trójkąty prostokątne o przyprostokątnych ${x}, ${y} i przeciwprostokątnej ${z}; w środku powstaje kwadrat o boku ${z}.`;
  if (wariant === 'rownanie') {
    const dobra = `(${x} + ${y})² = ${z}² + 4 · (${x}${y} : 2)`;
    return wybor(los, id(x, wariant), `${opis} Które równanie wynika z porównania pola dużego kwadratu z sumą pól jego części?`, dobra,
      [dobra, `(${x} + ${y})² = ${z}² + 4 · ${x}${y}`, `${x} + ${y} = ${z} + 4 · (${x}${y} : 2)`, `(${x} + ${y})² = ${z}² + ${x}${y} : 2`],
      `Pole dużego kwadratu to (${x} + ${y})². Składa się z kwadratu o polu ${z}² i czterech trójkątów prostokątnych, każdy o polu ${x}${y} : 2. Stąd (${x} + ${y})² = ${z}² + 4 · (${x}${y} : 2).`);
  }
  const dobra = `${x}² + ${y}² = ${z}²`;
  return wybor(los, id(x, wariant), `${opis} Z równania (${x} + ${y})² = ${z}² + 4 · (${x}${y} : 2) po rozwinięciu nawiasu i redukcji wyrazów podobnych otrzymujemy:`, dobra,
    [dobra, `${x} + ${y} = ${z}`, `${x}² − ${y}² = ${z}²`, `${x}² + ${y}² = 2${z}²`],
    `Lewa strona: (${x} + ${y})² = ${x}² + 2${x}${y} + ${y}². Prawa strona: ${z}² + 4 · (${x}${y} : 2) = ${z}² + 2${x}${y}. Odejmujemy 2${x}${y} od obu stron i dostajemy ${x}² + ${y}² = ${z}².`);
});

export default [pitagoras, trojkaty, czworokaty, dowody];
