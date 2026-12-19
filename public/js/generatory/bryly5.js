// Klasa V – rozpoznawanie brył, objętość oraz jednostki objętości i pojemności.

import { zTalii } from './talia5.js';
import { generator, lb, dz, u, trzy, trzyZPuli, zJednostka, rosnaco, formy } from './pomoc.js';

const g = (nazwa, generuj) => generator(`kl5.bryly.${nazwa}`, 'bryly', `kl5.${nazwa}`, generuj);

const wynik = (los, klucz, tresc, w, jednostka, bledy, opis) => {
  const jako = (x) => (jednostka ? zJednostka(x, jednostka) : x);
  return {
    klucz,
    tresc,
    poprawna: jako(w),
    dystraktory: trzy(los, w, bledy, jako),
    omowienie: `${opis} Odpowiedź: ${lb(w)}${jednostka ? ` ${jednostka}` : ''}.`,
  };
};

// --- Rozpoznawanie brył ---

// Błędne odpowiedzi nie mogą być nazwą ogólniejszą (np. sześcian to też graniastosłup).
const PRZEDMIOTY = [
  ['puszka z zupą', 'walec', ['kula', 'stożek', 'ostrosłup', 'sześcian'],
    'Puszka ma dwa jednakowe koła na końcach i zaokrągloną powierzchnię boczną.'],
  ['nieużywana okrągła świeca o równej grubości i płaskich końcach', 'walec', ['kula', 'stożek', 'ostrosłup', 'prostopadłościan'],
    'Świeca ma na obu końcach jednakowe koła i na całej długości tę samą grubość.'],
  ['piłka do koszykówki', 'kula', ['walec', 'stożek', 'ostrosłup', 'sześcian'],
    'Piłka jest okrągła z każdej strony, nie ma płaskich ścian ani wierzchołków.'],
  ['szklana kulka do gry', 'kula', ['walec', 'stożek', 'prostopadłościan', 'ostrosłup'],
    'Kulka jest okrągła z każdej strony, nie ma płaskich ścian ani wierzchołków.'],
  ['kostka do gry z sześcioma kwadratowymi ściankami', 'sześcian', ['walec', 'stożek', 'kula', 'ostrosłup'],
    'Sześć jednakowych kwadratowych ścian ma sześcian.'],
  ['pudełko po butach o prostokątnych ściankach różnych wymiarów', 'prostopadłościan', ['sześcian', 'walec', 'stożek', 'ostrosłup'],
    'Wszystkie ściany są prostokątami, ale nie są jednakowymi kwadratami.'],
  ['cegła', 'prostopadłościan', ['sześcian', 'walec', 'kula', 'ostrosłup'],
    'Cegła ma sześć prostokątnych ścian, a jej krawędzie mają różne długości.'],
  ['urodzinowa czapeczka z okrągłym brzegiem i ostrym czubkiem', 'stożek', ['walec', 'kula', 'ostrosłup', 'prostopadłościan'],
    'Czapeczka ma okrągły brzeg i jeden wierzchołek.'],
  ['piramida w Gizie', 'ostrosłup', ['stożek', 'walec', 'prostopadłościan', 'kula'],
    'Piramida ma kwadratową podstawę i trójkątne ściany boczne o wspólnym wierzchołku.'],
];
const OPISY = [
  ['ma dwie równoległe podstawy w kształcie kół tej samej wielkości i powierzchnię boczną, którą można rozwinąć w prostokąt', 'walec',
    'Dwa jednakowe koła jako podstawy to cecha walca.'],
  ['ma jedną podstawę w kształcie koła i jeden wierzchołek', 'stożek',
    'Koło w podstawie i jeden wierzchołek ma stożek; walec nie ma wierzchołków, a ostrosłup ma w podstawie wielokąt.'],
  ['nie ma ani wierzchołków, ani płaskich ścian, a każdy punkt jej powierzchni jest tak samo daleko od środka', 'kula',
    'Jednakową odległość wszystkich punktów powierzchni od środka ma tylko kula.'],
  ['ma jedną podstawę będącą wielokątem, a wszystkie ściany boczne są trójkątami o wspólnym wierzchołku', 'ostrosłup',
    'Trójkątne ściany boczne schodzące się w jednym punkcie ma ostrosłup.'],
  ['ma dwie równoległe, jednakowe podstawy będące wielokątami, a ściany boczne są prostokątami', 'graniastosłup prosty',
    'Dwie jednakowe podstawy i prostokątne ściany boczne ma graniastosłup prosty.'],
];
const BRYLY = ['walec', 'stożek', 'kula', 'ostrosłup', 'graniastosłup prosty'];
const PRZYMIOTNIK = { 3: 'trójkątn', 4: 'czworokątn', 5: 'pięciokątn', 6: 'sześciokątn', 7: 'siedmiokątn', 8: 'ośmiokątn' };
const WIELOKAT = { 3: 'trójkąt', 4: 'czworokąt', 5: 'pięciokąt', 6: 'sześciokąt', 7: 'siedmiokąt', 8: 'ośmiokąt' };

