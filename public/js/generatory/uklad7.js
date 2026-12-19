// Klasa VII – układ współrzędnych opisany słownie: punkty, odcinki i pola figur.
// Bez rysunków: odczytywanie z wykresu i zaznaczanie punktów nie są sprawdzane.

import { u, dz, rozne, formy } from './pomoc.js';
import { pierw, trzyRozne } from './pomoc7.js';
import { nwd } from './ulamki.js';
import { rodzina, liczba, wybor, wPunkcie, punkt, zPierwiastka } from './zadania7.js';

const g = rodzina('kl7.uklad', 'pola-uklad');

// Współrzędna różna od zera o module do "max".
const niezero = (los, max) => los.calkowita(1, max) * los.wybierz([1, -1]);
const losowy = (los, max) => [los.calkowita(-max, max), los.calkowita(-max, max)];
const CWIARTKI = ['I', 'II', 'III', 'IV'];
const cwiartka = ([x, y]) => CWIARTKI[x > 0 ? (y > 0 ? 0 : 3) : (y > 0 ? 1 : 2)];
const kratek = (n) => `${n} ${formy(n, 'jednostkę', 'jednostki', 'jednostek')}`;
const wPrawo = (dx) => `${kratek(Math.abs(dx))} w ${dx > 0 ? 'prawo' : 'lewo'}`;
const wGore = (dy) => `${kratek(Math.abs(dy))} w ${dy > 0 ? 'górę' : 'dół'}`;
const nawias = (n) => (n < 0 ? `(${dz(n)})` : `${n}`);
const roznicaZapis = (p, q) => `${dz(Math.max(p, q))} − ${nawias(Math.min(p, q))}`;

// --- Punkty ---

