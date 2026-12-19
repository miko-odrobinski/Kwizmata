// Klasa VI – procenty. Zakres obowiązkowy (pp2017 XII): 100%, 50%, 25%, 10%, 1%
// jako części całości oraz 50%, 20% i 10% wielkości w praktyce.
// Inne procenty, obniżki, podwyżki i szukanie całości to rozszerzenie.

import { generator, lb, u, trzy, formy, zJednostka } from './pomoc.js';
import { zTalii } from './talia5.js';

const g = (nazwa, typy, zbuduj) => generator(`kl6.procenty.${nazwa}`, 'procenty', `kl6.${nazwa}`, zTalii(typy, zbuduj));
const procent = (p) => `${p}%`;

// --- Procent jako część całości ---

const CZESCI = [[100, 1], [50, 2], [25, 4], [10, 10], [1, 100]];
const OPIS = { 100: 'cała wielkość', 50: 'połowa', 25: 'ćwierć', 10: 'jedna dziesiąta', 1: 'jedna setna' };

const trzyProcenty = (los, w, bledy) => trzy(los, w, bledy, procent, { min: 0, dobre: (x) => x <= 100, krok: 5 });

const ZADANE_CZESCI = [['Pomalowano', 'płotu'], ['Przeczytano', 'książki'], ['Skoszono', 'łąki'], ['Zaorano', 'pola'], ['Odśnieżono', 'chodnika'], ['Pokonano', 'trasy']];

