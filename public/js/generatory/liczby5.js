// Klasa V – oś liczbowa (liczby naturalne) i podzielność liczb.

import { generator, lb, trzy, rozne, rosnaco, trzyZPuli, naCzesci } from './pomoc.js';
import { nwd } from './ulamki.js';
import { zTalii } from './talia5.js';

const g = (dzial, nazwa, generuj) => generator(`kl5.${dzial}.${nazwa}`, dzial, `kl5.${nazwa}`, generuj);
const nww = (a, b) => (a / nwd(a, b)) * b;
const dzielniki = (n) => Array.from({ length: n }, (_, i) => i + 1).filter((d) => n % d === 0);
const pierwsza = (n) => n > 1 && dzielniki(n).length === 2;
const zakres = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const czynniki = (n) => {
  const wynik = [];
  for (let p = 2; n > 1; p++) while (n % p === 0) { wynik.push(p); n /= p; }
  return wynik;
};
const PORZADKOWE = [null, 'pierwszy', 'drugi', 'trzeci', 'czwarty', 'piąty', 'szósty', 'siódmy', 'ósmy', 'dziewiąty'];
const KRESKI = [null, 'pierwsza', 'druga', 'trzecia', 'czwarta', 'piąta', 'szósta', 'siódma', 'ósma'];

// --- Oś liczbowa (opis słowny) ---

