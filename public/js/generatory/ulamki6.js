// Klasa VI – ułamki: rozwinięcia, części liczby, potęgi i wyrażenia arytmetyczne.

import { generator, lb, u, dz, mieszana, trzy, trzyWymierne, formy, rozne, zJednostka } from './pomoc.js';
import { nwd, nieskracalny, zZerami } from './ulamki.js';
import { nww, NIESKRACALNY } from './ulamki5.js';
import { zTalii } from './talia5.js';

const g = (nazwa, typy, zbuduj) => generator(`kl6.ulamki.${nazwa}`, 'ulamki', `kl6.${nazwa}`, zTalii(typy, zbuduj));
const tekst = ([l, m]) => `${l}/${m}`;

// --- Rozwinięcia dziesiętne i zamiana postaci ---

// Cyfry przed okresem i okres rozwinięcia ułamka właściwego l/m.
function rozwiniecie(l, m) {
  const reszty = new Map();
  let cyfry = '';
  let r = l % m;
  while (r !== 0 && !reszty.has(r)) {
    reszty.set(r, cyfry.length);
    cyfry += Math.floor((r * 10) / m);
    r = (r * 10) % m;
  }
  const i = r === 0 ? cyfry.length : reszty.get(r);
  return [cyfry.slice(0, i), cyfry.slice(i)];
}

// Zapis z wielokropkiem: okres powtórzony tak, by był widoczny (co najmniej dwa razy).
const nieskonczony = (przed, okres) => `0,${przed}${okres.repeat(okres.length === 1 ? 3 : 2)}…`;
const dziesietnie = (l, m) => {
  const [przed, okres] = rozwiniecie(l, m);
  return okres ? nieskonczony(przed, okres) : dz(u(l, m));
};

const skonczony = (m) => {
  while (m % 2 === 0) m /= 2;
  while (m % 5 === 0) m /= 5;
  return m === 1;
};

const OKRESOWE = [[3, 9, 11], [6, 11, 12, 15], [18, 22, 33, 37]];
const SKONCZONE = [[2, 4, 5, 10], [8, 20, 25], [16, 40, 125]];

// Kolejne kroki dzielenia l : m po przecinku, aż powtórzy się reszta. Bez znaku "=",
// bo "10 : 6 = 1 reszta 4" nie jest równością.
function krokiDzielenia(l, m) {
  const reszty = new Set();
  const kroki = [];
  let r = l;
  while (r && !reszty.has(r)) {
    reszty.add(r);
    kroki.push(`${10 * r} : ${m} daje ${Math.floor((10 * r) / m)} i resztę ${(10 * r) % m}`);
    r = (10 * r) % m;
  }
  return `${kroki.join('; ')}. Reszta ${r} już wystąpiła`;
}

