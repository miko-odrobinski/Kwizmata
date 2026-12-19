// Klasa VII – równania pierwszego stopnia, zadania tekstowe i przekształcanie wzorów.

import { generator, u, dz, rozne, formy, lb } from './pomoc.js';
import { zTalii } from './talia5.js';
import { zw, naw, odpQ, trzyRozne, trzyLiczby } from './pomoc7.js';
import { wielomian as W, zapis, wartoscDla } from './wyrazenia7.js';

const g = (nazwa, zagadnienie, typy, zbuduj) => generator(`kl7.rownania.${nazwa}`, 'rownania', zagadnienie, zTalii(typy, zbuduj));
const zeZnakiem = (los, min, max) => los.calkowita(min, max) * (los.liczba() < 0.5 ? -1 : 1);
const l = (n) => zw(u(1).pomnoz(n));
const stala = (b) => `${b < 0 ? '−' : '+'} ${Math.abs(b)}`;
// Przy współczynniku 1 nie ma już przez co dzielić.
const dzielenie = (k) => (k === 1 ? 'Otrzymujemy' : `Dzielimy przez ${l(k)}`);

// --- Równania liniowe ---

// Rozwiązanie równania zależnie od poziomu: naturalne, całkowite, ułamkowe.
function pierwiastek(los, poziom) {
  if (poziom === 1) return u(los.calkowita(2, 12));
  if (poziom === 2 || los.liczba() < 0.5) return u(zeZnakiem(los, 2, 12));
  return u(zeZnakiem(los, 1, 15), los.wybierz([2, 3, 4, 5]));
}

