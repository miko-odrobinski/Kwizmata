// Klasa VII – algebra: jednomiany, sumy algebraiczne, wartości wyrażeń,
// rozwiązania zapisane wyrażeniami i mnożenie dwumianów.

import { generator, u, dz, rozne, formy } from './pomoc.js';
import { zTalii } from './talia5.js';
import { zw, naw, podstawa, odpQ, trzyLiczby } from './pomoc7.js';
import { wielomian, plus, minus, razy, razyLiczbe, zapis, nawias, odpW, wartoscDla, trzyWyrazenia } from './wyrazenia7.js';

const g = (nazwa, zagadnienie, typy, zbuduj) => generator(`kl7.algebra.${nazwa}`, 'algebra', zagadnienie, zTalii(typy, zbuduj));

const zeZnakiem = (los, min, max) => los.calkowita(min, max) * (los.liczba() < 0.5 ? -1 : 1);
const W = wielomian;
const wyrazenie = (los, klucz, tresc, w, bledy, omowienie) => ({
  klucz, tresc, poprawna: odpW(w), dystraktory: trzyWyrazenia(los, w, bledy), omowienie: `${omowienie} Odpowiedź: ${zapis(w)}.`,
});
const liczbowe = (los, klucz, tresc, w, bledy, omowienie) => ({
  klucz,
  tresc,
  poprawna: odpQ(u(1).pomnoz(w)),
  dystraktory: trzyLiczby(los, u(1).pomnoz(w), bledy.map((b) => u(1).pomnoz(b))),
  omowienie: `${omowienie} Odpowiedź: ${zw(u(1).pomnoz(w))}.`,
});

// Każda grupa wyrazów podobnych osobno: "3x − 5x = −2x".
const redukcja = (grupy, skladniki) => grupy.map((l) => {
  const t = skladniki.filter(([, litery]) => litery === l);
  return `${zapis(t)} = ${zapis(W(...t))}`;
}).join('; ');
// Redukcja wszystkich wyrazów zapisanych po otwarciu nawiasów.
const poRedukcji = (skladniki) => redukcja([...new Set(skladniki.map(([, l = '']) => l))], skladniki.map(([k, l = '']) => [k, l]));

// --- Jednomiany i redukcja wyrazów podobnych ---

const CZESCI = [['x', 'y', 'a'], ['xx', 'xy', 'ab', 'x'], ['xxy', 'xyy', 'ab', 'aab']];

