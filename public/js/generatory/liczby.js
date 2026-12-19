// Klasa IV – liczby naturalne.

import { generator, lb, trzy, formy, rosnaco, zJednostka } from './pomoc.js';

const g = (nazwa, generuj) => generator(`kl4.liczby.${nazwa}`, 'liczby', `kl4.${nazwa}`, generuj);

// Składniki rzędów, np. 295 → [200, 90, 5].
const rzedy = (n) => [...String(n)].map((c, i, t) => Number(c) * 10 ** (t.length - 1 - i)).filter(Boolean);

// Wynik działania wykonanego "cyfra po cyfrze" bez przeniesień i pożyczek.
export function cyframi(a, b, dzialanie) {
  const [x, y] = [String(a), String(b)];
  const n = Math.max(x.length, y.length);
  let wynik = '';
  for (let i = 0; i < n; i++) wynik += dzialanie(Number(x.padStart(n, '0')[i]), Number(y.padStart(n, '0')[i]));
  return Number(wynik);
}

const porownywanie = g('porownywanie', (los, poziom) => {
  const [min, max] = [[100, 999], [1000, 99999], [100000, 9999999]][poziom - 1];
  const baza = String(los.calkowita(min, max));
  const zbior = new Set([Number(baza)]);
  // Liczby z tych samych cyfr wymuszają porównywanie rzędów.
  for (let i = 0; i < 40 && zbior.size < 4; i++) {
    const t = los.tasuj([...baza]).join('');
    if (t[0] !== '0') zbior.add(Number(t));
  }
  while (zbior.size < 4) zbior.add(los.calkowita(min, max));
  const liczby = [...zbior];
  const rodzaj = los.wybierz(['największa', 'najmniejsza']);
  const posortowane = rosnaco(liczby);
  const dobra = rodzaj === 'największa' ? posortowane[3] : posortowane[0];
  return {
    klucz: `kl4.porownywanie:${rodzaj}:${posortowane}`,
    tresc: `Która z liczb jest ${rodzaj}: ${liczby.map(lb).join('; ')}?`,
    poprawna: lb(dobra),
    dystraktory: liczby.filter((x) => x !== dobra).map(lb),
    omowienie: `Najpierw porównujemy, ile cyfr mają liczby. Gdy tyle samo, porównujemy kolejne cyfry od lewej strony. Od najmniejszej: ${posortowane.map(lb).join(' < ')}. Odpowiedź: ${lb(dobra)}.`,
  };
});

const zaokraglanie = g('zaokraglanie', (los, poziom) => {
  const [rzad, nazwa, cyfraRzedu, max] = [[10, 'dziesiątek', 'jedności', 999], [100, 'setek', 'dziesiątek', 9999], [1000, 'tysięcy', 'setek', 999999]][poziom - 1];
  const n = los.calkowita(rzad, max);
  const dol = n - (n % rzad);
  const dobra = n % rzad >= rzad / 2 ? dol + rzad : dol;
  const cyfra = Math.floor((n % rzad) / (rzad / 10));
  const doRzedu = (r) => Math.floor((n + r / 2) / r) * r;
  return {
    klucz: `kl4.zaokraglanie:${n}:${rzad}`,
    tresc: `Zaokrąglij liczbę ${lb(n)} do ${nazwa}.`,
    poprawna: lb(dobra),
    // Wszystkie odpowiedzi są okrągłe: zły kierunek, zły rząd lub sąsiad.
    dystraktory: trzy(los, dobra, [dobra === dol ? dol + rzad : dol, doRzedu(rzad * 10), dobra + rzad, dobra - rzad], lb, { krok: rzad }),
    omowienie: `Patrzymy na cyfrę ${cyfraRzedu}: to ${cyfra}. ${cyfra >= 5 ? 'Jest równa 5 lub większa, więc zaokrąglamy w górę' : 'Jest mniejsza niż 5, więc zaokrąglamy w dół'}: ${lb(n)} ≈ ${lb(dobra)}.`,
  };
});

const RZYMSKIE = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];

function czesciRzymskie(n) {
  const czesci = [];
  for (const [wartosc, znak] of RZYMSKIE) {
    while (n >= wartosc) {
      czesci.push([wartosc, znak]);
      n -= wartosc;
    }
  }
  return czesci;
}
const rzymska = (n) => czesciRzymskie(n).map(([, z]) => z).join('');

