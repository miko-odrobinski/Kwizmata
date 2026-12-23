// Klasa VIII – symetrie: symetralna i dwusieczna, symetria osiowa i środkowa.
// Zadania opisane słownie i współrzędnymi, bez rysowania i konstrukcji.

import { u, dz, formy } from './pomoc.js';
import { liczba, wybor, wPunkcie, punkt } from './zadania7.js';
import { rodzina, TROJKI, NAZWY } from './pomocgeo8.js';

const g = rodzina('symetrie', 'symetrie');
const kw = (x) => x * x;
const niezero = (los, max) => los.calkowita(1, max) * los.wybierz([1, -1]);

// [nazwa, liczba osi, środek symetrii]
const FIGURY = [
  ['kwadrat', 4, true],
  ['prostokąt niebędący kwadratem', 2, true],
  ['romb niebędący kwadratem', 2, true],
  ['trójkąt równoboczny', 3, false],
  ['trójkąt równoramienny niebędący równobocznym', 1, false],
  ['trójkąt różnoboczny', 0, false],
  ['trapez równoramienny niebędący prostokątem', 1, false],
  ['trapez prostokątny niebędący prostokątem', 0, false],
  ['równoległobok niebędący prostokątem ani rombem', 0, true],
  ['deltoid niebędący rombem', 1, false],
  ['pięciokąt foremny', 5, false],
  ['sześciokąt foremny', 6, true],
  ['siedmiokąt foremny', 7, false],
  ['ośmiokąt foremny', 8, true],
];
const OSIE = (k) => `${k} ${formy(k, 'oś', 'osie', 'osi')}`;

// --- Symetralna odcinka i dwusieczna kąta ---

const MIEJSCE = {
  symetralna: 'prosta prostopadła do odcinka AB, przechodząca przez jego środek',
  dwusieczna: 'półprosta dzieląca kąt na dwa kąty o równych miarach',
};

