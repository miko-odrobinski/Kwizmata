// Widok program.json potrzebny Encyklopedii: zagadnienia (z klasami i wymaganiami) i kody wymagań.

import { porownaj } from './tekst.js';

export function zagadnieniaProgramu(program) {
  const mapa = new Map();
  for (const k of program.klasy) {
    for (const d of k.dzialy) {
      for (const z of d.zagadnienia) {
        const w = mapa.get(z.id) ?? { id: z.id, nazwa: z.nazwa, klasy: new Set(), wymagania: new Set(), rodzaje: {} };
        w.klasy.add(k.klasa);
        for (const r of [...z.wymagania, ...(z.wymaganiaPlanowane ?? [])]) w.wymagania.add(r);
        w.rodzaje[k.klasa] = z.rodzaj;
        mapa.set(z.id, w);
      }
    }
  }
  return new Map([...mapa].sort((a, b) => porownaj(a[0], b[0])));
}

// Wszystkie przypisania zagadnień do klas (354 w programie, 129 unikalnych id).
// Podstawa klasy: wersjaPodstawy klasy, a gdy jej brak (klasa IV) – wersjaPodstawy programu.
export function przypisaniaProgramu(program) {
  const wynik = [];
  for (const k of program.klasy) {
    const podstawa = k.wersjaPodstawy ?? program.wersjaPodstawy;
    for (const d of k.dzialy) {
      for (const z of d.zagadnienia) {
        wynik.push({
          id: z.id, klasa: k.klasa, podstawa, rodzaj: z.rodzaj ?? null,
          wymagania: [...z.wymagania], wymaganiaPlanowane: [...(z.wymaganiaPlanowane ?? [])],
        });
      }
    }
  }
  return wynik;
}

export function kodyWymagan(program) {
  const kody = new Set(Object.keys(program.wymagania));
  const p17 = program.podstawy?.pp2017 ?? {};
  for (const grupa of [p17.wymagania, p17.wymaganiaVII_VIII]) for (const k of Object.keys(grupa ?? {})) kody.add(k);
  return kody;
}