const jednomiany = g('jednomiany', 'kl6.wyrazenia-algebraiczne', [['wspolczynnik', 'podobny', 'redukcja'], ['uporzadkuj', 'podobny', 'redukcja', 'wspolczynnik'], ['uporzadkuj', 'redukcja', 'suma-wspolczynnikow', 'podobny']], (los, poziom, typ) => {
  const id = (d) => `kl7.jednomiany:${typ}:${d}`;
  const czesc = los.wybierz(CZESCI[poziom - 1]);
  const c = zeZnakiem(los, 2, 12);
  if (typ === 'wspolczynnik') {
    if (poziom === 1) {
      const m = [c, czesc];
      return liczbowe(los, id(zapis([m])), `Jaki jest współczynnik liczbowy jednomianu ${zapis([m])}?`, c, [-c, Math.abs(c) + 1, 1, czesc.length],
        `Współczynnik liczbowy to liczba stojąca przed literami, razem ze znakiem.`);
    }
    const d = zeZnakiem(los, 2, 6);
    const [a, b] = los.tasuj(['x', 'y']);
    const napis = `${zapis([[c, a]])} · ${naw(zapis([[d, a + b]]))}`;
    return liczbowe(los, id(napis), `Jaki jest współczynnik liczbowy jednomianu ${napis} po uporządkowaniu?`, c * d, [c + d, -c * d, c, d],
      `Mnożymy osobno liczby: ${zw(u(c))} · ${naw(zw(u(d)))} = ${zw(u(c * d))}.`);
  }
  if (typ === 'podobny') {
    const d = zeZnakiem(los, 2, 12);
    const wzor = zapis([[c, czesc]]);
    const litery = czesc.includes('a') ? 'a' : 'x';
    const inne = ['x', 'y', 'xx', 'xy', 'xxy', 'xyy', 'a', 'ab', 'aab', 'abb', 'yy']
      .filter((l) => [...l].sort().join('') !== [...czesc].sort().join(''));
    const bliskie = [czesc + litery, czesc.slice(1) || 'z'].filter((l) => inne.includes(l));
    const zle = [...new Set([...bliskie, ...los.tasuj(inne)])].slice(0, 3);
    const dobra = odpW(W([d, czesc]));
    return {
      klucz: id(`${wzor}:${d}:${[...zle].sort()}`),
      tresc: `Który jednomian jest podobny do jednomianu ${wzor}?`,
      poprawna: dobra,
      // Te same liczby, inne litery – liczba nie decyduje o podobieństwie.
      dystraktory: zle.map((l, i) => odpW(W([i ? d : c, l]))),
      omowienie: `Jednomiany podobne mają takie same litery w tych samych potęgach, a mogą różnić się tylko współczynnikiem. Odpowiedź: ${dobra.tekst}.`,
    };
  }
  if (typ === 'uporzadkuj') {
    const d = zeZnakiem(los, 2, 6);
    const e = zeZnakiem(los, 2, 5);
    const [a, b] = los.tasuj(['x', 'y']);
    const czynniki = poziom === 2 ? [[c, a], [d, b], [1, a]] : [[c, a + b], [d, a], [e, b]];
    const napis = czynniki.map((m, i) => (i ? naw(zapis([m])) : zapis([m]))).join(' · ');
    const liczba = czynniki.reduce((s, [k]) => s * k, 1);
    const litery = czynniki.map(([, l]) => l).join('');
    const w = W([liczba, litery]);
    return wyrazenie(los, id(napis), `Uporządkuj jednomian: ${napis}.`, w,
      [W([-liczba, litery]), W([czynniki.reduce((s, [k]) => s + k, 0) || 1, litery]), W([liczba, a + b]), W([liczba, litery + a])],
      `Mnożymy osobno liczby: ${czynniki.map(([k]) => naw(zw(u(k)))).join(' · ')} = ${zw(u(liczba))}, i osobno litery, pamiętając, że ${a} · ${a} = ${a}².`);
  }
  // Redukcja: dwie grupy wyrazów podobnych i (od poziomu 2) wyraz wolny lub trzecia grupa.
  const grupy = poziom === 1 ? [los.wybierz(['x', 'a', 'y']), ''] : poziom === 2 ? ['x', 'y', ''] : ['xx', 'x', 'xy'];
  const skladniki = los.tasuj(grupy.flatMap((l) => [[zeZnakiem(los, 2, 12), l], [zeZnakiem(los, 1, 9), l]]));
  const w = W(...skladniki);
  if (w.length < grupy.length) return null;
  const napis = zapis(skladniki);
  if (typ === 'suma-wspolczynnikow') {
    const s = w.reduce((a, [k]) => a.dodaj(k), u(0));
    return liczbowe(los, id(napis), `Zredukuj wyrazy podobne w sumie ${napis} i podaj sumę współczynników liczbowych otrzymanych wyrazów.`, s,
      [skladniki.reduce((a, [k]) => a + Math.abs(k), 0), -s.licznik, skladniki[0][0], w[0][0]],
      `Redukujemy: ${redukcja(grupy, skladniki)}. Po redukcji otrzymujemy ${zapis(w)}. Dodajemy współczynniki: ${w.map(([k]) => naw(zw(k))).join(' + ')} = ${zw(s)}.`);
  }
  const bezZnakow = W(...skladniki.map(([k, l]) => [Math.abs(k), l]));
  return wyrazenie(los, id(napis), `Zredukuj wyrazy podobne: ${napis}.`, w,
    [bezZnakow, plus(w, W([2 * skladniki[0][0], skladniki[0][1]])), minus(w, W([2 * skladniki[1][0], skladniki[1][1]])), W([w.reduce((a, [k]) => a.dodaj(k), u(0)), grupy[0]])],
    `Dodajemy współczynniki tylko w wyrazach podobnych, pamiętając o znaku przed każdym wyrazem: ${redukcja(grupy, skladniki)}.`);
});

// --- Działania na sumach algebraicznych ---

