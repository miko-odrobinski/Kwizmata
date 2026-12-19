// Klasa V – ułamki zwykłe i dziesiętne.

import { generator, lb, u, dz, mieszana, trzy, trzyWymierne, formy, rozne, zJednostka, naCzesci } from './pomoc.js';
import { nwd, nieskracalny, zapis, ulamkowy, zapisMieszany, trzyOdpowiedzi, zZerami, miejscaPo } from './ulamki.js';

const g = (dzial, nazwa, generuj) => generator(`kl5.${dzial}.${nazwa}`, dzial, `kl5.${nazwa}`, generuj);
const zwykle = (nazwa, generuj) => g('ulamki-zwykle', nazwa, generuj);
const dziesietne = (nazwa, generuj) => g('ulamki-dziesietne', nazwa, generuj);
export const nww = (a, b) => (a / nwd(a, b)) * b;
const tekst = ([l, m]) => `${l}/${m}`;
export const NIESKRACALNY = 'Wynik podaj w postaci nieskracalnej; jeśli jest większy od 1, zapisz go jako liczbę mieszaną.';

// Dwa różne ułamki właściwe o różnych mianownikach, dobranych do poziomu:
// 1 – jeden mianownik jest wielokrotnością drugiego, 2 i 3 – żaden nie jest.
function dwaUlamki(los, poziom) {
  for (;;) {
    const a = nieskracalny(los, 2, poziom === 1 ? 12 : 10);
    const b = nieskracalny(los, 2, poziom === 1 ? 6 : 10);
    const podzielne = a[1] % b[1] === 0 || b[1] % a[1] === 0;
    if (a[1] !== b[1] && podzielne === (poziom === 1)) return [a, b];
  }
}

// Trzy ułamki, w których każdy mianownik wpływa na wynik: wspólny mianownik
// całej trójki jest większy niż dla dowolnej pary.
function trzyUlamki(los) {
  for (;;) {
    const f = [nieskracalny(los, 2, 10), nieskracalny(los, 2, 10), nieskracalny(los, 2, 10)];
    const [p, q, r] = f.map(([, mian]) => mian);
    const m = nww(nww(p, q), r);
    if (m <= 90 && m > Math.max(nww(p, q), nww(p, r), nww(q, r))) return f;
  }
}

const wyliczenie = (t) => `${t.slice(0, -1).join(', ')} i ${t.at(-1)}`;

// Poziom 3: trzy ułamki naraz.
function wspolnyTrzech(los, typ) {
  const f = trzyUlamki(los);
  const mianowniki = f.map(([, mian]) => mian);
  const [p, q, r] = mianowniki;
  const m = mianowniki.reduce(nww);
  const liczniki = f.map(([l, mian]) => l * (m / mian));
  const nazwy = wyliczenie(f.map(tekst));
  const rozszerz = wyliczenie(f.map((x, i) => `${tekst(x)} = ${liczniki[i]}/${m}`));
  const szukamy = `Szukamy najmniejszej liczby, która dzieli się przez ${wyliczenie(mianowniki)}. To ${m}.`;

  if (typ === 'nwm') {
    return {
      klucz: `kl5.mianownik:nwm:${[...mianowniki].sort((x, y) => x - y)}`,
      tresc: `Jaki jest najmniejszy wspólny mianownik ułamków ${nazwy}?`,
      poprawna: m,
      // Błędy: pominięty jeden z ułamków, iloczyn albo suma mianowników.
      dystraktory: trzy(los, m, [nww(p, q), nww(q, r), nww(p, r), p * q * r, p + q + r, 2 * m]),
      omowienie: `${szukamy} Wtedy ${rozszerz}. Odpowiedź: ${m}.`,
    };
  }
  if (typ === 'para') {
    const trojka = (t) => wyliczenie(t.map((l) => `${l}/${m}`));
    const [x, y, z] = liczniki;
    const dobra = trojka(liczniki);
    const kandydaci = [
      trojka(f.map(([l]) => l)),
      trojka([x, y, f[2][0]]),
      trojka([f[0][0], y, z]),
      trojka([x, f[1][0], z]),
      trojka([x + 1, y, z]),
      trojka([x, y, z + 1]),
    ];
    return {
      klucz: `kl5.mianownik:para:${f.map(tekst)}`,
      tresc: `Sprowadź ułamki ${nazwy} do najmniejszego wspólnego mianownika. Która odpowiedź jest poprawna?`,
      poprawna: dobra,
      dystraktory: los.tasuj([...new Set(kandydaci)].filter((t) => t !== dobra)).slice(0, 3),
      omowienie: `${szukamy} Licznik mnożymy przez tę samą liczbę co mianownik: ${rozszerz}. Odpowiedź: ${dobra}.`,
    };
  }
  const i = los.calkowita(0, 2);
  const [l, mian] = f[i];
  const w = liczniki[i];
  return {
    klucz: `kl5.mianownik:licznik:${tekst(f[i])}:${m}`,
    tresc: `Ułamki ${nazwy} sprowadzono do najmniejszego wspólnego mianownika. Jaki licznik ma wtedy ułamek równy ${tekst(f[i])}?`,
    poprawna: w,
    // Błąd: wspólny mianownik tylko dwóch ułamków albo dodawanie zamiast mnożenia.
    dystraktory: trzy(los, w, [l + m - mian, l, m / mian, w + l, w - l, w + 1]),
    omowienie: `${szukamy} Mianownik ${mian} mnożymy przez ${m / mian}, więc licznik też: ${l} · ${m / mian} = ${w}. Odpowiedź: ${w}.`,
  };
}

// --- Wspólny mianownik ---

