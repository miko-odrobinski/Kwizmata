// Klasa VII – potęgi o podstawach wymiernych i notacja wykładnicza.

import { generator, u, dz, lb, formy, trzyZPuli } from './pomoc.js';
import { nieskracalny } from './ulamki.js';
import { zTalii } from './talia5.js';
import { zw, dzs, naw, wykl, potega, potegaQ, podstawa, odp, odpQ, trzyRozne, trzyLiczby } from './pomoc7.js';

const g = (nazwa, typy, zbuduj) => generator(`kl7.potegi.${nazwa}`, 'potegi', `kl7.${nazwa}`, zTalii(typy, zbuduj));

// Podstawa potęgi: [wartość, zapis]. Poziom 1 – naturalne, dalej ujemne i ułamki.
function losujPodstawe(los, poziom) {
  const rodzaj = poziom === 1 ? 'n' : los.wybierz(poziom === 2 ? ['n', 'u', 'z'] : ['u', 'z', 'd']);
  if (rodzaj === 'n') {
    const a = los.calkowita(2, 13);
    return [u(a), `${a}`];
  }
  if (rodzaj === 'u') {
    const a = u(-los.calkowita(2, 9));
    return [a, zw(a)];
  }
  if (rodzaj === 'd') {
    const a = u(los.liczba() < 0.5 ? -los.calkowita(2, 9) : los.calkowita(2, 9), 10);
    return [a, dzs(a)];
  }
  const [l, m] = nieskracalny(los, 2, 7);
  const a = u(los.liczba() < 0.5 ? -l : l, m);
  return [a, zw(a)];
}

// Odpowiedź w postaci potęgi; równe wartości to ta sama odpowiedź.
const jakoPotega = ([a, zapis], n) => (n >= 1 ? odp(potega(zapis, n), potegaQ(a, n)) : null);
const trzyPotegi = (los, dobra, kandydaci, b, n) => trzyRozne(los, dobra, kandydaci, (i) => jakoPotega(b, n + i + 1));
// Wykładniki są dodatnie, więc dystraktory też.
const trzyWykladniki = (los, w, kandydaci) => trzyRozne(los, odpQ(u(w)),
  kandydaci.filter((k) => k > 0).map((k) => odpQ(u(k))), (i) => odpQ(u(w + i)));
const iloczyn = (zapis, n) => Array(n).fill(podstawa(zapis)).join(' · ');
const razy = (n) => `${n} ${formy(n, 'raz', 'razy', 'razy')}`;

// --- Iloczyn jednakowych czynników ---

