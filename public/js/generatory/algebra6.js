// Klasa VI – algebra: wzory literowe, zapisywanie wyrażeń i proste równania.

import { generator, trzy, formy, rozne } from './pomoc.js';
import { zTalii } from './talia5.js';

const g = (nazwa, typy, zbuduj) => generator(`kl6.algebra.${nazwa}`, 'algebra', `kl6.${nazwa}`, zTalii(typy, zbuduj));

const liczbowe = (los, klucz, tresc, w, bledy, opis, jednostka = '') => {
  const jako = (n) => (jednostka ? { tekst: `${n} ${jednostka}`, wartosc: n } : String(n));
  return {
    klucz,
    tresc,
    poprawna: jako(w),
    dystraktory: trzy(los, w, bledy, jako, { min: 0 }),
    omowienie: `${opis} Odpowiedź: ${w}${jednostka ? ` ${jednostka}` : ''}.`,
  };
};

// Odpowiedzi będące wyrażeniami. Każde ma funkcję liczącą wartość, dzięki której
// odrzucane są dystraktory równoważne poprawnej odpowiedzi lub sobie nawzajem.
const PROBY = [[2, 3], [5, 11], [13, 7]];
const slad = (f) => PROBY.map(([x, y]) => f(x, y)).join(';');
function wyrazenia(los, [dobra, f], bledy) {
  const uzyte = new Set([slad(f)]);
  const wybrane = [];
  const [glowny, ...reszta] = bledy;
  for (const [tekst, h] of [glowny, ...los.tasuj(reszta)]) {
    if (wybrane.length === 3 || uzyte.has(slad(h))) continue;
    uzyte.add(slad(h));
    wybrane.push(tekst);
  }
  return { poprawna: dobra, dystraktory: wybrane };
}

// --- Wzory z oznaczeniami literowymi ---

const FIGURY = [
  { opis: 'kwadratu o boku a', dobra: ['L = 4 · a', (a) => 4 * a], zle: [['L = a · a', (a) => a * a], ['L = 2 · a', (a) => 2 * a], ['L = a + 4', (a) => a + 4]], jak: 'Kwadrat ma cztery boki długości a, więc dodajemy a cztery razy.' },
  { opis: 'trójkąta równobocznego o boku a', dobra: ['L = 3 · a', (a) => 3 * a], zle: [['L = a + 3', (a) => a + 3], ['L = a · a · a', (a) => a ** 3], ['L = 2 · a', (a) => 2 * a]], jak: 'Trójkąt równoboczny ma trzy boki długości a, więc dodajemy a trzy razy.' },
  { opis: 'sześciokąta foremnego o boku a', dobra: ['L = 6 · a', (a) => 6 * a], zle: [['L = a + 6', (a) => a + 6], ['L = 5 · a', (a) => 5 * a], ['L = a · a', (a) => a * a]], jak: 'Sześciokąt foremny ma sześć boków długości a.' },
  { opis: 'trapezu równoramiennego, którego ramiona i krótsza podstawa mają długość a, a dłuższa podstawa długość b', dobra: ['L = 3 · a + b', (a, b) => 3 * a + b], zle: [['L = 2 · a + b', (a, b) => 2 * a + b], ['L = a + 3 · b', (a, b) => a + 3 * b], ['L = 2 · (a + b)', (a, b) => 2 * (a + b)]], jak: 'Sumujemy dwa ramiona i jedną podstawę długości a oraz drugą podstawę b.' },
  { opis: 'deltoidu o dwóch bokach długości a i dwóch bokach długości b', dobra: ['L = 2 · a + 2 · b', (a, b) => 2 * a + 2 * b], zle: [['L = a · b', (a, b) => a * b], ['L = a + b', (a, b) => a + b], ['L = 4 · a + b', (a, b) => 4 * a + b]], jak: 'Deltoid ma po dwa boki długości a i b, więc każdą z nich bierzemy dwa razy.' },
  { opis: 'trójkąta równoramiennego o ramionach a i podstawie b', dobra: ['L = 2 · a + b', (a, b) => 2 * a + b], zle: [['L = a + 2 · b', (a, b) => a + 2 * b], ['L = a + b', (a, b) => a + b], ['L = 2 · (a + b)', (a, b) => 2 * (a + b)], ['L = 3 · a', (a) => 3 * a]], jak: 'Dodajemy dwa ramiona i podstawę: a + a + b.' },
  { opis: 'prostokąta o bokach a i b', dobra: ['L = 2 · (a + b)', (a, b) => 2 * (a + b)], zle: [['L = a · b', (a, b) => a * b], ['L = 2 · a + b', (a, b) => 2 * a + b], ['L = a + b', (a, b) => a + b], ['L = 4 · (a + b)', (a, b) => 4 * (a + b)]], jak: 'Każda z długości a i b występuje w obwodzie dwa razy.' },
  { opis: 'pięciokąta, którego trzy boki mają długość a, a dwa pozostałe długość b', dobra: ['L = 3 · a + 2 · b', (a, b) => 3 * a + 2 * b], zle: [['L = 2 · a + 3 · b', (a, b) => 2 * a + 3 * b], ['L = 5 · (a + b)', (a, b) => 5 * (a + b)], ['L = 3 · a + b', (a, b) => 3 * a + b], ['L = 5 · a · b', (a, b) => 5 * a * b]], jak: 'Sumujemy trzy boki długości a i dwa boki długości b.' },
  { opis: 'sześciokąta, którego dwa boki mają długość a, a cztery pozostałe długość b', dobra: ['L = 2 · a + 4 · b', (a, b) => 2 * a + 4 * b], zle: [['L = 4 · a + 2 · b', (a, b) => 4 * a + 2 * b], ['L = 6 · (a + b)', (a, b) => 6 * (a + b)], ['L = 2 · a + b', (a, b) => 2 * a + b], ['L = 8 · a · b', (a, b) => 8 * a * b]], jak: 'Sumujemy dwa boki długości a i cztery boki długości b.' },
];