const osLiczbowa = g('liczby', 'os-liczbowa', (los, poziom) => {
  const typ = los.wybierz([['punkt', 'krok'], ['punkt', 'krok', 'kreska', 'srodek'], ['kreska', 'srodek', 'punkt']][poziom - 1]);
  const krok = los.wybierz([[2, 3, 4, 5, 10], [6, 8, 15, 20, 25], [30, 40, 50, 125, 250]][poziom - 1]);
  const a = los.calkowita(...[[0, 20], [10, 200], [100, 2000]][poziom - 1]);

  if (typ === 'punkt' || typ === 'krok') {
    const n = los.calkowita(...[[3, 5], [4, 8], [6, 9]][poziom - 1]);
    const b = a + n * krok;
    const wstep = `Na osi liczbowej odcinek od ${lb(a)} do ${lb(b)} podzielono na ${naCzesci(n)}.`;
    const czesc = `Długość jednej części to (${lb(b)} − ${lb(a)}) : ${n} = ${lb(krok)}.`;
    if (typ === 'krok') {
      return {
        klucz: `kl5.os-liczbowa:krok:${a}:${b}:${n}`,
        tresc: `${wstep} Jaką długość ma jedna część?`,
        poprawna: lb(krok),
        // Błąd: liczenie kresek zamiast części albo dzielenie samego końca odcinka.
        dystraktory: trzy(los, krok, [Math.round((b - a) / (n + 1)), Math.round(b / n), krok + 1, krok - 1, b - a], lb),
        omowienie: `${czesc} Odpowiedź: ${lb(krok)}.`,
      };
    }
    const k = los.calkowita(2, n - 1);
    const w = a + k * krok;
    return {
      klucz: `kl5.os-liczbowa:punkt:${a}:${b}:${n}:${k}`,
      tresc: `${wstep} Jaką liczbę oznacza ${PORZADKOWE[k]} punkt podziału, licząc od liczby ${lb(a)}?`,
      poprawna: lb(w),
      // Błędy: pominięty początek osi, pomyłka o jedną część.
      dystraktory: trzy(los, w, [k * krok, w - krok, w + krok, a + k, b - k * krok], lb, { krok }),
      omowienie: `${czesc} Liczymy: ${lb(a)} + ${k} · ${lb(krok)} = ${lb(w)}. Odpowiedź: ${lb(w)}.`,
    };
  }

  if (typ === 'kreska') {
    const i = los.calkowita(3, 4);
    const j = los.calkowita(i + 2, i + 4);
    const b = a + (i - 1) * krok;
    const w = a + (j - 1) * krok;
    return {
      klucz: `kl5.os-liczbowa:kreska:${a}:${b}:${i}:${j}`,
      tresc: `Na osi liczbowej kreski są w równych odstępach. Pierwsza kreska oznacza liczbę ${lb(a)}, a ${KRESKI[i]} – liczbę ${lb(b)}. Jaką liczbę oznacza ${KRESKI[j]} kreska?`,
      poprawna: lb(w),
      // Błąd: liczenie kresek zamiast odstępów.
      dystraktory: trzy(los, w, [a + j * krok, w - krok, w + krok, b + j * krok, j * krok], lb, { krok }),
      omowienie: `Od pierwszej do kreski numer ${i} jest odstępów: ${i - 1}. Jeden odstęp to (${lb(b)} − ${lb(a)}) : ${i - 1} = ${lb(krok)}. Do kreski numer ${j} jest odstępów: ${j - 1}, więc liczymy ${lb(a)} + ${j - 1} · ${lb(krok)} = ${lb(w)}. Odpowiedź: ${lb(w)}.`,
    };
  }

  const polowa = krok * los.calkowita(1, 4);
  const [m, b] = [a + polowa, a + 2 * polowa];
  if (poziom === 2) {
    return {
      klucz: `kl5.os-liczbowa:srodek:${a}:${b}`,
      tresc: `Jaka liczba leży na osi liczbowej dokładnie w połowie między ${lb(a)} a ${lb(b)}?`,
      poprawna: lb(m),
      dystraktory: trzy(los, m, [polowa, m + krok, m - krok, a + b, b - 1], lb, { krok }),
      omowienie: `Odległość między liczbami to ${lb(b)} − ${lb(a)} = ${lb(b - a)}. Połowa to ${lb(b - a)} : 2 = ${lb(polowa)}. Liczymy ${lb(a)} + ${lb(polowa)} = ${lb(m)}. Odpowiedź: ${lb(m)}.`,
    };
  }
  return {
    klucz: `kl5.os-liczbowa:koniec:${a}:${m}`,
    tresc: `Na osi liczbowej punkt S leży dokładnie w połowie odcinka AB. Punkt A oznacza liczbę ${lb(a)}, a punkt S – liczbę ${lb(m)}. Jaką liczbę oznacza punkt B?`,
    poprawna: lb(b),
    // Błąd: środek odcinka AS zamiast przedłużenia o tę samą długość.
    dystraktory: trzy(los, b, [a + Math.floor(polowa / 2), m + a, 2 * m, b - krok, b + krok], lb, { krok }),
    omowienie: `Odcinek AS ma długość ${lb(m)} − ${lb(a)} = ${lb(polowa)}. Odcinek SB jest tak samo długi, więc punkt B to ${lb(m)} + ${lb(polowa)} = ${lb(b)}. Odpowiedź: ${lb(b)}.`,
  };
});

// --- Cechy podzielności ---

const CECHY = {
  2: 'ostatnia cyfra jest parzysta',
  3: 'suma cyfr dzieli się przez 3',
  4: 'liczba utworzona z dwóch ostatnich cyfr dzieli się przez 4',
  5: 'ostatnią cyfrą jest 0 albo 5',
  9: 'suma cyfr dzieli się przez 9',
  10: 'ostatnią cyfrą jest 0',
  100: 'dwie ostatnie cyfry to 00',
};
const sumaCyfr = (n) => [...String(n)].reduce((s, c) => s + Number(c), 0);
const sprawdzenie = (n, d) => {
  if (d === 3 || d === 9) return `suma cyfr liczby ${lb(n)} to ${sumaCyfr(n)}`;
  if (d === 4) return `dwie ostatnie cyfry liczby ${lb(n)} to ${String(n).slice(-2)}`;
  if (d === 100) return `liczba ${lb(n)} kończy się cyframi ${String(n).slice(-2)}`;
  return `ostatnia cyfra liczby ${lb(n)} to ${n % 10}`;
};
const DZIELNIKI_POZIOMU = [[2, 5, 10], [3, 4, 9], [3, 4, 9, 100]];
const ROZMIAR = [[10, 999], [100, 9999], [1000, 99999]];