const zapisPotegi = g('potega-zapis', [
  ['zapisz', 'rozpisz', 'wartosc'],
  ['zapisz', 'rozpisz', 'wartosc', 'znak'],
  ['zapisz', 'dwie-podstawy', 'suma-poteg', 'znak'],
], (los, poziom, typ) => {
  const b = losujPodstawe(los, poziom);
  const [a, zapis] = b;
  const n = los.calkowita(3, poziom === 1 ? 6 : 7);
  if (typ === 'zapisz') {
    const dobra = jakoPotega(b, n);
    return {
      klucz: `kl7.potega-zapis:zapisz:${a}:${n}`,
      tresc: `Zapisz w postaci potęgi: ${iloczyn(zapis, n)}.`,
      poprawna: dobra,
      // Błędy: iloczyn zamiast potęgi, zamiana podstawy z wykładnikiem, zgubiony nawias.
      dystraktory: trzyPotegi(los, dobra, [odp(`${podstawa(zapis)} · ${n}`, a.pomnoz(n)), jakoPotega(b, n - 1),
        zapis.startsWith('−') ? odp(`−${potega(zapis.slice(1), n)}`, potegaQ(a.przeciwny(), n).przeciwny()) : jakoPotega([u(n), `${n}`], Number(a.licznik) > 0 && a.mianownik === 1n ? Number(a.licznik) : 2),
        jakoPotega(b, n + 1)], b, n),
      omowienie: `Czynnik ${zapis} powtarza się ${razy(n)}. Jest on podstawą potęgi, a liczba czynników to wykładnik. Odpowiedź: ${potega(zapis, n)}.`,
    };
  }
  if (typ === 'rozpisz') {
    const dobra = odp(iloczyn(zapis, n), potegaQ(a, n));
    return {
      klucz: `kl7.potega-zapis:rozpisz:${a}:${n}`,
      tresc: `Który iloczyn jest równy potędze ${potega(zapis, n)}?`,
      poprawna: dobra,
      dystraktory: trzyRozne(los, dobra, [
        odp(`${podstawa(zapis)} · ${n}`, a.pomnoz(n)),
        odp(iloczyn(zapis, n - 1), potegaQ(a, n - 1)),
        odp(iloczyn(zapis, n + 1), potegaQ(a, n + 1)),
        odp(Array(Math.min(n, 4)).fill(n).join(' · '), `n${n}`),
      ], (i) => odp(iloczyn(zapis, n + i + 1), potegaQ(a, n + i + 1))),
      omowienie: `Wykładnik ${n} mówi, ile razy podstawa ${zapis} występuje jako czynnik: ${potega(zapis, n)} = ${iloczyn(zapis, n)}.`,
    };
  }
  if (typ === 'wartosc') {
    const k = los.calkowita(2, a.mianownik === 1n && Math.abs(Number(a.licznik)) <= 5 ? 4 : 3);
    const bezNawiasu = poziom === 2 && a.mianownik === 1n && a.porownaj(0) < 0 && los.liczba() < 0.5;
    const w = bezNawiasu ? potegaQ(a.przeciwny(), k).przeciwny() : potegaQ(a, k);
    const wyrazenie = bezNawiasu ? `−${zapis.slice(1)}${wykl(k)}` : potega(zapis, k);
    return {
      klucz: `kl7.potega-zapis:wartosc:${a}:${k}:${bezNawiasu}`,
      tresc: `Oblicz: ${wyrazenie}.`,
      poprawna: odpQ(w),
      dystraktory: trzyLiczby(los, w, [a.pomnoz(k), w.przeciwny(), potegaQ(a, k - 1), potegaQ(a, k + 1)], u(1, Number(w.mianownik))),
      omowienie: bezNawiasu
        ? `Bez nawiasu potęgujemy tylko liczbę ${zapis.slice(1)}, a minus zostaje przed wynikiem: ${wyrazenie} = −(${iloczyn(zapis.slice(1), k)}) = ${zw(w)}.`
        : `Potęga to iloczyn jednakowych czynników: ${wyrazenie} = ${iloczyn(zapis, k)} = ${zw(w)}.`,
    };
  }
  if (typ === 'znak') {
    // Dokładnie jedna liczba ma inny znak niż pozostałe.
    const ujemna = los.liczba() < 0.5;
    const [p, q, r, s] = los.tasuj([2, 3, 4, 5, 6, 7, 8, 9]);
    const nieparzysta = () => los.wybierz([3, 5, 7]);
    const parzysta = () => los.wybierz([2, 4, 6]);
    const ujemne = [[`(−${p})${wykl(nieparzysta())}`], [`−${q}${wykl(parzysta())}`], [`−${r}${wykl(nieparzysta())}`]];
    const dodatnie = [[`(−${p})${wykl(parzysta())}`], [`${q}${wykl(nieparzysta())}`], [`−(−${r})${wykl(nieparzysta())}`], [`(−${s}/${s + 1})${wykl(parzysta())}`]];
    const dobra = los.wybierz(ujemna ? ujemne : dodatnie)[0];
    const zle = los.tasuj(ujemna ? dodatnie : ujemne).slice(0, 3).map(([t]) => t);
    return {
      klucz: `kl7.potega-zapis:znak:${ujemna}:${[dobra, ...zle].sort()}`,
      tresc: `Która z liczb: ${los.tasuj([dobra, ...zle]).join('; ')} jest ${ujemna ? 'ujemna' : 'dodatnia'}?`,
      poprawna: dobra,
      dystraktory: zle,
      omowienie: `Liczba ujemna w nawiasie podniesiona do potęgi parzystej daje wynik dodatni, a do nieparzystej – ujemny. Minus przed potęgą (poza nawiasem) zmienia znak wyniku na przeciwny. Odpowiedź: ${dobra}.`,
    };
  }
  if (typ === 'dwie-podstawy') {
    const [p, q] = los.tasuj([2, 3, 5, 7, 11]);
    const m = los.calkowita(2, 4);
    const k = los.calkowita(2, 4);
    const czynniki = los.tasuj([...Array(m).fill(p), ...Array(k).fill(q)]);
    const para = (x, i, y, j) => odp(`${x}${wykl(i)} · ${y}${wykl(j)}`, u(BigInt(x) ** BigInt(i) * BigInt(y) ** BigInt(j)));
    const dobra = para(p, m, q, k);
    return {
      klucz: `kl7.potega-zapis:dwie-podstawy:${p}^${m}:${q}^${k}`,
      tresc: `Zapisz iloczyn ${czynniki.join(' · ')} z użyciem potęg.`,
      poprawna: dobra,
      dystraktory: trzyRozne(los, dobra, [odp(`${p * q}${wykl(m + k)}`, u(BigInt(p * q) ** BigInt(m + k))), para(p, k + 1, q, m), para(p, m + 1, q, k), para(p, m, q, k + 1), para(p, m - 1, q, k)]),
      omowienie: `Grupujemy jednakowe czynniki: ${p} występuje ${razy(m)}, a ${q} – ${razy(k)}. Odpowiedź: ${dobra.tekst}.`,
    };
  }
  // Suma jednakowych potęg jako jedna potęga.
  const c = los.wybierz([2, 3, 4, 5]);
  const k = los.calkowita(3, 12);
  const baza = [u(c), `${c}`];
  const dobra = jakoPotega(baza, k + 1);
  const skladniki = Array(c).fill(`${c}${wykl(k)}`).join(' + ');
  return {
    klucz: `kl7.potega-zapis:suma-poteg:${c}:${k}`,
    tresc: `Zapisz sumę ${skladniki} w postaci jednej potęgi.`,
    poprawna: dobra,
    dystraktory: trzyPotegi(los, dobra, [jakoPotega(baza, k * c), jakoPotega([u(c * c), `${c * c}`], k), jakoPotega(baza, k + c), jakoPotega(baza, k)], baza, k),
    omowienie: `Dodajemy ${c} jednakowe składniki, więc suma to ${c} · ${c}${wykl(k)}. Liczba ${c} jest jeszcze jednym czynnikiem równym podstawie: ${c}${wykl(1)} · ${c}${wykl(k)} = ${c}${wykl(k + 1)}.`,
  };
});

