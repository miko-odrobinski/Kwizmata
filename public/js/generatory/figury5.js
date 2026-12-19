// Klasa V – kąty, trójkąty i czworokąty (opisy słowne, bez rysunków i konstrukcji).

import { generator, lb, trzy, trzyZPuli, zJednostka, rosnaco, rozne, formy } from './pomoc.js';

const g = (nazwa, generuj) => generator(`kl5.figury.${nazwa}`, 'figury', `kl5.${nazwa}`, generuj);

const stopnie = (x) => ({ tekst: `${x}°`, wartosc: x });
const cm = (x) => zJednostka(x, 'cm');
// Wniosek z największego kąta trójkąta.
const porownanie = (k) => (k === 90 ? 'To kąt prosty.' : k > 90 ? 'To więcej niż 90°, więc jest rozwarty.' : 'To mniej niż 90°, więc wszystkie kąty są ostre.');
const stopni = (n) => `${n} ${formy(n, 'stopień', 'stopnie', 'stopni')}`;

// Zadanie, którego wynikiem jest miara kąta albo długość.
const liczbowe = (los, klucz, tresc, w, bledne, opis, format = stopnie, max = 359) => ({
  klucz,
  tresc,
  poprawna: format(w),
  dystraktory: trzy(los, w, bledne, format, { krok: format === stopnie ? 10 : 1, dobre: (k) => k <= max }),
  omowienie: `${opis} Odpowiedź: ${format(w).tekst}.`,
});

// --- Kąty wierzchołkowe i przyległe ---

const DWIE_PROSTE = 'Dwie proste przecinają się i tworzą cztery kąty.';

const katyPrzylegle = g('katy-przylegle', (los, poziom) => {
  const typ = los.wybierz([
    ['przylegly', 'wierzcholkowy'],
    ['dwa-wierzcholkowe', 'o-wiecej', 'pozostale-trzy'],
    ['razy', 'trzy-katy', 'o-wiecej-mniejszy'],
  ][poziom - 1]);
  const klucz = (dane) => `kl5.katy-przylegle:${typ}:${dane}`;
  // Bez 90°, żeby kąt przyległy i wierzchołkowy miały różne miary.
  const a = los.calkowita(2, 34) * 5 + (poziom === 1 ? 0 : los.calkowita(0, 4));
  const bezProstego = a === 90 ? 95 : a;

  if (typ === 'przylegly') {
    const x = bezProstego;
    return liczbowe(los, klucz(x), `${DWIE_PROSTE} Jeden z nich ma ${x}°. Jaką miarę ma kąt przyległy do niego?`,
      180 - x, [x, 360 - x, Math.abs(90 - x), 180 + x],
      `Kąty przyległe tworzą razem kąt półpełny. 180° − ${x}° = ${180 - x}°.`);
  }
  if (typ === 'wierzcholkowy') {
    const x = bezProstego;
    return liczbowe(los, klucz(x), `${DWIE_PROSTE} Jeden z nich ma ${x}°. Jaką miarę ma kąt wierzchołkowy do niego?`,
      x, [180 - x, 360 - x, Math.abs(90 - x), 2 * x],
      `Kąty wierzchołkowe mają równe miary, więc drugi kąt też ma ${x}°.`);
  }
  if (typ === 'dwa-wierzcholkowe') {
    const x = bezProstego;
    return liczbowe(los, klucz(x), `${DWIE_PROSTE} Suma miar dwóch kątów wierzchołkowych wynosi ${2 * x}°. Jaką miarę ma kąt przyległy do jednego z nich?`,
      180 - x, [x, Math.abs(180 - 2 * x), 360 - 2 * x, 2 * x],
      `Kąty wierzchołkowe są równe, więc każdy ma ${x}°. Kąt przyległy uzupełnia go do 180°: 180° − ${x}° = ${180 - x}°.`);
  }
  if (typ === 'pozostale-trzy') {
    const x = bezProstego;
    return liczbowe(los, klucz(x), `${DWIE_PROSTE} Jeden z nich ma ${x}°. Ile wynosi suma miar trzech pozostałych kątów?`,
      360 - x, [180 - x, 180 + x, 3 * x, 2 * (180 - x)],
      `Cztery kąty tworzą razem kąt pełny. 360° − ${x}° = ${360 - x}°.`);
  }
  if (typ === 'o-wiecej' || typ === 'o-wiecej-mniejszy') {
    const d = 2 * los.calkowita(3, 75);
    const wiekszy = 90 + d / 2;
    const w = typ === 'o-wiecej' ? wiekszy : 180 - wiekszy;
    return liczbowe(los, klucz(d), `Dwa kąty są przyległe. Jeden z nich jest o ${d}° większy od drugiego. Jaką miarę ma ${typ === 'o-wiecej' ? 'większy' : 'mniejszy'} kąt?`,
      w, [180 - w, 180 - d, 90, d / 2, 90 + d],
      `Po odjęciu różnicy od 180 zostaje suma dwóch kątów równych mniejszemu: 180 − ${d} = ${180 - d}. Mniejszy kąt to ${180 - d} : 2 = ${180 - wiekszy}, czyli ma ${stopni(180 - wiekszy)}. Większy to ${180 - wiekszy} + ${d} = ${wiekszy}, czyli ${stopni(wiekszy)}.`);
  }
  if (typ === 'razy') {
    const k = los.wybierz([2, 3, 4, 5, 8, 9, 11, 14, 17]);
    const ktory = los.wybierz(['mniejszy', 'większy']);
    const x = 180 / (k + 1);
    const w = ktory === 'mniejszy' ? x : k * x;
    return liczbowe(los, klucz(`${k}:${ktory}`), `Dwa kąty są przyległe. Jeden z nich jest ${k} razy większy od drugiego. Jaką miarę ma ${ktory} z tych kątów?`,
      w, [180 - w, Math.round(180 / k), 90, x * 2],
      `Mniejszy kąt to jedna część, a większy ma ich ${k}. Razem części: ${k + 1}. Jedna część to 180 : ${k + 1} = ${x}, czyli ${stopni(x)}. Większy kąt to ${k} · ${x} = ${k * x}, czyli ${stopni(k * x)}.`);
  }
  const czwarty = los.calkowita(4, 34) * 5;
  const x = czwarty === 90 ? 80 : czwarty;
  const s = 360 - x;
  return liczbowe(los, klucz(s), `${DWIE_PROSTE} Suma miar trzech z nich wynosi ${s}°. Jaką miarę ma kąt przyległy do czwartego kąta?`,
    180 - x, [x, s - 90, 360 - s + 10, Math.round(s / 3)],
    `Czwarty kąt ma 360° − ${s}° = ${x}°. Kąt przyległy do niego ma 180° − ${x}° = ${180 - x}°.`);
});