const rozwiniecia = g('rozwiniecia', [['rozwin', 'rodzaj', 'zamiana'], ['rozwin', 'rodzaj', 'zamiana', 'odwrotnie'], ['rozwin', 'cyfra', 'odwrotnie']], (los, poziom, typ) => {
  const okresowy = () => {
    for (;;) {
      const m = los.wybierz(OKRESOWE[poziom - 1]);
      const [l] = nieskracalny(los, m, m);
      if (!skonczony(m)) return [l, m];
    }
  };
  if (typ === 'zamiana') {
    const [l, m] = nieskracalny(los, ...Array(2).fill(los.wybierz(SKONCZONE[poziom - 1])));
    const x = u(l, m);
    const c = poziom === 1 ? 0 : los.calkowita(1, 3);
    const w = x.dodaj(c);
    const skala = 10 ** dz(x).split(',')[1].length;
    if (los.liczba() < 0.5) {
      return {
        klucz: `kl6.rozwiniecia:zamiana:dziesietny:${w}`,
        tresc: `Zapisz ${c ? 'liczbę' : 'ułamek'} ${mieszana(w)} w postaci dziesiętnej.`,
        poprawna: dz(w),
        // Błąd: licznik i mianownik przepisane po obu stronach przecinka.
        dystraktory: trzyWymierne(los, w, [u(c * 1000 + Number(`${l}${m}`), 1000).podziel(1), x.dodaj(c + 1), w.podziel(10), u(c * 10 + l, 10), w.dodaj(u(1, 10))], u(1, skala), dz),
        omowienie: `Rozszerzamy ułamek do mianownika ${skala} i dostajemy ${l}/${m} = ${x.pomnoz(skala)}/${skala}. Wynik: ${dz(w)}.`,
      };
    }
    return {
      klucz: `kl6.rozwiniecia:zamiana:zwykly:${w}`,
      tresc: `Zapisz liczbę ${dz(w)} w postaci ułamka zwykłego. ${NIESKRACALNY}`,
      poprawna: mieszana(w),
      dystraktory: trzyWymierne(los, w, [u(c * m + l, m * 10), x.dodaj(c + 1), u(c * m + l + 1, m), u(c * m + l, m + 1)], u(1, m), mieszana),
      omowienie: `Liczbę ${dz(w)} zapisujemy z mianownikiem ${skala}, a potem skracamy: ${w.pomnoz(skala)}/${skala} = ${w}. Wynik: ${mieszana(w)}.`,
    };
  }
  if (typ === 'rodzaj') {
    const szukamNieskonczonego = los.liczba() < 0.5;
    const mianownikiTak = OKRESOWE[poziom - 1];
    const mianownikiNie = [...SKONCZONE[0], ...SKONCZONE[poziom - 1]];
    const losujZ = (mianowniki) => {
      const m = los.wybierz(mianowniki);
      return tekst(nieskracalny(los, m, m));
    };
    const dobra = losujZ(szukamNieskonczonego ? mianownikiTak : mianownikiNie);
    const zle = rozne(3, () => losujZ(szukamNieskonczonego ? mianownikiNie : mianownikiTak));
    const rodzaj = szukamNieskonczonego ? 'nieskończone' : 'skończone';
    const [l, m] = dobra.split('/').map(Number);
    return {
      klucz: `kl6.rozwiniecia:rodzaj:${rodzaj}:${[dobra, ...zle].sort()}`,
      tresc: `Który z ułamków ma rozwinięcie dziesiętne ${rodzaj}: ${los.tasuj([dobra, ...zle]).join('; ')}?`,
      poprawna: dobra,
      dystraktory: zle,
      omowienie: `Ułamek nieskracalny ma rozwinięcie skończone tylko wtedy, gdy w mianowniku po rozkładzie są same dwójki i piątki. Dzieląc licznik przez mianownik, dostajemy ${dobra} = ${dziesietnie(l, m)}. Odpowiedź: ${dobra}.`,
    };
  }
  const [l, m] = okresowy();
  const [przed, okres] = rozwiniecie(l, m);
  const zapis = nieskonczony(przed, okres);
  const dzielenie = `Dzielimy ${l} przez ${m}, dopisując do reszty zero: ${krokiDzielenia(l, m)}, więc ${przed ? `po ${przed.length === 1 ? 'cyfrze' : 'cyfrach'} ${przed} ` : ''}powtarza się ${okres.length === 1 ? `cyfra ${okres}` : `grupa cyfr ${okres}`}.`;
  if (typ === 'rozwin') {
    const urwany = `0,${`${przed}${okres.repeat(3)}`.slice(0, przed.length + 2)}`;
    const inny = okres.length === 1
      ? nieskonczony(przed, String((Number(okres) % 9) + 1))
      : nieskonczony(przed, [...okres].reverse().join(''));
    const bezPrzed = nieskonczony('', okres === okres[0].repeat(okres.length) ? `${l % 10}${m % 10}` : okres);
    const kandydaci = [urwany, inny, bezPrzed, nieskonczony('', String(m % 10 || 3)), nieskonczony(przed, okres[0] === '9' ? '1' : `${Number(okres[0]) + 1}`)];
    return {
      klucz: `kl6.rozwiniecia:rozwin:${l}/${m}`,
      tresc: `Który zapis jest rozwinięciem dziesiętnym ułamka ${l}/${m}?`,
      poprawna: zapis,
      dystraktory: los.tasuj([...new Set(kandydaci)].filter((x) => x !== zapis)).slice(0, 3),
      omowienie: `${dzielenie} Odpowiedź: ${zapis}`,
    };
  }
  if (typ === 'cyfra') {
    const n = los.calkowita(10, 40);
    const i = n <= przed.length ? null : (n - przed.length - 1) % okres.length;
    const w = Number(i === null ? przed[n - 1] : okres[i]);
    // Numer miejsca liczony od początku okresu, a potem pełne okresy.
    const k = n - przed.length;
    const t = okres.length;
    const reszta = k % t;
    const polozenie = i === null
      ? `To jeszcze cyfra sprzed okresu: ${w}.`
      : t === 1
        ? `Od ${przed.length + 1}. miejsca po przecinku stoi już tylko cyfra ${okres}.`
        : `${przed ? `W części okresowej jest to ${k}. miejsce. ` : ''}Okres ma ${t} ${formy(t, 'cyfrę', 'cyfry', 'cyfr')}; w liczbie ${k} ${formy(Math.floor(k / t), 'mieści się', 'mieszczą się', 'mieści się')} ${Math.floor(k / t)} ${formy(Math.floor(k / t), 'pełny okres', 'pełne okresy', 'pełnych okresów')} i ${reszta ? `zostaje ${reszta}, więc to ${reszta}. cyfra okresu` : 'nic nie zostaje, więc to ostatnia cyfra okresu'}.`;
    return {
      klucz: `kl6.rozwiniecia:cyfra:${l}/${m}:${n}`,
      tresc: `Jaka cyfra stoi na ${n}. miejscu po przecinku w rozwinięciu dziesiętnym ułamka ${l}/${m}?`,
      poprawna: String(w),
      dystraktory: trzy(los, w, [...[...przed + okres].map(Number), (w + 1) % 10, (w + 9) % 10], String, { min: 0, dobre: (x) => x <= 9 }),
      omowienie: `Rozwinięcie ułamka ${l}/${m} to ${zapis} ${dzielenie} ${polozenie} Odpowiedź: ${w}.`,
    };
  }
  const dobra = tekst([l, m]);
  const x = u(l, m);
  const kandydaci = [u(Number(przed + okres), 10 ** (przed.length + okres.length)), u(l, m + 1), u(l + 1, m), u(l, m - 1), u(m - l, m), u(l, 10 * m)];
  return {
    klucz: `kl6.rozwiniecia:odwrotnie:${x}`,
    tresc: `Który ułamek ma rozwinięcie dziesiętne ${zapis}?`,
    poprawna: dobra,
    dystraktory: trzyWymierne(los, x, kandydaci.filter((k) => k.mianownik !== 1n && dziesietnie(Number(k.licznik), Number(k.mianownik)) !== zapis), u(1, m), String),
    omowienie: `Każdy ułamek z odpowiedzi zamieniamy na rozwinięcie, dzieląc licznik przez mianownik, i porównujemy cyfry. Tak sprawdzamy ${dobra}. ${dzielenie} Zatem ${dobra} = ${zapis} Odpowiedź: ${dobra}.`,
  };
});

// --- Liczba na podstawie jej części ---

const RZECZY = [
  {
    nazwa: 'trasa', jedn: () => 'km',
    czesc: (f, x) => `Turyści przejechali ${f} trasy, czyli ${x}. Jak długa jest cała trasa?`,
    reszta: (f, x) => `Turyści przejechali ${f} trasy i mają do pokonania jeszcze ${x}. Jak długa jest cała trasa?`,
  },
  {
    nazwa: 'ksiazka', jedn: (n) => formy(n, 'strona', 'strony', 'stron'),
    czesc: (f, x) => `Przeczytana część książki to ${f} całości, czyli ${x}. Ile stron ma cała książka?`,
    reszta: (f, x) => `Ola przeczytała ${f} książki. Do końca brakuje jeszcze: ${x}. Ile stron ma cała książka?`,
  },
  {
    nazwa: 'kwota', jedn: () => 'zł',
    czesc: (f, x) => `Janek wydał ${f} swoich oszczędności, czyli ${x}. Ile pieniędzy miał na początku?`,
    reszta: (f, x) => `Janek wydał ${f} swoich oszczędności i zostało mu jeszcze ${x}. Ile pieniędzy miał na początku?`,
  },
];