const CENNIKI = [
  { kto: 'Przejazd taksówką', jedn: ['kilometr', 'kilometry', 'kilometrów'], ile: 'kilometrów' },
  { kto: 'Wypożyczenie kajaka', jedn: ['godzinę', 'godziny', 'godzin'], ile: 'godzin' },
  { kto: 'Wynajęcie roweru', jedn: ['godzinę', 'godziny', 'godzin'], ile: 'godzin' },
];

const wzory = g('wzory', [['wartosc', 'figura', 'podstaw'], ['wartosc', 'odwrotnie', 'cennik', 'figura'], ['wartosc', 'odwrotnie', 'cennik', 'porownanie']], (los, poziom, typ) => {
  const klucz = (dane) => `kl6.wzory:${typ}:${dane}`;
  if (typ === 'wartosc') {
    if (poziom === 1) {
      const [a, b, x] = [los.calkowita(2, 9), los.calkowita(1, 20), los.calkowita(2, 12)];
      const w = a * x + b;
      return liczbowe(los, klucz(`${a}:${b}:${x}`), `Oblicz wartość wyrażenia ${a} · x + ${b} dla x = ${x}.`, w, [a + x + b, a * (x + b), Number(`${a}${x}`) + b, w - b],
        `W miejsce x wstawiamy liczbę ${x}. Obliczamy ${a} · ${x} + ${b} = ${a * x} + ${b} = ${w}.`);
    }
    if (poziom === 2) {
      const [k, a, b] = [los.calkowita(2, 9), los.calkowita(2, 15), los.calkowita(2, 15)];
      const c = los.calkowita(1, k * (a + b) - 1);
      const w = k * (a + b) - c;
      return liczbowe(los, klucz(`${k}:${a}:${b}:${c}`), `Oblicz wartość wyrażenia ${k} · (a + b) − ${c} dla a = ${a} i b = ${b}.`, w, [k * a + b - c, k * (a + b), k * (a + b) + c, a + b - c],
        `Wstawiamy liczby i zaczynamy od nawiasu. Liczymy ${k} · (${a} + ${b}) − ${c} = ${k} · ${a + b} − ${c} = ${w}.`);
    }
    const [x, b] = [los.calkowita(4, 12), los.calkowita(2, 6)];
    const c = los.calkowita(2, Math.min(9, Math.floor((x * x - 1) / b)));
    const w = x * x - b * c;
    return liczbowe(los, klucz(`kwadrat:${x}:${b}:${c}`), `Oblicz wartość wyrażenia x² − ${b} · y dla x = ${x} i y = ${c}.`, w, [2 * x - b * c, (x * x - b) * c, x * x + b * c, x * x - b - c],
      `Najpierw potęga i mnożenie, więc ${x}² − ${b} · ${c} = ${x * x} − ${b * c} = ${w}.`);
  }
  if (typ === 'figura') {
    const f = los.wybierz(FIGURY);
    return {
      klucz: klucz(f.opis),
      tresc: `Który wzór opisuje obwód L ${f.opis}?`,
      ...wyrazenia(los, f.dobra, f.zle),
      omowienie: `${f.jak} Odpowiedź: ${f.dobra[0]}.`,
    };
  }
  if (typ === 'podstaw') {
    const a = los.calkowita(3, 30);
    // Podstawa krótsza od sumy ramion, aby trójkąt istniał.
    const b = los.calkowita(2, Math.min(20, 2 * a - 1));
    const [wzor, co, w, rachunek, bledy] = los.wybierz([
      ['P = a · b', 'pole prostokąta', a * b, `${a} · ${b}`, [2 * (a + b), a + b, a * b + a, a * b - b]],
      ['L = 2 · a + 2 · b', 'obwód prostokąta', 2 * a + 2 * b, `2 · ${a} + 2 · ${b}`, [a * b, a + b, 2 * a + b, a + 2 * b]],
      ['L = 2 · a + b', 'obwód trójkąta równoramiennego', 2 * a + b, `2 · ${a} + ${b}`, [a + 2 * b, a + b, 2 * (a + b), 2 * a * b]],
    ]);
    return liczbowe(los, klucz(`${wzor}:${a}:${b}`), `Wzór ${wzor} opisuje ${co}. Jaką wartość otrzymamy dla a = ${a} i b = ${b}?`, w, bledy,
      `Podstawiamy do wzoru: ${rachunek} = ${w}.`);
  }
  if (typ === 'odwrotnie') {
    const [a, b] = [los.calkowita(3, 25), los.calkowita(3, 25)];
    if (poziom === 2) {
      return liczbowe(los, klucz(`pole:${a}:${b}`), `Pole prostokąta opisuje wzór P = a · b. Ile jest równe b, jeśli P = ${a * b} i a = ${a}?`, b, [a * b - a, a * b + a, b + 1, b + a],
        `Ze wzoru ${a} · b = ${a * b}, więc b = ${a * b} : ${a} = ${b}.`);
    }
    const L = 2 * (a + b);
    return liczbowe(los, klucz(`obwod:${a}:${b}`), `Obwód prostokąta opisuje wzór L = 2 · a + 2 · b. Ile jest równe b, jeśli L = ${L} i a = ${a}?`, b, [L - 2 * a, L - a, L / 2, b + a],
      `Od obwodu odejmujemy dwa boki a: ${L} − 2 · ${a} = ${2 * b}. To dwa boki b, więc b = ${2 * b} : 2 = ${b}.`);
  }
  if (typ === 'cennik') {
    const c = los.wybierz(CENNIKI);
    const [start, stawka, n] = [los.calkowita(5, 20), los.calkowita(3, 12), los.calkowita(3, 15)];
    const w = start + stawka * n;
    const wzor = `${c.kto} kosztuje K = ${start} + ${stawka} · n złotych, gdzie n to liczba ${c.ile}.`;
    if (poziom === 2) {
      return liczbowe(los, klucz(`${c.kto}:${start}:${stawka}:${n}`), `${wzor} Jaki jest koszt dla n = ${n}?`, w, [(start + stawka) * n, start * n + stawka, stawka * n, start + stawka + n],
        `Podstawiamy n = ${n}: K = ${start} + ${stawka} · ${n} = ${start} + ${stawka * n} = ${w} zł.`, 'zł');
    }
    return liczbowe(los, klucz(`odwrotny:${c.kto}:${start}:${stawka}:${n}`), `${wzor} Zapłacono ${w} zł. Ile jest równe n?`, n, [Math.floor(w / stawka), n + 1, n - 1, w - start],
      `Najpierw odejmujemy opłatę stałą: ${w} − ${start} = ${stawka * n}. Potem dzielimy przez stawkę: ${stawka * n} : ${stawka} = ${n}.`);
  }
  // Dwa cenniki: tańsza opłata stała ma droższą stawkę.
  const [s1, r, roznicaStawek] = [los.calkowita(2, 10), los.calkowita(2, 6), los.calkowita(1, 4)];
  const s2 = s1 + los.calkowita(3, 25);
  let n = los.calkowita(4, 20);
  // Przy równych kosztach wynik byłby zerem.
  if (s1 + roznicaStawek * n === s2) n += 1;
  const [k1, k2] = [s1 + (r + roznicaStawek) * n, s2 + r * n];
  const w = Math.abs(k1 - k2);
  return liczbowe(los, klucz(`${s1}:${r + roznicaStawek}:${s2}:${r}:${n}`), `Dwie wypożyczalnie liczą koszt za n godzin według wzorów: A = ${s1} + ${r + roznicaStawek} · n oraz B = ${s2} + ${r} · n (w złotych). O ile złotych różnią się koszty dla n = ${n}?`, w,
    [s2 - s1, roznicaStawek * n, k1 + k2, w + r],
    `Dla n = ${n} mamy A = ${s1} + ${r + roznicaStawek} · ${n} = ${k1}, B = ${s2} + ${r} · ${n} = ${k2}. Różnica: ${Math.max(k1, k2)} − ${Math.min(k1, k2)} = ${w}.`, 'zł');
});