// --- Rodzaje i budowa trójkątów ---

const RODZAJE_KATOWE = ['ostrokątny', 'prostokątny', 'rozwartokątny', 'taki trójkąt nie istnieje'];
const RODZAJE_BOKOWE = ['równoboczny', 'równoramienny, ale nie równoboczny', 'różnoboczny', 'taki trójkąt nie istnieje'];
const zRodzajow = (klucz, tresc, dobra, pula, opis) => ({
  klucz,
  tresc,
  poprawna: dobra,
  dystraktory: pula.filter((x) => x !== dobra),
  omowienie: `${opis} Odpowiedź: ${dobra}.`,
});

const da = ([a, b, c]) => a + b > c && a + c > b && b + c > a;
const boki = (t) => t.map((x) => `${x} cm`).join(', ');

// Kąty trójkąta zadanego rodzaju.
function katy(los, rodzaj) {
  const a = rodzaj === 'prostokątny' ? 90
    : rodzaj === 'rozwartokątny' ? los.calkowita(91, 150) : los.calkowita(61, 85);
  const b = rodzaj === 'ostrokątny' ? los.calkowita(91 - a + 5, 89) : los.calkowita(5, 180 - a - 5);
  return [a, b, 180 - a - b];
}

// Trójka odcinków, z których da się (albo nie da się) zbudować trójkąt.
function trojka(los, mozliwa, max, naGranicy) {
  const a = los.calkowita(2, max);
  const b = los.calkowita(2, max);
  const c = mozliwa
    ? los.calkowita(Math.abs(a - b) + 1, a + b - 1)
    : a + b + (naGranicy ? 0 : los.calkowita(0, max));
  return rosnaco([a, b, c]);
}