const wspolnyMianownik = zwykle('wspolny-mianownik', (los, poziom) => {
  const typ = los.wybierz(['nwm', 'para', 'licznik']);
  if (poziom === 3) return wspolnyTrzech(los, typ);
  const [a, b] = dwaUlamki(los, poziom);
  const m = nww(a[1], b[1]);
  const [x, y] = [a[0] * (m / a[1]), b[0] * (m / b[1])];
  const rozszerz = `${tekst(a)} = ${x}/${m} oraz ${tekst(b)} = ${y}/${m}`;

  if (typ === 'nwm') {
    return {
      klucz: `kl5.mianownik:nwm:${[a[1], b[1]].sort((p, q) => p - q)}`,
      tresc: `Jaki jest najmniejszy wspólny mianownik ułamków ${tekst(a)} i ${tekst(b)}?`,
      poprawna: m,
      // Błędy: iloczyn mianowników, ich suma albo większy mianownik.
      dystraktory: trzy(los, m, [a[1] * b[1], a[1] + b[1], Math.max(a[1], b[1]), 2 * m, nwd(a[1], b[1])]),
      omowienie: `Szukamy najmniejszej liczby, która dzieli się przez ${a[1]} i przez ${b[1]}. To ${m}. Wtedy ${rozszerz}. Odpowiedź: ${m}.`,
    };
  }
  if (typ === 'para') {
    const para = (p, q) => `${p}/${m} i ${q}/${m}`;
    const dobra = para(x, y);
    const kandydaci = [para(a[0], b[0]), para(x, b[0]), para(a[0], y), para(a[0] + m - a[1], b[0] + m - b[1]), para(x + 1, y), para(x, y + 1)];
    return {
      klucz: `kl5.mianownik:para:${tekst(a)}:${tekst(b)}`,
      tresc: `Sprowadź ułamki ${tekst(a)} i ${tekst(b)} do najmniejszego wspólnego mianownika. Która para jest poprawna?`,
      poprawna: dobra,
      dystraktory: los.tasuj([...new Set(kandydaci)].filter((p) => p !== dobra && p !== para(y, x))).slice(0, 3),
      omowienie: `Najmniejszy wspólny mianownik to ${m}. Licznik mnożymy przez tę samą liczbę co mianownik: ${rozszerz}. Odpowiedź: ${dobra}.`,
    };
  }
  // Pytamy o ułamek o mniejszym mianowniku, żeby trzeba było go rozszerzyć.
  const c = a[1] < b[1] ? a : b;
  const k = m / c[1];
  const w = c[0] * k;
  return {
    klucz: `kl5.mianownik:licznik:${tekst(c)}:${m}`,
    tresc: `Ułamki ${tekst(a)} i ${tekst(b)} zapisano ze wspólnym mianownikiem ${m}. Jaki licznik ma wtedy ułamek równy ${tekst(c)}?`,
    poprawna: w,
    // Błąd: dodanie różnicy mianowników zamiast mnożenia.
    dystraktory: trzy(los, w, [c[0] + m - c[1], c[0], k, w + 1, w - 1]),
    omowienie: `Mianownik ${c[1]} mnożymy przez ${k}, aby otrzymać ${m}. Licznik mnożymy przez to samo: ${c[0]} · ${k} = ${w}. Odpowiedź: ${w}.`,
  };
});

// --- Dodawanie i odejmowanie o różnych mianownikach ---

const rozneMianowniki = zwykle('rozne-mianowniki', (los, poziom) => {
  let typ = los.wybierz(['oblicz', 'brakujacy', 'tekstowe']);
  // Poziom 3: zadanie tekstowe ma dwa kroki (suma, potem dopełnienie do całości).
  if (poziom === 3 && typ === 'tekstowe') typ = 'zostalo';
  const tekstowe = typ === 'tekstowe' || typ === 'zostalo';
  const znak = typ === 'oblicz' ? los.wybierz(['+', '−']) : tekstowe ? '+' : '−';
  const plus = znak === '+';
  let a;
  let b;
  let x;
  let y;
  let c;
  // Poziom 3 w rachunkach: liczby mieszane, w których trzeba przekroczyć całość
  // (przy dodawaniu) albo ją rozmienić (przy odejmowaniu).
  const mieszane = poziom === 3 && !tekstowe;
  // Treść o płocie ma sens tylko, gdy razem nie więcej niż cały płot.
  do {
    [a, b] = dwaUlamki(los, poziom);
    c = [0, 0];
    if (mieszane) {
      const mniejsza = los.calkowita(1, 3);
      c = plus ? [los.calkowita(1, 4), mniejsza] : [mniejsza + los.calkowita(1, 3), mniejsza];
      // Przy odejmowaniu część ułamkowa odjemnej jest mniejsza.
      if (!plus && a[0] * b[1] > b[0] * a[1]) [a, b] = [b, a];
    }
    x = u(c[0] * a[1] + a[0], a[1]);
    y = u(c[1] * b[1] + b[0], b[1]);
  } while ((tekstowe && x.dodaj(y).porownaj(1) >= (typ === 'zostalo' ? 0 : 1))
    || (mieszane && plus && a[0] * b[1] + b[0] * a[1] <= a[1] * b[1]));
  if (!plus && x.porownaj(y) < 0) [x, y, a, b] = [y, x, b, a];
  const suma = plus ? x.dodaj(y) : x.odejmij(y);
  const w = typ === 'zostalo' ? u(1).odejmij(suma) : suma;
  const m = nww(a[1], b[1]);
  const liczniki = [x, y].map((q) => Number(q.licznik * (BigInt(m) / q.mianownik)));
  const s = plus ? liczniki[0] + liczniki[1] : liczniki[0] - liczniki[1];
  const [px, py] = [mieszana(x), mieszana(y)];
  const tresc = {
    oblicz: `Oblicz: ${px} ${znak} ${py}. ${NIESKRACALNY}`,
    brakujacy: `Jaką liczbę trzeba dodać do ${py}, aby otrzymać ${px}? ${NIESKRACALNY}`,
    tekstowe: `Rano pomalowano ${px} płotu, a po południu ${py} płotu. Jaką część płotu pomalowano łącznie? ${NIESKRACALNY}`,
    zostalo: `Rano pomalowano ${px} płotu, a po południu ${py} płotu. Jaka część płotu została do pomalowania? ${NIESKRACALNY}`,
  }[typ];
  // Pierwszy błąd: działanie osobno na licznikach i mianownikach.
  const l = plus ? a[0] + b[0] : Math.abs(a[0] - b[0]);
  const mian = plus ? a[1] + b[1] : Math.abs(a[1] - b[1]);
  const calosci = plus ? c[0] + c[1] : Math.abs(c[0] - c[1]);
  // Poziom 3: odjęta mniejsza część ułamkowa od większej albo zgubiona całość.
  const bezRozmiany = plus ? w.odejmij(1) : u(c[0] - c[1]).dodaj(u(b[0], b[1]).odejmij(u(a[0], a[1])));
  const kandydaci = typ === 'zostalo' ? [
    suma,
    u(1).odejmij(x),
    u(1).odejmij(y),
    u(1).odejmij(u(a[0] + b[0], a[1] + b[1])),
    w.dodaj(u(1, m)),
  ] : [
    ...(mieszane ? [bezRozmiany] : []),
    l && mian ? u(calosci * mian + l, mian) : null,
    u(Math.abs(plus ? a[0] + b[0] : a[0] - b[0]) + calosci * m, m),
    plus ? x.odejmij(y) : x.dodaj(y),
    w.dodaj(u(1, m)),
    w.odejmij(u(1, m)),
  ];
  return {
    klucz: `kl5.rozne-mianowniki:${typ}:${znak}:${plus ? [px, py].sort() : [px, py]}`,
    tresc,
    poprawna: mieszana(w),
    dystraktory: trzyWymierne(los, w, kandydaci, u(1, m), mieszana),
    omowienie: `${typ === 'brakujacy' ? `Od ${px} odejmujemy ${py}. ` : ''}Wspólny mianownik to ${m}: ${px} = ${liczniki[0]}/${m}, ${py} = ${liczniki[1]}/${m}. Liczniki: ${liczniki[0]} ${znak} ${liczniki[1]} = ${s}, więc mamy ${s}/${m}. ${typ === 'zostalo' ? `Cały płot to ${m}/${m}, więc zostało ${m - s}/${m}. ` : ''}Wynik: ${mieszana(w)}.`,
  };
});