// --- Zapisywanie wyrażeń algebraicznych ---

const LITERY = ['x', 'a', 'n', 'y'];

// Opisy jednego działania: [treść, poprawne, błędne].
const PROSTE = [
  (z, k) => [`liczbę o ${k} większą od ${z}`, [`${z} + ${k}`, (x) => x + k], [[`${k} · ${z}`, (x) => k * x], [`${z} − ${k}`, (x) => x - k], [`${z} : ${k}`, (x) => x / k], [`${k} − ${z}`, (x) => k - x]], `„O ${k} większą” oznacza, że do ${z} dodajemy ${k}.`],
  (z, k) => [`liczbę o ${k} mniejszą od ${z}`, [`${z} − ${k}`, (x) => x - k], [[`${k} − ${z}`, (x) => k - x], [`${z} : ${k}`, (x) => x / k], [`${z} + ${k}`, (x) => x + k], [`${k} · ${z}`, (x) => k * x]], `„O ${k} mniejszą” oznacza, że od ${z} odejmujemy ${k}.`],
  (z, k) => [`liczbę ${k} razy większą od ${z}`, [`${k} · ${z}`, (x) => k * x], [[`${z} + ${k}`, (x) => x + k], [`${z} : ${k}`, (x) => x / k], [`${z} − ${k}`, (x) => x - k], [`${k} : ${z}`, (x) => k / x]], `„${k} razy większą” oznacza, że ${z} mnożymy przez ${k}.`],
  (z, k) => [`liczbę ${k} razy mniejszą od ${z}`, [`${z} : ${k}`, (x) => x / k], [[`${z} − ${k}`, (x) => x - k], [`${k} : ${z}`, (x) => k / x], [`${k} · ${z}`, (x) => k * x], [`${z} + ${k}`, (x) => x + k]], `„${k} razy mniejszą” oznacza, że ${z} dzielimy przez ${k}.`],
];