// Równanie: napis, funkcje obu stron, kroki rozwiązania i typowe błędy.
function rownanie(los, poziom, typ, x) {
  if (typ === 'obie') {
    const [a, c] = rozne(2, () => (poziom === 1 ? los.calkowita(2, 9) : zeZnakiem(los, 2, 9)));
    const b = zeZnakiem(los, 1, 15);
    const d = x.pomnoz(a - c).dodaj(b);
    if (d.mianownik !== 1n || d.rowny(0)) return null;
    const D = Number(d.licznik);
    return {
      napis: `${zapis([[a, 'x'], [b]])} = ${zapis([[c, 'x'], [D]])}`,
      L: (v) => v.pomnoz(a).dodaj(b),
      P: (v) => v.pomnoz(c).dodaj(D),
      kroki: `Przenosimy wyrazy z x na lewą stronę, a liczby na prawą, zmieniając znaki: ${zapis([[a - c, 'x']])} = ${l(D - b)}. ${dzielenie(a - c)}`,
      bledy: [u(D + b, a - c), a + c ? u(D - b, a + c) : null, u(D - b, c - a)],
    };
  }
  if (typ === 'nawiasy') {
    const [a, c] = rozne(2, () => los.calkowita(2, 7));
    const [b, d] = [zeZnakiem(los, 1, 9), zeZnakiem(los, 1, 9)];
    const e = x.dodaj(b).pomnoz(a).odejmij(x.dodaj(d).pomnoz(c));
    if (e.mianownik !== 1n) return null;
    const E = Number(e.licznik);
    return {
      napis: `${a}(x ${stala(b)}) − ${c}(x ${stala(d)}) = ${l(E)}`,
      L: (v) => v.dodaj(b).pomnoz(a).odejmij(v.dodaj(d).pomnoz(c)),
      P: () => u(E),
      kroki: `Usuwamy nawiasy (minus zmienia oba znaki): ${zapis([[a, 'x'], [a * b], [-c, 'x'], [-c * d]])} = ${l(E)}. Po redukcji ${zapis([[a - c, 'x']])} = ${l(E - a * b + c * d)}. ${dzielenie(a - c)}`,
      bledy: [u(E - a * b - c * d, a - c), u(E - b + d, a - c), u(E + a * b - c * d, a - c)],
    };
  }
  if (typ === 'ulamki') {
    if (poziom < 3) {
      const [a, b] = rozne(2, () => los.calkowita(2, 6));
      const e = x.podziel(a).dodaj(x.podziel(b));
      if (e.mianownik !== 1n || e.rowny(0)) return null;
      return {
        napis: `x/${a} + x/${b} = ${zw(e)}`,
        L: (v) => v.podziel(a).dodaj(v.podziel(b)),
        P: () => e,
        kroki: `Mnożymy obie strony przez ${a * b}: ${zapis([[b, 'x']])} + ${zapis([[a, 'x']])} = ${zw(e.pomnoz(a * b))}, czyli ${zapis([[a + b, 'x']])} = ${zw(e.pomnoz(a * b))}. Dzielimy przez ${a + b}`,
        bledy: [e.pomnoz(a + b).podziel(2), e.pomnoz(a + b), e.pomnoz(a * b)],
      };
    }
    const [a, b] = rozne(2, () => los.calkowita(2, 5));
    const p = zeZnakiem(los, 1, 6);
    // (x + p)/a = (x + q)/b  ⇒  q = b(x + p)/a − x
    const q = x.dodaj(p).pomnoz(u(b, a)).odejmij(x);
    if (q.mianownik !== 1n || q.rowny(0)) return null;
    const Q = Number(q.licznik);
    return {
      napis: `(x ${stala(p)})/${a} = (x ${stala(Q)})/${b}`,
      L: (v) => v.dodaj(p).podziel(a),
      P: (v) => v.dodaj(Q).podziel(b),
      kroki: `Mnożymy obie strony przez ${a * b}: ${b}(x ${stala(p)}) = ${a}(x ${stala(Q)}), czyli ${zapis([[b, 'x'], [b * p]])} = ${zapis([[a, 'x'], [a * Q]])}. Stąd ${zapis([[b - a, 'x']])} = ${l(a * Q - b * p)}. ${dzielenie(b - a)}`,
      bledy: [u(Q - p), u(a * Q + b * p, b - a), u(b * Q - a * p, a - b || 1)],
    };
  }
  // Po wymnożeniu x² skraca się po obu stronach.
  const [a, b] = [zeZnakiem(los, 1, 7), zeZnakiem(los, 1, 7)];
  if (a + b === 0) return null;
  const c = x.pomnoz(a + b).dodaj(a * b);
  if (c.mianownik !== 1n || c.rowny(0)) return null;
  const C = Number(c.licznik);
  return {
    napis: `(x ${stala(a)})(x ${stala(b)}) = x² ${stala(C)}`,
    L: (v) => v.dodaj(a).pomnoz(v.dodaj(b)),
    P: (v) => v.pomnoz(v).dodaj(C),
    kroki: `Po wymnożeniu: ${zapis([[1, 'xx'], [a + b, 'x'], [a * b]])} = x² ${stala(C)}. Wyraz x² skraca się, zostaje ${zapis([[a + b, 'x']])} = ${l(C - a * b)}. ${dzielenie(a + b)}`,
    bledy: [u(C + a * b, a + b), u(C - a - b, a + b), u(C, a + b)],
  };
}

const sprawdzenie = (e, x) => `Sprawdzenie dla x = ${zw(x)}: lewa strona = ${zw(e.L(x))}, prawa strona = ${zw(e.P(x))}.`;

// Równania kwadratowe i sześcienne tylko do sprawdzania podanych liczb.
function doSprawdzenia(los, poziom) {
  if (poziom === 3) {
    const r = zeZnakiem(los, 2, 5);
    const a = los.calkowita(1, 6);
    const b = r ** 3 - a * r;
    return {
      r,
      inne: [],
      napis: `x³ = ${zapis(b ? [[a, 'x'], [b]] : [[a, 'x']])}`,
      L: (v) => v.pomnoz(v).pomnoz(v),
      P: (v) => v.pomnoz(a).dodaj(b),
    };
  }
  const [r, s] = rozne(2, () => (poziom === 1 ? los.calkowita(1, 7) : zeZnakiem(los, 1, 7)));
  if (r + s === 0) return null;
  return {
    r,
    inne: [s],
    napis: `x² = ${zapis([[r + s, 'x'], [-r * s]])}`,
    L: (v) => v.pomnoz(v),
    P: (v) => v.pomnoz(r + s).odejmij(r * s),
  };
}