// --- Mnożenie i dzielenie ułamków zwykłych ---

const mnozenieUlamkow = zwykle('mnozenie-ulamkow', (los, poziom) => {
  const typ = los.wybierz([['razy', 'przez', 'porcje'], ['razy', 'przez', 'odwrotnosc'], ['razy', 'przez', 'porcje']][poziom - 1]);
  const znak = typ === 'przez' || typ === 'porcje' ? ':' : '·';

  if (typ === 'porcje') {
    const [l, m] = nieskracalny(los, 2, poziom === 1 ? 5 : 8);
    const porcje = los.calkowita(2, poziom === 1 ? 6 : 12);
    const calosc = u(porcje * l, m);
    const w = u(porcje);
    return {
      klucz: `kl5.mnozenie-ulamkow:porcje:${calosc}:${l}/${m}`,
      tresc: `Ile porcji po ${l}/${m} litra można nalać z ${mieszana(calosc)} ${calosc.mianownik === 1n ? formy(Number(calosc.licznik), 'litra', 'litrów', 'litrów') : 'litra'} soku?`,
      poprawna: String(porcje),
      dystraktory: trzy(los, porcje, [porcje * l, porcje + 1, porcje - 1, porcje * m, porcje + l], String),
      omowienie: `Dzielimy ilość soku przez porcję: ${mieszana(calosc)} : ${l}/${m}. Dzielenie zastępujemy mnożeniem przez odwrotność: ${calosc} · ${m}/${l} = ${w}. Odpowiedź: ${porcje}.`,
    };
  }

  if (typ === 'odwrotnosc') {
    const [l, m] = nieskracalny(los, 3, 9);
    const c = los.calkowita(1, 3);
    const x = u(c * m + l, m);
    const w = x.odwrotnosc();
    return {
      klucz: `kl5.mnozenie-ulamkow:odwrotnosc:${x}`,
      tresc: `Jaka jest odwrotność liczby ${mieszana(x)}?`,
      poprawna: String(w),
      dystraktory: trzyWymierne(los, w, [x, u(c * l + m, l), u(l, c * m + 1), u(m, l), u(m, c * m + l + 1)], u(1, c * m + l), String),
      omowienie: `Zapisujemy liczbę jako ułamek niewłaściwy: ${mieszana(x)} = ${x}. Odwrotność ma zamieniony licznik z mianownikiem. Odpowiedź: ${w}.`,
    };
  }

  let x;
  let y;
  if (poziom === 1) {
    const [l, m] = nieskracalny(los, 2, 9);
    x = u(l, m);
    y = u(los.calkowita(2, 9));
  } else if (poziom === 2) {
    x = u(...nieskracalny(los, 2, 9));
    y = u(...nieskracalny(los, 2, 9));
  } else {
    const liczbaMieszana = () => {
      const [l, m] = nieskracalny(los, 2, 6);
      return u(los.calkowita(1, 3) * m + l, m);
    };
    x = liczbaMieszana();
    y = liczbaMieszana();
  }
  const razy = typ === 'razy';
  const w = razy ? x.pomnoz(y) : x.podziel(y);
  // Błędy: nie ta odwrotność, pomylone działanie, dodawanie.
  const kandydaci = [razy ? x.podziel(y) : x.pomnoz(y), razy ? y.podziel(x) : x.odwrotnosc().pomnoz(y), x.dodaj(y), w.dodaj(1), u(w.licznik, w.mianownik + 1n)];
  const [px, py] = [mieszana(x), mieszana(y)];
  const z = razy ? y : y.odwrotnosc();
  const rachunek = `${x.licznik} · ${z.licznik} = ${x.licznik * z.licznik} w liczniku i ${x.mianownik} · ${z.mianownik} = ${x.mianownik * z.mianownik} w mianowniku`;
  return {
    klucz: `kl5.mnozenie-ulamkow:${typ}:${razy ? [String(x), String(y)].sort() : [x, y]}`,
    tresc: `Oblicz: ${px} ${znak} ${py}. ${NIESKRACALNY}`,
    poprawna: mieszana(w),
    dystraktory: trzyWymierne(los, w, kandydaci, u(1, Number(w.mianownik)), mieszana),
    omowienie: `${poziom === 3 ? `Zamieniamy liczby mieszane na ułamki niewłaściwe: ${x} i ${y}. ` : ''}${razy ? 'Mnożymy' : `Dzielenie zastępujemy mnożeniem przez ${z}. Mnożymy`} liczniki i mianowniki: ${rachunek}. Po uproszczeniu wynik: ${mieszana(w)}.`,
  };
});

