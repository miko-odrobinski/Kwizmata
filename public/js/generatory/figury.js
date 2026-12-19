// Klasa IV – figury płaskie i prostopadłościany (bez rysowania i konstrukcji).

import { generator, lb, formy, trzy, trzyZPuli, zJednostka, rosnaco } from './pomoc.js';

const g = (nazwa, generuj) => generator(`kl4.figury.${nazwa}`, 'figury', `kl4.${nazwa}`, generuj);

// Bez określenia "wypukły", które obejmuje kilka z poniższych rodzajów.
const KATY = ['ostry', 'prosty', 'rozwarty', 'półpełny', 'wklęsły', 'pełny'];
const REGULY = {
  ostry: 'Kąt ostry ma mniej niż 90°',
  prosty: 'Kąt prosty ma dokładnie 90°',
  rozwarty: 'Kąt rozwarty ma więcej niż 90° i mniej niż 180°',
  półpełny: 'Kąt półpełny ma dokładnie 180°',
  wklęsły: 'Kąt wklęsły ma więcej niż 180° i mniej niż 360°',
  pełny: 'Kąt pełny ma dokładnie 360°',
};
const MIARY = {
  ostry: [1, 89], prosty: [90, 90], rozwarty: [91, 179], półpełny: [180, 180], wklęsły: [181, 359], pełny: [360, 360],
};

const katy = g('katy', (los, poziom) => {
  // Każdy rodzaj kąta jest na danym poziomie równie prawdopodobny.
  const rodzaje = KATY.slice(0, [4, 6, 5][poziom - 1]);
  const dobra = los.wybierz(rodzaje);
  let [min, max] = MIARY[dobra];
  // Poziom 1: miary dalekie od granic. Poziomy 2–3 obejmują także graniczne.
  if (poziom === 1 && min !== max) [min, max] = dobra === 'ostry' ? [10, 70] : [110, 170];
  const s = los.calkowita(min, max);
  let tresc = `Kąt ma miarę ${s}°. Jaki to kąt?`;
  let obliczenie = '';
  let klucz = `${s}`;
  if (poziom === 3) {
    // Miarę trzeba najpierw obliczyć.
    const dodawanie = los.liczba() < 0.5 && s > 1;
    if (dodawanie) {
      const a = los.calkowita(1, s - 1);
      tresc = `Miara kąta jest równa sumie ${a}° i ${s - a}°. Jaki to kąt?`;
      obliczenie = `${a}° + ${s - a}° = ${s}°. `;
      klucz = `suma:${rosnaco([a, s - a])}`;
    } else {
      const b = los.calkowita(5, 90);
      tresc = `Miara kąta jest o ${b}° mniejsza niż ${s + b}°. Jaki to kąt?`;
      obliczenie = `${s + b}° − ${b}° = ${s}°. `;
      klucz = `roznica:${s + b}:${b}`;
    }
  }
  const i = KATY.indexOf(dobra);
  // Błędne odpowiedzi to rodzaje zbliżone do poprawnego.
  const bliskie = poziom === 1 ? rodzaje : KATY.filter((_, j) => Math.abs(i - j) <= 3);
  return {
    klucz: `kl4.katy:${klucz}`,
    tresc,
    poprawna: dobra,
    dystraktory: trzyZPuli(los, dobra, bliskie),
    omowienie: `${obliczenie}${REGULY[dobra]}. Dlatego kąt ${s}° to kąt ${dobra}.`,
  };
});

const INNA = { r: 'równoległa', p: 'prostopadła' };
const PARA = { r: 'równoległe', p: 'prostopadłe' };