const liniowe = g('rownania-liniowe', 'kl6.rownania', [['obie', 'nawiasy', 'sprawdz'], ['obie', 'nawiasy', 'ulamki', 'sprawdz', 'ktore'], ['nawiasy', 'ulamki', 'redukowalne', 'sprawdz', 'ktore']], (los, poziom, typ) => {
  const id = (d) => `kl7.rownania-liniowe:${typ}:${d}`;
  if (typ === 'sprawdz') {
    const e = doSprawdzenia(los, poziom);
    if (!e) return null;
    const w = u(e.r);
    // Żaden dystraktor nie może spełniać równania.
    const kandydaci = [-e.r, e.r + 1, e.r - 1, 2 * e.r, e.r + 2, e.r - 2, e.r + 3, e.r - 3].map((k) => u(k))
      .filter((v) => !e.L(v).rowny(e.P(v)));
    return {
      klucz: id(`${e.napis}:${e.r}`),
      tresc: `Która z podanych liczb spełnia równanie ${e.napis}?`,
      poprawna: odpQ(w),
      dystraktory: trzyRozne(los, odpQ(w), kandydaci.map((k) => odpQ(k)), null),
      omowienie: `Podstawiamy liczbę do obu stron. ${sprawdzenie(e, w)} Strony są równe. Odpowiedź: ${zw(w)}.`,
    };
  }
  if (typ === 'ktore') {
    const x = pierwiastek(los, 2);
    const rodzaj = () => los.wybierz(['obie', 'nawiasy']);
    const e = rownanie(los, poziom, rodzaj(), x);
    if (!e) return null;
    const zle = new Map();
    for (let i = 0; i < 60 && zle.size < 3; i++) {
      const f = rownanie(los, poziom, rodzaj(), x.dodaj(zeZnakiem(los, 1, 4)));
      if (f && !f.L(x).rowny(f.P(x))) zle.set(f.napis, f);
    }
    if (zle.size < 3) return null;
    return {
      klucz: id(`${x}:${e.napis}`),
      tresc: `Które równanie spełnia liczba ${zw(x)}?`,
      poprawna: e.napis,
      dystraktory: [...zle.keys()],
      omowienie: `Podstawiamy ${zw(x)} w miejsce x. W równaniu ${e.napis} obie strony mają wartość ${zw(e.L(x))}, a w pozostałych równaniach strony się różnią. Odpowiedź: ${e.napis}.`,
    };
  }
  const x = pierwiastek(los, poziom);
  const e = rownanie(los, poziom, typ === 'redukowalne' ? 'kwadraty' : typ, x);
  if (!e) return null;
  return {
    klucz: id(e.napis),
    tresc: `Rozwiąż równanie: ${e.napis}.`,
    poprawna: odpQ(x),
    dystraktory: trzyLiczby(los, x, [...e.bledy, x.przeciwny()].filter(Boolean), u(1, Number(x.mianownik))),
    omowienie: `${e.kroki}: x = ${zw(x)}. ${sprawdzenie(e, x)} Odpowiedź: ${zw(x)}.`,
  };
});

// --- Zadania tekstowe ---

const IMIONA = [['Ola', 'Bartek'], ['Zosia', 'Kuba'], ['Hania', 'Franek']];

function zadanie(los, klucz, tresc, w, jednostka, bledy, omowienie) {
  const format = (q) => (jednostka ? `${dz(q)} ${jednostka}` : dz(q));
  const dobra = odpQ(u(w), format);
  const krok = u(w > 20 ? 5 : 1);
  return {
    klucz,
    tresc,
    poprawna: dobra,
    dystraktory: trzyRozne(los, dobra, bledy.filter((b) => Number.isSafeInteger(b) && b > 0).map((b) => odpQ(u(b), format)),
      (i) => odpQ(u(w).dodaj(krok.pomnoz(i)), format)),
    omowienie: `${omowienie} Odpowiedź: ${format(u(w))}.`,
  };
}

