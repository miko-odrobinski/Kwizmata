// Silnik pytań ABCD i dobór pytań z wielu działów.
//
// Generator: { id, dzial, zagadnienie?, poziomy?, dostepny?, generuj(los, poziom) }
// generuj zwraca: { klucz, tresc, poprawna, dystraktory, omowienie }
//
// Odpowiedź (poprawna i każdy dystraktor) to jedno z:
//   Ulamek | liczba całkowita | bigint | niepusty napis | { tekst, wartosc? }
// Równoważność jest liczona z "wartosc" (lub z liczbowego zapisu napisu).
// Odpowiedzi z jednostkami lub wyrażeniami wymagają podania "wartosc".
// "klucz" identyfikuje zadanie: zadania równoważne muszą mieć ten sam klucz.

import { Ulamek } from './ulamek.js';

export const POZIOMY = Object.freeze([1, 2, 3]);
export const DOMYSLNY_LIMIT_PROB = 50;

const normalizuj = (tekst) => tekst.trim().replace(/\s+/g, ' ');

function przygotujOdpowiedz(surowa) {
  const zObiektem = surowa !== null && typeof surowa === 'object' && !(surowa instanceof Ulamek);
  const tekst = zObiektem ? surowa.tekst : surowa;
  let wartosc = zObiektem ? surowa.wartosc : undefined;

  if (typeof tekst === 'string') {
    if (normalizuj(tekst) === '') return null;
  } else if (zObiektem || !(tekst instanceof Ulamek || typeof tekst === 'bigint' || Number.isSafeInteger(tekst))) {
    // Liczby niecałkowite typu number są odrzucane jako niedokładne.
    return null;
  }

  wartosc ??= typeof tekst === 'string' ? Ulamek.parsuj(tekst) : tekst;
  if (typeof wartosc === 'string') wartosc = Ulamek.parsuj(wartosc) ?? wartosc;

  const napis = normalizuj(String(tekst));
  let rownowaznosc;
  if (wartosc === null) rownowaznosc = `s:${napis}`;
  else if (typeof wartosc === 'string') rownowaznosc = `s:${normalizuj(wartosc)}`;
  else if (wartosc instanceof Ulamek || typeof wartosc === 'bigint' || Number.isSafeInteger(wartosc)) {
    rownowaznosc = `q:${Ulamek.z(wartosc)}`;
  } else return null;

  return { tekst: napis, rownowaznosc };
}

function sprawdzPoziom(poziom) {
  if (!POZIOMY.includes(poziom)) throw new RangeError(`Poziom musi być jednym z: ${POZIOMY.join(', ')}`);
}

// Buduje pytanie z surowego wyniku generatora. Zwraca { pytanie } albo { blad }.
function zbudujPytanie(surowe, los) {
  if (!surowe || typeof surowe !== 'object') return { blad: 'generator nie zwrócił obiektu' };
  const { klucz, tresc, poprawna, dystraktory, omowienie } = surowe;
  if (typeof klucz !== 'string' || !klucz) return { blad: 'brak klucza' };
  if (typeof tresc !== 'string' || !tresc.trim()) return { blad: 'brak treści' };
  if (typeof omowienie !== 'string') return { blad: 'brak omówienia' };
  if (!Array.isArray(dystraktory)) return { blad: 'dystraktory nie są tablicą' };

  const dobra = przygotujOdpowiedz(poprawna);
  if (!dobra) return { blad: 'nieprawidłowa poprawna odpowiedź' };

  const wartosci = new Set([dobra.rownowaznosc]);
  const teksty = new Set([dobra.tekst]);
  const rozne = [];
  for (const d of dystraktory) {
    const odp = przygotujOdpowiedz(d);
    if (!odp || wartosci.has(odp.rownowaznosc) || teksty.has(odp.tekst)) continue;
    wartosci.add(odp.rownowaznosc);
    teksty.add(odp.tekst);
    rozne.push(odp);
  }
  if (rozne.length < 3) return { blad: 'mniej niż 3 różne dystraktory' };

  const odpowiedzi = los.tasuj([dobra, ...los.tasuj(rozne).slice(0, 3)]);
  return {
    pytanie: {
      klucz,
      tresc,
      odpowiedzi: odpowiedzi.map((o) => o.tekst),
      indeksPoprawnej: odpowiedzi.indexOf(dobra),
      omowienie,
    },
  };
}

// Próbuje utworzyć jedno niepowtórzone pytanie. "uzyte" jest uzupełniane po sukcesie.
export function utworzPytanie(generator, { los, poziom, uzyte = new Set(), limitProb = DOMYSLNY_LIMIT_PROB }) {
  sprawdzPoziom(poziom);
  if (!Number.isSafeInteger(limitProb) || limitProb < 1) throw new RangeError('limitProb musi być >= 1');

  let powod = '';
  for (let proba = 1; proba <= limitProb; proba++) {
    let wynik;
    try {
      wynik = zbudujPytanie(generator.generuj(los, poziom), los);
    } catch (e) {
      wynik = { blad: `wyjątek: ${e?.message ?? e}` };
    }
    if (wynik.blad) {
      powod = wynik.blad;
      continue;
    }

    const { pytanie } = wynik;
    const slady = [`k:${pytanie.klucz}`, `t:${normalizuj(pytanie.tresc)}`];
    if (slady.some((s) => uzyte.has(s))) {
      powod = 'powtórzone zadanie';
      continue;
    }
    slady.forEach((s) => uzyte.add(s));

    return {
      ok: true,
      proby: proba,
      pytanie: {
        ...pytanie,
        generator: generator.id,
        dzial: generator.dzial,
        zagadnienie: generator.zagadnienie ?? generator.id,
        poziom,
      },
    };
  }
  return { ok: false, proby: limitProb, powod: `wyczerpano limit prób (${powod})` };
}