const liczbaZCzesci = g('liczba-z-czesci', [['czysta', 'tekstowe'], ['czysta', 'tekstowe', 'reszta'], ['czysta', 'reszta', 'dwa']], (los, poziom, typ) => {
  const [l, m] = poziom === 1 ? [1, los.calkowita(2, 9)] : nieskracalny(los, 3, poziom === 2 ? 8 : 12);
  const jedna = los.calkowita(...[[3, 12], [4, 20], [12, 45]][poziom - 1]);
  const n = m * jedna;
  const czesc = l * jedna;
  if (typ === 'czysta') {
    return {
      klucz: `kl6.liczba-z-czesci:czysta:${l}/${m}:${czesc}`,
      tresc: `${l}/${m} pewnej liczby to ${czesc}. Jaka to liczba?`,
      poprawna: n,
      // Błąd: obliczona część z podanej liczby zamiast całości.
      dystraktory: trzy(los, n, [l > 1 ? Math.round((czesc * l) / m) : Math.round(czesc / m), czesc * m, czesc + m, n + m, n - m]),
      omowienie: `${l > 1 ? `1/${m} tej liczby to ${czesc} : ${l} = ${jedna}. ` : ''}Cała liczba to ${m} ${formy(m, 'taka część', 'takie części', 'takich części')}: ${jedna} · ${m} = ${n}. Odpowiedź: ${n}.`,
    };
  }
  const r = los.wybierz(RZECZY);
  // Książka ma co najmniej 60 stron; liczby rosną proporcjonalnie.
  const skala = r.nazwa === 'ksiazka' ? [1, 5].find((s) => n * s >= 60) ?? 10 : 1;
  const ile = (x) => `${x} ${r.jedn(x)}`;
  const format = (x) => zJednostka(x, r.jedn(x));
  if (typ === 'tekstowe' || typ === 'reszta') {
    const reszta = typ === 'reszta';
    const [calosc, porcja, cz] = [n * skala, jedna * skala, czesc * skala];
    const dane = reszta ? calosc - cz : cz;
    const bledy = reszta ? [Math.round((dane * m) / l), dane + cz + m, dane * m, calosc - porcja, calosc + porcja] : [dane * m, Math.round((dane * l) / m), dane + m, calosc - porcja, calosc + porcja];
    const kroki = reszta
      ? `Zostało ${m - l}/${m} całości${m - l > 1 ? `, więc 1/${m} całości to ${dane} : ${m - l} = ${porcja}` : ''}. `
      : l > 1 ? `1/${m} całości to ${dane} : ${l} = ${porcja}. ` : '';
    return {
      klucz: `kl6.liczba-z-czesci:${typ}:${r.nazwa}:${l}/${m}:${dane}`,
      tresc: r[reszta ? 'reszta' : 'czesc'](`${l}/${m}`, ile(dane)),
      poprawna: format(calosc),
      dystraktory: trzy(los, calosc, bledy, format),
      omowienie: `${kroki}Całość to ${porcja} · ${m} = ${calosc}. Odpowiedź: ${ile(calosc)}.`,
    };
  }
  // Dwa kroki wstecz: druga część dotyczy tego, co zostało po pierwszej.
  const [a, b] = los.wybierz([[2, 3], [3, 4], [4, 3], [3, 5], [5, 4], [4, 5]]);
  const k = los.calkowita(4, 15);
  const koniec = (b - 1) * k;
  const poPierwszym = b * k;
  if (poPierwszym % (a - 1) !== 0) return null;
  const poczatek = (poPierwszym / (a - 1)) * a;
  return {
    klucz: `kl6.liczba-z-czesci:dwa:1/${a}:1/${b}:${koniec}`,
    tresc: `Pierwszego dnia sprzedano 1/${a} wszystkich jabłek, a drugiego dnia 1/${b} pozostałych. Zostało ${koniec} kg. Ile kilogramów jabłek było na początku?`,
    poprawna: zJednostka(poczatek, 'kg'),
    // Błąd: obie części liczone od całości.
    dystraktory: trzy(los, poczatek, [Math.round((koniec * a * b) / (a * b - a - b)), poPierwszym, koniec * a, poczatek + a * k, poczatek - a], (x) => zJednostka(x, 'kg')),
    omowienie: `Po drugim dniu zostało ${b - 1}/${b} tego, co było po pierwszym: przed drugim dniem ${koniec} : ${b - 1} · ${b} = ${poPierwszym} kg. To ${a - 1}/${a} całości, więc na początku ${poPierwszym} : ${a - 1} · ${a} = ${poczatek} kg. Odpowiedź: ${poczatek} kg.`,
  };
});

// --- Powiększanie i pomniejszanie o część liczby ---