const cechyPodzielnosci = g('podzielnosc', 'cechy-podzielnosci', zTalii([['tak', 'nie', 'dzielnik'], ['tak', 'nie', 'dzielnik', 'cyfra'], ['dzielnik', 'cyfra', 'obie']], (los, poziom, typ) => {
  const [min, max] = ROZMIAR[poziom - 1];
  const d = los.wybierz(DZIELNIKI_POZIOMU[poziom - 1]);
  const wielokrotnosc = (k) => k * los.calkowita(Math.ceil(min / k), Math.floor(max / k));
  const inna = (warunek) => {
    let n;
    do n = los.calkowita(min, max);
    while (!warunek(n));
    return n;
  };

  if (typ === 'tak' || typ === 'nie') {
    const tak = typ === 'tak';
    const dobra = tak ? wielokrotnosc(d) : inna((n) => n % d !== 0);
    const zle = rozne(3, () => (tak ? inna((n) => n % d !== 0) : wielokrotnosc(d)));
    return {
      klucz: `kl5.cechy:${typ}:${d}:${rosnaco([dobra, ...zle])}`,
      tresc: `Która z liczb ${tak ? '' : 'nie '}dzieli się przez ${d}: ${los.tasuj([dobra, ...zle]).map(lb).join('; ')}?`,
      poprawna: lb(dobra),
      dystraktory: zle.map(lb),
      omowienie: `Liczba dzieli się przez ${d}, gdy ${CECHY[d]}. Sprawdzamy: ${sprawdzenie(dobra, d)}${tak ? `, więc dzieli się przez ${d}` : `, więc nie dzieli się przez ${d}`}. Odpowiedź: ${lb(dobra)}.`,
    };
  }

  if (typ === 'dzielnik') {
    const wszystkie = [2, 3, 4, 5, 9, 10, 100];
    let n;
    let pasujace;
    do {
      // Wielokrotność 100 nie zostawia trzech niepasujących dzielników.
      n = wielokrotnosc(d === 100 ? los.wybierz([3, 4, 9]) : d);
      pasujace = wszystkie.filter((x) => n % x === 0);
    } while (wszystkie.length - pasujace.length < 3);
    const dobra = los.wybierz(pasujace);
    const zle = los.tasuj(wszystkie.filter((x) => n % x !== 0)).slice(0, 3);
    return {
      klucz: `kl5.cechy:dzielnik:${n}:${rosnaco([dobra, ...zle])}`,
      tresc: `Przez którą liczbę dzieli się ${lb(n)}: ${los.tasuj([dobra, ...zle]).join('; ')}?`,
      poprawna: dobra,
      dystraktory: zle,
      omowienie: `Liczba dzieli się przez ${dobra}, gdy ${CECHY[dobra]}. Tutaj ${sprawdzenie(n, dobra)}, więc ${lb(n)} dzieli się przez ${dobra}. Odpowiedź: ${dobra}.`,
    };
  }

  if (typ === 'cyfra') {
    for (;;) {
      const s = String(wielokrotnosc(d));
      const i = d === 4 || d === 100 ? s.length - 2 : los.calkowita(1, s.length - 1);
      const podstaw = (c) => Number(s.slice(0, i) + c + s.slice(i + 1));
      const pasuja = zakres(0, 9).filter((c) => podstaw(c) % d === 0);
      const niepasuja = zakres(0, 9).filter((c) => !pasuja.includes(c));
      if (!pasuja.length || niepasuja.length < 3) continue;
      const dobra = los.wybierz(pasuja);
      const wzor = `${s.slice(0, i)}□${s.slice(i + 1)}`;
      const zle = los.tasuj(niepasuja).slice(0, 3);
      return {
        klucz: `kl5.cechy:cyfra:${d}:${wzor}:${rosnaco([dobra, ...zle])}`,
        tresc: `Którą cyfrę można wstawić w miejsce □ w liczbie ${wzor}, aby otrzymać liczbę podzielną przez ${d}: ${los.tasuj([dobra, ...zle]).join('; ')}?`,
        poprawna: String(dobra),
        dystraktory: zle.map(String),
        omowienie: `Liczba dzieli się przez ${d}, gdy ${CECHY[d]}. Po wstawieniu cyfry powstaje liczba ${lb(podstaw(dobra))} i ${sprawdzenie(podstaw(dobra), d)}, więc ta liczba dzieli się przez ${d}. Odpowiedź: ${dobra}.`,
      };
    }
  }

  const [x, y] = los.wybierz([[2, 3], [2, 9], [3, 5], [4, 9], [3, 10], [5, 9]]);
  const obie = nww(x, y);
  const dobra = wielokrotnosc(obie);
  // Błędne odpowiedzi spełniają tylko jeden z dwóch warunków albo żaden.
  const zle = [
    inna((n) => n % x === 0 && n % y !== 0),
    inna((n) => n % y === 0 && n % x !== 0),
    inna((n) => n % x !== 0 && n % y !== 0),
  ];
  return {
    klucz: `kl5.cechy:obie:${x}:${y}:${rosnaco([dobra, ...zle])}`,
    tresc: `Która z liczb dzieli się jednocześnie przez ${x} i przez ${y}: ${los.tasuj([dobra, ...zle]).map(lb).join('; ')}?`,
    poprawna: lb(dobra),
    dystraktory: zle.map(lb),
    omowienie: `Muszą być spełnione obie cechy: dla ${x} – ${CECHY[x]}, dla ${y} – ${CECHY[y]}. Tutaj ${sprawdzenie(dobra, x)} oraz ${sprawdzenie(dobra, y)}, więc obie cechy są spełnione. Odpowiedź: ${lb(dobra)}.`,
  };
}));

