// Klasa VIII – przekształcenia sum algebraicznych i wartości wyrażeń.

import { u, dz } from './pomoc.js';
import { rodzina } from './pomoc8.js';
import { naw, odp, trzyLiczby } from './pomoc7.js';
import { wielomian as W, plus, minus, razy, razyLiczbe, zapis, wartoscW, odpW, wartoscDla, trzyWyrazenia } from './wyrazenia7.js';

const g = rodzina('algebra', 'algebra');
const niezero = (los, min, max) => los.calkowita(min, max) * (los.liczba() < 0.5 ? -1 : 1);
const stala = (b) => `${b < 0 ? '−' : '+'} ${Math.abs(b)}`;
const dwu = (a, b, x = 'x') => zapis([[a, x], [b]]);
const liniowy = (a, b, x = 'x') => W([a, x], [b]);
const nwd = (x, y) => (y ? nwd(y, x % y) : x);

// --- Działania na sumach ---

const przeksztalcenia = g('przeksztalcenia', 'kl6.wyrazenia-algebraiczne', [
  ['nawiasy', 'wylacz', 'pole'],
  ['nawiasy', 'iloczyny', 'wylacz', 'pole'],
  ['nawiasy', 'iloczyny', 'wylacz', 'pole'],
], (los, poziom, typ, id) => {
  if (typ === 'nawiasy') {
    const [a, d] = [los.calkowita(2, 5), los.calkowita(2, 5)];
    const [b, e] = [los.calkowita(1, 3 + poziom), los.calkowita(1, 3 + poziom)];
    const [c, f] = [niezero(los, 1, 9), niezero(los, 1, 9)];
    const y = poziom === 3 ? 'y' : '';
    const [p, q] = [W([b, 'x'], [c, y]), W([e, 'x'], [f, y])];
    const [A, B] = [razyLiczbe(p, a), razyLiczbe(q, d)];
    const w = minus(A, B);
    if (!w.length) return null;
    const napis = (k, m) => zapis([[k, 'x'], [m, y]]);
    return {
      klucz: id(a, b, c, d, e, f, y),
      tresc: `Uprość wyrażenie: ${a}(${napis(b, c)}) − ${d}(${napis(e, f)}).`,
      poprawna: odpW(w),
      dystraktory: trzyWyrazenia(los, w, [plus(A, minus(W([d * f, y]), W([d * e, 'x']))), minus(A, q), minus(p, q), plus(A, B)]),
      omowienie: `Mnożymy każdy wyraz w nawiasie: ${a}(${napis(b, c)}) = ${zapis(A)} oraz ${d}(${napis(e, f)}) = ${zapis(B)}. Odejmując sumę, zmieniamy znaki wszystkich jej wyrazów: ${zapis(A)} + (${zapis(razyLiczbe(B, -1))}). Po redukcji wyrazów podobnych: ${zapis(w)}. Odpowiedź: ${zapis(w)}.`,
    };
  }
  if (typ === 'iloczyny') {
    const [a, b, c, d] = [0, 0, 0, 0].map(() => niezero(los, 1, 7));
    const drugi = poziom === 3;
    const A = razy(liniowy(1, a), liniowy(1, b));
    const B = drugi ? razy(liniowy(1, c), liniowy(1, d)) : razy(W([1, 'x']), liniowy(1, c));
    const w = minus(A, B);
    if (!w.length) return null;
    const napisB = drugi ? `(x ${stala(c)})(x ${stala(d)})` : `x(x ${stala(c)})`;
    return {
      klucz: id(...[a, b].sort(), ...(drugi ? [c, d].sort() : [c])),
      tresc: `Uprość wyrażenie: (x ${stala(a)})(x ${stala(b)}) − ${napisB}.`,
      poprawna: odpW(w),
      dystraktory: trzyWyrazenia(los, w, [plus(A, B), minus(W([1, 'xx'], [a * b]), B), plus(w, W([2 * (drugi ? c * d : c), drugi ? '' : 'x'])), plus(w, W([a + b, 'x']))]),
      omowienie: `Pierwszy iloczyn: ${zapis(A)}. Drugi: ${zapis(B)}. Odejmujemy cały drugi wynik, zmieniając znaki, i redukujemy wyrazy podobne: ${zapis(w)}. Odpowiedź: ${zapis(w)}.`,
    };
  }
  if (typ === 'wylacz') {
    const k = los.calkowita(2, 4 + poziom);
    const [a, b] = [los.calkowita(2, 7), niezero(los, 1, 9)];
    if (nwd(a, Math.abs(b)) !== 1) return null;
    const lit = poziom === 1 ? '' : 'x';
    const y = poziom === 3 ? 'y' : '';
    const suma = [[k * a, `x${lit}${y}`], [k * b, `${lit}${y}`]];
    const przed = `${lit}${y}`;
    const o = (mnoznik, ax, c) => odp(`${mnoznik}${przed}(${dwu(ax, c)})`, wartoscW(razy(W([mnoznik, przed]), liniowy(ax, c))));
    const dobra = o(k, a, b);
    return {
      klucz: id(k, a, b, przed),
      tresc: `Wyłącz przed nawias największy wspólny czynnik: ${zapis(suma)}.`,
      poprawna: dobra,
      dystraktory: [o(k, a, k * b), o(k, k * a, b), o(k, a, -b), o(k + 1, a, b)],
      omowienie: `Wspólny czynnik obu wyrazów to ${k}${przed}. Dzielimy przez niego każdy wyraz i otrzymujemy w nawiasie ${dwu(a, b)}. Sprawdzenie: ${dobra.tekst} = ${zapis(suma)}. Odpowiedź: ${dobra.tekst}.`,
    };
  }
  const [a, b] = [los.calkowita(2, 9), los.calkowita(2, 9)];
  const c = los.calkowita(2, 5);
  const k = poziom === 3 ? 2 : 1;
  // Krótsze boki są dłuższe niż c, bo x > c.
  const caly = razy(liniowy(k, a), liniowy(1, b));
  const w = minus(caly, W([c * c]));
  return {
    klucz: id(k, a, b, c),
    tresc: `Z prostokąta o bokach (${dwu(k, a)}) cm i (${dwu(1, b)}) cm wycięto kwadrat o boku ${c} cm (x > ${c}). Które wyrażenie opisuje pole pozostałej części w cm²?`,
    poprawna: odpW(w),
    dystraktory: trzyWyrazenia(los, w, [plus(caly, W([c * c])), minus(caly, W([4 * c])), minus(W([k, 'xx'], [a * b]), W([c * c])), caly]),
    omowienie: `Pole prostokąta: (${dwu(k, a)})(${dwu(1, b)}) = ${zapis(caly)}. Odejmujemy pole kwadratu ${c} · ${c} = ${c * c}: ${zapis(w)}. Odpowiedź: ${zapis(w)}.`,
  };
});