const trojkaty = g('trojkaty', (los, poziom) => {
  const typ = los.wybierz([
    ['wg-katow', 'wg-bokow', 'mozliwy'],
    ['mozliwy', 'niemozliwy', 'dwa-katy'],
    ['trzeci-bok', 'ramiona', 'ile-dlugosci'],
  ][poziom - 1]);
  const klucz = (dane) => `kl5.trojkaty:${typ}:${dane}`;

  if (typ === 'wg-katow' || typ === 'dwa-katy') {
    const rodzaj = los.wybierz(RODZAJE_KATOWE);
    const istnieje = rodzaj !== 'taki trójkąt nie istnieje';
    if (typ === 'wg-katow') {
      const t = los.tasuj(katy(los, istnieje ? rodzaj : los.wybierz(RODZAJE_KATOWE.slice(0, 3))));
      // Trójkąt nieistniejący: jeden kąt zmieniony tak, że suma nie jest równa 180°.
      if (!istnieje) t[0] += los.calkowita(1, 6) * 5;
      const suma = t[0] + t[1] + t[2];
      return zRodzajow(klucz(rosnaco(t)), `Trójkąt ma kąty ${t.map((x) => `${x}°`).join(', ')}. Jaki to trójkąt ze względu na kąty?`,
        rodzaj, RODZAJE_KATOWE, istnieje
          ? `Największy kąt ma ${Math.max(...t)}°. ${porownanie(Math.max(...t))}`
          : `Suma kątów trójkąta to 180°, a tutaj ${t.join(' + ')} = ${suma}.`);
    }
    let a;
    let b;
    let c;
    if (istnieje) [a, b, c] = los.tasuj(katy(los, rodzaj));
    else {
      a = los.calkowita(60, 150);
      b = 180 - a + los.calkowita(0, 25);
    }
    return zRodzajow(klucz(rosnaco([a, b])), `Dwa kąty trójkąta mają miary ${a}° i ${b}°. Jaki to trójkąt ze względu na kąty?`,
      rodzaj, RODZAJE_KATOWE, istnieje
        ? `Trzeci kąt ma 180° − ${a}° − ${b}° = ${c}°. ${porownanie(Math.max(a, b, c))}`
        : `Te dwa kąty mają razem ${a + b}°, więc na trzeci kąt nic nie zostaje, a suma kątów trójkąta to tylko 180°.`);
  }

  if (typ === 'wg-bokow') {
    const rodzaj = los.wybierz(RODZAJE_BOKOWE);
    const a = los.calkowita(3, 30);
    let t;
    if (rodzaj === RODZAJE_BOKOWE[0]) t = [a, a, a];
    else if (rodzaj === RODZAJE_BOKOWE[1]) {
      let b;
      do b = los.calkowita(2, 2 * a - 1);
      while (b === a);
      t = [a, a, b];
    } else if (rodzaj === RODZAJE_BOKOWE[2]) {
      const b = a + los.calkowita(1, 8);
      t = [a, b, los.calkowita(b + 1, a + b - 1)];
    } else t = [a, a + 2, 2 * a + 2 + los.calkowita(0, 5)];
    return zRodzajow(klucz(rosnaco(t)), `Dane są odcinki: ${boki(los.tasuj(t))}. Jaki trójkąt ze względu na boki można z nich zbudować?`,
      rodzaj, RODZAJE_BOKOWE, da(t)
        ? `Trójkąt istnieje, bo najdłuższy bok jest krótszy od sumy dwóch pozostałych. ${{ [RODZAJE_BOKOWE[0]]: 'Wszystkie trzy boki są równe.', [RODZAJE_BOKOWE[1]]: 'Dokładnie dwa boki są równe.', [RODZAJE_BOKOWE[2]]: 'Każdy bok ma inną długość.' }[rodzaj]}`
        : `Najdłuższy odcinek ma ${Math.max(...t)} cm i nie jest krótszy od sumy dwóch pozostałych.`);
  }

  if (typ === 'mozliwy' || typ === 'niemozliwy') {
    const szukamMozliwego = typ === 'mozliwy';
    const max = poziom === 1 ? 10 : 30;
    const dobra = trojka(los, szukamMozliwego, max, los.liczba() < 0.5);
    const zle = new Map();
    while (zle.size < 3) {
      // Przy jednej z błędnych trójek suma dwóch boków jest równa trzeciemu.
      const t = trojka(los, !szukamMozliwego, max, zle.size === 0);
      zle.set(String(t), t);
    }
    const wszystkie = los.tasuj([dobra, ...zle.values()]);
    const [a, b, c] = dobra;
    return {
      klucz: klucz(wszystkie.map((t) => t.join('-')).sort()),
      tresc: `Z których odcinków ${szukamMozliwego ? '' : 'nie '}można zbudować ${szukamMozliwego ? 'trójkąt' : 'trójkąta'} (długości w cm): ${wszystkie.map((t) => t.join(', ')).join('; ')}?`,
      poprawna: boki(dobra),
      dystraktory: [...zle.values()].map(boki),
      omowienie: `Trójkąt można zbudować, gdy suma dwóch krótszych boków jest większa od najdłuższego. Tutaj ${a} + ${b} = ${a + b}, a najdłuższy bok ma ${c} cm. Odpowiedź: ${boki(dobra)}.`,
    };
  }

  if (typ === 'trzeci-bok') {
    const a = los.calkowita(4, 30);
    const b = a + los.calkowita(2, 20);
    const w = los.calkowita(b - a + 1, a + b - 1);
    const zle = rozne(3, () => los.wybierz([b - a, a + b, a + b + los.calkowita(1, 10), los.calkowita(1, b - a)]));
    return {
      klucz: klucz(`${a}:${b}:${rosnaco([w, ...zle])}`),
      tresc: `Dwa boki trójkąta mają ${a} cm i ${b} cm. Która długość może być długością trzeciego boku (w cm): ${los.tasuj([w, ...zle]).join('; ')}?`,
      poprawna: cm(w),
      dystraktory: zle.map(cm),
      omowienie: `Trzeci bok musi być dłuższy niż ${b} − ${a} = ${b - a} i krótszy niż ${a} + ${b} = ${a + b} (w cm). Odpowiedź: ${w} cm.`,
    };
  }

  if (typ === 'ramiona') {
    const a = los.calkowita(2, 25);
    const b = 2 * a + los.calkowita(0, 15);
    const w = 2 * b + a;
    const [x, y] = rosnaco([a, b]);
    return liczbowe(los, klucz(`${x}:${y}`), `Trójkąt równoramienny ma boki długości ${a} cm i ${b} cm. Jaki jest obwód tego trójkąta?`,
      w, [2 * a + b, a + b, 2 * (a + b), 3 * b],
      `Ramiona nie mogą mieć po ${a} cm, bo ${a} + ${a} = ${2 * a}, a to nie jest więcej niż ${b}. Ramiona mają po ${b} cm: 2 · ${b} + ${a} = ${w}.`, cm, 999);
  }

  const a = los.calkowita(3, 30);
  const b = a + los.calkowita(1, 25);
  const w = 2 * a - 1;
  return {
    klucz: klucz(`${a}:${b}`),
    tresc: `Dwa boki trójkąta mają ${a} cm i ${b} cm, a trzeci bok ma całkowitą liczbę centymetrów. Ile różnych długości może mieć trzeci bok?`,
    poprawna: w,
    // Błędy: liczone także długości graniczne.
    dystraktory: trzy(los, w, [2 * a + 1, 2 * a, a + b - 1, a, b - a]),
    omowienie: `Trzeci bok jest dłuższy niż ${b - a} cm i krótszy niż ${a + b} cm, czyli ma od ${b - a + 1} do ${a + b - 1} cm. To ${a + b - 1} − ${b - a} = ${w} długości. Odpowiedź: ${w}.`,
  };
});