const rzymskie = g('rzymskie', (los, poziom) => {
  const [min, max] = [[1, 39], [40, 399], [400, 3000]][poziom - 1];
  const n = los.calkowita(min, max);
  const zapis = rzymska(n);
  const naRzymski = los.liczba() < 0.5;
  const bledne = trzy(los, n, [n + 2, n - 2, n + 1, n - 1, n + 10, n - 10, n + 5, n - 5], (x) => x, { dobre: (x) => x <= 3000 });
  const jako = (x) => (naRzymski ? { tekst: rzymska(x), wartosc: x } : lb(x));
  const czesci = czesciRzymskie(n);
  return {
    klucz: `kl4.rzymskie:${naRzymski ? 'r' : 'a'}:${n}`,
    tresc: naRzymski ? `Jak zapisać liczbę ${n} w systemie rzymskim?` : `Jaką liczbę przedstawia zapis rzymski ${zapis}?`,
    poprawna: jako(n),
    dystraktory: bledne.map(jako),
    omowienie: `Dzielimy zapis na części: ${czesci.map(([w, z]) => `${z} to ${w}`).join(', ')}. ${czesci.length > 1 ? `Razem: ${czesci.map(([w]) => w).join(' + ')} = ${n}. ` : ''}Zatem ${n} to ${zapis}.`,
  };
});

const dodawanieOdejmowanie = g('dodawanie-odejmowanie', (los, poziom) => {
  const [min, max] = [[11, 99], [101, 999], [1001, 9999]][poziom - 1];
  let a = los.calkowita(min, max);
  let b = los.calkowita(min, max);
  const znak = los.wybierz(['+', '−']);
  if (znak === '−' && a < b) [a, b] = [b, a];
  const plus = znak === '+';
  const w = plus ? a + b : a - b;
  const argumenty = plus ? rosnaco([a, b]) : [a, b];
  // Typowy błąd: zgubione przeniesienie albo odejmowanie "mniejsza od większej".
  const typowy = cyframi(a, b, plus ? (x, y) => (x + y) % 10 : (x, y) => Math.abs(x - y));
  let biezaca = a;
  const kroki = rzedy(b).map((r) => {
    const przed = biezaca;
    biezaca = plus ? przed + r : przed - r;
    return `${lb(przed)} ${znak} ${lb(r)} = ${lb(biezaca)}`;
  });
  return {
    klucz: `kl4.dodawanie-odejmowanie:${znak}:${argumenty}`,
    tresc: `Oblicz: ${lb(a)} ${znak} ${lb(b)}.`,
    poprawna: lb(w),
    dystraktory: trzy(los, w, [typowy, w + 10, w - 10, w + 100, w - 100], lb),
    omowienie: `${plus ? 'Dodajemy' : 'Odejmujemy'} liczbę ${lb(b)} po kawałku: ${kroki.join('; ')}. Wynik: ${lb(w)}.`,
  };
});

function omowMnozenie(a, b) {
  if (b <= 10) return `${a} · ${b} = ${a} · ${b - 1} + ${a} = ${a * (b - 1)} + ${a} = ${a * b}.`;
  if (a <= 10) return omowMnozenie(b, a);
  // Rozkładamy czynnik, który nie jest pełnymi dziesiątkami.
  const [x, y] = b % 10 === 0 ? [b, a] : [a, b];
  const d = y - (y % 10);
  if (y % 10 === 0) return `${x} · ${y} = ${x} · ${y / 10} · 10 = ${lb((x * y) / 10)} · 10 = ${lb(x * y)}.`;
  return `${x} · ${y} = ${x} · ${d} + ${x} · ${y % 10} = ${lb(x * d)} + ${lb(x * (y % 10))} = ${lb(x * y)}.`;
}

