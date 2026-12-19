// Klasa IV – ułamki zwykłe i dziesiętne.
// Zasada: wynik nie jest skracany, chyba że polecenie mówi o skracaniu.

import { generator, u, dz, formy, trzyWymierne, rozne } from './pomoc.js';

const g = (nazwa, generuj) => generator(`kl4.ulamki.${nazwa}`, 'ulamki', `kl4.${nazwa}`, generuj);

export const nwd = (a, b) => (b === 0 ? a : nwd(b, a % b));

// Ułamek właściwy nieskracalny o mianowniku z przedziału [min, max].
export function nieskracalny(los, min, max) {
  for (;;) {
    const m = los.calkowita(min, max);
    const l = los.calkowita(1, m - 1);
    if (nwd(l, m) === 1) return [l, m];
  }
}

// Odpowiedź z zapisem "l/m" bez skracania.
export const zapis = (l, m) => ({ tekst: `${l}/${m}`, wartosc: u(l, m) });
export const ulamkowy = (l, m) => (l > 0 && m > 0 ? zapis(l, m) : null);

// Liczba mieszana (albo ułamek właściwy, albo całość) bez skracania.
export function zapisMieszany(l, m) {
  const c = Math.floor(l / m);
  const r = l % m;
  return { tekst: c === 0 ? `${l}/${m}` : r === 0 ? `${c}` : `${c} ${r}/${m}`, wartosc: u(l, m) };
}

// Trzy odpowiedzi o wartościach dodatnich, różnych od poprawnej i od siebie.
// Pierwszy kandydat (typowy błąd) trafia do odpowiedzi zawsze.
export function trzyOdpowiedzi(los, dobra, kandydaci, zapasowy) {
  const wybrane = new Map();
  const dodaj = (k) => {
    if (!k || wybrane.size >= 3 || k.wartosc.porownaj(0) <= 0 || k.wartosc.rowny(dobra) || wybrane.has(String(k.wartosc))) return;
    wybrane.set(String(k.wartosc), k);
  };
  const [glowny, ...reszta] = kandydaci;
  dodaj(glowny);
  los.tasuj(reszta).forEach(dodaj);
  for (let i = 1; wybrane.size < 3; i++) dodaj(zapasowy(i));
  return [...wybrane.values()];
}

const czescCalosci = g('czesc-calosci', (los, poziom) => {
  const m = los.calkowita(...[[3, 8], [8, 15], [12, 30]][poziom - 1]);
  const k = los.calkowita(1, m - 1);
  // Od poziomu 2 pytanie może dotyczyć dopełnienia.
  const reszta = poziom > 1 && los.liczba() < 0.5;
  const l = reszta ? m - k : k;
  const tresc = [
    `Pizzę podzielono na ${m} ${formy(m, 'równy kawałek', 'równe kawałki', 'równych kawałków')} i zjedzono ${k} z nich. Jaką część pizzy zjedzono?`,
    `Czekoladę podzielono na ${m} ${formy(m, 'równą kostkę', 'równe kostki', 'równych kostek')} i zjedzono ${k} z nich. ${reszta ? 'Jaka część czekolady została' : 'Jaką część czekolady zjedzono'}?`,
    `Liczba kredek w pudełku: ${m}, w tym czerwonych: ${k}. Jaką część wszystkich kredek stanowią kredki ${reszta ? 'w innych kolorach' : 'czerwone'}?`,
  ][poziom - 1];
  return {
    klucz: `kl4.czesc-calosci:${poziom}:${m}:${k}:${reszta}`,
    tresc: `${tresc} Nie skracaj ułamka.`,
    poprawna: zapis(l, m),
    // Typowe błędy: nie ta część albo porównanie części z częścią.
    dystraktory: trzyOdpowiedzi(
      los, u(l, m),
      [ulamkowy(m - l, m), l < m - l ? ulamkowy(l, m - l) : null, ulamkowy(l, m + l), l + 1 < m ? ulamkowy(l + 1, m) : null, ulamkowy(l, m + 1)],
      (i) => (i < m ? ulamkowy(i, m) : ulamkowy(l, m + i)),
    ),
    omowienie: `Mianownik to liczba wszystkich równych części: ${m}. Licznik to liczba części, o które pytamy: ${reszta ? `${m} − ${k} = ${l}` : l}. Odpowiedź: ${l}/${m}.`,
  };
});