// --- Suma kątów trójkąta ---

const katyTrojkata = g('katy-trojkata', (los, poziom) => {
  const typ = los.wybierz([
    ['trzeci', 'prostokatny'],
    ['przy-podstawie', 'miedzy-ramionami', 'ostre-o-wiecej'],
    ['zewnetrzny', 'trzy-zaleznosci', 'rozwarty-rownoramienny'],
  ][poziom - 1]);
  const klucz = (dane) => `kl5.katy-trojkata:${typ}:${dane}`;
  const kat = (tresc, dane, w, bledne, opis) => liczbowe(los, klucz(dane), tresc, w, bledne, opis, stopnie, 179);

  if (typ === 'trzeci') {
    const a = los.calkowita(4, 20) * 5;
    const b = los.calkowita(3, Math.floor((175 - a) / 5)) * 5;
    const w = 180 - a - b;
    return kat(`Dwa kąty trójkąta mają miary ${a}° i ${b}°. Jaką miarę ma trzeci kąt?`, rosnaco([a, b]), w,
      [a + b, 180 - a, 180 - b, 360 - a - b], `Suma kątów trójkąta to 180°: 180° − ${a}° − ${b}° = ${w}°.`);
  }
  if (typ === 'prostokatny') {
    const a = los.calkowita(5, 85);
    return kat(`Jeden z kątów ostrych trójkąta prostokątnego ma ${a}°. Jaką miarę ma drugi kąt ostry?`, a, 90 - a,
      [180 - a, a, 90 + a, 100 - a], `Kąty ostre trójkąta prostokątnego mają razem 90°: 90° − ${a}° = ${90 - a}°.`);
  }
  if (typ === 'przy-podstawie') {
    const c = 2 * los.calkowita(5, 80);
    const w = (180 - c) / 2;
    return kat(`W trójkącie równoramiennym kąt między ramionami ma ${c}°. Jaką miarę ma każdy z kątów przy podstawie?`, c, w,
      [180 - c, c, Math.abs(180 - 2 * c), w + c / 2], `Kąty przy podstawie są równe. 180 − ${c} = ${180 - c}, a ${180 - c} : 2 = ${w}.`);
  }
  if (typ === 'miedzy-ramionami') {
    const a = los.calkowita(15, 85);
    const w = 180 - 2 * a;
    return kat(`W trójkącie równoramiennym kąt przy podstawie ma ${a}°. Jaką miarę ma kąt między ramionami?`, a, w,
      [180 - a, a, (180 - a) / 2, 90 - a], `Oba kąty przy podstawie mają po ${a}°. 180 − 2 · ${a} = ${w}.`);
  }
  if (typ === 'ostre-o-wiecej') {
    const d = 2 * los.calkowita(2, 40);
    const w = 45 + d / 2;
    return kat(`W trójkącie prostokątnym jeden kąt ostry jest o ${d}° większy od drugiego. Jaką miarę ma większy kąt ostry?`, d, w,
      [90 - w, 90 - d, 90 + d / 2, 45 + d], `Kąty ostre mają razem 90°. Mniejszy: 90 − ${d} = ${90 - d}, ${90 - d} : 2 = ${90 - w}. Większy: ${90 - w} + ${d} = ${w}.`);
  }
  if (typ === 'zewnetrzny') {
    const a = los.calkowita(20, 80);
    const b = los.calkowita(20, 90);
    const e = a + b;
    return kat(`Kąt przyległy do kąta trójkąta przy wierzchołku C ma ${e}°. Kąt przy wierzchołku A ma ${a}°. Jaką miarę ma kąt przy wierzchołku B?`, `${e}:${a}`, b,
      [180 - e, 180 - a, e, 180 - e + a], `Kąt przy C ma 180° − ${e}° = ${180 - e}°. Kąt przy B: 180° − ${a}° − ${180 - e}° = ${b}°.`);
  }
  if (typ === 'trzy-zaleznosci') {
    let k;
    let d;
    let x;
    do {
      k = los.calkowita(2, 5);
      d = los.calkowita(2, 12) * 5;
      x = (180 - d) / (k + 2);
    } while (!Number.isInteger(x));
    const w = Math.max(k * x, x + d);
    return kat(`W trójkącie drugi kąt jest ${k} razy większy od pierwszego, a trzeci jest o ${d}° większy od pierwszego. Jaką miarę ma największy kąt?`, `${k}:${d}`, w,
      [x, Math.min(k * x, x + d), 180 - w, k * 60], `Po odjęciu ${d} od 180 zostaje ${180 - d}. Liczba równych części w tej reszcie to ${k + 2}, więc jedna część to (180 − ${d}) : ${k + 2} = ${x}. Kąty mają miary ${x}°, ${k * x}° i ${x + d}°.`);
  }
  const c = 2 * los.calkowita(46, 80);
  const w = (180 - c) / 2;
  return kat(`Trójkąt równoramienny ma kąt o mierze ${c}°. Jaką miarę ma każdy z dwóch pozostałych kątów?`, c, w,
    [180 - c, c / 2, 2 * w + 10, 90 - w], `Kąt ${c}° jest rozwarty, więc nie może być dwóch takich kątów: to kąt między ramionami. (180 − ${c}) : 2 = ${w}.`);
});

