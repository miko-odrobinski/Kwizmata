// Klasa VIII – trudniejsze równania, zadania tekstowe i przekształcanie wzorów.

import { u, dz, formy } from './pomoc.js';
import { rodzina } from './pomoc8.js';
import { zw, odpQ, trzyLiczby } from './pomoc7.js';
import { liczba, wybor } from './zadania7.js';
import { zapis } from './wyrazenia7.js';

const g = rodzina('rownania', 'rownania');
const niezero = (los, min, max) => los.calkowita(min, max) * (los.liczba() < 0.5 ? -1 : 1);
const stala = (b) => `${b < 0 ? '−' : '+'} ${Math.abs(b)}`;
const calk = (n) => (n < 0 ? `−${-n}` : `${n}`);
const strona = (...s) => zapis(s.filter(([k]) => k));

// --- Równania ---

function zRozwiazaniem(los, klucz, tresc, x, bledy, omowienie) {
  return {
    klucz,
    tresc,
    poprawna: odpQ(x),
    dystraktory: trzyLiczby(los, x, bledy, u(1, Number(x.mianownik))),
    omowienie: `${omowienie} Odpowiedź: ${zw(x)}.`,
  };
}

const rownania = g('rownania-zlozone', 'kl6.rownania', [
  ['nawiasy', 'ulamki', 'parametr'],
  ['nawiasy', 'ulamki', 'dziesietne', 'parametr'],
  ['nawiasy', 'ulamki', 'dziesietne', 'parametr', 'ile-rozwiazan'],
], (los, poziom, typ, id) => {
  const x = poziom === 1 ? u(los.calkowita(2, 12)) : u(niezero(los, 1, 15), poziom === 3 ? los.wybierz([1, 2]) : 1);
  if (typ === 'nawiasy') {
    const [a, d] = [los.calkowita(2, 7), los.calkowita(2, 7)];
    const [b, e] = [niezero(los, 1, 9), niezero(los, 1, 9)];
    const c = poziom === 1 ? 0 : niezero(los, 1, 12);
    if (a === d) return null;
    // a(x + b) − c = d(x + e) + f
    const fq = x.dodaj(b).pomnoz(a).odejmij(c).odejmij(x.dodaj(e).pomnoz(d));
    if (fq.mianownik !== 1n) return null;
    const f = Number(fq.licznik);
    const rown = `${a}(x ${stala(b)})${c ? ` ${stala(-c)}` : ''} = ${d}(x ${stala(e)})${f ? ` ${stala(f)}` : ''}`;
    const prawa = d * e + f - a * b + c;
    return zRozwiazaniem(los, id(rown), `Rozwiąż równanie: ${rown}.`, x,
      [u(e + f - b + c, a - d), u(prawa, a + d), x.przeciwny(), u(d * e + f + a * b - c, a - d)],
      `Usuwamy nawiasy: ${strona([a, 'x'], [a * b - c])} = ${strona([d, 'x'], [d * e + f])}. Niewiadome na lewo, liczby na prawo: ${strona([a - d, 'x'])} = ${calk(prawa)}, więc x = ${zw(x)}. Sprawdzenie: obie strony są wtedy równe ${zw(x.dodaj(b).pomnoz(a).odejmij(c))}.`);
  }
  if (typ === 'ulamki') {
    const [a, b] = los.tasuj([2, 3, 4, 5, 6]).slice(0, 2);
    const [p, q] = [niezero(los, 1, 9), niezero(los, 1, 9)];
    const odejmowanie = poziom > 1;
    const s = odejmowanie ? -1 : 1;
    const znak = odejmowanie ? '−' : '+';
    const r = x.dodaj(p).podziel(a).dodaj(x.dodaj(q).podziel(b).pomnoz(s));
    if (r.mianownik !== 1n) return null;
    const R = Number(r.licznik);
    const rown = `(x ${stala(p)})/${a} ${znak} (x ${stala(q)})/${b} = ${calk(R)}`;
    const wsp = b + s * a;
    const wolny = R * a * b - b * p - s * a * q;
    return zRozwiazaniem(los, id(rown), `Rozwiąż równanie: ${rown}.`, x,
      [u(R * a * b - b * p + a * q, wsp), u(R - b * p - s * a * q, wsp), u(R * a * b - p - s * q, wsp), x.przeciwny()],
      `Mnożymy obie strony przez ${a * b}: ${b}(x ${stala(p)}) ${znak} ${a}(x ${stala(q)}) = ${calk(R * a * b)}. Po usunięciu nawiasów i redukcji ${strona([wsp, 'x'])} = ${calk(wolny)}, więc x = ${zw(x)}. Sprawdzenie: lewa strona dla tej liczby wynosi ${calk(R)}.`);
  }
  if (typ === 'dziesietne') {
    const [a, c] = los.tasuj([2, 3, 4, 5, 6, 7, 8, 12, 15]).slice(0, 2);
    const b = niezero(los, 2, 40);
    const d = x.pomnoz(a - c).dodaj(b);
    if (d.mianownik !== 1n || d.rowny(0)) return null;
    const D = Number(d.licznik);
    const lin = (k, m) => `${dz(u(k, 10))}x ${m < 0 ? '−' : '+'} ${dz(u(Math.abs(m), 10))}`;
    const rown = `${lin(a, b)} = ${lin(c, D)}`;
    return zRozwiazaniem(los, id(rown), `Rozwiąż równanie: ${rown}.`, x,
      [u(D + b, a - c), u(D - b, a + c), x.przeciwny(), x.pomnoz(10)],
      `Mnożymy obie strony przez 10: ${strona([a, 'x'], [b])} = ${strona([c, 'x'], [D])}. Stąd ${strona([a - c, 'x'])} = ${calk(D - b)}, więc x = ${zw(x)}.`);
  }
  if (typ === 'parametr') {
    const k = los.calkowita(2, 12) * (poziom === 1 ? 1 : los.wybierz([1, -1]));
    const m = niezero(los, 1, 9);
    const a = los.calkowita(2, 6);
    const c = los.calkowita(1, 7);
    // a(k − m) + b = c·k
    const b = c * k - a * (k - m);
    if (!b || a === c) return null;
    const rown = `${a}(x − m) ${stala(b)} = ${c === 1 ? '' : c}x`;
    return zRozwiazaniem(los, id(a, b, c, k), `Dla jakiej wartości m liczba ${calk(k)} jest rozwiązaniem równania ${rown}?`, u(m),
      [u(-m), u(k), u(c * k - b - a * k, a), u(k * (a + c) - b, a)],
      `Podstawiamy x = ${calk(k)}: ${a}(${calk(k)} − m) ${stala(b)} = ${calk(c * k)}. Stąd ${a}(${calk(k)} − m) = ${calk(c * k - b)}, czyli ${calk(k)} − m = ${calk(k - m)}, więc m = ${calk(m)}.`);
  }
  // Równanie tożsamościowe, sprzeczne albo z jednym rozwiązaniem.
  const rodzaj = los.wybierz(['tozsamosc', 'sprzeczne', 'jedno']);
  const a = los.calkowita(3, 8);
  const b = niezero(los, 1, 9);
  const c = los.calkowita(1, a - 1);
  const lewy = rodzaj === 'jedno' ? a + los.calkowita(1, 3) : a;
  const prawy = rodzaj === 'tozsamosc' ? a * b : a * b + niezero(los, 1, 9);
  const wsp = (n) => (n === 1 ? '' : n);
  const rown = `${lewy}(x ${stala(b)}) = ${wsp(c)}x + ${wsp(a - c)}x ${stala(prawy)}`;
  const opcje = ['nie ma rozwiązań', 'każda liczba je spełnia', 'ma dokładnie jedno rozwiązanie', 'ma dokładnie dwa rozwiązania'];
  const poprawna = lewy !== a ? opcje[2] : lewy * b === prawy ? opcje[1] : opcje[0];
  return wybor(los, id(rown), `Co można powiedzieć o równaniu ${rown}?`, poprawna, opcje,
    `Po uproszczeniu: ${strona([lewy, 'x'], [lewy * b])} = ${strona([a, 'x'], [prawy])}. ${lewy !== a ? `Współczynniki przy x są różne, więc można wyznaczyć x = ${zw(u(prawy - lewy * b, lewy - a))}` : lewy * b === prawy ? 'Obie strony są identyczne, więc równość zachodzi dla każdej liczby' : 'Po odjęciu wyrazów z x zostaje fałszywa równość liczb'}. Odpowiedź: ${poprawna}.`);
});

