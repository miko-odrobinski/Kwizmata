// Klasa V – liczby całkowite (pp2017 III.1–III.5 i XII.5).
//
// Liczby ujemne zapisujemy ze znakiem "−" (U+2212), a w działaniach w nawiasie.

import { zTalii } from './talia5.js';
import { generator, lb, dz, formy, naCzesci, trzy, rozne, rosnaco } from './pomoc.js';

const g = (nazwa, generuj) => generator(`kl5.calkowite.${nazwa}`, 'calkowite', `kl5.${nazwa}`, generuj);
const naw = (n) => (n < 0 ? `(${dz(n)})` : dz(n));
const stopnie = (n) => ({ tekst: `${dz(n)} °C`, wartosc: n });
const metry = (n) => ({ tekst: `${dz(n)} m`, wartosc: n });
const zlote = (n) => ({ tekst: `${dz(n)} zł`, wartosc: n });
const calkowite = (los, poprawna, bledy, format = dz) => trzy(los, poprawna, bledy, format, { min: -Number.MAX_SAFE_INTEGER });
const nieujemne = (los, poprawna, bledy, format = lb) => trzy(los, poprawna, bledy, format, { min: 0 });
const jednostek = (n) => `${n} ${formy(n, 'jednostkę', 'jednostki', 'jednostek')}`;
const stopni = (n) => `${n} ${formy(n, 'stopień', 'stopnie', 'stopni')}`;

// --- Liczby ujemne w sytuacjach praktycznych ---

const SYTUACJE = [
  { id: 'mroz', opis: (n) => `Temperatura to ${stopni(n)} poniżej zera. Jak ją zapiszemy?`, znak: -1, format: stopnie },
  { id: 'cieplo', opis: (n) => `Temperatura to ${stopni(n)} powyżej zera. Jak ją zapiszemy?`, znak: 1, format: stopnie },
  { id: 'nurek', opis: (n) => `Nurek jest ${n} m poniżej poziomu morza. Którą liczbą zapiszemy jego położenie względem poziomu morza?`, znak: -1, format: metry },
  { id: 'szczyt', opis: (n) => `Punkt widokowy leży ${n} m nad poziomem morza. Którą liczbą zapiszemy jego położenie względem poziomu morza?`, znak: 1, format: metry },
  { id: 'dlug', opis: (n) => `Na koncie jest dług ${n} zł. Którą liczbą zapiszemy stan konta?`, znak: -1, format: zlote },
];