const zmianaOCzesc = g('zmiana-o-czesc', [['powieksz', 'pomniejsz'], ['powieksz', 'pomniejsz', 'cena'], ['inna', 'cena', 'dwie']], (los, poziom, typ) => {
  const [l, m] = poziom === 1 ? [1, los.calkowita(2, 9)] : nieskracalny(los, 3, 9);
  const jedna = los.calkowita(...[[3, 12], [4, 20], [8, 30]][poziom - 1]);
  const n = m * jedna;
  const d = l * jedna;
  const obliczCzesc = `${l}/${m} liczby ${n} to ${n} : ${m}${l > 1 ? ` · ${l}` : ''} = ${d}.`;
  if (typ === 'powieksz' || typ === 'pomniejsz') {
    const plus = typ === 'powieksz';
    const w = plus ? n + d : n - d;
    const znak = plus ? '+' : '−';
    return {
      klucz: `kl6.zmiana-o-czesc:${typ}:${l}/${m}:${n}`,
      tresc: `Liczbę ${n} ${plus ? 'powiększ' : 'pomniejsz'} o ${l}/${m} tej liczby. Jaki jest wynik?`,
      poprawna: w,
      // Błąd: dodany lub odjęty sam licznik albo mianownik.
      dystraktory: trzy(los, w, [plus ? n + l : n - l, d, plus ? n - d : n + d, plus ? n + m : n - m, w + jedna]),
      omowienie: `${obliczCzesc} Wynik: ${n} ${znak} ${d} = ${w}. Odpowiedź: ${w}.`,
    };
  }
  const zl = (x) => zJednostka(x, 'zł');
  if (typ === 'cena') {
    const plus = los.liczba() < 0.5;
    const w = plus ? n + d : n - d;
    return {
      klucz: `kl6.zmiana-o-czesc:cena:${plus ? '+' : '−'}:${l}/${m}:${n}`,
      tresc: `Bilet kosztował ${n} zł. Jego cenę ${plus ? 'podniesiono' : 'obniżono'} o ${l}/${m} tej ceny. Ile kosztuje teraz?`,
      poprawna: zl(w),
      dystraktory: trzy(los, w, [d, plus ? n - d : n + d, plus ? n + l : n - l, w + jedna, w - jedna], zl),
      omowienie: `${l}/${m} ceny to ${n} : ${m}${l > 1 ? ` · ${l}` : ''} = ${d} zł. Nowa cena: ${n} ${plus ? '+' : '−'} ${d} = ${w} zł. Odpowiedź: ${w} zł.`,
    };
  }
  if (typ === 'inna') {
    // Część liczona od innej liczby niż ta, którą zmieniamy.
    const plus = los.liczba() < 0.5;
    const baza = d + los.calkowita(5, 90);
    const w = plus ? baza + d : baza - d;
    return {
      klucz: `kl6.zmiana-o-czesc:inna:${plus ? '+' : '−'}:${baza}:${l}/${m}:${n}`,
      tresc: `Jaka liczba jest ${plus ? 'większa' : 'mniejsza'} od ${baza} o ${l}/${m} liczby ${n}?`,
      poprawna: w,
      dystraktory: trzy(los, w, [plus ? baza + Math.round((baza * l) / m) : baza - Math.round((baza * l) / m), d, plus ? baza - d : baza + d, w + jedna, w - 1]),
      omowienie: `${obliczCzesc} Wynik: ${baza} ${plus ? '+' : '−'} ${d} = ${w}. Odpowiedź: ${w}.`,
    };
  }
  // Dwie zmiany po sobie: druga część liczona od nowej wartości.
  const a = los.calkowita(2, 6);
  const b = los.calkowita(2, 6);
  const start = a * b * los.calkowita(2, 8);
  const po = start + start / a;
  if (po % b !== 0) return null;
  const w = po - po / b;
  // Mnożnik daje cenę roweru od kilkuset do kilku tysięcy złotych.
  const f = start < 40 ? 50 : start < 100 ? 20 : 10;
  return {
    klucz: `kl6.zmiana-o-czesc:dwie:${start * f}:1/${a}:1/${b}`,
    tresc: `Rower kosztował ${lb(start * f)} zł. Najpierw cenę podniesiono o 1/${a}, a potem nową cenę obniżono o 1/${b}. Ile kosztuje rower po obu zmianach?`,
    poprawna: zl(w * f),
    // Błąd: obie części liczone od ceny początkowej.
    dystraktory: trzy(los, w, [start + start / a - start / b, po, start, w + a * b, w - a], (x) => zl(x * f)),
    omowienie: `Po podwyżce: ${lb(start * f)} + ${lb((start / a) * f)} = ${lb(po * f)} zł. Obniżka to 1/${b} nowej ceny, czyli ${lb(po * f)} : ${b} = ${lb((po / b) * f)} zł. Po obniżce: ${lb(po * f)} − ${lb((po / b) * f)} = ${lb(w * f)} zł. Odpowiedź: ${lb(w * f)} zł.`,
  };
});

// --- Porównywanie różnicowe ułamków ---

function dwaRozne(los, max) {
  for (;;) {
    const a = nieskracalny(los, 2, max);
    const b = nieskracalny(los, 2, max);
    const [x, y] = [u(...a), u(...b)];
    if (a[1] !== b[1] && !x.rowny(y)) return x.porownaj(y) > 0 ? [x, y] : [y, x];
  }
}

// Zapis "x = a/m, y = b/m" i dodawanie lub odejmowanie przy wspólnym mianowniku.
function dzialanieOpis(x, y, znak) {
  const [p, q] = [Number(x.mianownik), Number(y.mianownik)];
  const m = nww(p, q);
  const a = Number(x.licznik) * (m / p);
  const b = Number(y.licznik) * (m / q);
  const zamiany = [[x, a], [y, b]].filter(([q, l]) => String(q) !== `${l}/${m}`).map(([q, l]) => `${q} = ${l}/${m}`);
  return `${zamiany.length ? `${zamiany.join(', ')}; ` : ''}${a}/${m} ${znak} ${b}/${m} = ${znak === '+' ? a + b : a - b}/${m}`;
}
const roznicaOpis = (x, y) => dzialanieOpis(x, y, '−');