function sprawdzGeneratory(generatory) {
  const id = new Set();
  for (const g of generatory) {
    if (!g?.id || !g.dzial || typeof g.generuj !== 'function') {
      throw new TypeError('Generator wymaga pól: id, dzial, generuj');
    }
    if (id.has(g.id)) throw new TypeError(`Powtórzone id generatora: ${g.id}`);
    id.add(g.id);
  }
}

// Możliwie równy podział; resztę dostają losowo wybrane działy.
export function podzielMiedzyDzialy(liczba, dzialy, los) {
  if (!Number.isSafeInteger(liczba) || liczba < 0) throw new RangeError('Liczba pytań musi być całkowita i >= 0');
  const plan = new Map(dzialy.map((d) => [d, 0]));
  if (plan.size === 0) return plan;
  const baza = Math.floor(liczba / plan.size);
  for (const d of plan.keys()) plan.set(d, baza);
  for (const d of los.tasuj([...plan.keys()]).slice(0, liczba % plan.size)) plan.set(d, baza + 1);
  return plan;
}

// Kolejka działu: zagadnienia na zmianę, a w zagadnieniu generatory na zmianę.
function utworzRotacje(generatory, los) {
  const grupy = new Map();
  for (const g of generatory) {
    const nazwa = g.zagadnienie ?? g.id;
    if (!grupy.has(nazwa)) grupy.set(nazwa, []);
    grupy.get(nazwa).push(g);
  }
  const kolejka = los.tasuj([...grupy.values()].map((grupa) => los.tasuj(grupa)));

  return function nastepne(opcje, braki) {
    while (kolejka.length > 0) {
      const grupa = kolejka.shift();
      const generator = grupa.shift();
      const wynik = utworzPytanie(generator, opcje);
      if (wynik.ok) grupa.push(generator);
      else braki.push({ generator: generator.id, dzial: generator.dzial, powod: wynik.powod });
      if (grupa.length > 0) kolejka.push(grupa);
      if (wynik.ok) return wynik.pytanie;
    }
    return null;
  };
}

// Dobiera "liczba" pytań. Braki w dziale są uzupełniane z pozostałych działów
// (wyłącz przez uzupelniaj: false) i zawsze raportowane.
export function dobierzPytania({
  generatory,
  liczba,
  poziom,
  los,
  dzialy,
  limitProb = DOMYSLNY_LIMIT_PROB,
  uzupelniaj = true,
}) {
  sprawdzPoziom(poziom);
  sprawdzGeneratory(generatory);

  const nazwy = [...new Set(dzialy ?? generatory.map((g) => g.dzial))];
  const plan = podzielMiedzyDzialy(liczba, nazwy, los);
  const niedostepne = [];
  const rotacje = new Map();
  const uzyskane = new Map(nazwy.map((d) => [d, 0]));

  for (const dzial of nazwy) {
    const sprawne = [];
    for (const g of generatory.filter((x) => x.dzial === dzial)) {
      if (g.dostepny === false) niedostepne.push({ generator: g.id, dzial, powod: 'niedostępny' });
      else if (!(g.poziomy ?? POZIOMY).includes(poziom)) {
        niedostepne.push({ generator: g.id, dzial, powod: `brak poziomu ${poziom}` });
      } else sprawne.push(g);
    }
    rotacje.set(dzial, utworzRotacje(sprawne, los));
  }

  const pytania = [];
  const opcje = { los, poziom, limitProb, uzyte: new Set() };
  const aktywne = new Set(nazwy);

  function dodaj(dzial) {
    const pytanie = rotacje.get(dzial)(opcje, niedostepne);
    if (!pytanie) {
      aktywne.delete(dzial);
      return false;
    }
    pytania.push(pytanie);
    uzyskane.set(dzial, uzyskane.get(dzial) + 1);
    return true;
  }

  for (const dzial of nazwy) {
    for (let i = 0; i < plan.get(dzial) && dodaj(dzial); i++);
  }

  while (uzupelniaj && pytania.length < liczba && aktywne.size > 0) {
    const najmniej = Math.min(...[...aktywne].map((d) => uzyskane.get(d)));
    dodaj(los.wybierz([...aktywne].filter((d) => uzyskane.get(d) === najmniej)));
  }

  const braki = {
    brakujace: liczba - pytania.length,
    dzialy: nazwy
      .filter((d) => uzyskane.get(d) < plan.get(d))
      .map((d) => ({ dzial: d, zaplanowane: plan.get(d), uzyskane: uzyskane.get(d) })),
    generatory: niedostepne,
  };

  return {
    pytania: los.tasuj(pytania),
    kompletny: pytania.length === liczba,
    plan: Object.fromEntries(plan),
    uzyskane: Object.fromEntries(uzyskane),
    braki,
    seed: los.seed,
  };
}
