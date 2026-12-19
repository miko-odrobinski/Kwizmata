// Klasa V – pola trójkąta i czworokątów oraz jednostki pola.

import { generator, lb, dz, u, trzy, zJednostka, rosnaco, rozne } from './pomoc.js';

const g = (nazwa, generuj) => generator(`kl5.pola.${nazwa}`, 'pola', `kl5.${nazwa}`, generuj);

// Wynik z jednostką; "bledy" to typowe pomyłki.
const wynik = (los, klucz, tresc, w, jednostka, bledy, opis) => {
  const jako = (x) => zJednostka(x, jednostka);
  return {
    klucz,
    tresc,
    poprawna: jako(w),
    dystraktory: trzy(los, w, bledy, jako),
    omowienie: `${opis} Odpowiedź: ${lb(w)} ${jednostka}.`,
  };
};

const jednostkaDl = (los, poziom) => los.wybierz(poziom === 1 ? ['cm'] : ['cm', 'dm', 'm', 'mm']);

// Pary jednostek długości do zadań wymagających zamiany (1 : 10).
const PARY_DL = [['dm', 'cm'], ['m', 'dm'], ['cm', 'mm']];
const zamiana = (dlugosci, duza, mala) => dlugosci.map((x) => `${x} ${duza} = ${10 * x} ${mala}`).join(' i ');

// --- Równoległobok i romb ---

