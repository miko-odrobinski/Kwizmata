// Klasa VI – gromadzenie i porządkowanie danych (XIII.1) oraz tabele,
// diagramy i zestawienia (XIII.2). Bez średnich.
//
// Grafika: jedyną formą rysunkową jest diagram słupkowy poziomy z kwadratów.
// Udziały (jak na diagramie kołowym) i pomiary w czasie (jak na wykresie)
// są podane jako zestawienia liczbowe.

import { generator, lb, formy, trzy, trzyZPuli, rozne, rosnaco, zJednostka } from './pomoc.js';
import { suma, dodawanie, lista } from './dane.js';
import { zTalii } from './talia5.js';

const g = (nazwa, typy, zbuduj) => generator(`kl6.dane.${nazwa}`, 'dane', `kl6.${nazwa}`, zTalii(typy, zbuduj));
const minus = (n) => (n < 0 ? `−${-n}` : `${n}`);
// Wiersze zestawienia w osobnych liniach.
const linie = (...w) => w.flat().join('\n');
const para = (nazwa, wartosc) => `${nazwa}:\u00a0${wartosc}`;

// Odpowiedź liczbowa z trzema pomyłkami.
const liczbowe = (los, w, bledy, jednostka = '', opcje = {}) => {
  const jako = jednostka ? (x) => zJednostka(x, jednostka) : (x) => x;
  return { poprawna: jako(w), dystraktory: trzy(los, w, bledy, jako, { min: 0, ...opcje }) };
};

const zadanie = (klucz, tresc, odpowiedzi, opis) => ({
  klucz,
  tresc,
  ...odpowiedzi,
  omowienie: `${opis} Odpowiedź: ${odpowiedzi.poprawna.tekst ?? odpowiedzi.poprawna}.`,
});

// --- Gromadzenie i porządkowanie danych ---

// Surowe wyniki: liczby z małego zakresu, więc wartości się powtarzają.
const ANKIETY = [
  { naglowek: 'Oceny ze sprawdzianu w kolejności sprawdzania', min: 2, max: 6, co: 'ocen', wartosc: (x) => `ocena ${x}` },
  { naglowek: 'Liczba książek przeczytanych przez kolejnych uczniów', min: 0, max: 4, co: 'odpowiedzi', wartosc: (x) => `liczba książek ${x}` },
  { naglowek: 'Liczba osób w domach kolejnych uczniów', min: 2, max: 6, co: 'odpowiedzi', wartosc: (x) => `liczba osób ${x}` },
  { naglowek: 'Liczba goli w kolejnych meczach', min: 0, max: 5, co: 'meczów', wartosc: (x) => `liczba goli ${x}` },
];
// "pierwsza" → "pierwszej"; "druga" odmienia się inaczej.
const dopelniacz = (p) => (p === 'druga' ? 'drugiej' : `${p.slice(0, -1)}ej`);
const PORZADKOWE = ['pierwsza', 'druga', 'trzecia', 'czwarta', 'piąta', 'szósta', 'siódma', 'ósma', 'dziewiąta', 'dziesiąta', 'jedenasta', 'dwunasta'];

function surowe(los, n) {
  const a = los.wybierz(ANKIETY);
  const dane = Array.from({ length: n }, () => los.calkowita(a.min, a.max));
  return { a, dane, zapis: `${a.naglowek}:\n${dane.join(', ')}` };
}
const ileRazy = (dane, x) => dane.filter((y) => y === x).length;
const liczebnosci = (dane) => rosnaco([...new Set(dane)]).map((x) => [x, ileRazy(dane, x)]);
const razy = (n) => `${n} ${formy(n, 'raz', 'razy', 'razy')}`;
const tabelka = (t) => t.map(([x, n]) => `${x} → ${n}`).join('; ');

