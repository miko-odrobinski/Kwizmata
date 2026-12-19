// Wspólne narzędzia generatorów: formatowanie i dobór trzech dystraktorów.

import { Ulamek } from '../rdzen/ulamek.js';

export const generator = (id, dzial, zagadnienie, generuj) => Object.freeze({ id, dzial, zagadnienie, generuj });

// Liczba naturalna; od 10 000 z odstępami co trzy cyfry.
export function lb(n) {
  const s = String(n);
  return s.length < 5 ? s : s.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

export const u = (licznik, mianownik = 1) => new Ulamek(licznik, mianownik);

// Dokładny zapis dziesiętny z przecinkiem (bez liczb typu float).
export function dz(x) {
  const q = Ulamek.z(x);
  const znak = q.licznik < 0n ? '−' : '';
  const l = q.licznik < 0n ? -q.licznik : q.licznik;
  let miejsca = 0;
  let skala = 1n;
  while (skala % q.mianownik !== 0n) {
    skala *= 10n;
    if (++miejsca > 12) throw new RangeError(`Rozwinięcie nieskończone: ${q}`);
  }
  const cyfry = String((l * skala) / q.mianownik).padStart(miejsca + 1, '0');
  if (miejsca === 0) return znak + lb(cyfry);
  return `${znak}${cyfry.slice(0, -miejsca)},${cyfry.slice(-miejsca)}`;
}

// Zapis ułamka jako liczby mieszanej, gdy jest większy od 1.
export function mieszana(x) {
  const q = Ulamek.z(x);
  const calosci = q.licznik / q.mianownik;
  const reszta = q.licznik % q.mianownik;
  if (reszta === 0n) return `${calosci}`;
  return calosci === 0n ? `${q}` : `${calosci} ${reszta}/${q.mianownik}`;
}

export const zJednostka = (n, jednostka) => ({ tekst: `${lb(n)} ${jednostka}`, wartosc: n });

// Trzy różne liczby całkowite (domyślnie dodatnie; "min" to dolna granica) inne od poprawnej.
// "bledy" to typowe pomyłki: pierwsza trafia do odpowiedzi zawsze (jeśli jest
// dozwolona i różna od poprawnej), pozostałe są losowane. Gdy brakuje pomyłek,
// dobierane są wyniki oddalone o wielokrotność "krok".
export function trzy(los, poprawna, bledy, format = (n) => n, { krok = 1, min = 1, dobre = () => true } = {}) {
  const wybrane = new Set();
  const dodaj = (k) => {
    if (wybrane.size < 3 && Number.isSafeInteger(k) && k >= min && k !== poprawna && dobre(k)) wybrane.add(k);
  };
  const [glowny, ...reszta] = bledy;
  dodaj(glowny);
  los.tasuj(reszta).forEach(dodaj);
  for (let i = 1; wybrane.size < 3; i++) los.tasuj([i * krok, -i * krok]).forEach((d) => dodaj(poprawna + d));
  return [...wybrane].map(format);
}

// Polska odmiana po liczebniku: 1 kulka, 2 kulki, 5 kulek.
export function formy(n, jeden, kilka, wiele) {
  if (n === 1) return jeden;
  const d = n % 10;
  const s = n % 100;
  return d >= 2 && d <= 4 && (s < 12 || s > 14) ? kilka : wiele;
}

// "podzielono na 3 równe części", "na 5 równych części".
export const naCzesci = (n) => `${n} ${formy(n, 'równą część', 'równe części', 'równych części')}`;

// To samo dla liczb wymiernych; "krok" wyznacza odległość wyników zastępczych.
export function trzyWymierne(los, poprawna, kandydaci, krok, format) {
  const dobra = Ulamek.z(poprawna);
  const wybrane = new Map();
  const dodaj = (k) => {
    if (k && wybrane.size < 3 && k.porownaj(0) > 0 && !k.rowny(dobra)) wybrane.set(String(k), k);
  };
  const [glowny, ...reszta] = kandydaci;
  dodaj(glowny);
  los.tasuj(reszta).forEach(dodaj);
  for (let i = 1; wybrane.size < 3; i++) {
    const d = krok.pomnoz(i);
    los.tasuj([dobra.dodaj(d), dobra.odejmij(d)]).forEach(dodaj);
  }
  return [...wybrane.values()].map(format);
}

// Trzy napisy z puli, różne od poprawnego.
export const trzyZPuli = (los, poprawna, pula) => los.tasuj(pula.filter((x) => x !== poprawna)).slice(0, 3);

// "n" różnych wartości z funkcji losującej.
export function rozne(n, losuj) {
  const zbior = new Set();
  while (zbior.size < n) zbior.add(losuj());
  return [...zbior];
}

export const rosnaco = (tablica) => [...tablica].sort((a, b) => a - b);