// [ściany, krawędzie, wierzchołki]
const ELEMENTY = { graniastosłup: (n) => [n + 2, 3 * n, 2 * n], ostrosłup: (n) => [n + 1, 2 * n, n + 1] };
const CZESCI = ['ścian', 'krawędzi', 'wierzchołków'];
const nazwaBryly = (rodzaj, n) => `${rodzaj} ${PRZYMIOTNIK[n]}y`;

const KLASY_GRANIASTOSLUPA = [
  'sześcian', 'prostopadłościan, który nie jest sześcianem', 'graniastosłup, który nie jest prostopadłościanem', 'ostrosłup',
];

// Liczba ścian, krawędzi albo wierzchołków (i = 0, 1, 2) z budowy bryły.
const zBudowy = (rodzaj, n, i) => {
  const [sciany, krawedzie, wierzcholki] = ELEMENTY[rodzaj](n);
  if (rodzaj === 'graniastosłup') {
    return [`Ściany to 2 podstawy i ściany boczne (${n}), razem ${sciany}.`,
      `Krawędzie: po ${n} w każdej z dwóch podstaw i ${n} bocznych, razem ${krawedzie}.`,
      `Wierzchołki: po ${n} w każdej z dwóch podstaw, razem ${wierzcholki}.`][i];
  }
  return [`Ściany to 1 podstawa i ściany boczne (${n}), razem ${sciany}.`,
    `Krawędzie: ${n} w podstawie i ${n} bocznych, razem ${krawedzie}.`,
    `Wierzchołki: ${n} w podstawie i 1 poza nią, razem ${wierzcholki}.`][i];
};

