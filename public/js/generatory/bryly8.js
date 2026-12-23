// Klasa VIII – geometria przestrzenna: graniastosłupy, ostrosłupy i rozpoznawanie
// brył prawidłowych. Zadania opisane słownie, bez rysunków i siatek.

import { u, dz, formy } from './pomoc.js';
import { liczba, wybor } from './zadania7.js';
import { trzyRozne } from './pomoc7.js';
import { rodzina, pierwJedn, sumaZPierwiastkiem, TROJKI, TROJKI_MALE } from './pomocgeo8.js';

const g = rodzina('bryly', 'bryly');
const kw = (x) => x * x;

// --- Podstawy graniastosłupów: opis, pole, obwód ---

function podstawa(los, poziom) {
  const k = los.calkowita(1, poziom === 1 ? 2 : 3);
  const rodzaje = poziom === 1 ? ['prostokat', 'kwadrat', 'prostokatny'] : poziom === 2 ? ['prostokat', 'prostokatny', 'romb', 'trapez'] : ['prostokatny', 'romb', 'trapez', 'rownoramienny'];
  const rodzaj = los.wybierz(rodzaje);
  const [a, b, c] = TROJKI_MALE[los.calkowita(0, poziom === 1 ? 3 : TROJKI_MALE.length - 1)].map((x) => x * k);
  if (rodzaj === 'prostokat') {
    const [p, q] = [los.calkowita(2, 12), los.calkowita(2, 12)];
    return { opis: `prostokąt o bokach ${p} cm i ${q} cm`, pole: p * q, obwod: 2 * (p + q), jak: `${p} · ${q} = ${p * q}`, obw: `2 · (${p} + ${q}) = ${2 * (p + q)}` };
  }
  if (rodzaj === 'kwadrat') {
    const p = los.calkowita(2, 12);
    return { opis: `kwadrat o boku ${p} cm`, pole: kw(p), obwod: 4 * p, jak: `${p} · ${p} = ${kw(p)}`, obw: `4 · ${p} = ${4 * p}` };
  }
  if (rodzaj === 'prostokatny') {
    return { opis: `trójkąt prostokątny o przyprostokątnych ${a} cm i ${b} cm`, pole: (a * b) / 2, obwod: a + b + c,
      jak: `${a} · ${b} : 2 = ${(a * b) / 2}`, obw: `${a} + ${b} + ${c} = ${a + b + c}`, bok: `Przeciwprostokątna ma √(${a}² + ${b}²) = ${c} cm.` };
  }
  if (rodzaj === 'romb') {
    return { opis: `romb o przekątnych ${2 * a} cm i ${2 * b} cm`, pole: 2 * a * b, obwod: 4 * c,
      jak: `${2 * a} · ${2 * b} : 2 = ${2 * a * b}`, obw: `4 · ${c} = ${4 * c}`, bok: `Bok rombu to √(${a}² + ${b}²) = ${c} cm (przekątne dzielą się na połowy ${a} cm i ${b} cm).` };
  }
  if (rodzaj === 'trapez') {
    const g1 = los.calkowita(2, 10);
    const dolna = g1 + 2 * a;
    return { opis: `trapez równoramienny o podstawach ${dolna} cm i ${g1} cm oraz wysokości ${b} cm`, pole: ((dolna + g1) * b) / 2, obwod: dolna + g1 + 2 * c,
      jak: `(${dolna} + ${g1}) · ${b} : 2 = ${((dolna + g1) * b) / 2}`, obw: `${dolna} + ${g1} + 2 · ${c} = ${dolna + g1 + 2 * c}`,
      bok: `Ramię trapezu to √(${a}² + ${b}²) = ${c} cm (wysokość odcina z podstawy odcinek ${a} cm).` };
  }
  return { opis: `trójkąt równoramienny o podstawie ${2 * a} cm i wysokości ${b} cm`, pole: a * b, obwod: 2 * a + 2 * c,
    jak: `${2 * a} · ${b} : 2 = ${a * b}`, obw: `${2 * a} + 2 · ${c} = ${2 * a + 2 * c}`, bok: `Ramię trójkąta to √(${a}² + ${b}²) = ${c} cm.` };
}
const dodajBok = (p) => (p.bok ? `${p.bok} ` : '');

// --- Graniastosłupy ---

