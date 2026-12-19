// Klasa VII – pierwiastki kwadratowe i sześcienne.

import { generator, u, dz, zJednostka, trzy, rozne } from './pomoc.js';
import { nieskracalny } from './ulamki.js';
import { zTalii } from './talia5.js';
import { zw, naw, odp, odpQ, trzyRozne, trzyLiczby, rozloz, pierw, ZNAK, zapisPierwiastka } from './pomoc7.js';

const g = (nazwa, typy, zbuduj) => generator(`kl7.pierwiastki.${nazwa}`, 'pierwiastki', `kl7.${nazwa}`, zTalii(typy, zbuduj));

const NAZWA = { 2: 'kwadratowy', 3: 'sześcienny' };
const WYKL = { 2: '²', 3: '³' };
// Liczby bezkwadratowe lub niebędące sześcianami, zostające pod pierwiastkiem.
const POD = { 2: [2, 3, 5, 6, 7, 10, 11], 3: [2, 3, 4, 5, 6, 7] };

// --- Obliczanie ---

// Liczba wymierna, której pierwiastek liczymy: [wartość pierwiastka, zapis liczby podpierwiastkowej].
function wymierna(los, poziom, stopien) {
  const rodzaj = poziom === 1 ? 'n' : los.wybierz(poziom === 2 ? ['u', 'd'] : ['u', 'd', 'm']);
  const ujemna = stopien === 3 && poziom > 1 && los.liczba() < 0.5;
  let x;
  if (rodzaj === 'n') x = u(los.calkowita(2, stopien === 2 ? 20 : 10));
  else if (rodzaj === 'd') x = u(los.calkowita(stopien === 2 ? 2 : 1, stopien === 2 ? 15 : 9), 10);
  else if (rodzaj === 'u') x = u(...nieskracalny(los, 3, stopien === 2 ? 13 : 7));
  else x = u(...nieskracalny(los, 3, 5)).dodaj(1);
  if (ujemna) x = x.przeciwny();
  let k = u(1);
  for (let i = 0; i < stopien; i++) k = k.pomnoz(x);
  const zapis = rodzaj === 'd' ? dz(k) : zw(k);
  return [x, zapis, k];
}
const pod = (zapis) => (/^−|[/ ]/.test(zapis) ? `(${zapis})` : zapis);

