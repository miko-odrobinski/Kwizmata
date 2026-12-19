// Klasa IV – odczytywanie danych i zakupy według cennika.
//
// Klucze opisują samo działanie (typ i liczby w ustalonym porządku), bez nazw
// i kolejności danych w treści: przestawienie tych samych danych to to samo zadanie.

import { generator, formy, trzy, trzyZPuli, rozne, rosnaco, zJednostka } from './pomoc.js';

const g = (nazwa, generuj) => generator(`kl4.dane.${nazwa}`, 'dane', `kl4.${nazwa}`, generuj);

export const suma = (t) => t.reduce((s, x) => s + x, 0);
export const dodawanie = (t) => `${t.join(' + ')} = ${suma(t)}`;
export const lista = (t) => (t.length < 2 ? t.join('') : `${t.slice(0, -1).join(', ')} i ${t.at(-1)}`);
// Para "nazwa – liczba" nie łamie się na telefonie: spacje nierozdzielające
// i U+2060, bo sama spacja nierozdzielająca pozwala złamać wiersz po pauzie.
const para = (nazwa, wartosc) => `${nazwa}\u00a0–\u2060\u00a0${wartosc}`;
// Liczba i nazwa po niej w jednym wierszu.
const zNazwa = (n, nazwa) => `${n}\u00a0${nazwa}`;

// Stan jednego quizu (jednego obiektu "los"). Typy zadań są rozdawane
// z potasowanej talii: typ wraca dopiero po wyczerpaniu pozostałych.
// Przy powtórzonym kluczu losowane są nowe liczby dla tego samego typu, żeby
// odrzucenie duplikatu przez silnik nie zużywało typu z talii.
const PROBY_NOWEGO_KLUCZA = 500;

export function talia(typy) {
  const quizy = new WeakMap();
  return (los, poziom, zbuduj) => {
    if (!quizy.has(los)) quizy.set(los, { talie: {}, klucze: new Set() });
    const { talie, klucze } = quizy.get(los);
    if (!talie[poziom]?.length) talie[poziom] = los.tasuj(typy[poziom - 1]);
    const typ = talie[poziom].pop();
    let zadanie = null;
    for (let proba = 0; !zadanie || (klucze.has(zadanie.klucz) && proba < PROBY_NOWEGO_KLUCZA); proba++) {
      zadanie = zbuduj(typ) ?? zadanie;
    }
    klucze.add(zadanie.klucz);
    return zadanie;
  };
}

// --- Tabela ---

const DNI = ['poniedziałek', 'wtorek', 'środa', 'czwartek', 'piątek'];
// "Kiedy?": przyimek z biernikiem.
const W_DNIU = ['w poniedziałek', 'we wtorek', 'w środę', 'w czwartek', 'w piątek'];
const DZIEN_B = ['poniedziałek', 'wtorek', 'środę', 'czwartek', 'piątek'];
const KLASY = ['4a', '4b', '4c', '4d', '4e'];

// Dane z kolejnych dni. "odmiana" to formy w bierniku.
function dniowy(naglowek, czas, rzecz, odmiana) {
  const ile = (n) => zNazwa(n, formy(n, ...odmiana));
  const kiedy = (ids) => lista(ids.map((i) => W_DNIU[i]));
  return {
    nazwy: DNI,
    naglowek,
    rzecz,
    ile,
    nazwa: (i) => DNI[i],
    ekstremum: (rodzaj) => `W którym dniu ${czas} ${rodzaj} ${rzecz}?`,
    dokladnie: (x) => `W którym dniu ${czas} dokładnie ${ile(x)}?`,
    roznica: (i, j) => `O ile więcej ${rzecz} ${czas} ${W_DNIU[i]} niż ${W_DNIU[j]}?`,
    razem: (ids) => `Ile ${rzecz} ${czas} łącznie ${kiedy(ids)}?`,
    wszystkie: (n) => `Ile ${rzecz} ${czas} łącznie od poniedziałku do ${n === 4 ? 'czwartku' : 'piątku'}?`,
    prog: (p, kier) => `W ile dni ${czas} ${kier} niż ${ile(p)}?`,
    wiecejO: (d, j) => `W którym dniu ${czas} o ${ile(d)} więcej niż ${W_DNIU[j]}?`,
    kontra: (lewe, prawe) => `O ile więcej ${rzecz} ${czas} łącznie ${kiedy(lewe)} niż ${prawe.length > 1 ? `łącznie ${kiedy(prawe)}` : kiedy(prawe)}?`,
    srednia: (ids) => `Ile ${rzecz} ${czas} średnio w jednym dniu, licząc tylko ${lista(ids.map((i) => DZIEN_B[i]))}?`,
  };
}