const rownoleglobok = g('pole-rownolegloboku', (los, poziom) => {
  const typ = los.wybierz([
    ['rownoleglobok', 'romb-bok'],
    ['przekatne', 'wysokosc', 'rozne-jednostki'],
    ['przekatna', 'dwie-wysokosci', 'obwod-rombu'],
  ][poziom - 1]);
  const j = jednostkaDl(los, poziom);
  const klucz = (dane) => `kl5.pole-rownolegloboku:${typ}:${dane}:${j}`;
  const max = [12, 30, 40][poziom - 1];
  const a = los.calkowita(4, max);
  const h = los.calkowita(2, a - 1);

  if (typ === 'rozne-jednostki') {
    const [duza, mala] = los.wybierz(PARY_DL);
    const x = los.calkowita(2, 9);
    const y = los.calkowita(2, 10 * x - 1);
    const w = 10 * x * y;
    return wynik(los, `kl5.pole-rownolegloboku:${typ}:${x}:${y}:${duza}`, `Równoległobok ma podstawę długości ${x} ${duza} i wysokość ${y} ${mala} opuszczoną na tę podstawę. Jakie jest jego pole w ${mala}²?`,
      w, `${mala}²`, [x * y, 100 * x * y, w / 2, 2 * (10 * x + y)], `Najpierw jedna jednostka długości: ${zamiana([x], duza, mala)}. Pole: ${10 * x} · ${y} = ${lb(w)}.`);
  }
  if (typ === 'rownoleglobok') {
    return wynik(los, klucz(`${a}:${h}`), `Równoległobok ma podstawę długości ${a} ${j} i wysokość ${h} ${j} opuszczoną na tę podstawę. Jakie jest jego pole?`,
      a * h, `${j}²`, [(a * h) / 2, 2 * (a + h), a + h, a * h + a], `Pole równoległoboku to podstawa razy wysokość: ${a} · ${h} = ${a * h}.`);
  }
  if (typ === 'romb-bok') {
    return wynik(los, klucz(`${a}:${h}`), `Romb ma bok długości ${a} ${j} i wysokość ${h} ${j}. Jakie jest pole tego rombu?`,
      a * h, `${j}²`, [4 * a, (a * h) / 2, a * a, a * h + h], `Romb jest równoległobokiem: bok razy wysokość to ${a} · ${h} = ${a * h}.`);
  }
  if (typ === 'przekatne') {
    const [e, f] = [2 * los.calkowita(2, 15), los.calkowita(3, 30)];
    const w = (e * f) / 2;
    return wynik(los, klucz(rosnaco([e, f])), `Przekątne rombu mają długości ${e} ${j} i ${f} ${j}. Jakie jest pole tego rombu?`,
      w, `${j}²`, [e * f, 2 * (e + f), e + f, w / 2], `Pole rombu to połowa iloczynu przekątnych: ${e} · ${f} : 2 = ${w}.`);
  }
  if (typ === 'wysokosc') {
    const figura = los.wybierz(['Równoległobok', 'Romb']);
    const bok = figura === 'Romb' ? 'bok' : 'podstawę';
    return wynik(los, klucz(`${figura}:${a}:${h}`), `${figura} o polu ${a * h} ${j}² ma ${bok} długości ${a} ${j}. Jaką długość ma wysokość opuszczona na ${bok === 'bok' ? 'ten bok' : 'tę podstawę'}?`,
      h, j, [2 * h, a * h - a, a - h, h + 2], `Pole to ${bok === 'bok' ? 'bok' : 'podstawa'} razy wysokość, więc dzielimy: ${a * h} : ${a} = ${h}.`);
  }
  if (typ === 'przekatna') {
    const [e, f] = [2 * los.calkowita(2, 15), los.calkowita(3, 30)];
    const p = (e * f) / 2;
    return wynik(los, klucz(`${e}:${f}`), `Pole rombu jest równe ${p} ${j}², a jedna z przekątnych ma ${e} ${j}. Jaką długość ma druga przekątna?`,
      f, j, [p / e, 2 * p - e, p - e, f + e], `Iloczyn przekątnych jest dwa razy większy od pola: 2 · ${p} = ${2 * p}. Druga przekątna: ${2 * p} : ${e} = ${f}.`);
  }
  if (typ === 'dwie-wysokosci') {
    // Wysokość nie może być dłuższa od drugiego boku równoległoboku.
    let x;
    let y;
    let hx;
    do {
      x = los.calkowita(6, 30);
      y = los.calkowita(4, x - 1);
      hx = los.calkowita(2, y - 1);
    } while ((x * hx) % y !== 0);
    const w = (x * hx) / y;
    return wynik(los, klucz(`${x}:${y}:${hx}`), `Boki równoległoboku mają ${x} ${j} i ${y} ${j}. Wysokość opuszczona na bok długości ${x} ${j} ma ${hx} ${j}. Jaką długość ma wysokość opuszczona na drugi bok?`,
      w, j, [hx, y, x * hx, w + 2], `Pole: ${x} · ${hx} = ${x * hx}. To samo pole to drugi bok razy jego wysokość, więc ${x * hx} : ${y} = ${w}.`);
  }
  const ob = 4 * a;
  return wynik(los, klucz(`${a}:${h}`), `Obwód rombu jest równy ${ob} ${j}, a jego wysokość ma ${h} ${j}. Jakie jest pole tego rombu?`,
    a * h, `${j}²`, [ob * h, (ob * h) / 2, (a * h) / 2, a * a], `Bok rombu: ${ob} : 4 = ${a}. Pole: ${a} · ${h} = ${a * h}.`);
});

// --- Trójkąt ---