const punkty = g('punkty', 'kl7.uklad-punkty', [
  ['opis', 'cwiartka', 'od-osi'],
  ['przesuniecie', 'ktory-punkt', 'prostokat'],
  ['warunki', 'start', 'rownoleglobok', 'po-przesunieciu'],
], (los, poziom, typ, id) => {
  const max = [6, 9, 15][poziom - 1];
  const p = [niezero(los, max), niezero(los, max)];
  const [x, y] = p;
  if (typ === 'opis') {
    return wPunkcie(los, id(x, y), `Punkt P otrzymano, przesuwając początek układu współrzędnych o ${wPrawo(x)} i ${wGore(y)}. Jakie współrzędne ma P?`, p,
      [[y, x], [-x, y], [x, -y], [-x, -y]],
      `Ruch w prawo/lewo zmienia pierwszą współrzędną, a w górę/dół drugą (w lewo i w dół – na ujemne).`);
  }
  if (typ === 'cwiartka') {
    return wybor(los, id(x, y), `W której ćwiartce układu współrzędnych leży punkt ${punkt(p)}?`, cwiartka(p), CWIARTKI,
      `Pierwsza współrzędna jest ${x > 0 ? 'dodatnia' : 'ujemna'}, a druga ${y > 0 ? 'dodatnia' : 'ujemna'}, więc to ćwiartka ${cwiartka(p)}.`);
  }
  if (typ === 'od-osi') {
    const os = los.wybierz(['x', 'y']);
    const w = Math.abs(os === 'x' ? y : x);
    return liczba(los, id(os, x, y), `W jakiej odległości od osi ${os} leży punkt ${punkt(p)}?`, w, '',
      [Math.abs(os === 'x' ? x : y), Math.abs(x) + Math.abs(y), 2 * w, w + 1],
      `Odległość od osi ${os} to wartość bezwzględna ${os === 'x' ? 'drugiej' : 'pierwszej'} współrzędnej.`);
  }
  if (typ === 'przesuniecie') {
    const d = [niezero(los, 8), niezero(los, 8)];
    const w = [x + d[0], y + d[1]];
    return wPunkcie(los, id(x, y, ...d), `Punkt A = ${punkt(p)} przesunięto o ${wPrawo(d[0])} i ${wGore(d[1])}. Jakie współrzędne ma otrzymany punkt?`, w,
      [[x - d[0], y - d[1]], [x + d[1], y + d[0]], [x + d[0], y - d[1]], [x - d[0], y + d[1]]],
      `Do pierwszej współrzędnej dodajemy ${dz(d[0])}, a do drugiej ${dz(d[1])}.`);
  }
  if (typ === 'ktory-punkt') {
    const nr = los.calkowita(0, 3);
    const a = los.calkowita(1, max);
    const b = los.calkowita(1, max);
    const wszystkie = [[a, b], [-a, b], [-a, -b], [a, -b]];
    return wybor(los, id(nr, a, b), `Który punkt leży w ćwiartce ${CWIARTKI[nr]} układu współrzędnych?`, punkt(wszystkie[nr]), wszystkie.map(punkt),
      `W ćwiartce ${CWIARTKI[nr]} pierwsza współrzędna jest ${nr === 0 || nr === 3 ? 'dodatnia' : 'ujemna'}, a druga ${nr < 2 ? 'dodatnia' : 'ujemna'}.`);
  }
  if (typ === 'prostokat') {
    const q = [x + niezero(los, 8), y + niezero(los, 8)];
    const w = [x, q[1]];
    return wPunkcie(los, id(x, y, ...q), `Boki prostokąta ABCD są równoległe do osi układu. A = ${punkt(p)}, B = ${punkt([q[0], y])}, C = ${punkt(q)}. Jakie współrzędne ma wierzchołek D?`, w,
      [[q[0], y], [q[1], x], [-x, q[1]], [x, -q[1]]],
      `D leży nad lub pod A (ta sama pierwsza współrzędna) i na tej samej wysokości co C.`);
  }
  if (typ === 'warunki') {
    const nr = los.calkowita(0, 3);
    const [a, b] = rozne(2, () => los.calkowita(1, max));
    const [sx, sy] = [[1, 1], [-1, 1], [-1, -1], [1, -1]][nr];
    return wPunkcie(los, id(nr, a, b), `Punkt P leży w ćwiartce ${CWIARTKI[nr]}. Jego odległość od osi x wynosi ${a}, a od osi y wynosi ${b}. Jakie współrzędne ma P?`, [sx * b, sy * a],
      [[sx * a, sy * b], [-sx * b, sy * a], [sx * b, -sy * a], [-sx * a, -sy * b]],
      `Odległość od osi y to moduł pierwszej współrzędnej (${b}), a od osi x – moduł drugiej (${a}). Znaki wynikają z ćwiartki.`);
  }
  if (typ === 'start') {
    const d = [niezero(los, 10), niezero(los, 10)];
    const k = [x + d[0], y + d[1]];
    return wPunkcie(los, id(x, y, ...d), `Po przesunięciu punktu K o ${wPrawo(d[0])} i ${wGore(d[1])} otrzymano punkt ${punkt(k)}. Jakie współrzędne miał punkt K?`, p,
      [[k[0] + d[0], k[1] + d[1]], [k[0] - d[1], k[1] - d[0]], [k[0] - d[0], k[1] + d[1]], [k[0] + d[0], k[1] - d[1]]],
      `Cofamy przesunięcie: od współrzędnych punktu ${punkt(k)} odejmujemy odpowiednio ${dz(d[0])} i ${dz(d[1])}.`);
  }
  if (typ === 'rownoleglobok') {
    const u1 = [niezero(los, 7), los.calkowita(-3, 3)];
    let v;
    do v = [los.calkowita(-4, 4), niezero(los, 7)]; while (u1[0] * v[1] === u1[1] * v[0]);
    const [B, C, D] = [[x + u1[0], y + u1[1]], [x + u1[0] + v[0], y + u1[1] + v[1]], [x + v[0], y + v[1]]];
    return wPunkcie(los, id(x, y, ...u1, ...v), `W równoległoboku ABCD (wierzchołki w tej kolejności) A = ${punkt(p)}, B = ${punkt(B)}, C = ${punkt(C)}. Jakie współrzędne ma D?`, D,
      [[x - v[0], y - v[1]], [C[0] + u1[0], C[1] + u1[1]], [B[0] + v[1], B[1] + v[0]]],
      `Przejście od B do C jest takie samo jak od A do D: o ${dz(v[0])} w pierwszej i ${dz(v[1])} w drugiej współrzędnej.`);
  }
  const d = [niezero(los, 10), niezero(los, 10)];
  const w = [x + d[0], y + d[1]];
  // Punkt docelowy na osi nie leży w żadnej ćwiartce.
  if (!w[0] || !w[1]) return null;
  return wybor(los, id(x, y, ...d), `Punkt ${punkt(p)} przesunięto o ${wPrawo(d[0])} i ${wGore(d[1])}. W której ćwiartce się znalazł?`, cwiartka(w), CWIARTKI,
    `Nowe współrzędne to ${punkt(w)}, więc punkt leży w ćwiartce ${cwiartka(w)}.`);
});

