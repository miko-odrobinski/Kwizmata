// Klasa VI – geometria opisana słownie: punkty i odcinki, kąty oraz pola figur złożonych.
// Rysowanie i mierzenie przyrządami nie są tu sprawdzane.

import { generator, lb, u, dz, trzy, trzyWymierne, formy, rozne, rosnaco, trzyZPuli, zJednostka } from './pomoc.js';
import { zTalii } from './talia5.js';

const g = (dzial, nazwa, typy, zbuduj) => generator(`kl6.${dzial}.${nazwa}`, dzial, `kl6.${nazwa}`, zTalii(typy, zbuduj));

const wynik = (los, klucz, tresc, w, jednostka, bledy, opis) => {
  const odstep = jednostka === '°' ? '' : ' ';
  const jako = (x) => (jednostka ? { tekst: `${lb(x)}${odstep}${jednostka}`, wartosc: x } : lb(x));
  return {
    klucz,
    tresc,
    poprawna: jako(w),
    dystraktory: trzy(los, w, bledy.filter(Number.isInteger), jako),
    omowienie: `${opis} Odpowiedź: ${jako(w).tekst ?? jako(w)}.`,
  };
};

// Długość podana w milimetrach, zapisana w centymetrach.
const cm = (mm) => ({ tekst: `${dz(u(mm, 10))} cm`, wartosc: u(mm, 10) });
const wCm = (mm) => cm(mm).tekst;

// --- Punkty, proste i odcinki ---

const POJECIA = [
  ['ma początek i koniec', 'odcinek', 'Odcinek jest ograniczony z obu stron dwoma punktami.'],
  ['ma początek, ale nie ma końca', 'półprosta', 'Półprosta zaczyna się w punkcie i biegnie bez końca w jedną stronę.'],
  ['jest linią bez początku i końca, która się nie zakrzywia', 'prosta', 'Prostą można przedłużać bez końca w obie strony.'],
  ['nie ma długości, szerokości ani grubości i oznacza tylko położenie', 'punkt', 'Punkt wskazuje samo miejsce.'],
  ['ma długość, którą można zmierzyć', 'odcinek', 'Prosta i półprosta są nieskończone, więc zmierzyć można tylko odcinek.'],
  ['jest częścią prostej między dwoma punktami, razem z tymi punktami', 'odcinek', 'Takie dwa punkty to końce odcinka.'],
  ['ma dokładnie jeden koniec', 'półprosta', 'Półprosta kończy się tylko w swoim początku, a w drugą stronę biegnie bez końca.'],
  ['powstaje po obu stronach punktu, który dzieli prostą na dwie części', 'półprosta', 'Punkt dzieli prostą na dwie półproste o wspólnym początku.'],
  ['można przedłużać bez końca w obie strony', 'prosta', 'Tak przedłuża się tylko prostą, bo nie ma ona końców.'],
  ['rysujemy jako kropkę i oznaczamy wielką literą', 'punkt', 'Kropka wskazuje położenie punktu, a litera go nazywa.'],
];
const OBIEKTY = ['punkt', 'prosta', 'półprosta', 'odcinek'];
const PUNKTY = 'ABCDEFGHIJ';
const punktow = (n) => `${n} ${formy(n, 'punkt', 'różne punkty', 'różnych punktów')}`;

