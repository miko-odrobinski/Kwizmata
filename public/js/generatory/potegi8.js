// Klasa VIII – zastosowania potęg, notacji wykładniczej i pierwiastków.

import { u, dz, lb } from './pomoc.js';
import { rodzina } from './pomoc8.js';
import { wykl, pierw, odp, odpQ, trzyRozne, trzyLiczby } from './pomoc7.js';
import { liczba } from './zadania7.js';

const g = rodzina('potegi', 'potegi-pierwiastki');
const p = (a, n) => `${a}${wykl(n)}`;
const calk = (n) => u(BigInt(n));
const duza = (a, n) => calk(BigInt(a) ** BigInt(n));

// --- Potęgi ---

const potegi = g('zastosowania-poteg', 'kl7.potegi-dzialania', [
  ['wspolna', 'wylacz', 'ile-razy'],
  ['wspolna', 'wylacz', 'ile-razy', 'porownaj'],
  ['wspolna', 'wylacz', 'ile-razy', 'porownaj'],
], (los, poziom, typ, id) => {
  const b = los.wybierz([2, 3, 5]);
  const jako = (e) => (e > 1 ? odp(p(b, e), duza(b, e)) : null);
  if (typ === 'wspolna') {
    const [i, j] = los.tasuj([1, 2, 3]).slice(0, 2);
    const [m, n] = [los.calkowita(2, 3 + poziom), los.calkowita(2, 3 + poziom)];
    const k = poziom === 1 ? 0 : los.calkowita(2, 4 + poziom);
    const e = i * m + j * n - k;
    if (e < 2) return null;
    const [x, y] = [b ** i, b ** j];
    const dobra = jako(e);
    const wyrazenie = `${p(x, m)} · ${p(y, n)}${k ? ` : ${p(b, k)}` : ''}`;
    return {
      klucz: id(...[`${x}^${m}`, `${y}^${n}`].sort(), k),
      tresc: `Zapisz ${wyrazenie} w postaci jednej potęgi liczby ${b}.`,
      poprawna: dobra,
      dystraktory: trzyRozne(los, dobra, [jako(m + n - k), jako(i * m * j * n - k), jako(i + m + j + n - k), jako(e + k)], (t) => jako(e + t)),
      omowienie: `Sprowadzamy do podstawy ${b}: ${p(x, m)} = ${p(b, i * m)}, ${p(y, n)} = ${p(b, j * n)}. Przy mnożeniu wykładniki dodajemy${k ? ', przy dzieleniu odejmujemy' : ''}: ${i * m} + ${j * n}${k ? ` − ${k}` : ''} = ${e}. Odpowiedź: ${p(b, e)}.`,
    };
  }
  if (typ === 'wylacz') {
    const k = los.calkowita(6, 8 + 6 * poziom);
    const ile = poziom === 1 ? 2 : 3;
    const nizej = poziom === 3 ? 2 : 1;
    const wykladniki = Array.from({ length: ile }, (_, t) => k + t);
    const czynniki = wykladniki.map((e) => b ** (e - k + nizej));
    const w = czynniki.reduce((s, x) => s + x, 0);
    return {
      klucz: id(b, k, ile, nizej),
      tresc: `Oblicz: (${wykladniki.map((e) => p(b, e)).join(' + ')}) : ${p(b, k - nizej)}.`,
      poprawna: odpQ(calk(w)),
      dystraktory: trzyLiczby(los, calk(w), [ile * k, w - b ** nizej + 1, w / b, w * b].filter(Number.isSafeInteger).map(calk), u(1)),
      omowienie: `Każdy składnik dzielimy przez ${p(b, k - nizej)}, odejmując wykładniki: ${wykladniki.map((e) => p(b, e - k + nizej)).join(' + ')} = ${czynniki.join(' + ')} = ${w}. Odpowiedź: ${w}.`,
    };
  }
  if (typ === 'ile-razy') {
    const [i, j] = los.tasuj([1, 2, 3]).slice(0, 2);
    const n = los.calkowita(3, 4 + poziom * 2);
    const m = los.calkowita(3, 5 + poziom * 3);
    const e = i * m - j * n;
    if (e < 1 || e > 10) return null;
    const [x, y] = [b ** i, b ** j];
    const w = b ** e;
    return {
      klucz: id(x, m, y, n),
      tresc: `Ile razy liczba ${p(x, m)} jest większa od liczby ${p(y, n)}?`,
      poprawna: odpQ(calk(w)),
      dystraktory: trzyLiczby(los, calk(w), [m - n > 0 ? calk(m - n) : null, calk(e), duza(b, e + 1), duza(b, e + 2)], u(1)),
      omowienie: `Zapisujemy obie liczby potęgami liczby ${b}: ${p(x, m)} = ${p(b, i * m)}, ${p(y, n)} = ${p(b, j * n)}. Dzielimy: ${p(b, i * m)} : ${p(b, j * n)} = ${p(b, e)} = ${w}. Odpowiedź: ${lb(w)}.`,
    };
  }
  // Po sprowadzeniu do wspólnego wykładnika k porównujemy podstawy.
  const k = los.calkowita(5, 5 + 5 * poziom);
  const wybrane = los.tasuj([[2, 1], [2, 2], [2, 3], [3, 1], [3, 2], [5, 1], [5, 2], [7, 1], [11, 1], [13, 1]]
    .map(([a, t]) => ({ a, t, v: a ** t }))).slice(0, 4);
  const max = los.liczba() < 0.5;
  const naj = wybrane.reduce((x, y) => ((max ? y.v > x.v : y.v < x.v) ? y : x));
  const zapis = ({ a, t }) => p(a, t * k);
  const o = (x) => odp(zapis(x), duza(x.a, x.t * k));
  return {
    klucz: id(k, max, wybrane.map(zapis).sort()),
    tresc: `Która z liczb: ${wybrane.map(zapis).join('; ')} jest ${max ? 'największa' : 'najmniejsza'}?`,
    poprawna: o(naj),
    dystraktory: wybrane.filter((x) => x !== naj).map(o),
    omowienie: `Sprowadzamy potęgi do wspólnego wykładnika ${k}: ${wybrane.map((x) => `${zapis(x)} = ${p(x.v, k)}`).join(', ')}. Przy równych wykładnikach ${max ? 'większa' : 'mniejsza'} podstawa daje ${max ? 'większą' : 'mniejszą'} liczbę. Odpowiedź: ${zapis(naj)}.`,
  };
});