// --- Mnożenie i dzielenie potęg ---

const dzialaniaPoteg = g('potegi-dzialania', [
  ['iloczyn', 'iloraz', 'brak'],
  ['iloczyn', 'iloraz', 'brak', 'podstawy-iloczyn', 'podstawy-iloraz'],
  ['lancuch', 'wartosc', 'porownaj', 'podstawy-iloczyn'],
], (los, poziom, typ) => {
  const b = losujPodstawe(los, poziom);
  const [a, zapis] = b;
  const n = los.calkowita(2, 4 + poziom);
  const m = n + los.calkowita(1, 3 + poziom);
  if (typ === 'iloczyn' || typ === 'iloraz') {
    const mnoz = typ === 'iloczyn';
    const w = mnoz ? m + n : m - n;
    const dobra = jakoPotega(b, w);
    return {
      klucz: `kl7.potegi-dzialania:${typ}:${a}:${m}:${n}`,
      tresc: `Zapisz w postaci jednej potęgi: ${potega(zapis, m)} ${mnoz ? '·' : ':'} ${potega(zapis, n)}.`,
      poprawna: dobra,
      dystraktory: trzyPotegi(los, dobra, [jakoPotega(b, mnoz ? m * n : Math.round(m / n)), jakoPotega(b, mnoz ? m - n : m + n),
        a.mianownik === 1n && a.porownaj(0) > 0 ? jakoPotega([a.pomnoz(a), zw(a.pomnoz(a))], w) : jakoPotega([a.przeciwny(), zw(a.przeciwny())], w)], b, w),
      omowienie: `Przy ${mnoz ? 'mnożeniu' : 'dzieleniu'} potęg o tej samej podstawie podstawa się nie zmienia, a wykładniki ${mnoz ? 'dodajemy' : 'odejmujemy'}: ${m} ${mnoz ? '+' : '−'} ${n} = ${w}. Odpowiedź: ${potega(zapis, w)}.`,
    };
  }
  if (typ === 'brak') {
    const mnoz = los.liczba() < 0.5;
    const wynik = mnoz ? m + n : m - n;
    return {
      klucz: `kl7.potegi-dzialania:brak:${a}:${m}:${n}:${mnoz}`,
      tresc: `Jaki wykładnik należy wpisać w miejsce k, aby zachodziła równość ${potega(zapis, m)} ${mnoz ? '·' : ':'} ${podstawa(zapis)}ᵏ = ${potega(zapis, wynik)}?`,
      poprawna: odpQ(u(n)),
      dystraktory: trzyWykladniki(los, n, [mnoz ? wynik + m : m + wynik, wynik, m, n + 1]),
      omowienie: `Wykładniki przy ${mnoz ? 'mnożeniu dodajemy' : 'dzieleniu odejmujemy'}, więc ${m} ${mnoz ? '+' : '−'} k = ${wynik}, czyli k = ${n}.`,
    };
  }
  if (typ === 'podstawy-iloczyn' || typ === 'podstawy-iloraz') {
    const mnoz = typ === 'podstawy-iloczyn';
    const k = los.calkowita(3, 4 + poziom * 2);
    const x = u(los.calkowita(2, 9));
    let c = los.calkowita(2, 6);
    const y = u(poziom > 1 && los.liczba() < 0.5 ? -c : c);
    c = Number(y.licznik);
    const lewa = mnoz ? x : x.pomnoz(y);
    const w = mnoz ? x.pomnoz(y) : x;
    const podst = [w, zw(w)];
    const dobra = jakoPotega(podst, k);
    return {
      klucz: `kl7.potegi-dzialania:${typ}:${lewa}:${y}:${k}`,
      tresc: `Zapisz w postaci jednej potęgi: ${potega(zw(lewa), k)} ${mnoz ? '·' : ':'} ${potega(zw(y), k)}.`,
      poprawna: dobra,
      dystraktory: trzyPotegi(los, dobra, [jakoPotega(podst, 2 * k), jakoPotega(podst, k * k),
        jakoPotega(mnoz ? [x.dodaj(y), zw(x.dodaj(y))] : [lewa.odejmij(y), zw(lewa.odejmij(y))], k), jakoPotega([w.przeciwny(), zw(w.przeciwny())], k)], podst, k),
      omowienie: `Potęgi mają równe wykładniki, więc ${mnoz ? 'mnożymy' : 'dzielimy'} podstawy, a wykładnik zostaje: (${zw(lewa)} ${mnoz ? '·' : ':'} ${naw(zw(y))})${wykl(k)} = ${potega(zw(w), k)}. Odpowiedź: ${potega(zw(w), k)}.`,
    };
  }
  if (typ === 'lancuch') {
    const k = los.calkowita(2, m + n - 2);
    const w = m + n - k;
    const dobra = jakoPotega(b, w);
    return {
      klucz: `kl7.potegi-dzialania:lancuch:${a}:${m}:${n}:${k}`,
      tresc: `Zapisz w postaci jednej potęgi: ${potega(zapis, m)} · ${potega(zapis, n)} : ${potega(zapis, k)}.`,
      poprawna: dobra,
      dystraktory: trzyPotegi(los, dobra, [jakoPotega(b, m + n + k), jakoPotega(b, m * n - k), jakoPotega(b, Math.round((m * n) / k)), jakoPotega(b, w - 1)], b, w),
      omowienie: `Działamy od lewej: przy mnożeniu dodajemy wykładniki, przy dzieleniu odejmujemy: ${m} + ${n} − ${k} = ${w}. Odpowiedź: ${potega(zapis, w)}.`,
    };
  }
  if (typ === 'wartosc') {
    // Równe wykładniki i podstawy, których iloczyn to 10, 100 lub 1.
    const [x, y, il] = los.wybierz([[u(2), u(5), 10], [u(4), u(25), 100], [u(5, 2), u(2, 5), 1], [u(8), u(125), 1000], [u(1, 5), u(5), 1], [u(-2), u(5), -10], [u(-1, 2), u(-2), 1], [u(3, 4), u(4, 3), 1], [u(20), u(5), 100], [u(-4), u(1, 4), -1]]);
    const k = los.calkowita(3, 6);
    const w = potegaQ(u(il), k);
    return {
      klucz: `kl7.potegi-dzialania:wartosc:${x}:${y}:${k}`,
      tresc: `Oblicz: ${potega(zw(x), k)} · ${potega(zw(y), k)}.`,
      poprawna: odpQ(w),
      dystraktory: trzyLiczby(los, w, [potegaQ(u(il), 2 * k), u(il * k), w.przeciwny(), w.pomnoz(k)]),
      omowienie: `Wykładniki są równe, więc najpierw mnożymy podstawy: ${zw(x)} · ${naw(zw(y))} = ${zw(u(il))}. Potem potęgujemy: ${potega(zw(u(il)), k)} = ${zw(w)}.`,
    };
  }
  // Porównywanie po sprowadzeniu do jednej potęgi.
  const c = los.calkowita(2, 7);
  const wykladniki = los.tasuj([4, 5, 6, 7, 8, 9, 10, 11]).slice(0, 4);
  const najwieksza = los.liczba() < 0.5;
  const opisy = wykladniki.map((e, i) => {
    const r = los.calkowita(1, 3);
    return [i % 2 ? `${c}${wykl(e + r)} : ${c}${wykl(r)}` : `${c}${wykl(e - r)} · ${c}${wykl(r)}`, e];
  });
  const w = najwieksza ? Math.max(...wykladniki) : Math.min(...wykladniki);
  const dobra = opisy.find(([, e]) => e === w)[0];
  return {
    klucz: `kl7.potegi-dzialania:porownaj:${c}:${najwieksza}:${opisy.map(([t]) => t).sort()}`,
    tresc: `Które wyrażenie ma ${najwieksza ? 'największą' : 'najmniejszą'} wartość: ${opisy.map(([t]) => t).join('; ')}?`,
    poprawna: odp(dobra, u(BigInt(c) ** BigInt(w))),
    dystraktory: opisy.filter(([, e]) => e !== w).map(([t, e]) => odp(t, u(BigInt(c) ** BigInt(e)))),
    omowienie: `Każde wyrażenie zapisujemy jako jedną potęgę liczby ${c}: ${opisy.map(([t, e]) => `${t} = ${c}${wykl(e)}`).join('; ')}. Przy podstawie większej od 1 większy wykładnik daje większą liczbę. Odpowiedź: ${dobra}.`,
  };
});