// --- Ułamek danej liczby ---

const ulamekLiczby = zwykle('ulamek-liczby', (los, poziom) => {
  const typ = los.wybierz([['oblicz', 'tekstowe'], ['oblicz', 'tekstowe', 'reszta'], ['reszta', 'dwa', 'porownaj']][poziom - 1]);
  const [l, m] = poziom === 1 ? [1, los.calkowita(2, 10)] : nieskracalny(los, 3, poziom === 2 ? 8 : 10);
  const czesc = los.calkowita(...[[2, 10], [3, 15], [6, 30]][poziom - 1]);
  const n = m * czesc;
  const w = l * czesc;
  const krok = `${n} : ${m} = ${czesc}${l > 1 ? `, a potem ${czesc} · ${l} = ${w}` : ''}`;

  if (typ === 'oblicz' || typ === 'tekstowe') {
    return {
      klucz: `kl5.ulamek-liczby:${typ}:${l}/${m}:${n}`,
      tresc: typ === 'oblicz' ? `Ile to jest ${l}/${m} liczby ${n}?` : `Na regale w bibliotece ${formy(n, 'jest', 'są', 'jest')} ${n} ${formy(n, 'książka', 'książki', 'książek')}, z czego ${l}/${m} to powieści. Ile powieści jest na tym regale?`,
      poprawna: w,
      // Błędy: tylko dzielenie, część dopełniająca, odejmowanie mianownika.
      dystraktory: trzy(los, w, [n - w, czesc, n - m, w + l, w + czesc, w - 1]),
      omowienie: `Liczymy ${krok}. Odpowiedź: ${w}.`,
    };
  }
  if (typ === 'reszta') {
    const r = n - w;
    return {
      klucz: `kl5.ulamek-liczby:reszta:${l}/${m}:${n}`,
      tresc: `Trasa ma ${n} km. Turyści przeszli już ${l}/${m} trasy. Ile kilometrów zostało im do przejścia?`,
      poprawna: zJednostka(r, 'km'),
      dystraktory: trzy(los, r, [w, czesc, n - m, r + czesc, r - 1], (v) => zJednostka(v, 'km')),
      omowienie: `Przeszli ${krok} km. Zostało ${n} − ${w} = ${r} km. Odpowiedź: ${r} km.`,
    };
  }
  if (typ === 'dwa') {
    // Druga część liczona z tego, co zostało po pierwszej.
    const [p, q] = nieskracalny(los, 2, 5);
    const k = los.calkowita(2, 6);
    const zostalo = (m - l) * k * q;
    const razem = m * k * q;
    const pierwsze = razem - zostalo;
    const drugie = (zostalo / q) * p;
    return {
      klucz: `kl5.ulamek-liczby:dwa:${l}/${m}:${p}/${q}:${razem}`,
      tresc: `W sadzie ${formy(razem, 'rośnie', 'rosną', 'rośnie')} ${razem} ${formy(razem, 'drzewo', 'drzewa', 'drzew')}. Jabłonie to ${l}/${m} wszystkich drzew, a grusze to ${p}/${q} pozostałych. Ile jest grusz?`,
      poprawna: drugie,
      // Błąd: druga część liczona od wszystkich drzew.
      dystraktory: trzy(los, drugie, [Math.round((razem / q) * p), pierwsze, zostalo, zostalo - drugie, drugie + k]),
      omowienie: `Jabłonie: ${razem} : ${m} = ${razem / m}${l > 1 ? `, razy ${l}, czyli ${pierwsze}` : ''}. Pozostałych drzew jest ${razem} − ${pierwsze} = ${zostalo}. Grusze: ${zostalo} : ${q} = ${zostalo / q}${p > 1 ? `, razy ${p}, czyli ${drugie}` : ''}. Odpowiedź: ${drugie}.`,
    };
  }
  let p;
  let q;
  let n2;
  let w2;
  do {
    [p, q] = nieskracalny(los, 3, 8);
    n2 = q * los.calkowita(3, 20);
    w2 = (n2 / q) * p;
  } while (w2 === w);
  const roznica = Math.abs(w - w2);
  return {
    klucz: `kl5.ulamek-liczby:porownaj:${l}/${m}:${n}:${p}/${q}:${n2}`,
    tresc: `O ile różnią się liczby: ${l}/${m} liczby ${n} oraz ${p}/${q} liczby ${n2}?`,
    poprawna: roznica,
    dystraktory: trzy(los, roznica, [w + w2, Math.abs(n - n2), roznica + czesc, roznica + 1, roznica - 1]),
    omowienie: `Pierwsza liczba: ${krok}. Druga: ${n2} : ${q} = ${n2 / q}, a potem ${n2 / q} · ${p} = ${w2}. Różnica: ${Math.max(w, w2)} − ${Math.min(w, w2)} = ${roznica}. Odpowiedź: ${roznica}.`,
  };
});

// --- Ułamki na osi liczbowej (opis słowny) ---