// --- Liczby pierwsze i złożone ---

// Liczby złożone, które łatwo wziąć za pierwsze, mają pierwszeństwo na wyższych poziomach.
const PULE = [zakres(2, 30), zakres(11, 60), zakres(30, 100)];
const powodZlozonej = (n) => {
  const p = czynniki(n)[0];
  return `${n} = ${p} · ${n / p}`;
};

const liczbyPierwsze = g('podzielnosc', 'liczby-pierwsze', zTalii([['pierwsza', 'zlozona', 'dzielniki'], ['pierwsza', 'zlozona', 'dzielniki', 'ile'], ['pierwsza', 'ile', 'nastepna']], (los, poziom, typ) => {
  const pula = PULE[poziom - 1];
  const pierwsze = pula.filter(pierwsza);
  const zlozone = pula.filter((n) => !pierwsza(n) && (poziom === 1 || n % 2 === 1));

  if (typ === 'pierwsza' || typ === 'zlozona') {
    const szukamPierwszej = typ === 'pierwsza';
    const dobra = los.wybierz(szukamPierwszej ? pierwsze : zlozone);
    const zle = los.tasuj(szukamPierwszej ? zlozone : pierwsze).slice(0, 3);
    return {
      klucz: `kl5.pierwsze:${typ}:${rosnaco([dobra, ...zle])}`,
      tresc: `Która z liczb jest ${szukamPierwszej ? 'pierwsza' : 'złożona'}: ${los.tasuj([dobra, ...zle]).join('; ')}?`,
      poprawna: dobra,
      dystraktory: zle,
      omowienie: szukamPierwszej
        ? `Liczba pierwsza ma dokładnie dwa dzielniki. Pozostałe liczby są złożone: ${zle.map(powodZlozonej).join(', ')}. Odpowiedź: ${dobra}.`
        : `Liczba złożona ma więcej niż dwa dzielniki, a ${powodZlozonej(dobra)}. Odpowiedź: ${dobra}.`,
    };
  }

  if (typ === 'dzielniki') {
    const n = los.calkowita(...(poziom === 1 ? [4, 30] : [20, 72]));
    const lista = dzielniki(n);
    const w = lista.length;
    return {
      klucz: `kl5.pierwsze:dzielniki:${n}`,
      tresc: `Ile dzielników ma liczba ${n}?`,
      poprawna: w,
      // Błąd: pominięte 1 i sama liczba.
      dystraktory: trzy(los, w, [w - 2, w - 1, w + 1, w + 2]),
      omowienie: `Dzielniki liczby ${n}: ${lista.join(', ')}. Jest ich ${w}. Odpowiedź: ${w}.`,
    };
  }

  if (typ === 'ile') {
    const w = los.calkowita(1, 4);
    const lista = los.tasuj([...los.tasuj(pierwsze).slice(0, w), ...los.tasuj(zlozone).slice(0, 6 - w)]);
    const znalezione = rosnaco(lista.filter(pierwsza));
    return {
      klucz: `kl5.pierwsze:ile:${rosnaco(lista)}`,
      tresc: `Ile liczb pierwszych jest wśród liczb: ${lista.join('; ')}?`,
      poprawna: w,
      dystraktory: trzyZPuli(los, w, [1, 2, 3, 4, 5, 6]),
      omowienie: `${w === 1 ? `Jedyna liczba pierwsza na tej liście to ${znalezione[0]}.` : `Liczby pierwsze z tej listy: ${znalezione.join(', ')}.`} Pozostałe mają więcej niż dwa dzielniki. Odpowiedź: ${w}.`,
    };
  }

  const n = los.calkowita(20, 89);
  const w = zakres(n + 1, 2 * n).find(pierwsza);
  const zlozonePo = zakres(n + 1, w + 12).filter((x) => !pierwsza(x) && x % 2 === 1);
  const dalsze = zakres(w + 1, w + 20).filter(pierwsza);
  return {
    klucz: `kl5.pierwsze:nastepna:${n}`,
    tresc: `Jaka jest najmniejsza liczba pierwsza większa od ${n}?`,
    poprawna: w,
    dystraktory: [...los.tasuj(zlozonePo).slice(0, 2), dalsze[0]],
    omowienie: `Sprawdzamy kolejne liczby większe od ${n}. ${w - n > 1 ? `Liczby od ${n + 1} do ${w - 1} są złożone. ` : ''}Liczba ${w} ma tylko dwa dzielniki: 1 i ${w}. Odpowiedź: ${w}.`,
  };
}));