const ZLOZONE = [
  (z, k, m) => [`sumę liczby ${k} razy większej od ${z} i liczby ${m}`, [`${k} · ${z} + ${m}`, (x) => k * x + m], [[`${k} · (${z} + ${m})`, (x) => k * (x + m)], [`${z} + ${k} + ${m}`, (x) => x + k + m], [`${m} · ${z} + ${k}`, (x) => m * x + k], [`${k} · ${z} − ${m}`, (x) => k * x - m]], `Liczba ${k} razy większa od ${z} to ${k} · ${z}. Suma oznacza, że dodajemy do niej ${m}.`],
  (z, k, m) => [`iloczyn liczby ${k} i sumy liczb ${z} oraz ${m}`, [`${k} · (${z} + ${m})`, (x) => k * (x + m)], [[`${k} · ${z} + ${m}`, (x) => k * x + m], [`${k} + ${z} + ${m}`, (x) => k + x + m], [`${z} + ${k} · ${m}`, (x) => x + k * m], [`${k} · (${z} − ${m})`, (x) => k * (x - m)]], `Najpierw suma liczb ${z} i ${m}. Mnożymy ją całą przez ${k}, więc potrzebny jest nawias.`],
  (z, k, m) => [`różnicę liczby ${z} i liczby ${m}, podzieloną przez ${k}`, [`(${z} − ${m}) : ${k}`, (x) => (x - m) / k], [[`${z} − ${m} : ${k}`, (x) => x - m / k], [`${z} : ${k} − ${m}`, (x) => x / k - m], [`(${m} − ${z}) : ${k}`, (x) => (m - x) / k], [`(${z} + ${m}) : ${k}`, (x) => (x + m) / k]], `Najpierw różnica liczb ${z} i ${m}. Dzielimy ją całą przez ${k}, więc potrzebny jest nawias.`],
  (z, k, m) => [`liczbę o ${m} mniejszą od ilorazu liczb ${z} i ${k}`, [`${z} : ${k} − ${m}`, (x) => x / k - m], [[`(${z} − ${m}) : ${k}`, (x) => (x - m) / k], [`${k} : ${z} − ${m}`, (x) => k / x - m], [`${m} − ${z} : ${k}`, (x) => m - x / k], [`${z} : (${k} − ${m})`, (x) => x / (k - m)]], `Najpierw iloraz ${z} : ${k}, a liczbę o ${m} mniejszą otrzymamy, odejmując od niego ${m}.`],
];

const PARY = [
  [['zeszyt', 'zeszyty', 'zeszytów'], ['długopis', 'długopisy', 'długopisów']],
  [['bułkę', 'bułki', 'bułek'], ['drożdżówkę', 'drożdżówki', 'drożdżówek']],
  [['bilet ulgowy', 'bilety ulgowe', 'biletów ulgowych'], ['bilet normalny', 'bilety normalne', 'biletów normalnych']],
];