const rozpoznawanie = g('rozpoznawanie-bryl', zTalii([
  ['przedmiot', 'opis', 'elementy'],
  ['opis', 'elementy', 'podstawa'],
  ['razem', 'z-krawedzi', 'klasyfikacja'],
], (los, poziom, typ) => {
  const klucz = (dane) => `kl5.rozpoznawanie-bryl:${typ}:${dane}`;
  const rodzaj = los.wybierz(['graniastosłup', 'ostrosłup']);
  const n = los.calkowita(3, poziom === 1 ? 6 : 8);
  const wszystkie = ELEMENTY[rodzaj](n);
  if (typ === 'przedmiot') {
    const [co, dobra, bledne, powod] = los.wybierz(PRZEDMIOTY);
    return {
      klucz: klucz(co),
      tresc: `Jaką bryłę przypomina kształtem ${co}?`,
      poprawna: dobra,
      dystraktory: los.tasuj(bledne).slice(0, 3),
      omowienie: `${powod} Odpowiedź: ${dobra}.`,
    };
  }
  if (typ === 'opis') {
    const [opis, dobra, powod] = los.wybierz(OPISY);
    return {
      klucz: klucz(dobra),
      tresc: `Która bryła ${opis}?`,
      poprawna: dobra,
      dystraktory: trzyZPuli(los, dobra, BRYLY),
      omowienie: `${powod} Odpowiedź: ${dobra}.`,
    };
  }
  if (typ === 'elementy') {
    const i = los.calkowita(0, 2);
    const w = wszystkie[i];
    return wynik(los, klucz(`${rodzaj}:${n}:${i}`), `Ile ${CZESCI[i]} ma ${nazwaBryly(rodzaj, n)}?`,
      w, '', [...ELEMENTY[rodzaj === 'ostrosłup' ? 'graniastosłup' : 'ostrosłup'](n), n, w + 1, w - 1], zBudowy(rodzaj, n, i));
  }
  if (typ === 'podstawa') {
    const i = los.wybierz([0, 1]);
    const w = wszystkie[i];
    return {
      klucz: klucz(`${rodzaj}:${n}:${i}`),
      tresc: `Pewien ${rodzaj} ma ${w} ${i === 0 ? formy(w, 'ścianę', 'ściany', 'ścian') : formy(w, 'krawędź', 'krawędzie', 'krawędzi')}. Jaki wielokąt jest jego podstawą?`,
      poprawna: WIELOKAT[n],
      dystraktory: trzyZPuli(los, WIELOKAT[n], [-3, -2, -1, 1, 2, 3].map((d) => WIELOKAT[n + d]).filter(Boolean)),
      // Od podanej liczby do liczby boków podstawy.
      omowienie: `${i === 0
        ? `${rodzaj === 'graniastosłup' ? 'Dwie ściany to podstawy' : 'Jedna ściana to podstawa'}, więc ścian bocznych jest ${w} − ${w - n} = ${n}. Podstawa ma tyle boków, ile jest ścian bocznych.`
        : `W ${rodzaj === 'graniastosłup' ? 'graniastosłupie' : 'ostrosłupie'} krawędzi jest ${w / n} razy więcej niż boków podstawy: ${w} : ${w / n} = ${n}.`} Podstawą jest ${WIELOKAT[n]}. Odpowiedź: ${WIELOKAT[n]}.`,
    };
  }
  if (typ === 'razem') {
    const [i, j] = rosnaco(los.tasuj([0, 1, 2]).slice(0, 2));
    const w = wszystkie[i] + wszystkie[j];
    return wynik(los, klucz(`${rodzaj}:${n}:${i}${j}`), `Ile razem ${CZESCI[i]} i ${CZESCI[j]} ma ${nazwaBryly(rodzaj, n)}?`,
      w, '', [wszystkie[0] + wszystkie[1] + wszystkie[2], w - n, w + n, w + 2, w - 2],
      `${zBudowy(rodzaj, n, i)} ${zBudowy(rodzaj, n, j)} Razem: ${wszystkie[i]} + ${wszystkie[j]} = ${w}.`);
  }
  if (typ === 'z-krawedzi') {
    const e = wszystkie[1];
    const i = los.wybierz([0, 2]);
    const w = wszystkie[i];
    return wynik(los, klucz(`${rodzaj}:${n}:${i}`), `Pewien ${rodzaj} ma ${e} ${formy(e, 'krawędź', 'krawędzie', 'krawędzi')}. Ile ma ${CZESCI[i]}?`,
      w, '', [n, e - w, w + 1, w - 1, e / 2 + 2], `W ${rodzaj === 'graniastosłup' ? 'graniastosłupie' : 'ostrosłupie'} krawędzi jest ${e / n} razy więcej niż boków podstawy: ${e} : ${e / n} = ${n}. ${zBudowy(rodzaj, n, i)}`);
  }
  const podstawa = los.wybierz(['kwadrat', 'kwadrat', 'prostokąt', 'trójkąt', 'trapez']);
  const a = los.calkowita(3, 12);
  const h = podstawa === 'kwadrat' && los.liczba() < 0.5 ? a : a + los.calkowita(1, 9);
  const [dobra, opisPodstawy, powod] = {
    kwadrat: [h === a ? KLASY_GRANIASTOSLUPA[0] : KLASY_GRANIASTOSLUPA[1], `kwadrat o boku ${a} cm`,
      h === a ? 'Wszystkie krawędzie są równe, a ściany są kwadratami.' : 'Ściany są prostokątami, ale wysokość jest inna niż bok podstawy.'],
    prostokąt: [KLASY_GRANIASTOSLUPA[1], `prostokąt o bokach ${a} cm i ${a + 1} cm`, 'Wszystkie ściany są prostokątami, ale krawędzie nie są równe.'],
    trójkąt: [KLASY_GRANIASTOSLUPA[2], `trójkąt o wszystkich bokach długości ${a} cm`, 'Podstawy są trójkątami, a prostopadłościan ma wszystkie ściany prostokątne.'],
    trapez: [KLASY_GRANIASTOSLUPA[2], `trapez o podstawach ${a} cm i ${a + 4} cm, który nie jest równoległobokiem`, 'Dwie ściany prostopadłościanu leżące naprzeciw siebie są jednakowymi prostokątami, a tu podstawa nie jest prostokątem.'],
  }[podstawa];
  return {
    klucz: klucz(`${podstawa}:${a}:${h}`),
    tresc: `Graniastosłup prosty ma w podstawie ${opisPodstawy}, a jego wysokość to ${h} cm. Jaka to bryła?`,
    poprawna: dobra,
    dystraktory: KLASY_GRANIASTOSLUPA.filter((x) => x !== dobra),
    omowienie: `${powod} Odpowiedź: ${dobra}.`,
  };
}));

