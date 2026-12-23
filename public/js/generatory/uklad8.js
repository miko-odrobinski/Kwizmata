// Klasa VIII – układ współrzędnych: punkty symetryczne, odległości, środki i pola.
// Zadania opisane słownie, bez rysunków; uzupełniają generatory klasy VII.

import { u, dz } from './pomoc.js';
import { liczba, wPunkcie, punkt } from './zadania7.js';
import { rodzina, TROJKI } from './pomocgeo8.js';

const g = rodzina('uklad', 'uklad');
const kw = (x) => x * x;
const niezero = (los, max) => los.calkowita(1, max) * los.wybierz([1, -1]);
const naw = (n) => (n < 0 ? `(${n})` : `${n}`);
const CWIARTKI = ['I', 'II', 'III', 'IV'];
const cwiartka = ([x, y]) => CWIARTKI[x > 0 ? (y > 0 ? 0 : 3) : (y > 0 ? 1 : 2)];

// --- Punkty symetryczne ---

const symetriaPunktow = g('symetria-punktow', 'kl7.uklad-punkty', [
  ['os-x', 'os-y', 'poczatek'],
  ['prosta-pionowa', 'prosta-pozioma', 'cwiartka-obrazu', 'dwa-kroki'],
  ['prosta-ukosna', 'punkt-z-obrazu', 'zlozenie', 'cwiartka-obrazu'],
], (los, poziom, typ, id) => {
  const max = [6, 9, 14][poziom - 1];
  const [x, y] = [niezero(los, max), niezero(los, max)];
  const P = [x, y];
  if (typ === 'os-x') {
    return wPunkcie(los, id(x, y), `Jakie współrzędne ma obraz punktu ${punkt(P)} w symetrii osiowej względem osi x?`, [x, -y], [[-x, y], [-x, -y], [y, x], [x, y]],
      `Symetria względem osi x zmienia znak drugiej współrzędnej: ${punkt([x, -y])}.`);
  }
  if (typ === 'os-y') {
    return wPunkcie(los, id(x, y, 'y'), `Jakie współrzędne ma obraz punktu ${punkt(P)} w symetrii osiowej względem osi y?`, [-x, y], [[x, -y], [-x, -y], [y, x], [x, y]],
      `Symetria względem osi y zmienia znak pierwszej współrzędnej: ${punkt([-x, y])}.`);
  }
  if (typ === 'poczatek') {
    return wPunkcie(los, id(x, y, 'o'), `Jakie współrzędne ma obraz punktu ${punkt(P)} w symetrii środkowej względem początku układu współrzędnych?`, [-x, -y], [[x, -y], [-x, y], [y, x], [-y, -x]],
      `Symetria środkowa względem początku układu zmienia znaki obu współrzędnych: ${punkt([-x, -y])}.`);
  }
  if (typ === 'prosta-pionowa') {
    const a = niezero(los, max);
    return wPunkcie(los, id(a, x, y), `Punkt P = ${punkt(P)} odbito symetrycznie względem prostej x = ${a}. Jakie współrzędne ma obraz?`, [2 * a - x, y], [[a - x, y], [-x, y], [x, 2 * a - y], [x + a, y]],
      `Prosta jest pionowa, więc druga współrzędna się nie zmienia. Pierwsza: 2 · ${a} − ${naw(x)} = ${2 * a - x}.`);
  }
  if (typ === 'prosta-pozioma') {
    const a = niezero(los, max);
    return wPunkcie(los, id(a, x, y, 'p'), `Punkt P = ${punkt(P)} odbito symetrycznie względem prostej y = ${a}. Jakie współrzędne ma obraz?`, [x, 2 * a - y], [[x, a - y], [x, -y], [2 * a - x, y], [x, y + a]],
      `Prosta jest pozioma, więc pierwsza współrzędna się nie zmienia. Druga: 2 · ${a} − ${naw(y)} = ${2 * a - y}.`);
  }
  if (typ === 'cwiartka-obrazu') {
    const [wzgledem, w] = los.wybierz([['osi x', [x, -y]], ['osi y', [-x, y]], ['początku układu współrzędnych', [-x, -y]]]);
    const nr = cwiartka(w);
    return {
      klucz: id(wzgledem, x, y),
      tresc: `W której ćwiartce układu współrzędnych leży obraz punktu ${punkt(P)} w symetrii względem ${wzgledem}?`,
      poprawna: { tekst: nr, wartosc: nr },
      dystraktory: CWIARTKI.filter((c) => c !== nr).map((c) => ({ tekst: c, wartosc: c })),
      omowienie: `Obraz ma współrzędne ${punkt(w)}. Pierwsza jest ${w[0] > 0 ? 'dodatnia' : 'ujemna'}, a druga ${w[1] > 0 ? 'dodatnia' : 'ujemna'}, więc punkt leży w ćwiartce ${nr}. Odpowiedź: ${nr}.`,
    };
  }
  if (typ === 'dwa-kroki') {
    return wPunkcie(los, id(x, y, 'd'), `Punkt P = ${punkt(P)} odbito symetrycznie względem osi x, a otrzymany punkt odbito symetrycznie względem osi y. Jakie współrzędne ma punkt końcowy?`, [-x, -y], [[x, -y], [-x, y], [x, y], [-y, -x]],
      `Po pierwszym odbiciu mamy ${punkt([x, -y])}, po drugim ${punkt([-x, -y])}. Dwie symetrie osiowe względem prostopadłych osi dają symetrię środkową względem początku układu.`);
  }
  if (typ === 'prosta-ukosna') {
    const ukosna = los.wybierz(['y = x', 'y = −x']);
    const w = ukosna === 'y = x' ? [y, x] : [-y, -x];
    return wPunkcie(los, id(ukosna, x, y), `Punkt P = ${punkt(P)} odbito symetrycznie względem prostej ${ukosna}. Jakie współrzędne ma obraz?`, w,
      [[x, -y], [-x, y], [-x, -y], ukosna === 'y = x' ? [-y, -x] : [y, x]],
      ukosna === 'y = x' ? `Symetria względem prostej y = x zamienia współrzędne miejscami: ${punkt([y, x])}.` : `Symetria względem prostej y = −x zamienia współrzędne miejscami i zmienia oba znaki: ${punkt([-y, -x])}.`);
  }
  if (typ === 'punkt-z-obrazu') {
    const [wzgledem, obraz, oryginal] = los.wybierz([
      ['osi x', [x, -y], P], ['osi y', [-x, y], P], ['początku układu współrzędnych', [-x, -y], P]]);
    // Obraz jest dany; pytamy o punkt wyjściowy.
    return wPunkcie(los, id(wzgledem, x, y, 'z'), `Obrazem punktu K w symetrii względem ${wzgledem} jest punkt ${punkt(obraz)}. Jakie współrzędne ma punkt K?`, oryginal,
      [[-oryginal[0], oryginal[1]], [oryginal[0], -oryginal[1]], [-oryginal[0], -oryginal[1]], [oryginal[1], oryginal[0]]],
      `Symetria jest odwracalna: odbicie obrazu względem ${wzgledem} daje punkt wyjściowy, czyli ${punkt(oryginal)}.`);
  }
  // zlozenie: odbicie względem osi y i przesunięcie
  const [dx, dy] = [niezero(los, 6), niezero(los, 6)];
  const w = [-x + dx, y + dy];
  return wPunkcie(los, id(x, y, dx, dy), `Punkt P = ${punkt(P)} odbito symetrycznie względem osi y, a potem w otrzymanym punkcie pierwszą współrzędną ${dx > 0 ? 'zwiększono' : 'zmniejszono'} o ${Math.abs(dx)}, a drugą ${dy > 0 ? 'zwiększono' : 'zmniejszono'} o ${Math.abs(dy)}. Jakie współrzędne ma punkt końcowy?`, w,
    [[x + dx, y + dy], [-x - dx, y - dy], [-x + dy, y + dx], [-x, y]],
    `Odbicie względem osi y daje ${punkt([-x, y])}. Po przesunięciu: (${-x} + ${naw(dx)}; ${y} + ${naw(dy)}) = ${punkt(w)}.`);
});