const tekstowe = g('rownania-tekstowe', 'kl6.rownania', [['liczba', 'obwod', 'kolejne'], ['obwod', 'kolejne', 'monety', 'wiek'], ['monety', 'wiek', 'rabat', 'drozszy', 'skarbonki']], (los, poziom, typ) => {
  const id = (...d) => `kl7.rownania-tekstowe:${typ}:${d.join(':')}`;
  const max = [12, 25, 45][poziom - 1];
    // Zakres wieku dziecka jest dobrany tak, żeby rodzic miał realny wiek.
  const x = typ === 'wiek' ? los.calkowita(8, 16) : los.calkowita(3, max);
  if (typ === 'liczba') {
    const [a, c] = rozne(2, () => los.calkowita(2, 9)).sort((p, q) => q - p);
    const b = (a - c) * x;
    return zadanie(los, id(a, c, b), `Pomyślana liczba pomnożona przez ${a} jest o ${b} większa niż ta liczba pomnożona przez ${c}. Jaka to liczba?`, x, '',
      [Math.round(b / (a + c)), Math.round(b / a), b, x + a],
      `Równanie: ${a}x = ${c}x + ${b}. Stąd ${zapis([[a - c, 'x']])} = ${b}, więc x = ${x}.`);
  }
  if (typ === 'obwod') {
    const d = los.calkowita(2, 15);
    const obwod = 4 * x + 2 * d;
    return zadanie(los, id(d, obwod), `Jeden bok prostokąta jest o ${d} cm dłuższy od drugiego, a obwód wynosi ${obwod} cm. Jaką długość ma krótszy bok?`, x, 'cm',
      [x + d, (obwod - d) / 2, obwod / 4, (obwod - 2 * d) / 2],
      `Krótszy bok to x, dłuższy x + ${d}. Równanie: 2x + 2(x + ${d}) = ${obwod}, czyli 4x = ${obwod - 2 * d}, więc x = ${x}.`);
  }
  if (typ === 'kolejne') {
    const ktora = los.wybierz(['najmniejsza', 'największa']);
    const suma = 3 * x + 3;
    const w = ktora === 'najmniejsza' ? x : x + 2;
    return zadanie(los, id(ktora, suma), `Suma trzech kolejnych liczb naturalnych wynosi ${suma}. Jaka jest ${ktora} z nich?`, w, '',
      [x + 1, ktora === 'najmniejsza' ? x + 2 : x, suma / 3 - 3, suma - 3],
      `Liczby to x, x + 1 i x + 2. Równanie: 3x + 3 = ${suma}, więc x = ${x}. ${ktora === 'najmniejsza' ? 'Najmniejsza liczba to x' : `Największa liczba to x + 2 = ${x + 2}`}.`);
  }
  if (typ === 'monety') {
    const [male, duze] = los.wybierz([[2, 5], [1, 5], [1, 2], [10, 20]]);
    const y = los.calkowita(2, max);
    const n = x + y;
    const kwota = duze * x + male * y;
    return zadanie(los, id(male, duze, n, kwota), `W portfelu są tylko monety lub banknoty o nominałach ${male} zł i ${duze} zł, razem ${n} ${formy(n, 'sztuka', 'sztuki', 'sztuk')} o wartości ${kwota} zł. Ile jest sztuk o nominale ${duze} zł?`, x, '',
      [y, n - 1, Math.round(kwota / duze), Math.round(n / 2), x + 1],
      `Sztuk po ${duze} zł jest x, a po ${male} zł jest ${n} − x. Równanie: ${duze}x + ${male === 1 ? '' : male}(${n} − x) = ${kwota}, czyli ${duze - male === 1 ? '' : `${zapis([[duze - male, 'x']])} = ${kwota - male * n}, więc `}x = ${x}.`);
  }
  if (typ === 'wiek') {
    const k = los.calkowita(3, 4);
    const za = los.calkowita(2, 10);
    // Po "za" latach rodzic będzie m razy starszy od dziecka.
    const dziecko = x;
    if (k * dziecko < 28 || k * dziecko > 52) return null;
    // Na poziomie 3 suma dotyczy przeszłości.
    const dawniej = poziom === 3;
    if (dawniej && za >= dziecko) return null;
    const suma = dziecko * (k + 1) + (dawniej ? -2 : 2) * za;
    const [a] = los.wybierz(IMIONA);
    const znak = dawniej ? '−' : '+';
    const kiedy = dawniej ? `${za} ${formy(za, 'rok', 'lata', 'lat')} temu` : `Za ${za} ${formy(za, 'rok', 'lata', 'lat')}`;
    return zadanie(los, id(a, k, za, suma), `Mama jest teraz ${k} razy starsza niż ${a}. ${kiedy} ich wiek w sumie ${dawniej ? 'wynosił' : 'wyniesie'} ${suma} ${formy(suma, 'rok', 'lata', 'lat')}. Ile lat ma teraz ${a}?`, dziecko, '',
      [Math.round(suma / (k + 1)), Math.round((suma + (dawniej ? za : -za)) / (k + 1)), dawniej ? dziecko - za : dziecko + za, k * dziecko],
      `Teraz ${a} ma x lat, a mama ${k}x. ${kiedy}: x ${znak} ${za} + ${k}x ${znak} ${za} = ${suma}, czyli ${k + 1}x = ${(k + 1) * dziecko}, więc x = ${dziecko}.`);
  }
  if (typ === 'rabat') {
    const p = los.wybierz([10, 20, 30, 40, 60]);
    const wzrost = los.liczba() < 0.5;
    const n = 10 * los.calkowita(3, 60);
    const po = (n * (100 + (wzrost ? p : -p))) / 100;
    const [rzecz] = los.wybierz([['kurtki'], ['roweru'], ['aparatu'], ['biurka']]);
    return zadanie(los, id(rzecz, p, po, wzrost), `Po ${wzrost ? 'podwyżce' : 'obniżce'} o ${p}% cena ${rzecz} wynosi ${po} zł. Ile wynosiła przed zmianą?`, n, 'zł',
      [Math.round(po * (100 + (wzrost ? -p : p)) / 100), po + (wzrost ? -p : p), po, n + 10],
      `Dawna cena to x. Równanie: ${dz(u(100 + (wzrost ? p : -p), 100))}x = ${po}, więc x = ${po} : ${dz(u(100 + (wzrost ? p : -p), 100))} = ${n}.`);
  }
  if (typ === 'drozszy') {
    const p = los.wybierz([10, 20, 25, 30, 40, 50, 60]);
    const tanszy = 20 * los.calkowita(2, 8);
    const drozszy = (tanszy * (100 + p)) / 100;
    const razem = tanszy + drozszy;
    return zadanie(los, id(p, razem), `Piłka i plecak kosztują razem ${lb(razem)} zł. Plecak jest o ${p}% droższy od piłki. Ile kosztuje piłka?`, tanszy, 'zł',
      [drozszy, razem / 2, (razem - p) / 2, Math.round((razem * (100 - p)) / 200)],
      `Piłka kosztuje x, plecak ${dz(u(100 + p, 100))}x. Równanie: ${dz(u(200 + p, 100))}x = ${razem}, więc x = ${tanszy}.`);
  }
  const [a, b] = los.wybierz(IMIONA);
  const [odklada1, odklada2] = rozne(2, () => los.calkowita(2, 12)).sort((p, q) => p - q);
  const tydzien = los.calkowita(2, max);
  const start2 = 5 * los.calkowita(1, 10);
  const start1 = start2 + (odklada2 - odklada1) * tydzien;
  return zadanie(los, id(a, start1, odklada1, start2, odklada2), `${a} ma ${start1} zł i co tydzień odkłada ${odklada1} zł, a ${b} ma ${start2} zł i co tydzień odkłada ${odklada2} zł. Po ilu tygodniach będą mieć tyle samo?`, tydzien, '',
    [Math.round((start1 - start2) / (odklada1 + odklada2)), Math.round((start1 + start2) / (odklada2 - odklada1)), start1 - start2, tydzien + 1],
    `Po x tygodniach: ${start1} + ${odklada1}x = ${start2} + ${odklada2}x. Stąd ${zapis([[odklada2 - odklada1, 'x']])} = ${start1 - start2}, więc x = ${tydzien}.`);
});

