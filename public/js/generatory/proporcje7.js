// Klasa VII – wielkości wprost proporcjonalne: rozpoznawanie, tabele,
// brakujące wartości i wieloetapowy podział proporcjonalny.

import { generator, u, dz, rozne, formy, trzyZPuli } from './pomoc.js';
import { zTalii } from './talia5.js';
import { nwd } from './ulamki.js';
import { odpQ, trzyRozne, kwota as kw } from './pomoc7.js';

const g = (nazwa, zagadnienie, typy, zbuduj) => generator(`kl7.proporcje.${nazwa}`, 'proporcje', zagadnienie, zTalii(typy, zbuduj));

function liczbowe(los, klucz, tresc, w, jednostka, bledy, omowienie) {
  const format = (q) => (jednostka ? `${jednostka === 'zł' ? kw(q) : dz(q)} ${jednostka}` : dz(q));
  const x = u(1).pomnoz(w);
  const krok = x.podziel(10);
  return {
    klucz,
    tresc,
    poprawna: odpQ(x, format),
    dystraktory: trzyRozne(los, odpQ(x, format),
      bledy.map((b) => u(1).pomnoz(b)).filter((b) => b.porownaj(0) > 0 && skonczony(b)).map((b) => odpQ(b, format)),
      (i) => odpQ(x.dodaj(krok.pomnoz(i)), format)),
    omowienie: `${omowienie} Odpowiedź: ${format(x)}.`,
  };
}
const skonczony = (q) => {
  let m = q.mianownik;
  for (const d of [2n, 5n]) while (m % d === 0n) m /= d;
  return m === 1n;
};

// --- Rozpoznawanie proporcjonalności prostej ---

const PROPORCJONALNE = [
  'obwód kwadratu i długość jego boku',
  'koszt jabłek i ich masa przy stałej cenie za kilogram',
  'droga i czas przy stałej prędkości',
  'obwód trójkąta równobocznego i długość jego boku',
  'masa gwoździ i ich liczba, gdy wszystkie są jednakowe',
  'pole prostokąta o szerokości 5 cm i jego długość',
  'liczba stron wydruku i czas pracy drukarki o stałej szybkości',
  'koszt paliwa i liczba litrów przy stałej cenie litra',
  'wysokość stosu jednakowych książek i ich liczba',
  'wpływ ze sprzedaży biletów po jednej cenie i liczba biletów',
];
const NIEPROPORCJONALNE = [
  'pole kwadratu i długość jego boku',
  'wzrost człowieka i jego wiek',
  'czas przejazdu stałej trasy i prędkość',
  'liczba malarzy i czas pomalowania tego samego płotu',
  'koszt taksówki z opłatą początkową i długość trasy',
  'długość boku prostokąta i długość drugiego boku przy stałym polu',
  'objętość sześcianu i długość jego krawędzi',
  'temperatura powietrza i godzina w ciągu dnia',
  'masa pudełka z cukierkami (razem z pudełkiem) i liczba cukierków',
  'liczba dni do wakacji i liczba dni, które już minęły',
];

// Cztery pary (x; y); w tabelach nieproporcjonalnych iloraz y : x nie jest stały.
const pary = (xs, f) => xs.map((x) => `(${x}; ${dz(u(1).pomnoz(f(x)))})`).join(', ');