const mnozenieDzielenie = g('mnozenie-dzielenie', (los, poziom) => {
  const [a1, a2, b1, b2] = [[2, 10, 2, 10], [11, 99, 3, 9], [12, 99, 11, 49]][poziom - 1];
  const a = los.calkowita(a1, a2);
  const b = los.calkowita(b1, b2);
  if (los.liczba() < 0.5) {
    const w = a * b;
    // Typowe błędy: zgubione przeniesienie (poziom 2) lub iloczyny "rząd razy rząd" (poziom 3).
    const typowy = poziom === 2
      ? Math.floor(a / 10) * b * 10 + (((a % 10) * b) % 10)
      : poziom === 3
        ? (a - (a % 10)) * (b - (b % 10)) + (a % 10) * (b % 10)
        : a * (b - 1);
    return {
      klucz: `kl4.mnozenie:${rosnaco([a, b])}`,
      tresc: `Oblicz: ${a} · ${b}.`,
      poprawna: lb(w),
      dystraktory: trzy(los, w, [typowy, w + a, w - a, w + b, w - b, w + 10], lb),
      omowienie: omowMnozenie(a, b),
    };
  }
  const iloczyn = a * b;
  const d = a - (a % 10);
  return {
    klucz: `kl4.dzielenie:${iloczyn}:${b}`,
    tresc: `Oblicz: ${lb(iloczyn)} : ${b}.`,
    poprawna: a,
    dystraktory: trzy(los, a, [a + 1, a - 1, a + 10, a - 10, Number([...String(a)].reverse().join(''))]),
    omowienie: a > 10 && a % 10
      ? `Dzielimy po kawałku. ${b} · ${d} = ${lb(b * d)}, zostaje ${lb(iloczyn)} − ${lb(b * d)} = ${lb(iloczyn - b * d)}. ${lb(iloczyn - b * d)} : ${b} = ${a % 10}. Razem: ${d} + ${a % 10} = ${a}.`
      : `Szukamy liczby, która pomnożona przez ${b} daje ${lb(iloczyn)}. ${a} · ${b} = ${lb(iloczyn)}, więc wynik to ${a}.`,
  };
});

const porownywanieRoznicowe = g('porownywanie-roznicowe', (los, poziom) => {
  const rodzaj = los.wybierz(poziom === 1 ? ['więcej', 'mniej'] : ['więcej', 'mniej', 'razy więcej', 'razy mniej']);
  const razy = rodzaj.startsWith('razy');
  const k = razy ? los.calkowita(2, poziom === 2 ? 5 : 9) : los.calkowita(3, 30 * poziom);
  let a = los.calkowita(k + 1, k + 60 * poziom);
  if (rodzaj === 'razy mniej') a = k * los.calkowita(2, 10 * poziom);
  const w = { 'więcej': a + k, mniej: a - k, 'razy więcej': a * k, 'razy mniej': a / k }[rodzaj];
  const kulki = (n) => formy(n, 'kulka', 'kulki', 'kulek');
  const jak = razy ? `${k} razy ${rodzaj.slice(5)} kulek` : `o ${k} ${kulki(k)} ${rodzaj}`;
  // Pierwszy błąd: pomylone działanie; pozostałe są tej samej wielkości co dane.
  const bledy = {
    'więcej': [a - k, w + 10, w - 10, a, a * k],
    mniej: [a + k, w + 10, w - 10, a, k],
    'razy więcej': [a + k, a * (k - 1), a * (k + 1), w + 10, w - 10],
    'razy mniej': [a - k, w + 1, w - 1, a * k, a + k],
  }[rodzaj];
  const znak = { 'więcej': '+', mniej: '−', 'razy więcej': '·', 'razy mniej': ':' }[rodzaj];
  const slowo = { '+': 'dodajemy', '−': 'odejmujemy', '·': 'mnożymy', ':': 'dzielimy' }[znak];
  return {
    klucz: `kl4.porownywanie-roznicowe:${rodzaj}:${a}:${k}`,
    tresc: `W pudełku A ${formy(a, 'jest', 'są', 'jest')} ${a} ${kulki(a)}. W pudełku B jest ${jak} niż w pudełku A. Ile kulek jest w pudełku B?`,
    poprawna: w,
    dystraktory: trzy(los, w, bledy, (x) => x, { dobre: (x) => x <= 3 * Math.max(a, w) }),
    omowienie: `Słowa „${razy ? `${k} razy ${rodzaj.slice(5)}` : `o ${k} ${rodzaj}`}” mówią, że ${slowo}: ${a} ${znak} ${k} = ${w}. W pudełku B: ${w}.`,
  };
});

const dzielenieZReszta = g('dzielenie-z-reszta', (los, poziom) => {
  const b = los.calkowita(...[[3, 9], [6, 12], [11, 25]][poziom - 1]);
  const q = los.calkowita(...[[2, 10], [8, 30], [10, 40]][poziom - 1]);
  const r = los.calkowita(1, b - 1);
  const a = q * b + r;
  const zapis = (x, y) => `${x} reszta ${y}`;
  // Pierwszy błąd: reszta nie mniejsza od dzielnika.
  const glowny = zapis(q - 1, r + b);
  const inne = [zapis(q + 1, r), zapis(q - 1, r), zapis(q, (r + 1) % b), zapis(q, b - r), zapis(q, r - 1)];
  const dystraktory = [glowny, ...los.tasuj([...new Set(inne)].filter((x) => x !== zapis(q, r))).slice(0, 2)];
  return {
    klucz: `kl4.dzielenie-z-reszta:${a}:${b}`,
    tresc: `Wykonaj dzielenie z resztą: ${a} : ${b}.`,
    poprawna: zapis(q, r),
    dystraktory,
    omowienie: `Szukamy największej wielokrotności liczby ${b}, która nie przekracza ${a}. To ${q} · ${b} = ${q * b}. Zostaje ${a} − ${q * b} = ${r}. Reszta ${r} jest mniejsza od ${b}. Wynik: ${zapis(q, r)}.`,
  };
});