// --- Potęga potęgi ---

const potegaPotegi = g('potega-potegi', [
  ['zapisz', 'brak', 'porownaj'],
  ['zapisz', 'brak', 'zamiana', 'z-iloczynem'],
  ['zamiana', 'z-ilorazem', 'porownaj', 'iloczyn-ilorazu'],
], (los, poziom, typ) => {
  const b = losujPodstawe(los, poziom);
  const [a, zapis] = b;
  const m = los.calkowita(2, 3 + poziom);
  const n = los.calkowita(2, 2 + poziom);
  const wew = `(${potega(zapis, m)})${wykl(n)}`;
  if (typ === 'zapisz' || typ === 'z-iloczynem' || typ === 'z-ilorazem') {
    const k = typ === 'zapisz' ? 0 : los.calkowita(2, typ === 'z-ilorazem' ? m * n - 1 : 9);
    const mnoz = typ === 'z-iloczynem';
    const w = typ === 'zapisz' ? m * n : mnoz ? m * n + k : m * n - k;
    const dobra = jakoPotega(b, w);
    const ogon = k ? ` ${mnoz ? '·' : ':'} ${potega(zapis, k)}` : '';
    return {
      klucz: `kl7.potega-potegi:${typ}:${a}:${m}:${n}:${k}`,
      tresc: `Zapisz w postaci jednej potęgi: ${wew}${ogon}.`,
      poprawna: dobra,
      dystraktory: trzyPotegi(los, dobra, [jakoPotega(b, k ? (mnoz ? m + n + k : m + n - k) : m + n), jakoPotega(b, k ? (mnoz ? m * n * k : Math.round((m * n) / k)) : m ** n),
        jakoPotega(b, k ? (mnoz ? m * (n + k) : m * Math.abs(n - k)) : m * n - 1), jakoPotega(b, w + 1)], b, w),
      omowienie: `Potęgując potęgę, mnożymy wykładniki: ${wew} = ${potega(zapis, m * n)}.${k ? ` Potem przy ${mnoz ? 'mnożeniu dodajemy' : 'dzieleniu odejmujemy'} wykładniki: ${m * n} ${mnoz ? '+' : '−'} ${k} = ${w}.` : ''} Odpowiedź: ${potega(zapis, w)}.`,
    };
  }
  if (typ === 'brak') {
    return {
      klucz: `kl7.potega-potegi:brak:${a}:${m}:${n}`,
      tresc: `Jaki wykładnik należy wpisać w miejsce k, aby zachodziła równość (${potega(zapis, m)})ᵏ = ${potega(zapis, m * n)}?`,
      poprawna: odpQ(u(n)),
      dystraktory: trzyWykladniki(los, n, [m * n - m, m * n + m, m, n + 1]),
      omowienie: `Wykładniki się mnożą: ${m} · k = ${m * n}, więc k = ${m * n} : ${m} = ${n}.`,
    };
  }
  if (typ === 'zamiana') {
    const c = los.wybierz([2, 3, 5]);
    const r = los.wybierz(c === 2 ? [2, 3, 4, 5] : c === 3 ? [2, 3, 4] : [2, 3]);
    const k = los.calkowita(2, 4 + poziom * 2);
    const baza = [u(c), `${c}`];
    const dobra = jakoPotega(baza, r * k);
    return {
      klucz: `kl7.potega-potegi:zamiana:${c}:${r}:${k}`,
      tresc: `Zapisz liczbę ${c ** r}${wykl(k)} jako potęgę o podstawie ${c}.`,
      poprawna: dobra,
      dystraktory: trzyPotegi(los, dobra, [jakoPotega(baza, r + k), jakoPotega(baza, k), jakoPotega(baza, c ** r * k), jakoPotega(baza, r * k - 1)], baza, r * k),
      omowienie: `${c ** r} = ${c}${wykl(r)}, więc ${c ** r}${wykl(k)} = (${c}${wykl(r)})${wykl(k)} = ${c}${wykl(r * k)}.`,
    };
  }
  if (typ === 'iloczyn-ilorazu') {
    const c = los.wybierz([2, 3]);
    const [p, q] = c === 2 ? los.wybierz([[2, 3], [3, 2], [4, 2], [4, 3], [5, 2]]) : los.wybierz([[2, 3], [3, 2], [4, 2]]);
    const i = los.calkowita(3, 8);
    const j = los.calkowita(2, 5);
    const w = p * i - q * j;
    if (w < 2) return null;
    const baza = [u(c), `${c}`];
    const dobra = jakoPotega(baza, w);
    return {
      klucz: `kl7.potega-potegi:iloczyn-ilorazu:${c}:${p}:${i}:${q}:${j}`,
      tresc: `Zapisz w postaci potęgi liczby ${c}: ${c ** p}${wykl(i)} : ${c ** q}${wykl(j)}.`,
      poprawna: dobra,
      dystraktory: trzyPotegi(los, dobra, [jakoPotega(baza, i - j), jakoPotega(baza, p * i + q * j), jakoPotega(baza, p + i - q - j), jakoPotega(baza, w + 1)], baza, w),
      omowienie: `Sprowadzamy do podstawy ${c}: ${c ** p}${wykl(i)} = (${c}${wykl(p)})${wykl(i)} = ${c}${wykl(p * i)} oraz ${c ** q}${wykl(j)} = ${c}${wykl(q * j)}. Dzieląc, odejmujemy wykładniki: ${p * i} − ${q * j} = ${w}. Odpowiedź: ${c}${wykl(w)}.`,
    };
  }
  // Porównywanie przez sprowadzenie do wspólnego wykładnika lub wspólnej podstawy.
  const najwieksza = los.liczba() < 0.5;
  let lista;
  let opis;
  if (poziom === 1) {
    const c = los.wybierz([2, 3, 5, 7]);
    const pary = los.tasuj([[2, 2], [2, 3], [2, 4], [3, 3], [2, 5], [3, 4], [2, 7], [3, 5], [4, 4]]).slice(0, 4);
    lista = pary.map(([i, j]) => [`(${c}${wykl(i)})${wykl(j)}`, BigInt(c) ** BigInt(i * j), `${c}${wykl(i * j)}`]);
    opis = `Mnożymy wykładniki i porównujemy potęgi liczby ${c}`;
  } else {
    const k = los.calkowita(3, 12);
    // a^(e·k) = (a^e)^k: cztery potęgi sprowadzają się do wykładnika k.
    const wszystkie = los.tasuj([[2, 4], [2, 5], [2, 6], [3, 2], [3, 3], [3, 4], [5, 2], [5, 3], [7, 2], [11, 1], [13, 1], [17, 1]]).slice(0, 4);
    lista = wszystkie.map(([c, e]) => [`${c}${wykl(e * k)}`, BigInt(c) ** BigInt(e * k), `${c ** e}${wykl(k)}`]);
    opis = `Każdą liczbę zapisujemy z wykładnikiem ${k} i porównujemy podstawy`;
  }
  const wartosci = lista.map(([, v]) => v);
  if (new Set(wartosci).size < 4) return null;
  const w = wartosci.reduce((x, y) => ((najwieksza ? y > x : y < x) ? y : x));
  const [dobra] = lista.find(([, v]) => v === w);
  return {
    klucz: `kl7.potega-potegi:porownaj:${najwieksza}:${lista.map(([t]) => t).sort()}`,
    tresc: `Która z liczb: ${lista.map(([t]) => t).join('; ')} jest ${najwieksza ? 'największa' : 'najmniejsza'}?`,
    poprawna: odp(dobra, u(w)),
    dystraktory: lista.filter(([, v]) => v !== w).map(([t, v]) => odp(t, u(v))),
    omowienie: `${opis}: ${lista.map(([t, , s]) => `${t} = ${s}`).join('; ')}. Odpowiedź: ${dobra}.`,
  };
});