const PUNKTY = [null, 'pierwszy', 'drugi', 'trzeci', 'czwarty', 'piąty', 'szósty', 'siódmy', 'ósmy', 'dziewiąty', 'dziesiąty', 'jedenasty'];

const osUlamki = dziesietne('os-ulamki', (los, poziom) => {
  const typ = los.wybierz([['zwykly', 'dziesietny'], ['zwykly', 'dziesietny', 'srodek'], ['ktory', 'koniec', 'odleglosc']][poziom - 1]);

  if (typ === 'zwykly') {
    const n = los.calkowita(...[[3, 9], [4, 9], [6, 12]][poziom - 1]);
    const c = poziom === 1 ? 0 : los.calkowita(1, 4);
    const d = 1;
    let k;
    do k = los.calkowita(1, Math.min(11, d * n - 1));
    while (k % n === 0);
    const l = c * n + k;
    const inne = (x) => (x > 0 ? zapisMieszany(x, n) : null);
    return {
      klucz: `kl5.os-ulamki:zwykly:${c}:${d}:${n}:${k}`,
      tresc: `Na osi liczbowej odcinek od ${c} do ${c + d} podzielono na ${naCzesci(d * n)}. Jaką liczbę oznacza ${PUNKTY[k]} punkt podziału, licząc od ${c}? Nie skracaj ułamka.`,
      poprawna: zapisMieszany(l, n),
      // Błędy: pomyłka o jedną część, mianownik liczony z kresek, zgubione całości.
      dystraktory: trzyOdpowiedzi(los, u(l, n), [ulamkowy(l, n + 1), inne(l + 1), inne(l - 1), c ? inne(k) : ulamkowy(k, n - 1), inne(l + n)], (i) => inne(l + 1 + i)),
      omowienie: `Na każdą jedność przypada ${n} równych części, więc jedna część to 1/${n}. Od liczby ${c} przesuwamy się o ${k}/${n}. Odpowiedź: ${zapisMieszany(l, n).tekst}.`,
    };
  }

  const start = poziom === 1 ? los.calkowita(0, 9) : poziom === 2 ? los.calkowita(10, 60) : los.calkowita(10, 90);
  // Długość odcinka: 1, potem 0,1 i 0,01; punkty co dziesiątą część.
  const dlugosc = u(1, 10 ** (poziom - 1));
  const s = dlugosc.pomnoz(poziom === 3 ? start + 100 : start);
  const koniec = s.dodaj(dlugosc);
  const jedna = dlugosc.podziel(10);

  // Poziom 3: rozumowanie w drugą stronę albo z dwoma punktami.
  if (typ === 'ktory') {
    const k = los.calkowita(2, 9);
    const x = s.dodaj(jedna.pomnoz(k));
    const inne = [...new Set([10 - k, k + 1, k - 1, k + 2, k - 2])].filter((i) => i > 0 && i < 10 && i !== k);
    return {
      klucz: `kl5.os-ulamki:ktory:${s}:${k}`,
      tresc: `Na osi liczbowej odcinek od ${dz(s)} do ${dz(koniec)} podzielono na 10 równych części. Który z kolei punkt podziału, licząc od ${dz(s)}, oznacza liczbę ${dz(x)}?`,
      poprawna: PUNKTY[k],
      dystraktory: los.tasuj(inne).slice(0, 3).map((i) => PUNKTY[i]),
      omowienie: `Jedna część to ${dz(jedna)}, a ${dz(x)} − ${dz(s)} = ${dz(x.odejmij(s))}. Takich części mieści się w tej różnicy ${k}, więc to ${PUNKTY[k]} punkt. Odpowiedź: ${PUNKTY[k]}.`,
    };
  }
  if (typ === 'koniec') {
    const a = s.dodaj(jedna.pomnoz(los.calkowita(1, 4)));
    const polowa = jedna.pomnoz(los.calkowita(2, 9));
    const m = a.dodaj(polowa);
    const w = m.dodaj(polowa);
    return {
      klucz: `kl5.os-ulamki:koniec:${a}:${m}`,
      tresc: `Na osi liczbowej punkt S leży dokładnie w połowie odcinka AB. Punkt A oznacza liczbę ${dz(a)}, a punkt S – liczbę ${dz(m)}. Jaką liczbę oznacza punkt B?`,
      poprawna: dz(w),
      // Błąd: środek odcinka AS zamiast przedłużenia o tę samą długość.
      dystraktory: trzyWymierne(los, w, [a.dodaj(m).podziel(2), polowa, w.dodaj(jedna), w.odejmij(jedna), a.dodaj(m)], jedna, dz),
      omowienie: `Odcinek AS ma długość ${dz(m)} − ${dz(a)} = ${dz(polowa)}. Odcinek SB jest tak samo długi, więc punkt B to ${dz(m)} + ${dz(polowa)} = ${dz(w)}. Odpowiedź: ${dz(w)}.`,
    };
  }
  if (typ === 'odleglosc') {
    const i = los.calkowita(1, 6);
    const j = los.calkowita(i + 2, 9);
    const w = jedna.pomnoz(j - i);
    return {
      klucz: `kl5.os-ulamki:odleglosc:${s}:${i}:${j}`,
      tresc: `Na osi liczbowej odcinek od ${dz(s)} do ${dz(koniec)} podzielono na 10 równych części. Punkt P to ${PUNKTY[i]}, a punkt Q to ${PUNKTY[j]} punkt podziału, licząc od ${dz(s)}. O ile liczba w punkcie Q jest większa od liczby w punkcie P?`,
      poprawna: dz(w),
      // Błędy: zła wielkość części albo liczba w jednym z punktów.
      dystraktory: trzyWymierne(los, w, [w.pomnoz(10), s.dodaj(w), w.dodaj(jedna), jedna.pomnoz(j - i - 1), jedna.pomnoz(i + j)], jedna, dz),
      omowienie: `Jedna część to ${dz(jedna)}. Od P do Q jest takich części ${j - i}, więc różnica to ${j - i} · ${dz(jedna)} = ${dz(w)}. Odpowiedź: ${dz(w)}.`,
    };
  }

  if (typ === 'srodek') {
    const i = los.calkowita(1, 4);
    const a = s.dodaj(jedna.pomnoz(i));
    const b = a.dodaj(jedna.pomnoz(2 * los.calkowita(1, 3)));
    const w = a.dodaj(b).podziel(2);
    return {
      klucz: `kl5.os-ulamki:srodek:${a}:${b}`,
      tresc: `Jaka liczba leży na osi liczbowej dokładnie w połowie między ${dz(a)} a ${dz(b)}?`,
      poprawna: dz(w),
      dystraktory: trzyWymierne(los, w, [b.odejmij(a).podziel(2), w.dodaj(jedna), w.odejmij(jedna), a.dodaj(b), w.pomnoz(10)], jedna, dz),
      omowienie: `Odległość to ${dz(b)} − ${dz(a)} = ${dz(b.odejmij(a))}, a jej połowa to ${dz(b.odejmij(a).podziel(2))}. Liczymy ${dz(a)} + ${dz(b.odejmij(a).podziel(2))} = ${dz(w)}. Odpowiedź: ${dz(w)}.`,
    };
  }
  const k = los.calkowita(1, 9);
  const w = s.dodaj(jedna.pomnoz(k));
  return {
    klucz: `kl5.os-ulamki:dziesietny:${s}:${dlugosc}:${k}`,
    tresc: `Na osi liczbowej odcinek od ${dz(s)} do ${dz(koniec)} podzielono na 10 równych części. Jaką liczbę oznacza ${PUNKTY[k]} punkt podziału, licząc od ${dz(s)}?`,
    poprawna: dz(w),
    // Błąd: zła wielkość jednej części.
    dystraktory: trzyWymierne(los, w, [s.dodaj(jedna.pomnoz(10 * k)), w.dodaj(jedna), w.odejmij(jedna), jedna.pomnoz(k), koniec.odejmij(jedna.pomnoz(k))], jedna, dz),
    omowienie: `Jedna część to ${dz(jedna)}. Liczba takich części od ${dz(s)} to ${k}, więc liczymy ${dz(s)} + ${dz(jedna.pomnoz(k))} = ${dz(w)}. Odpowiedź: ${dz(w)}.`,
  };
});