const kolejnoscDzialan = g('kolejnosc-dzialan', (los, poziom) => {
  const a = los.calkowita(2, 20);
  const b = los.calkowita(2, 9);
  const c = los.calkowita(2, 9);
  let wyrazenie;
  let w;
  let bledne;
  let opis;
  if (poziom === 1) {
    wyrazenie = `${a} + ${b} · ${c}`;
    w = a + b * c;
    bledne = [(a + b) * c, a + b + c, a * b + c];
    opis = `Najpierw mnożenie: ${b} · ${c} = ${b * c}. Potem dodawanie: ${a} + ${b * c} = ${w}.`;
  } else if (poziom === 2) {
    const d = los.calkowita(1, 3);
    wyrazenie = `(${a} + ${b}) · ${c} − ${d}`;
    w = (a + b) * c - d;
    bledne = [a + b * c - d, (a + b) * (c - d), (a + b) * c + d];
    opis = `Najpierw nawias: ${a} + ${b} = ${a + b}. Potem mnożenie: ${a + b} · ${c} = ${(a + b) * c}. Na końcu odejmowanie: ${(a + b) * c} − ${d} = ${w}.`;
  } else {
    // e ≤ a · b, więc wynik nie jest ujemny.
    const d = los.calkowita(2, 9);
    const e = los.calkowita(1, Math.min(9, a * b));
    wyrazenie = `${a} · ${b} − ${e * d} : ${d} + ${c}²`;
    w = a * b - e + c * c;
    bledne = [a * b - e + 2 * c, a * b - e - c * c, (a * b - e * d) / d + c * c, a * b + e + c * c];
    opis = `Najpierw potęga: ${c}² = ${c * c}. Potem mnożenie i dzielenie: ${a} · ${b} = ${a * b} oraz ${e * d} : ${d} = ${e}. Na końcu od lewej do prawej: ${a * b} − ${e} + ${c * c} = ${w}.`;
  }
  return {
    klucz: `kl4.kolejnosc-dzialan:${wyrazenie}`,
    tresc: `Oblicz: ${wyrazenie}.`,
    poprawna: w,
    dystraktory: trzy(los, w, bledne),
    omowienie: opis,
  };
});

const potegi = g('potegi', (los, poziom) => {
  if (poziom < 3) {
    const wykladnik = poziom === 1 ? 2 : los.wybierz([2, 3]);
    const a = los.calkowita(2, poziom === 1 ? 20 : wykladnik === 2 ? 30 : 10);
    const w = a ** wykladnik;
    const znak = wykladnik === 2 ? '²' : '³';
    return {
      klucz: `kl4.potegi:${a}^${wykladnik}`,
      tresc: `Oblicz: ${a}${znak}.`,
      poprawna: lb(w),
      // Pierwszy błąd: mnożenie podstawy przez wykładnik.
      dystraktory: trzy(los, w, [a * wykladnik, a ** (5 - wykladnik), w + a, w - a], lb),
      omowienie: `${a}${znak} to ${wykladnik === 2 ? 'dwie' : 'trzy'} liczby ${a} pomnożone przez siebie: ${a}${znak} = ${Array(wykladnik).fill(a).join(' · ')} = ${lb(w)}.`,
    };
  }
  const a = los.calkowita(2, 12);
  const b = los.calkowita(2, 6);
  const w = a * a + b ** 3;
  return {
    klucz: `kl4.potegi:${a}^2+${b}^3`,
    tresc: `Oblicz: ${a}² + ${b}³.`,
    poprawna: w,
    dystraktory: trzy(los, w, [2 * a + 3 * b, a * a + 3 * b, 2 * a + b ** 3, (a + b) ** 2]),
    omowienie: `Najpierw potęgi: ${a}² = ${a} · ${a} = ${a * a} oraz ${b}³ = ${b} · ${b} · ${b} = ${b ** 3}. Potem suma: ${a * a} + ${b ** 3} = ${w}.`,
  };
});