const graniastoslupy = g('graniastoslupy', 'kl8.graniastoslupy', [
  ['objetosc', 'pole-boczne', 'elementy', 'akwarium'],
  ['pole-calkowite', 'wysokosc-z-objetosci', 'szescian-z-pola', 'krawedzie', 'akwarium'],
  ['pole-calkowite', 'brakujacy-wymiar', 'przekatna', 'zmiana-wymiarow', 'poziom-wody', 'trojkatny-prawidlowy'],
], (los, poziom, typ, id) => {
  const H = los.calkowita(3, [10, 15, 20][poziom - 1]);
  if (typ === 'objetosc') {
    const p = podstawa(los, poziom);
    return liczba(los, id(p.opis, H), `Podstawą graniastosłupa prostego jest ${p.opis}. Wysokość graniastosłupa wynosi ${H} cm. Ile wynosi objętość tej bryły?`, p.pole * H, 'cm³',
      [u(p.pole * H, 3), p.pole + H, p.obwod * H, 2 * p.pole * H],
      `Objętość graniastosłupa to pole podstawy razy wysokość. Pole podstawy: ${p.jak} cm². Objętość: ${dz(u(p.pole))} · ${H} = ${dz(u(p.pole * H))} cm³.`);
  }
  if (typ === 'pole-boczne') {
    const p = podstawa(los, poziom);
    return liczba(los, id(p.opis, H, 'b'), `Podstawą graniastosłupa prostego jest ${p.opis}. Wysokość graniastosłupa wynosi ${H} cm. Ile wynosi pole powierzchni bocznej tej bryły?`, p.obwod * H, 'cm²',
      [p.pole * H, 2 * p.pole + p.obwod * H, p.obwod + H, p.obwod * H * 2],
      `Powierzchnia boczna składa się z prostokątów o wysokości ${H} cm, a ich podstawy tworzą obwód podstawy. ${dodajBok(p)}Obwód podstawy: ${p.obw} cm. Pole boczne: ${p.obwod} · ${H} = ${p.obwod * H} cm².`);
  }
  if (typ === 'pole-calkowite') {
    const p = podstawa(los, poziom);
    return liczba(los, id(p.opis, H, 'c'), `Podstawą graniastosłupa prostego jest ${p.opis}. Wysokość graniastosłupa wynosi ${H} cm. Ile wynosi pole powierzchni całkowitej tej bryły?`, 2 * p.pole + p.obwod * H, 'cm²',
      [p.pole + p.obwod * H, p.obwod * H, 2 * p.pole * H + p.obwod, 2 * (p.pole + p.obwod) * H],
      `Pole całkowite to dwie podstawy i powierzchnia boczna. ${dodajBok(p)}Pole podstawy: ${p.jak} cm², obwód podstawy: ${p.obw} cm. P = 2 · ${dz(u(p.pole))} + ${p.obwod} · ${H} = ${dz(u(2 * p.pole))} + ${p.obwod * H} = ${dz(u(2 * p.pole + p.obwod * H))} cm².`);
  }
  if (typ === 'wysokosc-z-objetosci') {
    const p = podstawa(los, poziom);
    const V = p.pole * H;
    return liczba(los, id(p.opis, V), `Podstawą graniastosłupa prostego jest ${p.opis}. Objętość tej bryły wynosi ${dz(u(V))} cm³. Jaką wysokość ma graniastosłup?`, H, 'cm',
      [u(V * 3, 1).podziel(p.pole), V - p.pole, u(V, p.obwod), u(H, 2)],
      `Z wzoru V = Pp · H wyznaczamy H = V : Pp. Pole podstawy: ${p.jak} cm². Wysokość: ${dz(u(V))} : ${dz(u(p.pole))} = ${H} cm.`);
  }
  if (typ === 'szescian-z-pola') {
    const a = los.calkowita(2, 12);
    return liczba(los, id(a), `Pole powierzchni całkowitej sześcianu wynosi ${6 * kw(a)} cm². Ile wynosi objętość tego sześcianu?`, a ** 3, 'cm³',
      [kw(a), 3 * kw(a), 6 * a ** 3, u(a ** 3, 2)],
      `Sześcian ma 6 jednakowych ścian: ${6 * kw(a)} : 6 = ${kw(a)} cm² na ścianę, więc krawędź to √${kw(a)} = ${a} cm. Objętość: ${a}³ = ${a ** 3} cm³.`);
  }
  if (typ === 'krawedzie') {
    const n = los.wybierz([3, 4, 5, 6, 8]);
    const [a, h] = [los.calkowita(2, 9), los.calkowita(2, 12)];
    const NAZWA = { 3: 'trójkątny', 4: 'czworokątny', 5: 'pięciokątny', 6: 'sześciokątny', 8: 'ośmiokątny' };
    return liczba(los, id(n, a, h), `Graniastosłup prawidłowy ${NAZWA[n]} ma krawędź podstawy ${a} cm i krawędź boczną ${h} cm. Ile wynosi suma długości wszystkich jego krawędzi?`, 2 * n * a + n * h, 'cm',
      [n * a + n * h, 2 * n * a + h, 2 * n * (a + h), 3 * n * a],
      `Mamy dwie podstawy po ${n} ${formy(n, 'krawędź', 'krawędzie', 'krawędzi')} długości ${a} cm: 2 · ${n} · ${a} = ${2 * n * a} cm. Krawędzi bocznych jest ${n}, każda ma ${h} cm: ${n} · ${h} = ${n * h} cm. Razem: ${2 * n * a} + ${n * h} = ${2 * n * a + n * h} cm.`);
  }
  if (typ === 'elementy') {
    const n = los.calkowita(3, 12);
    const [co, w] = los.wybierz([['ścian', n + 2], ['krawędzi', 3 * n], ['wierzchołków', 2 * n]]);
    return liczba(los, id(n, co), `Podstawą graniastosłupa jest ${n}-kąt. Ile ${co} ma ten graniastosłup?`, w, '',
      [co === 'ścian' ? n : n + 2, n * 2, 3 * n - 1, n + 1],
      co === 'ścian' ? `Są dwie podstawy i ${n} ${formy(n, 'ściana boczna', 'ściany boczne', 'ścian bocznych')}: ${n} + 2 = ${n + 2}.`
        : co === 'krawędzi' ? `Każda podstawa ma ${n} ${formy(n, 'krawędź', 'krawędzie', 'krawędzi')}, a krawędzi bocznych jest ${n}: 2 · ${n} + ${n} = ${3 * n}.`
          : `Każda z dwóch podstaw ma ${n} ${formy(n, 'wierzchołek', 'wierzchołki', 'wierzchołków')}: 2 · ${n} = ${2 * n}.`);
  }
  if (typ === 'akwarium') {
    const [a, b, c] = [5 * los.calkowita(4, 12), 5 * los.calkowita(3, 10), 5 * los.calkowita(3, 10)];
    const V = a * b * c;
    return liczba(los, id(a, b, c), `Akwarium w kształcie prostopadłościanu ma wymiary dna ${a} cm × ${b} cm i wysokość ${c} cm. Ile litrów wody zmieści się w nim po brzegi?`, u(V, 1000), 'l',
      [V, u(V, 100), u(V, 10000), u(V * 2, 1000)],
      `Objętość: ${a} · ${b} · ${c} = ${V} cm³. Ponieważ 1 l = 1000 cm³, to ${V} cm³ = ${dz(u(V, 1000))} l.`);
  }
  if (typ === 'brakujacy-wymiar') {
    const [a, b] = [los.calkowita(3, 12), los.calkowita(3, 12)];
    const S = 2 * a * b + 2 * (a + b) * H;
    return liczba(los, id(a, b, H), `Prostopadłościan o podstawie ${a} cm × ${b} cm ma pole powierzchni całkowitej ${S} cm². Jaką wysokość ma ten prostopadłościan?`, H, 'cm',
      [u(S - a * b, 2 * (a + b)), u(S, 2 * (a + b)), u(S - 2 * a * b, a + b), u(S, a * b)],
      `Dwie podstawy mają razem 2 · ${a} · ${b} = ${2 * a * b} cm². Na powierzchnię boczną zostaje ${S} − ${2 * a * b} = ${2 * (a + b) * H} cm². Obwód podstawy to 2 · (${a} + ${b}) = ${2 * (a + b)} cm, więc H = ${2 * (a + b) * H} : ${2 * (a + b)} = ${H} cm.`);
  }
  if (typ === 'przekatna') {
    const [a, b, c, d] = los.wybierz([[1, 2, 2, 3], [2, 3, 6, 7], [1, 4, 8, 9], [2, 6, 9, 11], [4, 4, 7, 9], [2, 10, 11, 15], [6, 6, 7, 11]]);
    const k = los.calkowita(1, 2);
    return liczba(los, id(a, b, c, k), `Prostopadłościan ma krawędzie długości ${a * k} cm, ${b * k} cm i ${c * k} cm. Jaką długość ma jego przekątna (odcinek łączący dwa najbardziej oddalone wierzchołki)?`, d * k, 'cm',
      [(a + b + c) * k, kw(d * k), (b + c) * k, (d + a) * k],
      `Przekątna podstawy: d₁² = ${kw(a * k)} + ${kw(b * k)} = ${kw(k) * (kw(a) + kw(b))}. Przekątna bryły: d² = d₁² + ${kw(c * k)} = ${kw(k) * (kw(a) + kw(b))} + ${kw(c * k)} = ${kw(d * k)}, więc d = ${d * k} cm.`);
  }
  if (typ === 'zmiana-wymiarow') {
    const k = los.calkowita(2, 5);
    const objetosc = los.wybierz([true, false]);
    return liczba(los, id(k, objetosc), `Każda krawędź pewnego prostopadłościanu jest ${k} razy dłuższa od odpowiedniej krawędzi danego prostopadłościanu. Ile razy ${objetosc ? 'większe jest jego pole powierzchni całkowitej' : 'większa jest jego objętość'} od ${objetosc ? 'pola' : 'objętości'} danego prostopadłościanu?`, objetosc ? k ** 2 : k ** 3, 'razy',
      objetosc ? [k, k ** 3, 3 * k, 2 * k] : [k, k ** 2, 3 * k, k + 2],
      objetosc ? `Pole powierzchni składa się z iloczynów dwóch wymiarów, więc jest ${k} · ${k} = ${k ** 2} razy większe.`
        : `Objętość to iloczyn trzech wymiarów, więc jest ${k} · ${k} · ${k} = ${k ** 3} razy większa.`);
  }
  if (typ === 'poziom-wody') {
    const [a, b] = [5 * los.calkowita(4, 12), 5 * los.calkowita(3, 10)];
    const h = los.calkowita(5, 35);
    const V = u(a * b * h, 1000);
    return liczba(los, id(a, b, h), `Do pustego akwarium o dnie ${a} cm × ${b} cm wlano ${dz(V)} l wody. Na jaką wysokość (w centymetrach) sięga woda?`, h, 'cm',
      [V.podziel(a * b), V.pomnoz(1000).podziel(a + b), V.pomnoz(100).podziel(a * b), u(h, 10)],
      `${dz(V)} l = ${a * b * h} cm³. Objętość to pole dna razy wysokość wody: ${a} · ${b} · h = ${a * b * h}, więc h = ${a * b * h} : ${a * b} = ${h} cm.`);
  }
  // trojkatny-prawidlowy: podstawa to trójkąt równoboczny o boku 2m
  const m = los.calkowita(1, 6);
  const wys = los.calkowita(2, 12);
  const a = 2 * m;
  const dobra = pierwJedn(kw(m) * wys, 3, 'cm³');
  const pytaj = los.wybierz(['objetosc', 'calkowite']);
  if (pytaj === 'objetosc') {
    return {
      klucz: id(m, wys, pytaj),
      tresc: `Graniastosłup prawidłowy trójkątny ma krawędź podstawy ${a} cm i wysokość ${wys} cm. Pole trójkąta równobocznego o boku a wynosi a²√3/4. Ile wynosi objętość tego graniastosłupa?`,
      poprawna: dobra,
      dystraktory: trzyRozne(los, dobra, [pierwJedn(kw(a) * wys, 3, 'cm³'), { tekst: `${kw(m) * wys} cm³`, wartosc: `${kw(m) * wys}|cm³` }, pierwJedn(2 * kw(m) * wys, 3, 'cm³'), pierwJedn(3 * kw(m) * wys, 3, 'cm³')],
        (i) => pierwJedn(kw(m) * wys + i, 3, 'cm³')),
      omowienie: `Pole podstawy: ${a}² · √3 : 4 = ${kw(a)}√3 : 4 = ${kw(m)}√3 cm². Objętość: ${kw(m)}√3 · ${wys} = ${kw(m) * wys}√3 cm³. Odpowiedź: ${dobra.tekst}.`,
    };
  }
  const calk = 2 * kw(m);
  const boczne = 3 * a * wys;
  const dobraP = sumaZPierwiastkiem(boczne, 2 * kw(m), 3, 'cm²');
  return {
    klucz: id(m, wys, pytaj),
    tresc: `Graniastosłup prawidłowy trójkątny ma krawędź podstawy ${a} cm i wysokość ${wys} cm. Pole trójkąta równobocznego o boku a wynosi a²√3/4. Ile wynosi pole powierzchni całkowitej tego graniastosłupa?`,
    poprawna: dobraP,
    dystraktory: trzyRozne(los, dobraP, [sumaZPierwiastkiem(boczne, kw(m), 3, 'cm²'), sumaZPierwiastkiem(boczne, 4 * kw(m), 3, 'cm²'), sumaZPierwiastkiem(a * wys, 2 * kw(m), 3, 'cm²'), sumaZPierwiastkiem(2 * boczne, 2 * kw(m), 3, 'cm²')],
      (i) => sumaZPierwiastkiem(boczne + i, 2 * kw(m), 3, 'cm²')),
    omowienie: `Dwie podstawy: 2 · ${kw(m)}√3 = ${calk}√3 cm². Powierzchnia boczna to trzy prostokąty ${a} cm × ${wys} cm: 3 · ${a} · ${wys} = ${boczne} cm². Razem: ${boczne} + ${calk}√3 cm². Odpowiedź: ${dobraP.tekst}.`,
  };
});