const wielkosci = g('wielkosci-proporcjonalne', 'kl7.wielkosci-proporcjonalne', [['przyklad', 'tabela', 'wspolczynnik'], ['przyklad', 'tabela', 'wzor', 'brakujaca'], ['tabela', 'wzor', 'brakujaca', 'wspolczynnik', 'nie']], (los, poziom, typ) => {
  const id = (...d) => `kl7.wielkosci-proporcjonalne:${typ}:${d.join(':')}`;
  const a = poziom === 1 ? u(los.calkowita(2, 9)) : poziom === 2 ? u(los.calkowita(2, 15)) : u(los.calkowita(3, 25), 2);
  const b = los.calkowita(1, 9);
  const xs = [...rozne(3, () => los.calkowita(1, poziom === 1 ? 6 : 12))].sort((p, q) => p - q).map((x) => (poziom === 3 ? 2 * x : x));
  const prop = (x) => a.pomnoz(x);
  if (typ === 'przyklad' || typ === 'nie') {
    const odwrotnie = typ === 'nie';
    const dobra = los.wybierz(odwrotnie ? NIEPROPORCJONALNE : PROPORCJONALNE);
    const zle = los.tasuj(odwrotnie ? PROPORCJONALNE : NIEPROPORCJONALNE).slice(0, 3);
    return {
      klucz: id(dobra, ...[...zle].sort()),
      tresc: `W której parze wielkości ${odwrotnie ? 'NIE są' : 'są'} wprost proporcjonalne?`,
      poprawna: dobra,
      dystraktory: zle,
      omowienie: `Wielkości są wprost proporcjonalne, gdy po podwojeniu (potrojeniu) jednej druga też się podwaja (potraja), czyli ich iloraz jest stały. ${odwrotnie ? 'Tego warunku nie spełnia para' : 'Ten warunek spełnia tylko para'}: ${dobra}.`,
    };
  }
  if (typ === 'tabela') {
    const dobra = pary(xs, prop);
    // Tabela odwrotnie proporcjonalna z liczbami całkowitymi.
    const wspolny = xs.reduce((m, x) => (m * x) / nwd(m, x), 1);
    return {
      klucz: id(a, ...xs),
      tresc: 'Która tabela (pary liczb x; y) przedstawia wielkości wprost proporcjonalne?',
      poprawna: dobra,
      dystraktory: [pary(xs, (x) => prop(x).dodaj(b)), pary(xs, (x) => u(x * x + b)), pary(xs, (x) => u(wspolny, x))],
      omowienie: `W wielkościach wprost proporcjonalnych iloraz y : x jest taki sam w każdej parze. Tylko w tabeli ${dobra} wynosi on zawsze ${dz(a)}.`,
    };
  }
  if (typ === 'wspolczynnik') {
    return liczbowe(los, id(a, ...xs), `Wielkości x i y są wprost proporcjonalne: ${pary(xs, prop)}. Ile wynosi iloraz y : x?`, a, '',
      [u(1).podziel(a), prop(xs[0]).odejmij(xs[0]), a.dodaj(1), prop(xs[1]).odejmij(prop(xs[0]))],
      `Dzielimy y przez x w dowolnej parze: ${dz(prop(xs[0]))} : ${xs[0]} = ${dz(a)}.`);
  }
  if (typ === 'wzor') {
    const A = dz(a);
    const dobra = `y = ${A}x`;
    const [p, q] = [xs[0], xs[1]];
    return {
      klucz: id(a, p, q),
      tresc: `Wielkości x i y są wprost proporcjonalne. Dla x = ${p} jest y = ${dz(prop(p))}, a dla x = ${q} jest y = ${dz(prop(q))}. Który wzór opisuje tę zależność?`,
      poprawna: dobra,
      dystraktory: trzyZPuli(los, dobra, [`y = x + ${dz(prop(p).odejmij(p))}`, `y = ${A}/x`, `y = x/${A}`, `y = ${A}x + ${b}`, `y = ${dz(a.dodaj(1))}x`]),
      omowienie: `Stały iloraz to ${dz(prop(p))} : ${p} = ${A}, więc y = ${A}x.`,
    };
  }
  const n = xs[2] + los.calkowita(1, 9);
  return liczbowe(los, id(a, xs[0], n), `Wielkości x i y są wprost proporcjonalne. Dla x = ${xs[0]} mamy y = ${dz(prop(xs[0]))}. Ile wynosi y dla x = ${n}?`, prop(n), '',
    [prop(xs[0]).dodaj(n - xs[0]), prop(xs[0]).pomnoz(n), a.dodaj(n), prop(n).dodaj(a)],
    `Iloraz y : x wynosi ${dz(prop(xs[0]))} : ${xs[0]} = ${dz(a)}. Dla x = ${n} mamy ${n} · ${dz(a)} = ${dz(prop(n))}.`);
});

// --- Brakujące wielkości i podział proporcjonalny ---

// Realistyczne ilorazy na jednostkę (spalanie na 100 km); "polowki" dopuszcza
// wartości z połówką, ale nie tam, gdzie wynik musi być liczbą sztuk.
const ZALEZNOSCI = [
  { od: 5, do: 8, polowki: true, tresc: (x, y, n) => [`Samochód zużywa ${y} l paliwa na ${100 * x} km przy stałym spalaniu. Ile litrów zużyje na ${100 * n} km?`, 'l'] },
  { od: 4, do: 15, polowki: true, tresc: (x, y, n) => [`Z kranu w ciągu ${x} minut wypływa ${y} l wody. Ile litrów wypłynie w ciągu ${n} minut przy tym samym strumieniu?`, 'l'] },
  { od: 2, do: 12, polowki: true, tresc: (x, y, n) => [`Drut o długości ${x} m waży ${y} dag. Ile dekagramów waży ${n} m takiego drutu?`, 'dag'] },
  { od: 12, do: 60, polowki: false, tresc: (x, y, n) => [`Maszyna w ciągu ${x} godzin wytwarza ${y} części. Ile części wytworzy w ciągu ${n} godzin przy stałym tempie?`, ''] },
  { od: 2, do: 8, polowki: true, tresc: (x, y, n) => [`Sprężyna pod ciężarem ${x} kg wydłuża się o ${y} mm, a wydłużenie jest wprost proporcjonalne do ciężaru. O ile milimetrów wydłuży się pod ciężarem ${n} kg?`, 'mm'] },
];
const OSOBY = [['Ala', 'Bartek', 'Celina'], ['Darek', 'Ewa', 'Filip'], ['Gosia', 'Hubert', 'Iga']];

