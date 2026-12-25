// Wspólne narzędzia generatorów fizyki: dokładne liczby dziesiętne, odpowiedzi z jednostką i banki pytań.

import { Ulamek } from '../../../js/rdzen/ulamek.js';
import { dz } from '../../../js/generatory/pomoc.js';

export const NB = '\u00a0';

// Liczba dokładna z liczby lub zapisu dziesiętnego ("2.5"); bez arytmetyki zmiennoprzecinkowej.
export function Q(x) {
  if (x instanceof Ulamek) return x;
  const q = Ulamek.parsuj(String(x));
  if (!q) throw new TypeError(`Nieprawidłowa liczba: ${x}`);
  return q;
}
export const razy = (...a) => a.reduce((w, x) => w.pomnoz(Q(x)), Q(1));
export const przez = (a, b) => Q(a).podziel(Q(b));
export const plus = (...a) => a.reduce((w, x) => w.dodaj(Q(x)), Q(0));
export const minus = (a, b) => Q(a).odejmij(Q(b));

export const l = (x) => dz(Q(x)); // zapis z przecinkiem
export const jm = (x, jednostka) => `${l(x)}${NB}${jednostka}`;

const skonczony = (x) => {
  try { l(x); return true; } catch { return false; }
};

// Zadanie z wynikiem liczbowym. "bledy" to wyniki typowych pomyłek; brakujące dystraktory
// powstają przez pomnożenie lub podzielenie wyniku (pomyłka o rząd wielkości).
export function liczbowe({ klucz, tresc, wynik, jednostka = '', bledy = [], omowienie, ujemne = false }) {
  const dobra = Q(wynik);
  const zapis = (x) => (jednostka ? jm(x, jednostka) : l(x));
  const wybrane = new Map();
  const dodaj = (x) => {
    if (x === null || x === undefined || wybrane.size >= 6) return;
    const k = Q(x);
    if (k.rowny(dobra) || (!ujemne && k.porownaj(0) <= 0) || !skonczony(k)) return;
    wybrane.set(String(k), { tekst: zapis(k), wartosc: k });
  };
  bledy.forEach(dodaj);
  for (const f of ['2', '0.5', '10', '0.1', '4', '100']) {
    if (wybrane.size >= 3) break;
    dodaj(razy(dobra, f));
  }
  for (let i = 1; wybrane.size < 3; i++) dodaj(plus(dobra, i));
  return { klucz, tresc, poprawna: { tekst: zapis(dobra), wartosc: dobra }, dystraktory: [...wybrane.values()], omowienie };
}

// Zadanie z odpowiedziami słownymi.
export const slowne = (klucz, tresc, poprawna, dystraktory, omowienie) => ({ klucz, tresc, poprawna, dystraktory, omowienie });

// Poziom pozycji banku (1–3) → poziomy quizu: łatwy bierze 1–2, średni 1–3, trudny 2–3.
export const DOZWOLONE = Object.freeze({ 1: [1, 2], 2: [1, 2, 3], 3: [2, 3] });

// Bank pytań pojęciowych. Pozycja: [poziom, treść, poprawna, [dystraktory], objaśnienie].
export function bank(id, pozycje) {
  return {
    id,
    dzial: 'fizyka', // dział i zagadnienie nadaje mapowanie programu
    pozycje,
    generuj(los, poziom) {
      const dozwolone = pozycje.map((p, i) => i).filter((i) => DOZWOLONE[poziom].includes(pozycje[i][0]));
      const i = los.wybierz(dozwolone);
      const [, tresc, poprawna, dystraktory, omowienie] = pozycje[i];
      return slowne(`${id}:p${i}`, tresc, poprawna, dystraktory, omowienie);
    },
  };
}

// Generator obliczeniowy: zbuduj(los, poziom, klucz) → zadanie; klucz(...części) tworzy identyfikator z danymi.
export function obliczeniowy(id, zbuduj) {
  return {
    id,
    dzial: 'fizyka',
    generuj: (los, poziom) => zbuduj(los, poziom, (...czesci) => `${id}:${czesci.join(':')}`),
  };
}

// Bank wspólny dla obu klas (wymagania przekrojowe) z pozycjami właściwymi dla klasy.
export const bankiKlas = (przyrostek, wspolne, klasy) => [7, 8].map((k) => bank(`fiz${k}.${przyrostek}`, [...klasy[k], ...wspolne]));