const ujemne = g('liczby-ujemne', zTalii([['zapis', 'zmiana'], ['zapis-zmiany', 'zmiana', 'roznica'], ['poczatkowa', 'dwie-zmiany', 'roznica', 'saldo']], (los, poziom, typ) => {

  if (typ === 'zapis') {
    const s = los.wybierz(SYTUACJE);
    const n = los.calkowita(2, 40);
    const w = s.znak * n;
    return {
      klucz: `kl5.liczby-ujemne:zapis:${s.id}:${n}`,
      tresc: s.opis(n),
      poprawna: s.format(w),
      // Błędy: zły znak, pomyłka o jeden.
      dystraktory: calkowite(los, w, [-w, w + 1, w - 1, -w - 1], s.format),
      omowienie: `Zero to poziom odniesienia. Wartości ${s.znak < 0 ? 'poniżej zera zapisujemy ze znakiem minus' : 'powyżej zera są dodatnie'}. Odpowiedź: ${s.format(w).tekst}.`,
    };
  }

  if (typ === 'zapis-zmiany') {
    const start = los.calkowita(1, 12);
    const d = los.calkowita(start + 1, start + 14);
    const winda = los.wybierz([true, false]);
    const w = start - d;
    const format = winda ? dz : stopnie;
    return {
      klucz: `kl5.liczby-ujemne:zapis-zmiany:${winda ? 'winda' : 'temp'}:${start}:${d}`,
      tresc: winda
        ? `Winda stoi na piętrze ${start} i zjeżdża o ${d} ${formy(d, 'piętro', 'piętra', 'pięter')} w dół. Parter to 0, a piętra podziemne mają numery ujemne. Na którym piętrze się zatrzyma?`
        : `W południe termometr pokazywał ${dz(start)} °C. Do nocy ochłodziło się o ${stopni(d)}. Jaka temperatura była w nocy?`,
      poprawna: format(w),
      dystraktory: calkowite(los, w, [d - start, start + d, -(start + d), w - 1, w + 1], format),
      omowienie: `Ruch w dół to odejmowanie: ${start} − ${d} = ${dz(w)}. Wynik jest poniżej zera. Odpowiedź: ${winda ? dz(w) : stopnie(w).tekst}.`,
    };
  }

  if (typ === 'zmiana') {
    let t;
    let d;
    let znak;
    do {
      t = poziom === 1 ? los.calkowita(-8, 8) : los.calkowita(-20, 15);
      d = los.calkowita(2, poziom === 1 ? 9 : 25);
      znak = los.wybierz([1, -1]);
    } while (t >= 0 && t + znak * d >= 0);
    const w = t + znak * d;
    return {
      klucz: `kl5.liczby-ujemne:zmiana:${t}:${znak * d}`,
      tresc: `Rano termometr pokazywał ${dz(t)} °C. Potem temperatura ${znak > 0 ? 'wzrosła' : 'spadła'} o ${stopni(d)}. Ile pokazuje teraz?`,
      poprawna: stopnie(w),
      // Błędy: zmiana w przeciwną stronę, zgubiony znak.
      dystraktory: calkowite(los, w, [t - znak * d, -w, Math.abs(t) + d, w + 1, w - 1], stopnie),
      omowienie: `${znak > 0 ? 'Wzrost to dodawanie' : 'Spadek to odejmowanie'}: ${naw(t)} ${znak > 0 ? '+' : '−'} ${d} = ${dz(w)}. Odpowiedź: ${dz(w)} °C.`,
    };
  }

  if (typ === 'roznica') {
    const morze = poziom === 3;
    const nisko = -los.calkowita(2, morze ? 60 : 15);
    const wysoko = los.calkowita(2, morze ? 90 : 20);
    const w = wysoko - nisko;
    // Różnica temperatur to liczba stopni, nie temperatura.
    const format = morze ? metry : (v) => ({ tekst: stopni(v), wartosc: v });
    return {
      klucz: `kl5.liczby-ujemne:roznica:${morze ? 'm' : 'temp'}:${nisko}:${wysoko}`,
      tresc: morze
        ? `Nurek jest na wysokości ${dz(nisko)} m względem poziomu morza, a mewa na wysokości ${dz(wysoko)} m. Ile metrów wyżej jest mewa?`
        : `W nocy było ${dz(nisko)} °C, a w dzień ${dz(wysoko)} °C. O ile stopni cieplej było w dzień?`,
      poprawna: format(w),
      // Błąd: odjęcie samych wartości bez uwzględnienia zera.
      dystraktory: calkowite(los, w, [wysoko + nisko, wysoko, -nisko, w + 1, w - 1].map(Math.abs), format),
      omowienie: `Od ${dz(nisko)} do 0 jest ${-nisko}, a od 0 do ${wysoko} jest ${wysoko}. Razem: ${-nisko} + ${wysoko} = ${w}. Odpowiedź: ${format(w).tekst}.`,
    };
  }

  if (typ === 'poczatkowa') {
    const koniec = los.calkowita(-18, 6);
    const d = los.calkowita(4, 20);
    const znak = los.wybierz([1, -1]);
    const w = koniec - znak * d;
    return {
      klucz: `kl5.liczby-ujemne:poczatkowa:${koniec}:${znak * d}`,
      tresc: `Po ${znak > 0 ? 'wzroście' : 'spadku'} o ${stopni(d)} termometr pokazuje ${dz(koniec)} °C. Jaka temperatura była przed zmianą?`,
      poprawna: stopnie(w),
      // Błąd: powtórzenie zmiany zamiast jej cofnięcia.
      dystraktory: calkowite(los, w, [koniec + znak * d, -w, w + 1, w - 1], stopnie),
      omowienie: `Cofamy zmianę, czyli ${znak > 0 ? 'odejmujemy' : 'dodajemy'}: ${naw(koniec)} ${znak > 0 ? '−' : '+'} ${d} = ${dz(w)}. Odpowiedź: ${dz(w)} °C.`,
    };
  }

  if (typ === 'dwie-zmiany') {
    const t = los.calkowita(-12, 8);
    const a = los.calkowita(t < 0 ? 3 : t + 1, 15);
    const b = los.calkowita(3, 15);
    const w = t - a + b;
    return {
      klucz: `kl5.liczby-ujemne:dwie-zmiany:${t}:${a}:${b}`,
      tresc: `O północy było ${dz(t)} °C. Do rana temperatura spadła o ${stopni(a)}, a potem do południa wzrosła o ${stopni(b)}. Jaka była temperatura w południe?`,
      poprawna: stopnie(w),
      dystraktory: calkowite(los, w, [t + a - b, t - a - b, t + a + b, -w, t - a], stopnie),
      omowienie: `Rano: ${naw(t)} − ${a} = ${dz(t - a)}. W południe: ${naw(t - a)} + ${b} = ${dz(w)}. Odpowiedź: ${dz(w)} °C.`,
    };
  }

  const dlug = los.calkowita(4, 40) * 5;
  const wplata = los.calkowita(2, 50) * 5;
  const wydatek = los.calkowita(1, 20) * 5;
  const w = -dlug + wplata - wydatek;
  return {
    klucz: `kl5.liczby-ujemne:saldo:${dlug}:${wplata}:${wydatek}`,
    tresc: `Stan konta wynosi ${dz(-dlug)} zł. Wpłacono ${wplata} zł, a potem zapłacono z konta ${wydatek} zł. Jaki jest teraz stan konta?`,
    poprawna: zlote(w),
    dystraktory: calkowite(los, w, [dlug + wplata - wydatek, -w, w + 2 * wydatek, wplata - wydatek, wplata - dlug], zlote),
    omowienie: `Po wpłacie: ${naw(-dlug)} + ${wplata} = ${dz(wplata - dlug)}. Po zapłacie: ${naw(wplata - dlug)} − ${wydatek} = ${dz(w)}. Odpowiedź: ${dz(w)} zł.`,
  };
}));