const zapisWyrazen = g('wyrazenia-algebraiczne', [['opis', 'kontekst', 'bok'], ['opis', 'kontekst', 'uprosc', 'slowa'], ['uprosc', 'nawiasy', 'kontekst', 'slowa']], (los, poziom, typ) => {
  const klucz = (dane) => `kl6.wyrazenia-algebraiczne:${typ}:${dane}`;
  const z = los.wybierz(LITERY);
  const [k, m] = rozne(2, () => los.calkowita(2, 9));
  if (typ === 'opis' || typ === 'slowa') {
    const szablony = poziom === 1 ? PROSTE : ZLOZONE;
    const [opis, dobra, zle, metoda] = los.wybierz(szablony)(z, k, m);
    if (typ === 'opis') {
      return {
        klucz: klucz(opis),
        tresc: `Które wyrażenie oznacza ${opis}?`,
        ...wyrazenia(los, dobra, zle),
        omowienie: `${metoda} Odpowiedź: ${dobra[0]}.`,
      };
    }
    // Odwrotnie: opis słowny do wyrażenia.
    const inne = los.tasuj(ZLOZONE.map((s) => s(z, k, m)).filter((s) => s[1][0] !== dobra[0])).slice(0, 2).map((s) => s[0]);
    const zamienione = ZLOZONE.map((s) => s(z, m, k)).find((s) => s[0] !== opis && s[1][0] !== dobra[0]);
    return {
      klucz: klucz(dobra[0]),
      tresc: `Dokończ zdanie: wyrażenie ${dobra[0]} oznacza…`,
      poprawna: opis,
      dystraktory: [...inne, zamienione[0]],
      omowienie: `Rozkładamy ${dobra[0]} na działania. ${metoda} Wyrażenie oznacza ${opis}.`,
    };
  }
  if (typ === 'bok') {
    const [figura, n] = los.wybierz([['kwadratu', 4], ['trójkąta równobocznego', 3], ['pięciokąta foremnego', 5], ['sześciokąta foremnego', 6]]);
    const dobra = [`${n} · ${z}`, (x) => n * x];
    return {
      klucz: klucz(`${n}:${z}`),
      tresc: `Bok ${figura} ma długość ${z} cm. Które wyrażenie oznacza obwód tej figury w centymetrach?`,
      ...wyrazenia(los, dobra, [[`${z} + ${n}`, (x) => x + n], [`${z} · ${z}`, (x) => x * x], [`${n - 1} · ${z}`, (x) => (n - 1) * x], [`${z} : ${n}`, (x) => x / n]]),
      omowienie: `Figura ma ${n} ${formy(n, 'równy bok', 'równe boki', 'równych boków')}, więc dodajemy ${z} dokładnie ${n} razy. Odpowiedź: ${dobra[0]}.`,
    };
  }
  if (typ === 'kontekst') {
    if (poziom === 1) {
      const osoba = los.wybierz(['Ola', 'Kuba', 'Zosia', 'Antek']);
      const [czyn, znak, f] = los.wybierz([
        [`Ze skarbonki wyjęto ${k * 5} zł`, '−', (x) => x - k * 5],
        [`Do skarbonki dołożono ${k * 5} zł`, '+', (x) => x + k * 5],
      ]);
      const dobra = [`${z} ${znak} ${k * 5}`, f];
      return {
        klucz: klucz(`${osoba}:${z}:${znak}:${k}`),
        tresc: `${osoba} ma w skarbonce ${z} zł. ${czyn}. Które wyrażenie oznacza, ile złotych jest teraz w skarbonce?`,
        ...wyrazenia(los, dobra, [[`${z} ${znak === '+' ? '−' : '+'} ${k * 5}`, (x) => (znak === '+' ? x - k * 5 : x + k * 5)], [`${k * 5} − ${z}`, (x) => k * 5 - x], [`${k * 5} · ${z}`, (x) => k * 5 * x], [`${z} : ${k * 5}`, (x) => x / (k * 5)]]),
        omowienie: `${znak === '+' ? 'Pieniędzy przybyło, więc dodajemy' : 'Pieniędzy ubyło, więc odejmujemy'}. Odpowiedź: ${dobra[0]}.`,
      };
    }
    const [a, b] = los.wybierz(PARY);
    const zakup = `${k} ${formy(k, ...a)} po x zł i ${m} ${formy(m, ...b)} po y zł`;
    const suma = `${k} · x + ${m} · y`;
    if (poziom === 2) {
      return {
        klucz: klucz(`${a[0]}:${k}:${m}`),
        tresc: `Kupiono ${zakup}. Które wyrażenie oznacza łączny koszt w złotych?`,
        ...wyrazenia(los, [suma, (x, y) => k * x + m * y], [[`${k + m} · (x + y)`, (x, y) => (k + m) * (x + y)], [`${m} · x + ${k} · y`, (x, y) => m * x + k * y], [`x + y + ${k + m}`, (x, y) => x + y + k + m], [`${k * m} · x · y`, (x, y) => k * m * x * y]]),
        omowienie: `Każdą cenę mnożymy przez liczbę sztuk i dodajemy oba koszty. Odpowiedź: ${suma}.`,
      };
    }
    const banknot = los.wybierz([100, 200]);
    const dobra = `${banknot} − (${suma})`;
    return {
      klucz: klucz(`reszta:${a[0]}:${k}:${m}:${banknot}`),
      tresc: `Kupiono ${zakup}, płacąc banknotem ${banknot} zł. Które wyrażenie oznacza resztę w złotych?`,
      ...wyrazenia(los, [dobra, (x, y) => banknot - k * x - m * y], [[`${banknot} − ${k} · x + ${m} · y`, (x, y) => banknot - k * x + m * y], [suma, (x, y) => k * x + m * y], [`${banknot} − ${k + m} · (x + y)`, (x, y) => banknot - (k + m) * (x + y)], [`(${suma}) − ${banknot}`, (x, y) => k * x + m * y - banknot]]),
      omowienie: `Od banknotu odejmujemy cały koszt, dlatego sumę bierzemy w nawias. Odpowiedź: ${dobra}.`,
    };
  }
  if (typ === 'uprosc') {
    const n = los.calkowita(2, 12);
    if (poziom === 2) {
      const znak = los.wybierz(['+', '−']);
      const [p, q] = znak === '+' ? [k, m] : [Math.max(k, m) + 1, Math.min(k, m)];
      const s = znak === '+' ? p + q : p - q;
      const wyr = `${p} · ${z} ${znak} ${q} · ${z} + ${n}`;
      const dobra = `${s} · ${z} + ${n}`;
      const t = (a, b) => [`${a} · ${z} + ${b}`, (x) => a * x + b];
      return {
        klucz: klucz(wyr),
        tresc: `Uprość wyrażenie: ${wyr}.`,
        ...wyrazenia(los, t(s, n), [[`${s + n} · ${z}`, (x) => (s + n) * x], t(znak === '+' ? p * q : p + q, n), [`${s} · ${z} · ${n}`, (x) => s * x * n], t(s, n + q)]),
        omowienie: `Łączymy tylko wyrazy z literą ${z}: ${p} · ${z} ${znak} ${q} · ${z} = ${s} · ${z}. Liczba ${n} zostaje osobno. Odpowiedź: ${dobra}.`,
      };
    }
    // Współczynniki od 2, żeby nie powstawał zapis „1 · x”.
    const p = los.calkowita(4, 9);
    const q = los.calkowita(2, p - 2);
    const s = p - q;
    const wyr = `${p} · ${z} + ${n} − ${q} · ${z} + ${m}`;
    const t = (a, b) => [`${a} · ${z} + ${b}`, (x) => a * x + b];
    const dobra = t(s, n + m)[0];
    return {
      klucz: klucz(wyr),
      tresc: `Uprość wyrażenie: ${wyr}.`,
      ...wyrazenia(los, t(s, n + m), [t(p + q, n + m), t(s, n * m), [`${s + n + m} · ${z}`, (x) => (s + n + m) * x], t(s, Math.abs(n - m)), t(s + 1, n + m)]),
      omowienie: `Osobno łączymy wyrazy z ${z}: ${p} · ${z} − ${q} · ${z} = ${s} · ${z}, a osobno liczby: ${n} + ${m} = ${n + m}. Odpowiedź: ${dobra}.`,
    };
  }
  // Od 2, żeby nie powstawał zapis „1 · x”.
  const n = los.calkowita(2, 6);
  const wyr = `${k} · (${z} + ${m}) + ${n} · ${z}`;
  const t = (a, b) => [`${a} · ${z} + ${b}`, (x) => a * x + b];
  const dobra = t(k + n, k * m)[0];
  return {
    klucz: klucz(wyr),
    tresc: `Usuń nawias i uprość wyrażenie: ${wyr}.`,
    ...wyrazenia(los, t(k + n, k * m), [t(k + n, m), t(k, k * m + n), [`${k * m + k + n} · ${z}`, (x) => (k * m + k + n) * x], t(k * n, k * m), t(k + n, k + m)]),
    omowienie: `Mnożymy przez ${k} każdy składnik w nawiasie: ${k} · ${z} + ${k * m}. Potem ${k} · ${z} + ${n} · ${z} = ${k + n} · ${z}. Odpowiedź: ${dobra}.`,
  };
});