const symetralnaDwusieczna = g('symetralna-dwusieczna', 'kl8.symetralna-dwusieczna', [
  ['polowa', 'kat-polowa', 'ktory-opis'],
  ['rownanie-katow', 'rownanie-prostej', 'kat-z-ramieniem', 'kat-polowa'],
  ['miedzy-dwusiecznymi', 'przylegle', 'rownanie-prostej', 'rownanie-katow'],
], (los, poziom, typ, id) => {
  const t = los.wybierz(NAZWY);
  if (typ === 'polowa') {
    const s = los.calkowita(2, [15, 30, 60][poziom - 1]);
    return liczba(los, id(s), `Symetralna odcinka AB o długości ${2 * s} cm przecina ten odcinek w punkcie S. Ile centymetrów ma odcinek AS?`, s, 'cm', [2 * s, u(s, 2), 4 * s, s + 2],
      `Symetralna przechodzi przez środek odcinka, więc S dzieli AB na dwie równe części: ${2 * s} : 2 = ${s} cm.`);
  }
  if (typ === 'kat-polowa') {
    const b = los.calkowita(10, 80);
    return liczba(los, id(b), `Dwusieczna kąta o mierze ${2 * b}° dzieli ten kąt na dwa kąty. Jaką miarę ma każdy z nich?`, b, '°', [2 * b, 90 - b, 180 - b, u(b, 2)],
      `Dwusieczna dzieli kąt na dwa kąty o równych miarach: ${2 * b}° : 2 = ${b}°.`);
  }
  if (typ === 'ktory-opis') {
    const dobra = los.wybierz(['symetralna', 'dwusieczna']);
    const inna = dobra === 'symetralna' ? 'dwusieczna' : 'symetralna';
    return wybor(los, id(dobra), `Który opis dotyczy ${dobra === 'symetralna' ? 'symetralnej odcinka' : 'dwusiecznej kąta'}?`, MIEJSCE[dobra],
      [MIEJSCE[inna], 'prosta równoległa do odcinka AB, przechodząca przez jego koniec', 'prosta przechodząca przez wierzchołek kąta i prostopadła do jednego z ramion', 'odcinek łączący środki dwóch boków trójkąta'],
      dobra === 'symetralna' ? 'Symetralna odcinka to prosta prostopadła do tego odcinka, która przechodzi przez jego środek.' : 'Dwusieczna kąta to półprosta o początku w wierzchołku kąta, która dzieli kąt na dwa kąty o równych miarach.');
  }
  if (typ === 'rownanie-katow') {
    const x = los.calkowita(8, 20);
    const k = los.calkowita(2, 3);
    const c = los.calkowita(2, 20);
    const kat = k * x + c;
    const e = c - x;
    if (e === 0) return null;
    const zapis = (a, b) => `${a}x ${b < 0 ? '−' : '+'} ${Math.abs(b)}`;
    return liczba(los, id(x, k, c), `Półprosta BD jest dwusieczną kąta ABC. Kąt ABD ma miarę (${zapis(k, c)})°, a kąt DBC ma miarę (${zapis(k + 1, e)})°. Ile wynosi miara kąta ABC?`, 2 * kat, '°',
      [kat, 180 - 2 * kat, x, 2 * x],
      `Dwusieczna dzieli kąt ABC na dwa równe kąty, więc ${zapis(k, c)} = ${zapis(k + 1, e)}. Przenosimy niewiadome na jedną stronę: ${c} − (${e}) = (${k + 1} − ${k})x, czyli x = ${x}. Kąt ABD ma ${k} · ${x} + ${c} = ${kat}°, a kąt ABC jest dwa razy większy: ${2 * kat}°.`);
  }
  if (typ === 'rownanie-prostej') {
    const poziomo = los.wybierz([true, false]);
    const a = niezero(los, 9);
    const b = a + 2 * los.calkowita(1, 6) * los.wybierz([1, -1]);
    const stala = niezero(los, 8);
    const [P, Q] = poziomo ? [[a, stala], [b, stala]] : [[stala, a], [stala, b]];
    const sr = (a + b) / 2;
    const rown = (os, w) => `${os} = ${dz(w)}`;
    const dobra = poziomo ? rown('x', sr) : rown('y', sr);
    return wybor(los, id(...P, ...Q), `Który z podanych zapisów opisuje symetralną odcinka o końcach ${punkt(P)} i ${punkt(Q)}?`, dobra,
      [poziomo ? rown('y', sr) : rown('x', sr), poziomo ? rown('x', a + b) : rown('y', a + b), poziomo ? rown('y', stala) : rown('x', stala), poziomo ? rown('x', Math.abs(b - a) / 2) : rown('y', Math.abs(b - a) / 2),
        poziomo ? rown('x', sr + 1) : rown('y', sr + 1), poziomo ? rown('x', sr - 1) : rown('y', sr - 1)],
      `Odcinek jest ${poziomo ? 'poziomy' : 'pionowy'}, więc jego symetralna jest ${poziomo ? 'pionowa' : 'pozioma'} i przechodzi przez środek odcinka. Środek ma ${poziomo ? 'pierwszą' : 'drugą'} współrzędną (${dz(a)} + ${b < 0 ? `(${dz(b)})` : dz(b)}) : 2 = ${dz(sr)}, więc symetralna to ${dobra}.`);
  }
  if (typ === 'kat-z-ramieniem') {
    const b = los.calkowita(12, 40);
    return liczba(los, id(b), `Dwusieczna kąta ostrego tworzy z jednym z jego ramion kąt ${b}°. Jaką miarę ma ten kąt ostry?`, 2 * b, '°', [b, 90 - b, 180 - 2 * b, 2 * b + 10],
      `Dwusieczna dzieli kąt na dwie równe części po ${b}°, więc cały kąt ma 2 · ${b}° = ${2 * b}°.`);
  }
  if (typ === 'miedzy-dwusiecznymi') {
    const [A, B, C] = t;
    const [a, b] = [2 * los.calkowita(15, 45), 2 * los.calkowita(15, 45)];
    return liczba(los, id(t, a, b), `W trójkącie ${A}${B}${C} kąt przy wierzchołku ${A} ma ${a}°, a przy wierzchołku ${B} ma ${b}°. Dwusieczne tych kątów przecinają się w punkcie S. Jaką miarę ma kąt ${A}S${B}?`, 180 - (a + b) / 2, '°',
      [180 - a - b, (a + b) / 2, 90, 90 - (180 - a - b) / 2],
      `Dwusieczne dzielą kąty przy ${A} i ${B} na pół: ${a / 2}° i ${b / 2}°. W trójkącie ${A}S${B} trzeci kąt to 180° − ${a / 2}° − ${b / 2}° = ${180 - (a + b) / 2}°.`);
  }
  // przylegle: dwusieczne kątów przyległych są prostopadłe
  const a = los.calkowita(30, 150);
  return liczba(los, id(a), `Kąty α i β są przyległe, a α ma ${a}°. Dwusieczne tych kątów tworzą ze sobą kąt. Jaką miarę ma ten kąt?`, 90, '°', [180 - a, a, 180, 45],
    `Kąty przyległe dają razem 180°, więc ich połówki dają 180° : 2 = 90°. Dwusieczne są prostopadłe, niezależnie od miary kąta ${a}°.`);
});

// --- Własności symetralnej i dwusiecznej ---