const trojkat = g('pole-trojkata', (los, poziom) => {
  const typ = los.wybierz([
    ['podstawa-wysokosc', 'przyprostokatne'],
    ['wysokosc', 'podstawa', 'przyprostokatne'],
    ['razy-krotsza', 'z-prostokata', 'druga-wysokosc'],
  ][poziom - 1]);
  const j = jednostkaDl(los, poziom);
  const klucz = (dane) => `kl5.pole-trojkata:${typ}:${dane}:${j}`;
  const max = [12, 30, 40][poziom - 1];
  const a = 2 * los.calkowita(2, max / 2);
  const h = los.calkowita(2, max);
  const p = (a * h) / 2;

  if (typ === 'podstawa-wysokosc') {
    return wynik(los, klucz(`${a}:${h}`), `Trójkąt ma podstawę długości ${a} ${j} i wysokość ${h} ${j} opuszczoną na tę podstawę. Jakie jest jego pole?`,
      p, `${j}²`, [a * h, a + h, p + a, 2 * (a + h)], `Pole trójkąta to połowa iloczynu podstawy i wysokości: ${a} · ${h} : 2 = ${p}.`);
  }
  if (typ === 'przyprostokatne') {
    return wynik(los, klucz(rosnaco([a, h])), `Przyprostokątne trójkąta prostokątnego mają ${a} ${j} i ${h} ${j}. Jakie jest pole tego trójkąta?`,
      p, `${j}²`, [a * h, a + h, p * 4, p + h], `Jedna przyprostokątna jest wysokością względem drugiej: ${a} · ${h} : 2 = ${p}.`);
  }
  if (typ === 'wysokosc') {
    return wynik(los, klucz(`${p}:${a}`), `Pole trójkąta jest równe ${p} ${j}², a jego podstawa ma ${a} ${j}. Jaką długość ma wysokość opuszczona na tę podstawę?`,
      h, j, [p / a, 2 * h, p - a, h + 2], `Iloczyn podstawy i wysokości to 2 · ${p} = ${2 * p}. Wysokość: ${2 * p} : ${a} = ${h}.`);
  }
  if (typ === 'podstawa') {
    return wynik(los, klucz(`${p}:${h}`), `Pole trójkąta jest równe ${p} ${j}², a wysokość ma ${h} ${j}. Jaką długość ma podstawa, na którą opuszczono tę wysokość?`,
      a, j, [p / h, p - h, 2 * a, a + 2], `Iloczyn podstawy i wysokości to 2 · ${p} = ${2 * p}. Podstawa: ${2 * p} : ${h} = ${a}.`);
  }
  if (typ === 'razy-krotsza') {
    const k = los.calkowita(2, 5);
    const x = 2 * los.calkowita(2, 12);
    const b = k * x;
    const w = (b * x) / 2;
    return wynik(los, klucz(`${b}:${k}`), `Podstawa trójkąta ma ${b} ${j}, a wysokość opuszczona na nią jest ${k} razy krótsza. Jakie jest pole tego trójkąta?`,
      w, `${j}²`, [b * x, (b * (b - k)) / 2, (b * b * k) / 2, b + x], `Wysokość: ${b} : ${k} = ${x}. Pole: ${b} · ${x} : 2 = ${w}.`);
  }
  if (typ === 'z-prostokata') {
    const x = los.calkowita(4, 30);
    const y = 2 * los.calkowita(2, 15);
    const w = x * y - (x * y) / 2;
    return wynik(los, klucz(`${x}:${y}`), `Z prostokąta o bokach ${x} ${j} i ${y} ${j} odcięto trójkąt prostokątny, którego przyprostokątne to całe dwa sąsiednie boki prostokąta. Jakie jest pole pozostałej części?`,
      w, `${j}²`, [x * y, x * y - x - y, w / 2, x + y], `Pole prostokąta: ${x} · ${y} = ${x * y}. Trójkąt: ${x} · ${y} : 2 = ${(x * y) / 2}. Zostaje ${x * y} − ${(x * y) / 2} = ${w}.`);
  }
  // Wysokość opuszczona na bok nie jest dłuższa od drugiego boku.
  let x;
  let y;
  let hx;
  do {
    x = los.calkowita(6, 30);
    y = los.calkowita(4, x - 1);
    hx = los.calkowita(2, y - 1);
  } while ((x * hx) % y !== 0);
  const w = (x * hx) / y;
  return wynik(los, klucz(`${x}:${y}:${hx}`), `Dwa boki trójkąta mają ${x} ${j} i ${y} ${j}. Wysokość opuszczona na bok długości ${x} ${j} ma ${hx} ${j}. Jaką długość ma wysokość opuszczona na bok długości ${y} ${j}?`,
    w, j, [hx, x * hx, y - hx, w + 2], `Iloczyn boku i jego wysokości jest dwa razy większy od pola, więc dla obu boków jest taki sam: ${x} · ${hx} = ${x * hx}. Szukana wysokość: ${x * hx} : ${y} = ${w}.`);
});

// --- Trapez ---

