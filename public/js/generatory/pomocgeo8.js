// Klasa VIII – geometria: odpowiedzi z liczbą π i pierwiastkami oraz wspólne dane.

import { u, dz } from './pomoc.js';
import { rodzina as rodzinaBazowa } from './pomoc8.js';
import { odp, trzyRozne, pierw } from './pomoc7.js';
import { Ulamek } from '../rdzen/ulamek.js';

export const niezero = (los, min, max) => los.calkowita(min, max) * (los.liczba() < 0.5 ? -1 : 1);

export const skonczony = (q) => {
  let m = Ulamek.z(q).mianownik;
  for (const d of [2n, 5n]) while (m % d === 0n) m /= d;
  return m === 1n;
};

// Odpowiedź "kπ jednostka": wartość kanoniczna to współczynnik przy π.
export function odpPi(k, jedn = '', dodane = 0) {
  const q = Ulamek.z(k);
  const wspolczynnik = q.rowny(1) ? 'π' : skonczony(q) ? `${dz(q)}π` : `${q.licznik}π/${q.mianownik}`;
  const tekst = dodane ? `${wspolczynnik} + ${dodane}` : wspolczynnik;
  return { tekst: jedn ? `${tekst} ${jedn}` : tekst, wartosc: `π:${q}:${dodane}:${jedn}` };
}

// Odpowiedź w postaci kπ (opcjonalnie z częścią wymierną); "bledy" to współczynniki lub pary [k, dodane].
export function wPi(los, klucz, tresc, k, jedn, bledy, omowienie, dodane = 0) {
  const w = odpPi(k, jedn, dodane);
  const zbior = bledy.map((b) => (Array.isArray(b) ? b : [b, dodane]))
    .filter(([x]) => Ulamek.z(x).porownaj(0) > 0)
    .map(([x, d]) => odpPi(x, jedn, d));
  const krok = Ulamek.z(k).mianownik === 1n ? u(1) : u(1, 2);
  return {
    klucz,
    tresc,
    poprawna: w,
    dystraktory: trzyRozne(los, w, zbior, (i) => {
      const q = Ulamek.z(k).dodaj(krok.pomnoz(i % 2 ? (i + 1) / 2 : -i / 2));
      return q.porownaj(0) > 0 ? odpPi(q, jedn, dodane) : null;
    }),
    omowienie: `${omowienie} Odpowiedź: ${w.tekst}.`,
  };
}

// Odpowiedź a√b z jednostką, z wartością kanoniczną.
export function pierwJedn(a, b, jedn) {
  const o = pierw(a, b);
  return jedn ? { tekst: `${o.tekst} ${jedn}`, wartosc: `${String(o.wartosc)}|${jedn}` } : o;
}

// Odpowiedź "c + a√b" (pole całkowite graniastosłupa prawidłowego trójkątnego).
export function sumaZPierwiastkiem(c, a, b, jedn) {
  const o = pierw(a, b);
  return { tekst: `${c} + ${o.tekst} ${jedn}`, wartosc: `${c}+${String(o.wartosc)}|${jedn}` };
}

export { odp };

// Trójki pitagorejskie (przyprostokątna, przyprostokątna, przeciwprostokątna), obie kolejności.
export const TROJKI = [[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 5, 13], [9, 12, 15], [12, 9, 15],
  [8, 15, 17], [15, 8, 17], [7, 24, 25], [24, 7, 25], [20, 21, 29], [21, 20, 29]];
export const TROJKI_MALE = TROJKI.slice(0, 8);

// Nazwy trójek wierzchołków.
export const NAZWY = ['ABC', 'KLM', 'PQR', 'XYZ'];

// Znak minus w treści i omówieniu zawsze jako „−”, nie łącznik.
export const minusy = (tekst) => tekst.replace(/(^|[\s(;:|])-(?=\d)/g, '$1−');

// Jak rodzina z pomoc8.js, z ujednoliconym zapisem liczb ujemnych.
export const rodzina = (przedrostek, dzial) => {
  const zbuduj = rodzinaBazowa(przedrostek, dzial);
  return (nazwa, zagadnienie, typy, budowa) => zbuduj(nazwa, zagadnienie, typy, (los, poziom, typ, id) => {
    const z = budowa(los, poziom, typ, id);
    if (!z) return z;
    const odpowiedz = (a) => (typeof a === 'string' ? minusy(a) : a && typeof a.tekst === 'string' ? { ...a, tekst: minusy(a.tekst) } : a);
    return { ...z, tresc: minusy(z.tresc), omowienie: minusy(z.omowienie), poprawna: odpowiedz(z.poprawna), dystraktory: z.dystraktory.map(odpowiedz) };
  });
};

// Część całości w omówieniu: ułamek dziesiętny, a gdy nie ma skończonego rozwinięcia – zwykły (np. 1/3).
export const czesc = (x) => (skonczony(x) ? dz(x) : String(x));