// --- Ostrosłupy ---

// [połowa krawędzi podstawy, wysokość, wysokość ściany bocznej]
const OSTROSLUPY = [[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 5, 13], [9, 12, 15], [12, 9, 15], [15, 8, 17], [8, 15, 17]];
// [połowa krawędzi podstawy, wysokość, krawędź boczna]: H² + 2m² = b²
const BOCZNE = [[6, 3, 9], [4, 7, 9], [2, 1, 3], [12, 6, 18], [8, 14, 18]];

const ostroslupy = g('ostroslupy', 'kl8.ostroslupy', [
  ['objetosc', 'pole-boczne', 'elementy', 'porownanie'],
  ['wysokosc-sciany', 'pole-calkowite', 'wysokosc-z-objetosci', 'jednostki', 'prostokatna-podstawa'],
  ['pole-calkowite', 'objetosc-ze-sciany', 'wysokosc-z-krawedzi', 'boczne-nieregularne', 'krawedz-z-pola'],
], (los, poziom, typ, id) => {
  const [m, H, hs] = OSTROSLUPY[los.calkowita(0, poziom === 1 ? 5 : OSTROSLUPY.length - 1)];
  const a = 2 * m;
  const NAZWA = { 3: 'trójkątny', 4: 'czworokątny', 5: 'pięciokątny', 6: 'sześciokątny', 8: 'ośmiokątny' };
  const wierzcholki = (n) => n + 1;
  const pyramid = `Ostrosłup prawidłowy czworokątny`;
  if (typ === 'objetosc') {
    const V = u(kw(a) * H, 3);
    return liczba(los, id(a, H), `${pyramid} ma krawędź podstawy ${a} cm i wysokość ${H} cm. Ile wynosi objętość tego ostrosłupa?`, V, 'cm³',
      [kw(a) * H, u(kw(a) * H, 2), u(a * H, 3), u(kw(a) * hs, 3)],
      `Objętość ostrosłupa to jedna trzecia pola podstawy razy wysokość. Pole podstawy: ${a} · ${a} = ${kw(a)} cm². V = ${kw(a)} · ${H} : 3 = ${kw(a) * H} : 3 = ${dz(V)} cm³.`);
  }
  if (typ === 'pole-boczne') {
    return liczba(los, id(a, hs), `W ostrosłupie prawidłowym czworokątnym krawędź podstawy ma ${a} cm, a wysokość każdej ściany bocznej ${hs} cm. Ile wynosi pole powierzchni bocznej?`, 2 * a * hs, 'cm²',
      [a * hs, 4 * a * hs, kw(a) + 2 * a * hs, u(a * hs, 3)],
      `Powierzchnia boczna to 4 trójkąty o podstawie ${a} cm i wysokości ${hs} cm. Pole jednego: ${a} · ${hs} : 2 = ${a * hs / 2} cm². Cztery: 4 · ${a * hs / 2} = ${2 * a * hs} cm².`);
  }
  if (typ === 'elementy') {
    const n = los.calkowita(3, 12);
    const [co, w] = los.wybierz([['ścian', n + 1], ['krawędzi', 2 * n], ['wierzchołków', n + 1]]);
    return liczba(los, id(n, co), `Podstawą ostrosłupa jest ${n}-kąt. Ile ${co} ma ten ostrosłup?`, w, '',
      [co === 'krawędzi' ? 3 * n : n + 2, n, 2 * n + 1, n - 1],
      co === 'ścian' ? `Ściany boczne to ${n} trójkątów, do tego jedna podstawa: ${n} + 1 = ${n + 1}.`
        : co === 'krawędzi' ? `Podstawa ma ${n} ${formy(n, 'krawędź', 'krawędzie', 'krawędzi')}, a krawędzi bocznych jest ${n}: ${n} + ${n} = ${2 * n}.`
          : `Wierzchołki podstawy (${n}) i jeden wierzchołek, w którym schodzą się ściany boczne: ${n} + 1 = ${wierzcholki(n)}.`);
  }
  if (typ === 'porownanie') {
    const V = los.calkowita(4, 40) * 3;
    const odwrotnie = los.wybierz([true, false]);
    return liczba(los, id(V, odwrotnie), odwrotnie
      ? `Graniastosłup ma objętość ${3 * V} cm³. Ostrosłup ma taką samą podstawę i taką samą wysokość. Ile wynosi objętość tego ostrosłupa?`
      : `Ostrosłup ma objętość ${V} cm³. Graniastosłup ma taką samą podstawę i taką samą wysokość. Ile wynosi objętość tego graniastosłupa?`,
    odwrotnie ? V : 3 * V, 'cm³', odwrotnie ? [u(3 * V, 2), 3 * V * 3, V - 3, 2 * V] : [u(V, 3), 2 * V, V + 3, u(3 * V, 2)],
    odwrotnie ? `Objętość ostrosłupa jest trzy razy mniejsza od objętości graniastosłupa o tej samej podstawie i wysokości: ${3 * V} : 3 = ${V} cm³.`
      : `Objętość graniastosłupa jest trzy razy większa niż ostrosłupa o tej samej podstawie i wysokości: 3 · ${V} = ${3 * V} cm³.`);
  }
  if (typ === 'wysokosc-sciany') {
    return liczba(los, id(a, H), `${pyramid} ma krawędź podstawy ${a} cm i wysokość ${H} cm. Jaką wysokość ma ściana boczna tego ostrosłupa?`, hs, 'cm',
      [H + m, hs + m, kw(hs), a + H],
      `Wysokość ściany bocznej, wysokość ostrosłupa i połowa krawędzi podstawy (${a} : 2 = ${m} cm) tworzą trójkąt prostokątny. h² = ${H}² + ${m}² = ${kw(H)} + ${kw(m)} = ${kw(hs)}, więc h = ${hs} cm.`);
  }
  if (typ === 'pole-calkowite') {
    return liczba(los, id(a, H, 'c'), `${pyramid} ma krawędź podstawy ${a} cm i wysokość ${H} cm. Ile wynosi jego pole powierzchni całkowitej?`, kw(a) + 2 * a * hs, 'cm²',
      [2 * a * hs, kw(a) + a * hs, kw(a) + 2 * a * H, kw(a) * 2 + 2 * a * hs],
      `Wysokość ściany bocznej: √(${H}² + ${m}²) = ${hs} cm. Pole podstawy: ${a}² = ${kw(a)} cm². Cztery ściany: 4 · ${a} · ${hs} : 2 = ${2 * a * hs} cm². Razem: ${kw(a)} + ${2 * a * hs} = ${kw(a) + 2 * a * hs} cm².`);
  }
  if (typ === 'wysokosc-z-objetosci') {
    const V = kw(a) * H / 3;
    return liczba(los, id(a, V), `${pyramid} ma krawędź podstawy ${a} cm i objętość ${dz(u(kw(a) * H, 3))} cm³. Jaką wysokość ma ten ostrosłup?`, H, 'cm',
      [u(V, kw(a)), u(3 * V, a), u(kw(a) * H, 6), hs],
      `Ze wzoru V = Pp · H : 3 mamy H = 3V : Pp. Pole podstawy: ${a}² = ${kw(a)} cm². H = 3 · ${dz(u(kw(a) * H, 3))} : ${kw(a)} = ${kw(a) * H} : ${kw(a)} = ${H} cm.`);
  }
  if (typ === 'jednostki') {
    const dm = los.calkowita(1, 3) * 3;
    const V = u(kw(dm) * dm, 3);
    return liczba(los, id(dm), `Pojemnik w kształcie ostrosłupa prawidłowego czworokątnego ma krawędź podstawy ${dm} dm i wysokość ${dm} dm. Ile litrów wody się w nim zmieści? (1 dm³ = 1 l)`, V, 'l',
      [kw(dm) * dm, V.pomnoz(1000), V.podziel(1000), u(kw(dm) * dm, 2)],
      `Objętość: ${dm}² · ${dm} : 3 = ${kw(dm) * dm} : 3 = ${dz(V)} dm³. Ponieważ 1 dm³ to 1 litr, w pojemniku zmieści się ${dz(V)} l.`);
  }
  if (typ === 'prostokatna-podstawa') {
    const [p, q] = [los.calkowita(3, 12), los.calkowita(3, 12)];
    const V = u(p * q * H, 3);
    if (p === q || (p * q * H) % 3) return null;
    return liczba(los, id(p, q, H), `Podstawą ostrosłupa jest prostokąt o bokach ${p} cm i ${q} cm. Wysokość ostrosłupa wynosi ${H} cm. Ile wynosi objętość tego ostrosłupa?`, V, 'cm³',
      [p * q * H, u(p * q * H, 2), u((p + q) * H, 3), u(2 * (p + q) * H, 3)],
      `Pole podstawy: ${p} · ${q} = ${p * q} cm². V = ${p * q} · ${H} : 3 = ${p * q * H} : 3 = ${dz(V)} cm³.`);
  }
  if (typ === 'objetosc-ze-sciany') {
    const V = u(kw(a) * H, 3);
    return liczba(los, id(a, hs), `W ostrosłupie prawidłowym czworokątnym krawędź podstawy ma ${a} cm, a wysokość ściany bocznej ${hs} cm. Ile wynosi objętość tego ostrosłupa?`, V, 'cm³',
      [u(kw(a) * hs, 3), kw(a) * H, u(a * H, 3), u(kw(a) * (hs - m), 3)],
      `Wysokość ostrosłupa wyznaczamy z trójkąta prostokątnego: H² = ${hs}² − ${m}² = ${kw(hs)} − ${kw(m)} = ${kw(H)}, więc H = ${H} cm. Objętość: ${kw(a)} · ${H} : 3 = ${dz(V)} cm³.`);
  }
  if (typ === 'wysokosc-z-krawedzi') {
    const [mm, h, b] = BOCZNE[los.calkowita(0, BOCZNE.length - 1)];
    return liczba(los, id(mm, b), `${pyramid} ma krawędź podstawy ${2 * mm} cm i krawędź boczną ${b} cm. Jaką wysokość ma ten ostrosłup?`, h, 'cm',
      [b - mm, kw(b) - 2 * kw(mm), u(b + mm, 2), mm + h],
      `Połowa przekątnej podstawy ma długość ${mm}√2 cm, więc jej kwadrat to 2 · ${kw(mm)} = ${2 * kw(mm)}. Z twierdzenia Pitagorasa H² = ${b}² − ${2 * kw(mm)} = ${kw(b)} − ${2 * kw(mm)} = ${kw(h)}, czyli H = ${h} cm.`);
  }
  if (typ === 'boczne-nieregularne') {
    const [p, q] = [los.calkowita(3, 10), los.calkowita(3, 10)];
    const [h1, h2] = [los.calkowita(4, 12), los.calkowita(4, 12)];
    return liczba(los, id(p, q, h1, h2), `Podstawą ostrosłupa jest prostokąt o bokach ${p} cm i ${q} cm. Dwie ściany boczne mają wysokości ${h1} cm (opuszczone na boki długości ${p} cm), a dwie pozostałe ${h2} cm (opuszczone na boki długości ${q} cm). Ile wynosi pole powierzchni bocznej?`, p * h1 + q * h2, 'cm²',
      [u(p * h1 + q * h2, 2), p * h2 + q * h1, 2 * (p * h1 + q * h2), p * q + p * h1 + q * h2],
      `Dwie ściany o podstawie ${p} cm mają razem ${p} · ${h1} = ${p * h1} cm² (2 · ${p} · ${h1} : 2). Dwie ściany o podstawie ${q} cm mają razem ${q} · ${h2} = ${q * h2} cm². Razem: ${p * h1} + ${q * h2} = ${p * h1 + q * h2} cm².`);
  }
  // krawedz-z-pola: z pola bocznego ostrosłupa prawidłowego czworokątnego
  return liczba(los, id(a, hs, 'k'), `Pole powierzchni bocznej ostrosłupa prawidłowego czworokątnego wynosi ${2 * a * hs} cm², a wysokość jego ściany bocznej ${hs} cm. Jaką długość ma krawędź podstawy?`, a, 'cm',
    [u(2 * a * hs, hs), u(2 * a * hs, 4 * hs), u(2 * a * hs, 2 * hs).pomnoz(2).pomnoz(2), a + hs],
    `Powierzchnię boczną tworzą 4 trójkąty o podstawie a i wysokości ${hs} cm: 4 · a · ${hs} : 2 = ${2 * hs}a. Stąd ${2 * hs}a = ${2 * a * hs}, więc a = ${2 * a * hs} : ${2 * hs} = ${a} cm.`);
});

