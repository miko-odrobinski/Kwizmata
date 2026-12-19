// Klasa VII (geometria, układ współrzędnych, dane, zadania praktyczne) – wspólna
// budowa generatora oraz pytań z odpowiedzią liczbową, słowną lub punktem.

import { generator, u, dz } from './pomoc.js';
import { zTalii } from './talia5.js';
import { odp, trzyRozne, pierw, rozloz, kwota } from './pomoc7.js';
import { Ulamek } from '../rdzen/ulamek.js';

// "typy" to listy rodzajów rozumowania dla poziomów 1–3.
export const rodzina = (przedrostek, dzial) => (nazwa, zagadnienie, typy, zbuduj) => generator(
  `${przedrostek}.${nazwa}`, dzial, zagadnienie,
  zTalii(typy, (los, poziom, typ) => {
    // "null" oznacza zdegenerowane dane (np. równe średnie) – losujemy od nowa.
    for (;;) {
      const zadanie = zbuduj(los, poziom, typ, (...d) => `kl7.${nazwa}:${typ}:${d.join(':')}`);
      if (zadanie) return zadanie;
    }
  }),
);

const skonczony = (q) => {
  let m = q.mianownik;
  for (const d of [2n, 5n]) while (m % d === 0n) m /= d;
  return m === 1n;
};
const zJednostka = (q, jedn) => (jedn === 'zł' ? `${kwota(q)} zł` : jedn === '°' || jedn === '%' ? `${dz(q)}${jedn}` : jedn ? `${dz(q)} ${jedn}` : dz(q));

// Odpowiedź liczbowa. "bledy" to typowe pomyłki (pierwsza trafia zawsze, jeśli może).
export function liczba(los, klucz, tresc, wynik, jedn, bledy, omowienie, { ujemne = false } = {}) {
  const w = Ulamek.z(wynik);
  const o = (q) => odp(zJednostka(q, jedn), q);
  const dozwolona = (q) => skonczony(q) && (ujemne || q.porownaj(0) > 0);
  const krok = w.mianownik === 1n ? u(1) : u(1, 2);
  return {
    klucz,
    tresc,
    poprawna: o(w),
    dystraktory: trzyRozne(los, o(w), bledy.map((b) => Ulamek.z(b)).filter(dozwolona).map(o), (i) => {
      const q = w.dodaj(krok.pomnoz(i % 2 ? (i + 1) / 2 : -i / 2));
      return dozwolona(q) ? o(q) : null;
    }),
    omowienie: `${omowienie} Odpowiedź: ${zJednostka(w, jedn)}.`,
  };
}

// Odpowiedź tekstowa: trzy napisy z puli, różne od poprawnego.
export function wybor(los, klucz, tresc, poprawna, pula, omowienie) {
  return {
    klucz,
    tresc,
    poprawna: odp(poprawna),
    dystraktory: los.tasuj([...new Set(pula)].filter((x) => x !== poprawna)).slice(0, 3).map((x) => odp(x)),
    omowienie,
  };
}

// √n jako odpowiedź; z kwadratu liczby zostaje sama liczba.
export const zPierwiastka = (n) => {
  const [a, b] = rozloz(n, 2);
  return b === 1 ? pierw(a, 1) : pierw(1, n);
};

// Twarda spacja: para współrzędnych nie łamie się na wąskim ekranie.
export const punkt = ([x, y]) => `(${dz(x)};\u00a0${dz(y)})`;

// Odpowiedź będąca punktem; zapas przesuwa wynik o kratkę. "dobre" odrzuca punkty,
// które też byłyby poprawne.
export function wPunkcie(los, klucz, tresc, w, bledy, omowienie, dobre = () => true) {
  const o = (p) => odp(punkt(p));
  const sasiedzi = [[1, 0], [0, 1], [-1, 0], [0, -1], [1, 1], [-1, -1], [2, 0], [0, 2], [-2, 0], [0, -2], [2, 1], [1, 2]];
  return {
    klucz,
    tresc,
    poprawna: o(w),
    dystraktory: trzyRozne(los, o(w), bledy.filter(dobre).map(o), (i) => {
      const d = sasiedzi[(i - 1) % sasiedzi.length];
      const k = 1 + Math.floor((i - 1) / sasiedzi.length);
      const p = [w[0] + k * d[0], w[1] + k * d[1]];
      return dobre(p) ? o(p) : null;
    }),
    omowienie: `${omowienie} Odpowiedź: ${punkt(w)}.`,
  };
}