const iloraz = g('iloraz', (los, poziom) => {
  const m = los.calkowita(...[[3, 10], [4, 12], [5, 12]][poziom - 1]);
  const l = poziom === 2 ? los.calkowita(m + 1, 2 * m - 1) : los.calkowita(2, m - 1);
  const tresc = [
    `Który ułamek jest równy ilorazowi ${l} : ${m}?`,
    `Zapisz iloraz ${l} : ${m} w postaci ułamka niewłaściwego.`,
    `${l} ${formy(l, 'czekoladę', 'jednakowe czekolady', 'jednakowych czekolad')} podzielono po równo między ${m} ${formy(m, 'osobę', 'osoby', 'osób')}. Jaką część czekolady dostała każda osoba?`,
  ][poziom - 1];
  return {
    klucz: `kl4.iloraz:${poziom}:${l}:${m}`,
    tresc: `${tresc} Nie skracaj ułamka.`,
    poprawna: zapis(l, m),
    dystraktory: trzyOdpowiedzi(
      los, u(l, m),
      [ulamkowy(m, l), ulamkowy(l, m + l), ulamkowy(Math.abs(m - l), m), l + 1 === m ? null : ulamkowy(l + 1, m), ulamkowy(l, m + 1)],
      (i) => ulamkowy(i, m),
    ),
    omowienie: `Kreska ułamkowa oznacza dzielenie. Liczba dzielona (${l}) to licznik, a liczba, przez którą dzielimy (${m}), to mianownik: ${l} : ${m} = ${l}/${m}.`,
  };
});

const skracanieRozszerzanie = g('skracanie-rozszerzanie', (los, poziom) => {
  const [l, m] = nieskracalny(los, 3, poziom === 1 ? 9 : 12);
  const k = los.calkowita(2, poziom === 1 ? 5 : 9);
  if (poziom < 3) {
    // Pierwszy błąd: dodawanie zamiast mnożenia.
    const addytywny = poziom === 1 ? ulamkowy(l + k, m + k) : ulamkowy(l + m * k - m, m * k);
    return {
      klucz: `kl4.rozszerzanie:${poziom}:${l}/${m}:${k}`,
      tresc: poziom === 1 ? `Rozszerz ułamek ${l}/${m} przez ${k}.` : `Rozszerz ułamek ${l}/${m} tak, aby w mianowniku była liczba ${m * k}.`,
      poprawna: zapis(l * k, m * k),
      dystraktory: trzyOdpowiedzi(
        los, u(l, m),
        [addytywny, ulamkowy(l * k, m), ulamkowy(l, m * k), ulamkowy(l * k + 1, m * k), ulamkowy(l * k - 1, m * k)],
        (i) => ulamkowy(l * k + 1 + i, m * k),
      ),
      omowienie: `${poziom === 2 ? `Mianownik ${m} trzeba pomnożyć przez ${k}, bo ${m} · ${k} = ${m * k}. ` : ''}Licznik i mianownik mnożymy przez ${k}. Liczymy ${l} · ${k} = ${l * k} oraz ${m} · ${k} = ${m * k}. Wynik: ${l * k}/${m * k}.`,
    };
  }
  return {
    klucz: `kl4.skracanie:${l * k}/${m * k}`,
    tresc: `Skróć ułamek ${l * k}/${m * k} do postaci nieskracalnej.`,
    poprawna: zapis(l, m),
    dystraktory: trzyOdpowiedzi(
      los, u(l, m),
      [[l - 1, m - 1], [l + 1, m], [l, m + 1], [m - l, m], [l, m - 1]].map(([x, y]) => (nwd(x, y) === 1 ? ulamkowy(x, y) : null)),
      (i) => (nwd(l + i, m + i) === 1 ? ulamkowy(l + i, m + i) : null),
    ),
    omowienie: `Liczby ${l * k} i ${m * k} dzielą się przez ${k}. Liczymy ${l * k} : ${k} = ${l} oraz ${m * k} : ${k} = ${m}. Wynik: ${l}/${m}.`,
  };
});