const punktyOdcinki = g('figury', 'punkty-i-odcinki', [['pojecie', 'odcinki', 'prostopadla'], ['odcinki', 'polproste', 'na-prostej', 'najkrotszy'], ['na-prostej', 'ile-punktow', 'rownolegle', 'srodek']], (los, poziom, typ) => {
  const klucz = (dane) => `kl6.punkty-i-odcinki:${typ}:${dane}`;
  if (typ === 'pojecie') {
    const i = los.calkowita(0, POJECIA.length - 1);
    const [cecha, dobra, opis] = POJECIA[i];
    return {
      klucz: klucz(i),
      tresc: `Co ${cecha}?`,
      poprawna: dobra,
      dystraktory: trzyZPuli(los, dobra, OBIEKTY),
      omowienie: `${opis} Odpowiedź: ${dobra}.`,
    };
  }
  if (typ === 'odcinki' || typ === 'ile-punktow') {
    const n = los.calkowita(...(poziom === 1 ? [3, 6] : poziom === 2 ? [4, 8] : [5, 10]));
    const w = (n * (n - 1)) / 2;
    const suma = Array.from({ length: n - 1 }, (_, i) => n - 1 - i).join(' + ');
    if (typ === 'odcinki') {
      return wynik(los, klucz(n), `Na prostej zaznaczono ${punktow(n)}. Ile jest wszystkich odcinków o końcach w tych punktach?`, w, '', [n - 1, n, n * (n - 1), w + 1],
        `Z pierwszego punktu do następnych ${formy(n - 1, 'prowadzi', 'prowadzą', 'prowadzi')} ${n - 1} ${formy(n - 1, 'odcinek', 'odcinki', 'odcinków')}, z drugiego o jeden mniej i tak dalej: ${suma} = ${w}.`);
    }
    return wynik(los, klucz(n), `Na prostej zaznaczono kilka różnych punktów. Wszystkich odcinków o końcach w tych punktach jest ${w}. Ile punktów zaznaczono?`, n, '', [n - 1, n + 1, w - 1, n + 2],
      `Dla ${n} punktów liczba odcinków to ${suma} = ${w}.`);
  }
  if (typ === 'polproste') {
    const n = los.calkowita(2, 9);
    return wynik(los, klucz(n), `Na prostej zaznaczono ${punktow(n)}. Ile różnych półprostych tej prostej ma początek w którymś z tych punktów?`, 2 * n, '', [n, n + 1, n - 1, 4 * n],
      `Każdy punkt dzieli prostą na dwie półproste o początku w tym punkcie: 2 · ${n} = ${2 * n}.`);
  }
  if (typ === 'prostopadla' || typ === 'najkrotszy') {
    // Odcinek prostopadły jest najkrótszy, więc pozostałe muszą być dłuższe.
    const h = los.calkowita(12, 90);
    const inne = rozne(3, () => h + los.calkowita(3, 45));
    const litery = los.tasuj(['A', 'B', 'C', 'D']);
    const opis = los.tasuj([h, ...inne]).map((x) => [x, x === h ? litery[0] : litery[1 + inne.indexOf(x)]]);
    const lista = opis.map(([x, l]) => `P${l} = ${wCm(x)}`).join(', ');
    const prosta = `Punkty A, B, C i D leżą na prostej k, a punkt P leży poza nią. Odcinki mają długości: ${lista}.`;
    const tresc = typ === 'prostopadla'
      ? `${prosta} Odcinek P${litery[0]} jest prostopadły do prostej k. Jaka jest odległość punktu P od tej prostej?`
      : `${prosta} Jeden z tych odcinków jest prostopadły do prostej k. Jaka jest odległość punktu P od tej prostej?`;
    return {
      klucz: klucz(`${rosnaco([h, ...inne])}`),
      tresc,
      poprawna: cm(h),
      dystraktory: inne.map(cm),
      omowienie: `Odległość punktu od prostej to długość odcinka prostopadłego, a zarazem najkrótszego. To odcinek P${litery[0]}. Odpowiedź: ${wCm(h)}.`,
    };
  }
  if (typ === 'na-prostej') {
    const [p, q] = rozne(2, () => los.calkowita(12, 90));
    if (poziom === 2) {
      const calosc = los.liczba() < 0.5;
      const w = calosc ? p + q : p;
      return {
        klucz: klucz(`${calosc ? 'calosc' : 'czesc'}:${p}:${q}`),
        tresc: calosc
          ? `Punkt B leży na odcinku AC. AB = ${wCm(p)}, a BC = ${wCm(q)}. Jaką długość ma odcinek AC?`
          : `Punkt B leży na odcinku AC. AC = ${wCm(p + q)}, a BC = ${wCm(q)}. Jaką długość ma odcinek AB?`,
        poprawna: cm(w),
        dystraktory: trzyWymierne(los, u(w, 10), [u(calosc ? Math.abs(p - q) : p + 2 * q, 10), u(w + 10, 10), u(w - 1, 10), u(w + 1, 10)], u(1, 1), (x) => ({ tekst: `${dz(x)} cm`, wartosc: x })),
        omowienie: calosc
          ? `Odcinek AC składa się z AB i BC: ${dz(u(p, 10))} + ${dz(u(q, 10))} = ${dz(u(w, 10))} cm. Odpowiedź: ${wCm(w)}.`
          : `Od całego odcinka odejmujemy część BC: ${dz(u(p + q, 10))} − ${dz(u(q, 10))} = ${dz(u(w, 10))} cm. Odpowiedź: ${wCm(w)}.`,
      };
    }
    const d = los.calkowita(12, 90);
    const calosc = p + q + d;
    return {
      klucz: klucz(`cztery:${calosc}:${p}:${d}`),
      tresc: `Na odcinku AD leżą kolejno punkty B i C. AD = ${wCm(calosc)}, AB = ${wCm(p)}, a CD = ${wCm(d)}. Jaką długość ma odcinek BC?`,
      poprawna: cm(q),
      dystraktory: trzyWymierne(los, u(q, 10), [u(calosc - p, 10), u(calosc - d, 10), u(p + d, 10), u(q + 10, 10)], u(1, 1), (x) => ({ tekst: `${dz(x)} cm`, wartosc: x })),
      omowienie: `Od całego odcinka odejmujemy obie skrajne części: ${dz(u(calosc, 10))} − ${dz(u(p, 10))} − ${dz(u(d, 10))} = ${dz(u(q, 10))} cm. Odpowiedź: ${wCm(q)}.`,
    };
  }
  if (typ === 'srodek') {
    const a = 2 * los.calkowita(8, 60);
    let b = 2 * los.calkowita(8, 60);
    if (a === b) b += 2;
    const w = (a + b) / 2;
    return {
      klucz: klucz(`${rosnaco([a, b])}`),
      tresc: `Punkt B leży na odcinku AC, AB = ${wCm(a)} i BC = ${wCm(b)}. Punkt M to środek odcinka AB, a N to środek odcinka BC. Jaką długość ma odcinek MN?`,
      poprawna: cm(w),
      dystraktory: trzyWymierne(los, u(w, 10), [u(a + b, 10), u(Math.abs(a - b), 20), u(a, 10), u(b, 10)], u(1, 1), (x) => ({ tekst: `${dz(x)} cm`, wartosc: x })),
      omowienie: `MB to połowa AB, a BN to połowa BC: ${dz(u(a / 2, 10))} + ${dz(u(b / 2, 10))} = ${dz(u(w, 10))} cm. Odpowiedź: ${wCm(w)}.`,
    };
  }
  // Trzy proste równoległe: odległość skrajnych zależy od ich kolejności.
  const [p, q] = rozne(2, () => los.calkowita(2, 30)).sort((x, y) => y - x);
  const miedzy = los.liczba() < 0.5;
  const w = miedzy ? p + q : p - q;
  return wynik(los, klucz(`${miedzy}:${p}:${q}`),
    `Proste k, l i m są równoległe. Odległość prostej l od prostej k wynosi ${p} cm, a od prostej m ${q} cm. Prosta ${miedzy ? 'l leży między prostymi k i m' : 'm leży między prostymi k i l'}. Jaka jest odległość między prostymi k i m?`,
    w, 'cm', [miedzy ? p - q : p + q, p, q, w + 1],
    miedzy ? `Prosta l jest w środku, więc odległości dodajemy: ${p} + ${q} = ${w}.` : `Prosta m jest w środku, więc odejmujemy: ${p} − ${q} = ${w}.`);
});