const roznicaUlamkow = g('roznica-ulamkow', [['o-ile', 'tekstowe', 'blizej'], ['o-ile', 'tekstowe', 'blizej', 'mniejsza'], ['dziesietne', 'blizej', 'mniejsza']], (los, poziom, typ) => {
  if (typ === 'blizej') {
    // Ułamki porównywane przez to, ile im brakuje do 1.
    const mianowniki = rozne(4, () => los.calkowita(...[[3, 9], [5, 15], [8, 24]][poziom - 1]));
    const braki = mianowniki.map((m) => {
      const k = poziom === 1 ? 1 : los.calkowita(1, poziom === 2 ? 2 : 3);
      return u(k, m);
    });
    const ulamki = braki.map((b) => u(1).odejmij(b));
    if (new Set(ulamki.map(String)).size < 4) return null;
    const nazwa = los.wybierz(['najbliżej', 'najdalej od']);
    let i = 0;
    for (let j = 1; j < 4; j++) if (braki[j].porownaj(braki[i]) === (nazwa === 'najbliżej' ? -1 : 1)) i = j;
    if (braki.filter((b) => b.rowny(braki[i])).length > 1) return null;
    const dobra = String(ulamki[i]);
    return {
      klucz: `kl6.roznica-ulamkow:blizej:${nazwa}:${ulamki.map(String).sort()}`,
      tresc: `Który z ułamków: ${los.tasuj(ulamki.map(String)).join('; ')} leży na osi liczbowej ${nazwa === 'najbliżej' ? 'najbliżej liczby 1' : 'najdalej od liczby 1'}?`,
      poprawna: dobra,
      dystraktory: ulamki.filter((_, j) => j !== i).map(String),
      omowienie: `Obliczamy, ile brakuje każdemu ułamkowi do 1: ${ulamki.map((x, j) => `dla ${x} to ${braki[j]}`).join(', ')}. ${nazwa === 'najbliżej' ? 'Najmniejszy' : 'Największy'} brak to ${braki[i]}. Odpowiedź: ${dobra}.`,
    };
  }
  if (typ === 'dziesietne') {
    let x;
    let y;
    do {
      x = u(los.calkowita(11, 95), 100);
      y = u(...nieskracalny(los, ...Array(2).fill(los.wybierz([2, 4, 5, 8, 20, 25]))));
    } while (x.rowny(y));
    const wiekszyDz = x.porownaj(y) > 0;
    const [a, b] = wiekszyDz ? [x, y] : [y, x];
    const w = a.odejmij(b);
    const nazwa = (q) => (q === x ? dz(x) : `${y}`);
    return {
      klucz: `kl6.roznica-ulamkow:dziesietne:${x}:${y}`,
      tresc: `O ile liczba ${nazwa(a)} jest większa od liczby ${nazwa(b)}? Wynik podaj jako ułamek dziesiętny.`,
      poprawna: dz(w),
      dystraktory: trzyWymierne(los, w, [a.dodaj(b), w.pomnoz(10), w.podziel(10), w.dodaj(u(1, 10)), w.dodaj(u(1, 100))], u(1, 100), dz),
      omowienie: `Zapisujemy obie liczby dziesiętnie: ${y} = ${dz(y)}. Odejmujemy mniejszą od większej: ${dz(a)} − ${dz(b)} = ${dz(w)}. Odpowiedź: ${dz(w)}.`,
    };
  }
  // Ilości soku tylko w mianownikach spotykanych przy litrze.
  let x;
  let y;
  do [x, y] = dwaRozne(los, poziom === 1 ? 6 : 12);
  while (typ === 'tekstowe' && ![x, y].every((q) => [2n, 4n, 5n, 8n, 10n].includes(q.mianownik)));
  const w = x.odejmij(y);
  const bledy = [
    u(Math.abs(Number(x.licznik - y.licznik)) || 1, Math.abs(Number(x.mianownik - y.mianownik))),
    x.dodaj(y), w.dodaj(u(1, Number(w.mianownik))), u(w.licznik, w.mianownik + 1n), u(w.licznik + 1n, w.mianownik + 1n),
  ];
  const odp = trzyWymierne(los, w, bledy, u(1, Number(w.mianownik)), mieszana);
  if (typ === 'tekstowe') {
    return {
      klucz: `kl6.roznica-ulamkow:tekstowe:${x}:${y}`,
      tresc: `Kasia wypiła ${x} litra soku, a Bartek ${y} litra soku. O ile litra więcej wypiła Kasia? ${NIESKRACALNY}`,
      poprawna: mieszana(w),
      dystraktory: odp,
      omowienie: `Od większej ilości odejmujemy mniejszą: ${roznicaOpis(x, y)}. Wynik: ${mieszana(w)}.`,
    };
  }
  if (typ === 'mniejsza') {
    return {
      klucz: `kl6.roznica-ulamkow:mniejsza:${x}:${w}`,
      tresc: `Jaka liczba jest o ${w} mniejsza od liczby ${x}? ${NIESKRACALNY}`,
      poprawna: mieszana(y),
      dystraktory: trzyWymierne(los, y, [x.dodaj(w), w, y.dodaj(u(1, Number(y.mianownik))), u(y.licznik, y.mianownik + 1n), u(y.licznik + 1n, y.mianownik + 1n)], u(1, Number(y.mianownik)), mieszana),
      omowienie: `Odejmujemy różnicę od podanej liczby: ${roznicaOpis(x, w)}. Wynik: ${mieszana(y)}.`,
    };
  }
  return {
    klucz: `kl6.roznica-ulamkow:o-ile:${x}:${y}`,
    tresc: `O ile ułamek ${x} jest większy od ułamka ${y}? ${NIESKRACALNY}`,
    poprawna: mieszana(w),
    dystraktory: odp,
    omowienie: `Sprowadzamy do wspólnego mianownika: ${roznicaOpis(x, y)}. Wynik: ${mieszana(w)}.`,
  };
});

// --- Kwadraty i sześciany ułamków ---

const potega = (x, k) => (k === 2 ? x.pomnoz(x) : x.pomnoz(x).pomnoz(x));
const ZNAK = { 2: '²', 3: '³' };
const rozpisz = (x, k) => `${Array(k).fill(x).join(' · ')} = ${potega(x, k)}`;

function ulamekDo(los, poziom) {
  const [l, m] = nieskracalny(los, 2, [9, 8, 6][poziom - 1]);
  return [l, m];
}