// --- Czworokąty ---

// Cechy, które dana figura ma zawsze.
const FIGURY = ['kwadrat', 'prostokąt', 'romb', 'równoległobok', 'trapez'];
const CECHY = {
  'wszystkie boki równej długości': ['kwadrat', 'romb'],
  'wszystkie kąty proste': ['kwadrat', 'prostokąt'],
  'przekątne równej długości': ['kwadrat', 'prostokąt'],
  'przekątne prostopadłe': ['kwadrat', 'romb'],
};
// Dlaczego pozostałe czworokąty nie muszą mieć danej cechy.
const BRAK_CECHY = {
  'wszystkie boki równej długości': 'Prostokąt, równoległobok i trapez mogą mieć boki różnej długości.',
  'wszystkie kąty proste': 'Romb, równoległobok i trapez nie muszą mieć kątów prostych.',
  'przekątne równej długości': 'W rombie, równoległoboku i trapezie przekątne mogą mieć różne długości.',
  'przekątne prostopadłe': 'W prostokącie, równoległoboku i trapezie przekątne nie muszą być prostopadłe.',
};
const OSIE = [
  ['kwadrat', 4, 'Dwie osie łączą środki przeciwległych boków, a dwie zawierają przekątne.'],
  ['prostokąt, który nie jest kwadratem', 2, 'Osie łączą środki przeciwległych boków. Przekątne nie są osiami symetrii.'],
  ['romb, który nie jest kwadratem', 2, 'Osie symetrii rombu zawierają jego przekątne.'],
  ['trapez równoramienny, który ma tylko jedną parę boków równoległych', 1, 'Jedyna oś przechodzi przez środki obu podstaw.'],
  ['równoległobok, który nie jest ani prostokątem, ani rombem', 0, 'Żadna prosta nie dzieli go na dwie części będące swoim lustrzanym odbiciem.'],
];