const sumy = g('sumy-algebraiczne', 'kl6.wyrazenia-algebraiczne', [['dodaj', 'odejmij', 'przez-liczbe'], ['dodaj', 'odejmij', 'przez-jednomian', 'dwa-nawiasy'], ['odejmij', 'przez-jednomian', 'roznica-iloczynow', 'brakujaca']], (los, poziom, typ) => {
  const id = (d) => `kl7.sumy-algebraiczne:${typ}:${d}`;
  const zmienne = poziom === 1 ? ['x', ''] : poziom === 2 ? ['x', 'y'] : los.wybierz([['xx', 'x', ''], ['x', 'y', ''], ['aa', 'ab', 'b']]);
  const suma = () => zmienne.map((l) => [zeZnakiem(los, 2, 9), l]);
  const [A, B] = [suma(), suma()];
  const [a, b] = [W(...A), W(...B)];
  // Błąd: minus przed nawiasem zmienia znak tylko pierwszego wyrazu.
  const tylkoPierwszy = plus(a, W([-B[0][0], B[0][1]], ...B.slice(1)));
  if (typ === 'dodaj' || typ === 'odejmij') {
    const odejm = typ === 'odejmij';
    const w = odejm ? minus(a, b) : plus(a, b);
    if (!w.length) return null;
    const napis = `${nawias(A)} ${odejm ? '−' : '+'} ${nawias(B)}`;
    const otwarte = zapis([...A, ...B.map(([k, l]) => [odejm ? -k : k, l])]);
    return wyrazenie(los, id(napis), `Wykonaj działanie: ${napis}.`, w,
      [odejm ? tylkoPierwszy : minus(a, b), odejm ? plus(a, b) : tylkoPierwszy, razyLiczbe(w, -1), plus(w, W([2 * B.at(-1)[0], B.at(-1)[1]]))],
      `${odejm ? 'Minus przed nawiasem zmienia znak każdego wyrazu w nawiasie' : 'Przed nawiasem stoi plus, więc znaki wyrazów się nie zmieniają'}: ${otwarte}. Potem redukujemy wyrazy podobne: ${poRedukcji([...A, ...B.map(([k, l]) => [odejm ? -k : k, l])])}.`);
  }
  if (typ === 'przez-liczbe' || typ === 'przez-jednomian') {
    const k = zeZnakiem(los, 2, 7);
    const litera = typ === 'przez-liczbe' ? '' : poziom === 2 ? los.wybierz(['x', 'y']) : los.wybierz(['x', 'a', 'xy', 'ab']);
    const m = [k, litera];
    const w = razy(W(m), a);
    const napis = `${zapis([m])} · ${nawias(A)}`;
    return wyrazenie(los, id(napis), `Wykonaj mnożenie: ${napis}.`, w,
      [W([...razy(W(m), W(A[0]))[0]], ...A.slice(1)), razyLiczbe(w, -1), litera ? razyLiczbe(a, k) : plus(a, W([k])), W(...A.map(([c, l]) => [k + c, l + litera]))],
      `Jednomian mnożymy przez każdy wyraz w nawiasie, pamiętając o znakach: ${A.map((skladnik) => `${zapis([m])} · ${naw(zapis([skladnik]))} = ${zapis(razy(W(m), W(skladnik)))}`).join('; ')}.`);
  }
  const [k, n] = [zeZnakiem(los, 2, 6), zeZnakiem(los, 2, 6)];
  if (typ === 'dwa-nawiasy') {
    const w = plus(razyLiczbe(a, k), razyLiczbe(b, n));
    if (!w.length) return null;
    const napis = `${zapis([[k]])} · ${nawias(A)} ${n < 0 ? '−' : '+'} ${Math.abs(n)} · ${nawias(B)}`;
    return wyrazenie(los, id(napis), `Usuń nawiasy i zredukuj wyrazy podobne: ${napis}.`, w,
      [minus(razyLiczbe(a, k), razyLiczbe(b, n)), plus(razyLiczbe(a, k), W([n * B[0][0], B[0][1]], ...B.slice(1))), plus(a, b), plus(razyLiczbe(a, k), b)],
      `Po pomnożeniu otrzymujemy ${zapis(razyLiczbe(a, k))} z pierwszego nawiasu oraz ${zapis(razyLiczbe(b, n))} z drugiego. Redukujemy wyrazy podobne.`);
  }
  if (typ === 'roznica-iloczynow') {
    const [c, d] = [zeZnakiem(los, 2, 6), zeZnakiem(los, 2, 6)];
    const L = [[1, 'x'], [c, '']];
    const P = [[n, 'x'], [d, '']];
    const lewy = razy(W([k, 'x']), W(...L));
    const prawy = razy(W([1, 'x']), W(...P));
    const w = minus(lewy, prawy);
    if (!w.length) return null;
    const napis = `${zapis([[k, 'x']])} · ${nawias(L)} − x · ${nawias(P)}`;
    return wyrazenie(los, id(napis), `Usuń nawiasy i zredukuj wyrazy podobne: ${napis}.`, w,
      [plus(lewy, prawy), minus(lewy, W([n, 'xx'], [-d, 'x'])), minus(W([k, 'xx'], [c, '']), prawy), razyLiczbe(w, -1)],
      `Pierwszy iloczyn to ${zapis(lewy)}, drugi to ${zapis(prawy)}. Odejmując drugi, zmieniamy znaki wszystkich jego wyrazów.`);
  }
  const w = minus(b, a);
  if (!w.length) return null;
  return wyrazenie(los, id(`${zapis(A)}:${zapis(B)}`), `Jaką sumę algebraiczną trzeba dodać do ${nawias(A)}, aby otrzymać ${nawias(B)}?`, w,
    [minus(a, b), plus(a, b), plus(b, W([-A[0][0], A[0][1]], ...A.slice(1))), plus(w, W([2 * A.at(-1)[0], A.at(-1)[1]]))],
    `Szukana suma to różnica: ${nawias(B)} − ${nawias(A)}. Zmieniamy znaki wyrazów odejmowanej sumy: ${zapis([...B, ...A.map(([k, l]) => [-k, l])])}, i redukujemy: ${poRedukcji([...B, ...A.map(([k, l]) => [-k, l])])}.`);
});