// --- Notacja wykładnicza ---

const dziesiatka = (k) => (k >= 0 ? u(10n ** BigInt(k)) : u(1, 10n ** BigInt(-k)));
const liczbaN = (cyfry, k) => u(cyfry, 10 ** (String(cyfry).length - 1)).pomnoz(dziesiatka(k));
const mnoznik = (cyfry) => dz(u(cyfry, 10 ** (String(cyfry).length - 1)));
const notacja = (cyfry, k) => odp(`${mnoznik(cyfry)} · 10${wykl(k)}`, liczbaN(cyfry, k));
// Zapis dziesiętny bez ograniczenia liczby miejsc po przecinku.
function rozwin(cyfry, k) {
  const s = String(cyfry);
  if (k < 0) return `0,${'0'.repeat(-k - 1)}${s}`;
  if (k >= s.length - 1) return lb(s + '0'.repeat(k - s.length + 1));
  return `${lb(s.slice(0, k + 1))},${s.slice(k + 1)}`;
}
const zwykla = (cyfry, k) => odp(rozwin(cyfry, k), liczbaN(cyfry, k));
const cyfryZnaczace = (los, poziom) => {
  const n = los.calkowita(...(poziom === 1 ? [2, 9] : [11, 99]));
  const c = poziom === 3 && los.liczba() < 0.5 ? los.calkowita(101, 999) : n;
  // Zero na końcu dałoby zapisy typu "0,000530" i "25,0".
  return c % 10 === 0 ? c + 1 : c;
};
const WIELKOSCI = [
  ['Odległość między dwiema planetoidami to', 'km', 6, 9],
  ['Liczba komórek w pewnej próbce to', 'sztuk', 6, 10],
  ['Grubość cienkiej warstwy farby to', 'm', -6, -4],
  ['Średnica pewnej bakterii to', 'm', -7, -5],
  ['Masa ziarenka pyłu to', 'g', -8, -5],
];