const trapez = g('pole-trapezu', (los, poziom) => {
  const typ = los.wybierz([
    ['dwie-podstawy', 'prostokatny'],
    ['o-dluzsza', 'razy-dluzsza'],
    ['wysokosc', 'podstawa', 'z-obwodu', 'rozne-jednostki'],
  ][poziom - 1]);
  const j = jednostkaDl(los, poziom);
  const klucz = (dane) => `kl5.pole-trapezu:${typ}:${dane}:${j}`;
  const max = [10, 25, 30][poziom - 1];
  // Suma podstaw jest parzysta, więc pole jest liczbą naturalną.
  const a = los.calkowita(3, max);
  const b = a + 2 * los.calkowita(1, Math.floor(max / 2));
  const h = los.calkowita(2, max);
  const p = ((a + b) * h) / 2;
  const liczenie = `(${a} + ${b}) · ${h} : 2 = ${p}`;
  const pole = (dane, tresc, opis) => wynik(los, klucz(dane), tresc, p, `${j}²`, [(a + b) * h, a * h, b * h, a + b + h], opis);

  if (typ === 'rozne-jednostki') {
    const [duza, mala] = los.wybierz(PARY_DL);
    const x = los.calkowita(2, 8);
    const y = x + los.calkowita(1, 5);
    const z = los.calkowita(3, 30);
    const w = 5 * (x + y) * z;
    return wynik(los, `kl5.pole-trapezu:${typ}:${x}:${y}:${z}:${duza}`, `Trapez ma podstawy długości ${x} ${duza} i ${y} ${duza} oraz wysokość ${z} ${mala}. Jakie jest jego pole w ${mala}²?`,
      w, `${mala}²`, [((x + y) * z) / 2, 2 * w, 10 * w, x + y + z, (x + y) * z], `Najpierw jedna jednostka długości: ${zamiana([x, y], duza, mala)}. Pole: (${10 * x} + ${10 * y}) · ${z} : 2 = ${lb(w)}.`);
  }
  if (typ === 'dwie-podstawy') {
    return pole(`${a}:${b}:${h}`, `Trapez ma podstawy długości ${a} ${j} i ${b} ${j} oraz wysokość ${h} ${j}. Jakie jest jego pole?`,
      `Pole trapezu to połowa iloczynu sumy podstaw i wysokości. Liczymy: ${liczenie}.`);
  }
  if (typ === 'prostokatny') {
    return pole(`${a}:${b}:${h}`, `W trapezie prostokątnym ramię prostopadłe do podstaw ma ${h} ${j}, a podstawy mają ${a} ${j} i ${b} ${j}. Jakie jest pole tego trapezu?`,
      `Ramię prostopadłe do podstaw jest wysokością: ${liczenie}.`);
  }
  if (typ === 'o-dluzsza') {
    return pole(`${a}:${b - a}:${h}`, `Krótsza podstawa trapezu ma ${a} ${j}, druga jest od niej o ${b - a} ${j} dłuższa, a wysokość ma ${h} ${j}. Jakie jest pole tego trapezu?`,
      `Dłuższa podstawa: ${a} + ${b - a} = ${b}. Pole: ${liczenie}.`);
  }
  if (typ === 'razy-dluzsza') {
    const k = los.wybierz([3, 5]);
    const c = k * a;
    const q = ((a + c) * h) / 2;
    return wynik(los, klucz(`${a}:${k}:${h}`), `Krótsza podstawa trapezu ma ${a} ${j}, druga jest ${k} razy dłuższa, a wysokość ma ${h} ${j}. Jakie jest pole tego trapezu?`,
      q, `${j}²`, [(a + c) * h, c * h, ((a + a + k) * h) / 2, a * h], `Dłuższa podstawa: ${k} · ${a} = ${c}. Pole: (${a} + ${c}) · ${h} : 2 = ${q}.`);
  }
  if (typ === 'wysokosc') {
    return wynik(los, klucz(`${a}:${b}:${h}`), `Pole trapezu jest równe ${p} ${j}², a jego podstawy mają ${a} ${j} i ${b} ${j}. Jaką długość ma wysokość tego trapezu?`,
      h, j, [p / (a + b), 2 * p - (a + b), p / a, h + 2], `Podwojone pole to 2 · ${p} = ${2 * p}. Wysokość: ${2 * p} : (${a} + ${b}) = ${h}.`);
  }
  if (typ === 'podstawa') {
    return wynik(los, klucz(`${a}:${p}:${h}`), `Pole trapezu jest równe ${p} ${j}², wysokość ma ${h} ${j}, a jedna z podstaw ma ${a} ${j}. Jaką długość ma druga podstawa?`,
      b, j, [a + b, p / h, 2 * p - a, b + 2], `Suma podstaw: 2 · ${p} : ${h} = ${a + b}. Druga podstawa: ${a + b} − ${a} = ${b}.`);
  }
  // Trapez równoramienny: ramię dłuższe od wysokości i od połowy różnicy podstaw.
  const r = Math.max(h, (b - a) / 2) + los.calkowita(1, 6);
  const ob = a + b + 2 * r;
  return wynik(los, klucz(`${ob}:${r}:${h}`), `Trapez równoramienny ma obwód ${ob} ${j}, ramię długości ${r} ${j} i wysokość ${h} ${j}. Jakie jest pole tego trapezu?`,
    p, `${j}²`, [(a + b) * h, ((ob - r) * h) / 2, (ob * h) / 2, p + h], `Suma podstaw: ${ob} − 2 · ${r} = ${a + b}. Pole: ${a + b} · ${h} : 2 = ${p}.`);
});