// --- Oś liczbowa, porównywanie i porządkowanie ---

// Zapisy wypisane w treści: działanie nie łamie się w środku.
const wypisz = (t) => t.map((x) => x.replaceAll(' ', '\u00a0')).join('; ');
const ciag = (t, znak) => t.map(dz).join(` ${znak} `);

// Różne liczby: co najmniej dwie ujemne i jedna dodatnia; opcjonalnie para przeciwnych.
function zbiorLiczb(los, ile, max, przeciwne) {
  for (;;) {
    const t = rozne(ile, () => los.calkowita(-max, max));
    if (przeciwne) {
      const i = t.findIndex((v) => v < 0);
      if (i < 0) continue;
      t[(i + 1) % ile] = -t[i];
    }
    if (new Set(t).size === ile && t.filter((v) => v < 0).length >= 2 && t.some((v) => v > 0)) return los.tasuj(t);
  }
}

const osCalkowite = g('os-calkowite', zTalii([['punkt', 'skrajna'], ['kolejnosc', 'miedzy', 'skala'], ['kolejnosc', 'skala', 'srodek', 'porownanie']], (los, poziom, typ) => {

  if (typ === 'punkt') {
    const a = los.calkowita(-9, 9);
    const d = los.calkowita(2, 9);
    const kier = los.wybierz([1, -1]);
    const w = a + kier * d;
    return {
      klucz: `kl5.os-calkowite:punkt:${a}:${kier * d}`,
      tresc: `Na poziomej osi liczbowej liczby rosną w prawo. Jaka liczba leży o ${jednostek(d)} na ${kier > 0 ? 'prawo' : 'lewo'} od liczby ${dz(a)}?`,
      poprawna: dz(w),
      dystraktory: calkowite(los, w, [a - kier * d, -w, w + 1, w - 1]),
      omowienie: `W ${kier > 0 ? 'prawo liczby rosną, więc dodajemy' : 'lewo liczby maleją, więc odejmujemy'}: ${naw(a)} ${kier > 0 ? '+' : '−'} ${d} = ${dz(w)}. Odpowiedź: ${dz(w)}.`,
    };
  }

  if (typ === 'skrajna') {
    const t = zbiorLiczb(los, 4, 20, false);
    const rodzaj = los.wybierz(['najmniejsza', 'największa']);
    const w = rodzaj === 'najmniejsza' ? Math.min(...t) : Math.max(...t);
    return {
      klucz: `kl5.os-calkowite:skrajna:${rodzaj}:${rosnaco(t)}`,
      tresc: `Która liczba jest ${rodzaj}: ${t.map(dz).join('; ')}?`,
      poprawna: dz(w),
      dystraktory: t.filter((x) => x !== w).map(dz),
      omowienie: `Na osi od lewej stoją kolejno: ${ciag(rosnaco(t), '<')}. ${rodzaj === 'najmniejsza' ? 'Najmniejsza leży najbardziej na lewo' : 'Największa leży najbardziej na prawo'}. Odpowiedź: ${dz(w)}.`,
    };
  }

  if (typ === 'kolejnosc') {
    const t = zbiorLiczb(los, poziom === 2 ? 4 : 5, poziom === 2 ? 20 : 60, true);
    const malejaco = los.wybierz([true, false]);
    const znak = malejaco ? '>' : '<';
    const porzadek = (lista) => (malejaco ? rosnaco(lista).reverse() : rosnaco(lista));
    const s = porzadek(t);
    const dobra = ciag(s, znak);
    // Błędy: porządek według wartości bez znaku, ujemne w odwrotnej kolejności, zamiana sąsiadów.
    const bezZnaku = porzadek(t.map(Math.abs)).map((m, i, a) => {
      const pasujace = t.filter((v) => Math.abs(v) === m);
      return pasujace[a.slice(0, i).filter((x) => x === m).length];
    });
    const ujemneS = s.filter((v) => v < 0).reverse();
    let k = 0;
    const ujemneOdwrotnie = s.map((v) => (v < 0 ? ujemneS[k++] : v));
    const zamiany = s.slice(1).map((_, i) => s.map((v, j) => (j === i ? s[i + 1] : j === i + 1 ? s[i] : v)));
    const zle = [...new Set([bezZnaku, ujemneOdwrotnie, ...los.tasuj(zamiany)].map((x) => ciag(x, znak)))]
      .filter((x) => x !== dobra).slice(0, 3);
    return {
      klucz: `kl5.os-calkowite:kolejnosc:${znak}:${rosnaco(t)}`,
      tresc: `Który zapis porządkuje liczby ${t.map(dz).join('; ')} od ${malejaco ? 'największej do najmniejszej' : 'najmniejszej do największej'}?`,
      poprawna: dobra,
      dystraktory: zle,
      omowienie: `Liczby ujemne są mniejsze od zera i od liczb dodatnich. Z dwóch ujemnych mniejsza jest ta, która leży dalej od zera. Odpowiedź: ${dobra}.`,
    };
  }

  if (typ === 'miedzy') {
    const a = -los.calkowita(2, 12);
    const b = los.calkowita(2, 12);
    const w = b - a - 1;
    return {
      klucz: `kl5.os-calkowite:miedzy:${a}:${b}`,
      tresc: `Ile liczb całkowitych leży na osi liczbowej między ${dz(a)} a ${dz(b)} (bez tych dwóch liczb)?`,
      poprawna: w,
      dystraktory: trzy(los, w, [b - a, w + 2, Math.abs(a + b), w - 1]),
      omowienie: `Ujemnych liczb między ${dz(a)} a 0 jest ${-a - 1}, dodatnich między 0 a ${b} jest ${b - 1}, i jeszcze samo zero. Razem: ${-a - 1} + 1 + ${b - 1} = ${w}. Odpowiedź: ${w}.`,
    };
  }

  if (typ === 'skala') {
    const n = los.calkowita(...(poziom === 2 ? [3, 5] : [5, 8]));
    const krok = los.wybierz(poziom === 2 ? [2, 3, 4, 5] : [4, 6, 10, 15, 25]);
    const a = -krok * los.calkowita(2, n - 1);
    const b = a + n * krok;
    const k = los.calkowita(1, n - 1);
    const w = a + k * krok;
    return {
      klucz: `kl5.os-calkowite:skala:${a}:${b}:${n}:${k}`,
      tresc: `Odcinek osi liczbowej od ${dz(a)} do ${dz(b)} podzielono na ${naCzesci(n)}. Jaką liczbę oznacza punkt, który leży ${k} ${formy(k, 'część', 'części', 'części')} na prawo od ${dz(a)}?`,
      poprawna: dz(w),
      dystraktory: calkowite(los, w, [-w, k * krok, a - k * krok, w - krok, w + krok, a + k]),
      omowienie: `Długość odcinka to ${b} − ${naw(a)} = ${b - a}, a jedna część to ${b - a} : ${n} = ${krok}. Liczymy: ${naw(a)} + ${k} · ${krok} = ${dz(w)}. Odpowiedź: ${dz(w)}.`,
    };
  }

  if (typ === 'srodek') {
    const polowa = los.calkowita(3, 20);
    const m = los.calkowita(-15, polowa - 1);
    const [a, b] = [m - polowa, m + polowa];
    return {
      klucz: `kl5.os-calkowite:srodek:${a}:${b}`,
      tresc: `Jaka liczba leży na osi liczbowej dokładnie w połowie między ${dz(a)} a ${dz(b)}?`,
      poprawna: dz(m),
      dystraktory: calkowite(los, m, [-m, polowa, m + 1, m - 1, a + b]),
      omowienie: `Odległość to ${naw(b)} − ${naw(a)} = ${2 * polowa}, a jej połowa to ${polowa}. Od ${dz(a)} idziemy w prawo: ${naw(a)} + ${polowa} = ${dz(m)}. Odpowiedź: ${dz(m)}.`,
    };
  }

  // Jedno zdanie prawdziwe wśród czterech porównań.
  const pary = [];
  const widziane = new Set();
  let powod = '';
  while (pary.length < 4) {
    const [x, y] = rosnaco(rozne(2, () => los.calkowita(-40, 5)));
    if (x >= 0 || widziane.has(`${x},${y}`)) continue;
    widziane.add(`${x},${y}`);
    const [lewa, prawa] = los.wybierz([true, false]) ? [y, x] : [x, y];
    const znak = (lewa < prawa) === (pary.length === 0) ? '<' : '>';
    pary.push(`${dz(lewa)} ${znak} ${dz(prawa)}`);
    if (pary.length === 1) powod = `Liczba ${dz(x)} leży na lewo od liczby ${dz(y)}.`;
  }
  return {
    klucz: `kl5.os-calkowite:porownanie:${[...pary].sort().join('|')}`,
    tresc: `Które porównanie jest prawdziwe: ${wypisz(los.tasuj(pary))}?`,
    poprawna: pary[0],
    dystraktory: pary.slice(1),
    omowienie: `Na osi liczbowej mniejsza liczba leży na lewo od większej. ${powod} Pozostałe porównania mają odwrócony znak. Odpowiedź: ${pary[0]}.`,
  };
}));