// --- Przekształcanie wzorów ---

// [wzór, wyznaczana wielkość, poprawny wynik, trzy błędne wyniki, sposób,
// wielkość liczona, dane, trzy błędne sposoby]
const WZORY = [
  [
    ['P = a · b', 'a', 'P/b', ['P · b', 'P − b', 'b/P'], 'Obie strony dzielimy przez b', 'P', ['b'], ['Obie strony mnożymy przez b', 'Od obu stron odejmujemy b', 'Obie strony dzielimy przez a']],
    ['s = v · t', 't', 's/v', ['s · v', 'v/s', 's − v'], 'Obie strony dzielimy przez v', 's', ['v'], ['Obie strony mnożymy przez v', 'Od obu stron odejmujemy v', 'Obie strony dzielimy przez t']],
    ['L = 4 · a', 'a', 'L/4', ['4L', 'L − 4', '4/L'], 'Obie strony dzielimy przez 4', 'L', [], ['Obie strony mnożymy przez 4', 'Od obu stron odejmujemy 4', 'Obie strony dzielimy przez a']],
    ['m = d · V', 'V', 'm/d', ['m · d', 'd/m', 'm − d'], 'Obie strony dzielimy przez d', 'm', ['d'], ['Obie strony mnożymy przez d', 'Od obu stron odejmujemy d', 'Obie strony dzielimy przez V']],
    ['y = x + b', 'x', 'y − b', ['y + b', 'b − y', 'y/b'], 'Od obu stron odejmujemy b', 'y', ['b'], ['Do obu stron dodajemy b', 'Obie strony dzielimy przez b', 'Obie strony mnożymy przez b']],
    ['v = s/t', 's', 'v · t', ['v/t', 't/v', 'v + t'], 'Obie strony mnożymy przez t', 'v', ['t'], ['Obie strony dzielimy przez t', 'Od obu stron odejmujemy t', 'Do obu stron dodajemy t']],
  ],
  [
    ['L = 2a + 2b', 'a', '(L − 2b)/2', ['(L + 2b)/2', 'L − 2b', 'L/2 − 2b'], 'Odejmujemy 2b, a potem dzielimy przez 2', 'L', ['b'], ['Dodajemy 2b, a potem dzielimy przez 2', 'Odejmujemy 2b, a potem mnożymy przez 2', 'Odejmujemy 2, a potem dzielimy przez b']],
    ['P = a · h/2', 'h', '2P/a', ['P/(2a)', 'a/(2P)', '2a/P'], 'Mnożymy przez 2, a potem dzielimy przez a', 'P', ['a'], ['Dzielimy przez 2, a potem dzielimy przez a', 'Mnożymy przez 2, a potem mnożymy przez a', 'Mnożymy przez 2, a potem odejmujemy a']],
    ['v = s/t', 't', 's/v', ['v/s', 's · v', 's − v'], 'Mnożymy przez t, a potem dzielimy przez v', 'v', ['s'], ['Dzielimy przez t, a potem mnożymy przez v', 'Mnożymy przez t, a potem odejmujemy v', 'Dzielimy przez s, a potem odejmujemy v']],
    ['y = ax + b', 'x', '(y − b)/a', ['(y + b)/a', 'y/a − b', '(b − y)/a'], 'Odejmujemy b, a potem dzielimy przez a', 'y', ['a', 'b'], ['Dodajemy b, a potem dzielimy przez a', 'Odejmujemy b, a potem mnożymy przez a', 'Odejmujemy a, a potem dzielimy przez b']],
    ['L = 2a + b', 'a', '(L − b)/2', ['(L + b)/2', 'L/2 − b', 'L − b/2'], 'Odejmujemy b, a potem dzielimy przez 2', 'L', ['b'], ['Dodajemy b, a potem dzielimy przez 2', 'Odejmujemy b, a potem mnożymy przez 2', 'Odejmujemy 2, a potem dzielimy przez b']],
    ['V = a · b · c', 'c', 'V/(a · b)', ['V · a · b', '(a · b)/V', 'V − a · b'], 'Obie strony dzielimy przez a · b', 'V', ['a', 'b'], ['Obie strony mnożymy przez a · b', 'Od obu stron odejmujemy a · b', 'Obie strony dzielimy przez c']],
  ],
  [
    ['P = (a + b) · h/2', 'h', '2P/(a + b)', ['P/(2(a + b))', '(a + b)/(2P)', '2P − (a + b)'], 'Mnożymy przez 2, a potem dzielimy przez a + b', 'P', ['a', 'b'], ['Dzielimy przez 2, a potem dzielimy przez a + b', 'Mnożymy przez 2, a potem odejmujemy a + b', 'Mnożymy przez 2, a potem mnożymy przez a + b']],
    ['P = (a + b) · h/2', 'a', '2P/h − b', ['2P/h + b', '(2P − b)/h', 'P/(2h) − b'], 'Mnożymy przez 2, dzielimy przez h i odejmujemy b', 'P', ['b', 'h'], ['Mnożymy przez 2, odejmujemy b i dzielimy przez h', 'Dzielimy przez 2, dzielimy przez h i odejmujemy b', 'Mnożymy przez 2, dzielimy przez h i dodajemy b']],
    ['F = 9C/5 + 32', 'C', '5(F − 32)/9', ['9(F − 32)/5', '5F/9 − 32', '5(F + 32)/9'], 'Odejmujemy 32, mnożymy przez 5 i dzielimy przez 9', 'F', [], ['Dodajemy 32, mnożymy przez 5 i dzielimy przez 9', 'Odejmujemy 32, mnożymy przez 9 i dzielimy przez 5', 'Mnożymy przez 5, odejmujemy 32 i dzielimy przez 9']],
    ['K = s + c · n', 'n', '(K − s)/c', ['(K + s)/c', 'K/c − s', 'c/(K − s)'], 'Odejmujemy s, a potem dzielimy przez c', 'K', ['s', 'c'], ['Dodajemy s, a potem dzielimy przez c', 'Odejmujemy s, a potem mnożymy przez c', 'Odejmujemy c, a potem dzielimy przez s']],
    ['P = 2(ab + bc + ac)', 'c', '(P − 2ab)/(2a + 2b)', ['(P + 2ab)/(2a + 2b)', 'P/(2a + 2b)', '(P − 2ab)/2'], 'Grupujemy wyrazy z c, odejmujemy 2ab i dzielimy przez 2a + 2b', 'P', ['a', 'b'], ['Odejmujemy 2ab i dzielimy przez 2c', 'Dodajemy 2ab i dzielimy przez 2a + 2b', 'Dzielimy przez 2 i odejmujemy a + b']],
    ['S = (a + b + c)/3', 'c', '3S − a − b', ['S/3 − a − b', '3S + a + b', '3(S − a − b)'], 'Mnożymy przez 3, a potem odejmujemy a i b', 'S', ['a', 'b'], ['Dzielimy przez 3, a potem odejmujemy a i b', 'Mnożymy przez 3, a potem dodajemy a i b', 'Odejmujemy a i b, a potem mnożymy przez 3']],
  ],
];
const NAZWY = { 'F = 9C/5 + 32': 'F = 9C/5 + 32 (skale temperatury)' };