// --- Wielokrotności, NWD i NWW ---

// Para o zadanym wspólnym dzielniku; czynniki względnie pierwsze.
function para(los, [dMin, dMax], max) {
  for (;;) {
    const d = los.calkowita(dMin, dMax);
    const x = los.calkowita(2, max);
    const y = los.calkowita(2, max);
    if (x !== y && nwd(x, y) === 1) return rosnaco([d * x, d * y]);
  }
}

// Poziom 3: dwa kroki (NWD i podział owoców, NWW i zegar, NWW razem z NWD).
function nwdNwwTrudne(los, typ) {
  const zapis = (min) => `${Math.floor(min / 60)}:${String(min % 60).padStart(2, '0')}`;
  if (typ === 'sklad') {
    const [a, b] = para(los, [6, 24], 9);
    const d = nwd(a, b);
    const w = a / d + b / d;
    return {
      klucz: `kl5.nwd-nww:sklad:${a}:${b}`,
      tresc: `Z ${a} jabłek i ${b} gruszek robimy jak najwięcej jednakowych paczek i wykorzystujemy wszystkie owoce. Ile owoców będzie w jednej paczce?`,
      poprawna: w,
      // Błąd: liczba paczek albo tylko jeden rodzaj owoców.
      dystraktory: trzy(los, w, [d, a / d, b / d, w + 1, w - 1]),
      omowienie: `Najpierw liczba paczek, czyli NWD liczb ${a} i ${b}: ${d}. Jabłek w paczce: ${a} : ${d} = ${a / d}. Gruszek w paczce: ${b} : ${d} = ${b / d}. Razem: ${a / d} + ${b / d} = ${w}. Odpowiedź: ${w}.`,
    };
  }
  if (typ === 'godzina') {
    let a;
    let b;
    do [a, b] = para(los, [3, 12], 7);
    while (nww(a, b) > 360);
    const m = nww(a, b);
    const start = los.calkowita(6, 14) * 60;
    const w = zapis(start + m);
    return {
      klucz: `kl5.nwd-nww:godzina:${a}:${b}:${start}`,
      tresc: `Autobus linii A odjeżdża co ${a} min, a autobus linii B co ${b} min. O ${zapis(start)} odjechały razem. O której godzinie po raz pierwszy znów odjadą razem?`,
      poprawna: w,
      // Błędy: iloczyn albo suma zamiast NWW.
      dystraktory: trzy(los, start + m, [start + a * b, start + a + b, start + 2 * m, start + m + a, start + m - b], zapis),
      omowienie: `Najmniejsza wspólna wielokrotność liczb ${a} i ${b} to ${m}, więc autobusy spotkają się po ${m} min. Licząc ${m} min od ${zapis(start)}, dostajemy ${w}. Odpowiedź: ${w}.`,
    };
  }
  const [a, b] = para(los, [2, 12], 9);
  const [d, m] = [nwd(a, b), nww(a, b)];
  const w = m - d;
  return {
    klucz: `kl5.nwd-nww:roznica:${a}:${b}`,
    tresc: `O ile najmniejsza wspólna wielokrotność liczb ${a} i ${b} jest większa od ich największego wspólnego dzielnika?`,
    poprawna: w,
    dystraktory: trzy(los, w, [m, m + d, a * b - d, Math.abs(b - a), w - d]),
    omowienie: `NWW liczb ${a} i ${b} to ${m}, a NWD to ${d}. Różnica: ${m} − ${d} = ${w}. Odpowiedź: ${w}.`,
  };
}