const liczbyMieszane = g('liczby-mieszane', (los, poziom) => {
  const [r, m] = nieskracalny(los, ...[[3, 5], [5, 9], [7, 12]][poziom - 1]);
  const c = los.calkowita(...[[1, 2], [2, 6], [6, 12]][poziom - 1]);
  const l = c * m + r;
  if (los.liczba() < 0.5) {
    // Wszystkie odpowiedzi są liczbami mieszanymi o tym samym mianowniku.
    const mieszana = (calosci, licznik) => (calosci > 0 && licznik > 0 && licznik < m ? zapisMieszany(calosci * m + licznik, m) : null);
    return {
      klucz: `kl4.na-mieszana:${l}/${m}`,
      tresc: `Zapisz ułamek ${l}/${m} w postaci liczby mieszanej.`,
      poprawna: zapisMieszany(l, m),
      dystraktory: trzyOdpowiedzi(los, u(l, m), [mieszana(c, m - r), mieszana(c + 1, r), mieszana(c - 1, r), mieszana(r, c)], (i) => mieszana(c + 1 + i, r)),
      omowienie: `Dzielimy z resztą: ${l} : ${m} = ${c} reszta ${r}. Wynik dzielenia to całości, reszta to licznik, a mianownik zostaje ${m}. Odpowiedź: ${c} ${r}/${m}.`,
    };
  }
  return {
    klucz: `kl4.na-niewlasciwy:${c}_${r}/${m}`,
    tresc: `Zamień liczbę mieszaną ${c} ${r}/${m} na ułamek niewłaściwy.`,
    poprawna: zapis(l, m),
    dystraktory: trzyOdpowiedzi(los, u(l, m), [ulamkowy(c + r, m), ulamkowy(c * r + m, m), ulamkowy(l - m, m), ulamkowy(l + m, m), ulamkowy(c * m, m)], (i) => ulamkowy(l + i, m)),
    omowienie: `Całości zamieniamy na części: ${c} · ${m} = ${c * m}. Dodajemy licznik: ${c * m} + ${r} = ${l}. Mianownik zostaje ${m}. Odpowiedź: ${l}/${m}.`,
  };
});

const porownywanie = g('porownywanie-ulamkow', (los, poziom) => {
  let zapisy;
  let zasada;
  if (poziom === 1) {
    const m = los.calkowita(6, 15);
    zapisy = rozne(4, () => los.calkowita(1, m - 1)).map((l) => [`${l}/${m}`, u(l, m)]);
    zasada = 'Mianowniki są takie same, więc większy jest ułamek z większym licznikiem.';
  } else if (poziom === 2) {
    const l = los.calkowita(2, 7);
    zapisy = rozne(4, () => los.calkowita(l + 1, l + 14)).map((m) => [`${l}/${m}`, u(l, m)]);
    zasada = 'Liczniki są takie same, więc większy jest ułamek z mniejszym mianownikiem (części są większe).';
  } else {
    // Dwie liczby mieszane i dwa ułamki niewłaściwe: trzeba je najpierw zamienić.
    const m = los.calkowita(4, 9);
    const c = los.calkowita(1, 4);
    const liczniki = rozne(4, () => (c + los.calkowita(0, 1)) * m + los.calkowita(1, m - 1));
    zapisy = los.tasuj(liczniki.map((x, i) => [i < 2 ? zapisMieszany(x, m).tekst : `${x}/${m}`, u(x, m)]));
    const zamiany = liczniki.slice(2).map((x) => `${x}/${m} to ${zapisMieszany(x, m).tekst}`).join(', ');
    zasada = `Ułamki niewłaściwe zamieniamy na liczby mieszane: ${zamiany}. Porównujemy najpierw całości, a potem liczniki.`;
  }
  const rodzaj = los.wybierz(['największa', 'najmniejsza']);
  const posortowane = [...zapisy].sort((a, b) => a[1].porownaj(b[1]));
  const [dobra] = rodzaj === 'największa' ? posortowane[3] : posortowane[0];
  return {
    klucz: `kl4.porownywanie-ulamkow:${rodzaj}:${posortowane.map((x) => x[0]).join(',')}`,
    tresc: `Która z liczb jest ${rodzaj}: ${zapisy.map((x) => x[0]).join('; ')}?`,
    poprawna: dobra,
    dystraktory: zapisy.map((x) => x[0]).filter((t) => t !== dobra),
    omowienie: `${zasada} Od najmniejszej: ${posortowane.map((x) => x[0]).join(' < ')}. Odpowiedź: ${dobra}.`,
  };
});