// --- Jednostki pola ---

// Wartość jednostki w mm²; sąsiednie różnią się 100 razy.
const JEDNOSTKI = ['mm²', 'cm²', 'dm²', 'm²', 'a', 'ha', 'km²'];
const w_mm2 = (j) => 100 ** JEDNOSTKI.indexOf(j);
const DLUGOSCI = {
  'mm²': 'kwadrat o boku 1 mm', 'cm²': '1 cm = 10 mm', 'dm²': '1 dm = 10 cm', 'm²': '1 m = 10 dm',
  a: '1 a to kwadrat 10 m × 10 m', ha: '1 ha to kwadrat 100 m × 100 m', 'km²': '1 km = 1000 m',
};

const jednostkiPola = g('jednostki-pola', (los, poziom) => {
  const typ = los.wybierz([
    ['na-mniejsze', 'na-wieksze'],
    ['na-mniejsze', 'na-wieksze', 'porownanie'],
    ['dwumianowane', 'z-przecinkiem', 'dzialka'],
  ][poziom - 1]);
  const klucz = (dane) => `kl5.jednostki-pola:${typ}:${dane}`;

  if (typ === 'na-mniejsze' || typ === 'na-wieksze') {
    const kroki = poziom === 1 ? 1 : 2;
    const i = los.calkowita(0, JEDNOSTKI.length - 1 - kroki);
    const [mala, duza] = [JEDNOSTKI[i], JEDNOSTKI[i + kroki]];
    const k = 100 ** kroki;
    const n = los.calkowita(2, poziom === 1 ? 60 : 40);
    const wMale = typ === 'na-mniejsze';
    const [dane, z, na] = wMale ? [n, duza, mala] : [n * k, mala, duza];
    const w = wMale ? n * k : n;
    return wynik(los, klucz(`${dane}:${z}:${na}`), `Ile ${na} to ${lb(dane)} ${z}?`,
      w, na,
      // Błąd: przelicznik długości (10) zamiast przelicznika pola (100).
      wMale ? [n * 10 ** kroki, w * 10, w / 10, w * 100] : [n * (k / 10 ** kroki), w * 10, w * 100, w * 1000],
      `1 ${duza} = ${lb(k)} ${mala}. ${wMale ? `Mnożymy: ${n} · ${lb(k)} = ${lb(w)}` : `Dzielimy: ${lb(dane)} : ${lb(k)} = ${n}`}.`);
  }

  if (typ === 'porownanie') {
    // Cztery pola w różnych jednostkach; liczby celowo są zbliżone.
    const i = los.calkowita(0, JEDNOSTKI.length - 3);
    const trzyJ = JEDNOSTKI.slice(i, i + 3);
    let pola;
    do {
      pola = [0, 1, 2, 3].map((nr) => {
        const j = trzyJ[nr % 3];
        const n = los.calkowita(1, 9) * (j === trzyJ[2] ? 1 : j === trzyJ[1] ? los.wybierz([1, 10, 100]) : los.wybierz([10, 100, 1000]));
        return { tekst: `${lb(n)} ${j}`, mm2: n * w_mm2(j) };
      });
    } while (new Set(pola.map((x) => x.mm2)).size < 4);
    const najwieksze = los.liczba() < 0.5;
    const posortowane = [...pola].sort((x, y) => (najwieksze ? y.mm2 - x.mm2 : x.mm2 - y.mm2));
    const dobra = posortowane[0].tekst;
    return {
      klucz: klucz(`${najwieksze ? 'max' : 'min'}:${pola.map((x) => x.tekst).sort()}`),
      tresc: `Które z pól jest ${najwieksze ? 'największe' : 'najmniejsze'}: ${pola.map((x) => x.tekst).join('; ')}?`,
      poprawna: dobra,
      dystraktory: posortowane.slice(1).map((x) => x.tekst),
      omowienie: `Przed porównaniem wyrażamy pola w tej samej jednostce: 1 ${trzyJ[1]} = 100 ${trzyJ[0]}, 1 ${trzyJ[2]} = 100 ${trzyJ[1]}. W ${trzyJ[0]}: ${pola.map((x) => (x.tekst.endsWith(` ${trzyJ[0]}`) ? x.tekst : `${x.tekst} = ${lb(x.mm2 / w_mm2(trzyJ[0]))} ${trzyJ[0]}`)).join('; ')}. ${najwieksze ? 'Największe' : 'Najmniejsze'} jest ${dobra}. Odpowiedź: ${dobra}.`,
    };
  }

  if (typ === 'dwumianowane') {
    const i = los.calkowita(0, JEDNOSTKI.length - 2);
    const [mala, duza] = [JEDNOSTKI[i], JEDNOSTKI[i + 1]];
    const n = los.calkowita(1, 20);
    const r = los.calkowita(1, 99);
    const w = n * 100 + r;
    return wynik(los, klucz(`${n}:${r}:${duza}`), `Ile ${mala} ma łącznie pole równe ${n} ${duza} ${r} ${mala}?`,
      w, mala, [n * 10 + r, n + r, n * 1000 + r, n * 100 + r * 10], `1 ${duza} = 100 ${mala}. Razem: ${n} · 100 + ${r} = ${lb(w)}.`);
  }

  if (typ === 'z-przecinkiem') {
    const i = los.calkowita(0, JEDNOSTKI.length - 2);
    const [mala, duza] = [JEDNOSTKI[i], JEDNOSTKI[i + 1]];
    const d = los.calkowita(11, 199);
    const n = d % 10 === 0 ? d + 5 : d;
    const w = n * 10;
    const zapis = dz(u(n, 10));
    return wynik(los, klucz(`${n}:${duza}`), `Ile ${mala} to ${zapis} ${duza}?`,
      w, mala, [n, n * 100, Math.floor(n / 10) * 100 + (n % 10), n * 1000], `1 ${duza} = 100 ${mala}, więc ${zapis} · 100 = ${lb(w)}.`);
  }

  // Działka (wynik w arach) albo park (w hektarach); wymiary w metrach.
  const [jedn, m2] = los.wybierz([['a', 100], ['ha', 10000]]);
  const x = los.calkowita(2, 6) * (jedn === 'a' ? 10 : 100);
  const y = los.calkowita(2, jedn === 'a' ? 9 : 6) * (jedn === 'a' ? 10 : 100);
  const s = x * y;
  const w = s / m2;
  return wynik(los, klucz(`${rosnaco([x, y])}:${jedn}`), `${jedn === 'a' ? 'Prostokątna działka' : 'Prostokątny park'} ma wymiary ${lb(x)} m × ${lb(y)} m. Jakie jest ${jedn === 'a' ? 'jej pole w arach' : 'jego pole w hektarach'}?`,
    w, jedn, [s, w * 10, w * 100, ...rozne(2, () => w + los.calkowita(1, 9))],
    `Pole w metrach kwadratowych: ${lb(x)} · ${lb(y)} = ${lb(s)}. 1 ${jedn} = ${lb(m2)} m² (${DLUGOSCI[jedn]}). ${lb(s)} : ${lb(m2)} = ${lb(w)}.`);
});

export default [rownoleglobok, trojkat, trapez, jednostkiPola];
