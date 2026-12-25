// Rejestr generatorów i mapowanie program.json → generatory silnika.

import liczby from './liczby.js';
import ulamki from './ulamki.js';
import miary from './miary.js';
import figury from './figury.js';
import dane, { SREDNIE_KLASY_VII } from './dane.js';
import liczby5 from './liczby5.js';
import ulamki5 from './ulamki5.js';
import figury5 from './figury5.js';
import pola5 from './pola5.js';
import bryly5 from './bryly5.js';
import calkowite5 from './calkowite5.js';
import dane5 from './dane5.js';
import liczby6 from './liczby6.js';
import ulamki6 from './ulamki6.js';
import procenty6 from './procenty6.js';
import algebra6 from './algebra6.js';
import proporcje6 from './proporcje6.js';
import geometria6 from './geometria6.js';
import dane6 from './dane6.js';
import praktyczne6 from './praktyczne6.js';
import wymierne7 from './wymierne7.js';
import potegi7 from './potegi7.js';
import pierwiastki7 from './pierwiastki7.js';
import procenty7 from './procenty7.js';
import algebra7 from './algebra7.js';
import rownania7 from './rownania7.js';
import proporcje7 from './proporcje7.js';
import geometria7 from './geometria7.js';
import uklad7 from './uklad7.js';
import statystyka7 from './statystyka7.js';
import praktyczne7 from './praktyczne7.js';
import liczby8 from './liczby8.js';
import potegi8 from './potegi8.js';
import procenty8 from './procenty8.js';
import algebra8 from './algebra8.js';
import rownania8 from './rownania8.js';
import figury8 from './figury8.js';
import kola8 from './kola8.js';
import bryly8 from './bryly8.js';
import symetrie8 from './symetrie8.js';
import uklad8 from './uklad8.js';
import prawdopodobienstwo8 from './prawdopodobienstwo8.js';
import egzamin8 from './egzamin8.js';

export const GENERATORY = Object.freeze([...liczby, ...ulamki, ...miary, ...figury, ...dane, ...liczby5, ...ulamki5,
  ...figury5, ...pola5, ...bryly5, ...calkowite5, ...dane5,
  ...liczby6, ...ulamki6, ...procenty6,
  ...algebra6, ...proporcje6, ...geometria6,
  ...dane6, ...praktyczne6, ...SREDNIE_KLASY_VII,
  ...wymierne7, ...potegi7, ...pierwiastki7,
  ...procenty7, ...algebra7, ...rownania7, ...proporcje7,
  ...geometria7, ...uklad7, ...statystyka7, ...praktyczne7,
  ...liczby8, ...potegi8, ...procenty8, ...algebra8, ...rownania8,
  ...figury8, ...kola8, ...bryly8, ...symetrie8, ...uklad8,
  ...prawdopodobienstwo8, ...egzamin8]);

const WEDLUG_ID = new Map(GENERATORY.map((g) => [g.id, g]));

// Zwraca generatory wskazane w programie dla klasy, opcjonalnie zawężone do działów.
// Wynik można przekazać do dobierzPytania({ generatory, dzialy, ... }).
// Identyfikator bez implementacji staje się generatorem niedostępnym,
// dzięki czemu silnik wymienia go w "braki".
// Ta sama klasa może mieć osobne wpisy dla różnych podstaw ("wersjaPodstawy",
// domyślnie z nagłówka programu); bez "wersja" wybierany jest pierwszy.
// "wedlugId" pozwala innemu przedmiotowi użyć tego samego mapowania z własnym zestawem generatorów.
export function generatoryZProgramu(program, { klasa, dzialy, wersja } = {}, wedlugId = WEDLUG_ID) {
  const opisKlasy = program.klasy.find((k) => k.klasa === klasa
    && (!wersja || (k.wersjaPodstawy ?? program.wersjaPodstawy) === wersja));
  const dostepne = opisKlasy?.dzialy ?? [];
  const wybrane = dzialy ?? dostepne.map((d) => d.id);
  const generatory = [];
  for (const dzial of dostepne.filter((d) => wybrane.includes(d.id))) {
    for (const zagadnienie of dzial.zagadnienia) {
      for (const id of zagadnienie.generatory) {
        const g = wedlugId.get(id);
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