// --- Zadania tekstowe ---

const zadania = g('zadania-rownaniami', 'kl6.rownania', [
  ['bilety', 'spotkanie', 'trzy-osoby'],
  ['bilety', 'spotkanie', 'trzy-osoby', 'interpretacja'],
  ['mieszanka', 'poscig', 'prostokat', 'interpretacja'],
], (los, poziom, typ, id) => {
  if (typ === 'bilety') {
    const [n, b] = [los.calkowita(12, 20 + 15 * poziom), los.calkowita(8, 15)];
    const a = b + los.calkowita(4, 12);
    const ulg = los.calkowita(3, n - 3);
    const suma = a * (n - ulg) + b * ulg;
    const ulgowe = los.liczba() < 0.5;
    const w = ulgowe ? ulg : n - ulg;
    return liczba(los, id(n, a, b, suma, ulgowe),
      `Sprzedano ${n} ${formy(n, 'bilet', 'bilety', 'biletów')}: normalne po ${a} zł i ulgowe po ${b} zł, łącznie za ${suma} zł. Ile było biletów ${ulgowe ? 'ulgowych' : 'normalnych'}?`,
      w, '', [n - w, Math.round(suma / (a + b)), Math.round(suma / (ulgowe ? b : a)), w + 2],
      `Niech x to liczba biletów ulgowych, a ${n} − x – normalnych. Równanie: ${b}x + ${a}(${n} − x) = ${suma}, czyli ${a - b}x = ${a * n - suma}, więc x = ${ulg}.${ulgowe ? '' : ` Pytamy o bilety normalne: ${n} − ${ulg} = ${n - ulg}.`} Sprawdzenie: ${n - ulg} · ${a} + ${ulg} · ${b} = ${suma}.`);
  }
  if (typ === 'spotkanie') {
    const [v1, v2] = [5 * los.calkowita(2, 6), 5 * los.calkowita(2, 8)];
    const t = u(los.calkowita(2, 6 + 2 * poziom), 2);
    const s = t.pomnoz(v1 + v2);
    if (s.mianownik !== 1n || v1 === v2) return null;
    return liczba(los, id(s, ...[v1, v2].sort((a, b) => a - b)),
      `Z dwóch miejscowości odległych o ${s} km wyruszyli jednocześnie naprzeciw siebie dwaj rowerzyści: jeden z prędkością ${v1} km/h, drugi ${v2} km/h. Po ilu godzinach się spotkają?`,
      t, 'h', [s.podziel(Math.abs(v1 - v2)), s.podziel(v1), s.podziel(v2), t.pomnoz(2)],
      `Po t godzinach razem przejadą całą odległość: ${v1}t + ${v2}t = ${s}, czyli ${v1 + v2}t = ${s}, więc t = ${dz(t)}. Sprawdzenie: ${dz(t.pomnoz(v1))} km + ${dz(t.pomnoz(v2))} km = ${s} km.`);
  }
  if (typ === 'trzy-osoby') {
    const b = los.calkowita(5, 15 * poziom);
    const k = los.calkowita(2, 12);
    const m = los.calkowita(2, 2 + poziom);
    const suma = b + (b + k) + m * b;
    const kto = los.wybierz(['Ola', 'Basia', 'Celina']);
    const w = { Ola: b + k, Basia: b, Celina: m * b }[kto];
    return liczba(los, id(k, m, suma, kto),
      `Ola ma o ${k} naklejek więcej niż Basia, a Celina ma ${m} razy tyle naklejek co Basia. Razem mają ${suma} naklejek. Ile naklejek ma ${kto}?`,
      w, '', [b, b + k, m * b, Math.round(suma / (m + 2))],
      `Basia ma x, Ola x + ${k}, Celina ${m}x. Równanie: x + x + ${k} + ${m}x = ${suma}, czyli ${m + 2}x = ${suma - k}, więc x = ${b}. Ola ma ${b + k}, Basia ${b}, Celina ${m * b}. Pytanie dotyczy osoby: ${kto}.`);
  }
  if (typ === 'mieszanka') {
    const tanie = los.calkowita(12, 25);
    const drogie = tanie + los.calkowita(5, 15);
    const n = los.wybierz([4, 5, 10, 20]);
    const x = los.calkowita(1, n - 1);
    const cena = u(drogie * x + tanie * (n - x), n);
    return liczba(los, id(tanie, drogie, n, cena),
      `Zmieszano cukierki po ${tanie} zł i po ${drogie} zł za kilogram. Powstało ${n} kg mieszanki, w której kilogram jest wart ${dz(cena)} zł. Ile kilogramów droższych cukierków użyto?`,
      x, 'kg', [n - x, u(n, 2), x + 1, x + 2],
      `Droższych jest x kg, tańszych ${n} − x kg. Równanie wartości: ${drogie}x + ${tanie}(${n} − x) = ${n} · ${dz(cena)} = ${dz(cena.pomnoz(n))}, czyli ${drogie - tanie}x = ${dz(cena.pomnoz(n).odejmij(tanie * n))}, więc x = ${x}.`);
  }
  if (typ === 'poscig') {
    const v1 = 2 * los.calkowita(2, 8);
    const v2 = v1 + 2 * los.calkowita(1, 6);
    const spoznienie = los.calkowita(1, 4);
    const t = u(v1 * spoznienie, v2 - v1);
    if (t.mianownik > 2n) return null;
    return liczba(los, id(v1, v2, spoznienie),
      `Turysta wyruszył z prędkością ${v1} km/h. Po ${spoznienie} h tą samą trasą ruszył za nim rowerzysta z prędkością ${v2} km/h. Po ilu godzinach od swojego startu rowerzysta dogoni turystę?`,
      t, 'h', [t.dodaj(spoznienie), u(v1 * spoznienie, v2), u(v2 * spoznienie, v2 - v1), t.pomnoz(2)],
      `Gdy rowerzysta jedzie t h, turysta idzie t + ${spoznienie} h, a przebyte drogi są równe: ${v2}t = ${v1}(t + ${spoznienie}). Stąd ${v2 - v1}t = ${v1 * spoznienie}, więc t = ${dz(t)}.`);
  }
  if (typ === 'prostokat') {
    const a = los.calkowita(4, 15);
    const m = los.calkowita(2, 3);
    const d = los.calkowita(1, a - 1);
    const b = m * a - d;
    const obwod = 2 * (a + b);
    return liczba(los, id(m, d, obwod),
      `Dłuższy bok prostokąta jest o ${d} cm krótszy niż ${m === 2 ? 'dwukrotność' : 'trzykrotność'} krótszego boku. Obwód wynosi ${obwod} cm. Ile wynosi pole tego prostokąta?`,
      a * b, 'cm²', [a * (m * a + d), a + b, a, a * m * a],
      `Krótszy bok x, dłuższy ${m}x − ${d}. Równanie: 2(x + ${m}x − ${d}) = ${obwod}, czyli ${2 * (m + 1)}x = ${obwod + 2 * d}, więc x = ${a}, a dłuższy bok ma ${b} cm. Pole: ${a} · ${b} = ${a * b} cm².`);
  }
  // Czy rozwiązanie równania ma sens w zadaniu?
  const n = los.calkowita(8, 15 + 10 * poziom);
  const dwojki = los.calkowita(2, n - 2);
  const mozliwe = los.liczba() < 0.5;
  const suma = 2 * dwojki + 5 * (n - dwojki) + (mozliwe ? 0 : los.wybierz([1, 2]));
  const x = u(5 * n - suma, 3);
  const zdanie = (k) => `Tak: monet po 2 zł jest ${k}.`;
  const nie = 'Nie: liczba monet po 2 zł nie byłaby naturalna.';
  const dol = Number(x.licznik / x.mianownik);
  const poprawna = mozliwe ? zdanie(dwojki) : nie;
  const pula = mozliwe ? [nie, zdanie(n - dwojki), zdanie(dwojki + 1), zdanie(dwojki - 1)] : [zdanie(dol), zdanie(dol + 1), zdanie(n - dol), zdanie(n - dol - 1), zdanie(dol + 2)];
  return wybor(los, id(n, suma),
    `Czy można mieć dokładnie ${n} ${formy(n, 'monetę', 'monety', 'monet')}, wyłącznie po 2 zł i po 5 zł, o łącznej wartości ${suma} zł?`,
    poprawna, pula,
    `Monet po 2 zł jest x, po 5 zł ${n} − x. Równanie: 2x + 5(${n} − x) = ${suma}, stąd 3x = ${5 * n - suma}, x = ${zw(x)}. ${mozliwe ? `To liczba naturalna nie większa od ${n}, więc jest rozwiązaniem zadania` : 'Liczba monet musi być naturalna, więc takiego zestawu nie ma'}. Odpowiedź: ${poprawna}`);
});