const obliczanie = g('pierwiastki-obliczanie', [
  ['oblicz', 'oblicz-szescienny', 'odwrotnie'],
  ['oblicz', 'oblicz-szescienny', 'suma', 'bok'],
  ['oblicz', 'oblicz-szescienny', 'wyrazenie', 'szescian', 'bok'],
], (los, poziom, typ) => {
  if (typ === 'oblicz' || typ === 'oblicz-szescienny') {
    const stopien = typ === 'oblicz' ? 2 : 3;
    const [x, zapis, k] = wymierna(los, poziom, stopien);
    const dobre = stopien === 2 && x.porownaj(0) < 0 ? x.przeciwny() : x;
    const format = zapis.includes(',') ? dz : zw;
    return {
      klucz: `kl7.pierwiastki-obliczanie:${stopien}:${k}`,
      tresc: `Oblicz: ${ZNAK[stopien]}${pod(zapis)}.`,
      poprawna: odpQ(dobre, format),
      // Błąd: dzielenie przez stopień zamiast pierwiastkowania.
      // Trzecia część liczby dziesiętnej bywa nieskończona, stąd inny błąd.
      dystraktory: trzyLiczby(los, dobre, [format === dz && stopien === 3 ? dobre.pomnoz(10) : k.podziel(stopien), dobre.przeciwny(), format === dz ? dobre.podziel(10) : dobre.odwrotnosc(), dobre.dodaj(1)],
        format === dz ? u(1, 10) : u(1, Number(dobre.mianownik)), format),
      omowienie: `Szukamy liczby${stopien === 2 ? ' nieujemnej, której kwadrat' : ', której sześcian'} jest równy ${zapis}. Ponieważ ${pod(format(dobre))}${WYKL[stopien]} = ${zapis}, to ${ZNAK[stopien]}${pod(zapis)} = ${format(dobre)}.`,
    };
  }
  if (typ === 'odwrotnie') {
    const stopien = los.wybierz([2, 3]);
    const x = los.calkowita(2, stopien === 2 ? 15 : 8);
    const k = x ** stopien;
    return {
      klucz: `kl7.pierwiastki-obliczanie:odwrotnie:${stopien}:${x}`,
      tresc: `Pierwiastek ${NAZWA[stopien]} z pewnej liczby jest równy ${x}. Co to za liczba?`,
      poprawna: k,
      dystraktory: trzy(los, k, [x * stopien, x ** (5 - stopien), k + x, k - x]),
      omowienie: `Potęgowanie jest działaniem odwrotnym do pierwiastkowania: ${x}${WYKL[stopien]} = ${k}.`,
    };
  }
  const x = los.calkowita(poziom === 3 ? 6 : 2, poziom === 3 ? 15 : 10);
  const y = los.calkowita(2, 6);
  if (typ === 'suma') {
    const plus = los.liczba() < 0.5;
    const w = plus ? x + y : x - y;
    return {
      klucz: `kl7.pierwiastki-obliczanie:suma:${x}:${y}:${plus}`,
      tresc: `Oblicz: √${x * x} ${plus ? '+' : '−'} ∛${y ** 3}.`,
      poprawna: odpQ(u(w)),
      dystraktory: trzyLiczby(los, u(w), [u(plus ? x - y : x + y), u(Math.round(plus ? x * x / 2 + y ** 3 / 3 : x * x / 2 - y ** 3 / 3)), u(w + 2)]),
      omowienie: `Każdy pierwiastek obliczamy osobno: √${x * x} = ${x}, ∛${y ** 3} = ${y}. Zatem ${x} ${plus ? '+' : '−'} ${y} = ${zw(u(w))}.`,
    };
  }
  if (typ === 'wyrazenie') {
    const z = los.calkowita(1, 9);
    const d = u(z, 10);
    const czesc = u(-y).pomnoz(d);
    const w = u(x).odejmij(czesc);
    return {
      klucz: `kl7.pierwiastki-obliczanie:wyrazenie:${x}:${y}:${z}`,
      tresc: `Oblicz: √${x * x} − ∛(−${y ** 3}) · √${dz(d.pomnoz(d))}.`,
      poprawna: odpQ(w, dz),
      dystraktory: trzyLiczby(los, w, [u(x).dodaj(czesc), u(x + y).pomnoz(d), u(x).odejmij(u(-y).pomnoz(d.pomnoz(d))), w.dodaj(1)], u(1, 10), dz),
      omowienie: `Pierwiastki: √${x * x} = ${x}, ∛(−${y ** 3}) = −${y}, √${dz(d.pomnoz(d))} = ${dz(d)}. Najpierw mnożenie: (−${y}) · ${dz(d)} = ${dz(czesc)}. Potem: ${x} − (${dz(czesc)}) = ${dz(w)}.`,
    };
  }
  if (typ === 'szescian') {
    const a = los.calkowita(2, 12);
    const [w, jedn, co] = los.wybierz([[6 * a * a, 'cm²', 'pole powierzchni całkowitej'], [12 * a, 'cm', 'sumę długości wszystkich krawędzi']]);
    const j = (v) => zJednostka(v, jedn);
    return {
      klucz: `kl7.pierwiastki-obliczanie:szescian:${a}:${jedn}`,
      tresc: `Sześcian ma objętość ${a ** 3} cm³. Oblicz ${co} tego sześcianu.`,
      poprawna: j(w),
      dystraktory: trzy(los, w, [jedn === 'cm' ? 4 * a : a * a, 6 * a, 8 * a, a ** 3, 12 * a * a, w + 6 * a].filter((v) => v !== w), j),
      omowienie: `Krawędź to ∛${a ** 3} = ${a} cm. ${jedn === 'cm' ? `Sześcian ma 12 krawędzi: 12 · ${a} = ${w} cm.` : `Sześcian ma 6 ścian: 6 · ${a}² = ${w} cm².`}`,
    };
  }
  // Bok kwadratu z pola; na poziomie 3 także obwód.
  const obwod = poziom === 3;
  const [miejsce, zaimek, od, doo] = los.wybierz([['Kwadratowa płytka', 'jej', 4, 6], ['Kwadratowy dywan', 'jego', 15, 25], ['Kwadratowy plakat', 'jego', 4, 10], ['Kwadratowa serweta', 'jej', 6, 15]]);
  const a = los.calkowita(od, doo);
  const w = obwod ? 4 * a : a;
  const j = (v) => zJednostka(v, 'dm');
  return {
    klucz: `kl7.pierwiastki-obliczanie:bok:${a}:${obwod}`,
    tresc: `${miejsce} ma pole ${a * a} dm². ${obwod ? `Jaki jest ${zaimek} obwód?` : `Jaką długość ma ${zaimek} bok?`}`,
    poprawna: j(w),
    dystraktory: trzy(los, w, [obwod ? a : 4 * a, (a * a) / 4 | 0, 2 * a, a + 1].filter((v) => v !== w), j),
    omowienie: `Bok kwadratu to √${a * a} = ${a} dm.${obwod ? ` Obwód: 4 · ${a} = ${4 * a} dm.` : ''}`,
  };
});