const potegiUlamkow = g('potegi-ulamkow', [['kwadrat', 'szescian', 'pole'], ['kwadrat', 'szescian', 'pole', 'objetosc'], ['szescian', 'suma', 'o-ile', 'objetosc']], (los, poziom, typ) => {
  // Sześciany liczb mieszanych z małymi mianownikami, żeby rachunki były wykonalne.
  const [l, m] = typ === 'kwadrat' || typ === 'pole' || poziom === 1 ? ulamekDo(los, poziom) : nieskracalny(los, 2, 4);
  // Od poziomu 2 (a w sześcianach od 3) podstawą bywa liczba mieszana.
  const calosci = poziom === 1 || (typ === 'szescian' && poziom === 2) ? 0 : los.calkowita(1, poziom === 2 ? 3 : 2);
  const x = u(calosci * m + l, m);
  const zamiana = calosci ? `${mieszana(x)} = ${x}. ` : '';
  const k = typ === 'kwadrat' || typ === 'pole' ? 2 : 3;
  const w = potega(x, k);
  // Błędy: mnożenie przez wykładnik, potęga samego licznika, osobno całości i ułamek.
  const bledy = [
    x.pomnoz(k), u(x.licznik ** BigInt(k), x.mianownik), u(x.licznik, x.mianownik ** BigInt(k)),
    ...(calosci ? [u(calosci ** k).dodaj(potega(u(l, m), k))] : []),
    potega(x, 5 - k),
  ];
  const krok = u(1, Number(w.mianownik));
  if (typ === 'kwadrat' || typ === 'szescian') {
    return {
      klucz: `kl6.potegi-ulamkow:${typ}:${x}`,
      tresc: `Oblicz: (${mieszana(x)})${ZNAK[k]}. ${NIESKRACALNY}`,
      poprawna: mieszana(w),
      dystraktory: trzyWymierne(los, w, bledy, krok, mieszana),
      omowienie: `${zamiana}${k === 2 ? 'Kwadrat to iloczyn dwóch' : 'Sześcian to iloczyn trzech'} jednakowych czynników: ${rozpisz(x, k)}. Wynik: ${mieszana(w)}.`,
    };
  }
  if (typ === 'pole' || typ === 'objetosc') {
    const jedn = typ === 'pole' ? 'm²' : 'm³';
    const format = (q) => ({ tekst: `${mieszana(q)} ${jedn}`, wartosc: q });
    return {
      klucz: `kl6.potegi-ulamkow:${typ}:${x}`,
      tresc: typ === 'pole'
        ? `Jakie pole ma kwadrat o boku długości ${mieszana(x)} m? ${NIESKRACALNY}`
        : `Jaką objętość ma sześcian o krawędzi długości ${mieszana(x)} m? ${NIESKRACALNY}`,
      poprawna: format(w),
      dystraktory: trzyWymierne(los, w, [x.pomnoz(typ === 'pole' ? 4 : 6), ...bledy], krok, format),
      omowienie: `${zamiana}${typ === 'pole' ? 'Pole kwadratu to bok razy bok' : 'Objętość sześcianu to iloczyn trzech krawędzi'}: ${rozpisz(x, k)}. Odpowiedź: ${mieszana(w)} ${jedn}.`,
    };
  }
  if (typ === 'o-ile') {
    const y = u(l, m);
    const kw = potega(y, 2);
    const r = y.odejmij(kw);
    return {
      klucz: `kl6.potegi-ulamkow:o-ile:${y}`,
      tresc: `O ile liczba ${y} jest większa od swojego kwadratu? ${NIESKRACALNY}`,
      poprawna: mieszana(r),
      dystraktory: trzyWymierne(los, r, [kw, y, y.dodaj(kw), u(l, m * m), r.dodaj(u(1, m))], u(1, m * m), mieszana),
      omowienie: `Kwadrat liczby: ${rozpisz(y, 2)}. Od liczby odejmujemy kwadrat: ${y} = ${l * m}/${m * m}, więc ${l * m}/${m * m} − ${l * l}/${m * m} = ${l * m - l * l}/${m * m}. Wynik: ${mieszana(r)}.`,
    };
  }
  const [c, d] = nieskracalny(los, 2, 4);
  const [a, b] = [u(l, m), u(c, d)];
  const suma = potega(a, 2).dodaj(potega(b, 3));
  return {
    klucz: `kl6.potegi-ulamkow:suma:${a}:${b}`,
    tresc: `Oblicz: (${a})² + (${b})³. ${NIESKRACALNY}`,
    poprawna: mieszana(suma),
    dystraktory: trzyWymierne(los, suma, [potega(a.dodaj(b), 2), a.pomnoz(2).dodaj(b.pomnoz(3)), potega(a, 2).dodaj(b.pomnoz(3)), a.pomnoz(2).dodaj(potega(b, 3))], u(1, Number(suma.mianownik)), mieszana),
    omowienie: `Najpierw potęgi: ${rozpisz(a, 2)} oraz ${rozpisz(b, 3)}. Potem dodawanie: ${potega(a, 2)} + ${potega(b, 3)} = ${suma}. Wynik: ${mieszana(suma)}.`,
  };
});

// --- Wyrażenia arytmetyczne ---

const liczbaDz = (los, min, max, miejsca = 1) => {
  let n;
  do n = los.calkowita(min, max);
  while (n % 10 === 0);
  return u(n, 10 ** miejsca);
};

// Zadanie z gotowym wyrażeniem; "format" decyduje o postaci odpowiedzi.
function wyrazenie(los, typ, { w, wyr, bledy, kroki, format = dz, krok = u(1), polecenie = '' }) {
  return {
    klucz: `kl6.wyrazenia-arytmetyczne:${typ}:${wyr}`,
    tresc: `Oblicz: ${wyr}.${polecenie}`,
    poprawna: format(w),
    dystraktory: trzyWymierne(los, w, bledy, krok, format),
    omowienie: `${kroki} Wynik: ${format(w)}.`,
  };
}

