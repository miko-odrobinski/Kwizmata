// Klasa VIII – wspólna budowa generatora.

import { generator, lb } from './pomoc.js';
import { zTalii } from './talia5.js';

// Jednolity zapis liczb w treści, odpowiedziach i omówieniach klasy VIII:
// grupowanie tysięcy (od 5 cyfr, także w częściach całkowitych ułamków dziesiętnych),
// kwoty z dwoma miejscami po przecinku, liczba ujemna po działaniu w nawiasie,
// bez podwójnej kropki po „p.p.” i bez „1 razy”.
export function normalizujZapis(tekst) {
  return tekst
    .replace(/(?<![\d,])\d{5,}(?!\d)/g, (n) => lb(n))
    .replace(/(\d,\d)(?=[ \u00a0]zł)/g, '$10')
    .replace(/p\.p\.\.+/g, 'p.p.')
    .replace(/(?<![\d,])1 razy/g, '1 raz')
    // Działanie to symbol po spacji (nie dwukropek po słowie) i liczba ujemna bez litery przy niej.
    .replace(/(?<= )([·:×+−-] )[−-](\d+(?:,\d+)?(?:\/\d+)?)(?![\d,/a-zπ√²³])/g, '$1(−$2)');
}

const normalizujOdpowiedz = (a) => (a && typeof a.tekst === 'string' ? { ...a, tekst: normalizujZapis(a.tekst) } : typeof a === 'string' ? normalizujZapis(a) : a);

// "typy" to listy rodzajów rozumowania dla poziomów 1–3.
export const rodzina = (przedrostek, dzial) => (nazwa, zagadnienie, typy, zbuduj) => generator(
  `kl8.${przedrostek}.${nazwa}`, dzial, zagadnienie,
  zTalii(typy, (los, poziom, typ) => {
    // "null" oznacza zdegenerowane dane – losujemy od nowa.
    for (;;) {
      const zadanie = zbuduj(los, poziom, typ, (...d) => `kl8.${nazwa}:${typ}:${d.join(':')}`);
      // Kwota z ułamkiem grosza nie istnieje – losujemy od nowa.
      if (zadanie && ![zadanie.poprawna, ...zadanie.dystraktory].some((a) => /\d,\d{3,}[ \u00a0]zł/.test(typeof a === 'string' ? a : a?.tekst ?? ''))) {
        return {
          ...zadanie,
          tresc: normalizujZapis(zadanie.tresc),
          omowienie: normalizujZapis(zadanie.omowienie),
          poprawna: normalizujOdpowiedz(zadanie.poprawna),
          dystraktory: zadanie.dystraktory.map(normalizujOdpowiedz),
        };
      }
    }
  }),
);