// --- Wartość bezwzględna ---

const WB = 'Wartość bezwzględna to odległość liczby od zera na osi, więc nie jest ujemna.';
const abs = (n) => `|${dz(n)}|`;
const zeZnakiem = (los, a, b) => los.calkowita(a, b) * los.wybierz([1, -1]);

const bezwzgledna = g('wartosc-bezwzgledna', zTalii([['oblicz', 'odleglosc', 'ujemna'], ['suma', 'para', 'skrajna'], ['wyrazenie', 'ile', 'skrajna']], (los, poziom, typ) => {

  if (typ === 'oblicz' || typ === 'odleglosc') {
    const n = typ === 'oblicz' ? zeZnakiem(los, 1, 30) : -los.calkowita(2, 99);
    const w = Math.abs(n);
    return {
      klucz: `kl5.wartosc-bezwzgledna:${typ}:${n}`,
      tresc: typ === 'oblicz' ? `Ile wynosi ${abs(n)}?` : `Jaka jest odległość liczby ${dz(n)} od zera na osi liczbowej?`,
      poprawna: lb(w),
      dystraktory: calkowite(los, w, [-w, w + 1, w - 1, 0]),
      omowienie: `${WB} Liczba ${dz(n)} leży w odległości ${w} od zera. Odpowiedź: ${w}.`,
    };
  }

  if (typ === 'ujemna') {
    const n = los.calkowita(2, 50);
    return {
      klucz: `kl5.wartosc-bezwzgledna:ujemna:${n}`,
      tresc: `Która liczba ujemna ma wartość bezwzględną równą ${n}?`,
      poprawna: dz(-n),
      dystraktory: calkowite(los, -n, [n, -n - 1, -n + 1, 0]),
      omowienie: `${WB} W odległości ${n} od zera leżą liczby ${dz(-n)} i ${n}; ujemna jest tylko jedna. Odpowiedź: ${dz(-n)}.`,
    };
  }

  if (typ === 'suma') {
    const a = -los.calkowita(5, 25);
    const b = zeZnakiem(los, 1, -a - 1);
    const znak = los.wybierz(['+', '−']);
    const w = znak === '+' ? -a + Math.abs(b) : -a - Math.abs(b);
    const zeZnakami = znak === '+' ? a + b : a - b;
    return {
      klucz: `kl5.wartosc-bezwzgledna:suma:${znak}:${znak === '+' ? rosnaco([a, b]) : [a, b]}`,
      tresc: `Oblicz: ${abs(a)} ${znak} ${abs(b)}.`,
      poprawna: lb(w),
      // Błąd: działanie na liczbach ze znakami zamiast na wartościach bezwzględnych.
      dystraktory: calkowite(los, w, [zeZnakami, Math.abs(zeZnakami), -w, w + 1, w - 1]),
      omowienie: `Najpierw wartości bezwzględne: ${abs(a)} = ${-a} oraz ${abs(b)} = ${Math.abs(b)}. Potem działanie: ${-a} ${znak} ${Math.abs(b)} = ${w}. Odpowiedź: ${w}.`,
    };
  }

  if (typ === 'para') {
    const n = los.calkowita(2, 60);
    const para = (x, y) => `${dz(x)} i ${dz(y)}`;
    return {
      klucz: `kl5.wartosc-bezwzgledna:para:${n}`,
      tresc: `Które dwie różne liczby mają wartość bezwzględną równą ${n}?`,
      poprawna: para(-n, n),
      dystraktory: los.tasuj([para(0, n), para(-n, 0), para(n, 2 * n), para(-2 * n, -n), para(1 - n, n - 1)]).slice(0, 3),
      omowienie: `${WB} W odległości ${n} od zera leżą dwie liczby: po lewej i po prawej stronie. Odpowiedź: ${para(-n, n)}.`,
    };
  }

  if (typ === 'skrajna') {
    let t;
    do t = rozne(4, () => los.calkowita(...(poziom === 2 ? [-20, 12] : [-90, 60])));
    while (new Set(t.map(Math.abs)).size < 4 || t.filter((x) => x < 0).length < 2);
    const rodzaj = los.wybierz(['największą', 'najmniejszą']);
    const w = [...t].sort((a, b) => Math.abs(a) - Math.abs(b)).at(rodzaj === 'największą' ? -1 : 0);
    return {
      klucz: `kl5.wartosc-bezwzgledna:skrajna:${rodzaj}:${rosnaco(t)}`,
      tresc: `Która z liczb ma ${rodzaj} wartość bezwzględną: ${t.map(dz).join('; ')}?`,
      poprawna: dz(w),
      dystraktory: t.filter((x) => x !== w).map(dz),
      omowienie: `Porównujemy odległości od zera: ${t.map((x) => `${abs(x)} = ${Math.abs(x)}`).join(', ')}. Odpowiedź: ${dz(w)}.`,
    };
  }

  if (typ === 'ile') {
    const n = los.calkowita(3, 30);
    const domknieta = los.wybierz([true, false]);
    const max = domknieta ? n : n - 1;
    const w = 2 * max + 1;
    return {
      klucz: `kl5.wartosc-bezwzgledna:ile:${max}`,
      tresc: `Ile liczb całkowitych ma wartość bezwzględną ${domknieta ? 'nie większą niż' : 'mniejszą niż'} ${n}?`,
      poprawna: w,
      // Błędy: tylko liczby nieujemne, pominięte zero, złe krańce.
      dystraktory: trzy(los, w, [max + 1, 2 * max, w + 2, w - 2]),
      omowienie: `Pasują liczby od ${dz(-max)} do ${max}: ujemnych jest ${max}, dodatnich ${max} i jeszcze zero. Razem: ${max} + ${max} + 1 = ${w}. Odpowiedź: ${w}.`,
    };
  }

  const a = -los.calkowita(2, 9);
  const b = zeZnakiem(los, 2, 9);
  const iloczyn = Math.abs(a * b);
  const c = -los.calkowita(1, iloczyn - 1);
  const w = iloczyn + c;
  return {
    klucz: `kl5.wartosc-bezwzgledna:wyrazenie:${rosnaco([a, b])}:${c}`,
    tresc: `Oblicz: ${abs(a)} · ${abs(b)} − ${abs(c)}.`,
    poprawna: lb(w),
    dystraktory: nieujemne(los, w, [iloczyn - c, -a + Math.abs(b) + c, iloczyn, w + 1, w - 1]),
    omowienie: `Najpierw wartości bezwzględne, potem mnożenie, na końcu odejmowanie: ${-a} · ${Math.abs(b)} − ${-c} = ${w}. Odpowiedź: ${w}.`,
  };
}));