// --- Odcinki i punkty kratowe na prostej ---

const naProstej = (A, B) => (P) => (B[0] - A[0]) * (P[1] - A[1]) === (B[1] - A[1]) * (P[0] - A[0]);
const TROJKI = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15]];

const odcinki = g('odcinki', 'kl7.uklad-odcinki', [
  ['rownolegly', 'srodek', 'kolejny'],
  ['koniec', 'ukosny', 'prosta', 'srodek'],
  ['niewymierny', 'prosta-skrocona', 'ile-kratowych', 'obwod'],
], (los, poziom, typ, id) => {
  const A = losowy(los, [6, 9, 12][poziom - 1]);
  if (typ === 'rownolegly') {
    const d = niezero(los, 12);
    const os = los.wybierz(['x', 'y']);
    const B = os === 'x' ? [A[0] + d, A[1]] : [A[0], A[1] + d];
    const [a, b] = os === 'x' ? [A[0], B[0]] : [A[1], B[1]];
    return liczba(los, id(...A, ...B), `Jaką długość ma odcinek o końcach ${punkt(A)} i ${punkt(B)}?`, Math.abs(d), '',
      [Math.abs(a + b), Math.abs(d) + 1, Math.abs(d) - 1, Math.abs(Math.abs(a) - Math.abs(b))],
      `Odcinek jest równoległy do osi ${os}, więc jego długość to różnica ${os === 'x' ? 'pierwszych' : 'drugich'} współrzędnych: ${roznicaZapis(a, b)} = ${Math.abs(d)}.`);
  }
  if (typ === 'srodek') {
    const pol = [niezero(los, 6), poziom === 1 ? niezero(los, 6) : los.calkowita(-6, 6)];
    const B = [A[0] + 2 * pol[0], A[1] + 2 * pol[1]];
    const S = [A[0] + pol[0], A[1] + pol[1]];
    return wPunkcie(los, id(...A, ...B), `Jakie współrzędne ma środek odcinka o końcach ${punkt(A)} i ${punkt(B)}?`, S,
      [[pol[0], pol[1]], [A[0] + B[0], A[1] + B[1]], [S[1], S[0]], [-S[0], S[1]]],
      `Współrzędne środka to średnie arytmetyczne współrzędnych końców: (${dz(A[0])} + ${nawias(B[0])}) : 2 = ${dz(S[0])} oraz (${dz(A[1])} + ${nawias(B[1])}) : 2 = ${dz(S[1])}.`);
  }
  if (typ === 'koniec') {
    const d = [niezero(los, 7), niezero(los, 7)];
    const S = [A[0] + d[0], A[1] + d[1]];
    const B = [S[0] + d[0], S[1] + d[1]];
    return wPunkcie(los, id(...A, ...S), `Punkt S = ${punkt(S)} jest środkiem odcinka AB, a A = ${punkt(A)}. Jakie współrzędne ma punkt B?`, B,
      [[A[0] - d[0], A[1] - d[1]], [(A[0] + S[0]) / 2, (A[1] + S[1]) / 2], [A[0] + S[0], A[1] + S[1]], d].filter((q) => q.every(Number.isInteger)),
      `Z A do S przechodzimy o (${dz(d[0])}; ${dz(d[1])}); od S do B trzeba wykonać taki sam krok.`);
  }
  if (typ === 'kolejny') {
    const d = [niezero(los, 4), niezero(los, 4)];
    const B = [A[0] + d[0], A[1] + d[1]];
    const k = los.calkowita(2, 3);
    const C = [A[0] + k * d[0], A[1] + k * d[1]];
    return wPunkcie(los, id(...A, ...B, k), `Punkty A = ${punkt(A)} i B = ${punkt(B)} wyznaczają prostą. Który z punktów także leży na tej prostej?`, C,
      [[C[0], C[1] + 1], [C[0] + 1, C[1]], [A[0] - d[0], A[1] + d[1]], [C[1], C[0]]],
      `Od A do B idziemy o (${dz(d[0])}; ${dz(d[1])}). Powtarzając ten krok od A ${k} razy, dostajemy punkt tej prostej.`,
      (p) => !naProstej(A, B)(p));
  }
  if (typ === 'prosta' || typ === 'prosta-skrocona') {
    let p;
    do p = [niezero(los, 5), niezero(los, 5)]; while (nwd(Math.abs(p[0]), Math.abs(p[1])) !== 1);
    const m = typ === 'prosta' ? 1 : los.calkowita(2, 4);
    const B = [A[0] + m * p[0], A[1] + m * p[1]];
    // Prosta skrócona: punkt między końcami lub poza nimi, nie będący wielokrotnością AB.
    const k = typ === 'prosta' ? los.wybierz([-3, -2, -1, 4, 5]) : los.wybierz([-1, 1, m + 1, -(m + 1)]);
    const C = [A[0] + k * p[0], A[1] + k * p[1]];
    return wPunkcie(los, id(...A, ...B, k), `Na prostej przechodzącej przez A = ${punkt(A)} i B = ${punkt(B)} leży dokładnie jeden z punktów w odpowiedziach. Który?`, C,
      [[C[0] + p[0], C[1]], [C[0], C[1] - p[1]], [A[0] - k * p[0], A[1] + k * p[1]], [C[1], C[0]]],
      `Najmniejszy krok między punktami kratowymi tej prostej to (${dz(p[0])}; ${dz(p[1])}). Punkt ${punkt(C)} otrzymamy, wykonując z A liczbę takich kroków równą ${dz(k)}.`,
      (q) => !naProstej(A, B)(q));
  }
  if (typ === 'ukosny') {
    const [a, b, c] = los.wybierz(TROJKI);
    const B = [A[0] + a * los.wybierz([1, -1]), A[1] + b * los.wybierz([1, -1])];
    return liczba(los, id(...A, ...B), `Jaką długość ma odcinek o końcach ${punkt(A)} i ${punkt(B)}?`, c, '',
      [a + b, b, c * c, b - a],
      `Odcinek jest przeciwprostokątną trójkąta o przyprostokątnych równoległych do osi, długości ${a} i ${b}: √(${a}² + ${b}²) = ${c}.`);
  }
  if (typ === 'niewymierny') {
    const [a, b] = rozne(2, () => los.calkowita(1, 9));
    const B = [A[0] + a * los.wybierz([1, -1]), A[1] + b * los.wybierz([1, -1])];
    const n = a * a + b * b;
    if (Number.isInteger(Math.sqrt(n))) return null;
    const dobra = zPierwiastka(n);
    return {
      klucz: id(...A, ...B),
      tresc: `Jaką długość ma odcinek o końcach ${punkt(A)} i ${punkt(B)}?`,
      poprawna: dobra,
      dystraktory: trzyRozne(los, dobra, [zPierwiastka(a + b), pierw(a + b, 1), zPierwiastka(Math.abs(a * a - b * b)), zPierwiastka(2 * n)], (i) => zPierwiastka(n + i)),
      omowienie: `Przyprostokątne równoległe do osi mają długości ${a} i ${b}, więc długość to √(${a}² + ${b}²) = √${n}.`,
    };
  }
  if (typ === 'ile-kratowych') {
    let p;
    do p = [los.calkowita(1, 6), los.calkowita(1, 6)]; while (nwd(p[0], p[1]) !== 1);
    const m = los.calkowita(2, 7);
    const B = [A[0] + m * p[0] * los.wybierz([1, -1]), A[1] + m * p[1] * los.wybierz([1, -1])];
    return liczba(los, id(...A, ...B), `Ile punktów o obu współrzędnych całkowitych leży na odcinku o końcach ${punkt(A)} i ${punkt(B)}, licząc oba końce?`, m + 1, '',
      [m - 1, m, m * p[0] + 1, m * p[1] + 1],
      `Współrzędne różnią się o ${m * p[0]} i ${m * p[1]}; największy wspólny dzielnik to ${m}. Odcinek dzieli się na ${m} ${formy(m, 'równy krok', 'równe kroki', 'równych kroków')}, więc punktów kratowych jest ${m} + 1 = ${m + 1}.`);
  }
  const [a, b, c] = los.wybierz(TROJKI);
  const [sx, sy] = [los.wybierz([1, -1]), los.wybierz([1, -1])];
  const [B, C] = [[A[0] + sx * a, A[1]], [A[0], A[1] + sy * b]];
  return liczba(los, id(...A, ...B, ...C), `Ile wynosi obwód trójkąta o wierzchołkach ${punkt(A)}, ${punkt(B)}, ${punkt(C)}?`, a + b + c, '',
    [a + b, 2 * (a + b), u(a * b, 2), a + b + c * c],
    `Dwa boki są równoległe do osi i mają ${a} oraz ${b}. Trzeci: √(${a}² + ${b}²) = ${c}. Obwód: ${a} + ${b} + ${c} = ${a + b + c}.`);
});

