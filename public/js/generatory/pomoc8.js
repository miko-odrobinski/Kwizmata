// Klasa VIII – wspólna budowa generatora.

import { generator } from './pomoc.js';
import { zTalii } from './talia5.js';

// "typy" to listy rodzajów rozumowania dla poziomów 1–3.
export const rodzina = (przedrostek, dzial) => (nazwa, zagadnienie, typy, zbuduj) => generator(
  `kl8.${przedrostek}.${nazwa}`, dzial, zagadnienie,
  zTalii(typy, (los, poziom, typ) => {
    // "null" oznacza zdegenerowane dane – losujemy od nowa.
    for (;;) {
      const zadanie = zbuduj(los, poziom, typ, (...d) => `kl8.${nazwa}:${typ}:${d.join(':')}`);
      if (zadanie) return zadanie;
    }
  }),
);