const proste = g('proste', (los, poziom) => {
  // Najwyżej cztery proste; na poziomie 3 zdania są w przypadkowej kolejności.
  const nazwy = 'abcd'.slice(0, poziom === 1 ? 3 : 4).split('');
  const relacje = nazwy.slice(1).map(() => los.wybierz(['r', 'p']));
  const zdania = relacje.map((r, i) => `Prosta ${nazwy[i + 1]} jest ${INNA[r]} do prostej ${nazwy[i]}.`);
  const kolejnosc = poziom === 3 ? los.tasuj(zdania) : zdania;
  const ostatnia = nazwy.at(-1);
  // Krok po kroku: położenie kolejnej prostej względem prostej a.
  let stan = relacje[0];
  const kroki = [`Prosta b jest ${INNA[stan]} do prostej a.`];
  for (let i = 1; i < relacje.length; i++) {
    const nowy = (stan === 'p') !== (relacje[i] === 'p') ? 'p' : 'r';
    kroki.push(`Prosta ${nazwy[i + 1]} jest ${INNA[relacje[i]]} do ${nazwy[i]}, a ${nazwy[i]} jest ${INNA[stan]} do a, więc ${nazwy[i + 1]} jest ${INNA[nowy]} do a.`);
    stan = nowy;
  }
  const dobra = PARA[stan];
  return {
    klucz: `kl4.proste:${relacje.join('')}`,
    tresc: `Na kartce narysowano różne proste ${nazwy.slice(0, -1).join(', ')} i ${ostatnia}. ${kolejnosc.join(' ')} Jakie są względem siebie proste a i ${ostatnia}?`,
    poprawna: dobra,
    dystraktory: [PARA[stan === 'p' ? 'r' : 'p'], 'przecinają się, ale nie są prostopadłe', 'nie można tego ustalić'],
    omowienie: `${kroki.join(' ')} Proste a i ${ostatnia} są ${dobra}.`,
  };
});

const okrag = g('okrag', (los, poziom) => {
  const r = los.calkowita(2, [30, 100, 90][poziom - 1]);
  const naSrednice = poziom === 1 || los.liczba() < 0.5;
  const d = 2 * r;
  if (poziom < 3) {
    const [dane, w] = naSrednice ? [r, d] : [d, r];
    const jako = (x) => zJednostka(x, 'cm');
    return {
      klucz: `kl4.okrag:${naSrednice ? 'srednica' : 'promien'}:${r}`,
      tresc: `${naSrednice ? 'Promień' : 'Średnica'} okręgu ma długość ${dane} cm. Jaką długość ma ${naSrednice ? 'średnica' : 'promień'} tego okręgu?`,
      poprawna: jako(w),
      dystraktory: trzy(los, w, naSrednice ? [r, r + 2, 4 * r, d + 2] : [d, 2 * d, d - 2, r + 2], jako),
      omowienie: naSrednice
        ? `Średnica to dwa promienie: 2 · ${r} = ${d}. Średnica ma ${d} cm.`
        : `Promień to połowa średnicy: ${d} : 2 = ${r}. Promień ma ${r} cm.`,
    };
  }
  // Poziom 3: dodatkowa zamiana jednostek.
  const dane = naSrednice ? r : d;
  const wynikCm = naSrednice ? d : r;
  const w = wynikCm * 10;
  const jako = (x) => zJednostka(x, 'mm');
  return {
    klucz: `kl4.okrag:${naSrednice ? 'srednica' : 'promien'}-mm:${r}`,
    tresc: `${naSrednice ? 'Promień' : 'Średnica'} okręgu ma długość ${dane} cm. Ile milimetrów ma ${naSrednice ? 'średnica' : 'promień'} tego okręgu?`,
    poprawna: jako(w),
    dystraktory: trzy(los, w, [wynikCm, dane * 10, naSrednice ? w * 2 : dane * 20, w * 10], jako),
    omowienie: `${naSrednice ? `Średnica to dwa promienie: 2 · ${r} = ${d}` : `Promień to połowa średnicy: ${d} : 2 = ${r}`} (w cm). 1 cm = 10 mm, więc ${wynikCm} · 10 = ${w}. Odpowiedź: ${w} mm.`,
  };
});

const NAZWY = { 3: 'trójkąt', 4: 'czworokąt', 5: 'pięciokąt', 6: 'sześciokąt', 7: 'siedmiokąt', 8: 'ośmiokąt', 9: 'dziewięciokąt', 10: 'dziesięciokąt' };
const przekatne = (k) => formy(k, 'przekątna', 'przekątne', 'przekątnych');