// --- Przekształcanie wzorów ---

// [wzór, wyznaczana wielkość, poprawny wynik, błędne wyniki, sposób, dane do rachunku]
const l = (los, a = 2, b = 9) => los.calkowita(a, b);
const WZORY = [
  [
    ['P = a²', 'a', '√P', ['P/2', 'P²', '2P'], 'Pierwiastkujemy obie strony (długość jest dodatnia)', (los) => { const a = l(los, 2, 15); return [{ P: a * a }, a]; }],
    ['V = a³', 'a', '∛V', ['V/3', '√V', '3V'], 'Obliczamy pierwiastek sześcienny z obu stron', (los) => { const a = l(los, 2, 10); return [{ V: a ** 3 }, a]; }],
    ['s = (a + b)/2', 'a', '2s − b', ['s/2 − b', '2s + b', '(s − b)/2'], 'Mnożymy obie strony przez 2, a potem odejmujemy b', (los) => { const [a, b] = [l(los, 2, 20), l(los, 2, 20)]; return (a + b) % 2 ? null : [{ s: (a + b) / 2, b }, a]; }],
    ['y = a(x + b)', 'x', 'y/a − b', ['y/a + b', 'y − a · b', '(y − b)/a'], 'Dzielimy obie strony przez a, a potem odejmujemy b', (los) => { const [a, b, x] = [l(los), l(los), l(los)]; return [{ y: a * (x + b), a, b }, x]; }],
  ],
  [
    ['c² = a² + b²', 'a', '√(c² − b²)', ['c − b', '√(c² + b²)', 'c² − b²'], 'Odejmujemy b² od obu stron, a potem pierwiastkujemy (a > 0)', (los) => { const [a, b, c] = los.wybierz([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [7, 24, 25]]); return [{ c, b }, a]; }],
    ['V = a² · h/3', 'h', '3V/a²', ['V/(3a²)', 'a²/(3V)', '3V − a²'], 'Mnożymy obie strony przez 3 i dzielimy przez a²', (los) => { const [a, h] = [l(los, 2, 6), 3 * l(los, 1, 6)]; return [{ V: (a * a * h) / 3, a }, h]; }],
    ['P = d²/2', 'd', '√(2P)', ['√(P/2)', '2P', '2√P'], 'Mnożymy obie strony przez 2 i pierwiastkujemy (d > 0)', (los) => { const d = 2 * l(los, 1, 10); return [{ P: (d * d) / 2 }, d]; }],
    ['E = m · v²/2', 'v', '√(2E/m)', ['2E/m', '√(E/(2m))', '√(2Em)'], 'Mnożymy przez 2, dzielimy przez m i pierwiastkujemy (v > 0)', (los) => { const [m, v] = [2 * l(los, 1, 6), l(los, 2, 9)]; return [{ E: (m * v * v) / 2, m }, v]; }],
  ],
  [
    ['V = a² · h/3', 'a', '√(3V/h)', ['√(V/(3h))', '3V/h', '√(V · h/3)'], 'Mnożymy przez 3, dzielimy przez h i pierwiastkujemy (a > 0)', (los) => { const [a, h] = [l(los, 2, 8), 3 * l(los, 1, 6)]; return [{ V: (a * a * h) / 3, h }, a]; }],
    ['P = 2a² + 4a · h', 'h', '(P − 2a²)/(4a)', ['(P + 2a²)/(4a)', 'P/(4a) − 2a²', 'P − 2a² − 4a'], 'Odejmujemy 2a², a potem dzielimy przez 4a', (los) => { const [a, h] = [l(los), l(los)]; return [{ P: 2 * a * a + 4 * a * h, a }, h]; }],
    ['S = n(a + b)/2', 'b', '2S/n − a', ['2S/n + a', 'S/(2n) − a', '(2S − a)/n'], 'Mnożymy przez 2, dzielimy przez n i odejmujemy a', (los) => { const [n, a, b] = [2 * l(los, 1, 6), l(los), l(los)]; return [{ S: (n * (a + b)) / 2, n, a }, b]; }],
    ['P = 6a²', 'a', '√(P/6)', ['P/6', '√P/6', '√(6P)'], 'Dzielimy obie strony przez 6, a potem pierwiastkujemy (a > 0)', (los) => { const a = l(los, 2, 12); return [{ P: 6 * a * a }, a]; }],
    ['P = a · x + b · x', 'x', 'P/(a + b)', ['P/a + b', 'P − a − b', 'P/(a · b)'], 'Wyłączamy x przed nawias i dzielimy przez a + b', (los) => { const [a, b, x] = [l(los), l(los), l(los)]; return [{ P: a * x + b * x, a, b }, x]; }],
  ],
];