// --- Pola figur ---

const lista = (w) => w.map(punkt).join(', ');

const pola = g('pola', 'kl7.uklad-odcinki', [
  ['prostokat', 'prostokatny', 'kwadrat'],
  ['trojkat', 'trapez', 'rownoleglobok'],
  ['wysokosc', 'przekatne', 'ogolny'],
], (los, poziom, typ, id) => {
  const [x, y] = losowy(los, [5, 8, 10][poziom - 1]);
  const a = los.calkowita(2, [7, 10, 12][poziom - 1]);
  const h = los.calkowita(2, [7, 9, 12][poziom - 1]);
  const pole = (w, wynik, bledy, opis, figura) => liczba(los, id(...w.flat()), `Ile jednostek kwadratowych wynosi pole ${figura} o kolejnych wierzchołkach ${lista(w)}?`, wynik, '', bledy, opis);
  if (typ === 'prostokat') {
    return pole([[x, y], [x + a, y], [x + a, y + h], [x, y + h]], a * h, [2 * (a + h), (a + 1) * (h + 1), a + h, u(a * h, 2)],
      `Boki równoległe do osi mają ${a} i ${h}: ${a} · ${h} = ${a * h}.`, 'prostokąta');
  }
  if (typ === 'prostokatny') {
    return pole([[x, y], [x + a, y], [x, y + h]], u(a * h, 2), [a * h, a + h, u((a + 1) * (h + 1), 2)],
      `Przyprostokątne są równoległe do osi i mają ${a} oraz ${h}: ${a} · ${h} : 2 = ${dz(u(a * h, 2))}.`, 'trójkąta prostokątnego');
  }
  if (typ === 'kwadrat') {
    return pole([[x, y], [x + a, y], [x + a, y + a], [x, y + a]], a * a, [4 * a, 2 * a, (a + 1) * (a + 1)],
      `Bok kwadratu to ${a}, więc pole: ${a} · ${a} = ${a * a}.`, 'kwadratu');
  }
  if (typ === 'trojkat') {
    let t = los.calkowita(-3, a + 3);
    if (t === 0) t = a + 1;
    return pole([[x, y], [x + a, y], [x + t, y + h]], u(a * h, 2), [a * h, u(a * (h + 1), 2), u(Math.abs(t) * h, 2), a + h],
      `Podstawa leży równolegle do osi x i ma ${a}, a wysokość to różnica drugich współrzędnych: ${h}. Pole: ${a} · ${h} : 2 = ${dz(u(a * h, 2))}.`, 'trójkąta');
  }
  if (typ === 'trapez') {
    const b = a + los.calkowita(2, 6);
    const t = los.calkowita(0, b - a);
    return pole([[x, y], [x + b, y], [x + t + a, y + h], [x + t, y + h]], u((a + b) * h, 2), [(a + b) * h, b * h, a * h, u(b * h, 2)],
      `Podstawy są równoległe do osi x: ${b} i ${a}, a wysokość to ${h}. Pole: (${b} + ${a}) · ${h} : 2 = ${dz(u((a + b) * h, 2))}.`, 'trapezu');
  }
  if (typ === 'rownoleglobok') {
    const t = los.calkowita(1, 5);
    return pole([[x, y], [x + a, y], [x + a + t, y + h], [x + t, y + h]], a * h, [u(a * h, 2), (a + t) * h, 2 * (a + h), a * (h + 1)],
      `Podstawa ma ${a}, a wysokość opuszczona na nią to ${h} (różnica drugich współrzędnych): ${a} · ${h} = ${a * h}.`, 'równoległoboku');
  }
  if (typ === 'wysokosc') {
    const b = 2 * a;
    const S = a * h;
    const t = los.calkowita(1, b - 1);
    return liczba(los, id(x, y, b, h, t), `Trójkąt ma wierzchołki ${punkt([x, y])}, ${punkt([x + b, y])} oraz C o pierwszej współrzędnej ${dz(x + t)}, leżący powyżej podstawy. Jego pole wynosi ${S}. Jaka jest druga współrzędna punktu C?`, y + h, '',
      [h, u(y).dodaj(u(S, b)), y - h, y + 2 * h],
      `Podstawa ma ${b}, więc wysokość to 2 · ${S} : ${b} = ${h}. Druga współrzędna C jest o ${h} większa niż punktów podstawy: ${dz(y)} + ${h} = ${dz(y + h)}.`, { ujemne: true });
  }
  if (typ === 'przekatne') {
    const [l, p, d, g1] = [los.calkowita(1, 6), los.calkowita(1, 6), los.calkowita(1, 6), los.calkowita(1, 6)];
    const [e, f] = [l + p, d + g1];
    return pole([[x - l, y], [x, y - d], [x + p, y], [x, y + g1]], u(e * f, 2), [e * f, 2 * (e + f), u((e + 1) * f, 2)],
      `Przekątne są równoległe do osi, prostopadłe i mają ${e} oraz ${f}. Pole takiego czworokąta: ${e} · ${f} : 2 = ${dz(u(e * f, 2))}.`, 'czworokąta');
  }
  // Trójkąt bez boków równoległych do osi: prostokąt opisany minus trzy trójkąty.
  const s = los.calkowita(3, 8);
  const v = los.calkowita(3, 8);
  const p = los.calkowita(1, s - 1);
  const q = los.calkowita(1, v - 1);
  const rogi = u(s * q + (s - p) * (v - q) + p * v, 2);
  const w = u(s * v).odejmij(rogi);
  return pole([[x, y], [x + s, y + q], [x + p, y + v]], w, [s * v, u(s * v, 2), rogi, w.pomnoz(2)],
    `Opisujemy prostokąt ${s} × ${v} o bokach równoległych do osi i odejmujemy trzy trójkąty prostokątne o polach ${dz(u(s * q, 2))}, ${dz(u((s - p) * (v - q), 2))} i ${dz(u(p * v, 2))}: ${s * v} − ${dz(rogi)} = ${dz(w)}.`, 'trójkąta');
});

export default [punkty, odcinki, pola];