const czworokaty = g('czworokaty', (los, poziom) => {
  const typ = los.wybierz([
    ['cecha', 'osie', 'kat-naprzeciw'],
    ['dwie-cechy', 'kat-sasiedni', 'bok', 'kat-trapezu'],
    ['czwarty-kat', 'trapez-rownoramienny', 'katy-razy', 'ramie'],
  ][poziom - 1]);
  const klucz = (dane) => `kl5.czworokaty:${typ}:${dane}`;
  const kat = (tresc, dane, w, bledne, opis) => liczbowe(los, klucz(dane), tresc, w, bledne, opis);

  if (typ === 'cecha' || typ === 'dwie-cechy') {
    const nazwy = Object.keys(CECHY);
    let wybrane;
    let pasujace;
    do {
      wybrane = los.tasuj(nazwy).slice(0, typ === 'cecha' ? 1 : 2);
      pasujace = FIGURY.filter((f) => wybrane.every((c) => CECHY[c].includes(f)));
    } while (!pasujace.length);
    const dobra = los.wybierz(pasujace);
    const zle = los.tasuj(FIGURY.filter((f) => !pasujace.includes(f))).slice(0, 3);
    return {
      klucz: klucz(`${[...wybrane].sort().join('+')}:${[dobra, ...zle].sort()}`),
      tresc: `Który z czworokątów ma zawsze ${[...wybrane].sort().join(' oraz ')}: ${los.tasuj([dobra, ...zle]).join('; ')}?`,
      poprawna: dobra,
      dystraktory: zle,
      omowienie: `Każdy ${dobra} ma ${wybrane.join(' oraz ')}. ${wybrane.map((c) => BRAK_CECHY[c]).join(' ')} Odpowiedź: ${dobra}.`,
    };
  }
  if (typ === 'osie') {
    const [figura, w, opis] = los.wybierz(OSIE);
    return {
      klucz: klucz(figura),
      tresc: `Ile osi symetrii ma ${figura}?`,
      poprawna: w,
      dystraktory: trzyZPuli(los, w, [0, 1, 2, 4]),
      omowienie: `${opis} Odpowiedź: ${w}.`,
    };
  }
  if (typ === 'kat-naprzeciw' || typ === 'kat-sasiedni') {
    const figura = los.wybierz(['równoległoboku', 'rombu']);
    let a = los.calkowita(25, 155);
    if (a === 90) a = 75;
    const naprzeciw = typ === 'kat-naprzeciw';
    const w = naprzeciw ? a : 180 - a;
    return kat(`Jeden z kątów ${figura} ma ${a}°. Jaką miarę ma kąt ${naprzeciw ? 'leżący naprzeciw niego' : 'sąsiedni (przy tym samym boku)'}?`, `${figura}:${a}`, w,
      [180 - w, 360 - a, Math.abs(90 - a), 360 - 2 * a], naprzeciw
        ? `Przeciwległe kąty ${figura} są równe, więc ten kąt też ma ${a}°.`
        : `Kąty przy jednym boku ${figura} mają razem 180°: 180° − ${a}° = ${w}°.`);
  }
  if (typ === 'bok') {
    const a = los.calkowita(3, 40);
    const b = los.calkowita(3, 40);
    const ob = 2 * (a + b);
    return liczbowe(los, klucz(`${a}:${b}`), `Obwód równoległoboku jest równy ${ob} cm, a jeden z jego boków ma ${a} cm. Jaką długość ma bok sąsiedni?`,
      b, [ob - a, ob - 2 * a, a + b, b + a / 2], `Przeciwległe boki są równe. ${ob} : 2 = ${a + b} to suma dwóch sąsiednich boków, więc ${a + b} − ${a} = ${b}.`, cm, 999);
  }
  if (typ === 'kat-trapezu') {
    const a = los.calkowita(25, 85);
    return kat(`W trapezie kąt przy dłuższej podstawie ma ${a}°. Jaką miarę ma kąt przy krótszej podstawie, leżący przy tym samym ramieniu?`, a, 180 - a,
      [a, 90 - a, 360 - a, 90 + a], `Kąty przy jednym ramieniu trapezu mają razem 180°: 180° − ${a}° = ${180 - a}°.`);
  }
  if (typ === 'trapez-rownoramienny') {
    const a = los.calkowita(91, 150);
    return kat(`Trapez równoramienny ma kąt o mierze ${a}°. Jaką miarę ma jego kąt ostry?`, a, 180 - a,
      [a - 90, a, 360 - 2 * a, (360 - a) / 3], `W trapezie równoramiennym kąty przy każdej podstawie są równe, a kąty przy ramieniu mają razem 180°. 180° − ${a}° = ${180 - a}°.`);
  }
  if (typ === 'czwarty-kat') {
    let t;
    let w;
    do {
      t = [0, 1, 2].map(() => los.calkowita(50, 140));
      w = 360 - t[0] - t[1] - t[2];
    } while (w < 30 || w > 170);
    return kat(`Trzy kąty czworokąta mają miary ${t.map((x) => `${x}°`).join(', ')}. Jaką miarę ma czwarty kąt?`, rosnaco(t), w,
      [Math.abs(180 - w), w + 10, w + 90, t[0]], `Przekątna dzieli czworokąt na dwa trójkąty, więc suma kątów to 360°. 360 − ${t.join(' − ')} = ${w}.`);
  }
  if (typ === 'katy-razy') {
    const k = los.wybierz([2, 3, 4, 5, 8, 9, 11]);
    const ktory = los.wybierz(['ostry', 'rozwarty']);
    const x = 180 / (k + 1);
    const w = ktory === 'ostry' ? x : k * x;
    return kat(`W równoległoboku kąt rozwarty jest ${k} razy większy od kąta ostrego. Jaką miarę ma kąt ${ktory}?`, `${k}:${ktory}`, w,
      [180 - w, Math.round(360 / (k + 1)), 90, Math.round(180 / k)], `Kąty przy jednym boku mają razem 180°. Kąt ostry: 180 : ${k + 1} = ${x}. Kąt rozwarty: ${k} · ${x} = ${k * x}.`);
  }
  const a = los.calkowita(10, 40);
  const b = los.calkowita(3, a - 2);
  const r = los.calkowita(Math.floor((a - b) / 2) + 1, 30);
  const ob = a + b + 2 * r;
  return liczbowe(los, klucz(`${a}:${b}:${r}`), `Trapez równoramienny ma podstawy długości ${a} cm i ${b} cm, a jego obwód jest równy ${lb(ob)} cm. Jaką długość ma jedno ramię?`,
    r, [ob - a - b, ob - a, Math.round(ob / 4), r + 2], `Na oba ramiona zostaje ${ob} − ${a} − ${b} = ${2 * r}. Ramiona są równe: ${2 * r} : 2 = ${r}.`, cm, 999);
});

export default [katyPrzylegle, trojkaty, katyTrojkata, czworokaty];