const makulatura = (KLASY) => {
  const ile = (n) => `${zNazwa(n, formy(n, 'kilogram', 'kilogramy', 'kilogramów'))} makulatury`;
  const klasy = (ids) => lista(ids.map((i) => KLASY[i]));
  const rzecz = 'kilogramów makulatury';
  return {
    nazwy: KLASY,
    naglowek: 'Zebrana makulatura w kilogramach',
    rzecz,
    ile,
    nazwa: (i) => `klasa ${KLASY[i]}`,
    ekstremum: (rodzaj) => `Która klasa zebrała ${rodzaj} makulatury?`,
    dokladnie: (x) => `Która klasa zebrała dokładnie ${ile(x)}?`,
    roznica: (i, j) => `O ile więcej ${rzecz} zebrała klasa ${KLASY[i]} niż klasa ${KLASY[j]}?`,
    razem: (ids) => `Ile ${rzecz} zebrały łącznie klasy ${klasy(ids)}?`,
    wszystkie: () => `Ile ${rzecz} zebrały łącznie wszystkie klasy z zestawienia?`,
    prog: (p, kier) => `Ile klas zebrało ${kier} niż ${ile(p)}?`,
    wiecejO: (d, j) => `Która klasa zebrała o ${ile(d)} więcej niż klasa ${KLASY[j]}?`,
    kontra: (lewe, prawe) => `O ile więcej ${rzecz} zebrały łącznie klasy ${klasy(lewe)} niż ${prawe.length > 1 ? 'łącznie klasy' : 'klasa'} ${klasy(prawe)}?`,
    srednia: (ids) => `Ile ${rzecz} zebrała średnio jedna z klas ${klasy(ids)}?`,
  };
};

export const KONTEKSTY = [
  dniowy('Liczba wypożyczonych książek', 'wypożyczono', 'książek', ['książkę', 'książki', 'książek']),
  dniowy('Liczba sprzedanych biletów do kina', 'sprzedano', 'biletów', ['bilet', 'bilety', 'biletów']),
  makulatura(KLASY),
];
// Te same zestawienia dla klasy VII, z jej oddziałami.
const KONTEKSTY_VII = [KONTEKSTY[0], KONTEKSTY[1], makulatura(['7a', '7b', '7c', '7d', '7e'])];

const SREDNIA = 'Średnia to tyle, ile przypadłoby na każdą pozycję przy podziale po równo.';