// --- Kąty: nazwy elementów i porównywanie ---

const TROJKI = [['A', 'B', 'C'], ['K', 'L', 'M'], ['P', 'Q', 'R'], ['D', 'E', 'F'], ['X', 'Y', 'Z'], ['M', 'O', 'N']];
const GRECKIE = ['α', 'β', 'γ', 'δ'];
const KOLEJNE = [[0, 1, 2], [1, 0, 2], [2, 0, 1], [0, 2, 1], [1, 2, 0], [2, 1, 0]];

const katy = g('figury', 'mierzenie-katow', [['wierzcholek', 'ramiona', 'porownaj'], ['ramiona', 'porownaj', 'kolejnosc', 'zegar'], ['porownaj-zalezne', 'kolejnosc', 'zegar', 'o-ile']], (los, poziom, typ) => {
  const klucz = (dane) => `kl6.mierzenie-katow:${typ}:${dane}`;
  if (typ === 'wierzcholek' || typ === 'ramiona') {
    const t = los.wybierz(TROJKI);
    const [a, w, c] = los.tasuj(t);
    const nazwa = `${a}${w}${c}`;
    if (typ === 'wierzcholek') {
      return {
        klucz: klucz(nazwa),
        tresc: `Który punkt jest wierzchołkiem kąta ${nazwa}?`,
        poprawna: `punkt ${w}`,
        dystraktory: [`punkt ${a}`, `punkt ${c}`, `punkt ${'STUW'[los.calkowita(0, 3)]}`],
        omowienie: `W trzyliterowej nazwie kąta wierzchołek zapisujemy w środku. Odpowiedź: punkt ${w}.`,
      };
    }
    const dobra = `półproste ${w}${a} i ${w}${c}`;
    return {
      klucz: klucz(nazwa),
      tresc: `Które półproste są ramionami kąta ${nazwa}?`,
      poprawna: dobra,
      dystraktory: [`półproste ${a}${w} i ${c}${w}`, `półproste ${a}${w} i ${a}${c}`, `półproste ${c}${a} i ${c}${w}`],
      omowienie: `Ramiona wychodzą z wierzchołka ${w}, a litera wierzchołka stoi w nazwie półprostej na początku. Odpowiedź: ${dobra}.`,
    };
  }
  if (typ === 'porownaj' || typ === 'kolejnosc') {
    // Cztery różne miary kątów wypukłych.
    const miary = rozne(4, () => los.calkowita(5, 175));
    // Poziom 1: miary podane wprost; 2: część jako suma; 3: sumy i różnice.
    const zapis = miary.map((m, i) => {
      if (poziom === 3 && i % 2 === 0) return `${GRECKIE[i]} = 180° − ${180 - m}°`;
      if (poziom === 1 || i % 2 === 0) return `${GRECKIE[i]} = ${m}°`;
      const d = los.calkowita(1, m - 1);
      return `${GRECKIE[i]} = ${m - d}° + ${d}°`;
    }).join(', ');
    const posortowane = [...miary.keys()].sort((x, y) => miary[x] - miary[y]);
    const obliczone = miary.map((m, i) => `${GRECKIE[i]} = ${m}°`).join(', ');
    if (typ === 'porownaj') {
      const najwiekszy = los.liczba() < 0.5;
      const i = posortowane[najwiekszy ? 3 : 0];
      return {
        klucz: klucz(`${najwiekszy}:${miary}`),
        tresc: `Dane są kąty: ${zapis}. Który z nich jest ${najwiekszy ? 'największy' : 'najmniejszy'}?`,
        poprawna: GRECKIE[i],
        dystraktory: GRECKIE.filter((_, j) => j !== i),
        omowienie: `Porównujemy miary: ${obliczone}. ${najwiekszy ? 'Największą' : 'Najmniejszą'} ma kąt ${GRECKIE[i]}. Odpowiedź: ${GRECKIE[i]}.`,
      };
    }
    const napis = (kolejnosc) => kolejnosc.map((i) => GRECKIE[i]).join(', ');
    const trzyKaty = posortowane.slice(0, 3);
    const nazwy = rosnaco(trzyKaty).map((i) => zapis.split(', ')[i]).join(', ');
    const dobra = napis(trzyKaty);
    return {
      klucz: klucz(nazwy),
      tresc: `Dane są kąty: ${nazwy}. Który zapis przedstawia je w kolejności od najmniejszego do największego?`,
      poprawna: dobra,
      dystraktory: los.tasuj(KOLEJNE.slice(1)).slice(0, 3).map((p) => napis(p.map((i) => trzyKaty[i]))),
      omowienie: `Im większa miara, tym większy kąt: ${trzyKaty.map((i) => `${GRECKIE[i]} = ${miary[i]}°`).join(', ')}. Odpowiedź: ${dobra}.`,
    };
  }
  if (typ === 'zegar') {
    if (poziom === 2) {
      // Cztery godziny o różnych kątach między wskazówkami.
      const katGodziny = (h) => Math.min(h, 12 - h) * 30;
      const godziny = los.tasuj([1, 2, 3, 4, 5, 6]).slice(0, 4).map((k) => (k === 6 || los.liczba() < 0.5 ? k : 12 - k));
      const najwiekszy = los.liczba() < 0.5;
      const h = rosnaco(godziny.map(katGodziny))[najwiekszy ? 3 : 0];
      const dobra = godziny.find((x) => katGodziny(x) === h);
      return {
        klucz: klucz(`${najwiekszy}:${rosnaco(godziny)}`),
        tresc: `Wskazówki zegara tworzą dwa kąty. Porównaj mniejszy z nich o godzinach ${rosnaco(godziny).map((x) => `${x}:00`).join('; ')}. O której godzinie jest on ${najwiekszy ? 'największy' : 'najmniejszy'}?`,
        poprawna: { tekst: `o ${dobra}:00`, wartosc: dobra },
        dystraktory: godziny.filter((x) => x !== dobra).map((x) => ({ tekst: `o ${x}:00`, wartosc: x })),
        omowienie: `Między sąsiednimi cyframi tarczy jest 30°. Miary kątów: ${rosnaco(godziny).map((x) => `${x}:00 – ${katGodziny(x)}°`).join(', ')}. Odpowiedź: o ${dobra}:00.`,
      };
    }
    const h = los.wybierz([1, 2, 3, 4, 5, 7, 8, 9, 10, 11]);
    const male = Math.min(h, 12 - h) * 30;
    const kat = 360 - male;
    return wynik(los, klucz(`wklesly:${h}`), `Wskazówki zegara o godzinie ${h}:00 tworzą dwa kąty. O ile stopni większy z nich przewyższa mniejszy?`, kat - male, '°', [kat, male, 180 - male, kat - male + 30],
      `Mniejszy kąt ma ${male}°, a większy 360° − ${male}° = ${kat}°. Różnica: ${kat}° − ${male}° = ${kat - male}°.`);
  }
  if (typ === 'porownaj-zalezne') {
    let a;
    let p;
    let q;
    let miary;
    do {
      a = los.calkowita(20, 60);
      [p, q] = rozne(2, () => los.calkowita(5, 40));
      miary = [a, a + p, a + p - q, 2 * a];
    } while (new Set(miary).size < 4 || miary.some((m) => m <= 0));
    const najwiekszy = los.liczba() < 0.5;
    const w = rosnaco(miary)[najwiekszy ? 3 : 0];
    const i = miary.indexOf(w);
    return {
      klucz: klucz(`${najwiekszy}:${a}:${p}:${q}`),
      tresc: `Kąt α ma ${a}°. Kąt β jest o ${p}° większy od α, kąt γ o ${q}° mniejszy od β, a kąt δ dwa razy większy od α. Który kąt jest ${najwiekszy ? 'największy' : 'najmniejszy'}?`,
      poprawna: GRECKIE[i],
      dystraktory: GRECKIE.filter((_, j) => j !== i),
      omowienie: `Obliczamy miary: β = ${a + p}°, γ = ${a + p - q}°, δ = ${2 * a}°. ${najwiekszy ? 'Największy' : 'Najmniejszy'} kąt ma ${w}°. Odpowiedź: ${GRECKIE[i]}.`,
    };
  }
  const [a, losowe, q] = [los.calkowita(25, 80), los.calkowita(5, 40), los.calkowita(2, 3)];
  // Kąty β i γ nie mogą być równe.
  const p = a + losowe === q * a ? losowe + 1 : losowe;
  const b = a + p;
  const c = q * a;
  const w = Math.abs(c - b);
  return wynik(los, klucz(`${a}:${p}:${q}`), `Kąt α ma ${a}°. Kąt β jest o ${p}° większy od α, a kąt γ jest ${q} razy większy od α. O ile stopni różnią się kąty β i γ?`, w, '°', [b + c, c - a, p, Math.abs(c - p)],
    `β = ${a}° + ${p}° = ${b}°, a γ = ${q} · ${a}° = ${c}°. Różnica: ${Math.max(b, c)}° − ${Math.min(b, c)}° = ${w}°.`);
});