const zbieranie = g('zbieranie-danych', [
  ['zlicz', 'najczesciej', 'pozycja', 'prog'],
  ['tabela', 'brakujaca', 'przedzialy', 'rozstep-pozycji'],
  ['laczna', 'blad', 'scal', 'od-konca'],
], (los, poziom, typ) => {
  const { a, dane, zapis } = surowe(los, [9, 12, 12][poziom - 1]);
  const klucz = (reszta) => `kl6.zbieranie-danych:${typ}:${a.co}:${reszta}`;
  const s = rosnaco(dane);
  const t = liczebnosci(dane);
  const uporzadkowane = `Porządkujemy rosnąco: ${s.join(', ')}.`;

  if (typ === 'zlicz') {
    const x = los.wybierz(dane);
    const w = ileRazy(dane, x);
    return zadanie(klucz(`${s}:${x}`), linie(zapis, `Ile razy w tym zestawieniu występuje liczba ${x}?`),
      liczbowe(los, w, [x, w + 1, w - 1, dane.length - w]), `${uporzadkowane} Liczba ${x} występuje tyle razy: ${w}.`);
  }
  if (typ === 'najczesciej') {
    const max = Math.max(...t.map(([, n]) => n));
    const naj = t.filter(([, n]) => n === max);
    if (naj.length !== 1 || t.length < 4) return null;
    const w = naj[0][0];
    return zadanie(klucz(`${s}`), linie(zapis, 'Która liczba występuje w tym zestawieniu najczęściej?'),
      { poprawna: w, dystraktory: trzyZPuli(los, w, [...t.map(([x]) => x)]) },
      `Zliczamy (liczba → ile razy): ${tabelka(t)}. Najwięcej razy, bo ${max}, występuje ${w}.`);
  }
  if (typ === 'pozycja' || typ === 'od-konca') {
    const koniec = typ === 'od-konca';
    const k = los.calkowita(2, koniec ? 5 : dane.length - 1);
    const porzadek = koniec ? [...s].reverse() : s;
    const w = porzadek[k - 1];
    return zadanie(klucz(`${s}:${k}`),
      linie(zapis, `Po uporządkowaniu ${koniec ? 'malejąco' : 'rosnąco'} która liczba będzie ${PORZADKOWE[k - 1]} w kolejności?`),
      liczbowe(los, w, [dane[k - 1], porzadek[k], porzadek[k - 2], porzadek[dane.length - k], w + 1, w - 1]),
      `Porządkujemy ${koniec ? 'malejąco' : 'rosnąco'}: ${porzadek.join(', ')}. ${PORZADKOWE[k - 1][0].toUpperCase()}${PORZADKOWE[k - 1].slice(1)} liczba w tym szeregu to ${w}.`);
  }
  if (typ === 'prog') {
    const x = los.calkowita(a.min + 1, a.max - 1);
    const w = dane.filter((y) => y >= x).length;
    return zadanie(klucz(`${s}:${x}`), linie(zapis, `Ile liczb w tym zestawieniu jest nie mniejszych niż ${x}?`),
      liczbowe(los, w, [dane.filter((y) => y > x).length, dane.length - w, ileRazy(dane, x), w + 1]),
      `${uporzadkowane} „Nie mniejsze niż ${x}” to ${x} i więcej. Takich liczb jest ${w}.`);
  }
  if (typ === 'tabela') {
    if (t.length < 4) return null;
    // Błędne tabele różnią się od dobrej przesunięciem jednego lub dwóch zliczeń.
    const wariant = (i, j) => t.map(([x, n], k) => [x, n + (k === i) - (k === j)]);
    const [i, j, k] = los.tasuj(t.map((_, n) => n));
    if (t[j][1] < 2 || t[i][1] < 2) return null;
    const poprawna = tabelka(t);
    return {
      klucz: klucz(`${dane}`),
      tresc: linie(zapis, 'Która tabela częstości (liczba → ile razy) jest zgodna z tymi danymi?'),
      poprawna,
      dystraktory: [wariant(i, j), wariant(j, i), wariant(k, j)].map(tabelka),
      omowienie: `${uporzadkowane} Po zliczeniu: ${poprawna}. Suma liczebności to ${dane.length}, tyle ile danych. Odpowiedź: ${poprawna}.`,
    };
  }
  if (typ === 'brakujaca') {
    const [x, w] = los.wybierz(t);
    const znane = t.filter(([y]) => y !== x);
    return zadanie(klucz(`${tabelka(t)}:${x}`),
      linie(`${a.naglowek.replace(' w kolejności sprawdzania', '')} – zebrano ${dane.length} liczb i policzono, ile razy wystąpiła każda z nich:`,
        t.map(([y, n]) => para(a.wartosc(y), y === x ? '?' : razy(n))), 'Jaka liczba powinna stać zamiast znaku zapytania?'),
      liczbowe(los, w, [suma(znane.map(([, n]) => n)), dane.length - x, w + 1, w - 1]),
      `Znane liczebności: ${dodawanie(znane.map(([, n]) => n))}. Brakuje: ${dane.length} − ${dane.length - w} = ${w}.`);
  }
  if (typ === 'przedzialy') {
    const uczniowie = rozne(10, () => los.calkowita(10, 49));
    const od = los.wybierz([10, 20, 30]);
    const wPrzedziale = rosnaco(uczniowie.filter((x) => x >= od && x <= od + 9));
    const w = wPrzedziale.length;
    if (w === 0) return null;
    return zadanie(`kl6.zbieranie-danych:przedzialy:${rosnaco(uczniowie)}:${od}`,
      linie('Czas dojazdu do szkoły w minutach (odpowiedzi uczniów):', uczniowie.join(', '),
        `Dane grupujemy w przedziały 10–19, 20–29, 30–39 i 40–49. Ile odpowiedzi trafi do przedziału ${od}–${od + 9}?`),
      liczbowe(los, w, [w + 1, w - 1, uczniowie.filter((x) => x >= od).length, 10 - w]),
      `Do przedziału ${od}–${od + 9} należą: ${wPrzedziale.join(', ')}. Jest ich ${w}.`);
  }
  if (typ === 'rozstep-pozycji') {
    const [i, j] = rosnaco(rozne(2, () => los.calkowita(1, dane.length)));
    const w = s[j - 1] - s[i - 1];
    if (w === 0) return null;
    return zadanie(klucz(`${s}:${i}:${j}`),
      linie(zapis, `Uporządkuj dane rosnąco. O ile ${PORZADKOWE[j - 1]} liczba jest większa od ${dopelniacz(PORZADKOWE[i - 1])}?`),
      liczbowe(los, w, [Math.abs(dane[j - 1] - dane[i - 1]), s[j - 1] + s[i - 1], w + 1, w - 1, j - i]),
      `${uporzadkowane} ${PORZADKOWE[j - 1][0].toUpperCase()}${PORZADKOWE[j - 1].slice(1)} liczba to ${s[j - 1]}, ${PORZADKOWE[i - 1]} to ${s[i - 1]}. Różnica: ${s[j - 1]} − ${s[i - 1]} = ${w}.`);
  }
  if (typ === 'laczna') {
    // Z tabeli częstości z powrotem do sumy: wartość razy liczebność.
    const rzecz = los.wybierz(['książek', 'biletów', 'zadań']);
    const czestosci = [1, 2, 3, 4].map((x) => [x, los.calkowita(2, 9)]);
    const w = suma(czestosci.map(([x, n]) => x * n));
    return zadanie(`kl6.zbieranie-danych:laczna:${czestosci.map(([, n]) => n)}:${rzecz}`,
      linie(`Ankieta: ile ${rzecz} ma każdy uczeń? Wyniki:`,
        czestosci.map(([x, n]) => `po ${x} – ${n} ${formy(n, 'uczeń', 'uczniów', 'uczniów')}`),
        `Ile ${rzecz} mają wszyscy ankietowani razem?`),
      liczbowe(los, w, [suma(czestosci.map(([, n]) => n)), suma(czestosci.map(([x]) => x)), w - czestosci[3][1], w + 4]),
      `Każdą liczbę ${rzecz} mnożymy przez liczbę uczniów: ${czestosci.map(([x, n]) => `${x} · ${n} = ${x * n}`).join(', ')}. Razem: ${dodawanie(czestosci.map(([x, n]) => x * n))}.`);
  }
  if (typ === 'blad') {
    if (t.length < 4) return null;
    const zly = los.calkowita(0, t.length - 1);
    const [x, n] = t[zly];
    const zapisane = n > 1 && los.liczba() < 0.5 ? n - 1 : n + 1;
    const wiersze = t.map(([y, m], i) => para(a.wartosc(y), razy(i === zly ? zapisane : m)));
    const poprawna = a.wartosc(x);
    return {
      klucz: klucz(`${dane}:${x}:${zapisane}`),
      tresc: linie(zapis, 'Kuba zrobił z tych danych tabelę. W jednym wierszu się pomylił:', wiersze, 'W którym?'),
      poprawna,
      dystraktory: trzyZPuli(los, poprawna, t.map(([y]) => a.wartosc(y))),
      omowienie: `Zliczamy jeszcze raz: ${tabelka(t)}. Przy wartości ${x} powinno być ${n}, a wpisano ${zapisane}. Odpowiedź: ${poprawna}.`,
    };
  }
  // Scalanie dwóch tabel częstości.
  const [x, y] = rosnaco(rozne(2, () => los.calkowita(a.min, a.max)));
  const [p, q, r, v] = Array.from({ length: 4 }, () => los.calkowita(2, 9));
  const w = p + r - (q + v);
  if (w <= 0) return null;
  return zadanie(klucz(`${x}:${y}:${p},${q}:${r},${v}`),
    linie(`${a.naglowek} – dwie grupy (liczba → ile razy):`, `grupa A: ${x} → ${p}; ${y} → ${q}`, `grupa B: ${x} → ${r}; ${y} → ${v}`,
      `Po połączeniu obu grup: o ile więcej razy występuje liczba ${x} niż liczba ${y}?`),
    liczbowe(los, w, [p - q, p + r, Math.abs(r - v), w + 1, p + r + q + v]),
    `Dla liczby ${x} mamy ${p} + ${r} = ${p + r}, a dla liczby ${y} mamy ${q} + ${v} = ${q + v}. Różnica: ${p + r} − ${q + v} = ${w}.`);
});