// Każdy typ zwraca pytanie, klucz, omówienie i albo "w" (liczbę), albo "wybor"
// (indeks pozycji). null oznacza, że wylosowane liczby się nie nadają.
export const TABELA = {
  ekstremum({ los, k, liczby }) {
    const rodzaj = los.wybierz(['najwięcej', 'najmniej']);
    const w = rodzaj === 'najwięcej' ? Math.max(...liczby) : Math.min(...liczby);
    const i = liczby.indexOf(w);
    return {
      pytanie: k.ekstremum(rodzaj),
      wybor: i,
      klucz: `${rosnaco(liczby)}:${rodzaj}`,
      opis: `${rodzaj === 'najwięcej' ? 'Największa' : 'Najmniejsza'} z liczb ${liczby.join(', ')} to ${w}. Należy do pozycji: ${k.nazwy[i]}.`,
    };
  },
  dokladnie({ los, k, liczby, idx }) {
    const i = los.wybierz(idx);
    return {
      pytanie: k.dokladnie(liczby[i]),
      wybor: i,
      klucz: `${rosnaco(liczby)}:${liczby[i]}`,
      opis: `Szukamy w zestawieniu liczby ${liczby[i]}. Stoi przy pozycji: ${k.nazwy[i]}.`,
    };
  },
  roznica({ los, k, liczby, idx }) {
    const [i, j] = los.tasuj(idx).slice(0, 2).sort((x, y) => liczby[y] - liczby[x]);
    const [a, b] = [liczby[i], liczby[j]];
    return {
      pytanie: k.roznica(i, j),
      w: a - b,
      bledy: [a + b, a - b + 10, a - b - 10, a],
      klucz: `${a},${b}`,
      opis: `Odczytujemy: ${para(k.nazwa(i), a)}, ${para(k.nazwa(j), b)}. Odejmujemy: ${a} − ${b} = ${a - b}.`,
    };
  },
  rozstep({ k, liczby }) {
    const duza = Math.max(...liczby);
    const mala = Math.min(...liczby);
    const druga = rosnaco(liczby).at(-2);
    return {
      pytanie: 'O ile największa liczba w zestawieniu jest większa od najmniejszej?',
      w: duza - mala,
      bledy: [duza + mala, druga - mala, duza - mala + 10, duza],
      klucz: `${duza},${mala}`,
      opis: `W zestawieniu „${k.naglowek}” największa liczba to ${duza}, a najmniejsza to ${mala}. Odejmujemy: ${duza} − ${mala} = ${duza - mala}.`,
    };
  },
  suma({ los, poziom, k, liczby, idx }) {
    const ids = rosnaco(los.tasuj(idx).slice(0, poziom === 1 ? 2 : 3));
    const t = ids.map((i) => liczby[i]);
    const inny = liczby[idx.find((i) => !ids.includes(i))];
    return {
      pytanie: k.razem(ids),
      w: suma(t),
      bledy: [suma(t) - t.at(-1), suma(t) - t.at(-1) + inny, suma(t) + 10, suma(t) - 10, suma(liczby)],
      klucz: `${rosnaco(t)}`,
      opis: `Wybieramy liczby: ${lista(ids.map((i) => `${liczby[i]} (${k.nazwa(i)})`))}. Dodajemy: ${dodawanie(t)}.`,
    };
  },
  wszystkie({ k, liczby }) {
    const w = suma(liczby);
    return {
      pytanie: k.wszystkie(liczby.length),
      w,
      bledy: [w - liczby.at(-1), w - liczby[0], w + 10, w - 10, w + 100],
      klucz: `${rosnaco(liczby)}`,
      opis: `Dodajemy wszystkie liczby: ${dodawanie(liczby)}.`,
    };
  },
  prog({ los, k, liczby }) {
    const s = rosnaco(liczby);
    const i = los.calkowita(0, s.length - 2);
    // Próg leży od jednej wartości (włącznie) do następnej (bez niej).
    const kier = los.wybierz(['więcej', 'mniej']);
    const p = kier === 'więcej' ? los.calkowita(s[i], s[i + 1] - 1) : los.calkowita(s[i] + 1, s[i + 1]);
    const pasuje = liczby.filter((x) => (kier === 'więcej' ? x > p : x < p));
    const w = pasuje.length;
    return {
      pytanie: k.prog(p, kier),
      w,
      bledy: [liczby.length - w, w + 1, w - 1, liczby.length],
      zakres: liczby.length,
      klucz: `${s}:${kier}:${p}`,
      opis: `Warunek „${kier} niż ${p}” spełniają liczby: ${pasuje.join(', ')}. Liczba takich pozycji: ${w}.`,
    };
  },
  wiecejO({ los, k, liczby, idx }) {
    const [i, j] = los.tasuj(idx).slice(0, 2).sort((x, y) => liczby[y] - liczby[x]);
    const d = liczby[i] - liczby[j];
    return {
      pytanie: k.wiecejO(d, j),
      wybor: i,
      klucz: `${rosnaco(liczby)}:${liczby[j]}+${d}`,
      opis: `Odczytujemy: ${para(k.nazwa(j), liczby[j])}. Szukana liczba to ${liczby[j]} + ${d} = ${liczby[i]}. Stoi przy pozycji: ${k.nazwy[i]}.`,
    };
  },
  kontra({ los, poziom, k, liczby, idx }) {
    const [a, b, c, d] = los.tasuj(idx);
    let lewe = [a, b];
    let prawe = [c, d];
    if (poziom === 2) {
      // Suma dwóch większych z trzech liczb kontra najmniejsza z nich.
      const [x, y, z] = [a, b, c].sort((m, n) => liczby[m] - liczby[n]);
      [lewe, prawe] = [[y, z], [x]];
    }
    const wartosci = (t) => t.map((i) => liczby[i]);
    let l = suma(wartosci(lewe));
    let p = suma(wartosci(prawe));
    if (l === p) return null;
    if (l < p) [lewe, prawe, l, p] = [prawe, lewe, p, l];
    [lewe, prawe] = [rosnaco(lewe), rosnaco(prawe)];
    const druga = prawe.length > 1 ? `Druga suma: ${dodawanie(wartosci(prawe))}. ` : '';
    return {
      pytanie: k.kontra(lewe, prawe),
      w: l - p,
      bledy: [l, l + p, l - p + 10, l - p - 10],
      klucz: `${rosnaco(wartosci(lewe))}/${rosnaco(wartosci(prawe))}`,
      opis: `Pierwsza suma: ${dodawanie(wartosci(lewe))}. ${druga}Odejmujemy: ${l} − ${p} = ${l - p}.`,
    };
  },
  srednia({ los, k, liczby, idx }) {
    const ids = rosnaco(los.tasuj(idx).slice(0, 3));
    const t = ids.map((i) => liczby[i]);
    const s = suma(t);
    if (s % 3 !== 0) return null;
    const w = s / 3;
    return {
      pytanie: k.srednia(ids),
      w,
      bledy: [s, rosnaco(t)[1], w + 10, w - 10, Math.max(...t) - Math.min(...t)],
      klucz: `${rosnaco(t)}`,
      opis: `${SREDNIA} Dodajemy: ${dodawanie(t)}. Dzielimy sumę przez liczbę pozycji: ${s} : 3 = ${w}.`,
    };
  },
  cel({ los, k, liczby }) {
    const s = suma(liczby);
    const c = (Math.floor(s / 50) + los.calkowita(1, 3)) * 50;
    return {
      pytanie: `Celem było łącznie ${k.ile(c)}. Ilu ${k.rzecz} zabrakło do celu?`,
      w: c - s,
      bledy: [s, c - s + 10, c - s - 10, c - s + liczby.at(-1), c - s + 100],
      klucz: `${rosnaco(liczby)}:${c}`,
      opis: `Razem: ${dodawanie(liczby)}. Do celu brakuje: ${c} − ${s} = ${c - s}.`,
    };
  },
};