// --- Zaokrąglanie ułamków dziesiętnych ---

const RZEDY = [
  { miejsca: 0, nazwa: 'całości', cyfra: 'części dziesiątych' },
  { miejsca: 1, nazwa: 'części dziesiątych', cyfra: 'części setnych' },
  { miejsca: 2, nazwa: 'części setnych', cyfra: 'części tysięcznych' },
];

// Poziom 3: od wyniku zaokrąglenia do liczby wyjściowej.
function zaokraglanieWstecz(los, typ) {
  const rzad = RZEDY[los.calkowita(0, 1)];
  const miejsca = rzad.miejsca + 1;
  // Wynik zaokrąglenia w jednostkach rzędu; bez 0 i 9 na końcu.
  let k;
  do k = los.calkowita(10 ** rzad.miejsca + 1, 60 * 10 ** rzad.miejsca);
  while (k % 10 === 0 || k % 10 === 9);
  const wynik = zZerami(u(k, 10 ** rzad.miejsca), rzad.miejsca);
  const zapis = (v) => zZerami(u(v, 10 ** miejsca), miejsca);
  if (typ === 'granica') {
    const ktora = los.wybierz(['najmniejsza', 'największa']);
    const n = k * 10 + (ktora === 'najmniejsza' ? -5 : 4);
    const bledne = [k * 10, k * 10 + (ktora === 'najmniejsza' ? 4 : -5), n - 1, n + 1].filter((v) => v !== n);
    return {
      klucz: `kl5.zaokraglanie:granica:${ktora}:${k}:${rzad.miejsca}`,
      tresc: `Jaka jest ${ktora} liczba z ${miejsca === 1 ? 'jedną cyfrą' : 'dwiema cyframi'} po przecinku, która po zaokrągleniu do ${rzad.nazwa} daje ${wynik}?`,
      poprawna: zapis(n),
      dystraktory: [zapis(bledne[0]), ...los.tasuj(bledne.slice(1)).slice(0, 2).map(zapis)],
      omowienie: `Wynik ${wynik} dają liczby od ${zapis(k * 10 - 5)} do ${zapis(k * 10 + 4)}. ${ktora === 'najmniejsza' ? 'Najmniejsza' : 'Największa'} z nich to ${zapis(n)}. Odpowiedź: ${zapis(n)}.`,
    };
  }
  // W liczbie brakuje ostatniej cyfry; zaokrąglenie w górę (5–9) albo w dół (1–4).
  const wGore = los.liczba() < 0.5;
  const poczatek = zZerami(u(wGore ? k - 1 : k, 10 ** rzad.miejsca), rzad.miejsca);
  const wzor = `${poczatek}${rzad.miejsca ? '' : ','}□`;
  const [gora, dol] = [[5, 6, 7, 8, 9], [1, 2, 3, 4]];
  const dobra = los.wybierz(wGore ? gora : dol);
  const zle = los.tasuj(wGore ? dol : gora).slice(0, 3);
  const cyfry = [dobra, ...zle];
  return {
    klucz: `kl5.zaokraglanie:cyfra:${wzor}:${wynik}:${[...cyfry].sort()}`,
    tresc: `Którą cyfrę można wstawić w miejsce □ w liczbie ${wzor}, aby po zaokrągleniu do ${rzad.nazwa} otrzymać ${wynik}: ${los.tasuj(cyfry).join('; ')}?`,
    poprawna: String(dobra),
    dystraktory: zle.map(String),
    omowienie: `Trzeba zaokrąglić ${wGore ? 'w górę, więc potrzebna jest cyfra 5 lub większa' : 'w dół, więc potrzebna jest cyfra mniejsza niż 5'}. Po wstawieniu powstaje ${wzor.replace('□', dobra)}. Odpowiedź: ${dobra}.`,
  };
}

