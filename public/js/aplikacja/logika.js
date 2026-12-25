// Logika aplikacji quizu bez DOM. Korzysta z rdzenia Q3 i rejestru Q4.

import { utworzLosowanie } from '../rdzen/losowanie.js';
import { dobierzPytania, POZIOMY } from '../rdzen/silnik.js';
import { GENERATORY, generatoryZProgramu } from '../generatory/rejestr.js';

export const KLASA = 4; // domyślna
// Klasy dostępne w quizie i podstawa programowa, z której pochodzą ich działy.
export const PODSTAWY = Object.freeze({ 4: 'pp2026', 5: 'pp2017', 6: 'pp2017', 7: 'pp2017', 8: 'pp2017' });
export const LICZBY_PYTAN = Object.freeze([20, 25, 30]);
export const CZAS_NA_PYTANIE_MS = 2 * 60 * 1000;

// Przedmiot: klasy z podstawami, identyfikatory generatorów i ich dobór. Domyślnie matematyka;
// inny przedmiot (public/<przedmiot>/js/przedmiot.js) przekazuje własny opis do tych samych funkcji.
const MATEMATYKA = Object.freeze({
  podstawy: PODSTAWY,
  zaimplementowane: new Set(GENERATORY.map((g) => g.id)),
  generatoryZProgramu,
});

// Numer i wersja podstawy w postaci, której oczekuje rejestr. Program bez
// "wersjaPodstawy" ma po jednym wpisie na klasę.
function wyborKlasy(program, klasa, { podstawy }) {
  if (!Object.hasOwn(podstawy, klasa)) throw new RangeError(`Klasa niedostępna: ${klasa}`);
  return { klasa, wersja: program.wersjaPodstawy && podstawy[klasa] };
}

// Działy klasy i zagadnienia, które mają generatory na danym poziomie.
// Działy bez żadnego takiego zagadnienia są pomijane.
export function dzialyDoWyboru(program, poziom, klasa = KLASA, przedmiot = MATEMATYKA) {
  const { wersja } = wyborKlasy(program, klasa, przedmiot);
  const ZAIMPLEMENTOWANE = przedmiot.zaimplementowane;
  const opis = program.klasy.find((k) => k.klasa === klasa
    && (!wersja || (k.wersjaPodstawy ?? program.wersjaPodstawy) === wersja));
  return (opis?.dzialy ?? [])
    .map((d) => ({
      id: d.id,
      nazwa: d.nazwa,
      zagadnienia: d.zagadnienia
        .filter((z) => (z.poziomy ?? POZIOMY).includes(poziom) && z.generatory.some((id) => ZAIMPLEMENTOWANE.has(id)))
        .map((z) => z.nazwa),
      zagadnieniaId: d.zagadnienia
        .filter((z) => (z.poziomy ?? POZIOMY).includes(poziom) && z.generatory.some((id) => ZAIMPLEMENTOWANE.has(id)))
        .map((z) => z.id),
    }))
    .filter((d) => d.zagadnienia.length > 0);
}

export function przygotujQuiz(program, { dzialy, liczba, poziom, klasa = KLASA }, los = utworzLosowanie(), przedmiot = MATEMATYKA) {
  if (!LICZBY_PYTAN.includes(liczba)) throw new RangeError(`Nieprawidłowa liczba pytań: ${liczba}`);
  if (!dzialy?.length) throw new RangeError('Nie wybrano działu');
  const wybor = przedmiot.generatoryZProgramu(program, { ...wyborKlasy(program, klasa, przedmiot), dzialy });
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
const PRZED_JEDNOSTKA = /(?:(?<![\d/,])\d{1,3}(?: \d{3})+(?:,\d+)?|\d) (?=(?:(?:mm|cm|dm|km|m|mg|dag|kg|g|t|ml|l|zł|gr|h|godz|min|s|ha)[²³]?|°C)(?![\p{L}\d]))/gu;
// "a" to także spójnik ("między 2 a 5"), więc jako ar tylko przed znakiem
// przestankowym, działaniem, "to" albo metrami kwadratowymi.
const PRZED_AREM = /(\d) (?=a(?:$|[.,;:?!)]| [=:·+−]| to | \d+ m²))/g;
// Odstępy między grupami tysięcy, np. "1 080 000".
const TYSIACE = /(?<![\d,])\d{1,3}(?: \d{3})+(?!\d)/g;
// Dłuższa liczba nie mieści się na ekranie 320 px, więc zostaje ze zwykłymi
// odstępami i zawija się między grupami, a nie w środku grupy.
const NAJDLUZSZA_LICZBA = 21;

// Znaki działań i przypisań otoczone spacjami.
const DZIALANIE = /^[=·:+−×→<>≤≥≈]$/;
// Najdłuższy fragment, który zostaje w jednym wierszu; mieści się na ekranie 320 px.
const NAJDLUZSZY_FRAGMENT = 16;

// Łączy krótkie działania i przypisania ("a = 24", "105 : 7 = 15"). Długie
// wyrażenia zawijają się tylko przed znakiem, nigdy po nim. Spacja w liczbie
// mieszanej zostaje zwykła, bo rozpoznaje ją naTex.
function zlaczDzialania(tekst) {
  const slowa = tekst.split(' ');
  let wynik = slowa[0];
  for (let i = 1; i < slowa.length;) {
    if (!DZIALANIE.test(slowa[i]) || i + 1 >= slowa.length) {
      wynik += ` ${slowa[i++]}`;
      continue;
    }
    // Łańcuch "argument znak argument znak argument…".
    const pary = [];
    let dlugosc = slowa[i - 1].length;
    for (; i + 1 < slowa.length && DZIALANIE.test(slowa[i]); i += 2) {
      pary.push(`${slowa[i]}\u00a0${slowa[i + 1]}`);
      dlugosc += pary.at(-1).length + 1;
    }
    let fragment = slowa[i - 2 * pary.length - 1].length;
    for (const para of pary) {
      const razem = dlugosc <= NAJDLUZSZY_FRAGMENT || fragment + 1 + para.length <= NAJDLUZSZY_FRAGMENT;
      wynik += `${razem ? '\u00a0' : ' '}${para}`;
      fragment = razem ? fragment + 1 + para.length : para.length;
    }
  }
  return wynik;
}

// Twarde spacje (U+00A0), żeby liczba i jednostka, grupy tysięcy ani krótkie
// działania nie trafiały do różnych wierszy.
// Tylko do wyświetlania; dane pytań pozostają bez zmian.
export function zlaczJednostki(tekst) {
  const sklej = (dopasowanie) => dopasowanie.replaceAll(' ', '\u00a0');
  return zlaczDzialania(tekst.replace(PRZED_JEDNOSTKA, sklej).replace(PRZED_AREM, '$1\u00a0').replace(TYSIACE, (l) => (l.length > NAJDLUZSZA_LICZBA ? l : sklej(l))));
}

// Tekst po naTex dzielony na zwykłych spacjach: nieparzyste elementy to fragmenty
// z wzorem (z interpunkcją i częściami przyłączonymi twardą spacją), których
// przeglądarka nie powinna łamać.
export function podzielTex(tex) {
  return tex.split(/([^ \n]*\\\([^ \n]*)/);
}

// Zapis "3/4" i "1 3/4" jako TeX dla MathJax. Pozostały tekst bez zmian.
export function naTex(tekst) {
  return tekst.replace(/(?:(\d+) )?(\d+)\/(\d+)/g, (_, calosci, l, m) => `\\(${calosci ?? ''}\\frac{${l}}{${m}}\\)`);
}