const taliaTabeli = talia([
  ['ekstremum', 'dokladnie', 'suma', 'roznica', 'rozstep', 'wszystkie'],
  ['roznica', 'suma', 'rozstep', 'prog', 'wiecejO', 'kontra'],
  ['wszystkie', 'kontra', 'cel', 'prog', 'wiecejO'],
]);

const budujTabele = (rozdaj, konteksty = KONTEKSTY) => (los, poziom) => rozdaj(los, poziom, (typ) => {
  const k = los.wybierz(konteksty);
  const idx = [0, 1, 2, 3, 4].slice(0, poziom === 1 ? 4 : 5);
  const max = [30, 90, 250][poziom - 1];
  const liczby = rozne(idx.length, () => los.calkowita(5, max));
  const wynik = TABELA[typ]({ los, poziom, k, liczby, idx });
  if (!wynik) return null;
  const { pytanie, klucz, opis, w, bledy, wybor, zakres } = wynik;
  const nazwy = idx.map((i) => k.nazwy[i]);
  const poprawna = wybor === undefined ? w : k.nazwy[wybor];
  return {
    klucz: `kl4.tabela:${typ}:${klucz}`,
    tresc: `${k.naglowek}: ${idx.map((i) => para(k.nazwy[i], liczby[i])).join('; ')}. ${pytanie}`,
    poprawna,
    dystraktory: wybor === undefined
      ? trzy(los, w, bledy, undefined, { dobre: (x) => !zakres || x <= zakres })
      : trzyZPuli(los, poprawna, nazwy),
    omowienie: `${opis} Odpowiedź: ${poprawna}.`,
  };
});