const notacjaWykladnicza = g('notacja-wykladnicza', [
  ['zapisz', 'odczytaj', 'wykladnik'],
  ['zapisz', 'odczytaj', 'wykladnik', 'popraw'],
  ['popraw', 'porownaj', 'kontekst', 'wykladnik'],
], (los, poziom, typ) => {
  const c = cyfryZnaczace(los, poziom);
  const k = poziom === 1 ? los.calkowita(3, 6) : los.liczba() < 0.5 ? los.calkowita(4, 9) : -los.calkowita(2, 7);
  const zapasN = (i) => notacja(c, k + i + 1);
  const przecinek = `Przecinek przesuwamy tak, by przed nim stała jedna cyfra różna od zera. ${k > 0 ? 'Dla liczby co najmniej 10 wykładnik jest dodatni' : 'Dla liczby mniejszej od 1 wykładnik jest ujemny'}.`;
  if (typ === 'zapisz' || typ === 'kontekst') {
    let cel = k;
    let wstep = 'Zapisz w notacji wykładniczej liczbę';
    let ogon = '';
    if (typ === 'kontekst') {
      const [zdanie, jedn, min, max] = los.wybierz(WIELKOSCI);
      cel = los.calkowita(min, max);
      wstep = zdanie;
      ogon = ` ${jedn}. Jak zapisać tę liczbę w notacji wykładniczej?`;
    }
    const dobra = notacja(c, cel);
    return {
      klucz: `kl7.notacja-wykladnicza:${typ}:${c}:${cel}`,
      tresc: `${wstep} ${rozwin(c, cel)}${ogon || '.'}`,
      poprawna: dobra,
      // Błędy: zły znak wykładnika, pomylona liczba miejsc, mnożnik spoza przedziału.
      dystraktory: trzyRozne(los, dobra, [notacja(c, -cel), notacja(c, cel + 1), notacja(c, cel - 1)], (i) => notacja(c, cel + i + 1)),
      omowienie: `Przecinek przesuwamy tak, by przed nim stała jedna cyfra różna od zera, i liczymy miejsca: ${rozwin(c, cel)} = ${dobra.tekst}.`,
    };
  }
  if (typ === 'odczytaj') {
    const dobra = zwykla(c, k);
    return {
      klucz: `kl7.notacja-wykladnicza:odczytaj:${c}:${k}`,
      tresc: `Która liczba jest równa ${notacja(c, k).tekst}?`,
      poprawna: dobra,
      dystraktory: trzyRozne(los, dobra, [zwykla(c, k + 1), zwykla(c, k - 1), zwykla(c, -k)], (i) => zwykla(c, k + i + 1)),
      omowienie: `Mnożenie przez 10${wykl(k)} przesuwa przecinek o ${Math.abs(k)} ${formy(Math.abs(k), 'miejsce', 'miejsca', 'miejsc')} w ${k > 0 ? 'prawo' : 'lewo'}: ${notacja(c, k).tekst} = ${rozwin(c, k)}.`,
    };
  }
  if (typ === 'wykladnik') {
    return {
      klucz: `kl7.notacja-wykladnicza:wykladnik:${c}:${k}`,
      tresc: `Jaki wykładnik należy wpisać w miejsce k w równości ${rozwin(c, k)} = ${mnoznik(c)} · 10ᵏ?`,
      poprawna: odpQ(u(k)),
      dystraktory: trzyLiczby(los, u(k), [u(-k), u(k + 1), u(k - 1)]),
      omowienie: `${przecinek} Przesunięcie o ${Math.abs(k)} ${formy(Math.abs(k), 'miejsce', 'miejsca', 'miejsc')} daje k = ${zw(u(k))}.`,
    };
  }
  if (typ === 'popraw') {
    // Zapis z mnożnikiem spoza przedziału [1, 10).
    const p = los.wybierz([1, 2, -1]);
    const zly = dz(u(c, 10 ** (String(c).length - 1)).pomnoz(dziesiatka(p)));
    const cel = k + p;
    if (cel === 0) return null;
    const dobra = notacja(c, cel);
    return {
      klucz: `kl7.notacja-wykladnicza:popraw:${c}:${k}:${p}`,
      tresc: `Liczbę ${zly} · 10${wykl(k)} zapisz w notacji wykładniczej.`,
      poprawna: dobra,
      dystraktory: trzyRozne(los, dobra, [notacja(c, k - p), notacja(c, k), notacja(c, cel + 1)], zapasN),
      omowienie: `W notacji wykładniczej mnożnik musi być co najmniej 1 i mniejszy od 10. ${zly} = ${mnoznik(c)} · 10${wykl(p)}, więc wykładnik zmienia się o ${zw(u(p))}: ${dobra.tekst}.`,
    };
  }
  // Porównywanie: dwie liczby mają ten sam skrajny wykładnik, więc trzeba też
  // porównać mnożniki. Pozostałe mają "lepsze" mnożniki, ale gorszy wykładnik.
  const najwieksza = los.liczba() < 0.5;
  const e = los.liczba() < 0.5 ? los.calkowita(3, 8) : -los.calkowita(3, 8);
  const cztery = new Set();
  while (cztery.size < 4) cztery.add(cyfryZnaczace(los, 2));
  const m = [...cztery].sort((x, y) => x - y);
  const skrajny = najwieksza ? e + 1 : e - 1;
  const [przy, inne] = najwieksza ? [[m[0], m[1]], [m[2], m[3]]] : [[m[2], m[3]], [m[0], m[1]]];
  const lista = [...przy.map((x) => notacja(x, skrajny)), ...inne.map((x) => notacja(x, e))];
  const w = lista.reduce((x, y) => ((najwieksza ? y.wartosc.porownaj(x.wartosc) > 0 : y.wartosc.porownaj(x.wartosc) < 0) ? y : x));
  return {
    klucz: `kl7.notacja-wykladnicza:porownaj:${najwieksza}:${lista.map((o) => String(o.wartosc)).sort()}`,
    tresc: `Która z liczb: ${los.tasuj(lista).map((o) => o.tekst).join('; ')} jest ${najwieksza ? 'największa' : 'najmniejsza'}?`,
    poprawna: w,
    dystraktory: lista.filter((o) => o !== w),
    omowienie: `Najpierw porównujemy wykładniki potęg 10: ${najwieksza ? 'największy' : 'najmniejszy'} to ${zw(u(skrajny))} i mają go dwie liczby, ${lista[0].tekst} oraz ${lista[1].tekst}. Porównujemy więc ich mnożniki: ${mnoznik(przy[0])} < ${mnoznik(przy[1])}. Odpowiedź: ${w.tekst}.`,
  };
});

export default [zapisPotegi, dzialaniaPoteg, potegaPotegi, notacjaWykladnicza];