const dodawanie = g('dodawanie-ulamkow', (los, poziom) => {
  const m = los.calkowita(...[[5, 12], [5, 15], [4, 12]][poziom - 1]);
  const znak = los.wybierz(['+', '−']);
  const plus = znak === '+';
  let a;
  let b;
  if (poziom === 1) {
    // Wynik zostaje ułamkiem właściwym.
    const x = los.calkowita(2, m - 1);
    const y = los.calkowita(1, x - 1);
    [a, b] = plus ? [y, x - y] : [x, y];
  } else if (poziom === 2) {
    a = plus ? los.calkowita(2, m - 1) : m;
    b = plus ? los.calkowita(m - a + 1, m - 1) : los.calkowita(1, m - 1);
  } else {
    a = los.calkowita(2, 5) * m + los.calkowita(1, m - 1);
    b = los.calkowita(1, 2 * m - 1);
    if (b % m === 0) b += 1;
  }
  const s = plus ? a + b : a - b;
  const opis = (x) => (x === m && !plus ? '1' : zapisMieszany(x, m).tekst);
  const wynik = zapisMieszany(s, m);
  const inne = (x) => (x > 0 ? zapisMieszany(x, m) : null);
  // Pierwszy błąd: dodane także mianowniki (przy +) albo dodawanie zamiast odejmowania.
  const zMianownikami = () => {
    if (poziom < 3) return ulamkowy(a + b, 2 * m);
    const calosci = Math.floor(a / m) + Math.floor(b / m);
    const licznik = (a % m) + (b % m);
    return { tekst: `${calosci} ${licznik}/${2 * m}`, wartosc: u(calosci * 2 * m + licznik, 2 * m) };
  };
  const kandydaci = plus
    ? [zMianownikami(), inne(Math.abs(a - b)), inne(s + 1), inne(s - 1), inne(s + m), inne(s - m)]
    : [inne(a + b), inne(b), inne(s + 1), inne(s - 1), inne(s + m), inne(s - m)];
  const dopisek = poziom === 1 ? '' : ' Jeśli wynik jest większy od 1, zapisz go jako liczbę mieszaną.';
  const liczniki = `${a} ${znak} ${b} = ${s}`;
  let kroki;
  if (poziom === 3) {
    const zamiany = [a, b].filter((x) => x > m).map((x) => `${zapisMieszany(x, m).tekst} to ${x}/${m}`);
    kroki = `Zamieniamy liczby mieszane na ułamki: ${zamiany.join(', ')}. ${plus ? 'Dodajemy' : 'Odejmujemy'} liczniki: ${liczniki}, czyli ${s}/${m}.`;
  } else if (poziom === 2 && !plus) {
    kroki = `Liczba 1 to ${m}/${m}. Odejmujemy liczniki: ${liczniki}.`;
  } else {
    kroki = `Mianowniki są takie same, więc ${plus ? 'dodajemy' : 'odejmujemy'} tylko liczniki: ${liczniki}.`;
  }
  const calosci = s > m && s % m ? ` Wyłączamy całości: ${s}/${m} to ${wynik.tekst}.` : '';
  return {
    klucz: `kl4.dodawanie-ulamkow:${znak}:${plus ? [a, b].sort((x, y) => x - y) : [a, b]}:${m}`,
    tresc: `Oblicz: ${opis(a)} ${znak} ${opis(b)}. Nie skracaj ułamka.${dopisek}`,
    poprawna: wynik,
    dystraktory: trzyOdpowiedzi(los, u(s, m), kandydaci, (i) => inne(s + 1 + i)),
    omowienie: `${kroki}${calosci} Wynik: ${wynik.tekst}.`,
  };
});