const wielokaty = g('wielokaty', (los, poziom) => {
  if (poziom === 1) {
    const n = los.calkowita(3, 10);
    const cecha = los.wybierz(['boków', 'wierzchołków', 'kątów wewnętrznych']);
    return {
      klucz: `kl4.wielokaty:${cecha}:${n}`,
      tresc: `Ile ${cecha} ma ${NAZWY[n]}?`,
      poprawna: n,
      dystraktory: trzy(los, n, [n - 1, n + 1, n + 2, n - 2]),
      omowienie: `Nazwa „${NAZWY[n]}” mówi, ile figura ma kątów: ${n}. Wielokąt ma tyle samo boków, wierzchołków i kątów wewnętrznych. Odpowiedź: ${n}.`,
    };
  }
  if (poziom === 2) {
    const [m, n] = rosnaco(los.tasuj([3, 4, 5, 6, 7, 8, 9, 10]).slice(0, 2));
    const cecha = los.wybierz(['boków', 'wierzchołków']);
    const w = m + n;
    return {
      klucz: `kl4.wielokaty:razem:${cecha}:${m}:${n}`,
      tresc: `Ile ${cecha} mają łącznie ${NAZWY[m]} i ${NAZWY[n]}?`,
      poprawna: w,
      dystraktory: trzy(los, w, [w - 1, w + 1, w - 2, n, 2 * n]),
      omowienie: `Liczymy osobno: ${NAZWY[m]} – ${m}, ${NAZWY[n]} – ${n}. Razem: ${m} + ${n} = ${w}. Odpowiedź: ${w}.`,
    };
  }
  const wariant = los.wybierz(['z-wierzcholka', 'nazwa', 'wszystkie']);
  if (wariant === 'wszystkie') {
    // Tylko figury, w których przekątne da się policzyć na rysunku.
    const n = los.calkowita(4, 6);
    const w = (n * (n - 3)) / 2;
    return {
      klucz: `kl4.wielokaty:wszystkie:${n}`,
      tresc: `Ile wszystkich przekątnych ma ${NAZWY[n]}?`,
      poprawna: w,
      dystraktory: trzy(los, w, [n * (n - 3), n - 3, n, w + 1, w - 1]),
      omowienie: `Z jednego wierzchołka: ${n} − 3 = ${n - 3}. Wierzchołków jest ${n}, więc ${n} · ${n - 3} = ${n * (n - 3)}. Każdą przekątną policzyliśmy dwa razy (z obu końców): ${n * (n - 3)} : 2 = ${w}. Odpowiedź: ${w}.`,
    };
  }
  const n = los.calkowita(5, 10);
  const k = n - 3;
  const wyjasnienie = `Przekątnej nie poprowadzimy do tego samego wierzchołka ani do dwóch sąsiednich, więc jest ich o 3 mniej niż wierzchołków: ${n} − 3 = ${k}.`;
  if (wariant === 'z-wierzcholka') {
    return {
      klucz: `kl4.wielokaty:z-wierzcholka:${n}`,
      tresc: `Ile przekątnych wychodzi z jednego wierzchołka figury o nazwie ${NAZWY[n]}?`,
      poprawna: k,
      dystraktory: trzy(los, k, [n - 1, n, n - 2, k + 3 + k]),
      omowienie: `${wyjasnienie} Odpowiedź: ${k}.`,
    };
  }
  const sasiednie = los.tasuj(Object.keys(NAZWY).map(Number).filter((x) => x !== n && Math.abs(x - n) <= 3));
  return {
    klucz: `kl4.wielokaty:nazwa:${n}`,
    tresc: `Z jednego wierzchołka pewnego wielokąta ${k >= 2 && k <= 4 ? 'wychodzą' : 'wychodzi'} ${k} ${przekatne(k)}. Jaki to wielokąt?`,
    poprawna: NAZWY[n],
    dystraktory: sasiednie.slice(0, 3).map((x) => NAZWY[x]),
    omowienie: `Wierzchołków jest o 3 więcej niż przekątnych z jednego wierzchołka: ${k} + 3 = ${n}. To ${NAZWY[n]}.`,
  };
});

