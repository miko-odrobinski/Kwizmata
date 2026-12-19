// Rejestr generatorów i mapowanie program.json → generatory silnika.

import liczby from './liczby.js';
import ulamki from './ulamki.js';
import miary from './miary.js';
import figury from './figury.js';
import dane from './dane.js';

export const GENERATORY = Object.freeze([...liczby, ...ulamki, ...miary, ...figury, ...dane]);

const WEDLUG_ID = new Map(GENERATORY.map((g) => [g.id, g]));

// Zwraca generatory wskazane w programie dla klasy, opcjonalnie zawężone do działów.
// Wynik można przekazać do dobierzPytania({ generatory, dzialy, ... }).
// Identyfikator bez implementacji staje się generatorem niedostępnym,
// dzięki czemu silnik wymienia go w "braki".
// Ta sama klasa może mieć osobne wpisy dla różnych podstaw ("wersjaPodstawy",
// domyślnie z nagłówka programu); bez "wersja" wybierany jest pierwszy.
export function generatoryZProgramu(program, { klasa, dzialy, wersja } = {}) {
  const opisKlasy = program.klasy.find((k) => k.klasa === klasa
    && (!wersja || (k.wersjaPodstawy ?? program.wersjaPodstawy) === wersja));
  const dostepne = opisKlasy?.dzialy ?? [];
  const wybrane = dzialy ?? dostepne.map((d) => d.id);
  const generatory = [];
  for (const dzial of dostepne.filter((d) => wybrane.includes(d.id))) {
    for (const zagadnienie of dzial.zagadnienia) {
      for (const id of zagadnienie.generatory) {
        const g = WEDLUG_ID.get(id);
        generatory.push(
          g
            // "poziomy" z programu zawęża poziomy dostępne w danej klasie.
            ? { ...g, dzial: dzial.id, zagadnienie: zagadnienie.id, poziomy: zagadnienie.poziomy }
            : { id, dzial: dzial.id, zagadnienie: zagadnienie.id, dostepny: false, generuj: () => null },
        );
      }
    }
  }
  return { generatory, dzialy: [...new Set(wybrane)] };
}