const wlasnosci = g('symetralna-wlasnosci', 'kl8.symetralna-wlasnosci', [
  ['rowna-odleglosc', 'odleglosc-od-ramion', 'srodek-okregu'],
  ['obwod', 'kat-rownoramienny', 'wspolrzedne-punkt', 'odleglosc-od-ramion'],
  ['obwod', 'pole-dwusieczna', 'okrag-opisany', 'wspolrzedne-punkt'],
], (los, poziom, typ, id) => {
  const t = los.wybierz(NAZWY);
  const [A, B, C] = t;
  const max = [20, 30, 40][poziom - 1];
  if (typ === 'rowna-odleglosc') {
    const s = los.calkowita(3, max);
    const ab = 2 * los.calkowita(2, max / 2);
    return liczba(los, id(s, ab), `Punkt T leży na symetralnej odcinka ${A}${B}. Odcinek ${A}${B} ma ${ab} cm, a ${A}T = ${s} cm. Ile centymetrów ma odcinek ${B}T?`, s, 'cm', [ab, ab / 2, 2 * s, ab - s],
      `Każdy punkt symetralnej jest jednakowo oddalony od końców odcinka, więc ${B}T = ${A}T = ${s} cm. Długość odcinka ${A}${B} nie jest potrzebna.`);
  }
  if (typ === 'odleglosc-od-ramion') {
    const x = los.calkowita(2, max);
    const k = los.calkowita(30, 120);
    return liczba(los, id(x, k), `Punkt D leży na dwusiecznej kąta o mierze ${k}°. Jego odległość od jednego z ramion kąta wynosi ${x} cm. Jaka jest odległość punktu D od drugiego ramienia?`, x, 'cm', [2 * x, u(x, 2), x + 2, 3 * x],
      `Każdy punkt dwusiecznej jest jednakowo oddalony od obu ramion kąta, więc odległość od drugiego ramienia też wynosi ${x} cm. Miara kąta nie ma znaczenia.`);
  }
  if (typ === 'srodek-okregu') {
    const s = los.calkowita(3, max);
    return liczba(los, id(s), `Symetralne boków trójkąta ${A}${B}${C} przecinają się w punkcie S, przy czym S${A} = ${s} cm. Ile centymetrów ma odcinek S${C}?`, s, 'cm', [2 * s, u(s, 2), 3 * s, s + 2],
      `Punkt S leży na symetralnej boku ${A}${B}, więc S${A} = S${B}, oraz na symetralnej boku ${B}${C}, więc S${B} = S${C}. Zatem S${C} = S${A} = ${s} cm (S jest środkiem okręgu opisanego na trójkącie).`);
  }
  if (typ === 'obwod') {
    // ac > bc oraz |ac − bc| < ab < ac + bc gwarantują, że symetralna AB przecina bok AC
    const bc = los.calkowita(4, max - 6);
    const ac = bc + los.calkowita(1, 8);
    const ab = los.calkowita(ac - bc + 1, ac + bc - 1);
    return liczba(los, id(t, ac, bc, ab), `W trójkącie ${A}${B}${C} boki mają długości: ${A}${B} = ${ab} cm, ${A}${C} = ${ac} cm, ${B}${C} = ${bc} cm. Symetralna boku ${A}${B} przecina bok ${A}${C} w punkcie D. Jaki obwód ma trójkąt ${B}${C}D?`, ac + bc, 'cm',
      [ac + bc + ab, bc + ab, 2 * ac + bc - ab, ac + ab],
      `Punkt D leży na symetralnej odcinka ${A}${B}, więc D${B} = D${A}. Obwód trójkąta ${B}${C}D to ${B}${C} + ${C}D + D${B} = ${B}${C} + ${C}D + D${A}. Ponieważ ${C}D + D${A} = ${A}${C}, obwód wynosi ${bc} + ${ac} = ${ac + bc} cm. Długość ${A}${B} nie jest potrzebna.`);
  }
  if (typ === 'kat-rownoramienny') {
    const a = los.calkowita(25, 80);
    return liczba(los, id(a), `Punkt T leży na symetralnej odcinka ${A}${B}. Kąt T${A}${B} ma ${a}°. Jaką miarę ma kąt ${A}T${B}?`, 180 - 2 * a, '°', [180 - a, 90 - a, 2 * a, a],
      `Skoro T leży na symetralnej, to T${A} = T${B} i trójkąt ${A}${B}T jest równoramienny. Kąty przy podstawie ${A}${B} są równe, więc kąt ${A}T${B} = 180° − 2 · ${a}° = ${180 - 2 * a}°.`);
  }
  if (typ === 'wspolrzedne-punkt') {
    const [p, q] = [niezero(los, 8), niezero(los, 8)];
    const y0 = niezero(los, 8);
    if (p === q || (p + q) % 2) return null;
    const m = (p + q) / 2;
    const k = niezero(los, 9);
    return wPunkcie(los, id(p, q, y0, k), `Który z punktów leży na symetralnej odcinka o końcach ${punkt([p, y0])} i ${punkt([q, y0])}?`, [m, k],
      [[p + q, k], [Math.abs(q - p) / 2, k], [q, k], [p, k], [-m, k]],
      `Odcinek jest poziomy, więc symetralna jest pionowa i przechodzi przez środek, którego pierwsza współrzędna to (${dz(p)} + ${q < 0 ? `(${dz(q)})` : dz(q)}) : 2 = ${dz(m)}. Na prostej x = ${dz(m)} leży każdy punkt o pierwszej współrzędnej ${dz(m)}.`,
      (pt) => pt[0] !== m);
  }
  if (typ === 'pole-dwusieczna') {
    const [ab, bc] = [los.calkowita(4, 15), los.calkowita(4, 15)];
    // Trójkąt istnieje, gdy x · (ab + bc) ≤ ab · bc (pole ≤ ½ · ab · bc).
    const x = los.calkowita(2, Math.min(9, Math.floor((ab * bc) / (ab + bc))));
    return liczba(los, id(x, ab, bc), `W trójkącie ${A}${B}${C} punkt D leży na boku ${A}${C}, a odcinek ${B}D jest dwusieczną kąta ${A}${B}${C}. Odległość punktu D od boku ${A}${B} wynosi ${x} cm, a ${A}${B} = ${ab} cm i ${B}${C} = ${bc} cm. Ile wynosi pole trójkąta ${A}${B}${C}?`, u(x * (ab + bc), 2), 'cm²',
      [x * (ab + bc), u(x * ab, 2), u(ab * bc, 2), u(x * ab * bc, 2)],
      `D leży na dwusiecznej, więc jest tak samo daleko od boków ${A}${B} i ${B}${C} (${x} cm). Trójkąty ${A}${B}D i ${B}${C}D mają pola ${ab} · ${x} : 2 oraz ${bc} · ${x} : 2. Razem: ${x} · (${ab} + ${bc}) : 2 = ${dz(u(x * (ab + bc), 2))} cm².`);
  }
  // okrag-opisany: trójkąt prostokątny
  const [a, b, c] = TROJKI[los.calkowita(0, 7)];
  const k = los.calkowita(1, 3);
  return liczba(los, id(a * k, b * k), `Trójkąt prostokątny ${A}${B}${C} ma przyprostokątne ${a * k} cm i ${b * k} cm. Symetralne jego boków przecinają się w punkcie S. Jak daleko od wierzchołka ${A} leży punkt S?`, u(c * k, 2), 'cm',
    [c * k, a * k, u(a * k + b * k, 2), u(c * k, 4)],
    `Przeciwprostokątna ma √(${a * k}² + ${b * k}²) = ${c * k} cm. Punkt S jest jednakowo oddalony od wszystkich wierzchołków i leży w środku przeciwprostokątnej, więc odległość od wierzchołka to połowa przeciwprostokątnej: ${c * k} : 2 = ${dz(u(c * k, 2))} cm.`);
});