// --- Wartości wyrażeń z liczbami ujemnymi i ułamkami ---

const wartosciWyrazen = g('wartosci-wyrazen', 'kl6.wzory', [['liniowe', 'kwadrat', 'dwie'], ['liniowe', 'kwadrat', 'dwie', 'nawias'], ['kwadrat', 'nawias', 'uprosc', 'kreska']], (los, poziom, typ) => {
  const liczba = () => {
    if (poziom === 1) return u(-los.calkowita(2, 9));
    const m = los.calkowita(2, poziom === 2 ? 4 : 6);
    return u(zeZnakiem(los, 1, 3 * m), m);
  };
  const [x, y] = [liczba(), poziom === 3 ? u(zeZnakiem(los, 2, 9)) : liczba()];
  const [a, b] = [zeZnakiem(los, 2, 9), zeZnakiem(los, 2, 9)];
  const id = (d) => `kl7.wartosci-wyrazen:${typ}:${d}`;
  const wynik = (napis, dla, w, bledy, rachunek) => liczbowe(los, id(`${napis}:${dla}`), `Oblicz wartość wyrażenia ${napis} dla ${dla}.`, w,
    [...bledy, w.przeciwny()], `Wstawiamy liczby (ujemne w nawiasach): ${rachunek} = ${zw(w)}.`);
  const X = naw(zw(x));
  const Y = naw(zw(y));
  const [A, B] = [naw(zw(u(a))), `${b < 0 ? '−' : '+'} ${Math.abs(b)}`];
  if (typ === 'liniowe') {
    const w = x.pomnoz(a).dodaj(b);
    return wynik(zapis([[a, 'x'], [b]]), `x = ${zw(x)}`, w, [x.przeciwny().pomnoz(a).dodaj(b), x.dodaj(a).dodaj(b), x.pomnoz(a).odejmij(b)], `${A} · ${X} ${B}`);
  }
  if (typ === 'kwadrat') {
    const k = x.pomnoz(x);
    const w = k.pomnoz(a).dodaj(b);
    return wynik(zapis([[a, 'xx'], [b]]), `x = ${zw(x)}`, w, [k.przeciwny().pomnoz(a).dodaj(b), x.pomnoz(2 * a).dodaj(b), x.pomnoz(a).dodaj(b), x.pomnoz(a).pomnoz(x.pomnoz(a)).dodaj(b)], `${A} · ${podstawa(zw(x))}² ${B}`);
  }
  if (typ === 'dwie') {
    const w = x.pomnoz(a).dodaj(y.pomnoz(b));
    return wynik(zapis([[a, 'x'], [b, 'y']]), `x = ${zw(x)} i y = ${zw(y)}`, w, [x.pomnoz(a).odejmij(y.pomnoz(b)), x.pomnoz(b).dodaj(y.pomnoz(a)), x.dodaj(y).pomnoz(a + b)], `${A} · ${X} ${b < 0 ? '−' : '+'} ${Math.abs(b)} · ${Y}`);
  }
  if (typ === 'nawias') {
    const w = x.odejmij(y).pomnoz(a);
    return wynik(`${zapis([[a]])}(x − y)`, `x = ${zw(x)} i y = ${zw(y)}`, w, [x.pomnoz(a).odejmij(y), x.dodaj(y).pomnoz(a), y.odejmij(x).pomnoz(a)], `${A} · (${zw(x)} − ${Y})`);
  }
  if (typ === 'uprosc') {
    const [c, d] = [zeZnakiem(los, 2, 9), zeZnakiem(los, 2, 9)];
    if (a + c === 0) return null;
    const skladniki = [[a, 'x'], [b], [c, 'x'], [d]];
    const prosty = W(...skladniki);
    const w = wartoscDla(prosty, { x });
    return liczbowe(los, id(`${zapis(skladniki)}:${x}`), `Uprość wyrażenie ${zapis(skladniki)}, a potem oblicz jego wartość dla x = ${zw(x)}.`, w,
      [wartoscDla(W([a - c, 'x'], [b + d]), { x }), wartoscDla(W([a + c, 'x'], [b - d]), { x }), wartoscDla(prosty, { x: x.przeciwny() }), w.przeciwny()],
      `Po redukcji: ${zapis(prosty)}. Dla x = ${zw(x)} otrzymujemy ${prosty.map(([k, l]) => (l ? `${naw(zw(k))} · ${naw(zw(x))}` : naw(zw(k)))).join(' + ') || '0'} = ${zw(w)}.`);
  }
  const m = u(zeZnakiem(los, 2, 6));
  const w = x.odejmij(y).podziel(m);
  return wynik('(x − y)/z', `x = ${zw(x)}, y = ${zw(y)} i z = ${zw(m)}`, w, [x.dodaj(y).podziel(m), x.odejmij(y.podziel(m)), x.odejmij(y).pomnoz(m)], `(${zw(x)} − ${Y}) : ${naw(zw(m))}`);
});