// --- Proste działania na liczbach całkowitych ---

// Para niezerowych, różnych i nieprzeciwnych liczb, co najmniej jedna ujemna.
function paraZUjemna(los, max) {
  for (;;) {
    const a = los.calkowita(-max, max);
    const b = los.calkowita(-max, max);
    if (a !== 0 && b !== 0 && (a < 0 || b < 0) && a + b !== 0 && a !== b) return [a, b];
  }
}

const dzialania = g('dzialania-calkowite', zTalii([['dodawanie', 'odejmowanie'], ['odejmowanie', 'mnozenie', 'dzielenie', 'brakujaca'], ['kolejnosc', 'brakujaca', 'znak', 'trzy']], (los, poziom, typ) => {
  const oblicz = (klucz, tresc, w, bledy, opis) => ({
    klucz: `kl5.dzialania-calkowite:${klucz}`,
    tresc,
    poprawna: dz(w),
    dystraktory: calkowite(los, w, bledy),
    omowienie: `${opis} Odpowiedź: ${dz(w)}.`,
  });

  if (typ === 'dodawanie' || typ === 'odejmowanie') {
    const [a, b] = paraZUjemna(los, poziom === 1 ? 12 : 60);
    const plus = typ === 'dodawanie';
    const w = plus ? a + b : a - b;
    let opis = `Odejmowanie zamieniamy na dodawanie liczby przeciwnej: ${naw(a)} − ${naw(b)} = ${naw(a)} + ${naw(-b)} = ${dz(w)}.`;
    if (plus) {
      opis = (a < 0) === (b < 0)
        ? `Obie liczby są ujemne: dodajemy ich wartości bezwzględne i zachowujemy minus. ${naw(a)} + ${naw(b)} = ${dz(w)}.`
        : `Liczby mają różne znaki: od większej wartości bezwzględnej odejmujemy mniejszą i bierzemy znak liczby dalszej od zera. ${naw(a)} + ${naw(b)} = ${dz(w)}.`;
    }
    return oblicz(`${typ}:${plus ? rosnaco([a, b]) : [a, b]}`, `Oblicz: ${naw(a)} ${plus ? '+' : '−'} ${naw(b)}.`, w,
      [plus ? a - b : a + b, -w, Math.abs(a) + Math.abs(b), w + 1, w - 1], opis);
  }

  if (typ === 'mnozenie' || typ === 'dzielenie') {
    const [x, y] = paraZUjemna(los, 12);
    const mnoz = typ === 'mnozenie';
    const [a, b, w] = mnoz ? [x, y, x * y] : [x * y, y, x];
    const zgodne = (a < 0) === (b < 0);
    const zapis = `${naw(a)} ${mnoz ? '·' : ':'} ${naw(b)}`;
    return oblicz(`${typ}:${mnoz ? rosnaco([a, b]) : [a, b]}`, `Oblicz: ${zapis}.`, w,
      // Błąd: zły znak wyniku.
      [-w, mnoz ? a + b : a - b, w + Math.abs(y), w - Math.abs(y)],
      `Znaki są ${zgodne ? 'jednakowe, więc wynik jest dodatni' : 'różne, więc wynik jest ujemny'}: ${zapis} = ${dz(w)}.`);
  }

  if (typ === 'brakujaca') {
    const [a, x] = paraZUjemna(los, poziom === 2 ? 20 : 60);
    const plus = poziom === 2 || los.wybierz([true, false]);
    // plus: a + □ = s;  minus: □ − a = s
    const s = plus ? a + x : x - a;
    return oblicz(`brakujaca:${plus ? '+' : '−'}:${a}:${s}`,
      `Jaką liczbę trzeba wstawić w miejsce □: ${plus ? `${naw(a)} + □` : `□ − ${naw(a)}`} = ${naw(s)}?`,
      x, [plus ? s + a : s - a, -x, x + 1, x - 1],
      plus
        ? `Od sumy odejmujemy znany składnik: ${naw(s)} − ${naw(a)} = ${dz(x)}.`
        : `Do różnicy dodajemy odjemnik: ${naw(s)} + ${naw(a)} = ${dz(x)}.`);
  }

  if (typ === 'kolejnosc') {
    const a = los.calkowita(-30, 30);
    const [b, c] = paraZUjemna(los, 9);
    const znak = los.wybierz(['+', '−']);
    const w = znak === '+' ? a + b * c : a - b * c;
    const [p, q] = rosnaco([b, c]);
    return oblicz(`kolejnosc:${a}:${znak}:${p}:${q}`, `Oblicz: ${naw(a)} ${znak} ${naw(b)} · ${naw(c)}.`, w,
      // Błąd: działania od lewej do prawej.
      [(znak === '+' ? a + b : a - b) * c, znak === '+' ? a - b * c : a + b * c, -w, w + 1],
      `Najpierw mnożenie: ${naw(b)} · ${naw(c)} = ${dz(b * c)}. Potem: ${naw(a)} ${znak} ${naw(b * c)} = ${dz(w)}.`);
  }

  if (typ === 'trzy') {
    const [a, b] = paraZUjemna(los, 40);
    const c = -los.calkowita(2, 30);
    const w = a - b + c;
    return oblicz(`trzy:${a}:${b}:${c}`, `Oblicz: ${naw(a)} − ${naw(b)} + ${naw(c)}.`, w,
      [a - b - c, a + b + c, -w, w + 1, w - 1],
      `Liczymy od lewej: ${naw(a)} − ${naw(b)} = ${dz(a - b)}, a potem ${naw(a - b)} + ${naw(c)} = ${dz(w)}.`);
  }

  // Które działanie ma wynik o podanym znaku?
  const wyniki = new Map();
  const buduj = (ujemny) => {
    for (;;) {
      const [a, b] = paraZUjemna(los, 30);
      const op = los.wybierz(['+', '−', '·']);
      const w = op === '+' ? a + b : op === '−' ? a - b : a * b;
      const zapis = `${naw(a)} ${op} ${naw(b)}`;
      wyniki.set(zapis, w);
      if (w !== 0 && (w < 0) === ujemny) return { zapis, w };
    }
  };
  const ujemny = los.wybierz([true, false]);
  const dobre = buduj(ujemny);
  const zle = rozne(3, () => buduj(!ujemny).zapis);
  const wszystkie = los.tasuj([dobre.zapis, ...zle]);
  return {
    klucz: `kl5.dzialania-calkowite:znak:${ujemny ? '−' : '+'}:${[...wszystkie].sort().join('|')}`,
    tresc: `Które działanie ma wynik ${ujemny ? 'ujemny' : 'dodatni'}: ${wypisz(wszystkie)}?`,
    poprawna: dobre.zapis,
    dystraktory: zle,
    omowienie: `Sprawdzamy: ${dobre.zapis} = ${dz(dobre.w)}. Pozostałe wyniki mają przeciwny znak: ${zle.map((x) => `${x} = ${dz(wyniki.get(x))}`).join('; ')}. Odpowiedź: ${dobre.zapis}.`,
  };
}));

export default [ujemne, osCalkowite, bezwzgledna, dzialania];