// Wstawienie danych do przekształconego wzoru: "3V/a²" → "3 · 48 : 4²".
const podstaw = (wyrazenie, dane) => wyrazenie
  .replace(/(\d|[a-zA-Z]|\)|²)(?=[a-zA-Z(])/g, '$1 · ')
  .replace(/[a-zA-Z]/g, (z) => dane[z])
  .replace(/\//g, ' : ');

const wzory = g('wzory-wieloetapowe', 'kl7.przeksztalcanie-wzorow', [['wyznacz', 'oblicz'], ['wyznacz', 'oblicz'], ['wyznacz', 'oblicz']], (los, poziom, typ, id) => {
  const [wzor, co, dobra, zle, sposob, przyklad] = los.wybierz(WZORY[poziom - 1]);
  const zalozenie = 'Wszystkie wielkości są dodatnie.';
  if (typ === 'wyznacz') {
    return {
      klucz: id(wzor, co),
      tresc: `Ze wzoru ${wzor} wyznacz ${co}. ${zalozenie}`,
      poprawna: `${co} = ${dobra}`,
      dystraktory: zle.map((z) => `${co} = ${z}`),
      omowienie: `${sposob}. Otrzymujemy ${co} = ${dobra}.`,
    };
  }
  const p = przyklad(los);
  if (!p) return null;
  const [dane, x] = p;
  const napis = Object.entries(dane).map(([n, v]) => `${n} = ${v}`);
  return {
    klucz: id(wzor, co, ...napis),
    tresc: `Dany jest wzór ${wzor}. Oblicz ${co}, gdy ${napis.join(', ')}. ${zalozenie}`,
    poprawna: odpQ(u(x)),
    dystraktory: trzyLiczby(los, u(x), [u(x * x), u(x * 2), u(x + 2), u(Object.values(dane)[0])], u(1)),
    omowienie: `${sposob}: ${co} = ${dobra}. Wstawiamy dane: ${co} = ${podstaw(dobra, dane)} = ${x}. Odpowiedź: ${x}.`,
  };
});

export default [rownania, zadania, wzory];