// --- Notacja wykładnicza ---

const dziesiec = (e) => (e < 0 ? u(1, 10n ** BigInt(-e)) : calk(10n ** BigInt(e)));
// [m, e] → postać z 1 ≤ m < 10.
const normuj = (m, e) => {
  while (m.porownaj(10) >= 0) [m, e] = [m.podziel(10), e + 1];
  while (m.porownaj(1) < 0) [m, e] = [m.pomnoz(10), e - 1];
  return [m, e];
};
const not = (m, e) => `${dz(m)} · 10${wykl(e)}`;
const oNot = (m, e) => odp(not(m, e), m.pomnoz(dziesiec(e)));
const trzyNot = (los, m, e, kandydaci) => trzyRozne(los, oNot(m, e), kandydaci, (i) => oNot(m, e + (i % 2 ? (i + 1) / 2 : -i / 2)));
const MANTYSY = [u(3, 2), u(2), u(5, 2), u(3), u(4), u(5), u(6), u(8)];

const notacja = g('notacja-w-zadaniach', 'kl7.notacja-wykladnicza', [
  ['iloczyn', 'iloraz', 'kontekst'],
  ['iloczyn', 'iloraz', 'kontekst', 'ile-razy'],
  ['iloczyn', 'iloraz', 'kontekst', 'ile-razy', 'suma'],
], (los, poziom, typ, id) => {
  const wykladnik = () => (poziom === 3 && los.liczba() < 0.5 ? -los.calkowita(2, 9) : los.calkowita(3, 3 + 3 * poziom));
  const a = los.wybierz(MANTYSY);
  const b = los.wybierz(MANTYSY);
  const [x, y] = [wykladnik(), wykladnik()];
  if (typ === 'iloczyn' || typ === 'kontekst') {
    const surowe = a.pomnoz(b);
    const k = typ === 'kontekst';
    const [s, t] = k ? [Math.abs(x), Math.abs(y)] : [x, y];
    const [m, e] = normuj(surowe, s + t);
    const [co, czego, ile] = los.wybierz([
      ['Jedna paczka zawiera', 'śrubek. Ile śrubek jest w', 'takich paczkach'],
      ['Jeden plik ma rozmiar', 'bajtów. Ile bajtów zajmuje', 'takich plików'],
      ['Jedna książka ma', 'liter. Ile liter ma łącznie', 'takich książek'],
    ]);
    return {
      klucz: id(...[not(a, s), not(b, t)].sort(), k ? co : ''),
      tresc: k
        ? `${co} ${not(a, s)} ${czego} ${not(b, t)} ${ile}? Wynik podaj w notacji wykładniczej.`
        : `Oblicz (${not(a, s)}) · (${not(b, t)}) i zapisz w notacji wykładniczej.`,
      poprawna: oNot(m, e),
      dystraktory: trzyNot(los, m, e, [oNot(m, s + t), oNot(m, s * t), oNot(...normuj(a.dodaj(b), s + t)), oNot(m, e - 1)]),
      omowienie: `Mnożymy osobno liczby i potęgi dziesięciu: ${dz(a)} · ${dz(b)} = ${dz(surowe)}, a 10${wykl(s)} · 10${wykl(t)} = 10${wykl(s + t)}.${surowe.porownaj(10) >= 0 ? ` Ponieważ ${dz(surowe)} nie jest mniejsze od 10, przenosimy jedną dziesiątkę do potęgi.` : ''} Odpowiedź: ${not(m, e)}.`,
    };
  }
  if (typ === 'iloraz' || typ === 'ile-razy') {
    // Dzielna ma postać [a, s], dzielnik [b, t].
    const t = typ === 'ile-razy' ? Math.abs(y) : y;
    const s = typ === 'ile-razy' ? t + los.calkowita(2, 5) : x;
    // Iloraz mantys musi mieć skończone rozwinięcie dziesiętne.
    const surowe = a.podziel(b);
    let reszta = surowe.mianownik;
    for (const f of [2n, 5n]) while (reszta % f === 0n) reszta /= f;
    if (a.rowny(b) || reszta !== 1n) return null;
    const [m, e] = normuj(surowe, s - t);
    return {
      klucz: id(not(a, s), not(b, t)),
      tresc: typ === 'ile-razy'
        ? `Ile razy liczba ${not(a, s)} jest większa od liczby ${not(b, t)}? Wynik podaj w notacji wykładniczej.`
        : `Oblicz (${not(a, s)}) : (${not(b, t)}) i zapisz w notacji wykładniczej.`,
      poprawna: oNot(m, e),
      dystraktory: trzyNot(los, m, e, [oNot(m, s - t), oNot(m, s + t), oNot(...normuj(a.pomnoz(b), s - t)), oNot(m, t - s)]),
      omowienie: `Dzielimy osobno liczby i potęgi dziesięciu: ${dz(a)} : ${dz(b)} = ${dz(surowe)}, a 10${wykl(s)} : 10${wykl(t)} = 10${wykl(s - t)}.${surowe.porownaj(1) < 0 ? ` Ponieważ ${dz(surowe)} < 1, mnożymy tę liczbę przez 10 i zmniejszamy wykładnik o 1.` : ''} Odpowiedź: ${not(m, e)}.`,
    };
  }
  // Suma o sąsiednich wykładnikach: najpierw wspólna potęga.
  const razem = a.dodaj(b.podziel(10));
  const [m, e] = normuj(razem, x);
  return {
    klucz: id(not(a, x), not(b, x - 1)),
    tresc: `Oblicz ${not(a, x)} + ${not(b, x - 1)} i zapisz w notacji wykładniczej.`,
    poprawna: oNot(m, e),
    dystraktory: trzyNot(los, m, e, [oNot(...normuj(a.dodaj(b), x)), oNot(...normuj(a.dodaj(b), 2 * x - 1)), oNot(...normuj(a.dodaj(b), x - 1))]),
    omowienie: `Sprowadzamy do tej samej potęgi: ${not(b, x - 1)} = ${not(b.podziel(10), x)}. Dodajemy liczby: (${dz(a)} + ${dz(b.podziel(10))}) · 10${wykl(x)} = ${not(razem, x)}. Odpowiedź: ${not(m, e)}.`,
  };
});