// Wstawienie danych do przekształconego wzoru: "2P/a" → "2 · 24 : 4".
const podstaw = (wyrazenie, dane) => wyrazenie
  .replace(/(\d|[a-zA-Z]|\))(?=[a-zA-Z(])/g, '$1 · ')
  .replace(/[a-zA-Z]/g, (z) => dane[z])
  .replace(/\//g, ' : ');

// Wartości liczbowe dobrane tak, by wynik był liczbą naturalną.
function przyklad(los, [wzor, co, , , , lewa, dane]) {
  const v = Object.fromEntries(dane.map((n) => [n, los.calkowita(2, 9)]));
  const x = co === 'C' ? 5 * los.calkowita(1, 20) : los.calkowita(2, 30) * 2;
  const prawa = {
    'P = a · b': () => x * v.b, 's = v · t': () => v.v * x, 'L = 4 · a': () => 4 * x, 'm = d · V': () => v.d * x,
    'y = x + b': () => x + v.b, 'v = s/t': () => (co === 's' ? x / v.t : v.s / x),
    'L = 2a + 2b': () => 2 * x + 2 * v.b, 'P = a · h/2': () => (v.a * x) / 2, 'y = ax + b': () => v.a * x + v.b,
    'L = 2a + b': () => 2 * x + v.b, 'V = a · b · c': () => v.a * v.b * x,
    'P = (a + b) · h/2': () => (co === 'h' ? ((v.a + v.b) * x) / 2 : ((x + v.b) * v.h) / 2),
    'F = 9C/5 + 32': () => (9 * x) / 5 + 32, 'K = s + c · n': () => v.s + v.c * x,
    'P = 2(ab + bc + ac)': () => 2 * (v.a * v.b + v.b * x + v.a * x), 'S = (a + b + c)/3': () => (v.a + v.b + x) / 3,
  }[wzor];
  // W v = s/t dane jest v, a liczone s (albo odwrotnie).
  if (wzor === 'v = s/t') {
    const [t, predkosc] = [los.calkowita(2, 9), los.calkowita(3, 30)];
    return co === 's' ? { x: predkosc * t, dane: { v: predkosc, t } } : { x: t, dane: { v: predkosc, s: predkosc * t } };
  }
  const wynik = prawa();
  return Number.isSafeInteger(wynik) ? { x, dane: { [lewa]: wynik, ...v } } : null;
}

const wzory = g('przeksztalcanie-wzorow', 'kl7.przeksztalcanie-wzorow', [['wyznacz', 'oblicz', 'krok'], ['wyznacz', 'oblicz', 'krok'], ['wyznacz', 'oblicz', 'krok']], (los, poziom, typ) => {
  const w = los.wybierz(WZORY[poziom - 1]);
  const [wzor, co, dobra, zle, sposob, , , zleSposoby] = w;
  const id = (...d) => `kl7.przeksztalcanie-wzorow:${typ}:${wzor}:${co}:${d.join(':')}`;
  if (typ === 'wyznacz') {
    return {
      klucz: id(),
      tresc: `Ze wzoru ${NAZWY[wzor] ?? wzor} wyznacz ${co}. Który zapis jest poprawny?`,
      poprawna: `${co} = ${dobra}`,
      dystraktory: zle.map((z) => `${co} = ${z}`),
      omowienie: `${sposob}. Otrzymujemy ${co} = ${dobra}.`,
    };
  }
  if (typ === 'krok') {
    return {
      klucz: id(),
      tresc: `Jak przekształcić obie strony wzoru ${wzor}, aby wyznaczyć ${co}?`,
      poprawna: sposob,
      dystraktory: zleSposoby,
      omowienie: `Cofamy działania wykonane na ${co}, robiąc to samo po obu stronach. ${sposob}, co daje ${co} = ${dobra}.`,
    };
  }
  const p = przyklad(los, w);
  if (!p) return null;
  const napisDanych = Object.entries(p.dane).map(([n, v]) => `${n} = ${v}`);
  const x = u(p.x);
  return {
    klucz: id(...napisDanych),
    tresc: `Dany jest wzór ${wzor}. Oblicz ${co}, gdy ${napisDanych.join(', ')}.`,
    poprawna: odpQ(x),
    dystraktory: trzyLiczby(los, x, [u(p.x + 2), u(p.x * 2), u(p.x - 1), u(Object.values(p.dane)[0])], u(1)),
    omowienie: `${sposob}, więc ${co} = ${dobra}. Wstawiamy dane: ${co} = ${podstaw(dobra, p.dane)} = ${p.x}. Odpowiedź: ${p.x}.`,
  };
});

export default [liniowe, tekstowe, wzory];