const SLOWNIE = [null, ['jedną cyfrę', 'jedno zero'], ['dwie cyfry', 'dwa zera'], ['trzy cyfry', 'trzy zera']];

const zapisDziesietny = g('zapis-dziesietny', (los, poziom) => {
  const skala = 10 ** poziom;
  let l;
  // Poziom 1 ma zawsze część całkowitą.
  do l = los.calkowita(poziom === 1 ? 11 : 1, skala * (poziom === 1 ? 10 : 3) - 1);
  while (l % 10 === 0);
  const q = u(l, skala);
  const calosci = Math.floor(l / skala);
  const reszta = l % skala;
  if (los.liczba() < 0.5) {
    return {
      klucz: `kl4.na-dziesietny:${l}/${skala}`,
      tresc: `Zapisz ułamek ${l}/${skala} w postaci dziesiętnej.`,
      poprawna: dz(q),
      // Błędy w położeniu przecinka.
      dystraktory: trzyWymierne(los, q, [u(l, skala * 10), u(l * 10, skala), u(calosci * skala * 10 + reszta, skala * 10), u(l + skala, skala)]
        .map((x) => (poziom < 3 && miejscaPo(x) > 2 ? null : x)), u(1, skala), dz),
      omowienie: `W mianowniku ${skala === 10 ? 'jest' : 'są'} ${SLOWNIE[poziom][1]}, więc po przecinku ${poziom === 1 ? 'jest jedna cyfra' : `są ${SLOWNIE[poziom][0]}`}. ${l}/${skala} to ${dz(q)}.`,
    };
  }
  const pary = [
    calosci ? ulamkowy(calosci, reszta) : ulamkowy(l, skala * 10),
    calosci ? ulamkowy(reszta, skala) : null,
    ulamkowy(l, skala * 10),
    ulamkowy(calosci * skala * 10 + reszta, skala),
    ulamkowy(l * 10, skala),
  ].filter((x) => x && !x.tekst.endsWith('/1') && !(poziom < 3 && x.tekst.endsWith('/1000')));
  return {
    klucz: `kl4.na-zwykly:${l}/${skala}`,
    tresc: `Zapisz liczbę ${dz(q)} w postaci ułamka o mianowniku ${skala}.`,
    poprawna: zapis(l, skala),
    dystraktory: trzyOdpowiedzi(los, q, pary, (i) => ulamkowy(l + i, skala)),
    omowienie: `Liczba ${dz(q)} ma po przecinku ${SLOWNIE[poziom][0]}, więc mianownik to ${skala}. Licznik to wszystkie cyfry bez przecinka. ${dz(q)} to ${l}/${skala}.`,
  };
});

// Zapis z ustaloną liczbą cyfr po przecinku (dopisane zera).
export const zZerami = (q, miejsca) => {
  const [c, r = ''] = dz(q).split(',');
  return miejsca ? `${c},${r.padEnd(miejsca, '0')}` : c;
};
export const miejscaPo = (q) => (dz(q).split(',')[1] ?? '').length;

const porownywanieDziesietnych = g('porownywanie-dziesietnych', (los, poziom) => {
  const c = los.calkowita(0, 20);
  // Różna liczba cyfr po przecinku sprawdza rozumienie wartości pozycyjnej.
  const tysieczne = rozne(4, () => {
    const miejsca = los.calkowita(1, poziom);
    return c * 1000 + los.calkowita(1, 10 ** miejsca - 1) * 10 ** (3 - miejsca);
  });
  const liczby = tysieczne.map((t) => dz(u(t, 1000)));
  const rodzaj = los.wybierz(['największa', 'najmniejsza']);
  const posortowane = [...tysieczne].sort((a, b) => a - b);
  const dobra = dz(u(rodzaj === 'największa' ? posortowane[3] : posortowane[0], 1000));
  const cyfry = tysieczne.map((t) => miejscaPo(u(t, 1000)));
  const wstep = new Set(cyfry).size > 1
    ? `Dopisujemy zera, aby każda liczba miała tyle samo cyfr po przecinku: ${tysieczne.map((t) => zZerami(u(t, 1000), Math.max(...cyfry))).join('; ')}.`
    : 'Części całkowite są równe, więc porównujemy cyfry po przecinku.';
  return {
    klucz: `kl4.porownywanie-dziesietnych:${rodzaj}:${posortowane}`,
    tresc: `Która z liczb jest ${rodzaj}: ${liczby.join('; ')}?`,
    poprawna: dobra,
    dystraktory: liczby.filter((x) => x !== dobra),
    omowienie: `${wstep} Od najmniejszej: ${posortowane.map((t) => dz(u(t, 1000))).join(' < ')}. Odpowiedź: ${dobra}.`,
  };
});