// --- Proste równania ---

const liniowe = (a, b) => (b ? `${a} · x ${b < 0 ? '−' : '+'} ${Math.abs(b)}` : `${a} · x`);

// Równanie o rozwiązaniu x wraz z zapisem kroków.
function losujRownanie(los, poziom) {
  const x = los.calkowita(2, poziom === 1 ? 20 : 15);
  const a = los.calkowita(2, 9);
  const b = los.calkowita(1, poziom === 1 ? 30 : 20);
  if (poziom === 1) {
    return los.wybierz([
      { x, l: (v) => v + b, r: `x + ${b} = ${x + b}`, kroki: `x = ${x + b} − ${b} = ${x}`, bledy: [x + 2 * b, x + b, b] },
      { x: x + b, l: (v) => v - b, r: `x − ${b} = ${x}`, kroki: `x = ${x} + ${b} = ${x + b}`, bledy: [Math.abs(x - b), x, b] },
      { x, l: (v) => a * v, r: `${a} · x = ${a * x}`, kroki: `x = ${a * x} : ${a} = ${x}`, bledy: [a * x - a, a * x, a * x * a] },
      { x: a * x, l: (v) => v / a, r: `x : ${a} = ${x}`, kroki: `x = ${x} · ${a} = ${a * x}`, bledy: [x + a, x, Math.abs(x - a)] },
    ]);
  }
  if (poziom === 2) {
    const znak = a * x > b ? los.wybierz([1, -1]) : 1;
    const c = a * x + znak * b;
    return { x, l: (v) => a * v + znak * b, r: `${liniowe(a, znak * b)} = ${c}`, kroki: `${a} · x = ${c} ${znak > 0 ? '−' : '+'} ${b} = ${a * x}, więc x = ${a * x} : ${a} = ${x}`, bledy: [(c + znak * b) / a, c - znak * b, c - a] };
  }
  if (los.liczba() < 0.5) {
    const k = los.calkowita(2, 9);
    const c = k * (x + b);
    return { x, l: (v) => k * (v + b), r: `${k} · (x + ${b}) = ${c}`, kroki: `x + ${b} = ${c} : ${k} = ${x + b}, więc x = ${x + b} − ${b} = ${x}`, bledy: [(c - b) / k, x + b, c - k - b] };
  }
  const m = los.calkowita(2, 6);
  const c = (a + m) * x;
  return { x, l: (v) => (a + m) * v, r: `${a} · x + ${m} · x = ${c}`, kroki: `${a + m} · x = ${c}, więc x = ${c} : ${a + m} = ${x}`, bledy: [c - a - m, c / a, x + m] };
}