const szacowanie = g('szacowanie', (los, poziom) => {
  const [rzad, nazwa, max] = [[10, 'dziesiątek', 99], [100, 'setek', 999], [1000, 'tysięcy', 9999]][poziom - 1];
  const zaokr = (n) => Math.floor((n + rzad / 2) / rzad) * rzad;
  const obetnij = (n) => n - (n % rzad);
  // Poziom 2 obejmuje także różnicę, poziom 3 ma trzy składniki.
  const znak = poziom === 2 ? los.wybierz(['+', '−']) : '+';
  // Bez liczb już okrągłych, których nie trzeba zaokrąglać.
  const losuj = () => {
    let n;
    do n = los.calkowita(rzad, max);
    while (n % rzad === 0);
    return n;
  };
  let liczby = Array.from({ length: poziom === 3 ? 3 : 2 }, losuj);
  if (znak === '−') {
    liczby.sort((x, y) => y - x);
    if (liczby[0] - liczby[1] < rzad) liczby = [liczby[0] + rzad, liczby[1]];
  }
  const oblicz = (f) => liczby.map(f).reduce((x, y) => (znak === '+' ? x + y : x - y));
  const w = oblicz(zaokr);
  const dzialanie = liczby.map(lb).join(` ${znak} `);
  return {
    klucz: `kl4.szacowanie:${rzad}:${znak}:${znak === '+' ? rosnaco(liczby) : liczby}`,
    tresc: `Oszacuj wynik działania ${dzialanie}. Najpierw zaokrąglij każdą liczbę do ${nazwa}.`,
    poprawna: lb(w),
    // Pierwszy błąd: obcinanie zamiast zaokrąglania.
    dystraktory: trzy(los, w, [oblicz(obetnij), w + rzad, w - rzad, oblicz((n) => n)], lb, { krok: rzad }),
    omowienie: `Zaokrąglamy: ${liczby.map((n) => `${lb(n)} ≈ ${lb(zaokr(n))}`).join(', ')}. Liczymy: ${liczby.map((n) => lb(zaokr(n))).join(` ${znak} `)} = ${lb(w)}.`,
  };
});

const zl = (x) => zJednostka(x, 'zł');

const zakupy = g('zakupy', (los, poziom) => {
  const cena = los.calkowita(2, poziom === 1 ? 20 : 15);
  const n = los.calkowita(2, poziom === 1 ? 9 : 6);
  const razem = cena * n;
  let tresc;
  let w;
  let bledne;
  let opis;
  if (poziom === 1) {
    tresc = `Jeden zeszyt kosztuje ${cena} zł. Ile ${formy(n, 'kosztuje', 'kosztują', 'kosztuje')} ${n} ${formy(n, 'taki zeszyt', 'takie zeszyty', 'takich zeszytów')}?`;
    w = razem;
    bledne = [cena + n, razem + cena, razem - cena];
    opis = `Cenę jednego zeszytu mnożymy przez liczbę zeszytów: ${n} · ${cena} = ${razem} zł.`;
  } else if (poziom === 2) {
    tresc = `Zestaw ${n} jednakowych długopisów kosztuje ${razem} zł. Ile kosztuje jeden długopis?`;
    w = cena;
    bledne = [razem - n, cena + 1, cena - 1, cena + 2];
    opis = `Cenę zestawu dzielimy przez liczbę długopisów: ${razem} : ${n} = ${cena} zł.`;
  } else {
    const banknot = razem < 50 ? 50 : 100;
    tresc = `Kupujesz ${n} ${formy(n, 'bilet', 'bilety', 'biletów')} po ${cena} zł i płacisz banknotem ${banknot} zł. Ile reszty otrzymasz?`;
    w = banknot - razem;
    bledne = [razem, banknot - cena, w + 10, w - 10];
    opis = `Bilety kosztują: ${n} · ${cena} = ${razem} zł. Reszta: ${banknot} − ${razem} = ${w} zł.`;
  }
  return {
    klucz: `kl4.zakupy:${poziom}:${cena}:${n}`,
    tresc,
    poprawna: zl(w),
    dystraktory: trzy(los, w, bledne, zl),
    omowienie: `${opis} Odpowiedź: ${w} zł.`,
  };
});

export default [
  porownywanie,
  zaokraglanie,
  rzymskie,
  dodawanieOdejmowanie,
  mnozenieDzielenie,
  porownywanieRoznicowe,
  dzielenieZReszta,
  kolejnoscDzialan,
  potegi,
  szacowanie,
  zakupy,
];