// --- Tabele, diagramy i zestawienia ---

const KWADRAT = '■';
const DYSCYPLINY = ['piłka', 'rower', 'taniec', 'szachy', 'basen'];
const MIESIACE = ['marzec', 'kwiecień', 'maj'];
const SKRZYNKI = [
  { co: 'Sprzedane bilety', wiersze: ['kino', 'teatr', 'muzeum', 'zoo'], razem: (w) => `Ile biletów (${w}) sprzedano razem w tych trzech miesiącach?` },
  { co: 'Zebrane kilogramy makulatury', wiersze: ['6a', '6b', '6c', '6d'], razem: (w) => `Ile kilogramów makulatury zebrała klasa ${w} w tych trzech miesiącach?` },
  { co: 'Wypożyczone książki', wiersze: ['bajki', 'komiksy', 'lektury', 'albumy'], razem: (w) => `Ile książek z kategorii „${w}” wypożyczono w tych trzech miesiącach?` },
];
const POMIARY = ['6:00', '9:00', '12:00', '15:00', '18:00', '21:00'];

const rzadTabeli = (nazwa, liczby) => `${nazwa}: ${liczby.join(' | ')}`;

function tabela2d(los) {
  const s = los.wybierz(SKRZYNKI);
  const wiersze = s.wiersze.slice(0, 3);
  const dane = wiersze.map(() => MIESIACE.map(() => 5 * los.calkowita(4, 30)));
  const tekst = (komorki = dane) => [`${s.co}`, `(kolumny: ${MIESIACE.join(' | ')})`, ...wiersze.map((w, i) => rzadTabeli(w, komorki[i]))];
  return { s, wiersze, dane, tekst };
}