const MYSLANE = [
  (a, b, c) => [`Pomyślaną liczbę pomnożono przez ${a}, a potem dodano ${b}. Otrzymano ${c}.`, `${a} · x + ${b} = ${c}`, [`${a} · (x + ${b}) = ${c}`, `${b} · x + ${a} = ${c}`, `${a} · x − ${b} = ${c}`, `x + ${a} + ${b} = ${c}`], `Najpierw mnożenie: z x powstaje ${a} · x. Potem dodanie ${b} daje ${a} · x + ${b}.`],
  (a, b, c) => [`Do pomyślanej liczby dodano ${b}, a sumę pomnożono przez ${a}. Otrzymano ${c}.`, `${a} · (x + ${b}) = ${c}`, [`${a} · x + ${b} = ${c}`, `x + ${b} · ${a} = ${c}`, `${b} · (x + ${a}) = ${c}`, `x + ${b} + ${a} = ${c}`], `Najpierw dodawanie: x + ${b}. Całą sumę mnożymy przez ${a}, więc bierzemy ją w nawias.`],
];

const naklejki = (n) => `${n} ${formy(n, 'naklejkę', 'naklejki', 'naklejek')}`;

const rownania = g('rownania', [['rozwiaz', 'sprawdz', 'ktore'], ['rozwiaz', 'sprawdz', 'uloz', 'tekstowe'], ['rozwiaz', 'uloz', 'tekstowe', 'ktore']], (los, poziom, typ) => {
  const klucz = (dane) => `kl6.rownania:${typ}:${dane}`;
  if (typ === 'rozwiaz') {
    const e = losujRownanie(los, poziom);
    return liczbowe(los, klucz(e.r), `Rozwiąż równanie: ${e.r}.`, e.x, e.bledy.filter(Number.isInteger), `Wykonujemy działania odwrotne: ${e.kroki}.`);
  }
  if (typ === 'sprawdz' || typ === 'ktore') {
    const e = losujRownanie(los, poziom);
    if (typ === 'sprawdz') {
      const lewa = e.r.split(' = ')[0];
      return liczbowe(los, klucz(e.r), `Która liczba spełnia równanie ${e.r}?`, e.x, e.bledy.filter(Number.isInteger),
        `Podstawiamy liczbę ${e.x} w miejsce x: ${lewa.replaceAll('x', e.x)} = ${e.r.split(' = ')[1]}, więc równość jest prawdziwa.`);
    }
    // Cztery równania, z których tylko jedno ma podane rozwiązanie.
    const x = e.x;
    const inne = new Map();
    while (inne.size < 3) {
      const f = losujRownanie(los, poziom);
      if (f.x !== x) inne.set(f.r, f);
    }
    return {
      klucz: klucz(x),
      tresc: `Które równanie spełnia liczba ${x}?`,
      poprawna: e.r,
      dystraktory: [...inne.keys()],
      omowienie: `Podstawiamy ${x} w miejsce x i porównujemy lewą stronę z prawą. ${[...inne.values()].map((f) => {
        const [lewa, prawa] = f.r.split(' = ');
        const v = f.l(x);
        return `Lewa strona ${lewa} daje ${Number.isInteger(v) && v >= 0 ? v : 'inną liczbę'}, a nie ${prawa}.`;
      }).join(' ')} Obie strony są równe tylko w równaniu ${e.r}.`,
    };
  }
  const x = los.calkowita(3, 15);
  const [a, b] = rozne(2, () => los.calkowita(2, 9));
  if (typ === 'uloz') {
    const szablon = los.wybierz(poziom === 2 ? MYSLANE.slice(0, 1) : MYSLANE);
    const c = szablon === MYSLANE[0] ? a * x + b : a * (x + b);
    const [opis, dobra, zle, metoda] = szablon(a, b, c);
    return {
      klucz: klucz(dobra),
      tresc: `${opis} Które równanie opisuje tę sytuację, gdy x oznacza pomyślaną liczbę?`,
      poprawna: dobra,
      dystraktory: los.tasuj(zle).slice(0, 3),
      omowienie: `${metoda} Wynik tych działań przyrównujemy do ${c}. Odpowiedź: ${dobra}.`,
    };
  }
  if (poziom === 2) {
    const c = a * x + b * 5;
    return liczbowe(los, klucz(`bilety:${a}:${b * 5}:${c}`), `Za ${a} ${formy(a, 'jednakowy bilet', 'jednakowe bilety', 'jednakowych biletów')} i przewodnik za ${b * 5} zł zapłacono razem ${c} zł. Ile kosztował jeden bilet?`, x,
      [Math.round(c / a), c - b * 5, Math.round((c + b * 5) / a), x + b],
      `Równanie: ${a} · x + ${b * 5} = ${c}. Stąd ${a} · x = ${c - b * 5}, więc x = ${c - b * 5} : ${a} = ${x}.`, 'zł');
  }
  const k = los.calkowita(2, 5);
  const [kto, drugi] = los.wybierz([['Ola', 'Bartek'], ['Zosia', 'Kuba'], ['Hania', 'Franek']]);
  if (los.liczba() < 0.5) {
    const razem = (k + 1) * x;
    return liczbowe(los, klucz(`razy:${kto}:${k}:${razem}`), `${kto} i ${drugi} mają razem ${naklejki(razem)}. ${drugi} ma ich ${k} razy więcej niż ${kto}. Ile naklejek ma ${kto}?`, x,
      [Math.round(razem / k), k * x, razem - k, x + k],
      `Niech ${kto} ma x naklejek, wtedy ${drugi} ma ${k} · x. Równanie: x + ${k} · x = ${razem}, czyli ${k + 1} · x = ${razem}, więc x = ${x}.`);
  }
  const d = los.calkowita(2, 20);
  const razem = 2 * x + d;
  return liczbowe(los, klucz(`wiecej:${kto}:${d}:${razem}`), `${kto} i ${drugi} mają razem ${naklejki(razem)}. ${drugi} ma ich o ${d} więcej niż ${kto}. Ile naklejek ma ${kto}?`, x,
    [Math.round(razem / 2), x + d, razem - d, Math.round((razem + d) / 2)],
    `Niech ${kto} ma x naklejek, wtedy ${drugi} ma x + ${d}. Równanie: x + x + ${d} = ${razem}, czyli 2 · x = ${razem - d}, więc x = ${x}.`);
});

export default [wzory, zapisWyrazen, rownania];