// --- Szacowanie i porównywanie ---

const calkowity = (n, stopien) => {
  let a = 0;
  while ((a + 1) ** stopien <= n) a++;
  return a;
};
const niepotega = (los, min, max, stopien) => {
  for (;;) {
    const n = los.calkowita(min, max);
    if (calkowity(n, stopien) ** stopien !== n) return n;
  }
};
const miedzy = (a) => odp(`między ${a} a ${a + 1}`, u(a));
const trzyPrzedzialy = (los, a, inne) => trzyRozne(los, miedzy(a), inne.filter((x) => x >= 0).map(miedzy), (i) => miedzy(a + i + 1));
// Wartość liczbowa a·√b lub ∛b, tylko do wyboru i porównania odległych liczb.
const przybl = ([a, b, s = 2]) => a * b ** (1 / s);

const szacowanie = g('pierwiastki-szacowanie', [
  ['przedzial', 'szescienny', 'ktory'],
  ['przedzial', 'szescienny', 'ktory', 'nierownosc'],
  ['wyrazenie', 'porownaj', 'wieksza', 'mniejsza-calkowita', 'ogrod'],
], (los, poziom, typ) => {
  if (typ === 'przedzial' || typ === 'szescienny') {
    const stopien = typ === 'przedzial' ? 2 : 3;
    const zakres = stopien === 2 ? [[2, 99], [101, 399]][poziom - 1] : [[2, 120], [130, 990]][poziom - 1];
    const n = niepotega(los, ...zakres, stopien);
    const a = calkowity(n, stopien);
    return {
      klucz: `kl7.pierwiastki-szacowanie:przedzial:${stopien}:${n}`,
      tresc: `Między którymi kolejnymi liczbami całkowitymi leży liczba ${ZNAK[stopien]}${n}?`,
      poprawna: miedzy(a),
      dystraktory: trzyPrzedzialy(los, a, [a + 2, a - 1, a + 1]),
      omowienie: `Porównujemy z ${stopien === 2 ? 'kwadratami' : 'sześcianami'}: ${a}${WYKL[stopien]} = ${a ** stopien} < ${n} < ${(a + 1) ** stopien} = ${a + 1}${WYKL[stopien]}, więc ${a} < ${ZNAK[stopien]}${n} < ${a + 1}.`,
    };
  }
  if (typ === 'ktory') {
    const stopien = poziom === 2 && los.liczba() < 0.4 ? 3 : 2;
    const a = los.calkowita(2, poziom === 1 ? 9 : stopien === 3 ? 6 : 15);
    const w = los.calkowita(a ** stopien + 1, (a + 1) ** stopien - 1);
    const zle = rozne(3, () => {
      for (;;) {
        const n = los.calkowita(Math.max(2, (a - 2) ** stopien), (a + 3) ** stopien);
        if (n < a ** stopien || n > (a + 1) ** stopien) return n;
      }
    });
    const o = (n) => odp(`${ZNAK[stopien]}${n}`, u(n));
    return {
      klucz: `kl7.pierwiastki-szacowanie:ktory:${stopien}:${a}:${w}`,
      tresc: `Która liczba leży między ${a} a ${a + 1}?`,
      poprawna: o(w),
      dystraktory: zle.map(o),
      omowienie: `Liczba pod pierwiastkiem musi być większa od ${a}${WYKL[stopien]} = ${a ** stopien} i mniejsza od ${a + 1}${WYKL[stopien]} = ${(a + 1) ** stopien}. Ten warunek spełnia ${w}. Odpowiedź: ${ZNAK[stopien]}${w}.`,
    };
  }
  if (typ === 'nierownosc' || typ === 'mniejsza-calkowita') {
    // a ≤ b·√n < a + 1
    const b = typ === 'nierownosc' ? 1 : los.calkowita(2, 7);
    const n = typ === 'nierownosc' ? niepotega(los, 50, 399, 2) : niepotega(los, 2, 30, 2);
    const a = calkowity(b * b * n, 2);
    const liczba = zapisPierwiastka(b, n);
    const wieksza = typ === 'mniejsza-calkowita';
    const w = wieksza ? a + 1 : a;
    return {
      klucz: `kl7.pierwiastki-szacowanie:${typ}:${b}:${n}`,
      tresc: wieksza
        ? `Jaka jest najmniejsza liczba całkowita większa od ${liczba}?`
        : `Jaka liczba całkowita a spełnia warunek a ≤ ${liczba} < a + 1?`,
      poprawna: w,
      dystraktory: trzy(los, w, [wieksza ? a : a + 1, b * calkowity(n, 2) + (wieksza ? 1 : 0), Math.floor((b * n) / 2), w - 1, w + 2]),
      omowienie: `${b > 1 ? `Włączamy liczbę pod pierwiastek: ${liczba} = √${b * b * n}. ` : ''}${a}² = ${a * a} < ${b * b * n} < ${(a + 1) ** 2} = ${a + 1}², więc ${a} < ${liczba} < ${a + 1}. Odpowiedź: ${w}.`,
    };
  }
  if (typ === 'wyrazenie') {
    // Suma lub różnica dwóch pierwiastków; przedział wynika z oszacowań z dokładnością do 0,1.
    const x = niepotega(los, 20, 150, 2);
    const y = niepotega(los, 2, 19, 2);
    const plus = los.liczba() < 0.5;
    const [p, q] = [calkowity(100 * x, 2), calkowity(100 * y, 2)];
    const [dol, gora] = plus ? [p + q, p + q + 2] : [p - q - 1, p - q + 1];
    const a = Math.floor(dol / 10);
    if (Math.floor((gora - 1) / 10) !== a) return null;
    const dzies = (v) => dz(u(v, 10));
    return {
      klucz: `kl7.pierwiastki-szacowanie:wyrazenie:${x}:${y}:${plus}`,
      tresc: `Między którymi kolejnymi liczbami całkowitymi leży wartość wyrażenia √${x} ${plus ? '+' : '−'} √${y}?`,
      poprawna: miedzy(a),
      dystraktory: trzyPrzedzialy(los, a, [calkowity(plus ? x + y : x - y > 0 ? x - y : 0, 2), a - 1, a + 1]),
      omowienie: `Szacujemy z dokładnością do części dziesiątych: ${dzies(p)} < √${x} < ${dzies(p + 1)} oraz ${dzies(q)} < √${y} < ${dzies(q + 1)}. Stąd wartość wyrażenia jest większa od ${dzies(dol)} i mniejsza od ${dzies(gora)}, czyli leży między ${a} a ${a + 1}.`,
    };
  }
  if (typ === 'porownaj') {
    const m = los.calkowita(4, 9);
    const n = niepotega(los, 2, 8, 2);
    const k = los.calkowita(2, 4);
    const liczby = [
      [`√${m * m + los.calkowita(1, 5)}`, null],
      [zapisPierwiastka(k, n), k * k * n],
      [`${m}`, m * m],
      [`√${m * m - los.calkowita(2, 7)}`, null],
    ].map(([t, kw]) => [t, kw ?? Number(t.slice(1))]);
    if (new Set(liczby.map(([, kw]) => kw)).size < 4) return null;
    const najwieksza = los.liczba() < 0.5;
    const w = liczby.reduce((x, y) => ((najwieksza ? y[1] > x[1] : y[1] < x[1]) ? y : x));
    return {
      klucz: `kl7.pierwiastki-szacowanie:porownaj:${najwieksza}:${liczby.map(([, kw]) => kw).sort((a, b) => a - b)}`,
      tresc: `Która z liczb: ${los.tasuj(liczby).map(([t]) => t).join('; ')} jest ${najwieksza ? 'największa' : 'najmniejsza'}?`,
      poprawna: odp(w[0], u(w[1])),
      dystraktory: liczby.filter((x) => x !== w).map(([t, kw]) => odp(t, u(kw))),
      omowienie: `Liczby są dodatnie, więc porównujemy ich kwadraty: ${liczby.map(([t, kw]) => `${t.includes('√') ? `(${t})` : t}² = ${kw}`).join('; ')}. Większy kwadrat oznacza większą liczbę. Odpowiedź: ${w[0]}.`,
    };
  }
  if (typ === 'wieksza') {
    // Liczba wymierna większa (lub mniejsza) od a√b.
    const k = los.calkowita(2, 5);
    const n = los.wybierz(POD[2]);
    const kw = k * k * n;
    const a = calkowity(kw * 100, 2);
    const wieksza = los.liczba() < 0.5;
    const w = u(wieksza ? a + 1 + los.calkowita(0, 3) : a - los.calkowita(0, 3), 10);
    const kandydaci = [0, 2, 5, 9, 14, 20].map((d) => u(wieksza ? a - d : a + 1 + d, 10));
    const liczba = zapisPierwiastka(k, n);
    return {
      klucz: `kl7.pierwiastki-szacowanie:wieksza:${k}:${n}:${wieksza}:${w}`,
      tresc: `Która liczba jest ${wieksza ? 'większa' : 'mniejsza'} od ${liczba}?`,
      poprawna: odpQ(w, dz),
      dystraktory: trzyRozne(los, odpQ(w, dz), kandydaci.map((x) => odpQ(x, dz))),
      omowienie: `${liczba} = √${kw}. Kwadrat szukanej liczby musi być ${wieksza ? 'większy' : 'mniejszy'} od ${kw}: ${dz(w)}² = ${dz(w.pomnoz(w))}. Odpowiedź: ${dz(w)}.`,
    };
  }
  const n = niepotega(los, 20, 900, 2);
  const a = calkowity(n, 2);
  const o = (v) => odp(`między ${v} m a ${v + 1} m`, u(v));
  return {
    klucz: `kl7.pierwiastki-szacowanie:ogrod:${n}`,
    tresc: `Kwadratowy ogród ma pole ${n} m². Między którymi kolejnymi całkowitymi liczbami metrów mieści się długość jego boku?`,
    poprawna: o(a),
    // Błąd: bok obliczony jak przy dzieleniu pola.
    dystraktory: trzyRozne(los, o(a), [o(Math.floor(n / 4)), o(a - 1), o(a + 1), o(a + 2)]),
    omowienie: `Bok ma długość √${n} m. ${a}² = ${a * a} < ${n} < ${(a + 1) ** 2} = ${a + 1}², więc ${a} < √${n} < ${a + 1}. Odpowiedź: między ${a} m a ${a + 1} m.`,
  };
});