const tabela = g('tabela', budujTabele(taliaTabeli));

// --- Cennik ---

// Nazwa, biernik (1 sztuka), 2–4 sztuki, 5 sztuk, zakres ceny w złotych.
const towar = (nazwa, jedna, kilka, wiele, min, max) => ({ nazwa, jedna, kilka, wiele, min, max });
const SKLEPY = [
  [
    towar('zeszyt', 'zeszyt', 'zeszyty', 'zeszytów', 2, 9),
    towar('długopis', 'długopis', 'długopisy', 'długopisów', 2, 9),
    towar('linijka', 'linijkę', 'linijki', 'linijek', 2, 7),
    towar('gumka', 'gumkę', 'gumki', 'gumek', 1, 5),
    towar('ołówek', 'ołówek', 'ołówki', 'ołówków', 1, 5),
    towar('blok', 'blok', 'bloki', 'bloków', 4, 12),
  ],
  [
    towar('bułka', 'bułkę', 'bułki', 'bułek', 1, 4),
    towar('rogalik', 'rogalik', 'rogaliki', 'rogalików', 2, 6),
    towar('pączek', 'pączek', 'pączki', 'pączków', 3, 7),
    towar('sok', 'sok', 'soki', 'soków', 3, 8),
    towar('jogurt', 'jogurt', 'jogurty', 'jogurtów', 2, 6),
    towar('drożdżówka', 'drożdżówkę', 'drożdżówki', 'drożdżówek', 3, 8),
  ],
];

const sztuki = (n, t) => zNazwa(n, formy(n, t.jedna, t.kilka, t.wiele));
const banknot = (koszt) => [10, 20, 50, 100, 200].find((b) => b > koszt);
const mnozenia = (...p) => p.map(([n, t]) => `${n} · ${t.cena}`).join(' + ');
// Składniki "liczba sztuk × cena" w ustalonym porządku.
const skladniki = (...p) => p.map(([n, t]) => `${n}x${t.cena}`).sort().join('+');