const cm = (x) => zJednostka(x, 'cm');

const obwod = g('obwod', (los, poziom) => {
  const a = los.calkowita(2, 30 * poziom);
  const b = los.calkowita(2, 30 * poziom);
  let tresc;
  let w;
  let opis;
  let klucz;
  let bledne;
  if (poziom === 1) {
    tresc = `Prostokąt ma boki długości ${a} cm i ${b} cm. Jaki jest jego obwód?`;
    w = 2 * (a + b);
    opis = `Dwa boki mają po ${a} cm, a dwa po ${b} cm. 2 · ${a} + 2 · ${b} = ${2 * a} + ${2 * b} = ${w}.`;
    klucz = `prostokat:${rosnaco([a, b])}`;
    bledne = [a + b, a * b, w - a, w + b];
  } else if (poziom === 2) {
    // Najdłuższy bok musi być krótszy niż suma pozostałych.
    let boki;
    do boki = Array.from({ length: los.calkowita(3, 5) }, () => los.calkowita(5, 60));
    while (2 * Math.max(...boki) >= boki.reduce((s, x) => s + x, 0));
    tresc = `Wielokąt ma boki o długościach (w cm): ${boki.join(', ')}. Jaki jest jego obwód?`;
    w = boki.reduce((s, x) => s + x, 0);
    opis = `Obwód to suma wszystkich boków: ${boki.join(' + ')} = ${w}.`;
    klucz = `wielokat:${rosnaco(boki)}`;
    bledne = [w - boki.at(-1), w - boki[0], w + boki[0], w - 10, w + 10];
  } else {
    const ob = 2 * (a + b);
    tresc = `Obwód prostokąta jest równy ${ob} cm, a jeden bok ma ${a} cm. Jaką długość ma drugi bok?`;
    w = b;
    opis = `Dwa znane boki: 2 · ${a} = ${2 * a}. Na dwa pozostałe zostaje ${ob} − ${2 * a} = ${2 * b}. Jeden z nich: ${2 * b} : 2 = ${b}.`;
    klucz = `bok:${a}:${b}`;
    bledne = [ob - a, ob - 2 * a, ob / 2, b + 2];
  }
  return {
    klucz: `kl4.obwod:${klucz}`,
    tresc,
    poprawna: cm(w),
    dystraktory: trzy(los, w, bledne, cm),
    omowienie: `${opis} Odpowiedź: ${w} cm.`,
  };
});

const pole = g('pole-prostokata', (los, poziom) => {
  const a = los.calkowita(2, [12, 30, 20][poziom - 1]);
  const b = los.calkowita(2, [12, 30, 8][poziom - 1]);
  let tresc;
  let w;
  let opis;
  let klucz;
  let bledne;
  let jednostka = 'cm²';
  if (poziom === 1) {
    tresc = `Prostokąt ma boki długości ${a} cm i ${b} cm. Jakie jest jego pole?`;
    w = a * b;
    opis = `Pole prostokąta to długość razy szerokość: ${a} · ${b} = ${w}.`;
    klucz = `pole:${rosnaco([a, b])}`;
    bledne = [2 * (a + b), a + b, w + a, w - a];
  } else if (poziom === 2) {
    tresc = `Pole prostokąta jest równe ${a * b} cm², a jeden bok ma ${a} cm. Jaką długość ma drugi bok?`;
    w = b;
    opis = `Drugi bok pomnożony przez ${a} daje ${a * b}, więc dzielimy: ${a * b} : ${a} = ${b}.`;
    klucz = `bok:${a}:${b}`;
    jednostka = 'cm';
    bledne = [a * b - a, b + 1, b - 1, a, b + 2];
  } else {
    const k = los.calkowita(2, 5);
    tresc = `Jeden bok prostokąta ma ${a} cm, a drugi jest ${k} razy dłuższy. Jakie jest pole tego prostokąta?`;
    w = a * a * k;
    opis = `Najpierw drugi bok: ${k} · ${a} = ${a * k} (cm). Potem pole: ${a} · ${a * k} = ${lb(w)}.`;
    klucz = `razy:${a}:${k}`;
    bledne = [a * k, 2 * (a + a * k), a * (a + k), a * a];
  }
  const jako = (x) => zJednostka(x, jednostka);
  return {
    klucz: `kl4.pole-prostokata:${klucz}`,
    tresc,
    poprawna: jako(w),
    dystraktory: trzy(los, w, bledne, jako),
    omowienie: `${opis} Odpowiedź: ${lb(w)} ${jednostka}.`,
  };
});