const zaokraglanieDziesietnych = dziesietne('zaokraglanie-dziesietnych', (los, poziom) => {
  const typ = los.wybierz([['zaokraglij', 'praktyczne'], ['zaokraglij', 'praktyczne', 'ktora'], ['praktyczne', 'granica', 'cyfra']][poziom - 1]);
  if (typ === 'granica' || typ === 'cyfra') return zaokraglanieWstecz(los, typ);
  const rzad = typ === 'praktyczne' ? RZEDY[[0, 1, 2][poziom - 1]] : RZEDY[los.calkowita(...[[0, 1], [1, 2], [0, 2]][poziom - 1])];
  const skala = 10 ** (rzad.miejsca + 1);
  // Liczby mają jedną lub (poza najniższym rzędem) dwie cyfry więcej niż wynik.
  const dodatkowe = poziom === 3 && rzad.miejsca < 2 ? 2 : 1;
  const pelna = 10 ** (rzad.miejsca + dodatkowe);
  const jednostkaWyniku = u(1, 10 ** rzad.miejsca);
  const zaokr = (n) => Math.floor((n * 10 ** rzad.miejsca * 2 + pelna) / (2 * pelna));
  // W zadaniach praktycznych: cena do 40 zł, deska do 6 m, paczka do 20 kg.
  const max = typ === 'praktyczne' ? [40, 6, 20][rzad.miejsca] : poziom === 1 ? 20 : 60;
  const losuj = () => {
    let n;
    do n = los.calkowita(pelna, pelna * max);
    while (n % 10 === 0);
    return n;
  };
  const n = losuj();
  const x = u(n, pelna);
  const k = zaokr(n);
  const w = u(k, 10 ** rzad.miejsca);
  const cyfra = Math.floor((n * skala) / pelna) % 10;
  const format = (q) => zZerami(q, rzad.miejsca);
  const zasada = `Patrzymy na cyfrę ${rzad.cyfra}: to ${cyfra}, więc zaokrąglamy ${cyfra >= 5 ? 'w górę' : 'w dół'}`;

  if (typ === 'ktora') {
    const zle = new Set();
    // Sąsiednie przedziały: liczby, które dają inny wynik zaokrąglenia.
    while (zle.size < 3) {
      const c = n + los.calkowita(-2 * pelna, 2 * pelna);
      if (c > 0 && c % 10 !== 0 && zaokr(c) !== k) zle.add(c);
    }
    const lista = los.tasuj([n, ...zle]).map((c) => dz(u(c, pelna)));
    return {
      klucz: `kl5.zaokraglanie:ktora:${rzad.miejsca}:${[n, ...zle].sort((a, b) => a - b)}:${pelna}`,
      tresc: `Która z liczb po zaokrągleniu do ${rzad.nazwa} daje ${format(w)}: ${lista.join('; ')}?`,
      poprawna: dz(x),
      dystraktory: [...zle].map((c) => dz(u(c, pelna))),
      omowienie: `Dla liczby ${dz(x)} zaokrąglenie do ${rzad.nazwa} to ${format(w)}. ${zasada}. Odpowiedź: ${dz(x)}.`,
    };
  }

  // Błędy: obcięcie zamiast zaokrąglenia, zły kierunek, zły rząd.
  const obciety = Math.floor((n * 10 ** rzad.miejsca) / pelna);
  const kandydaci = [obciety === k ? obciety + 1 : obciety, k + 1, k - 1, k + 2].map((v) => u(v, 10 ** rzad.miejsca));
  if (rzad.miejsca > 0) kandydaci.push(u(Math.round(n / (pelna / 10 ** (rzad.miejsca - 1))), 10 ** (rzad.miejsca - 1)));
  const sytuacja = [
    { przed: 'Bilet do muzeum kosztuje', po: 'zł', co: 'tę cenę', cel: 'pełnych złotych' },
    { przed: 'Deska ma długość', po: 'm', co: 'tę długość', cel: 'części dziesiątych metra' },
    { przed: 'Paczka waży', po: 'kg', co: 'tę masę', cel: 'części setnych kilograma' },
  ][rzad.miejsca];
  const jednostka = typ === 'praktyczne' ? ` ${sytuacja.po}` : '';
  const odp = (q) => `${format(q)}${jednostka}`;
  return {
    klucz: `kl5.zaokraglanie:${typ}:${n}/${pelna}:${rzad.miejsca}`,
    tresc: typ === 'praktyczne'
      ? `${sytuacja.przed} ${rzad.miejsca ? dz(x) : zZerami(x, 2)} ${sytuacja.po}. Zaokrąglij ${sytuacja.co} do ${sytuacja.cel}.`
      : `Zaokrąglij liczbę ${dz(x)} do ${rzad.nazwa}.`,
    poprawna: odp(w),
    dystraktory: trzyWymierne(los, w, kandydaci, jednostkaWyniku, odp),
    omowienie: `${zasada}: ${typ === 'praktyczne' && !rzad.miejsca ? zZerami(x, 2) : dz(x)}${jednostka} ≈ ${odp(w)}.`,
  };
});

// --- Mnożenie i dzielenie ułamków dziesiętnych ---

const NAZWY_CZESCI = [['dziesiąta', 'dziesiąte', 'dziesiątych'], ['setna', 'setne', 'setnych'], ['tysięczna', 'tysięczne', 'tysięcznych']];

