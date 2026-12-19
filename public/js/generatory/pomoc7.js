// Klasa VII – zapis liczb ze znakiem, potęg i pierwiastków oraz dobór odpowiedzi.

import { u, dz, lb, mieszana } from './pomoc.js';

const GORNE = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹', '-': '⁻' };
export const wykl = (n) => [...String(n)].map((c) => GORNE[c]).join('');

const modul = (q) => (q.licznik < 0n ? q.przeciwny() : q);

// Ułamek zwykły (lub liczba mieszana) i dziesiętny ze znakiem "−".
// Duże liczby całkowite z odstępami co trzy cyfry.
export const zw = (q) => `${q.porownaj(0) < 0 ? '−' : ''}${q.mianownik === 1n ? lb(modul(q).licznik) : mieszana(modul(q))}`;
export const dzs = (q) => dz(q);
// Kwota z groszami zawsze z dwoma miejscami po przecinku: 3370,80.
export const kwota = (x) => dz(x).replace(/,(\d)$/, ',$10');
// Liczba ujemna w działaniu stoi w nawiasie.
export const naw = (napis) => (napis.startsWith('−') ? `(${napis})` : napis);
// Podstawa potęgi: nawias dla liczb ujemnych i ułamków.
export const podstawa = (napis) => (/^−|[/ ]/.test(napis) ? `(${napis})` : napis);
export const potega = (napis, n) => `${podstawa(napis)}${wykl(n)}`;

export const potegaQ = (x, n) => {
  let w = u(1);
  for (let i = 0; i < n; i++) w = w.pomnoz(x);
  return w;
};

// Odpowiedź o podanej wartości; równe wartości silnik uznaje za tę samą odpowiedź.
export const odp = (tekst, wartosc = tekst) => ({ tekst, wartosc });
export const odpQ = (q, format = zw) => odp(format(q), q);

// Trzy odpowiedzi różne od poprawnej i od siebie (co do wartości i zapisu).
// Pierwszy kandydat to typowy błąd i trafia do odpowiedzi zawsze, jeśli może;
// "zapas(i)" uzupełnia braki dla i = 1, 2, 3…
const slad = (o) => String(o.wartosc);
export function trzyRozne(los, dobra, kandydaci, zapas) {
  const wybrane = new Map();
  const teksty = new Set([dobra.tekst]);
  const dodaj = (o) => {
    if (!o || wybrane.size >= 3 || slad(o) === slad(dobra) || wybrane.has(slad(o)) || teksty.has(o.tekst)) return;
    wybrane.set(slad(o), o);
    teksty.add(o.tekst);
  };
  const [glowny, ...reszta] = kandydaci;
  dodaj(glowny);
  los.tasuj(reszta).forEach(dodaj);
  for (let i = 1; wybrane.size < 3; i++) {
    if (!zapas || i > 40) throw new RangeError(`Za mało dystraktorów dla: ${dobra.tekst}`);
    dodaj(zapas(i));
  }
  return [...wybrane.values()];
}

// Trzy liczby wymierne (dowolnego znaku), zapas co "krok" w obie strony.
export function trzyLiczby(los, w, kandydaci, krok = u(1), format = zw) {
  return trzyRozne(los, odpQ(w, format), kandydaci.map((k) => k && odpQ(k, format)),
    (i) => odpQ(w.dodaj(krok.pomnoz(i % 2 ? (i + 1) / 2 : -i / 2)), format));
}

// Pierwiastek stopnia 2 lub 3 z liczby naturalnej w postaci a·ᵏ√b.
export function rozloz(n, stopien) {
  let [a, b] = [1, n];
  for (let d = 2; d ** stopien <= b; d++) {
    while (b % d ** stopien === 0) {
      a *= d;
      b /= d ** stopien;
    }
  }
  return [a, b];
}

export const ZNAK = { 2: '√', 3: '∛' };
export const zapisPierwiastka = (a, b, stopien = 2) => (b === 1 ? `${a}` : `${a === 1 ? '' : a}${ZNAK[stopien]}${b}`);

// Odpowiedź a·ᵏ√b; wartość kanoniczna, więc np. √12 i 2√3 to ta sama liczba.
export function pierw(a, b, stopien = 2) {
  const [c, r] = rozloz(b, stopien);
  return odp(zapisPierwiastka(a, b, stopien), r === 1 ? u(a * c) : `${a * c}${ZNAK[stopien]}${r}`);
}