// --- Działania na pierwiastkach ---

const trzyPierwiastki = (los, a, b, stopien, kandydaci) => trzyRozne(los, pierw(a, b, stopien),
  // Bez zapisów typu 11√4, w których pod pierwiastkiem stoi cała potęga.
  kandydaci.filter(([x, y]) => Number.isSafeInteger(x) && Number.isSafeInteger(y) && x > 0 && y > 0 && (y === 1 || rozloz(y, stopien)[1] !== 1)).map(([x, y]) => pierw(x, y, stopien)),
  (i) => pierw(a + i, b, stopien));

const dzialaniaPierwiastkow = g('pierwiastki-dzialania', [
  ['iloczyn', 'iloraz', 'pod-iloczynem', 'pod-ilorazem'],
  ['wylacz', 'wlacz', 'iloczyn-wylacz', 'iloraz'],
  ['wspolczynniki', 'iloraz-wspolczynniki', 'potega', 'prostokat', 'wylacz'],
], (los, poziom, typ) => {
  const stopien = typ !== 'potega' && typ !== 'prostokat' && los.liczba() < 0.3 ? 3 : 2;
  const z = ZNAK[stopien];
  if (typ === 'iloczyn') {
    // Iloczyn pod pierwiastkiem jest potęgą: ᵏ√(d) · ᵏ√(d^(k−1)·c^k).
    const a = los.wybierz(stopien === 2 ? [2, 3, 5, 6, 7] : [2, 3, 4]);
    const c = los.calkowita(2, stopien === 2 ? 5 : 3);
    const w = c * calkowity(a * a ** (stopien - 1), stopien);
    const b = w ** stopien / a;
    return {
      klucz: `kl7.pierwiastki-dzialania:iloczyn:${stopien}:${Math.min(a, b)}:${Math.max(a, b)}`,
      tresc: `Oblicz: ${z}${a} · ${z}${b}.`,
      poprawna: odpQ(u(w)),
      dystraktory: trzyLiczby(los, u(w), [u(a * b), u(a + b), u(Math.round((a * b) / stopien)), u(w * w)]),
      omowienie: `Pierwiastki tego samego stopnia mnożymy pod jednym znakiem: ${z}${a} · ${z}${b} = ${z}${a * b} = ${w}, bo ${w}${WYKL[stopien]} = ${a * b}.`,
    };
  }
  if (typ === 'iloraz') {
    const b = los.wybierz(POD[stopien]);
    const w = los.calkowita(2, stopien === 2 ? 4 + 4 * poziom : 5);
    const a = b * w ** stopien;
    return {
      klucz: `kl7.pierwiastki-dzialania:iloraz:${stopien}:${a}:${b}`,
      tresc: `Oblicz: ${z}${a} : ${z}${b}.`,
      poprawna: odpQ(u(w)),
      dystraktory: trzyLiczby(los, u(w), [u(w ** stopien), u(a - b), u(w + b), u(w + 1)]),
      omowienie: `Pierwiastki tego samego stopnia dzielimy pod jednym znakiem: ${z}${a} : ${z}${b} = ${z}(${a} : ${b}) = ${z}${w ** stopien} = ${w}.`,
    };
  }
  if (typ === 'pod-iloczynem' || typ === 'pod-ilorazem') {
    const [x, y] = los.tasuj(stopien === 2 ? [2, 3, 4, 5, 6, 7, 8, 9, 10, 11] : [2, 3, 4, 5, 6]);
    const iloraz = typ === 'pod-ilorazem';
    const [a, b] = [x ** stopien, y ** stopien];
    const w = iloraz ? u(x, y) : u(x * y);
    return {
      klucz: `kl7.pierwiastki-dzialania:${typ}:${stopien}:${iloraz ? `${a}:${b}` : [a, b].sort((m, n) => m - n)}`,
      tresc: `Oblicz: ${z}(${iloraz ? `${a}/${b}` : `${a} · ${b}`}).`,
      poprawna: odpQ(w),
      dystraktory: trzyLiczby(los, w, [iloraz ? u(a, b) : u(a * b), iloraz ? u(y, x) : u(x + y), iloraz ? u(x, b) : u(x * b), w.dodaj(1)], iloraz ? u(1, y) : u(1)),
      omowienie: `Pierwiastek z ${iloraz ? 'ilorazu to iloraz' : 'iloczynu to iloczyn'} pierwiastków: ${z}${a} ${iloraz ? ':' : '·'} ${z}${b} = ${x} ${iloraz ? ':' : '·'} ${y} = ${zw(w)}.`,
    };
  }
  const b = los.wybierz(POD[stopien]);
  const a = los.calkowita(2, stopien === 2 ? 3 + 3 * poziom : 2 + poziom);
  const n = a ** stopien * b;
  if (typ === 'wylacz') {
    return {
      klucz: `kl7.pierwiastki-dzialania:wylacz:${stopien}:${a}:${b}`,
      tresc: `Wyłącz czynnik przed znak pierwiastka: ${z}${n}.`,
      poprawna: pierw(a, b, stopien),
      dystraktory: trzyPierwiastki(los, a, b, stopien, [[a ** stopien, b], [b, a], [a, b * a], [a - 1, b], [a + 1, b]]),
      omowienie: `${n} = ${a ** stopien} · ${b}, a ${z}${a ** stopien} = ${a}. Zatem ${z}${n} = ${z}${a ** stopien} · ${z}${b} = ${zapisPierwiastka(a, b, stopien)}.`,
    };
  }
  if (typ === 'wlacz') {
    const o = (v) => odp(`${z}${v}`, u(v));
    return {
      klucz: `kl7.pierwiastki-dzialania:wlacz:${stopien}:${a}:${b}`,
      tresc: `Włącz czynnik pod znak pierwiastka: ${zapisPierwiastka(a, b, stopien)}.`,
      poprawna: o(n),
      dystraktory: trzyRozne(los, o(n), [o(a * b), o(a ** (stopien - 1) * b), o(a + b), o(a * b * b)], (i) => o(n + i * b)),
      omowienie: `${a} = ${z}${a ** stopien}, więc ${zapisPierwiastka(a, b, stopien)} = ${z}(${a ** stopien} · ${b}) = ${z}${n}.`,
    };
  }
  if (typ === 'iloczyn-wylacz') {
    // ᵏ√(a·p) · ᵏ√(a^(k−1)·q) = a · ᵏ√(p·q)
    const [p, q] = los.tasuj(stopien === 2 ? [2, 3, 5, 7] : [1, 2, 3, 5]).slice(0, 2);
    const [x, y] = [a * p, a ** (stopien - 1) * q];
    const [c, r] = rozloz(x * y, stopien);
    if (r === 1 || c === 1 || rozloz(x, stopien)[1] === 1 || rozloz(y, stopien)[1] === 1) return null;
    return {
      klucz: `kl7.pierwiastki-dzialania:iloczyn-wylacz:${stopien}:${Math.min(x, y)}:${Math.max(x, y)}`,
      tresc: `Oblicz i wyłącz czynnik przed znak pierwiastka: ${z}${x} · ${z}${y}.`,
      poprawna: pierw(c, r, stopien),
      dystraktory: trzyPierwiastki(los, c, r, stopien, [[1, x + y], [r, c], [c * c, r], [c + 1, r], [c, r + 1]]),
      omowienie: `${z}${x} · ${z}${y} = ${z}${x * y} = ${z}(${c ** stopien} · ${r}) = ${zapisPierwiastka(c, r, stopien)}.`,
    };
  }
  const [p, q] = los.tasuj([2, 3, 5, 6, 7]);
  const c = los.calkowita(2, 6);
  const d = los.calkowita(2, 6);
  if (typ === 'wspolczynniki') {
    const [e, f] = stopien === 3 ? [2, 3] : [p, q];
    const [k, r] = rozloz(e * f, stopien);
    const w = c * d * k;
    return {
      klucz: `kl7.pierwiastki-dzialania:wspolczynniki:${stopien}:${[`${c},${e}`, `${d},${f}`].sort()}`,
      tresc: `Oblicz: ${c}${z}${e} · ${d}${z}${f}.`,
      poprawna: pierw(w, r, stopien),
      dystraktory: trzyPierwiastki(los, w, r, stopien, [[(c + d) * k, r], [w, e + f], [c * d, e + f], [w * r, 1], [w + c, r]]),
      omowienie: `Mnożymy osobno liczby przed pierwiastkami i liczby pod pierwiastkami: (${c} · ${d}) · ${z}(${e} · ${f}) = ${c * d}${z}${e * f}${k > 1 ? ` = ${zapisPierwiastka(w, r, stopien)}` : ''}.`,
    };
  }
  if (typ === 'iloraz-wspolczynniki') {
    const r = los.wybierz(POD[stopien]);
    const s = los.wybierz(stopien === 2 ? [2, 3, 5, 7] : [2, 3]);
    // r = s dawałoby kwadrat lub sześcian pod pierwiastkiem, np. √25.
    if (r === s) return null;
    const licz = c * d;
    return {
      klucz: `kl7.pierwiastki-dzialania:iloraz-wspolczynniki:${stopien}:${licz}:${r * s}:${d}:${s}`,
      tresc: `Oblicz: ${licz}${z}${r * s} : (${d}${z}${s}).`,
      poprawna: pierw(c, r, stopien),
      dystraktory: trzyPierwiastki(los, c, r, stopien, [[licz - d, r], [c, r * s - s], [licz * d, r], [c, r * s], [c + 1, r]]),
      omowienie: `Dzielimy osobno liczby przed pierwiastkami i pod nimi: (${licz} : ${d}) · ${z}(${r * s} : ${s}) = ${zapisPierwiastka(c, r, stopien)}.`,
    };
  }
  if (typ === 'potega') {
    const e = los.wybierz([2, 3, 5, 6, 7, 10, 11]);
    const k = los.calkowita(2, 9);
    const w = k * k * e;
    return {
      klucz: `kl7.pierwiastki-dzialania:potega:${k}:${e}`,
      tresc: `Oblicz: (${k}√${e})².`,
      poprawna: odpQ(u(w)),
      dystraktory: trzyLiczby(los, u(w), [u(k * e), u(k * k * e * e), u(2 * k * e), u(k * k + e)]),
      omowienie: `Potęgujemy oba czynniki: ${k}² · (√${e})² = ${k * k} · ${e} = ${w}.`,
    };
  }
  // Pole prostokąta o bokach c√p i d√p; wynik bez pierwiastka.
  const w = c * d * p;
  const j = (v) => zJednostka(v, 'cm²');
  return {
    klucz: `kl7.pierwiastki-dzialania:prostokat:${Math.min(c, d)}:${Math.max(c, d)}:${p}`,
    tresc: `Prostokąt ma boki długości ${c}√${p} cm i ${d}√${p} cm. Jakie jest jego pole?`,
    poprawna: j(w),
    dystraktory: trzy(los, w, [c * d, (c + d) * p, c * d * p * p, 2 * (c + d), w + c], j),
    omowienie: `Pole to iloczyn boków: ${c}√${p} · ${d}√${p} = ${c * d} · (√${p})² = ${c * d} · ${p} = ${w} cm².`,
  };
});

export default [obliczanie, szacowanie, dzialaniaPierwiastkow];