// "t" to cztery towary z cennika (różne ceny, losowa kolejność). Każdy typ zwraca
// albo "w" (kwotę w zł), albo "liczba" (sztuki), albo "nazwa" (towar).
const CENNIK = {
  razem({ los, poziom, t }) {
    const wybrane = t.slice(0, poziom === 1 ? los.calkowita(2, 3) : 3);
    const ceny = wybrane.map((x) => x.cena);
    const w = suma(ceny);
    return {
      pytanie: `Ile zapłacisz za ${lista(wybrane.map((x) => x.jedna))}?`,
      w,
      bledy: [w - ceny.at(-1), w - ceny.at(-1) + t[3].cena, w + 1, w - 1],
      klucz: `${rosnaco(ceny)}`,
      opis: `Dodajemy ceny: ${dodawanie(ceny)}.`,
    };
  },
  sztuki({ los, t: [a] }) {
    const n = los.calkowita(2, 6);
    const w = n * a.cena;
    return {
      pytanie: `Ile zapłacisz za ${sztuki(n, a)}?`,
      w,
      bledy: [n + a.cena, w + a.cena, w - a.cena, w + 1],
      klucz: skladniki([n, a]),
      opis: `Mnożymy liczbę sztuk przez cenę: ${n} · ${a.cena} = ${w}.`,
    };
  },
  roznica({ t }) {
    const [a, b] = t.slice(0, 2).sort((x, y) => y.cena - x.cena);
    const w = a.cena - b.cena;
    return {
      pytanie: `O ile złotych więcej zapłacisz za ${a.jedna} niż za ${b.jedna}?`,
      w,
      bledy: [a.cena + b.cena, a.cena, b.cena, w + 1],
      klucz: `${a.cena},${b.cena}`,
      opis: `Odejmujemy ceny: ${a.cena} − ${b.cena} = ${w}.`,
    };
  },
  skrajny({ los, t }) {
    const rodzaj = los.wybierz(['najdroższy', 'najtańszy']);
    const ceny = t.map((x) => x.cena);
    const c = rodzaj === 'najdroższy' ? Math.max(...ceny) : Math.min(...ceny);
    const { nazwa } = t.find((x) => x.cena === c);
    return {
      pytanie: `Który produkt z cennika jest ${rodzaj}?`,
      nazwa,
      klucz: `${rosnaco(ceny)}:${rodzaj}`,
      opis: `${rodzaj === 'najdroższy' ? 'Największa' : 'Najmniejsza'} cena to ${c} zł.`,
    };
  },
  dwa({ los, t: [a, b] }) {
    const n = los.calkowita(2, 6);
    const m = los.calkowita(2, 5);
    const w = n * a.cena + m * b.cena;
    return {
      pytanie: `Kupujesz ${sztuki(n, a)} i ${sztuki(m, b)}. Ile zapłacisz?`,
      w,
      bledy: [a.cena + b.cena, m * a.cena + n * b.cena, w - b.cena, w + a.cena],
      klucz: skladniki([n, a], [m, b]),
      opis: `Liczymy każdy towar: ${n} · ${a.cena} = ${n * a.cena} oraz ${m} · ${b.cena} = ${m * b.cena}. Razem: ${n * a.cena} + ${m * b.cena} = ${w}.`,
    };
  },
  reszta({ los, poziom, t: [a, b] }) {
    const n = poziom === 1 ? 1 : los.calkowita(2, 6);
    const m = poziom === 1 ? 1 : los.calkowita(2, 5);
    const koszt = n * a.cena + m * b.cena;
    const kwota = banknot(koszt);
    const w = kwota - koszt;
    const zakup = poziom === 1 ? `${a.jedna} i ${b.jedna}` : `${sztuki(n, a)} i ${sztuki(m, b)}`;
    const liczenie = poziom === 1 ? `${a.cena} + ${b.cena}` : mnozenia([n, a], [m, b]);
    return {
      pytanie: `Kupujesz ${zakup}. Płacisz banknotem ${kwota} zł. Ile reszty otrzymasz?`,
      w,
      bledy: [koszt, kwota - a.cena - b.cena, w + 10, w - 10, w + 1],
      klucz: `${kwota}-${skladniki([n, a], [m, b])}`,
      opis: `Koszt: ${liczenie} = ${koszt}. Reszta: ${kwota} − ${koszt} = ${w}.`,
    };
  },
  ileSztuk({ los, t: [a] }) {
    const w = los.calkowita(3, 9);
    const kwota = w * a.cena + los.calkowita(0, a.cena - 1);
    return {
      pytanie: `Masz ${kwota} zł. Ile najwięcej ${a.wiele} możesz kupić?`,
      liczba: w,
      bledy: [w + 1, w - 1, kwota - a.cena, w + 2],
      klucz: `${kwota}:${a.cena}`,
      opis: `${w} · ${a.cena} = ${w * a.cena}, czyli zostaje ${kwota - w * a.cena} zł. To mniej niż cena jednej sztuki (${a.cena} zł), więc więcej kupić się nie da.`,
    };
  },
  porownanie({ los, t: [x, y] }) {
    const koszt = ([n, a]) => n * a.cena;
    const [p, q] = [[los.calkowita(2, 6), x], [los.calkowita(2, 6), y]].sort((i, j) => koszt(j) - koszt(i));
    const w = koszt(p) - koszt(q);
    if (w === 0) return null;
    return {
      pytanie: `O ile złotych więcej zapłacisz za ${sztuki(...p)} niż za ${sztuki(...q)}?`,
      w,
      bledy: [koszt(p) + koszt(q), koszt(p), Math.abs(p[1].cena - q[1].cena), w + 1, w - 1],
      klucz: `${skladniki(p)}-${skladniki(q)}`,
      opis: `Pierwszy zakup: ${mnozenia(p)} = ${koszt(p)}. Drugi: ${mnozenia(q)} = ${koszt(q)}. Różnica: ${koszt(p)} − ${koszt(q)} = ${w}.`,
    };
  },
  srednia({ t }) {
    const wybrane = t.slice(0, 3);
    const ceny = wybrane.map((x) => x.cena);
    const s = suma(ceny);
    if (s % 3 !== 0) return null;
    const w = s / 3;
    return {
      pytanie: `Kupujesz ${lista(wybrane.map((x) => x.jedna))}. Ile średnio kosztuje jedna z tych trzech rzeczy?`,
      w,
      bledy: [s, Math.max(...ceny), Math.min(...ceny), w + 1, w - 1],
      klucz: `${rosnaco(ceny)}`,
      opis: `${SREDNIA} Koszt: ${dodawanie(ceny)}. Dzielimy sumę przez liczbę rzeczy: ${s} : 3 = ${w}.`,
    };
  },
  sredniaSztuk({ los, t: [a, b] }) {
    const n = los.calkowita(1, 5);
    const m = los.calkowita(2, 5);
    const s = n * a.cena + m * b.cena;
    if (s % (n + m) !== 0) return null;
    const w = s / (n + m);
    return {
      pytanie: `Kupujesz ${sztuki(n, a)} i ${sztuki(m, b)}. Ile średnio kosztuje jedna kupiona sztuka?`,
      w,
      bledy: [Math.floor((a.cena + b.cena) / 2), s, a.cena + b.cena, w + 1, w - 1],
      klucz: skladniki([n, a], [m, b]),
      opis: `${SREDNIA} Koszt: ${mnozenia([n, a], [m, b])} = ${s}. Sztuk jest ${n} + ${m} = ${n + m}. Dzielimy: ${s} : ${n + m} = ${w}.`,
    };
  },
  brakuje({ los, t: [a, b] }) {
    const n = los.calkowita(2, 6);
    const m = los.calkowita(2, 5);
    const koszt = n * a.cena + m * b.cena;
    const w = los.calkowita(2, Math.min(15, koszt - 1));
    const masz = koszt - w;
    return {
      pytanie: `Masz ${masz} zł. Chcesz kupić ${sztuki(n, a)} i ${sztuki(m, b)}. Ilu złotych Ci brakuje?`,
      w,
      bledy: [koszt, masz, w + 10, w + 1, w - 1],
      klucz: `${skladniki([n, a], [m, b])}-${masz}`,
      opis: `Koszt: ${mnozenia([n, a], [m, b])} = ${koszt}. Brakuje: ${koszt} − ${masz} = ${w}.`,
    };
  },
  zaReszte({ los, t }) {
    const [b, a] = t.slice(0, 2).sort((x, y) => x.cena - y.cena);
    const w = los.calkowita(2, 8);
    const kwota = a.cena + w * b.cena + los.calkowita(0, b.cena - 1);
    const zostaje = kwota - a.cena;
    return {
      pytanie: `Masz ${kwota} zł. Kupujesz ${a.jedna}, a za pozostałe pieniądze jak najwięcej ${b.wiele}. Ile ${b.wiele} kupisz?`,
      liczba: w,
      bledy: [Math.floor(kwota / b.cena), w + 1, w - 1, zostaje],
      klucz: `${kwota}-${a.cena}:${b.cena}`,
      opis: `Po pierwszym zakupie zostaje ${kwota} − ${a.cena} = ${zostaje} zł. ${w} · ${b.cena} = ${w * b.cena}, a reszta ${zostaje - w * b.cena} zł to za mało na kolejną sztukę.`,
    };
  },
  zestaw({ los, t: [a, b] }) {
    const n = los.calkowita(2, 6);
    const osobno = a.cena + b.cena;
    const rabat = los.calkowita(1, Math.min(3, osobno - 1));
    const razem = osobno - rabat;
    const w = n * rabat;
    return {
      pytanie: `Zestaw (${a.nazwa} i ${b.nazwa}) kosztuje ${razem} zł. Ile złotych zaoszczędzisz, kupując ${zNazwa(n, formy(n, 'zestaw', 'zestawy', 'zestawów'))} zamiast tych rzeczy osobno?`,
      w,
      bledy: [rabat, n * razem, n * osobno, w + 1, w - 1],
      klucz: `${rosnaco([a.cena, b.cena])}:${razem}x${n}`,
      opis: `Osobno taki komplet kosztuje ${a.cena} + ${b.cena} = ${osobno} zł. Na jednym zestawie oszczędzasz ${osobno} − ${razem} = ${rabat} zł, więc razem: ${n} · ${rabat} = ${w}.`,
    };
  },
};