const nwdNww = g('podzielnosc', 'nwd-nww', zTalii([['wielokrotnosc', 'nwd', 'nww'], ['nwd', 'nww', 'paczki', 'spotkanie'], ['sklad', 'godzina', 'roznica']], (los, poziom, typ) => {
  if (poziom === 3) return nwdNwwTrudne(los, typ);
  if (typ === 'wielokrotnosc') {
    const n = los.calkowita(3, 12);
    const w = n * los.calkowita(2, 12);
    const zle = rozne(3, () => {
      let x;
      do x = los.calkowita(n + 1, 12 * n + 5);
      while (x % n === 0);
      return x;
    });
    return {
      klucz: `kl5.nwd-nww:wielokrotnosc:${n}:${rosnaco([w, ...zle])}`,
      tresc: `Która z liczb jest wielokrotnością liczby ${n}: ${los.tasuj([w, ...zle]).join('; ')}?`,
      poprawna: w,
      dystraktory: zle,
      omowienie: `Wielokrotność liczby ${n} otrzymujemy, mnożąc ${n} przez liczbę naturalną: ${n} · ${w / n} = ${w}. Odpowiedź: ${w}.`,
    };
  }

  const zNwd = typ === 'nwd' || typ === 'paczki';
  const [a, b] = zNwd
    ? para(los, [[2, 6], [4, 15]][poziom - 1], [5, 7][poziom - 1])
    : para(los, [[1, 3], [2, 6]][poziom - 1], [5, 7][poziom - 1]);
  const d = nwd(a, b);
  const w = zNwd ? d : nww(a, b);
  const bledy = zNwd
    ? [dzielniki(d).at(-2) ?? 1, b - a, nww(a, b), a, 2 * d, d + 1]
    : [a * b, nwd(a, b), a + b, 2 * w, w + a, w - b];
  let tresc;
  if (typ === 'paczki') tresc = `Z ${a} jabłek i ${b} gruszek robimy jednakowe paczki. Wykorzystujemy wszystkie owoce. Jaka jest największa możliwa liczba paczek?`;
  else if (typ === 'spotkanie') tresc = `Autobus linii A odjeżdża co ${a} min, a autobus linii B co ${b} min. Właśnie odjechały razem. Po ilu minutach po raz pierwszy znów odjadą razem?`;
  else if (typ === 'nwd') tresc = `Jaki jest największy wspólny dzielnik liczb ${a} i ${b}?`;
  else tresc = `Jaka jest najmniejsza wspólna wielokrotność liczb ${a} i ${b}?`;
  const opis = zNwd
    ? `Szukamy największej liczby, przez którą dzielą się ${a} i ${b}. To ${d}, bo ${a} = ${d} · ${a / d} oraz ${b} = ${d} · ${b / d}, a liczby ${a / d} i ${b / d} nie mają wspólnego dzielnika większego od 1.`
    : `Szukamy najmniejszej liczby, która dzieli się przez ${a} i przez ${b}. To ${w}, bo ${w} = ${a} · ${w / a} oraz ${w} = ${b} · ${w / b}.`;
  return {
    klucz: `kl5.nwd-nww:${typ}:${a}:${b}`,
    tresc,
    poprawna: w,
    dystraktory: trzy(los, w, bledy),
    omowienie: `${opis} Odpowiedź: ${w}.`,
  };
}));