const dzialaniaDziesietne = g('dzialania-dziesietne', (los, poziom) => {
  const losuj = (miejsca, max) => {
    let n;
    do n = los.calkowita(1, max * 10 ** miejsca);
    while (n % 10 === 0);
    return u(n, 10 ** miejsca);
  };
  // Poziom 3: różna liczba cyfr po przecinku (bez tysięcznych).
  const miejsca = poziom === 3 ? los.tasuj([1, 2]) : [poziom, poziom];
  let a = losuj(miejsca[0], poziom === 3 ? 90 : 20);
  let b = losuj(miejsca[1], poziom === 3 ? 90 : 20);
  const znak = los.wybierz(['+', '−']);
  const plus = znak === '+';
  if (!plus && a.porownaj(b) < 0) [a, b] = [b, a];
  const w = plus ? a.dodaj(b) : a.odejmij(b);
  const wspolne = Math.max(miejscaPo(a), miejscaPo(b));
  const rozneMiejsca = miejscaPo(a) !== miejscaPo(b);
  // Błąd wyrównania: cyfry dodawane "od prawej" bez względu na przecinek.
  let bezWyrownania = null;
  if (rozneMiejsca) {
    const cyfry = (x) => BigInt(dz(x).replace(',', '').replace(/ /g, ''));
    const s = plus ? cyfry(a) + cyfry(b) : cyfry(a) - cyfry(b);
    if (s > 0n) bezWyrownania = u(s, 10 ** wspolne);
  }
  const calosci = u(b.licznik / b.mianownik);
  const ulamek = b.odejmij(calosci);
  const posrednia = plus ? a.dodaj(calosci) : a.odejmij(calosci);
  const kroki = [];
  if (rozneMiejsca) kroki.push(`Dopisujemy zero, aby było tyle samo cyfr po przecinku: ${zZerami(a, wspolne)} i ${zZerami(b, wspolne)}.`);
  if (!calosci.rowny(0) && !ulamek.rowny(0)) {
    kroki.push(`Najpierw całości: ${dz(a)} ${znak} ${dz(calosci)} = ${dz(posrednia)}. Potem część po przecinku: ${dz(posrednia)} ${znak} ${dz(ulamek)} = ${dz(w)}.`);
  } else {
    kroki.push(`Ustawiamy przecinek pod przecinkiem i liczymy: ${dz(a)} ${znak} ${dz(b)} = ${dz(w)}.`);
  }
  return {
    klucz: `kl4.dzialania-dziesietne:${znak}:${(plus && a.porownaj(b) > 0 ? [b, a] : [a, b]).join(',')}`,
    tresc: `Oblicz: ${dz(a)} ${znak} ${dz(b)}.`,
    poprawna: dz(w),
    dystraktory: trzyWymierne(los, w, [bezWyrownania, w.dodaj(1), w.odejmij(1), w.dodaj(u(1, 10)), w.odejmij(u(1, 10)), w.pomnoz(10)], u(1, poziom === 1 ? 10 : 100), dz),
    omowienie: kroki.join(' '),
  };
});

export default [
  czescCalosci,
  iloraz,
  skracanieRozszerzanie,
  liczbyMieszane,
  porownywanie,
  dodawanie,
  zapisDziesietny,
  porownywanieDziesietnych,
  dzialaniaDziesietne,
];