function potegiNaturalne(los, poziom) {
  const typ = 'potegi';
  if (poziom === 1) {
    const [a, b, c] = [los.calkowita(3, 30), los.calkowita(2, 6), los.calkowita(2, 9)];
    const w = a + b * c * c;
    return wyrazenie(los, typ, {
      w: u(w), wyr: `${a} + ${b} · ${c}²`,
      bledy: [u((a + b) * c * c), u(a + (b * c) ** 2), u(a + b * 2 * c)],
      kroki: `Najpierw potęga: ${c}² = ${c * c}. Potem mnożenie: ${b} · ${c * c} = ${b * c * c}. Na końcu dodawanie: ${a} + ${b * c * c} = ${w}.`,
    });
  }
  if (poziom === 2) {
    const r = los.wybierz([4, 6, 8]);
    const b = los.calkowita(2, 9);
    const c = los.wybierz([2, 4, 8]);
    const d = los.calkowita(3, 9);
    const w = r ** 3 / c + d * d;
    return wyrazenie(los, typ, {
      w: u(w), wyr: `(${r + b} − ${b})³ : ${c} + ${d}²`,
      bledy: [u(w - d * d + 2 * d), u(3 * r, c).dodaj(d * d), u(w + c), u(w + d)],
      kroki: `Najpierw nawias: ${r + b} − ${b} = ${r}. Potem potęgi: ${r}³ = ${r ** 3} oraz ${d}² = ${d * d}. Dalej dzielenie: ${r ** 3} : ${c} = ${r ** 3 / c}. Na końcu dodawanie: ${r ** 3 / c} + ${d * d} = ${w}.`,
    });
  }
  const [b, c] = [los.calkowita(2, 7), los.calkowita(2, 7)];
  const s = b + c;
  const dzielniki = Array.from({ length: s * s }, (_, i) => i + 1).filter((x) => x > 1 && x < s * s && (s * s) % x === 0);
  const d = los.wybierz(dzielniki);
  const a = los.calkowita(Math.ceil(Math.sqrt((s * s) / d)) + 1, 20);
  const e = los.calkowita(2, 5);
  const iloraz = (s * s) / d;
  const w = a * a - iloraz + e ** 3;
  return wyrazenie(los, typ, {
    w: u(w), wyr: `${a}² − (${b} + ${c})² : ${d} + ${e}³`,
    bledy: [u(a * a - iloraz - e ** 3), u(a * a - iloraz + 3 * e), u(2 * a - iloraz + e ** 3), u(w - b)],
    kroki: `Nawias: ${b} + ${c} = ${s}. Potęgi: ${a}² = ${a * a}, ${s}² = ${s * s} oraz ${e}³ = ${e ** 3}. Dzielenie: ${s * s} : ${d} = ${iloraz}. Od lewej do prawej: ${a * a} − ${iloraz} + ${e ** 3} = ${w}.`,
  });
}

// Nawiasy i działania na ułamkach dziesiętnych.
function nawiasyDziesietne(los) {
  const x = liczbaDz(los, 11, 89);
  const y = liczbaDz(los, 11, 89);
  const z = los.wybierz([u(2, 5), u(1, 2), u(3, 2), u(5, 2), u(4)]);
  const s = x.dodaj(y);
  const w = s.pomnoz(z);
  return wyrazenie(los, 'nawias', {
    w, wyr: `(${dz(x)} + ${dz(y)}) · ${dz(z)}`,
    bledy: [x.dodaj(y.pomnoz(z)), w.pomnoz(10), w.podziel(10), s.dodaj(z)],
    krok: u(1, 10),
    kroki: `Najpierw nawias: ${dz(x)} + ${dz(y)} = ${dz(s)}. Potem mnożenie: ${dz(s)} · ${dz(z)} = ${dz(w)}.`,
  });
}

// Ułamek zwykły i dziesiętny w jednym działaniu – trzeba ujednolicić postać.
function zamianaPostaci(los, poziom) {
  const [l, m] = nieskracalny(los, ...Array(2).fill(los.wybierz([2, 4, 5, 8])));
  const f = u(l, m);
  const x = liczbaDz(los, 11, 49);
  const plus = los.liczba() < 0.5 || x.porownaj(f) <= 0;
  const w = plus ? x.dodaj(f) : x.odejmij(f);
  const znak = plus ? '+' : '−';
  return wyrazenie(los, 'zamiana', {
    w, wyr: `${dz(x)} ${znak} ${l}/${m}`,
    polecenie: ' Wynik zapisz jako ułamek dziesiętny.',
    bledy: [plus ? x.dodaj(u(l, 10)) : x.dodaj(f), x.dodaj(u(Number(`${l}${m}`), 100)), w.dodaj(u(1, 10)), w.podziel(10)],
    krok: u(1, poziom === 1 ? 10 : 100),
    kroki: `Zapisujemy ułamek zwykły dziesiętnie: ${l}/${m} = ${dz(f)}. Liczymy: ${dz(x)} ${znak} ${dz(f)} = ${dz(w)}.`,
  });
}

// Dzielenie ułamka dziesiętnego przez zwykły.
function dzielenieMieszane(los) {
  const [l, m] = nieskracalny(los, ...Array(2).fill(los.wybierz([4, 5, 8])));
  const f = u(l, m);
  const iloraz = u(los.calkowita(3, 19), 2);
  const x = iloraz.pomnoz(f);
  // Dzielna z najwyżej dwiema cyframi po przecinku.
  if (x.mianownik === 1n || 100n % x.mianownik !== 0n) return null;
  return wyrazenie(los, 'dzielenie', {
    w: iloraz, wyr: `${dz(x)} : ${l}/${m}`, format: mieszana, polecenie: ` ${NIESKRACALNY}`,
    bledy: [x.pomnoz(f), f.podziel(x), x.podziel(m), iloraz.dodaj(1)],
    krok: u(1, 2),
    kroki: `Zamieniamy liczbę dziesiętną na ułamek: ${dz(x)} = ${x}. Dzielenie zastępujemy mnożeniem przez odwrotność: ${x} · ${f.odwrotnosc()} = ${iloraz}.`,
  });
}

function nawiasyZwykle(los) {
  const [a, b] = [u(...nieskracalny(los, 2, 8)), u(...nieskracalny(los, 2, 8))];
  if (a.rowny(b)) return null;
  const [x, y] = a.porownaj(b) > 0 ? [a, b] : [b, a];
  const z = u(...nieskracalny(los, 2, 8));
  const r = x.odejmij(y);
  const w = r.podziel(z);
  return wyrazenie(los, 'nawias-zwykle', {
    w, wyr: `(${x} − ${y}) : ${z}`, format: mieszana, polecenie: ` ${NIESKRACALNY}`,
    bledy: [r.pomnoz(z), x.odejmij(y.podziel(z)), z.podziel(r), x.dodaj(y).podziel(z)],
    krok: u(1, Number(w.mianownik)),
    kroki: `Najpierw nawias: ${x} − ${y} = ${r}. Dzielenie zastępujemy mnożeniem przez odwrotność: ${r} · ${z.odwrotnosc()} = ${w}.`,
  });
}