// --- Rozpoznawanie brył prostych i prawidłowych ---

const N = { 3: 'trójkątny', 4: 'czworokątny', 5: 'pięciokątny', 6: 'sześciokątny', 8: 'ośmiokątny' };
const WIELOKAT = { 3: 'trójkąt równoboczny', 4: 'kwadrat', 5: 'pięciokąt foremny', 6: 'sześciokąt foremny', 8: 'ośmiokąt foremny' };
const NN = [3, 4, 5, 6, 8];

const rodzaje = g('rozpoznawanie-prawidlowych', 'kl5.rozpoznawanie-bryl', [
  ['nazwa-z-opisu', 'z-krawedzi', 'ktora-prawidlowa'],
  ['nazwa-z-opisu', 'z-wierzcholkow', 'zdanie', 'z-krawedzi'],
  ['zdanie', 'z-sciany', 'prosta-czy-nie', 'z-wierzcholkow'],
], (los, poziom, typ, id) => {
  const n = los.wybierz(NN);
  const innych = NN.filter((x) => x !== n);
  if (typ === 'nazwa-z-opisu') {
    const gran = los.wybierz([true, false]);
    const nazwa = (czy, k) => `${czy ? 'graniastosłup' : 'ostrosłup'} prawidłowy ${N[k]}`;
    const opis = gran
      ? `Bryła ma dwie równoległe, przystające podstawy będące wielokątami foremnymi o ${n} bokach, a ściany boczne są prostokątami prostopadłymi do podstaw.`
      : `Bryła ma jedną podstawę będącą wielokątem foremnym o ${n} bokach, a ściany boczne są trójkątami równoramiennymi o wspólnym wierzchołku leżącym nad środkiem podstawy.`;
    return wybor(los, id(n, gran), `${opis} Jak nazywa się ta bryła?`, nazwa(gran, n),
      [nazwa(!gran, n), nazwa(gran, innych[0]), nazwa(!gran, innych[1]), nazwa(gran, innych[2])],
      gran ? `Dwie przystające podstawy i prostokątne ściany boczne prostopadłe do podstaw ma graniastosłup prosty. Jego podstawą jest wielokąt foremny o ${n} bokach, więc jest to graniastosłup prawidłowy ${N[n]}.`
        : `Jedną podstawę i trójkątne ściany boczne o wspólnym wierzchołku ma ostrosłup. Podstawą jest wielokąt foremny o ${n} bokach, a wierzchołek leży nad jej środkiem, więc jest to ostrosłup prawidłowy ${N[n]}.`);
  }
  if (typ === 'z-krawedzi') {
    const gran = los.wybierz([true, false]);
    const kr = gran ? 3 * n : 2 * n;
    return liczba(los, id(n, gran), `${gran ? 'Graniastosłup' : 'Ostrosłup'} ma ${kr} ${formy(kr, 'krawędź', 'krawędzie', 'krawędzi')}. Ile boków ma wielokąt będący jego podstawą?`, n, '',
      gran ? [Math.round(kr / 2), n + 1, n - 1, kr - n] : [Math.round(kr / 3), n + 1, n - 1, kr],
      gran ? `Graniastosłup, którego podstawą jest n-kąt, ma 3n krawędzi: 3n = ${kr}, więc n = ${n}.` : `Ostrosłup, którego podstawą jest n-kąt, ma 2n krawędzi: 2n = ${kr}, więc n = ${n}.`);
  }
  if (typ === 'ktora-prawidlowa') {
    const dobra = `graniastosłup prosty, którego podstawą jest ${WIELOKAT[n]}`;
    const [x, y] = los.tasuj(innych).slice(0, 2);
    return wybor(los, id(n, x), 'Który z opisów przedstawia graniastosłup prawidłowy?', dobra,
      ['graniastosłup prosty, którego podstawą jest trapez równoramienny', 'graniastosłup prosty, którego podstawą jest prostokąt o bokach 3 cm i 5 cm',
        `graniastosłup pochyły, którego podstawą jest ${WIELOKAT[x]}`, 'graniastosłup prosty, którego podstawą jest romb o kącie ostrym 60°', `graniastosłup pochyły, którego podstawą jest ${WIELOKAT[y]}`],
      `Graniastosłup prawidłowy to graniastosłup prosty (krawędzie boczne prostopadłe do podstaw), którego podstawą jest wielokąt foremny. Spełnia to: ${dobra}.`);
  }
  if (typ === 'z-wierzcholkow') {
    const gran = los.wybierz([true, false]);
    const w = gran ? 2 * n : n + 1;
    return liczba(los, id(n, gran, 'w'), `${gran ? 'Graniastosłup' : 'Ostrosłup'} ma ${w} ${formy(w, 'wierzchołek', 'wierzchołki', 'wierzchołków')}. Ile ścian bocznych ma ta bryła?`, n, '',
      [n + 2, n + 1, gran ? w : w - 1, 2 * n],
      gran ? `Dwie podstawy mają razem 2n wierzchołków: 2n = ${w}, więc n = ${n}. Ścian bocznych jest n = ${n}.` : `Ostrosłup ma n + 1 wierzchołków: n + 1 = ${w}, więc n = ${n}. Ścian bocznych jest n = ${n}.`);
  }
  if (typ === 'zdanie') {
    const prawdziwe = [
      'W ostrosłupie prawidłowym wszystkie krawędzie boczne mają jednakową długość.',
      'W graniastosłupie prawidłowym wszystkie ściany boczne są przystającymi prostokątami.',
      'Spodek wysokości ostrosłupa prawidłowego leży w środku jego podstawy.',
      'Graniastosłup prawidłowy czworokątny może być sześcianem.',
    ];
    const falszywe = [
      'W ostrosłupie prawidłowym wszystkie ściany boczne są trójkątami równobocznymi.',
      'Każdy graniastosłup prosty jest graniastosłupem prawidłowym.',
      'Ostrosłup prawidłowy ma dwie przystające podstawy.',
      'W graniastosłupie prawidłowym krawędzie boczne nie są prostopadłe do podstaw.',
      'Wysokość ostrosłupa prawidłowego jest równa wysokości jego ściany bocznej.',
    ];
    const dobra = los.wybierz(prawdziwe);
    return wybor(los, id(dobra), 'Które zdanie jest prawdziwe?', dobra, los.tasuj(falszywe).slice(0, 3).concat(dobra),
      dobra === prawdziwe[0] ? 'Wierzchołek ostrosłupa prawidłowego leży nad środkiem wielokąta foremnego, więc jest jednakowo oddalony od wszystkich wierzchołków podstawy.'
        : dobra === prawdziwe[1] ? 'Podstawa jest wielokątem foremnym, więc wszystkie krawędzie podstawy mają tę samą długość; wszystkie krawędzie boczne mają wysokość bryły, więc ściany są przystające.'
          : dobra === prawdziwe[2] ? 'W ostrosłupie prawidłowym podstawa jest wielokątem foremnym, a wysokość ostrosłupa przechodzi przez jej środek.'
            : 'Gdy wysokość graniastosłupa jest równa krawędzi podstawy, otrzymujemy sześcian.');
  }
  if (typ === 'z-sciany') {
    const zeSciana = los.calkowita(5, 14);
    const gran = los.wybierz([true, false]);
    return liczba(los, id(zeSciana, gran), `${gran ? 'Graniastosłup' : 'Ostrosłup'} ma łącznie ${zeSciana} ${formy(zeSciana, 'ścianę', 'ściany', 'ścian')}. Ile krawędzi ma ta bryła?`, gran ? 3 * (zeSciana - 2) : 2 * (zeSciana - 1), '',
      [gran ? 2 * (zeSciana - 1) : 3 * (zeSciana - 2), 2 * zeSciana, 3 * zeSciana, zeSciana + 1],
      gran ? `Graniastosłup ma n ścian bocznych i 2 podstawy, więc n = ${zeSciana} − 2 = ${zeSciana - 2}. Krawędzi jest 3n = ${3 * (zeSciana - 2)}.`
        : `Ostrosłup ma n ścian bocznych i 1 podstawę, więc n = ${zeSciana} − 1 = ${zeSciana - 1}. Krawędzi jest 2n = ${2 * (zeSciana - 1)}.`);
  }
  // prosta-czy-nie: równość wierzchołków, krawędzi i ścian
  const gran = los.wybierz([true, false]);
  const [W, K, S] = gran ? [2 * n, 3 * n, n + 2] : [n + 1, 2 * n, n + 1];
  return liczba(los, id(n, gran, 'e'), `${gran ? 'Graniastosłup' : 'Ostrosłup'} ma ${W} ${formy(W, 'wierzchołek', 'wierzchołki', 'wierzchołków')} i ${K} ${formy(K, 'krawędź', 'krawędzie', 'krawędzi')}. Ile ścian ma ta bryła? (Podpowiedź: dla każdej bryły wypukłej liczba wierzchołków minus liczba krawędzi plus liczba ścian wynosi 2.)`, S, '',
    [K - W, W + K, K - W + 1, W - 2],
    `Ze wzoru W − K + S = 2 dostajemy S = 2 − ${W} + ${K} = ${S}.`);
});

export default [graniastoslupy, ostroslupy, rodzaje];