const procentJakoCzesc = g('procent-jako-czesc', [['ulamek', 'na-procent', 'reszta', 'kratki'], ['na-procent', 'ile', 'kratki', 'reszta'], ['kratki', 'ile', 'dwie-czesci']], (los, poziom, typ) => {
  // Kratek musi być co najmniej dwie na każdą część, więc bez całości (100%).
  const czesci = poziom === 1 ? CZESCI.slice(0, 4) : CZESCI.slice(1);
  const [p, m] = los.wybierz(typ === 'kratki' ? czesci.filter(([, x]) => x > 1) : czesci);
  if (typ === 'ulamek') {
    const dobra = m === 1 ? '1' : `1/${m}`;
    return {
      klucz: `kl6.procent-jako-czesc:ulamek:${p}`,
      tresc: `Jaką częścią całości jest ${p}% tej całości?`,
      poprawna: dobra,
      dystraktory: los.tasuj(['1', '1/2', '1/4', '1/10', '1/100', `1/${p === 1 ? 1000 : p}`].filter((x, i, t) => x !== dobra && t.indexOf(x) === i)).slice(0, 3),
      omowienie: `Procent to setna część: ${p}% = ${p}/100, czyli ${OPIS[p]}. Odpowiedź: ${dobra}.`,
    };
  }
  if (typ === 'na-procent') {
    const nazwa = m === 1 ? 'Całość' : `${u(1, m)} całości`;
    return {
      klucz: `kl6.procent-jako-czesc:na-procent:${m}`,
      tresc: `${nazwa} to ile procent?`,
      poprawna: procent(p),
      dystraktory: trzyProcenty(los, p, [m, 100 - p, 2 * p, 1, 10, 25, 50, 100]),
      omowienie: `Cała wielkość to 100%. ${m > 1 ? `Jedna z ${m} równych części to 100 : ${m} = ${p}, czyli ${p}% całości. ` : ''}Odpowiedź: ${p}%.`,
    };
  }
  if (typ === 'reszta') {
    const [q] = los.wybierz(CZESCI.slice(1));
    const w = 100 - q;
    const [kto, co] = los.wybierz(ZADANE_CZESCI);
    return {
      klucz: `kl6.procent-jako-czesc:reszta:${co}:${q}`,
      tresc: `${kto} ${q}% ${co}. Jaki procent ${co} jeszcze został?`,
      poprawna: procent(w),
      dystraktory: trzyProcenty(los, w, [q, 100, w - 10, w + 10]),
      omowienie: `Całość to 100%, więc zostało 100% − ${q}% = ${w}%. Odpowiedź: ${w}%.`,
    };
  }
  // Figura z kratek i kosz owoców mają liczbę elementów, którą można sobie wyobrazić.
  const gora = [40, 200, 400][poziom - 1];
  const limit = typ === 'ile' ? Math.min(gora, 200) : gora;
  // Przy 1% całość to kilka pełnych setek, także na poziomie 1.
  const n = m * los.calkowita(m === 100 ? 1 : 2, Math.max(2, Math.floor(limit / m)));
  const czesc = n / m;
  if (typ === 'ile') {
    const w = p;
    return {
      klucz: `kl6.procent-jako-czesc:ile:${n}:${czesc}`,
      tresc: `W koszu było ${n} ${formy(n, 'owoc', 'owoce', 'owoców')}, a wśród nich ${czesc} ${formy(czesc, 'gruszka', 'gruszki', 'gruszek')}. Jaki procent wszystkich owoców stanowiły gruszki?`,
      poprawna: procent(w),
      // Błąd: liczba sztuk albo mianownik ułamka wzięte za procent.
      dystraktory: trzyProcenty(los, w, [czesc, m, 100 - w, 1, 10, 25, 50]),
      omowienie: `Gruszki to ${czesc} z ${n}, a ${n} : ${czesc} = ${m}. To ${OPIS[p]} wszystkich owoców, czyli ${w}%. Odpowiedź: ${w}%.`,
    };
  }
  if (typ === 'kratki') {
    const w = p;
    const wiersze = los.liczba() < 0.5;
    return {
      klucz: `kl6.procent-jako-czesc:kratki:${wiersze ? 'wolne' : 'zamalowane'}:${n}:${czesc}`,
      tresc: `Figurę podzielono na ${n} ${formy(n, 'równą kratkę', 'równe kratki', 'równych kratek')} i zamalowano ${czesc} z nich. Jaki procent figury ${wiersze ? 'pozostał niezamalowany' : 'zamalowano'}?`,
      poprawna: procent(wiersze ? 100 - w : w),
      dystraktory: trzyProcenty(los, wiersze ? 100 - w : w, [wiersze ? w : 100 - w, wiersze ? n - czesc : czesc, m, 25, 50]),
      omowienie: `Zamalowano ${czesc} z ${n} kratek, czyli ${OPIS[p]} figury: ${w}%. ${wiersze ? `Niezamalowane jest 100% − ${w}% = ${100 - w}%. Odpowiedź: ${100 - w}%.` : `Odpowiedź: ${w}%.`}`,
    };
  }
  const [a, b] = los.tasuj([50, 25, 10, 1]).slice(0, 2);
  const w = 100 - a - b;
  return {
    klucz: `kl6.procent-jako-czesc:dwie-czesci:${[a, b].sort((x, y) => x - y)}`,
    tresc: `Rano sprzedano ${a}% bochenków chleba, a po południu jeszcze ${b}% wszystkich bochenków. Jaki procent bochenków został?`,
    poprawna: procent(w),
    dystraktory: trzyProcenty(los, w, [a + b, 100 - a, 100 - b, w + 5]),
    omowienie: `Obie części dotyczą tej samej całości. Sprzedano ${a}% + ${b}% = ${a + b}%, więc zostało 100% − ${a + b}% = ${w}%. Odpowiedź: ${w}%.`,
  };
});

// --- 50%, 20% i 10% wielkości ---

// "zakresy" to liczba dziesiątek dla poziomów 1–3, dobrana do kontekstu.
const KONTEKSTY = [
  { nazwa: 'klasa', zakresy: [[10, 30], [20, 60], [30, 90]], tresc: (n, p) => `W szkole jest ${n} uczniów, a ${p}% z nich dojeżdża autobusem.`, czesc: 'Ilu uczniów dojeżdża autobusem?', reszta: 'Ilu uczniów nie dojeżdża autobusem?', jedn: 'uczniów' },
  { nazwa: 'droga', zakresy: [[2, 8], [4, 12], [6, 20]], tresc: (n, p) => `Rajd rowerowy ma trasę długości ${n} km. Uczestnicy przejechali już ${p}% trasy.`, czesc: 'Ile kilometrów przejechali?', reszta: 'Ile kilometrów zostało?', jedn: 'km' },
  { nazwa: 'pieniadze', zakresy: [[2, 10], [5, 25], [10, 40]], tresc: (n, p) => `Zosia miała ${n} zł i wydała ${p}% tej kwoty.`, czesc: 'Ile złotych wydała?', reszta: 'Ile złotych jej zostało?', jedn: 'zł' },
  { nazwa: 'masa', zakresy: [[20, 50], [25, 75], [30, 100]], tresc: (n, p) => `Mieszanka śniadaniowa waży ${n} g, a ${p}% jej masy to orzechy.`, czesc: 'Ile gramów ważą orzechy?', reszta: 'Ile gramów waży reszta mieszanki?', jedn: 'g' },
];