// --- Objętość ---

const objetosc = g('objetosc', zTalii([
  ['szescian', 'prostopadloscian', 'klocki'],
  ['prostopadloscian', 'krawedz', 'pole-podstawy'],
  ['z-sumy-krawedzi', 'z-pola-sciany', 'zaleznosci', 'male-szesciany'],
], (los, poziom, typ) => {
  // Pudełko z klockami mierzymy w centymetrach.
  const j = los.wybierz(poziom === 1 || typ === 'male-szesciany' ? ['cm'] : ['cm', 'dm', 'm']);
  const klucz = (dane) => `kl5.objetosc:${typ}:${dane}:${j}`;
  const [a, b, c] = [0, 1, 2].map(() => los.calkowita(2, [8, 15, 20][poziom - 1]));
  const v = a * b * c;
  const wymiary = `${a} ${j} × ${b} ${j} × ${c} ${j}`;
  const szescienne = `${j}³`;

  if (typ === 'szescian') {
    const k = los.calkowita(2, 12);
    return wynik(los, klucz(k), `Sześcian ma krawędź długości ${k} ${j}. Jaka jest jego objętość?`,
      k ** 3, szescienne, [6 * k * k, k * k, 3 * k, 12 * k], `Objętość sześcianu to krawędź razy krawędź razy krawędź: ${k} · ${k} · ${k} = ${k ** 3}.`);
  }
  if (typ === 'prostopadloscian') {
    return wynik(los, klucz(rosnaco([a, b, c])), `Prostopadłościan ma wymiary ${wymiary}. Jaka jest jego objętość?`,
      v, szescienne, [2 * (a * b + a * c + b * c), a * b + c, a + b + c, 4 * (a + b + c)], `Mnożymy trzy wymiary: ${a} · ${b} · ${c} = ${v}.`);
  }
  if (typ === 'klocki') {
    return wynik(los, klucz(rosnaco([a, b, c])), `Prostopadłościan zbudowano z sześcianów o krawędzi 1 cm. Liczba sześcianów wzdłuż długości to ${a}, wzdłuż szerokości ${b}, a wzdłuż wysokości ${c}. Jaka jest jego objętość?`,
      v, 'cm³', [a * b + c, a + b + c, 2 * (a * b + a * c + b * c), a * b], `Liczba sześcianów w jednej warstwie to ${a} · ${b} = ${a * b}, a warstw jest tyle, ile sześcianów wzdłuż wysokości, czyli ${c}. Razem ${a * b} · ${c} = ${v}. Każdy ma objętość 1 cm³.`);
  }
  if (typ === 'krawedz') {
    return wynik(los, klucz(`${rosnaco([a, b])}:${c}`), `Objętość prostopadłościanu jest równa ${lb(v)} ${szescienne}, a dwie jego krawędzie mają ${a} ${j} i ${b} ${j}. Jaką długość ma trzecia krawędź?`,
      c, j, [v / a, v - a - b, a * b, c + 2], `Pole podstawy: ${a} · ${b} = ${a * b}. Trzecia krawędź: ${lb(v)} : ${a * b} = ${c}.`);
  }
  if (typ === 'pole-podstawy') {
    const p = a * b;
    return wynik(los, klucz(`${p}:${c}`), `Pole podstawy prostopadłościanu jest równe ${p} ${j}², a jego wysokość ma ${c} ${j}. Jaka jest objętość tej bryły?`,
      v, szescienne, [p + c, 2 * p + c, p * c * 6, p * p * c], `Objętość to pole podstawy razy wysokość: ${p} · ${c} = ${lb(v)}.`);
  }
  if (typ === 'z-sumy-krawedzi') {
    const k = los.calkowita(2, 15);
    return wynik(los, klucz(k), `Suma długości wszystkich krawędzi sześcianu jest równa ${12 * k} ${j}. Jaka jest objętość tego sześcianu?`,
      k ** 3, szescienne, [(12 * k) ** 2, 6 * k * k, k * k, 12 * k * 3], `Krawędź: ${12 * k} : 12 = ${k}. Objętość: ${k} · ${k} · ${k} = ${lb(k ** 3)}.`);
  }
  if (typ === 'z-pola-sciany') {
    const k = los.calkowita(2, 15);
    return wynik(los, klucz(k), `Jedna ściana sześcianu ma pole ${k * k} ${j}². Jaka jest objętość tego sześcianu?`,
      k ** 3, szescienne, [6 * k * k, k * k * k * k, k * k * 3, (k * k) / 2], `Krawędź ma ${k} ${j}, bo ${k} · ${k} = ${k * k}. Objętość: ${k * k} · ${k} = ${lb(k ** 3)}.`);
  }
  if (typ === 'zaleznosci') {
    const k = los.calkowita(2, 4);
    const d = los.calkowita(1, 8);
    const x = los.calkowita(2, 12);
    const w = x * k * x * (x + d);
    return wynik(los, klucz(`${x}:${k}:${d}`), `Długość prostopadłościanu to ${x} ${j}, szerokość jest ${k} razy większa od długości, a wysokość o ${d} ${j} większa od długości. Jaka jest objętość tej bryły?`,
      w, szescienne, [x * (x + k) * (x + d), x * k * x * d, x + k * x + x + d, w / k], `Szerokość: ${k} · ${x} = ${k * x}. Wysokość: ${x} + ${d} = ${x + d}. Objętość: ${x} · ${k * x} · ${x + d} = ${lb(w)}.`);
  }
  const s = los.calkowita(2, 5);
  const [p, q, r] = [0, 1, 2].map(() => los.calkowita(2, 6));
  const w = p * q * r;
  return wynik(los, klucz(`${s}:${rosnaco([p, q, r])}`), `Pudełko ma wymiary ${p * s} ${j} × ${q * s} ${j} × ${r * s} ${j}. Ile sześciennych klocków o krawędzi ${s} ${j} zmieści się w nim najwięcej?`,
    w, '', [w * s * s * s / s, w * s, p + q + r, w * s * s],
    `Liczby klocków wzdłuż kolejnych krawędzi: ${p * s} : ${s} = ${p}, ${q * s} : ${s} = ${q}, ${r * s} : ${s} = ${r}. Razem: ${p} · ${q} · ${r} = ${w}.`);
}));