// --- Symetria osiowa ---

const osiowa = g('symetria-osiowa', 'kl8.symetria-osiowa', [
  ['liczba-osi', 'obraz-punktu', 'ktora-figura'],
  ['obraz-w-prostej', 'odleglosc-obrazu', 'os-z-pary', 'uzupelnianie'],
  ['dwa-odbicia', 'uzupelnianie', 'suma-osi', 'pole-odbicia'],
], (los, poziom, typ, id) => {
  const max = [6, 9, 12][poziom - 1];
  const [x, y] = [niezero(los, max), niezero(los, max)];
  if (typ === 'liczba-osi') {
    const [nazwa, k] = los.wybierz(FIGURY);
    const bledy = [0, 1, 2, 3, 4, 5, 6, 8].filter((n) => n !== k);
    return liczba(los, id(nazwa), `Ile osi symetrii ma figura: ${nazwa}?`, k, '', bledy,
      k === 0 ? `Ta figura nie ma żadnej osi symetrii: żadna prosta nie dzieli jej na dwie figury będące swoimi odbiciami.`
        : `Ta figura ma ${OSIE(k)} symetrii.`, { ujemne: true });
  }
  if (typ === 'obraz-punktu') {
    const os = los.wybierz(['x', 'y']);
    const w = os === 'x' ? [x, -y] : [-x, y];
    return wPunkcie(los, id(os, x, y), `Punkt P = ${punkt([x, y])} odbito symetrycznie względem osi ${os} układu współrzędnych. Jakie współrzędne ma obraz punktu P?`, w,
      [[-x, -y], [y, x], os === 'x' ? [-x, y] : [x, -y], [x, y]],
      `Przy symetrii względem osi ${os} zmienia się znak ${os === 'x' ? 'drugiej' : 'pierwszej'} współrzędnej, a ${os === 'x' ? 'pierwsza' : 'druga'} zostaje bez zmian.`);
  }
  if (typ === 'ktora-figura') {
    const [nazwa, k] = los.wybierz(FIGURY);
    const inne = FIGURY.filter(([, kk]) => kk !== k).map(([n]) => n);
    return wybor(los, id(nazwa), `Która z figur ${k === 0 ? 'nie ma żadnej osi symetrii' : k === 1 ? 'ma dokładnie jedną oś symetrii' : `ma dokładnie ${OSIE(k)} symetrii`}?`, nazwa, los.tasuj(inne).slice(0, 3).concat(nazwa),
      `Liczbę osi symetrii tej figury ustalamy z jej własności: ${nazwa} ma ${k === 0 ? 'zero osi' : OSIE(k)}, a pozostałe wymienione figury mają inną liczbę osi.`);
  }
  if (typ === 'obraz-w-prostej') {
    const a = niezero(los, max);
    const pion = los.wybierz([true, false]);
    const w = pion ? [2 * a - x, y] : [x, 2 * a - y];
    return wPunkcie(los, id(pion, a, x, y), `Punkt P = ${punkt([x, y])} odbito symetrycznie względem prostej ${pion ? `x = ${a}` : `y = ${a}`}. Jakie współrzędne ma obraz punktu P?`, w,
      [pion ? [a - x, y] : [x, a - y], pion ? [x, 2 * a - y] : [2 * a - x, y], pion ? [-x, y] : [x, -y], pion ? [x + a, y] : [x, y + a]],
      `Prosta ${pion ? `x = ${a}` : `y = ${a}`} jest ${pion ? 'pionowa' : 'pozioma'}. Zmienia się ${pion ? 'pierwsza' : 'druga'} współrzędna: punkt i jego obraz leżą po przeciwnych stronach prostej w tej samej odległości, więc nowa współrzędna to 2 · ${a} − ${(pion ? x : y) < 0 ? `(${pion ? x : y})` : (pion ? x : y)} = ${2 * a - (pion ? x : y)}.`);
  }
  if (typ === 'odleglosc-obrazu') {
    const a = niezero(los, max);
    const odl = Math.abs((x) - a);
    if (odl === 0) return null;
    return liczba(los, id(a, x, y), `Punkt P = ${punkt([x, y])} odbito symetrycznie względem prostej x = ${a}. Jaką długość ma odcinek łączący punkt P z jego obrazem?`, 2 * odl, '',
      [odl, odl + 1, 2 * Math.abs(y - a), Math.abs(x) + Math.abs(a)],
      `Odległość punktu P od prostej x = ${a} to |${x} − ${a < 0 ? `(${a})` : a}| = ${odl}. Obraz leży po drugiej stronie prostej w tej samej odległości, więc odcinek ma 2 · ${odl} = ${2 * odl}.`);
  }
  if (typ === 'os-z-pary') {
    const a = niezero(los, max);
    const d = los.calkowita(1, 6);
    const y0 = niezero(los, max);
    const [p, q] = [a - d, a + d];
    return wybor(los, id(a, d, y0), `Punkty ${punkt([p, y0])} i ${punkt([q, y0])} są symetryczne względem pewnej prostej. Która to prosta?`, `x = ${a}`,
      [`x = ${a + d}`, `y = ${y0}`, `x = ${2 * a}`, `x = ${d}`, `y = ${a}`, `x = ${a + 1}`, `x = ${a - 1}`],
      `Punkty mają tę samą drugą współrzędną, więc leżą na prostej poziomej, a oś symetrii jest do niej prostopadła, czyli pionowa. Przechodzi przez środek odcinka: (${p} + ${q < 0 ? `(${q})` : q}) : 2 = ${a}.`);
  }
  if (typ === 'uzupelnianie') {
    const p = los.calkowita(3, max);
    const q = los.calkowita(1, p - 1);
    const h = los.calkowita(2, max);
    const sy = los.wybierz([1, -1]);
    return wPunkcie(los, id(p, q, h, sy), `Trapez równoramienny ABCD ma podstawy AB i CD oraz oś symetrii x = 0. Wierzchołki A = ${punkt([-p, 0])}, B = ${punkt([p, 0])}, C = ${punkt([q, sy * h])}. Jakie współrzędne ma wierzchołek D?`, [-q, sy * h],
      [[q, -sy * h], [-p, sy * h], [-q, -sy * h], [q - p, sy * h]],
      `Oś symetrii x = 0 przechodzi przez środki obu podstaw, a punkt D jest obrazem punktu C. Odbicie względem osi x = 0 zmienia znak pierwszej współrzędnej: D = ${punkt([-q, sy * h])}.`);
  }
  if (typ === 'dwa-odbicia') {
    const b = niezero(los, max);
    const w = [x, 2 * b + y];
    return wPunkcie(los, id(b, x, y), `Punkt P = ${punkt([x, y])} odbito symetrycznie względem osi x, a otrzymany punkt odbito symetrycznie względem prostej y = ${b}. Jakie współrzędne ma końcowy punkt?`, w,
      [[x, 2 * b - y], [-x, 2 * b + y], [x, -y], [x, y + b]],
      `Po pierwszym odbiciu mamy ${punkt([x, -y])}. Drugie odbicie zmienia drugą współrzędną na 2 · ${b} − ${-y < 0 ? `(${-y})` : -y} = ${2 * b + y}, a pierwsza zostaje ${x}.`);
  }
  if (typ === 'suma-osi') {
    const [[n1, k1], [n2, k2]] = los.tasuj(FIGURY.filter(([, k]) => k > 0)).slice(0, 2);
    return liczba(los, id(n1, n2), `Ile osi symetrii mają łącznie dwie figury: ${n1} oraz ${n2}?`, k1 + k2, '',
      [k1 * k2, Math.max(k1, k2), k1 + k2 + 1, Math.abs(k1 - k2)],
      `${n1[0].toUpperCase()}${n1.slice(1)} ma ${OSIE(k1)}, a ${n2} ma ${OSIE(k2)}. Razem: ${k1} + ${k2} = ${k1 + k2}.`);
  }
  // pole-odbicia: prostokąt z punktów i ich obrazów
  const [y1, y2] = [los.calkowita(1, max), los.calkowita(1, max)];
  if (y1 === y2) return null;
  const a = los.calkowita(1, max);
  return liczba(los, id(a, y1, y2), `Punkty A = ${punkt([a, y1])} i B = ${punkt([a, y2])} odbito symetrycznie względem osi y, otrzymując punkty A′ i B′. Ile jednostek kwadratowych ma pole czworokąta ABB′A′?`, 2 * a * Math.abs(y1 - y2), '',
    [a * Math.abs(y1 - y2), 4 * a * Math.abs(y1 - y2), 2 * (a + Math.abs(y1 - y2)), 2 * a * (y1 + y2)],
    `ABB′A′ jest prostokątem. Odległość punktów A i A′ to 2 · ${a} = ${2 * a}, a odległość A i B to |${y1} − ${y2}| = ${Math.abs(y1 - y2)}. Pole: ${2 * a} · ${Math.abs(y1 - y2)} = ${2 * a * Math.abs(y1 - y2)}.`);
});