const mnozenieDziesietnych = dziesietne('mnozenie-dziesietnych', (los, poziom) => {
  const typ = los.wybierz([['rzedy', 'razy', 'przez'], ['rzedy', 'razy', 'przez'], ['razy', 'przez', 'zakupy', 'porcje']][poziom - 1]);
  // Liczba o podanej liczbie cyfr po przecinku, bez zera na końcu.
  const losuj = (miejsca, max) => {
    let n;
    do n = los.calkowita(1, max * 10 ** miejsca);
    while (n % 10 === 0);
    return u(n, 10 ** miejsca);
  };
  const bledy = (w) => [w.pomnoz(10), w.podziel(10), w.pomnoz(100), w.dodaj(1), w.dodaj(u(1, 10))];
  const krok = (w) => u(1, 10 ** miejscaPo(w));

  if (typ === 'zakupy') {
    const cena = losuj(1, 30);
    const kg = losuj(1, 5);
    const w = cena.pomnoz(kg);
    const zl = (q) => `${zZerami(q, 2)} zł`;
    return {
      klucz: `kl5.mnozenie-dziesietnych:zakupy:${cena}:${kg}`,
      tresc: `Kilogram owoców kosztuje ${zZerami(cena, 2)} zł. Ile kosztuje ${dz(kg)} kg tych owoców?`,
      poprawna: zl(w),
      dystraktory: trzyWymierne(los, w, [cena.dodaj(kg), w.pomnoz(10), w.podziel(10), w.dodaj(1), w.dodaj(u(1, 10))], u(1, 10), zl),
      omowienie: `Cenę mnożymy przez liczbę kilogramów: ${dz(cena)} · ${dz(kg)} = ${dz(w)}. Odpowiedź: ${zl(w)}.`,
    };
  }
  if (typ === 'porcje') {
    const porcja = losuj(poziom === 3 ? 2 : 1, 1);
    const ile = los.calkowita(3, 25);
    const calosc = porcja.pomnoz(ile);
    return {
      klucz: `kl5.mnozenie-dziesietnych:porcje:${calosc}:${porcja}`,
      tresc: `Sznurek o długości ${dz(calosc)} m pocięto na kawałki po ${dz(porcja)} m. Ile kawałków otrzymano?`,
      poprawna: String(ile),
      dystraktory: trzy(los, ile, [ile * 10, ile + 1, ile - 1, ile + 10, ile * 100], String),
      omowienie: `Liczymy ${dz(calosc)} : ${dz(porcja)}. Po pomnożeniu obu liczb przez 100 mamy ${dz(calosc.pomnoz(100))} : ${dz(porcja.pomnoz(100))} = ${ile}. Odpowiedź: ${ile}.`,
    };
  }

  let a;
  let b;
  let w;
  let znak;
  let opis;
  if (typ === 'rzedy') {
    const s = los.wybierz(poziom === 1 ? [10, 100] : [10, 100, 1000]);
    a = losuj(poziom, 90);
    b = u(s);
    znak = los.wybierz(['·', ':']);
    // Dzielenie ma dawać najwyżej cztery cyfry po przecinku.
    if (znak === ':' && miejscaPo(a.podziel(b)) > 4) znak = '·';
    w = znak === '·' ? a.pomnoz(b) : a.podziel(b);
    const oIle = String(s).length - 1;
    opis = `Przecinek przesuwamy o ${oIle} ${formy(oIle, 'miejsce', 'miejsca', 'miejsc')} w ${znak === '·' ? 'prawo' : 'lewo'}.`;
  } else if (typ === 'razy') {
    znak = '·';
    a = losuj(1, poziom === 1 ? 10 : 20);
    b = poziom === 1 ? u(los.calkowita(2, 9)) : losuj(poziom === 3 ? 2 : 1, poziom === 3 ? 5 : 10);
    w = a.pomnoz(b);
    const [ma, mb] = [miejscaPo(a), miejscaPo(b)];
    const bez = (q, m) => lb(Number(q.pomnoz(10 ** m).licznik));
    opis = `Mnożymy bez przecinków: ${bez(a, ma)} · ${bez(b, mb)} = ${bez(w, ma + mb)}. W czynnikach jest łącznie tyle cyfr po przecinku: ${ma + mb}, więc tyle samo ma ich iloczyn.`;
  } else {
    znak = ':';
    b = poziom === 1 ? u(los.calkowita(2, 9)) : poziom === 2 ? u(los.calkowita(3, 25)) : losuj(los.calkowita(1, 2), 3);
    w = losuj(poziom === 2 ? 2 : 1, poziom === 3 ? 30 : 10);
    a = w.pomnoz(b);
    const s = 10 ** miejscaPo(b);
    // Dzielimy w częściach tak drobnych, jak w wyniku, czyli na liczbach naturalnych.
    const [A, B] = [a.pomnoz(s), b.pomnoz(s)];
    const miejsca = miejscaPo(w);
    const czesci = Number(A.pomnoz(10 ** miejsca).licznik);
    const iloraz = Number(w.pomnoz(10 ** miejsca).licznik);
    const nazwa = (n) => formy(n, ...NAZWY_CZESCI[miejsca - 1]);
    opis = `${s > 1 ? `Obie liczby mnożymy przez ${s}, aby dzielnik był naturalny: ${dz(A)} : ${dz(B)}. ` : ''}${dz(A)} to ${lb(czesci)} ${nazwa(czesci)}. Dzielimy: ${lb(czesci)} : ${dz(B)} = ${lb(iloraz)}. To ${lb(iloraz)} ${nazwa(iloraz)}, czyli ${dz(w)}. Sprawdzenie: ${dz(w)} · ${dz(b)} = ${dz(a)}.`;
  }
  return {
    klucz: `kl5.mnozenie-dziesietnych:${znak}:${znak === '·' ? [String(a), String(b)].sort() : [a, b]}`,
    tresc: `Oblicz: ${dz(a)} ${znak} ${dz(b)}.`,
    poprawna: dz(w),
    dystraktory: trzyWymierne(los, w, bledy(w), krok(w), dz),
    omowienie: `${opis} Wynik: ${dz(w)}.`,
  };
});

export default [wspolnyMianownik, rozneMianowniki, mnozenieUlamkow, ulamekLiczby, osUlamki, zaokraglanieDziesietnych, mnozenieDziesietnych];