// --- Wartości wyrażeń ---

const wartosci = g('wartosci-po-uproszczeniu', 'kl6.wzory', [
  ['uprosc', 'zaleznosc'],
  ['uprosc', 'zaleznosc', 'roznica'],
  ['zaleznosc', 'roznica', 'uprosc'],
], (los, poziom, typ, id) => {
  const x = poziom === 1 ? u(niezero(los, 2, 9)) : u(niezero(los, 11, 49), poziom === 2 ? 2 : 10);
  if (typ === 'uprosc') {
    // L1: małe współczynniki; L2: średnie; L3: większe, więc wyrazy wolne łatwiej pomylić.
    const [wsp, wolne] = poziom === 1 ? [4, 5] : poziom === 2 ? [6, 9] : [9, 12];
    const [a, d] = [los.calkowita(2, wsp), los.calkowita(2, wsp)];
    const [b, e] = [niezero(los, 1, wolne), niezero(los, 1, wolne)];
    const w1 = minus(razyLiczbe(liniowy(1, b), a), razyLiczbe(liniowy(1, e), d));
    const w = wartoscDla(w1, { x });
    const napis = `${a}(x ${stala(b)}) − ${d}(x ${stala(e)})`;
    return {
      klucz: id(a, b, d, e, x),
      tresc: `Oblicz wartość wyrażenia ${napis} dla x = ${dz(x)}.`,
      poprawna: odp(dz(w), w),
      dystraktory: trzyLiczby(los, w, [x.pomnoz(a - d).dodaj(a * b + d * e), x.pomnoz(a + d).dodaj(a * b - d * e), w.przeciwny(), x.pomnoz(a - d).dodaj(b - e)], u(1), dz),
      omowienie: `Najpierw upraszczamy: ${napis} = ${zapis(w1)}. Wstawiamy x = ${dz(x)} i otrzymujemy ${dz(w)}. Odpowiedź: ${dz(w)}.`,
    };
  }
  if (typ === 'zaleznosc') {
    const k = los.calkowita(2, 9);
    const c = niezero(los, 1, 20);
    const odwrotnie = poziom === 3;
    const w = x.pomnoz(odwrotnie ? -k : k).dodaj(c);
    const wyrazenie = odwrotnie ? `${k}b − ${k}a ${stala(c)}` : `${k}a + ${k}b ${stala(c)}`;
    const wiadomo = `a ${odwrotnie ? '−' : '+'} b = ${dz(x)}`;
    return {
      klucz: id(k, c, x, odwrotnie),
      tresc: `Wiadomo, że ${wiadomo}. Oblicz wartość wyrażenia ${wyrazenie}.`,
      poprawna: odp(dz(w), w),
      dystraktory: trzyLiczby(los, w, [x.pomnoz(odwrotnie ? k : -k).dodaj(c), x.dodaj(c), x.dodaj(c).pomnoz(k), x.pomnoz(k)], u(1), dz),
      omowienie: `Wyłączamy wspólny czynnik: ${wyrazenie} = ${odwrotnie ? `−${k}(a − b)` : `${k}(a + b)`} ${stala(c)}. Podstawiamy ${wiadomo}: ${odwrotnie ? `−${k}` : k} · ${naw(dz(x))} ${stala(c)} = ${dz(w)}. Odpowiedź: ${dz(w)}.`,
    };
  }
  const [a, b] = [niezero(los, 2, 8), niezero(los, 1, 9)];
  const c = los.calkowita(1, 3);
  const P = W([c, 'xx'], [a, 'x']);
  const Q = W([c, 'xx'], [-b]);
  const r = minus(P, Q);
  const w = wartoscDla(r, { x });
  const [vp, vq] = [wartoscDla(P, { x }), wartoscDla(Q, { x })];
  return {
    klucz: id(c, a, b, x),
    tresc: `Od wartości wyrażenia ${zapis(P)} odejmij wartość wyrażenia ${zapis(Q)} dla x = ${dz(x)}.`,
    poprawna: odp(dz(w), w),
    dystraktory: trzyLiczby(los, w, [vp.dodaj(vq), w.przeciwny(), x.pomnoz(a).odejmij(b), vp], u(1), dz),
    omowienie: `Różnica wyrażeń: (${zapis(P)}) − (${zapis(Q)}) = ${zapis(r)}. Dla x = ${dz(x)} ma ona wartość ${dz(w)}. Odpowiedź: ${dz(w)}.`,
  };
});

export default [przeksztalcenia, wartosci];