// --- Rozkład na czynniki pierwsze ---

const iloczyn = (lista) => lista.join(' · ');
const WYKLADNIKI = { 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
const potegowo = (lista) => [...new Set(lista)]
  .map((p) => {
    const k = lista.filter((x) => x === p).length;
    return `${p}${k > 1 ? WYKLADNIKI[k] : ''}`;
  })
  .join(' · ');

const rozklad = g('podzielnosc', 'rozklad-na-czynniki', zTalii([['rozklad', 'liczba', 'brakujacy'], ['najwiekszy', 'suma', 'iloczyn'], ['rozklad', 'liczba', 'rozne']], (los, poziom, typ) => {
  const [min, max] = [[12, 50], [40, 100], [100, 500]][poziom - 1];
  let n;
  let lista;
  do {
    n = los.calkowita(min, max);
    lista = czynniki(n);
    // pp2017 II.14: co najwyżej jeden czynnik pierwszy większy niż 10.
  } while (lista.length < 3 || lista.at(-1) > 13 || lista.filter((p) => p > 10).length > 1);
  const zapis = poziom === 3 ? potegowo : iloczyn;
  const rozneCzynniki = [...new Set(lista)];

  // Poziom 2: pytania, które wymagają wykonania rozkładu i użycia go.
  if (typ === 'najwiekszy') {
    const w = lista.at(-1);
    return {
      klucz: `kl5.rozklad:najwiekszy:${n}`,
      tresc: `Jaki jest największy czynnik pierwszy liczby ${n}?`,
      poprawna: w,
      // Błąd: największy dzielnik, niekoniecznie pierwszy.
      dystraktory: trzy(los, w, [n / lista[0], lista[0], lista.at(-1) * lista.at(-2), n, w + 2]),
      omowienie: `${n} = ${iloczyn(lista)}. Największa liczba w tym rozkładzie to ${w}. Odpowiedź: ${w}.`,
    };
  }
  if (typ === 'suma') {
    const w = rozneCzynniki.reduce((s, x) => s + x, 0);
    return {
      klucz: `kl5.rozklad:suma:${n}`,
      tresc: `Ile wynosi suma różnych czynników pierwszych liczby ${n}?`,
      poprawna: w,
      // Błąd: dodane także powtórzenia.
      dystraktory: trzy(los, w, [lista.reduce((s, x) => s + x, 0), rozneCzynniki.length, w + 1, w - 1, w + 2]),
      omowienie: `${n} = ${iloczyn(lista)}. Różne czynniki to ${rozneCzynniki.join(', ')}${rozneCzynniki.length > 1 ? `, a ich suma: ${rozneCzynniki.join(' + ')} = ${w}` : ''}. Odpowiedź: ${w}.`,
    };
  }
  if (typ === 'iloczyn') {
    const x = lista[0] * lista.at(-1);
    const y = n / x;
    const zgubiony = iloczyn(lista.slice(1));
    const zmieniony = iloczyn([...lista.slice(0, -1), lista.at(-1) === 2 ? 3 : 2].sort((a, b) => a - b));
    const nadmiar = iloczyn([...lista, lista.at(-1)]);
    return {
      klucz: `kl5.rozklad:iloczyn:${x}:${y}`,
      tresc: `Który zapis jest rozkładem na czynniki pierwsze iloczynu ${x} · ${y}?`,
      poprawna: iloczyn(lista),
      // Błąd: zostawione czynniki złożone.
      dystraktory: [`${x} · ${y}`, ...los.tasuj([zgubiony, zmieniony, nadmiar]).slice(0, 2)],
      omowienie: `Rozkładamy każdy czynnik osobno: ${x} = ${iloczyn(czynniki(x))} oraz ${y} = ${iloczyn(czynniki(y))}. Po ułożeniu czynników od najmniejszego: ${iloczyn(lista)}. Odpowiedź: ${iloczyn(lista)}.`,
    };
  }

  if (typ === 'rozklad') {
    // Błędy: czynnik złożony, zgubiony czynnik, zły czynnik.
    const zlozony = zapis([lista[0] * lista[1], ...lista.slice(2)].sort((a, b) => a - b));
    const zgubiony = zapis(lista.slice(1));
    const zmieniony = zapis([...lista.slice(0, -1), lista.at(-1) === 2 ? 3 : 2].sort((a, b) => a - b));
    const nadmiar = zapis([...lista, lista.at(-1)]);
    return {
      klucz: `kl5.rozklad:zapis:${n}:${poziom === 3 ? 'potegi' : 'iloczyn'}`,
      tresc: `Który zapis${poziom === 3 ? ' (z użyciem potęg)' : ''} jest rozkładem liczby ${n} na czynniki pierwsze?`,
      poprawna: zapis(lista),
      dystraktory: [zlozony, ...los.tasuj([zgubiony, zmieniony, nadmiar]).slice(0, 2)],
      omowienie: `Dzielimy kolejno przez liczby pierwsze: ${n} = ${iloczyn(lista)}. Wszystkie czynniki muszą być pierwsze. Odpowiedź: ${zapis(lista)}.`,
    };
  }
  if (typ === 'liczba') {
    return {
      klucz: `kl5.rozklad:liczba:${n}`,
      tresc: `Jaką liczbę przedstawia rozkład na czynniki pierwsze ${zapis(lista)}?`,
      poprawna: n,
      dystraktory: trzy(los, n, [lista.reduce((s, x) => s + x, 0), n / lista[0], n * lista[0], n + lista.at(-1), n - lista.at(-1)]),
      omowienie: `Mnożymy czynniki: ${iloczyn(lista)} = ${n}. Odpowiedź: ${n}.`,
    };
  }
  if (typ === 'brakujacy') {
    const i = los.calkowita(0, lista.length - 1);
    const p = lista[i];
    const z = lista.map((x, j) => (j === i ? '□' : x));
    return {
      klucz: `kl5.rozklad:brakujacy:${n}:${p}`,
      tresc: `Jaka liczba pierwsza powinna stać w miejscu □: ${n} = ${iloczyn(z)}?`,
      poprawna: p,
      dystraktory: trzyZPuli(los, p, [2, 3, 5, 7, 11, 13]),
      omowienie: `Iloczyn pozostałych czynników to ${n / p}. Brakujący czynnik to ${n} : ${n / p} = ${p}. Odpowiedź: ${p}.`,
    };
  }
  const w = new Set(lista).size;
  return {
    klucz: `kl5.rozklad:rozne:${n}`,
    tresc: `Ile różnych liczb pierwszych występuje w rozkładzie liczby ${n} na czynniki pierwsze?`,
    poprawna: w,
    // Błąd: liczenie wszystkich czynników razem z powtórzeniami.
    dystraktory: trzy(los, w, [lista.length, w + 1, w - 1, w + 2]),
    omowienie: `${n} = ${iloczyn(lista)}. Różne liczby pierwsze to ${[...new Set(lista)].join(', ')}, więc jest ich ${w}. Odpowiedź: ${w}.`,
  };
}));

export default [osLiczbowa, cechyPodzielnosci, liczbyPierwsze, nwdNww, rozklad];