const prostopadloscian = g('prostopadloscian', (los, poziom) => {
  const [a, b, c] = [0, 1, 2].map(() => los.calkowita(2, [30, 20, 10][poziom - 1]));
  if (poziom === 1) {
    const bryla = los.wybierz(['sześcian', 'prostopadłościan']);
    if (bryla === 'prostopadłościan' || los.liczba() < 0.3) {
      const [czesc, w] = los.wybierz([['wierzchołków', 8], ['krawędzi', 12], ['ścian', 6]]);
      return {
        klucz: `kl4.prostopadloscian:${bryla}:${czesc}`,
        tresc: `Ile ${czesc} ma ${bryla}?`,
        poprawna: w,
        dystraktory: trzy(los, w, [4, 6, 8, 10, 12]),
        omowienie: `Prostopadłościan (także sześcian) ma 8 wierzchołków, 12 krawędzi i 6 ścian. Odpowiedź: ${w}.`,
      };
    }
    const w = 12 * a;
    return {
      klucz: `kl4.prostopadloscian:suma-szescianu:${a}`,
      tresc: `Krawędź sześcianu ma ${a} cm. Jaka jest suma długości wszystkich jego krawędzi?`,
      poprawna: cm(w),
      dystraktory: trzy(los, w, [4 * a, 6 * a, 8 * a, a * a], cm),
      omowienie: `Sześcian ma 12 jednakowych krawędzi: 12 · ${a} = ${w}. Odpowiedź: ${w} cm.`,
    };
  }
  const suma = poziom === 2;
  const pary = a * b + a * c + b * c;
  const w = suma ? 4 * (a + b + c) : 2 * pary;
  const jednostka = suma ? 'cm' : 'cm²';
  const jako = (x) => zJednostka(x, jednostka);
  return {
    klucz: `kl4.prostopadloscian:${suma ? 'suma' : 'pole'}:${rosnaco([a, b, c])}`,
    tresc: `Prostopadłościan ma wymiary ${a} cm × ${b} cm × ${c} cm. ${suma ? 'Jaka jest suma długości wszystkich jego krawędzi?' : 'Jakie jest pole powierzchni tego prostopadłościanu?'}`,
    poprawna: jako(w),
    dystraktory: trzy(los, w, suma ? [a + b + c, 2 * (a + b + c), 8 * (a + b + c), w - 4 * c] : [pary, a * b * c, 4 * (a + b + c), 6 * a * b], jako),
    omowienie: suma
      ? `Każdy z trzech wymiarów występuje 4 razy. ${a} + ${b} + ${c} = ${a + b + c}, potem 4 · ${a + b + c} = ${w}. Odpowiedź: ${w} cm.`
      : `Są trzy pary jednakowych ścian. Pola trzech różnych ścian: ${a} · ${b} = ${a * b}, ${a} · ${c} = ${a * c}, ${b} · ${c} = ${b * c}. Razem: ${a * b} + ${a * c} + ${b * c} = ${pary}. Ścian każdego rodzaju są dwie: 2 · ${pary} = ${w}. Odpowiedź: ${lb(w)} cm².`,
  };
});

export default [katy, proste, okrag, wielokaty, obwod, pole, prostopadloscian];