// --- Rozwiązania zadań zapisane wyrażeniami ---

const IMIONA = [['Ola', 'Bartek'], ['Zosia', 'Kuba'], ['Hania', 'Franek'], ['Maja', 'Antek']];
const lata = (n) => `${n} ${formy(n, 'rok', 'lata', 'lat')}`;

const rozwiazanie = g('rozwiazanie-wyrazeniami', 'kl7.rozwiazanie-wyrazeniami', [['obwod', 'wiek', 'skladka'], ['obwod', 'wiek', 'obnizka', 'droga'], ['ramka', 'kolejne', 'cyfry', 'obnizka']], (los, poziom, typ) => {
  const id = (...d) => `kl7.rozwiazanie-wyrazeniami:${typ}:${d.join(':')}`;
  const [k, m] = rozne(2, () => los.calkowita(2, 12));
  const x = 'x';
  if (typ === 'obwod') {
    const krotnosc = poziom === 1 ? 1 : los.calkowita(2, 4);
    const bok = W([krotnosc, x], [k]);
    const w = razyLiczbe(plus(W([1, x]), bok), 2);
    return wyrazenie(los, id(krotnosc, k), `Krótszy bok prostokąta ma x cm, a dłuższy ${zapis(bok)} cm. Które wyrażenie opisuje obwód prostokąta w centymetrach?`, w,
      [plus(W([1, x]), bok), razy(W([1, x]), bok), plus(W([2, x]), bok), W([2 * (krotnosc + 1), x], [k])],
      `Obwód to dwa razy suma boków: 2 · (x + ${zapis(bok)}) = ${zapis(w)}.`);
  }
  if (typ === 'wiek') {
    const [a, b] = los.wybierz(IMIONA);
    const imiona = `${a} ma teraz x lat, a ${b} jest o ${lata(k)} starszy.`;
    // Poziom 1: suma lat teraz; od poziomu 2 także upływ czasu.
    if (poziom === 1) {
      const teraz = W([2, x], [k]);
      return wyrazenie(los, id(a, k), `${imiona} Które wyrażenie opisuje sumę ich lat teraz?`, teraz,
        [W([1, x], [k]), W([2, x], [2 * k]), W([2, x], [-k]), W([2, x])],
        `Wiek obu osób to x oraz x + ${k}, więc suma to x + (x + ${k}) = ${zapis(teraz)}.`);
    }
    const w = W([2, x], [k + 2 * m]);
    return wyrazenie(los, id(a, k, m), `${imiona} Które wyrażenie opisuje sumę ich lat za ${lata(m)}?`, w,
      [W([2, x], [k + m]), W([2, x], [k]), W([1, x], [k + m]), W([2, x], [2 * k + m])],
      `Wiek obu osób teraz to x oraz x + ${k}. Za ${lata(m)} każde z nich będzie starsze o ${m}, więc sumujemy: (x + ${m}) + (x + ${k} + ${m}) = ${zapis(w)}.`);
  }
  if (typ === 'skladka') {
    const osoby = los.calkowita(3, 9);
    const w = W([u(1, 1), x], [-osoby * k]);
    return wyrazenie(los, id(osoby, k), `Klasa uzbierała x zł. Kupiono ${osoby} ${formy(osoby, 'jednakową grę', 'jednakowe gry', 'jednakowych gier')} po ${k} zł. Które wyrażenie opisuje, ile złotych zostało?`, w,
      [W([1, x], [osoby * k]), W([1, x], [-(osoby + k)]), W([osoby, x], [-k]), W([-1, x], [osoby * k])],
      `Koszt gier to ${osoby} · ${k} = ${osoby * k} zł. Odejmujemy go od zebranej kwoty: x − ${osoby * k} zł.`);
  }
  if (typ === 'obnizka') {
    const p = los.wybierz([5, 10, 15, 20, 25, 30, 40]);
    const wzrost = los.liczba() < 0.5;
    const szt = los.calkowita(2, 6);
    const bilety = W([u(100 + (wzrost ? p : -p), 100).pomnoz(szt), x]);
    // Na poziomie 3 dochodzi stały zakup, którego zmiana ceny nie dotyczy.
    const program = poziom === 3 ? los.calkowita(3, 9) : 0;
    const zProgramem = (skladniki) => plus(skladniki, W([program]));
    const w = zProgramem(bilety);
    const zakup = `${szt} ${formy(szt, 'taki bilet', 'takie bilety', 'takich biletów')}${program ? ` i jeden program za ${program} zł` : ''}`;
    return wyrazenie(los, id(p, wzrost, szt, program), `Jeden bilet kosztował x zł. Jego cenę ${wzrost ? 'podniesiono' : 'obniżono'} o ${p}%. Po zmianie ceny kupiono ${zakup}. Które wyrażenie opisuje łączny koszt w złotych?`, w,
      [W([u(100 + (wzrost ? -p : p), 100).pomnoz(szt), x], [program]), W([szt, x], [(wzrost ? 1 : -1) * p * szt + program]), W([u(p, 100).pomnoz(szt), x], [program]), W([u(100 + (wzrost ? p : -p), 100), x], [program])],
      `Po zmianie bilet kosztuje ${100 + (wzrost ? p : -p)}% dawnej ceny, czyli ${dz(u(100 + (wzrost ? p : -p), 100))}x zł. Mnożymy to przez ${szt}: ${zapis(bilety)}${program ? `, a potem dodajemy ${program} zł za program` : ''}.`);
  }
  if (typ === 'droga') {
    const [t1, t2] = [los.calkowita(2, 5), los.calkowita(2, 5)];
    const w = W([t1 + t2, 'v'], [t2 * k]);
    return wyrazenie(los, id(t1, t2, k), `Rowerzysta jechał ${t1} h z prędkością v km/h, a potem jeszcze ${t2} h z prędkością o ${k} km/h większą. Które wyrażenie opisuje całą drogę w kilometrach?`, w,
      [W([t1 + t2, 'v'], [k]), W([t1 + t2, 'v']), W([2, 'v'], [k]), W([t1 + t2, 'v'], [(t1 + t2) * k])],
      `Pierwszy odcinek to ${t1}v km, drugi to ${t2} · (v + ${k}) km. Dodajemy oba odcinki: ${t1}v + ${t2} · (v + ${k}) = ${zapis(w)}.`);
  }
  if (typ === 'ramka') {
    const bok = k + m;
    const w = W([bok * bok], [-1, 'xx']);
    return wyrazenie(los, id(bok), `Z kwadratowej kartki o boku ${bok} cm wycięto kwadrat o boku x cm. Które wyrażenie opisuje pole pozostałej części w centymetrach kwadratowych?`, w,
      [W([1, 'xx'], [-bok * bok]), W([bok * bok], [-4, x]), W([4 * bok], [-4, x]), W([bok * bok], [-2, x])],
      `Od pola kartki ${bok} · ${bok} = ${bok * bok} odejmujemy pole wyciętego kwadratu x · x = x²: ${zapis(w)}.`);
  }
  if (typ === 'kolejne') {
    const ile = los.calkowita(3, 5);
    const parzyste = los.liczba() < 0.5;
    const krok = parzyste ? 2 : 1;
    const w = W([ile, 'n'], [(krok * ile * (ile - 1)) / 2]);
    return wyrazenie(los, id(ile, krok), `Liczba n jest najmniejszą z ${ile} kolejnych liczb ${parzyste ? 'parzystych' : 'całkowitych'}. Które wyrażenie opisuje sumę tych ${ile} liczb?`, w,
      [W([ile, 'n'], [ile]), W([ile, 'n'], [krok * (ile - 1)]), W([1, 'n'], [(krok * ile * (ile - 1)) / 2]), W([ile, 'n'], [(krok * ile * (ile + 1)) / 2])],
      `Kolejne liczby to ${Array.from({ length: ile }, (_, i) => (i ? `n + ${i * krok}` : 'n')).join(', ')}. Dodajemy je i redukujemy: ${ile} razy n oraz ${Array.from({ length: ile - 1 }, (_, i) => (i + 1) * krok).join(' + ')} = ${(krok * ile * (ile - 1)) / 2}.`);
  }
  const [cd, cj] = los.tasuj(['a', 'b']);
  const w = W([11, cd], [11, cj]);
  const r = W([9, cd], [-9, cj]);
  const suma = los.liczba() < 0.5;
  return wyrazenie(los, id(cd, suma), `Liczba dwucyfrowa ma cyfrę dziesiątek ${cd} i cyfrę jedności ${cj}. Które wyrażenie opisuje ${suma ? 'sumę' : 'różnicę'} tej liczby i liczby zapisanej tymi cyframi w odwrotnej kolejności?`, suma ? w : r,
    [suma ? W([2, cd], [2, cj]) : W([0, cd]), suma ? r : w, W([10, cd], [suma ? 10 : -10, cj]), suma ? W([11, cd], [2, cj]) : W([9, cj], [-9, cd])],
    `Liczba ma wartość 10${cd} + ${cj}, a po przestawieniu cyfr 10${cj} + ${cd}. ${suma ? 'Dodajemy' : 'Odejmujemy'} te dwie sumy: (10${cd} + ${cj}) ${suma ? '+' : '−'} (10${cj} + ${cd}) = ${zapis(suma ? w : r)}.`);
});