// --- Pierwiastki ---

const R = [2, 3, 5, 6, 7];

const pierwiastki = g('zastosowania-pierwiastkow', 'kl7.pierwiastki-dzialania', [
  ['suma', 'kwadrat', 'calkowite'],
  ['suma', 'nawias', 'kwadrat', 'calkowite'],
  ['suma', 'nawias', 'kwadrat', 'calkowite'],
], (los, poziom, typ, id) => {
  const r = los.wybierz(R);
  if (typ === 'suma') {
    const skladniki = los.tasuj([2, 3, 4, 5, 6]).slice(0, poziom === 1 ? 2 : 3)
      .map((k, i) => ({ k, c: poziom === 3 ? los.calkowita(2, 4) : 1, s: i && poziom > 1 && los.liczba() < 0.6 ? -1 : 1 }));
    const wsp = skladniki.reduce((w, { k, c, s }) => w + s * c * k, 0);
    if (wsp < 2) return null;
    const napis = skladniki.map(({ k, c, s }, i) => `${i ? (s < 0 ? ' − ' : ' + ') : ''}${c > 1 ? c : ''}√${k * k * r}`).join('');
    const bezWylaczania = skladniki.reduce((w, { k, s }) => w + s * k * k * r, 0);
    const dobra = pierw(wsp, r);
    return {
      klucz: id(r, ...skladniki.map(({ k, c, s }) => `${s * c}x${k}`).sort()),
      tresc: `Oblicz: ${napis}.`,
      poprawna: dobra,
      dystraktory: trzyRozne(los, dobra, [bezWylaczania > 0 ? pierw(1, bezWylaczania) : null,
        pierw(skladniki.reduce((w, { k }) => w + k, 0), r), pierw(wsp, r * skladniki.length), pierw(wsp + 1, r)], (i) => pierw(wsp + i + 1, r)),
      omowienie: `Wyłączamy czynnik przed pierwiastek: ${skladniki.map(({ k }) => `√${k * k * r} = ${k}√${r}`).join(', ')}. ${skladniki.some(({ s }) => s < 0) ? 'Dodajemy i odejmujemy' : 'Dodajemy'} pierwiastki podobne: ${skladniki.map(({ k, c, s }, i) => `${i ? (s < 0 ? '− ' : '+ ') : ''}${c * k}√${r}`).join(' ')} = ${wsp}√${r}. Odpowiedź: ${wsp}√${r}.`,
    };
  }
  if (typ === 'nawias') {
    const [a, b] = los.tasuj([2, 3, 4, 5, 6]).slice(0, 2).sort((x, y) => y - x);
    const s = poziom === 3 ? -1 : 1;
    const wsp = a + s * b;
    const w = r * wsp;
    return {
      klucz: id(r, a, b, s),
      tresc: `Oblicz: √${r} · (√${a * a * r} ${s < 0 ? '−' : '+'} √${b * b * r}).`,
      poprawna: odpQ(u(w)),
      dystraktory: trzyLiczby(los, u(w), [wsp, r * a + s * b, a + s * b * r, r * r * wsp].map((n) => u(n)), u(1)),
      omowienie: `Mnożymy każdy składnik przez √${r}: √${a * a * r * r} ${s < 0 ? '−' : '+'} √${b * b * r * r} = ${a * r} ${s < 0 ? '−' : '+'} ${b * r} = ${w}. Odpowiedź: ${w}.`,
    };
  }
  if (typ === 'kwadrat') {
    const k = los.calkowita(2, 9);
    const rad = poziom === 1 ? 1 : r;
    const pole = k * k * rad;
    const o = (a, b = rad) => odp(`${pierw(a, b).tekst} cm`, pierw(a, b).wartosc);
    const bok = pierw(k, rad).tekst;
    return {
      klucz: id(pole),
      tresc: `Pole kwadratu jest równe ${pole} cm². Jaki jest obwód tego kwadratu?`,
      poprawna: o(4 * k),
      dystraktory: trzyRozne(los, o(4 * k), [o(k), o(2 * k), poziom === 1 ? o(pole, 1) : o(4 * pole, 1), o(4 * k + 4)], (i) => o(4 * k + i + 4)),
      omowienie: `Bok kwadratu to √${pole} = ${bok} cm. Obwód to cztery boki: 4 · ${bok} = ${pierw(4 * k, rad).tekst} cm. Odpowiedź: ${pierw(4 * k, rad).tekst} cm.`,
    };
  }
  const [a, b] = [los.calkowita(2, 20 * poziom), los.calkowita(26, 60 + 50 * poziom)];
  if (Number.isInteger(Math.sqrt(a)) || Number.isInteger(Math.sqrt(b))) return null;
  const ujemna = poziom > 1;
  if (!ujemna && a >= b) return null;
  const [fa, fb] = [Math.floor(Math.sqrt(a)), Math.floor(Math.sqrt(b))];
  const w = ujemna ? fa + fb + 1 : fb - fa;
  if (w < 1) return null;
  return liczba(los, id(a, b, ujemna),
    `Ile liczb całkowitych jest większych od ${ujemna ? '−' : ''}√${a} i mniejszych od √${b}?`,
    w, '', [ujemna ? fa + fb : w + 1, ujemna ? fa + fb + 2 : w - 1, fb, b - a],
    `${fa} < √${a} < ${fa + 1} oraz ${fb} < √${b} < ${fb + 1}. ${ujemna ? `Pasują liczby od −${fa} do ${fb}, razem ${fa} + ${fb} + 1 (zero) = ${w}.` : `Pasują liczby od ${fa + 1} do ${fb}, razem ${w}.`}`);
});

export default [potegi, notacja, pierwiastki];