const DZIELNIK = { 50: 2, 20: 5, 10: 10 };
const sposob = (p, n) => {
  if (p === 50) return `50% to połowa: ${n} : 2 = ${n / 2}`;
  if (p === 10) return `10% to jedna dziesiąta: ${n} : 10 = ${n / 10}`;
  return `10% to ${n} : 10 = ${n / 10}, a 20% to dwa razy tyle: 2 · ${n / 10} = ${n / 5}`;
};
const wartosc = (p, n) => n / DZIELNIK[p];

const procentWielkosci = g('procent-wielkosci', [['oblicz', 'czesc', 'reszta'], ['czesc', 'reszta', 'porownaj'], ['reszta', 'porownaj', 'po-kolei']], (los, poziom, typ) => {
  const p = los.wybierz([50, 20, 10]);
  const n = 10 * los.calkowita(...[[2, 20], [8, 60], [20, 150]][poziom - 1]);
  const w = wartosc(p, n);
  if (typ === 'oblicz') {
    return {
      klucz: `kl6.procent-wielkosci:oblicz:${p}:${n}`,
      tresc: `Ile to jest ${p}% liczby ${n}?`,
      poprawna: w,
      // Błąd: odjęta liczba procentów albo dzielenie przez nią.
      dystraktory: trzy(los, w, [n - p, Math.round(n / p), n - w, p, w * 10, w + 10]),
      omowienie: `${sposob(p, n)}. Odpowiedź: ${w}.`,
    };
  }
  if (typ === 'czesc' || typ === 'reszta') {
    const k = los.wybierz(KONTEKSTY);
    const reszta = typ === 'reszta';
    const calosc = 10 * los.calkowita(...k.zakresy[poziom - 1]);
    const czesc = wartosc(p, calosc);
    const wynik = reszta ? calosc - czesc : czesc;
    const format = (x) => zJednostka(x, k.jedn);
    return {
      klucz: `kl6.procent-wielkosci:${typ}:${k.nazwa}:${p}:${calosc}`,
      tresc: `${k.tresc(calosc, p)} ${reszta ? k.reszta : k.czesc}`,
      poprawna: format(wynik),
      dystraktory: trzy(los, wynik, [reszta ? czesc : calosc - czesc, reszta ? calosc - p : p, Math.round(calosc / p), wynik + 10, wynik - 10], format),
      omowienie: `${sposob(p, calosc)}. ${reszta ? `Od całości odejmujemy tę część: ${calosc} − ${czesc} = ${wynik}. ` : ''}Odpowiedź: ${wynik} ${k.jedn}.`,
    };
  }
  if (typ === 'porownaj') {
    const q = los.wybierz([50, 20, 10].filter((x) => x !== p));
    const b = 10 * los.calkowita(8, 120);
    const v = wartosc(q, b);
    if (v === w) return null;
    const r = Math.abs(w - v);
    return {
      klucz: `kl6.procent-wielkosci:porownaj:${[`${p}z${n}`, `${q}z${b}`].sort()}`,
      tresc: `O ile różnią się liczby: ${p}% liczby ${n} oraz ${q}% liczby ${b}?`,
      poprawna: r,
      dystraktory: trzy(los, r, [Math.abs(n - b), w + v, Math.abs(p - q), r + 10, r - 1]),
      omowienie: `Pierwsza liczba: ${sposob(p, n)}. Druga: ${sposob(q, b)}. Różnica: ${Math.max(w, v)} − ${Math.min(w, v)} = ${r}. Odpowiedź: ${r}.`,
    };
  }
  // Druga część liczona od tego, co zostało.
  const q = los.wybierz([50, 20, 10]);
  const start = 100 * los.calkowita(2, 20);
  const pierwsza = wartosc(p, start);
  const po = start - pierwsza;
  const druga = wartosc(q, po);
  const k = po - druga;
  const format = (x) => zJednostka(x, 'l');
  return {
    klucz: `kl6.procent-wielkosci:po-kolei:${p}:${q}:${start}`,
    tresc: `W zbiorniku było ${lb(start)} l wody. Najpierw zużyto ${p}% wody, a potem ${q}% tego, co zostało. Ile litrów wody jest teraz w zbiorniku?`,
    poprawna: format(k),
    dystraktory: trzy(los, k, [start - pierwsza - wartosc(q, start), po, start - wartosc(q, start), druga, k + 10], format),
    omowienie: `Po pierwszym zużyciu: ${lb(start)} − ${lb(pierwsza)} = ${lb(po)} l. Potem ubywa ${q}% z ${lb(po)} l, czyli ${lb(druga)} l. Zostaje ${lb(po)} − ${lb(druga)} = ${lb(k)} l. Odpowiedź: ${lb(k)} l.`,
  };
});

