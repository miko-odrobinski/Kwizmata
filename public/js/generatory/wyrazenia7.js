// Klasa VII – sumy algebraiczne o współczynnikach wymiernych: działania, zapis
// i wartość kanoniczna, dzięki której równoważne odpowiedzi są rozpoznawane.

import { u, dz } from './pomoc.js';
import { odp, trzyRozne, wykl } from './pomoc7.js';
import { Ulamek } from '../rdzen/ulamek.js';

// Jednomian to [współczynnik, litery], np. [3, 'xxy'] = 3x²y.
const klucz = (litery) => [...litery].sort().join('');
const porzadek = ([, a], [, b]) => b.length - a.length || (a < b ? -1 : a > b ? 1 : 0);

// Redukcja wyrazów podobnych; wynik w ustalonej kolejności.
export function wielomian(...skladniki) {
  const suma = new Map();
  for (const [c, litery = ''] of skladniki) {
    const k = klucz(litery);
    suma.set(k, (suma.get(k) ?? u(0)).dodaj(Ulamek.z(c)));
  }
  return [...suma].filter(([, c]) => !c.rowny(0)).map(([k, c]) => [c, k]).sort(porzadek);
}

export const plus = (p, q) => wielomian(...p, ...q);
export const razyLiczbe = (p, n) => wielomian(...p.map(([c, l]) => [Ulamek.z(c).pomnoz(n), l]));
export const minus = (p, q) => plus(p, razyLiczbe(q, -1));
export const razy = (p, q) => wielomian(...p.flatMap(([a, x]) => q.map(([b, y]) => [Ulamek.z(a).pomnoz(b), x + y])));

const literami = (litery) => [...new Set(klucz(litery))]
  .map((z) => {
    const n = litery.split(z).length - 1;
    return n > 1 ? `${z}${wykl(n)}` : z;
  }).join('');

// Sam jednomian bez znaku.
function jednomian(c, litery) {
  const modul = c.licznik < 0n ? c.przeciwny() : c;
  if (!litery) return dz(modul);
  return `${modul.rowny(1) ? '' : dz(modul)}${literami(litery)}`;
}

// Zapis w podanej kolejności (bez redukcji) – do treści zadań.
export function zapis(skladniki) {
  if (!skladniki.length) return '0';
  return skladniki.map(([c, litery = ''], i) => {
    const q = Ulamek.z(c);
    const ujemny = q.licznik < 0n;
    const znak = i ? (ujemny ? ' − ' : ' + ') : (ujemny ? '−' : '');
    return znak + jednomian(q, litery);
  }).join('');
}

export const nawias = (skladniki) => `(${zapis(skladniki)})`;

export const wartoscW = (p) => `w:${p.map(([c, l]) => `${l}=${c}`).join('|')}`;
export const odpW = (p, tekst = zapis(p)) => odp(tekst, wartoscW(p));

export const wartoscDla = (p, liczby) => p.reduce(
  (s, [c, litery]) => s.dodaj([...litery].reduce((w, z) => w.pomnoz(liczby[z]), Ulamek.z(c))),
  u(0),
);
// Trzy wyrażenia różne od poprawnego; zapas zmienia wyraz wolny.
export function trzyWyrazenia(los, dobra, kandydaci) {
  return trzyRozne(los, odpW(dobra), kandydaci.map((k) => k && odpW(k)),
    (i) => odpW(plus(dobra, wielomian([i % 2 ? (i + 1) / 2 : -i / 2]))));
}