// --- Symetria środkowa ---

const KLASA = ['równoległobok niebędący prostokątem ani rombem', 'prostokąt niebędący kwadratem', 'romb niebędący kwadratem', 'kwadrat'];

const srodkowa = g('symetria-srodkowa', 'kl8.symetria-srodkowa', [
  ['ma-srodek', 'obraz-poczatek', 'srodek-odcinka'],
  ['obraz-w-punkcie', 'srodek-z-pary', 'wierzcholek-rownolegloboku', 'ma-srodek'],
  ['odleglosc', 'czworokat-z-obrazow', 'ile-foremnych', 'obraz-w-punkcie'],
], (los, poziom, typ, id) => {
  const max = [6, 9, 12][poziom - 1];
  const [x, y] = [niezero(los, max), niezero(los, max)];
  if (typ === 'ma-srodek') {
    const maja = FIGURY.filter(([, , s]) => s).map(([n]) => n);
    const nie = FIGURY.filter(([, , s]) => !s).map(([n]) => n);
    const pytaj = los.wybierz([true, false]);
    const dobra = los.wybierz(pytaj ? maja : nie);
    const zle = los.tasuj(pytaj ? nie : maja).slice(0, 3);
    return wybor(los, id(dobra, pytaj), `Która z figur ${pytaj ? 'ma środek symetrii' : 'nie ma środka symetrii'}?`, dobra, [...zle, dobra],
      pytaj ? `Figura ma środek symetrii, gdy obrót o 180° wokół pewnego punktu przeprowadza ją na siebie. Tę własność ma: ${dobra}.`
        : `Obrót o 180° wokół dowolnego punktu nie przeprowadza figury „${dobra}” na siebie, więc nie ma ona środka symetrii.`);
  }
  if (typ === 'obraz-poczatek') {
    return wPunkcie(los, id(x, y), `Punkt P = ${punkt([x, y])} odbito symetrycznie względem początku układu współrzędnych. Jakie współrzędne ma obraz punktu P?`, [-x, -y],
      [[-x, y], [x, -y], [y, x], [-y, -x]],
      `W symetrii środkowej względem początku układu obie współrzędne zmieniają znak: ${punkt([-x, -y])}.`);
  }
  if (typ === 'srodek-odcinka') {
    const [a, b] = [los.calkowita(-max, max), los.calkowita(-max, max)];
    const [c, d] = [a + 2 * niezero(los, 5), b + 2 * niezero(los, 5)];
    const S = [(a + c) / 2, (b + d) / 2];
    return wPunkcie(los, id(a, b, c, d), `Środkiem symetrii odcinka o końcach ${punkt([a, b])} i ${punkt([c, d])} jest punkt S. Jakie współrzędne ma S?`, S,
      [[a + c, b + d], [c - a, d - b], [(a + d) / 2, (b + c) / 2], [S[1], S[0]]].filter((p) => p.every(Number.isInteger)),
      `Środek symetrii odcinka jest jego środkiem. Obliczamy średnie współrzędnych: (${dz(a)} + ${c < 0 ? `(${dz(c)})` : dz(c)}) : 2 = ${dz(S[0])} oraz (${dz(b)} + ${d < 0 ? `(${dz(d)})` : dz(d)}) : 2 = ${dz(S[1])}.`);
  }
  if (typ === 'obraz-w-punkcie') {
    const [a, b] = [niezero(los, max), niezero(los, max)];
    const w = [2 * a - x, 2 * b - y];
    return wPunkcie(los, id(a, b, x, y), `Punkt P = ${punkt([x, y])} odbito symetrycznie względem punktu S = ${punkt([a, b])}. Jakie współrzędne ma obraz punktu P?`, w,
      [[a - x, b - y], [a + x, b + y], [x - 2 * a, y - 2 * b], [2 * a + x, 2 * b + y]],
      `Punkt S jest środkiem odcinka łączącego P z jego obrazem P′. Stąd P′ = (2 · ${dz(a)} − ${x < 0 ? `(${x})` : x}; 2 · ${dz(b)} − ${y < 0 ? `(${y})` : y}) = ${punkt(w)}.`);
  }
  if (typ === 'srodek-z-pary') {
    const [dx, dy] = [niezero(los, 7), niezero(los, 7)];
    const [px, py] = [x + 2 * dx, y + 2 * dy];
    return wPunkcie(los, id(x, y, dx, dy), `Punkty ${punkt([x, y])} i ${punkt([px, py])} są symetryczne względem punktu S. Jakie współrzędne ma punkt S?`, [x + dx, y + dy],
      [[px - x, py - y], [x + px, y + py], [x - dx, y - dy], [dx, dy]],
      `Środek symetrii leży w środku odcinka łączącego punkt z jego obrazem: (${x} + ${px < 0 ? `(${px})` : px}) : 2 = ${x + dx} oraz (${y} + ${py < 0 ? `(${py})` : py}) : 2 = ${y + dy}.`);
  }
  if (typ === 'wierzcholek-rownolegloboku') {
    const [u1, v1] = [[niezero(los, 7), los.calkowita(-3, 3)], [los.calkowita(-4, 4), niezero(los, 7)]];
    if (u1[0] * v1[1] === u1[1] * v1[0]) return null;
    const A = [x, y];
    const B = [x + u1[0], y + u1[1]];
    const D = [x + v1[0], y + v1[1]];
    const C = [B[0] + v1[0], B[1] + v1[1]];
    const S = [(A[0] + C[0]) / 2, (A[1] + C[1]) / 2];
    // pytamy o D, gdy znamy A, B i środek symetrii S = środek równoległoboku
    if (!S.every(Number.isInteger)) return null;
    return wPunkcie(los, id(...A, ...B, ...S), `Równoległobok ABCD ma wierzchołki A = ${punkt(A)} i B = ${punkt(B)}, a jego środek symetrii leży w punkcie S = ${punkt(S)}. Jakie współrzędne ma wierzchołek D?`, D,
      [[2 * S[0] - A[0], 2 * S[1] - A[1]], [A[0] + B[0] - S[0], A[1] + B[1] - S[1]], [S[0] + B[0], S[1] + B[1]], [S[0] - B[0], S[1] - B[1]]],
      `Środek symetrii równoległoboku to punkt przecięcia przekątnych, który jest środkiem każdej z nich. Punkt D jest obrazem punktu B w symetrii względem S: D = (2 · ${S[0]} − ${B[0] < 0 ? `(${B[0]})` : B[0]}; 2 · ${S[1]} − ${B[1] < 0 ? `(${B[1]})` : B[1]}) = ${punkt(D)}.`,
      (p) => !(p[0] === D[0] && p[1] === D[1]));
  }
  if (typ === 'odleglosc') {
    const [a, b, c] = TROJKI[los.calkowita(0, TROJKI.length - 1)];
    const k = los.calkowita(1, 2);
    const [px, py] = [a * k * los.wybierz([1, -1]), b * k * los.wybierz([1, -1])];
    return liczba(los, id(px, py), `Punkt P = ${punkt([px, py])} odbito symetrycznie względem początku układu współrzędnych, otrzymując punkt P′. Jaką długość ma odcinek PP′?`, 2 * c * k, '',
      [c * k, a * k + b * k, 2 * (a * k + b * k), 4 * c * k],
      `Początek układu jest środkiem odcinka PP′, więc PP′ = 2 · OP. Z twierdzenia Pitagorasa OP = √(${a * k}² + ${b * k}²) = ${c * k}. Zatem PP′ = 2 · ${c * k} = ${2 * c * k}.`);
  }
  if (typ === 'ile-foremnych') {
    const lista = los.tasuj([3, 4, 5, 6, 7, 8, 9, 10, 12]).slice(0, 5).sort((p, q) => p - q);
    const NAZWA = { 3: 'trójkąt równoboczny', 4: 'kwadrat', 5: 'pięciokąt foremny', 6: 'sześciokąt foremny', 7: 'siedmiokąt foremny', 8: 'ośmiokąt foremny', 9: 'dziewięciokąt foremny', 10: 'dziesięciokąt foremny', 12: 'dwunastokąt foremny' };
    const w = lista.filter((n) => n % 2 === 0).length;
    return liczba(los, id(lista), `Ile spośród figur: ${lista.map((n) => NAZWA[n]).join(', ')} ma środek symetrii?`, w, '',
      [lista.length - w, lista.length, w + 1, Math.abs(w - 1)],
      `Wielokąt foremny ma środek symetrii tylko wtedy, gdy ma parzystą liczbę boków. Parzystą liczbę boków mają: ${lista.filter((n) => n % 2 === 0).map((n) => NAZWA[n]).join(', ') || 'żadne z figur'}, czyli ${w}.`, { ujemne: true });
  }
  // czworokat-z-obrazow
  const A = [x, y];
  const kategoria = los.wybierz(['rownoleglobok', 'prostokat', 'romb', 'kwadrat']);
  let B;
  if (kategoria === 'kwadrat') B = [-y, x];
  else if (kategoria === 'romb') {
    const gcd = (p, q) => (q ? gcd(q, p % q) : Math.abs(p));
    const gg = gcd(x, y);
    const s = los.calkowita(1, 3);
    if (s === gg) return null;
    B = [(-y / gg) * s, (x / gg) * s];
  } else if (kategoria === 'prostokat') {
    const kandydaci = [];
    for (let p = -max; p <= max; p++) for (let q = -max; q <= max; q++) if (kw(p) + kw(q) === kw(x) + kw(y) && !(p === x && q === y) && !(p === -x && q === -y) && p * x + q * y !== 0) kandydaci.push([p, q]);
    if (!kandydaci.length) return null;
    B = los.wybierz(kandydaci);
  } else {
    B = [niezero(los, max), niezero(los, max)];
    if (x * B[1] === y * B[0] || x * B[0] + y * B[1] === 0 || kw(B[0]) + kw(B[1]) === kw(x) + kw(y)) return null;
  }
  const rowne = kw(x) + kw(y) === kw(B[0]) + kw(B[1]);
  const prost = x * B[0] + y * B[1] === 0;
  const nazwa = rowne && prost ? 'kwadrat' : rowne ? 'prostokąt niebędący kwadratem' : prost ? 'romb niebędący kwadratem' : 'równoległobok niebędący prostokątem ani rombem';
  return wybor(los, id(...A, ...B), `Punkty A = ${punkt(A)} i B = ${punkt(B)} odbito symetrycznie względem początku układu współrzędnych, otrzymując punkty A′ i B′. Jakim czworokątem jest ABA′B′?`, nazwa, KLASA,
    `Początek układu jest środkiem odcinków AA′ i BB′, więc przekątne czworokąta ABA′B′ dzielą się na połowy: to równoległobok. Przekątne są równe, gdy OA = OB: ${kw(x)} + ${kw(y)} = ${kw(x) + kw(y)} oraz ${kw(B[0])} + ${kw(B[1])} = ${kw(B[0]) + kw(B[1])}, więc ${rowne ? 'są równe' : 'nie są równe'}. Przekątne są prostopadłe, gdy trójkąt AOB ma kąt prosty przy O, czyli (z twierdzenia odwrotnego do twierdzenia Pitagorasa) gdy OA² + OB² = AB². Tutaj OA² + OB² = ${kw(x) + kw(y)} + ${kw(B[0]) + kw(B[1])} = ${kw(x) + kw(y) + kw(B[0]) + kw(B[1])}, a AB² = (${dz(x)} − ${nawias(B[0])})² + (${dz(y)} − ${nawias(B[1])})² = ${kw(x - B[0]) + kw(y - B[1])}, więc ${prost ? 'są prostopadłe' : 'nie są prostopadłe'}. Zatem ABA′B′ to ${nazwa}.`);
});

const nawias = (v) => (v < 0 ? `(${v})` : `${v}`);

export default [symetralnaDwusieczna, wlasnosci, osiowa, srodkowa];
