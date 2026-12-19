// Logika aplikacji quizu bez DOM. Korzysta z rdzenia Q3 i rejestru Q4.

import { utworzLosowanie } from '../rdzen/losowanie.js';
import { dobierzPytania, POZIOMY } from '../rdzen/silnik.js';
import { GENERATORY, generatoryZProgramu } from '../generatory/rejestr.js';

export const KLASA = 4;
export const LICZBY_PYTAN = Object.freeze([20, 25, 30]);
export const CZAS_NA_PYTANIE_MS = 2 * 60 * 1000;

const ZAIMPLEMENTOWANE = new Set(GENERATORY.map((g) => g.id));

// Działy klasy IV i zagadnienia, które mają generatory na danym poziomie.
// Działy bez żadnego takiego zagadnienia są pomijane.
export function dzialyDoWyboru(program, poziom) {
  const klasa = program.klasy.find((k) => k.klasa === KLASA);
  return (klasa?.dzialy ?? [])
    .map((d) => ({
      id: d.id,
      nazwa: d.nazwa,
      zagadnienia: d.zagadnienia
        .filter((z) => (z.poziomy ?? POZIOMY).includes(poziom) && z.generatory.some((id) => ZAIMPLEMENTOWANE.has(id)))
        .map((z) => z.nazwa),
    }))
    .filter((d) => d.zagadnienia.length > 0);
}

export function przygotujQuiz(program, { dzialy, liczba, poziom }, los = utworzLosowanie()) {
  if (!LICZBY_PYTAN.includes(liczba)) throw new RangeError(`Nieprawidłowa liczba pytań: ${liczba}`);
  if (!dzialy?.length) throw new RangeError('Nie wybrano działu');
  const wybor = generatoryZProgramu(program, { klasa: KLASA, dzialy });
  return dobierzPytania({ ...wybor, liczba, poziom, los });
}

// Czas liczony z zegara, więc nie zależy od częstotliwości odświeżania.
export function utworzSesje(liczbaPytan, teraz) {
  if (!(liczbaPytan > 0)) throw new RangeError('Quiz wymaga co najmniej jednego pytania');
  const koniec = teraz + liczbaPytan * CZAS_NA_PYTANIE_MS;
  let zakonczenie = null;

  return Object.freeze({
    pozostalo: (kiedy) => Math.max(0, koniec - kiedy),
    czyMinal: (kiedy) => kiedy >= koniec,
    czyZakonczona: () => zakonczenie !== null,
    // Tylko pierwsze wywołanie kończy sesję; kolejne zwracają null.
    zakoncz(kiedy) {
      if (zakonczenie) return null;
      zakonczenie = Object.freeze({
        czas: Math.min(kiedy, koniec) - teraz,
        poCzasie: kiedy >= koniec,
      });
      return zakonczenie;
    },
  });
}

// "m:ss"; pozostały czas zaokrąglamy w górę, czas rozwiązania w dół.
export function formatCzasu(ms, zaokraglij = Math.floor) {
  const s = zaokraglij(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

// Obcinamy (bez zaokrąglania w górę), żeby procent nie "przeskoczył" progu oceny.
export function formatProcentu(punkty, maksimum) {
  return `${String(Math.floor((punkty * 1000) / maksimum) / 10).replace('.', ',')}%`;
}

// Liczba (także z grupami tysięcy, np. "12 500") i następująca po niej jednostka.
const PRZED_JEDNOSTKA = /(?:(?<![\d/,])\d{1,3}(?: \d{3})+(?:,\d+)?|\d) (?=(?:mm|cm|dm|km|m|mg|dag|kg|g|t|ml|l|zł|gr|h|godz|min|s)[²³]?(?![\p{L}\d]))/gu;

// Twarde spacje (U+00A0), żeby liczba i jednostka nie trafiały do różnych wierszy.
// Tylko do wyświetlania; dane pytań pozostają bez zmian.
export function zlaczJednostki(tekst) {
  return tekst.replace(PRZED_JEDNOSTKA, (dopasowanie) => dopasowanie.replaceAll(' ', '\u00a0'));
}

// Zapis "3/4" i "1 3/4" jako TeX dla MathJax. Pozostały tekst bez zmian.
export function naTex(tekst) {
  return tekst.replace(/(?:(\d+) )?(\d+)\/(\d+)/g, (_, calosci, l, m) => `\\(${calosci ?? ''}\\frac{${l}}{${m}}\\)`);
}