// --- Odległości, środki i pola ---

const odleglosci = g('odleglosci-i-pola', 'kl7.uklad-odcinki', [
  ['odleglosc-obrazu', 'srodek-obrazu', 'pole-prostokata'],
  ['trapez-z-obrazu', 'obwod-z-obrazu', 'odleglosc-ukosna'],
  ['dlugosc-srodkowej', 'pole-rownoramiennego', 'odleglosc-ukosna', 'trapez-z-obrazu'],
], (los, poziom, typ, id) => {
  const max = [6, 9, 12][poziom - 1];
  if (typ === 'odleglosc-obrazu') {
    const [x, y] = [niezero(los, max), niezero(los, max)];
    const os = los.wybierz(['x', 'y']);
    const w = 2 * Math.abs(os === 'x' ? y : x);
    return liczba(los, id(os, x, y), `Punkt A = ${punkt([x, y])} odbito symetrycznie względem osi ${os}. Jaką długość ma odcinek łączący punkt A z jego obrazem?`, w, '',
      [w / 2, Math.abs(x) + Math.abs(y), 2 * Math.abs(os === 'x' ? x : y), w + 1],
      `Odległość punktu A od osi ${os} to ${os === 'x' ? `|${y}|` : `|${x}|`} = ${w / 2}. Obraz leży po drugiej stronie osi w tej samej odległości, więc odcinek ma 2 · ${w / 2} = ${w}.`);
  }
  if (typ === 'srodek-obrazu') {
    const [x, y] = [niezero(los, max), niezero(los, max)];
    const os = los.wybierz(['x', 'y']);
    const w = os === 'x' ? [x, 0] : [0, y];
    return wPunkcie(los, id(os, x, y, 's'), `Punkt P = ${punkt([x, y])} odbito symetrycznie względem osi ${os} i otrzymano punkt P′. Jakie współrzędne ma środek odcinka PP′?`, w,
      [os === 'x' ? [0, y] : [x, 0], [0, 0], [x, -y], [-x, y]],
      `Środek odcinka łączącego punkt z jego obrazem leży na osi symetrii. Średnia ${os === 'x' ? `drugich współrzędnych: (${y} + ${naw(-y)}) : 2 = 0, a pierwsze są równe ${x}` : `pierwszych współrzędnych: (${x} + ${naw(-x)}) : 2 = 0, a drugie są równe ${y}`}. Środek to ${punkt(w)}.`);
  }
  if (typ === 'pole-prostokata') {
    const a = los.calkowita(1, max);
    const [y1, y2] = [niezero(los, max), niezero(los, max)];
    if (y1 === y2) return null;
    const h = Math.abs(y1 - y2);
    return liczba(los, id(a, y1, y2), `Punkty A = ${punkt([a, y1])} i B = ${punkt([a, y2])} odbito symetrycznie względem osi y, otrzymując punkty A′ i B′. Ile jednostek kwadratowych ma pole czworokąta ABB′A′?`, 2 * a * h, '',
      [a * h, 4 * a * h, 2 * (a + h), 2 * a * (Math.abs(y1) + Math.abs(y2))],
      `Czworokąt ABB′A′ jest prostokątem. Odległość punktu A od A′ to 2 · ${a} = ${2 * a}, a długość odcinka AB to |${y1} − ${naw(y2)}| = ${h}. Pole: ${2 * a} · ${h} = ${2 * a * h}.`);
  }
  if (typ === 'trapez-z-obrazu') {
    const [x1, y1] = [niezero(los, max), los.calkowita(1, max)];
    let x2 = niezero(los, max);
    if (x2 === x1) x2 = x1 + 3;
    const y2 = los.calkowita(1, max);
    if (y1 === y2) return null;
    const h = Math.abs(x2 - x1);
    return liczba(los, id(x1, y1, x2, y2), `Punkty A = ${punkt([x1, y1])} i B = ${punkt([x2, y2])} odbito symetrycznie względem osi x, otrzymując punkty A′ i B′. Ile jednostek kwadratowych ma pole czworokąta ABB′A′?`, (y1 + y2) * h, '',
      [(y1 + y2) * h * 2, u((y1 + y2) * h, 2), 2 * y1 * y2, Math.abs(y1 - y2) * h],
      `Czworokąt ABB′A′ jest trapezem: odcinki AA′ i BB′ są pionowe, mają długości 2 · ${y1} = ${2 * y1} oraz 2 · ${y2} = ${2 * y2}. Wysokością jest odległość poziomych współrzędnych |${x2} − ${naw(x1)}| = ${h}. Pole: (${2 * y1} + ${2 * y2}) · ${h} : 2 = ${(y1 + y2) * h}.`);
  }
  if (typ === 'obwod-z-obrazu') {
    const [a, b, c] = TROJKI[los.calkowita(0, TROJKI.length - 1)];
    const x = niezero(los, max);
    const bx = x + a * los.wybierz([1, -1]);
    return liczba(los, id(x, bx, a, b), `Punkt A = ${punkt([x, b])} odbito symetrycznie względem osi x i otrzymano punkt A′. Punkt B = ${punkt([bx, 0])} leży na osi x. Jaki obwód ma trójkąt AA′B?`, 2 * b + 2 * c, '',
      [2 * b + c, b + 2 * c, 2 * (a + b), 2 * a + 2 * c],
      `Odcinek AA′ ma długość 2 · ${b} = ${2 * b}. Odcinki AB i A′B są równe i mają długość √(${a}² + ${b}²) = ${c}, bo różnica pierwszych współrzędnych to ${a}, a drugich ${b}. Obwód: ${2 * b} + 2 · ${c} = ${2 * b + 2 * c}.`);
  }
  if (typ === 'odleglosc-ukosna') {
    const [a, b, c] = TROJKI[los.calkowita(0, TROJKI.length - 1)];
    const y1 = los.calkowita(1, b - 1);
    const y2 = b - y1;
    const x1 = niezero(los, max);
    const x2 = x1 + a * los.wybierz([1, -1]);
    return liczba(los, id(x1, y1, x2, y2), `Punkty A = ${punkt([x1, y1])} i B = ${punkt([x2, y2])} leżą nad osią x. Punkt B′ jest obrazem punktu B w symetrii względem osi x. Jaką długość ma odcinek AB′?`, c, '',
      [a + b, b, Math.abs(a - b), c * c],
      `Punkt B′ ma współrzędne ${punkt([x2, -y2])}. Różnica pierwszych współrzędnych to ${a}, a drugich ${y1} − ${naw(-y2)} = ${b}. Z twierdzenia Pitagorasa AB′ = √(${a}² + ${b}²) = ${c}.`);
  }
  if (typ === 'dlugosc-srodkowej') {
    const [a, b, c] = TROJKI[los.calkowita(0, TROJKI.length - 1)];
    const A = [niezero(los, max), niezero(los, max)];
    const M = [A[0] + a * los.wybierz([1, -1]), A[1] + b * los.wybierz([1, -1])];
    const d = [niezero(los, 6), niezero(los, 6)];
    const B = [M[0] + d[0], M[1] + d[1]];
    const C = [M[0] - d[0], M[1] - d[1]];
    return liczba(los, id(...A, ...B, ...C), `Trójkąt ABC ma wierzchołki A = ${punkt(A)}, B = ${punkt(B)} i C = ${punkt(C)}. Jaką długość ma środkowa poprowadzona z wierzchołka A (odcinek łączący A ze środkiem boku BC)?`, c, '',
      [a + b, kw(c), Math.abs(a - b), c + 1],
      `Środek boku BC: ((${B[0]} + ${naw(C[0])}) : 2; (${B[1]} + ${naw(C[1])}) : 2) = ${punkt(M)}. Różnice współrzędnych punktów A i środka to ${a} oraz ${b}, więc długość środkowej to √(${a}² + ${b}²) = ${c}.`);
  }
  // pole-rownoramiennego: podstawa symetryczna względem osi y
  const [p, y0] = [los.calkowita(1, max), niezero(los, max)];
  const h = los.calkowita(2, max);
  return liczba(los, id(p, y0, h), `Wierzchołki trójkąta ABC to A = ${punkt([-p, y0])}, B = ${punkt([p, y0])} oraz C = ${punkt([0, y0 + h])}. Ile jednostek kwadratowych ma pole tego trójkąta?`, p * h, '',
    [2 * p * h, u(p * h, 2), p + h, p * (y0 + h)],
    `Podstawa AB jest pozioma i ma długość ${p} − (${-p}) = ${2 * p}. Wysokość to różnica drugich współrzędnych punktu C i podstawy: ${y0 + h} − ${naw(y0)} = ${h}. Pole: ${2 * p} · ${h} : 2 = ${p * h}.`);
});

export default [symetriaPunktow, odleglosci];