const taliaCennika = talia([
  ['razem', 'sztuki', 'roznica', 'skrajny', 'reszta'],
  ['dwa', 'reszta', 'ileSztuk', 'porownanie', 'razem'],
  ['reszta', 'brakuje', 'zaReszte', 'zestaw', 'porownanie'],
]);

const budujCennik = (rozdaj) => (los, poziom) => rozdaj(los, poziom, (typ) => {
  const towary = los.tasuj(los.wybierz(SKLEPY)).slice(0, 4);
  const ceny = towary.map((x) => los.calkowita(x.min, x.max));
  if (new Set(ceny).size < 4) return null;
  const t = towary.map((x, i) => ({ ...x, cena: ceny[i] }));
  const wynik = CENNIK[typ]({ los, poziom, t });
  if (!wynik) return null;
  const { pytanie, klucz, opis, w, liczba, nazwa, bledy } = wynik;
  const zl = (x) => zJednostka(x, 'zł');
  let poprawna;
  let dystraktory;
  if (nazwa) {
    poprawna = nazwa;
    dystraktory = trzyZPuli(los, nazwa, t.map((x) => x.nazwa));
  } else if (liczba) {
    poprawna = liczba;
    dystraktory = trzy(los, liczba, bledy);
  } else {
    poprawna = zl(w);
    dystraktory = trzy(los, w, bledy, zl);
  }
  return {
    klucz: `kl4.cennik:${typ}:${klucz}`,
    tresc: `Cennik: ${t.map((x) => para(x.nazwa, `${x.cena}\u00a0zł`)).join(', ')}. ${pytanie}`,
    poprawna,
    dystraktory,
    omowienie: `${opis} Odpowiedź: ${poprawna.tekst ?? poprawna}.`,
  };
});

const cennik = g('cennik', budujCennik(taliaCennika));

// --- Klasa V: średnia arytmetyczna ---

// Przygotowane w klasie V, używane w programie klasy VII. Listy typów są dla
// poziomów 1–3.
const srednie = (nazwa, buduj, typy) => Object.freeze({
  ...generator(`kl7.statystyka.${nazwa}`, 'statystyka', `kl7.${nazwa}`, buduj(talia(typy))),
  poziomy: Object.freeze([1, 2, 3].filter((p) => typy[p - 1].length > 0)),
});

export const SREDNIE_KLASY_VII = Object.freeze([
  srednie('srednia-tabela', (rozdaj) => budujTabele(rozdaj, KONTEKSTY_VII), [[], [], ['srednia']]),
  srednie('srednia-cennik', budujCennik, [[], ['srednia'], ['sredniaSztuk']]),
]);

export default [tabela, cennik];