// Diagram słupkowy: jeden kwadrat to "skala" sztuk.
function slupki(los, n, max) {
  const skala = los.wybierz([2, 5, 10]);
  const dl = rozne(n, () => los.calkowita(1, max));
  const nazwy = los.tasuj(DYSCYPLINY).slice(0, n);
  return { skala, dl, nazwy, liczby: dl.map((x) => x * skala) };
}
const rysunek = (nazwy, dl, skala) => [`Diagram słupkowy – zapisy na zajęcia (${KWADRAT}\u00a0=\u00a0${skala}\u00a0uczniów):`,
  ...nazwy.map((nazwa, i) => `${KWADRAT.repeat(dl[i])}\u00a0${nazwa}`)];

// Udziały w procentach: cztery różne wielokrotności 5 o sumie 100.
function udzialy(los) {
  for (;;) {
    const t = [los.calkowita(2, 9), los.calkowita(2, 8), los.calkowita(2, 7)].map((x) => 5 * x);
    t.push(100 - suma(t));
    if (t[3] >= 5 && new Set(t).size === 4) return t;
  }
}
const SRODKI = ['pieszo', 'autobusem', 'rowerem', 'samochodem'];
const kolowy = (t) => ['Diagram kołowy – jak uczniowie docierają do szkoły (opis udziałów):', ...SRODKI.map((n, i) => para(n, `${t[i]}%`))];