// --- Rozszerzenie: inne procenty, obniżki i podwyżki ---

// Towar, dopełniacz i cena w setkach złotych.
const TOWARY = [['Plecak', 'plecaka', [1, 3]], ['Sweter', 'swetra', [1, 3]], ['Rower', 'roweru', [6, 25]], ['Namiot', 'namiotu', [3, 9]]];
const ZBIORY = [
  ['biblioteka', (n, p) => `W bibliotece jest ${n} książek, a ${p}% z nich to powieści. Ile jest powieści?`],
  ['sad', (n, p) => `W sadzie rośnie ${n} drzew, a ${p}% z nich to jabłonie. Ile jest jabłoni?`],
  ['stadion', (n, p) => `Na stadionie jest ${n} miejsc, a ${p}% z nich znajduje się pod dachem. Ile miejsc jest pod dachem?`],
];
const zl = (x) => zJednostka(x, 'zł');
// p% liczby podzielnej przez 100.
const z = (p, n) => (p * n) / 100;
const przezProcent = (p, n) => `1% to ${lb(n)} : 100 = ${n / 100}, więc ${p}% to ${p} · ${n / 100} = ${z(p, n)}`;

const inneProcenty = g('inne-procenty', [['inny', 'rabat', 'podwyzka'], ['rabat', 'podwyzka', 'calosc'], ['calosc', 'przed', 'dwie', 'jaki']], (los, poziom, typ) => {
  const p = los.wybierz([[5, 15, 30, 40], [12, 15, 35, 45, 60], [8, 12, 24, 35, 65]][poziom - 1]);
  const [towar, towaru, setki] = los.wybierz(TOWARY);
  const towarowe = !['inny', 'calosc'].includes(typ);
  const n = 100 * los.calkowita(...(towarowe ? setki : [[1, 6], [2, 12], [3, 25]][poziom - 1]));
  const w = z(p, n);
  if (typ === 'inny') {
    const [zbior, opis] = los.wybierz(ZBIORY);
    return {
      klucz: `kl6.inne-procenty:inny:${zbior}:${p}:${n}`,
      tresc: opis(n, p),
      poprawna: w,
      dystraktory: trzy(los, w, [n - p, w * 10, n - w, z(p + 5, n), w + n / 100]),
      omowienie: `${przezProcent(p, n)}. Odpowiedź: ${w}.`,
    };
  }
  if (typ === 'rabat' || typ === 'podwyzka') {
    const rabat = typ === 'rabat';
    const cena = rabat ? n - w : n + w;
    return {
      klucz: `kl6.inne-procenty:${typ}:${towar}:${p}:${n}`,
      tresc: `${towar} kosztował ${lb(n)} zł. Cenę ${rabat ? 'obniżono' : 'podniesiono'} o ${p}%. Ile kosztuje po ${rabat ? 'obniżce' : 'podwyżce'}?`,
      poprawna: zl(cena),
      // Błąd: procenty odjęte lub dodane jak złote.
      dystraktory: trzy(los, cena, [rabat ? n - p : n + p, w, rabat ? n + w : n - w, cena + 10, cena - 10], zl),
      omowienie: `${przezProcent(p, n)} zł. Nowa cena: ${lb(n)} ${rabat ? '−' : '+'} ${w} = ${lb(cena)} zł. Odpowiedź: ${lb(cena)} zł.`,
    };
  }
  if (typ === 'calosc') {
    return {
      klucz: `kl6.inne-procenty:calosc:${p}:${w}`,
      tresc: `${p}% pewnej liczby to ${w}. Jaka to liczba?`,
      poprawna: n,
      // Błąd: procent z podanej wartości zamiast całości.
      dystraktory: trzy(los, n, [Math.round(z(p, w)), w * p, w + p, w * 10, n + 100, n - 100]),
      omowienie: `1% tej liczby to ${w} : ${p} = ${n / 100}. Cała liczba to 100%, czyli 100 · ${n / 100} = ${lb(n)}. Odpowiedź: ${n}.`,
    };
  }
  if (typ === 'przed') {
    const cena = n - w;
    return {
      klucz: `kl6.inne-procenty:przed:${towar}:${p}:${cena}`,
      tresc: `Po obniżce o ${p}% cena ${towaru} wynosi ${lb(cena)} zł. Ile wynosiła przed obniżką?`,
      poprawna: zl(n),
      // Błąd: procent doliczony do ceny po obniżce.
      dystraktory: trzy(los, n, [Math.round(cena + z(p, cena)), cena + p, cena + w / 2, n + 100, n - 50], zl),
      omowienie: `Po obniżce zostało 100% − ${p}% = ${100 - p}% dawnej ceny. 1% to ${lb(cena)} : ${100 - p} = ${n / 100} zł, więc 100% to ${lb(n)} zł. Odpowiedź: ${lb(n)} zł.`,
    };
  }
  if (typ === 'dwie') {
    const [a, b] = [los.wybierz([10, 20, 30, 50]), los.wybierz([10, 20, 30, 50])];
    const po = n + z(a, n);
    const cena = po - z(b, po);
    return {
      klucz: `kl6.inne-procenty:dwie:${towar}:${a}:${b}:${n}`,
      tresc: `${towar} kosztował ${lb(n)} zł. Najpierw cenę podniesiono o ${a}%, a potem nową cenę obniżono o ${b}%. Ile kosztuje po obu zmianach?`,
      poprawna: zl(cena),
      // Błąd: obie zmiany liczone od ceny początkowej.
      dystraktory: trzy(los, cena, [n + z(a, n) - z(b, n), po, n, n - z(b, n), cena + 10], zl),
      omowienie: `Po podwyżce: ${lb(n)} + ${lb(z(a, n))} = ${lb(po)} zł. Obniżkę liczymy od nowej ceny: ${b}% z ${lb(po)} zł to ${lb(z(b, po))} zł. Po obniżce: ${lb(po)} − ${lb(z(b, po))} = ${lb(cena)} zł. Odpowiedź: ${lb(cena)} zł.`,
    };
  }
  const cena = n - w;
  return {
    klucz: `kl6.inne-procenty:jaki:${towar}:${n}:${cena}`,
    tresc: `${towar} kosztował ${lb(n)} zł, a teraz kosztuje ${lb(cena)} zł. O ile procent obniżono cenę?`,
    poprawna: procent(p),
    // Błędy: złote wzięte za procenty albo obniżka porównana z nową ceną.
    dystraktory: trzy(los, p, [w, Math.round((w * 100) / cena), 100 - p, p + 5, p - 5], procent),
    omowienie: `Obniżka to ${lb(n)} − ${lb(cena)} = ${w} zł. Porównujemy ją z ceną przed obniżką: 1% to ${n / 100} zł, a ${w} : ${n / 100} = ${p}. Odpowiedź: ${p}%.`,
  };
});

export default [procentJakoCzesc, procentWielkosci, inneProcenty];