// --- Mnożenie dwumianów ---

const dwumiany = g('mnozenie-dwumianow', 'kl7.mnozenie-dwumianow', [['iloczyn', 'wspolczynnik', 'wolny'], ['iloczyn', 'wspolczynnik', 'brakujaca'], ['iloczyn', 'pole', 'odejmij', 'brakujaca']], (los, poziom, typ) => {
  const id = (d) => `kl7.mnozenie-dwumianow:${typ}:${d}`;
  const liczba = () => (poziom === 1 ? los.calkowita(1, 9) : zeZnakiem(los, 1, 9));
  const [a, b] = [liczba(), liczba()];
  const p = poziom === 1 ? 1 : los.calkowita(1, 4);
  const r = poziom === 3 ? los.calkowita(1, 3) : 1;
  const y = poziom === 3 && typ === 'iloczyn' ? 'y' : '';
  const L = [[p, 'x'], [a, y]];
  const P = [[r, 'x'], [b, y]];
  const w = razy(W(...L), W(...P));
  const napis = `${nawias(L)} · ${nawias(P)}`;
  const rozpisane = zapis([[p * r, 'xx'], [p * b, y + 'x'], [a * r, y + 'x'], [a * b, y + y]]);
  const jak = `Każdy wyraz pierwszego nawiasu mnożymy przez każdy wyraz drugiego: ${rozpisane}. Po redukcji: ${zapis(w)}.`;
  if (typ === 'iloczyn') {
    return wyrazenie(los, id(napis), `Wykonaj mnożenie: ${napis}.`, w,
      // Błędy: pominięte iloczyny mieszane albo dodane liczby zamiast pomnożonych.
      [W([p * r, 'xx'], [a * b, y + y]), W([p * r, 'xx'], [p * b + a * r, 'x' + y], [a + b, y + y]), W([p * r, 'xx'], [a + b, 'x' + y], [a * b, y + y]), W([p * r, 'xx'], [-(p * b + a * r), 'x' + y], [a * b, y + y])],
      jak);
  }
  if (typ === 'wspolczynnik' || typ === 'wolny') {
    const c = p * b + a * r;
    const wolny = typ === 'wolny';
    return liczbowe(los, id(napis), `Po wymnożeniu ${napis} i redukcji otrzymujemy sumę. ${wolny ? 'Jaki jest jej wyraz wolny' : 'Jaki jest w niej współczynnik przy x'}?`, wolny ? a * b : c,
      wolny ? [a + b, -a * b, c, p * r] : [a + b, a * b, p * b - a * r, -c], jak);
  }
  if (typ === 'brakujaca') {
    const lewy = [[1, 'x'], [a]];
    const wynik = razy(W(...lewy), W([r, 'x'], [b]));
    return liczbowe(los, id(`${a}:${b}:${r}`), `Jaką liczbę należy wpisać w miejsce k, aby równość ${nawias(lewy)} · (${zapis([[r, 'x']])} + k) = ${zapis(wynik)} była prawdziwa dla każdego x?`, b,
      [-b, a * b, a * r + b, a + b],
      `Wyraz wolny iloczynu to ${zw(u(a))} · k, więc ${zw(u(a))} · k = ${zw(u(a * b))} i k = ${zw(u(b))}.`);
  }
  if (typ === 'pole') {
    const [m, n] = [los.calkowita(1, 9), los.calkowita(1, 9)];
    const k = los.calkowita(1, 4);
    const boki = [[[k, 'x'], [m]], [[1, 'x'], [n]]];
    const pole = razy(W(...boki[0]), W(...boki[1]));
    return wyrazenie(los, id(`${k}:${m}:${n}`), `Boki prostokąta mają długości ${zapis(boki[0])} oraz ${zapis(boki[1])} (w cm). Które wyrażenie opisuje jego pole w centymetrach kwadratowych?`, pole,
      [W([k, 'xx'], [m * n]), razyLiczbe(plus(W(...boki[0]), W(...boki[1])), 2), W([k, 'xx'], [m + n, 'x'], [m * n]), W([k + 1, 'x'], [m + n])],
      `Pole to iloczyn boków. Mnożymy każdy wyraz przez każdy: ${zapis([[k, 'xx'], [k * n, 'x'], [m, 'x'], [m * n]])} = ${zapis(pole)}.`);
  }
  const c = zeZnakiem(los, 2, 9);
  const reszta = minus(w, W([p * r, 'xx'], [c, 'x']));
  if (!reszta.length) return null;
  const odjete = zapis([[p * r, 'xx'], [c, 'x']]);
  return wyrazenie(los, id(`${napis}:${c}`), `Uprość wyrażenie: ${napis} − (${odjete}).`, reszta,
    [minus(w, W([p * r, 'xx'], [-c, 'x'])), plus(w, W([p * r, 'xx'], [c, 'x'])), minus(W([p * r, 'xx'], [a * b]), W([p * r, 'xx'], [c, 'x'])), razyLiczbe(reszta, -1)],
    `Najpierw mnożenie: ${zapis(w)}. Potem odejmujemy sumę w nawiasie, zmieniając znaki jej wyrazów.`);
});

export default [jednomiany, sumy, wartosciWyrazen, rozwiazanie, dwumiany];