// --- Jednostki objętości i pojemności ---

// Wartość w cm³.
const V = { ml: 1, 'cm³': 1, l: 1000, 'dm³': 1000, 'm³': 1000000 };
const PARY = [['l', 'ml'], ['dm³', 'cm³'], ['l', 'cm³'], ['dm³', 'ml'], ['m³', 'dm³'], ['m³', 'l']];
const ZALEZNOSCI = '1 cm³ = 1 ml, 1 dm³ = 1 l, 1 l = 1000 ml, 1 m³ = 1000 dm³.';

const jednostkiObjetosci = g('jednostki-objetosci', zTalii([
  ['na-mniejsze', 'na-wieksze', 'rownowazne'],
  ['dwumianowane', 'porcje', 'porownanie'],
  ['akwarium-dm', 'akwarium-cm', 'z-przecinkiem', 'zostalo'],
], (los, poziom, typ) => {
  const klucz = (dane) => `kl5.jednostki-objetosci:${typ}:${dane}`;

  if (typ === 'na-mniejsze' || typ === 'na-wieksze') {
    const [duza, mala] = los.wybierz(PARY);
    const n = los.calkowita(2, 60);
    const wMale = typ === 'na-mniejsze';
    const [dane, z, na] = wMale ? [n, duza, mala] : [n * 1000, mala, duza];
    const w = wMale ? n * 1000 : n;
    return wynik(los, klucz(`${dane}:${z}:${na}`), `Ile ${na} to ${lb(dane)} ${z}?`,
      w, na, wMale ? [n * 100, n * 10, n * 10000, n * 1000000] : [n * 10, n * 100, n * 1000, n * 10000],
      `1 ${duza} = 1000 ${mala}. ${wMale ? `${n} · 1000 = ${lb(w)}` : `${lb(dane)} : 1000 = ${n}`}.`);
  }
  if (typ === 'rownowazne') {
    const [z, na] = los.tasuj(los.wybierz([['ml', 'cm³'], ['l', 'dm³']]));
    const n = los.calkowita(2, 900);
    return wynik(los, klucz(`${n}:${z}:${na}`), `Ile ${na} to ${n} ${z}?`,
      n, na, [n * 1000, n * 10, n * 100, Math.floor(n / 10)], `1 ${z} to dokładnie tyle samo co 1 ${na}.`);
  }
  if (typ === 'dwumianowane') {
    const [duza, mala] = los.wybierz([['l', 'ml'], ['dm³', 'cm³'], ['m³', 'dm³']]);
    const n = los.calkowita(1, 20);
    const r = los.calkowita(1, 999);
    const w = n * 1000 + r;
    return wynik(los, klucz(`${n}:${r}:${duza}`), `Ile ${mala} to razem ${n} ${duza} ${r} ${mala}?`,
      w, mala, [n * 100 + r, n + r, n * 10000 + r, n * 10 + r], `1 ${duza} = 1000 ${mala}. Razem: ${n} · 1000 + ${r} = ${lb(w)}.`);
  }
  if (typ === 'porcje') {
    // Każda z tych porcji mieści się w litrze całkowitą liczbę razy.
    const porcja = los.wybierz([100, 125, 200, 250, 500]);
    const l = los.calkowita(1, 12);
    const w = (l * 1000) / porcja;
    return wynik(los, klucz(`${l}:${porcja}`), `Ile szklanek o pojemności ${porcja} ml można napełnić do pełna, mając ${l} l soku?`,
      w, '', [w * 10, l * porcja, w + l, w - 1], `${l} l to ${lb(l * 1000)} ml. ${lb(l * 1000)} : ${porcja} = ${w}.`);
  }
  if (typ === 'porownanie') {
    let ilosci;
    do {
      ilosci = ['ml', 'l', 'cm³', 'dm³'].map((j) => {
        const n = V[j] === 1 ? los.calkowita(2, 90) * los.wybierz([10, 100]) : los.calkowita(1, 9);
        return { tekst: `${lb(n)} ${j}`, cm3: n * V[j] };
      });
    } while (new Set(ilosci.map((x) => x.cm3)).size < 4);
    const najwieksza = los.liczba() < 0.5;
    const posortowane = [...ilosci].sort((x, y) => (najwieksza ? y.cm3 - x.cm3 : x.cm3 - y.cm3));
    const dobra = posortowane[0].tekst;
    return {
      klucz: klucz(`${najwieksza ? 'max' : 'min'}:${ilosci.map((x) => x.tekst).sort()}`),
      tresc: `Która z objętości jest ${najwieksza ? 'największa' : 'najmniejsza'}: ${los.tasuj(ilosci).map((x) => x.tekst).join('; ')}?`,
      poprawna: dobra,
      dystraktory: posortowane.slice(1).map((x) => x.tekst),
      omowienie: `${ZALEZNOSCI} W mililitrach: ${ilosci.map((x) => (x.tekst.endsWith(' ml') ? x.tekst : `${x.tekst} = ${lb(x.cm3)} ml`)).join('; ')}. ${najwieksza ? 'Największa' : 'Najmniejsza'} jest objętość ${dobra}. Odpowiedź: ${dobra}.`,
    };
  }
  if (typ === 'akwarium-dm') {
    const [a, b, c] = [0, 1, 2].map(() => los.calkowita(2, 12));
    const w = a * b * c;
    return wynik(los, klucz(rosnaco([a, b, c])), `Akwarium w kształcie prostopadłościanu ma wewnętrzne wymiary ${a} dm × ${b} dm × ${c} dm. Ile litrów wody zmieści się w nim najwięcej?`,
      w, 'l', [w * 1000, w * 10, a * b + c, 2 * (a * b + a * c + b * c)], `Objętość: ${a} · ${b} · ${c} = ${w} dm³, a 1 dm³ to 1 litr.`);
  }
  if (typ === 'akwarium-cm') {
    const [a, b, c] = [0, 1, 2].map(() => los.calkowita(2, 8) * 10);
    const w = (a * b * c) / 1000;
    return wynik(los, klucz(rosnaco([a, b, c])), `Pojemnik w kształcie prostopadłościanu ma wewnętrzne wymiary ${a} cm × ${b} cm × ${c} cm. Ile litrów wody zmieści się w nim najwięcej?`,
      w, 'l', [w * 1000, w * 10, w * 100, a + b + c], `Objętość: ${a} · ${b} · ${c} = ${lb(a * b * c)} cm³. 1 l = 1000 cm³, więc ${lb(a * b * c)} : 1000 = ${w}.`);
  }
  if (typ === 'z-przecinkiem') {
    const [duza, mala] = los.wybierz(PARY);
    const d = los.calkowita(11, 199);
    const n = d % 10 === 0 ? d + 5 : d;
    const w = n * 100;
    const zapis = dz(u(n, 10));
    return wynik(los, klucz(`${n}:${duza}:${mala}`), `Ile ${mala} to ${zapis} ${duza}?`,
      w, mala, [n * 10, n * 1000, n, Math.floor(n / 10) * 1000 + (n % 10)], `1 ${duza} = 1000 ${mala}, więc ${zapis} · 1000 = ${lb(w)}.`);
  }
  const l = los.calkowita(2, 10);
  const porcja = los.wybierz([150, 200, 250, 330]);
  const k = los.calkowita(2, Math.floor((l * 1000 - 1) / porcja));
  const w = l * 1000 - k * porcja;
  return wynik(los, klucz(`${l}:${k}:${porcja}`), `W baniaku było ${l} l wody. Odlano z niego ${k} ${formy(k, 'porcję', 'porcje', 'porcji')} po ${porcja} ml. Ile mililitrów wody zostało?`,
    w, 'ml', [l * 1000 - porcja, k * porcja, l * 100 - k * porcja, w + porcja], `${l} l to ${lb(l * 1000)} ml. Odlano ${k} · ${porcja} = ${lb(k * porcja)} ml. Zostało ${lb(l * 1000)} − ${lb(k * porcja)} = ${lb(w)}.`);
}));

export default [rozpoznawanie, objetosc, jednostkiObjetosci];