const wykresy = g('wykresy', [
  ['tabela-suma', 'slupki-roznica', 'kolo-najwiecej', 'pomiary-odczyt'],
  ['tabela-przyrost', 'slupki-cel', 'kolo-osoby', 'pomiary-zmiana'],
  ['tabela-brak', 'slupki-wniosek', 'kolo-calosc', 'kolo-roznica', 'pomiary-suma-zmian'],
], (los, poziom, typ) => {
  const klucz = (reszta) => `kl6.wykresy:${typ}:${reszta}`;

  if (typ.startsWith('tabela')) {
    const { wiersze, dane, tekst, s } = tabela2d(los);
    const id = `${s.co}:${dane.join(';')}`;
    if (typ === 'tabela-suma') {
      const i = los.calkowita(0, 2);
      const w = suma(dane[i]);
      const kolumna = suma(dane.map((r) => r[i]));
      return zadanie(klucz(`${id}:${i}`), linie(tekst(), s.razem(wiersze[i])),
        liczbowe(los, w, [kolumna, w - dane[i][2], w + 10, w - 10]),
        `Czytamy cały wiersz „${wiersze[i]}”: ${dodawanie(dane[i])}.`);
    }
    if (typ === 'tabela-przyrost') {
      const zmiany = dane.map((r) => r[2] - r[0]);
      const max = Math.max(...zmiany);
      if (max <= 0 || zmiany.filter((z) => z === max).length !== 1) return null;
      const i = zmiany.indexOf(max);
      const stale = zmiany.map((z, k) => `${wiersze[k]}: ${dane[k][2]} − ${dane[k][0]} = ${minus(z)}`);
      return zadanie(klucz(id), linie(tekst(), 'O ile wzrosła wartość od marca do maja w tym wierszu, w którym wzrosła najbardziej?'),
        liczbowe(los, max, [Math.max(...dane.map((r) => r[2])) - Math.max(...dane.map((r) => r[0])), Math.max(...dane.flat()) - Math.min(...dane.flat()), dane[i][2], max + 5]),
        `Porównujemy maj z marcem: ${stale.join('; ')}. Największy wzrost to ${max}.`);
    }
    const i = los.calkowita(0, 2);
    const j = los.calkowita(0, 2);
    const w = dane[i][j];
    const razem = suma(dane[i]);
    const inne = dane[i].filter((_, k) => k !== j);
    const zakryte = dane.map((r, a) => r.map((x, b) => (a === i && b === j ? '?' : x)));
    return zadanie(klucz(`${id}:${i}:${j}`),
      linie(tekst(zakryte), `W wierszu „${wiersze[i]}” przez trzy miesiące było razem ${razem}. Jaka liczba powinna stać zamiast „?”?`),
      liczbowe(los, w, [razem - inne[0], suma(inne), w + 10, w - 10, w + 5]),
      `Znane liczby z tego wiersza: ${dodawanie(inne)}. Brakująca: ${razem} − ${suma(inne)} = ${w}.`);
  }

  if (typ.startsWith('slupki')) {
    const { skala, dl, nazwy, liczby } = slupki(los, poziom === 1 ? 3 : 4, poziom === 1 ? 6 : 8);
    const obraz = rysunek(nazwy, dl, skala);
    const id = `${skala}:${nazwy}:${dl}`;
    const odczyt = lista(nazwy.map((n, i) => `${n} ${dl[i]} · ${skala} = ${liczby[i]}`));
    if (typ === 'slupki-roznica') {
      const [i, j] = los.tasuj(nazwy.map((_, n) => n)).slice(0, 2).sort((x, y) => liczby[y] - liczby[x]);
      const w = liczby[i] - liczby[j];
      return zadanie(klucz(`${id}:${i}:${j}`), linie(obraz, `O ilu więcej uczniów zapisało się na zajęcia „${nazwy[i]}” niż na „${nazwy[j]}”?`),
        liczbowe(los, w, [dl[i] - dl[j], liczby[i] + liczby[j], liczby[i], w + skala]),
        `Odczytujemy długości słupków: ${odczyt}. Różnica: ${liczby[i]} − ${liczby[j]} = ${w}.`);
    }
    if (typ === 'slupki-cel') {
      const razem = suma(liczby);
      const cel = razem + skala * los.calkowita(2, 9);
      const w = cel - razem;
      return zadanie(klucz(`${id}:${cel}`), linie(obraz, `Zajęcia miały w sumie zebrać ${cel} zapisów. Ilu zapisów brakuje?`),
        liczbowe(los, w, [razem, cel - suma(dl), w + skala, w - skala]),
        `Odczytujemy: ${odczyt}. Razem: ${dodawanie(liczby)}. Brakuje: ${cel} − ${razem} = ${w}.`);
    }
    const max = Math.max(...liczby);
    const min = Math.min(...liczby);
    const imax = liczby.indexOf(max);
    const imin = liczby.indexOf(min);
    const inne = nazwy.map((_, n) => n).filter((n) => n !== imax && n !== imin);
    const [a, b] = inne;
    // Jedno zdanie prawdziwe, trzy fałszywe o różnej budowie.
    const prawda = `Na „${nazwy[imax]}” zapisało się o ${max - min} uczniów więcej niż na „${nazwy[imin]}”.`;
    const falsz = [
      `Na „${nazwy[imin]}” zapisało się więcej uczniów niż na „${nazwy[a]}”.`,
      `Na „${nazwy[a]}” i „${nazwy[b]}” zapisało się razem ${liczby[a] + liczby[b] + skala} uczniów.`,
      `Na wszystkie zajęcia zapisało się razem ${suma(liczby) - skala} uczniów.`,
    ];
    return {
      klucz: klucz(id),
      tresc: linie(obraz, 'Które zdanie jest prawdziwe?'),
      poprawna: prawda,
      dystraktory: falsz,
      omowienie: `Odczytujemy: ${odczyt}. Razem: ${suma(liczby)}. Różnica największej i najmniejszej liczby: ${max} − ${min} = ${max - min}. Odpowiedź: ${prawda}`,
    };
  }

  if (typ.startsWith('kolo')) {
    const t = udzialy(los);
    const obraz = kolowy(t);
    if (typ === 'kolo-najwiecej') {
      const i = los.calkowita(0, 3);
      const j = (i + los.calkowita(1, 3)) % 4;
      const w = t[i] + t[j];
      return zadanie(klucz(`${t}:${rosnaco([i, j])}`), linie(obraz, `Jaki procent uczniów dociera do szkoły ${SRODKI[i]} lub ${SRODKI[j]}?`),
        { poprawna: `${w}%`, dystraktory: trzy(los, w, [100 - w, Math.abs(t[i] - t[j]), Math.max(t[i], t[j]), w + 5], (x) => `${x}%`, { min: 0, krok: 5, dobre: (x) => x <= 100 }) },
        `Dodajemy udziały: ${t[i]}% + ${t[j]}% = ${w}%.`);
    }
    const n = 20 * los.calkowita(2, 30);
    const czesc = (p) => (n * p) / 100;
    const i = los.calkowita(0, 3);
    if (typ === 'kolo-osoby') {
      const w = czesc(t[i]);
      return zadanie(klucz(`${t}:${n}:${i}`), linie(obraz, `W ankiecie wzięło udział ${n} uczniów. Ilu z nich dociera do szkoły ${SRODKI[i]}?`),
        liczbowe(los, w, [t[i], n - w, czesc(t[(i + 1) % 4]), w + 10]),
        `1% z ${n} to ${n} : 100. Liczymy ${t[i]}% z ${n}, czyli ${n} · ${t[i]} : 100 = ${w}.`);
    }
    if (typ === 'kolo-calosc') {
      const w = n;
      return zadanie(klucz(`${t}:${n}:${i}`), linie(obraz, `${SRODKI[i][0].toUpperCase()}${SRODKI[i].slice(1)} dociera ${czesc(t[i])} uczniów. Ilu uczniów wzięło udział w ankiecie?`),
        liczbowe(los, w, [czesc(t[i]) + 100 - t[i], czesc(t[i]) * t[i], czesc(t[i]) * 4, w + 20, w - 20]),
        `${t[i]}% to ${czesc(t[i])} uczniów, więc 5% to ${czesc(t[i])} : ${t[i] / 5} = ${czesc(5)}. 100% to ${czesc(5)} · 20 = ${w}.`);
    }
    const j = (i + los.calkowita(1, 3)) % 4;
    const [a, b] = t[i] > t[j] ? [i, j] : [j, i];
    const w = czesc(t[a]) - czesc(t[b]);
    return zadanie(klucz(`${t}:${n}:${a}:${b}`), linie(obraz, `W ankiecie wzięło udział ${n} uczniów. O ilu uczniów więcej dociera do szkoły ${SRODKI[a]} niż ${SRODKI[b]}?`),
      liczbowe(los, w, [t[a] - t[b], czesc(t[a]), czesc(t[a] + t[b]), w + 10]),
      `Liczymy udziały. Dojazd ${SRODKI[a]}: ${t[a]}% z ${n} to ${czesc(t[a])}. Dojazd ${SRODKI[b]}: ${t[b]}% z ${n} to ${czesc(t[b])}. Różnica: ${czesc(t[a])} − ${czesc(t[b])} = ${w}.`);
  }

  // Pomiary temperatury (dane jak z wykresu liniowego), także ujemne.
  const n = poziom === 1 ? 4 : 6;
  const start = los.calkowita(-8, 4);
  const temp = [start];
  while (temp.length < n) temp.push(temp.at(-1) + los.wybierz([-1, 1]) * los.calkowita(1, 6));
  const obraz = ['Temperatura powietrza jednego dnia (punkty wykresu):', ...temp.map((x, i) => `godz. ${POMIARY[i]} → ${minus(x)}°C`)];
  const zmiany = temp.slice(1).map((x, i) => x - temp[i]);
  const stopnie = (x) => ({ tekst: `${minus(x)}°C`, wartosc: x });
  if (typ === 'pomiary-odczyt') {
    const max = Math.max(...temp);
    const min = Math.min(...temp);
    const w = max - min;
    return zadanie(klucz(`${temp}`), linie(obraz, 'O ile stopni najwyższa temperatura jest wyższa od najniższej?'),
      { poprawna: stopnie(w), dystraktory: trzy(los, w, [Math.abs(Math.abs(max) - Math.abs(min)), temp.at(-1) - temp[0], max, w + 1], stopnie, { min: 0 }) },
      `Najwyższa temperatura to ${minus(max)}°C, najniższa ${minus(min)}°C. Różnica: ${minus(max)} − (${minus(min)}) = ${w}°C.`);
  }
  if (typ === 'pomiary-zmiana') {
    const moduly = zmiany.map(Math.abs);
    const max = Math.max(...moduly);
    if (moduly.filter((x) => x === max).length !== 1) return null;
    const i = moduly.indexOf(max);
    const przedzial = (k) => `od ${POMIARY[k]} do ${POMIARY[k + 1]}`;
    const poprawna = przedzial(i);
    return {
      klucz: klucz(`${temp}`),
      tresc: linie(obraz, 'Między którymi kolejnymi pomiarami temperatura zmieniła się najbardziej?'),
      poprawna,
      dystraktory: trzyZPuli(los, poprawna, zmiany.map((_, k) => przedzial(k))),
      omowienie: `Zmiany między kolejnymi pomiarami (w stopniach): ${zmiany.map(minus).join(', ')}. Największa co do wielkości to ${minus(zmiany[i])}. Odpowiedź: ${poprawna}.`,
    };
  }
  const wzrosty = zmiany.filter((x) => x > 0);
  const w = suma(wzrosty);
  if (wzrosty.length < 2 || wzrosty.length === zmiany.length) return null;
  return zadanie(klucz(`${temp}`), linie(obraz, 'O ile stopni łącznie wzrosła temperatura w tych okresach między pomiarami, w których rosła?'),
    { poprawna: stopnie(w), dystraktory: trzy(los, w, [temp.at(-1) - temp[0], Math.max(...temp) - Math.min(...temp), suma(zmiany.map(Math.abs)), Math.max(...wzrosty)], stopnie, { min: 0 }) },
    `Bierzemy tylko wzrosty: ${dodawanie(wzrosty)}, czyli ${lb(w)}°C.`);
});

export default [zbieranie, wykresy];