// --- Pola figur złożonych ---

const polaZlozone = g('pola-bryly', 'pola-zlozone', [['dwa-prostokaty', 'wyciecie', 'domek'], ['wyciecie-trojkata', 'sciezka', 'wymiar', 'domek'], ['wymiar', 'sciezka', 'plytki', 'jednostki']], (los, poziom, typ) => {
  const klucz = (dane) => `kl6.pola-zlozone:${typ}:${dane}`;
  const a = los.calkowita(6, poziom === 1 ? 12 : 25);
  const b = los.calkowita(4, a - 1);
  const c = los.calkowita(2, Math.min(b - 1, 9));

  if (typ === 'dwa-prostokaty') {
    const d = los.calkowita(2, 9);
    const w = a * b + c * d;
    return wynik(los, klucz(`${a}:${b}:${c}:${d}`), `Figura składa się z dwóch prostokątów, które nie zachodzą na siebie: o wymiarach ${a} cm × ${b} cm i ${c} cm × ${d} cm. Jakie jest pole tej figury?`, w, 'cm²',
      [a * b, a * b - c * d, (a + c) * (b + d), 2 * (a + b + c + d)],
      `Sumujemy pola części: ${a} · ${b} + ${c} · ${d} = ${a * b} + ${c * d} = ${w}.`);
  }
  if (typ === 'wyciecie') {
    const w = a * b - c * c;
    return wynik(los, klucz(`${a}:${b}:${c}`), `Z rogu prostokątnej kartki o wymiarach ${a} cm × ${b} cm odcięto kwadrat o boku ${c} cm. Jakie jest pole pozostałej części?`, w, 'cm²',
      [a * b, a * b - 4 * c, a * b + c * c, a * b - c],
      `Od pola prostokąta odejmujemy pole kwadratu: ${a} · ${b} − ${c} · ${c} = ${a * b} − ${c * c} = ${w}.`);
  }
  if (typ === 'domek') {
    const h = 2 * los.calkowita(1, 5);
    const w = a * b + (a * h) / 2;
    return wynik(los, klucz(`${a}:${b}:${h}`), `Ściana domku to prostokąt o podstawie ${a} m i wysokości ${b} m, a nad nim trójkąt o tej samej podstawie i wysokości ${h} m. Jakie jest pole całej ściany?`, w, 'm²',
      [a * b + a * h, a * b, (a * (b + h)) / 2, a * (b + h) + a],
      `Prostokąt: ${a} · ${b} = ${a * b}. Trójkąt: ${a} · ${h} : 2 = ${(a * h) / 2}. Razem ${a * b} + ${(a * h) / 2} = ${w}.`);
  }
  if (typ === 'wyciecie-trojkata') {
    const p = 2 * los.calkowita(1, Math.floor((a - 1) / 2));
    const q = los.calkowita(2, b - 1);
    const w = a * b - (p * q) / 2;
    return wynik(los, klucz(`${a}:${b}:${p}:${q}`), `Z rogu prostokąta o wymiarach ${a} cm × ${b} cm odcięto trójkąt prostokątny o przyprostokątnych ${p} cm i ${q} cm. Jakie jest pole pozostałej figury?`, w, 'cm²',
      [a * b - p * q, a * b, (p * q) / 2, a * b + (p * q) / 2],
      `Od prostokąta odejmujemy trójkąt: ${a} · ${b} − ${p} · ${q} : 2 = ${a * b} − ${(p * q) / 2} = ${w}.`);
  }
  if (typ === 'sciezka') {
    const s = los.calkowita(1, 3);
    const [x, y] = [a + 2 * s, b + 2 * s];
    const w = x * y - a * b;
    return wynik(los, klucz(`${a}:${b}:${s}`), `Prostokątny trawnik o wymiarach ${a} m × ${b} m otacza ze wszystkich stron ścieżka o szerokości ${s} m. Jakie jest pole ścieżki?`, w, 'm²',
      [x * y, (a + s) * (b + s) - a * b, 2 * s * (a + b), a * b],
      `Trawnik razem ze ścieżką ma wymiary ${x} m × ${y} m. Od dużego pola odejmujemy trawnik: ${x} · ${y} − ${a} · ${b} = ${x * y} − ${a * b} = ${w}.`);
  }
  if (typ === 'wymiar') {
    const d = los.calkowita(2, 9);
    const e = los.calkowita(2, 9);
    if (poziom === 2) {
      const pole = a * b - c * c;
      return wynik(los, klucz(`wyciecie:${pole}:${a}:${c}`), `Z prostokąta, którego jeden bok ma ${a} cm, wycięto kwadrat o boku ${c} cm. Pozostała figura ma pole ${pole} cm². Jaką długość ma drugi bok prostokąta?`, b, 'cm',
        [Math.round(pole / a), Math.round((pole - c * c) / a), b + c, b + 1],
        `Pole całego prostokąta: ${pole} + ${c * c} = ${a * b}. Drugi bok: ${a * b} : ${a} = ${b}.`);
    }
    const pole = a * b + d * e;
    return wynik(los, klucz(`dwa:${pole}:${a}:${b}:${d}`), `Figura o polu ${pole} cm² składa się z prostokąta o wymiarach ${a} cm × ${b} cm i drugiego prostokąta, którego jeden bok ma ${d} cm. Prostokąty nie zachodzą na siebie. Jaką długość ma drugi bok drugiego prostokąta?`, e, 'cm',
      [Math.round(pole / d), pole - a * b, e + 1, e + 2],
      `Pole drugiej części: ${pole} − ${a * b} = ${d * e}. Szukany bok: ${d * e} : ${d} = ${e}.`);
  }
  if (typ === 'plytki') {
    const bok = los.wybierz([2, 5]);
    const [x, y, z] = [bok * los.calkowita(4, 10), bok * los.calkowita(3, 8), bok * los.calkowita(1, 2)];
    const pole = x * y - z * z;
    const w = pole / (bok * bok);
    return wynik(los, klucz(`${x}:${y}:${z}:${bok}`), `Podłoga ma kształt prostokąta ${x} dm × ${y} dm z wyciętym w rogu kwadratem o boku ${z} dm. Ile kwadratowych płytek o boku ${bok} dm potrzeba, aby ją pokryć bez przycinania?`, w, '',
      [(x * y) / (bok * bok), pole / bok, w + (z * z) / (bok * bok), w - 1],
      `Pole podłogi: ${x} · ${y} − ${z} · ${z} = ${lb(pole)} dm². Jedna płytka ma ${bok * bok} dm², więc ${lb(pole)} : ${bok * bok} = ${w}.`);
  }
  // Wymiary w różnych jednostkach.
  const [x, y] = [los.calkowita(2, 9), los.calkowita(2, 9)];
  const z = 10 * los.calkowita(2, Math.min(x, y) * 5);
  if (z >= 100 * Math.min(x, y)) return null;
  const w = x * y * 10000 - z * z;
  return wynik(los, klucz(`${x}:${y}:${z}`), `Z prostokątnej płyty o wymiarach ${x} m × ${y} m wycięto kwadrat o boku ${z} cm. Ile centymetrów kwadratowych ma pozostała część?`, w, 'cm²',
    [x * y * 100 - z * z, x * y * 10000, x * y * 1000 - z * z, x * y * 10000 - 4 * z],
    `Zamieniamy metry na centymetry: ${x} m = ${100 * x} cm i ${y} m = ${100 * y} cm. Pole: ${100 * x} · ${100 * y} − ${z} · ${z} = ${lb(x * y * 10000)} − ${lb(z * z)} = ${lb(w)}.`);
});

export default [punktyOdcinki, katy, polaZlozone];