// Liczba mieszana, ułamek dziesiętny, dzielenie przez ułamek i potęga.
function mieszane(los) {
  const [l, m] = los.wybierz([[1, 2], [1, 4], [3, 4], [1, 5], [2, 5]]);
  const a = u(los.calkowita(1, 4) * m + l, m);
  const d = u(los.wybierz([25, 50, 75, 125, 150]), 100);
  const f = u(...los.wybierz([[1, 4], [1, 2], [3, 4], [1, 8], [3, 8], [5, 8]]));
  const s = u(los.wybierz([1, 2, 3, 5]), 10);
  const suma = a.dodaj(d);
  const iloraz = suma.podziel(f);
  const kw = s.pomnoz(s);
  const w = iloraz.odejmij(kw);
  if (w.porownaj(0) <= 0) return null;
  return wyrazenie(los, 'mieszane', {
    w, wyr: `(${mieszana(a)} + ${dz(d)}) : ${f} − ${dz(s)}²`, format: mieszana, polecenie: ` ${NIESKRACALNY}`,
    bledy: [suma.pomnoz(f).odejmij(kw), iloraz.odejmij(s.pomnoz(2)), a.dodaj(d.podziel(f)).odejmij(kw), iloraz.dodaj(kw)],
    krok: u(1, Number(w.mianownik)),
    kroki: `Zamieniamy liczby na ułamki zwykłe: ${mieszana(a)} = ${a}, a ${dz(d)} = ${d}. Nawias, po sprowadzeniu do wspólnego mianownika: ${dzialanieOpis(a, d, '+')}. Potęga: ${dz(s)}² = ${dz(kw)} = ${kw}. Dzielenie jako mnożenie przez odwrotność: ${suma} · ${f.odwrotnosc()} = ${iloraz}. Odejmowanie: ${dzialanieOpis(iloraz, kw, '−')}.`,
  });
}

function zadanieWieloetapowe(los, poziom) {
  if (poziom < 3) {
    const porcja = los.wybierz(poziom === 1 ? [u(1, 2), u(1, 4)] : [u(1, 4), u(3, 4), u(3, 10), u(2, 5)]);
    const n = los.calkowita(4, 24);
    const odlano = u(los.calkowita(1, 6), 2);
    const calosc = porcja.pomnoz(n).dodaj(odlano);
    return {
      klucz: `kl6.wyrazenia-arytmetyczne:zadanie:${calosc}:${odlano}:${porcja}`,
      tresc: `Baniak zawierał ${dz(calosc)} l soku. Odlano ${dz(odlano)} l, a resztę rozlano do butelek po ${dz(porcja)} l. Ile butelek napełniono?`,
      poprawna: String(n),
      // Błąd: pominięte odlanie soku.
      dystraktory: trzy(los, n, [Math.floor(Number(calosc.licznik * porcja.mianownik) / Number(calosc.mianownik * porcja.licznik)), n + 1, n - 1, n + 4, n * 2], String),
      omowienie: `Po odlaniu zostało ${dz(calosc)} − ${dz(odlano)} = ${dz(calosc.odejmij(odlano))} l. Dzielimy przez pojemność butelki: ${dz(calosc.odejmij(odlano))} : ${dz(porcja)} = ${n}. Odpowiedź: ${n}.`,
    };
  }
  const kg = u(los.wybierz([3, 5, 7, 9]), 2);
  const cena = los.calkowita(3, 8);
  const czesc = los.wybierz([u(1, 4), u(3, 4), u(1, 2)]);
  const cena2 = 4 * los.calkowita(6, 12);
  const a = kg.pomnoz(cena);
  const b = czesc.pomnoz(cena2);
  const razem = a.dodaj(b);
  const banknot = razem.porownaj(50) < 0 ? 50 : 100;
  const w = u(banknot).odejmij(razem);
  if (w.porownaj(0) <= 0) return null;
  const kwota = (q) => (q.mianownik === 1n ? dz(q) : zZerami(q, 2));
  const zl = (q) => ({ tekst: `${kwota(q)} zł`, wartosc: q });
  return {
    klucz: `kl6.wyrazenia-arytmetyczne:zadanie:${kg}·${cena}+${czesc}·${cena2}:${banknot}`,
    tresc: `Kupiono ${dz(kg)} kg jabłek po ${cena} zł za kilogram i ${czesc} kg sera po ${cena2} zł za kilogram. Ile reszty otrzymano z banknotu ${banknot} zł?`,
    poprawna: zl(w),
    dystraktory: trzyWymierne(los, w, [razem, u(banknot).odejmij(a), u(banknot).odejmij(kg.dodaj(cena)).odejmij(b), w.dodaj(10), w.odejmij(1)], u(1), zl),
    omowienie: `Jabłka: ${dz(kg)} · ${cena} = ${kwota(a)} zł. Ser: ${czesc} · ${cena2} = ${kwota(b)} zł. Razem ${kwota(a)} + ${kwota(b)} = ${kwota(razem)} zł. Reszta: ${banknot} − ${kwota(razem)} = ${kwota(w)} zł. Odpowiedź: ${zl(w).tekst}.`,
  };
}

const WYRAZENIA = {
  potegi: potegiNaturalne,
  nawias: nawiasyDziesietne,
  zamiana: zamianaPostaci,
  dzielenie: dzielenieMieszane,
  'nawias-zwykle': nawiasyZwykle,
  mieszane,
  zadanie: zadanieWieloetapowe,
};

const wyrazeniaArytmetyczne = g('wyrazenia-arytmetyczne', [
  ['potegi', 'nawias', 'zamiana', 'zadanie'],
  ['potegi', 'dzielenie', 'nawias-zwykle', 'zamiana', 'zadanie'],
  ['potegi', 'mieszane', 'dzielenie', 'nawias-zwykle', 'zadanie'],
], (los, poziom, typ) => WYRAZENIA[typ](los, poziom));

export default [rozwiniecia, liczbaZCzesci, zmianaOCzesc, roznicaUlamkow, potegiUlamkow, wyrazeniaArytmetyczne];