function udzialy(los, max, ile) {
  for (;;) {
    const t = rozne(ile, () => los.calkowita(1, max));
    if (t.reduce(nwd) === 1) return t;
  }
}

const podzial = g('zaleznosci-i-podzial', 'kl6.proporcjonalnosc', [['zaleznosc', 'szukana', 'dwie-czesci'], ['zaleznosc', 'szukana', 'zarobek', 'mieszanka'], ['zarobek', 'mieszanka', 'po-wydatku', 'lancuch', 'porownanie']], (los, poziom, typ) => {
  const id = (...d) => `kl7.zaleznosci-i-podzial:${typ}:${d.join(':')}`;
  const k = los.calkowita(2, [9, 15, 40][poziom - 1]);
  if (typ === 'zaleznosc' || typ === 'szukana') {
    const i = los.calkowita(0, ZALEZNOSCI.length - 1);
    const [x, n] = rozne(2, () => los.calkowita(2, poziom === 1 ? 12 : 30));
    const { od, do: doo, polowki, tresc: opisz } = ZALEZNOSCI[i];
    const iloraz = poziom > 1 && polowki ? u(2 * los.calkowita(od, doo - 1) + 1, 2) : u(los.calkowita(od, doo));
    const y = iloraz.pomnoz(x);
    const w = iloraz.pomnoz(n);
    const [tresc, jedn] = opisz(x, dz(y), n);
    const rachunek = i === 0
      ? `Na 100 km przypada ${dz(y)} : ${x} = ${dz(iloraz)} l, a ${100 * n} km to ${n} razy po 100 km: ${n} · ${dz(iloraz)} = ${dz(w)}.`
      : `Na jedną jednostkę przypada ${dz(y)} : ${x} = ${dz(iloraz)}. Dla wartości ${n}: ${n} · ${dz(iloraz)} = ${dz(w)}.`;
    if (typ === 'zaleznosc') {
      return liczbowe(los, id(i, x, y, n), tresc, w, jedn,
        [y.dodaj(n - x), y.pomnoz(n), y.pomnoz(x).podziel(n), w.dodaj(iloraz)],
        rachunek);
    }
    // Droga w drugą stronę (nadal proporcjonalność prosta): ile jednostek pierwszej wielkości odpowiada wartości w.
    return liczbowe(los, id(i, x, y, w), `Wielkości x i y są wprost proporcjonalne. Dla x = ${x} jest y = ${dz(y)}. Dla jakiego x jest y = ${dz(w)}?`, n, '',
      [u(x).dodaj(w).odejmij(y), w.pomnoz(y).podziel(x), w.odejmij(y), n + 2],
      `Iloraz y : x jest stały: ${dz(y)} : ${x} = ${dz(iloraz)}. Szukamy x, więc dzielimy y przez iloraz: x = ${dz(w)} : ${dz(iloraz)} = ${n}.`);
  }
  if (typ === 'dwie-czesci') {
    const [a, b] = udzialy(los, 9, 2);
    const suma = (a + b) * k;
    const [co, jedn] = los.wybierz([['Sznurek o długości', 'cm'], ['Nagrodę w wysokości', 'zł'], ['Porcję mąki o masie', 'dag']]);
    const ktora = a > b ? 'większa' : 'mniejsza';
    return liczbowe(los, id(co, suma, a, b), `${co} ${suma} ${jedn} podzielono na dwie części proporcjonalnie do liczb ${a} i ${b}. Ile wynosi ${ktora} część?`, a * k, jedn,
      [b * k, u(suma, 2), u(suma, a), a * (a + b)],
      `Udziałów jest ${a} + ${b} = ${a + b}, więc jeden to ${suma} : ${a + b} = ${k} ${jedn}. ${ktora === 'większa' ? 'Większa' : 'Mniejsza'} część: ${a} · ${k} = ${a * k} ${jedn}.`);
  }
  const osoby = los.wybierz(OSOBY);
  const t = udzialy(los, 9, 3);
  const S = t[0] + t[1] + t[2];
  const kwota = S * k * 10;
  const czesc = (i) => t[i] * k * 10;
  if (typ === 'zarobek') {
    const i = los.calkowita(0, 2);
    return liczbowe(los, id(osoby[i], ...t, kwota), `Trzy osoby zarobiły razem ${kwota} zł. Czas ich pracy w godzinach: ${osoby[0]} – ${t[0]}, ${osoby[1]} – ${t[1]}, ${osoby[2]} – ${t[2]}. Podzielili pieniądze proporcjonalnie do czasu pracy. Ile złotych otrzyma ${osoby[i]}?`, czesc(i), 'zł',
      [u(kwota, 3), czesc((i + 1) % 3), czesc((i + 2) % 3), u(kwota, t[i])],
      `Razem przepracowano ${t.join(' + ')} = ${S} ${formy(S, 'godzinę', 'godziny', 'godzin')}, więc za godzinę przypada ${kwota} : ${S} = ${10 * k} zł. ${osoby[i]}: ${t[i]} · ${10 * k} = ${czesc(i)} zł.`);
  }
  if (typ === 'mieszanka') {
    const [a, b] = udzialy(los, 9, 2);
    const [co, pierwszy, drugi] = los.wybierz([['Stop', 'miedzi', 'cyny'], ['Mieszanka', 'orzechów', 'rodzynek'], ['Karma', 'płatków', 'ziaren'], ['Zaprawa', 'cementu', 'piasku']]);
    const ile = a * k;
    return liczbowe(los, id(co, a, b, ile), `${co} powstaje z ${pierwszy} i ${drugi} w stosunku ${a} : ${b}. Użyto ${ile} kg ${pierwszy}. Ile kilogramów będzie ważyć całość?`, (a + b) * k, 'kg',
      [b * k, ile + b, ile + (b - a), ile * (a + b)],
      `Jeden udział to ${ile} : ${a} = ${k} kg. Razem udziałów: ${a} + ${b} = ${a + b}, więc całość waży ${a + b} · ${k} = ${(a + b) * k} kg.`);
  }
  if (typ === 'po-wydatku') {
    const i = los.calkowita(0, 2);
    const p = los.wybierz([10, 20, 30, 40, 50, 60]);
    const zostalo = u(czesc(i) * (100 - p), 100);
    return liczbowe(los, id(osoby[i], ...t, kwota, p), `Kwotę ${kwota} zł podzielono między osoby: ${osoby.join(', ')} w stosunku ${t.join(' : ')}. ${osoby[i]} wydaje ${p}% swojej części. Ile złotych zostaje tej osobie?`, zostalo, 'zł',
      [czesc(i), u(czesc(i) * p, 100), u(kwota * (100 - p), 300), czesc(i) - p],
      `Jeden udział to ${kwota} : ${S} = ${10 * k} zł, więc część tej osoby to ${t[i]} · ${10 * k} = ${czesc(i)} zł. Zostaje ${100 - p}% tej kwoty: ${czesc(i)} · ${100 - p} : 100 = ${kw(zostalo)} zł.`);
  }
  if (typ === 'porownanie') {
    const [i, j] = los.tasuj([0, 1, 2]);
    const [w, m] = t[i] > t[j] ? [i, j] : [j, i];
    const roznica = czesc(w) - czesc(m);
    return liczbowe(los, id(osoby[w], osoby[m], ...t, roznica), `Osoby ${osoby.join(', ')} dzielą pieniądze w stosunku ${t.join(' : ')}. ${osoby[w]} dostaje o ${roznica} zł więcej niż ${osoby[m]}. Jaka jest cała dzielona kwota?`, kwota, 'zł',
      [roznica * S, roznica * 3, czesc(w) + czesc(m), kwota + roznica],
      `Różnica to ${t[w]} − ${t[m]} = ${t[w] - t[m]} ${formy(t[w] - t[m], 'udział', 'udziały', 'udziałów')}, więc jeden udział to ${roznica} : ${t[w] - t[m]} = ${10 * k} zł. Całość: ${S} · ${10 * k} = ${kwota} zł.`);
  }
  // Łańcuch stosunków: A : B = p : q oraz B : C = q : r w różnych skalach.
  const [p, q] = udzialy(los, 6, 2);
  const [r, s] = udzialy(los, 6, 2);
  const lacznie = [p * r, q * r, q * s];
  const suma = lacznie[0] + lacznie[1] + lacznie[2];
  const jeden = los.calkowita(2, 9);
  return liczbowe(los, id(p, q, r, s, suma * jeden), `Liczby kulek czerwonych i białych są w stosunku ${p} : ${q}, a białych i zielonych w stosunku ${r} : ${s}. Wszystkich kulek jest ${suma * jeden}. Ile jest kulek zielonych?`, lacznie[2] * jeden, '',
    [lacznie[0] * jeden, lacznie[1] * jeden, u(suma * jeden * s, p + q + s), lacznie[2] * jeden + jeden],
    `Sprowadzamy białe do tej samej liczby udziałów: czerwone : białe : zielone = ${lacznie.join(' : ')}. Udziałów jest ${suma}, jeden to ${jeden}. Zielonych: ${lacznie[2]} · ${jeden} = ${lacznie[2] * jeden}.`);
});

export default [wielkosci, podzial];
