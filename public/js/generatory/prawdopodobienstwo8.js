// Klasa VIII – doświadczenia losowe i prawdopodobieństwo: zliczanie wyników, obliczanie
// prawdopodobieństwa i rozróżnianie wyników jednakowo i niejednakowo prawdopodobnych.
// Tylko proste doświadczenia (moneta, kostka, kule, kartki) – bez drzew i reguł mnożenia.

import { u, dz, formy } from './pomoc.js';
import { rodzina } from './pomoc8.js';
import { odp, trzyRozne } from './pomoc7.js';
import { liczba, wybor } from './zadania7.js';

const wynikiG = rodzina('prawdopodobienstwo', 'statystyka');
const ZAG = 'kl8.prawdopodobienstwo';

// --- Wspólne narzędzia ---

const wart = (q) => Number(q.licznik) / Number(q.mianownik);
const odpUl = (q) => odp(String(q), q);
const pierwsza = (n) => n > 1 && Array.from({ length: n - 2 }, (_, i) => i + 2).every((d) => n % d !== 0);
const lista = (N, f) => Array.from({ length: N }, (_, i) => i + 1).filter(f);
const ile = (N, f) => Array.from({ length: N }, (_, i) => i + 1).filter(f).length;

// Prawdopodobieństwo jako ułamek skrócony; trzy dystraktory z przedziału (0, 1).
function ulamek(los, klucz, tresc, w, bledy, omowienie, N = Number(w.mianownik)) {
  const D = Math.max(4, N);
  const pula = [];
  for (const m of [1, 2, 3]) for (let j = 1; j < D * m; j++) pula.push(u(j, D * m));
  pula.sort((a, b) => Math.abs(wart(a) - wart(w)) - Math.abs(wart(b) - wart(w)));
  const dobry = (q) => q && q.porownaj(0) > 0 && q.porownaj(1) < 0;
  const poprawna = odpUl(w);
  return {
    klucz,
    tresc,
    poprawna,
    dystraktory: trzyRozne(los, poprawna, bledy.filter(dobry).map(odpUl), (i) => odpUl(pula[i - 1])),
    omowienie: `${omowienie} Odpowiedź: ${w}.`,
  };
}

const KOLORY = [['czerwona', 'czerwone', 'czerwonych'], ['niebieska', 'niebieskie', 'niebieskich'],
  ['zielona', 'zielone', 'zielonych'], ['biała', 'białe', 'białych'], ['żółta', 'żółte', 'żółtych']];
const kule = (k, n) => `${n} ${formy(n, `${KOLORY[k][0]} kula`, `${KOLORY[k][1]} kule`, `${KOLORY[k][2]} kul`)}`;
const wyliczenie = (t) => t.length < 2 ? t[0] : `${t.slice(0, -1).join(', ')} i ${t.at(-1)}`;
// "W worku znajdują się 3 czerwone kule, 5 niebieskich kul i 2 zielone kule."
const worek = (sklad) => `W worku znajdują się ${wyliczenie(sklad.map((n, k) => kule(k, n)))}.`;
const lacznie = (n) => `${n} ${formy(n, 'kula', 'kule', 'kul')}`;

const ZAKRES = [[8, 10, 12, 15, 20], [24, 25, 30, 36, 40], [45, 50, 60, 75, 100]];

// Warunek na liczbach 1…N: opis ("parzysta") i funkcja.
function prosty(los, N) {
  const t = () => los.calkowita(2, N - 2);
  return los.wybierz([
    () => ({ opis: 'parzysta', f: (n) => n % 2 === 0 }),
    () => ({ opis: 'nieparzysta', f: (n) => n % 2 === 1 }),
    () => { const k = los.wybierz([3, 4, 5]); return { opis: `podzielna przez ${k}`, f: (n) => n % k === 0 }; },
    () => { const x = t(); return { opis: `większa od ${x}`, f: (n) => n > x }; },
    () => { const x = t(); return { opis: `mniejsza od ${x}`, f: (n) => n < x }; },
    () => ({ opis: 'pierwsza', f: pierwsza }),
    () => ({ opis: 'kwadratem liczby naturalnej', f: (n) => Number.isInteger(Math.sqrt(n)) }),
    () => { const m = los.wybierz([12, 18, 20, 24, 30]); return { opis: `dzielnikiem liczby ${m}`, f: (n) => m % n === 0 }; },
  ])();
}

// Warunek złożony z dwóch części; "a" i "b" to liczby wyników sprzyjających każdej części osobno.
function zlozony(los, N) {
  const [p, q] = los.tasuj([2, 3, 4, 5, 6]).slice(0, 2);
  const x = los.calkowita(3, N - 3);
  const l = (f1, f2, opis, f) => ({ opis, f, a: ile(N, f1), b: ile(N, f2) });
  const rodzaj = los.calkowita(0, 4);
  if (rodzaj === 0) return l((n) => n % 2 === 0, (n) => n > x, `parzysta i większa od ${x}`, (n) => n % 2 === 0 && n > x);
  if (rodzaj === 1) return l((n) => n % p === 0, (n) => n % q === 0, `podzielna przez ${p} lub przez ${q}`, (n) => n % p === 0 || n % q === 0);
  if (rodzaj === 2) return l((n) => n % 2 === 1, (n) => n < x, `nieparzysta i mniejsza od ${x}`, (n) => n % 2 === 1 && n < x);
  if (rodzaj === 3) return l((n) => n % p === 0, (n) => n % q === 0, `podzielna przez ${p}, ale niepodzielna przez ${q}`, (n) => n % p === 0 && n % q !== 0);
  return l(pierwsza, (n) => n > x, `pierwsza i większa od ${x}`, (n) => pierwsza(n) && n > x);
}

// Opis doświadczenia z jedną liczbą wyniku; zwraca [zdanie wstępne, "która liczba jest …"].
function liczbowe(los, N) {
  if (N === 6) return ['Rzucamy jeden raz symetryczną sześcienną kostką.', 'liczba oczek'];
  return [`W pudełku jest ${N} ${formy(N, 'jednakowa kartka', 'jednakowe kartki', 'jednakowych kartek')} ponumerowanych kolejnymi liczbami od 1 do ${N}. Losujemy jedną kartkę.`, 'liczba na wylosowanej kartce'];
}
const wielkoscN = (los, poziom) => los.wybierz(ZAKRES[poziom - 1]);
// Kostka lub kartki: kostka częściej na łatwym poziomie.
const zrodlo = (los, poziom) => (los.liczba() < [0.5, 0.3, 0.2][poziom - 1] ? 6 : wielkoscN(los, poziom));

// Wyniki dwóch rzutów (kostka × kostka lub moneta × kostka itd.).
const pary = (a, b) => a.flatMap((x) => b.map((y) => [x, y]));
const OCZKA = [1, 2, 3, 4, 5, 6];

// --- Zdarzenia: rodzaj, liczenie wyników sprzyjających i wszystkich ---

const PEWNE_KOSTKA = (los) => [`wypadnie mniej niż ${7 + los.calkowita(0, 3)} oczek`, 'wypadnie co najmniej 1 oczko', 'liczba oczek będzie mniejsza od 7 lub większa od 3'];
const NIEMOZLIWE_KOSTKA = (los) => [`wypadnie ${7 + los.calkowita(0, 3)} oczek`, 'wypadnie więcej niż 6 oczek', 'wypadnie 0 oczek'];
const MOZLIWE_KOSTKA = (los) => [`wypadnie co najmniej ${los.calkowita(2, 6)} oczek`, 'wypadnie parzysta liczba oczek',
  `wypadnie dokładnie ${los.calkowita(2, 6)} oczek`, 'liczba oczek będzie podzielna przez 3'];
const PEWNE_ZLOZONE = ['liczba oczek będzie parzysta lub nieparzysta', 'liczba oczek będzie mniejsza od 3 lub większa od 2'];
const NIEMOZLIWE_ZLOZONE = ['liczba oczek będzie podzielna przez 3 i przez 4', 'liczba oczek będzie parzysta i większa od 6', 'liczba oczek będzie pierwsza i większa od 5'];
const MOZLIWE_ZLOZONE = ['liczba oczek będzie parzysta i większa od 3', 'liczba oczek będzie pierwsza i nieparzysta', 'liczba oczek będzie podzielna przez 2 lub przez 3'];

const NAZWY_RODZAJOW = { pewne: 'pewne', niemozliwe: 'niemożliwe', mozliwe: 'możliwe, ale niepewne' };

function rodzaj(los, poziom, id) {
  const zKula = los.liczba() < 0.5;
  const r = los.calkowita(2, 9);
  const b = los.calkowita(2, 9);
  let pule;
  let wstep;
  if (zKula) {
    wstep = `${worek([r, b])} Losujemy jedną kulę.`;
    pule = {
      pewne: ['wylosujemy kulę czerwoną lub niebieską', 'wylosujemy kulę, która nie jest zielona'],
      niemozliwe: ['wylosujemy kulę zieloną', 'wylosujemy kulę białą', 'wylosujemy kulę czerwoną i niebieską jednocześnie'],
      mozliwe: ['wylosujemy kulę czerwoną', 'wylosujemy kulę niebieską', 'wylosujemy kulę, która nie jest czerwona'],
    };
  } else {
    wstep = 'Rzucamy jeden raz symetryczną sześcienną kostką do gry.';
    pule = { pewne: PEWNE_KOSTKA(los), niemozliwe: NIEMOZLIWE_KOSTKA(los), mozliwe: MOZLIWE_KOSTKA(los) };
    if (poziom >= 2) {
      pule.pewne.push(...PEWNE_ZLOZONE);
      pule.niemozliwe.push(...NIEMOZLIWE_ZLOZONE);
      pule.mozliwe.push(...MOZLIWE_ZLOZONE);
    }
  }
  const cel = los.wybierz(['pewne', 'niemozliwe', 'mozliwe']);
  const dobre = los.wybierz([...new Set(pule[cel])]);
  const inne = ['pewne', 'niemozliwe', 'mozliwe'].filter((k) => k !== cel).flatMap((k) => [...new Set(pule[k])]);
  const zle = los.tasuj(inne.filter((t) => t !== dobre)).slice(0, 3);
  const zdanie = (t) => t[0].toUpperCase() + t.slice(1);
  const dlaZleKinds = zle.map((t) => Object.keys(pule).find((k) => pule[k].includes(t)));
  return {
    klucz: `kl8.prawdopodobienstwo.rodzaj:${id(zKula ? `${r}:${b}` : 'kostka', cel, dobre, ...[...zle].sort())}`,
    tresc: `${wstep} Które z poniższych zdarzeń jest ${NAZWY_RODZAJOW[cel]}?`,
    poprawna: odp(zdanie(dobre)),
    dystraktory: zle.map((t) => odp(zdanie(t))),
    omowienie: `Zdarzenie pewne zachodzi zawsze, niemożliwe nie zachodzi nigdy, a możliwe, ale niepewne może zajść, lecz nie musi. Oceniamy każde zdarzenie: `
      + `„${zdanie(dobre)}” – ${NAZWY_RODZAJOW[cel]}; ${zle.map((t, i) => `„${zdanie(t)}” – ${NAZWY_RODZAJOW[dlaZleKinds[i]]}`).join('; ')}. Odpowiedź: ${zdanie(dobre)}.`,
  };
}

const wyniki = wynikiG('wyniki', ZAG, [
  ['rodzaj', 'wszystkie', 'sprzyjajace'],
  ['rodzaj', 'wszystkie-zlozone', 'sprzyjajace-warunki', 'przeciwne'],
  ['wszystkie-zlozone', 'sprzyjajace-warunki', 'przeciwne', 'rodzaj'],
], (los, poziom, typ, id) => {
  if (typ === 'rodzaj') return rodzaj(los, poziom, (...d) => d.join(':'));
  if (typ === 'wszystkie') {
    const w = los.calkowita(0, 3);
    if (w === 0) {
      const sklad = [los.calkowita(2, 6), los.calkowita(2, 6), los.calkowita(1, 5)];
      const N = sklad.reduce((a, b) => a + b);
      return liczba(los, id('worek', ...sklad), `${worek(sklad)} Wszystkie kule są ponumerowane i jednakowe co do wielkości. Losujemy jedną kulę. Ile jest wszystkich możliwych wyników tego doświadczenia?`, N, '',
        [3, N - 1, N + 1, sklad[0]], `Każda kula jest osobnym wynikiem: ${sklad.join(' + ')} = ${N}.`);
    }
    if (w === 1) {
      const N = los.wybierz([8, 10, 12, 15, 20]);
      return liczba(los, id('kartki', N), `Na ${N} jednakowych kartkach napisano kolejne liczby od 1 do ${N}. Losujemy jedną kartkę. Ile jest wszystkich możliwych wyników?`, N, '',
        [N - 1, N + 1, 2 * N, 1], `Każda kartka jest innym wynikiem, więc wyników jest ${N}.`);
    }
    if (w === 2) {
      const n = los.calkowita(2, 4);
      return liczba(los, id('monety', n), `Rzucamy ${n} ${formy(n, 'raz', 'razy', 'razy')} symetryczną monetą i zapisujemy wynik każdego rzutu (O – orzeł, R – reszka). Ile jest wszystkich możliwych ciągów wyników?`, 2 ** n, '',
        [2 * n, n * n, 2 ** n - 1, n + 1], `Każdy rzut ma 2 wyniki, więc ciągów jest ${Array(n).fill(2).join(' · ')} = ${2 ** n}.`);
    }
    const slowa = ['MATEMATYKA', 'KALKULATOR', 'PROSTOKĄT', 'WIELOKĄT', 'ŁĄKA'];
    const s = los.wybierz(slowa);
    const lit = [...s].length;
    return liczba(los, id('litery', s), `Na osobnych jednakowych kartkach napisano litery słowa ${s} (każda litera na jednej kartce). Losujemy jedną kartkę. Ile jest wszystkich możliwych wyników?`, lit, '',
      [new Set(s).size, lit - 1, lit + 1, 2 * lit], `Każda kartka jest osobnym wynikiem, także gdy litery się powtarzają. W słowie ${s} jest ${lit} ${formy(lit, 'litera', 'litery', 'liter')}.`);
  }
  if (typ === 'wszystkie-zlozone') {
    const w = los.calkowita(0, poziom === 2 ? 2 : 4);
    if (w === 0) return liczba(los, id('moneta-kostka'), 'Rzucamy jeden raz symetryczną monetą i jeden raz symetryczną sześcienną kostką. Ile jest wszystkich możliwych wyników (par: wynik monety, wynik kostki)?', 12, '',
      [8, 7, 6, 36], 'Zapisujemy pary: do orła dobieramy każdą z 6 liczb oczek i to samo do reszki. Mamy 6 + 6 = 12 par.');
    if (w === 1) return liczba(los, id('dwie-kostki'), 'Rzucamy jednocześnie dwiema symetrycznymi sześciennymi kostkami różnych kolorów. Ile jest wszystkich możliwych wyników (par liczb oczek)?', 36, '',
      [12, 21, 11, 6], 'Dla każdej z 6 liczb oczek na pierwszej kostce mamy 6 możliwości na drugiej: 6 + 6 + 6 + 6 + 6 + 6 = 36.');
    if (w === 2) {
      const n = los.calkowita(3, 4);
      return liczba(los, id('monety', n), `Rzucamy ${n} razy symetryczną monetą. Ile jest wszystkich możliwych ciągów wyników?`, 2 ** n, '',
        [2 * n, n * n, 2 ** (n - 1), n + 1], `Po każdym kolejnym rzucie liczba ciągów się podwaja: ${Array.from({ length: n + 1 }, (_, i) => 2 ** i).join(', ')}. Dla ${n} rzutów jest ich ${2 ** n}.`);
    }
    if (w === 3) return liczba(los, id('kostka-dwie-monety'), 'Rzucamy jeden raz sześcienną kostką i dwa razy monetą. Ile jest wszystkich możliwych wyników?', 24, '',
      [6 + 4, 12, 18, 36], 'Dwie monety dają 4 ciągi (OO, OR, RO, RR). Do każdego z nich dobieramy jedną z 6 liczb oczek: 4 · 6 = 24.');
    const r = los.calkowita(2, 5);
    const k = los.calkowita(3, 6);
    return liczba(los, id('worek-i-moneta', r, k), `W jednym worku jest ${lacznie(r)}, a w drugim ${lacznie(k)}; wszystkie kule są ponumerowane. Losujemy po jednej kuli z każdego worka. Ile jest wszystkich możliwych par wylosowanych kul?`, r * k, '',
      [r + k, r * k - 1, r * k + r, 2 * r * k], `Do każdej z ${r} kul z pierwszego worka dobieramy jedną z ${k} kul z drugiego: ${r} · ${k} = ${r * k}.`);
  }
  if (typ === 'sprzyjajace') {
    const N = zrodlo(los, poziom);
    const z = prosty(los, N);
    const k = ile(N, z.f);
    if (k === 0 || k === N) return null;
    const [wstep, co] = liczbowe(los, N);
    return liczba(los, id(N, z.opis), `${wstep} Ile wyników sprzyja zdarzeniu: ${co} jest ${z.opis}?`, k, '',
      [N - k, k + 1, k - 1, Math.floor(N / 2)], `Sprawdzamy kolejne liczby od 1 do ${N} i liczymy te, dla których prawdziwe jest zdanie „liczba jest ${z.opis}”. ${k <= 16 ? `Są to: ${lista(N, z.f).join(', ')}. ` : ''}Jest ich ${k}.`);
  }
  if (typ === 'sprzyjajace-warunki') {
    const N = zrodlo(los, poziom);
    const z = zlozony(los, N);
    const k = ile(N, z.f);
    if (k === 0 || k === N || N === 6 && z.opis.includes('lub')) return null;
    const [wstep, co] = liczbowe(los, N);
    return liczba(los, id(N, z.opis), `${wstep} Ile wyników sprzyja zdarzeniu: ${co} jest ${z.opis}?`, k, '',
      [z.a + z.b, z.a, z.b, N - k],
      `Wybieramy liczby od 1 do ${N} spełniające oba warunki zapisane w zdarzeniu (spójnik „i” wymaga obu naraz, „lub” – co najmniej jednego, a liczby spełniające oba nie mogą być liczone dwa razy). ${k <= 16 ? `Są to liczby: ${lista(N, z.f).join(', ')}. ` : ''}Takich liczb jest ${k}.`);
  }
  const N = zrodlo(los, poziom);
  const z = zlozony(los, N);
  const k = ile(N, z.f);
  if (k === 0 || k === N) return null;
  const [wstep, co] = liczbowe(los, N);
  return liczba(los, id(N, z.opis), `${wstep} Zdarzeniu A: „${co} jest ${z.opis}” sprzyja ${k} ${formy(k, 'wynik', 'wyniki', 'wyników')}. Ile wyników sprzyja zdarzeniu przeciwnemu (A nie zachodzi)?`, N - k, '',
    [k, N, N - k + 1, N - k - 1], `Wszystkich wyników jest ${N}. Zdarzeniu przeciwnemu sprzyjają wszystkie pozostałe: ${N} − ${k} = ${N - k}.`);
});

// --- Obliczanie prawdopodobieństwa ---

const obliczanie = wynikiG('obliczanie-prawdopodobienstwa', ZAG, [
  ['kule', 'kartki', 'procent'],
  ['kule-lub', 'kartki-zlozone', 'przeciwne', 'moneta-kostka'],
  ['dolozono', 'liczba-kul', 'dwie-kostki', 'trzy-monety', 'wyjeto'],
], (los, poziom, typ, id) => {
  if (typ === 'kule' || typ === 'kule-lub' || typ === 'przeciwne') {
    const kolorow = typ === 'kule' ? 2 : 3;
    const sklad = Array.from({ length: kolorow }, () => los.calkowita(1, [6, 9, 14][poziom - 1]));
    const N = sklad.reduce((a, b) => a + b);
    const i = los.calkowita(0, kolorow - 1);
    const nazwa = (k) => KOLORY[k][0];
    const opis = (k) => `${nazwa(k)}`;
    if (typ === 'kule') {
      const w = u(sklad[i], N);
      return ulamek(los, id(...sklad, i), `${worek(sklad)} Losujemy jedną kulę. Ile wynosi prawdopodobieństwo, że będzie ona ${opis(i)}?`, w,
        [u(sklad[i], N - sklad[i]), u(1, kolorow), u(N - sklad[i], N), u(sklad[i], sklad[1 - i])],
        `Wszystkich wyników jest ${sklad.join(' + ')} = ${N}. Zdarzeniu sprzyja ${sklad[i]} ${formy(sklad[i], 'wynik', 'wyniki', 'wyników')}. Prawdopodobieństwo: ${sklad[i]}/${N}${w.mianownik === BigInt(N) ? '' : `, czyli ${w}`}.`, N);
    }
    if (typ === 'kule-lub') {
      const [j, k] = [i, (i + 1) % 3];
      const sprzyja = sklad[j] + sklad[k];
      const w = u(sprzyja, N);
      if (sprzyja === N) return null;
      return ulamek(los, id(...sklad, j, k), `${worek(sklad)} Losujemy jedną kulę. Ile wynosi prawdopodobieństwo, że będzie ona ${opis(j)} lub ${opis(k)}?`, w,
        [u(sklad[j] * sklad[k], N * N), u(sklad[j], N), u(sprzyja, N - sprzyja), u(sklad[3 - j - k], N)],
        `Wszystkich kul jest ${sklad.join(' + ')} = ${N}. Sprzyjają kule obu kolorów: ${sklad[j]} + ${sklad[k]} = ${sprzyja}. Prawdopodobieństwo: ${sprzyja}/${N}${w.mianownik === BigInt(N) ? '' : `, czyli ${w}`}.`, N);
    }
    const sprzyja = N - sklad[i];
    const w = u(sprzyja, N);
    return ulamek(los, id(...sklad, i), `${worek(sklad)} Losujemy jedną kulę. Ile wynosi prawdopodobieństwo, że wylosowana kula NIE będzie ${opis(i)}?`, w,
      [u(sklad[i], N), u(sprzyja, sklad[i]), u(1, 3), u(sprzyja, N + 1)],
      `Kul innych kolorów niż ${nazwa(i)} jest ${N} − ${sklad[i]} = ${sprzyja}, a wszystkich ${N}. Prawdopodobieństwo: ${sprzyja}/${N}${w.mianownik === BigInt(N) ? '' : `, czyli ${w}`}.`, N);
  }
  if (typ === 'kartki' || typ === 'kartki-zlozone' || typ === 'procent') {
    const N = typ === 'procent' ? los.wybierz([20, 25, 40, 50]) : zrodlo(los, poziom);
    const z = typ === 'kartki-zlozone' ? zlozony(los, N) : prosty(los, N);
    const k = ile(N, z.f);
    if (k === 0 || k === N) return null;
    const [wstep, co] = liczbowe(los, N);
    const w = u(k, N);
    const pytanie = `Ile wynosi prawdopodobieństwo, że ${co} jest ${z.opis}?`;
    if (typ === 'procent') {
      const p = u(100 * k, N);
      if (p.mianownik !== 1n) return null;
      return liczba(los, id(N, z.opis, 'procent'), `${wstep} Jakie jest prawdopodobieństwo (w procentach), że ${co} jest ${z.opis}?`, p, '%',
        [k, u(100 * (N - k), N), u(100 * k, N - k), u(k, 100)],
        `Wszystkich wyników jest ${N}, sprzyja im ${k}. Prawdopodobieństwo: ${k}/${N} = ${dz(w)}, czyli ${dz(p)}%.`);
    }
    return ulamek(los, id(N, z.opis), `${wstep} ${pytanie}`, w,
      [u(N - k, N), u(k, N - k), u(k, N + 1), z.a === undefined ? u(1, k + 1) : u(z.a + z.b, N)],
      `Wszystkich wyników jest ${N}. Sprzyja ${k} ${formy(k, 'wynik', 'wyniki', 'wyników')} (liczba jest ${z.opis})${k <= 16 ? `: ${lista(N, z.f).join(', ')}` : ''}. Prawdopodobieństwo: ${k}/${N}${w.mianownik === BigInt(N) ? '' : `, czyli ${w}`}.`, N);
  }
  if (typ === 'moneta-kostka') {
    const strona = los.wybierz(['orzeł', 'reszka']);
    const z = prosty(los, 6);
    const lub = poziom === 3 && los.liczba() < 0.5;
    const wszystkie = pary(['orzeł', 'reszka'], OCZKA);
    const sprzyja = wszystkie.filter(([m, d]) => (lub ? m === strona || z.f(d) : m === strona && z.f(d))).length;
    if (sprzyja === 12 || sprzyja === 0) return null;
    const w = u(sprzyja, 12);
    return ulamek(los, id(strona, z.opis, lub), `Rzucamy jeden raz symetryczną monetą i jeden raz symetryczną sześcienną kostką. Ile wynosi prawdopodobieństwo, że wypadnie ${strona} ${lub ? 'lub' : 'i'} liczba oczek będzie ${z.opis}?`, w,
      [u(1, 2), u(ile(6, z.f), 6), u(sprzyja, 12 - sprzyja), u(sprzyja, 8)],
      `Wszystkich par (moneta, kostka) jest 2 · 6 = 12. Spośród nich wybieramy te, w których ${lub ? (strona === 'reszka' ? 'wypadła ' : 'wypadł ') + strona + ' lub' : (strona === 'reszka' ? 'wypadła ' : 'wypadł ') + strona + ' i'} liczba oczek jest ${z.opis}; jest ich ${sprzyja}. Prawdopodobieństwo: ${sprzyja}/12${w.mianownik === 12n ? '' : `, czyli ${w}`}.`, 12);
  }
  if (typ === 'dolozono' || typ === 'wyjeto') {
    const r = los.calkowita(2, 8);
    const b = los.calkowita(3, 10);
    const N = r + b;
    const k = los.calkowita(2, Math.min(4, b - 1));
    if (typ === 'dolozono') {
      const dokladamy = los.wybierz(['czerwonych', 'niebieskich']);
      const rn = dokladamy === 'czerwonych' ? r + k : r;
      const w = u(rn, N + k);
      return ulamek(los, id(r, b, k, dokladamy), `${worek([r, b])} Do worka dołożono ${dokladamy === 'czerwonych' ? kule(0, k) : kule(1, k)} i dokładnie wymieszano. Ile wynosi teraz prawdopodobieństwo wylosowania kuli czerwonej?`, w,
        [u(rn, N), u(r, N), u(rn, N - k), u(r + k, N + k)],
        `Po dołożeniu kul jest ${N} + ${k} = ${N + k}, w tym czerwonych ${rn}. Prawdopodobieństwo: ${rn}/${N + k}${w.mianownik === BigInt(N + k) ? '' : `, czyli ${w}`}.`, N + k);
    }
    const w = u(r, N - k);
    return ulamek(los, id(r, b, k), `${worek([r, b])} Z worka wyjęto ${kule(1, k)} i nie włożono ich z powrotem. Ile wynosi teraz prawdopodobieństwo wylosowania kuli czerwonej?`, w,
      [u(r, N), u(r - k, N - k), u(r, b - k), u(r + k, N)],
      `Po wyjęciu zostało ${N} − ${k} = ${N - k} kul, w tym ${r} czerwonych (czerwonych nie ruszano). Prawdopodobieństwo: ${r}/${N - k}${w.mianownik === BigInt(N - k) ? '' : `, czyli ${w}`}.`, N - k);
  }
  if (typ === 'liczba-kul') {
    const [p, q] = los.wybierz([[1, 3], [2, 5], [3, 8], [1, 4], [3, 7], [2, 7], [3, 10]]);
    const t = los.calkowita(2, 6);
    const r = p * t;
    const nieb = (q - p) * t;
    const N = q * t;
    return liczba(los, id(p, q, t), `W worku są kule czerwone i niebieskie. Czerwonych jest ${r}, a prawdopodobieństwo wylosowania kuli czerwonej wynosi ${p}/${q}. Ile kul niebieskich jest w worku?`, nieb, '',
      [N, q - p, r * (q - p), N - r + t], `Czerwone to ${p} z każdych ${q} kul, więc ${r} = ${p} · ${t} oznacza ${t} ${formy(t, 'grupę', 'grupy', 'grup')} po ${q} ${formy(q, 'kulę', 'kule', 'kul')}. Wszystkich kul jest ${q} · ${t} = ${N}, a niebieskich ${N} − ${r} = ${nieb}.`);
  }
  if (typ === 'dwie-kostki') {
    const s = los.calkowita(2, 12);
    const rodzajZ = los.calkowita(0, 3);
    let opis;
    let f;
    if (rodzajZ === 0) { opis = `suma oczek jest równa ${s}`; f = (a, b) => a + b === s; }
    else if (rodzajZ === 1) { opis = `suma oczek jest większa od ${s}`; f = (a, b) => a + b > s; }
    else if (rodzajZ === 2) { opis = 'na obu kostkach wypadły liczby oczek, których iloczyn jest nieparzysty'; f = (a, b) => (a * b) % 2 === 1; }
    else { const d = los.calkowita(1, 3); opis = `liczby oczek na kostkach różnią się o ${d}`; f = (a, b) => Math.abs(a - b) === d; }
    const k = pary(OCZKA, OCZKA).filter(([a, b]) => f(a, b)).length;
    if (k === 0 || k === 36) return null;
    const w = u(k, 36);
    return ulamek(los, id(opis), `Rzucamy jednocześnie dwiema symetrycznymi sześciennymi kostkami (każdą parę liczb oczek rozróżniamy, np. 1 i 2 oraz 2 i 1 to różne wyniki). Ile wynosi prawdopodobieństwo, że ${opis}?`, w,
      [u(k, 11), u(1, 11), u(k, 12), u(k, 21)],
      `Wszystkich par jest 6 · 6 = 36. Wypisujemy pary spełniające warunek „${opis}” – jest ich ${k}. Prawdopodobieństwo: ${k}/36${w.mianownik === 36n ? '' : `, czyli ${w}`}.`, 36);
  }
  // trzy monety
  const n = 3;
  const zd = los.wybierz([
    ['dokładnie jeden orzeł', (o) => o === 1], ['dokładnie dwa orły', (o) => o === 2], ['co najmniej jeden orzeł', (o) => o >= 1],
    ['co najmniej dwie reszki', (o) => 3 - o >= 2], ['same orły lub same reszki', (o) => o === 0 || o === 3],
  ]);
  const ciagi = Array.from({ length: 8 }, (_, i) => [i & 1, (i >> 1) & 1, (i >> 2) & 1]);
  const k = ciagi.filter((c) => zd[1](c.reduce((a, b) => a + b))).length;
  const w = u(k, 8);
  return ulamek(los, id(zd[0]), `Rzucamy ${n} razy symetryczną monetą. Ile wynosi prawdopodobieństwo zdarzenia: ${zd[0]}?`, w,
    [u(k, 4), u(1, 4), u(k, 7), u(k + 1, 8)],
    `Wszystkich ciągów wyników jest 2 · 2 · 2 = 8. Wypisujemy ciągi spełniające warunek „${zd[0]}” – jest ich ${k}. Prawdopodobieństwo: ${k}/8${w.mianownik === 8n ? '' : `, czyli ${w}`}.`, 8);
});

// --- Wyniki jednakowo i niejednakowo prawdopodobne ---

const TAK = (los) => {
  const n = los.calkowita(5, 12);
  return [
    `rzut symetryczną monetą – wynik: orzeł albo reszka`,
    `rzut symetryczną sześcienną kostką – wynik: liczba oczek`,
    `losowanie jednej z ${n} ${formy(n, 'jednakowej kartki', 'jednakowych kartek', 'jednakowych kartek')} ponumerowanych od 1 do ${n} – wynik: numer kartki`,
    `losowanie jednej z ${n} jednakowych kul ponumerowanych od 1 do ${n} – wynik: numer kuli`,
  ];
};
const NIE = (los) => {
  const r = los.calkowita(2, 5);
  const b = r + los.calkowita(1, 4);
  return [
    `losowanie jednej kuli z worka, w którym jest ${kule(0, r)} i ${kule(1, b)} – wynik: kolor kuli`,
    'rzut dwiema symetrycznymi sześciennymi kostkami – wynik: suma oczek',
    'rzut kostką obciążoną tak, że szóstka wypada znacznie częściej niż inne liczby – wynik: liczba oczek',
    'zatrzymanie się wskazówki koła fortuny o sektorach różnej wielkości – wynik: kolor sektora',
    'rzut trzema symetrycznymi monetami – wynik: liczba orłów',
    'losowanie jednej kartki z napisaną literą słowa MATEMATYKA – wynik: litera',
  ];
};

const BLEDY = [
  () => ({
    claim: 'Ola rzuciła dwiema symetrycznymi monetami i uznała, że są trzy wyniki: dwa orły, dwie reszki, orzeł i reszka. Dlatego uważa, że prawdopodobieństwo wyrzucenia dokładnie jednego orła wynosi 1/3.',
    powod: 'trzeba rozróżnić wyniki „orzeł i reszka” oraz „reszka i orzeł”, więc wszystkich wyników jest 4, a zdarzeniu sprzyjają 2',
    dobra: u(1, 2), zla: u(1, 3), inne: u(1, 4),
    zlePowody: ['trzeba dodać wynik „reszka i reszka” drugi raz, bo jest bardziej prawdopodobny', 'prawdopodobieństwo należy podzielić przez liczbę monet'],
  }),
  () => ({
    claim: 'Kuba rzucił dwiema monetami i uznał, że są trzy wyniki: dwa orły, dwie reszki, orzeł i reszka. Dlatego uważa, że prawdopodobieństwo wyrzucenia co najmniej jednego orła wynosi 2/3.',
    powod: 'trzeba rozróżnić „orzeł i reszka” oraz „reszka i orzeł”, więc wszystkich wyników jest 4, a zdarzeniu sprzyjają 3',
    dobra: u(3, 4), zla: u(2, 3), inne: u(1, 2),
    zlePowody: ['trzeba dodać wynik „dwa orły” drugi raz, bo jest bardziej prawdopodobny', 'prawdopodobieństwo należy podzielić przez liczbę monet'],
  }),
  (los) => {
    const s = los.calkowita(2, 12);
    const k = 6 - Math.abs(s - 7);
    return {
      claim: `Maja rzuca dwiema kostkami. Sumy oczek mogą wynosić 2, 3, …, 12, czyli jest 11 wyników. Dlatego uważa, że prawdopodobieństwo sumy ${s} wynosi 1/11.`,
      powod: `sumy oczek nie są jednakowo prawdopodobne; trzeba liczyć pary liczb oczek: wszystkich jest 36, a sumie ${s} sprzyja ${k}`,
      dobra: u(k, 36), zla: u(1, 11), inne: u(k, 11),
      zlePowody: ['trzeba jeszcze pomnożyć wynik przez liczbę kostek', 'trzeba zsumować liczby oczek wszystkich kostek'],
    };
  },
  (los) => {
    const r = los.calkowita(1, 4);
    const b = r + los.calkowita(2, 6);
    return {
      claim: `W worku jest ${kule(0, r)} i ${kule(1, b)}. Tomek mówi: „Są dwa kolory, więc prawdopodobieństwo wylosowania kuli czerwonej wynosi 1/2”.`,
      powod: `wyniki „czerwona” i „niebieska” nie są jednakowo prawdopodobne, bo kul każdego koloru jest inna liczba; trzeba liczyć kule: ${r} z ${r + b}`,
      dobra: u(r, r + b), zla: u(1, 2), inne: u(r, b),
      zlePowody: ['kule czerwone trzeba policzyć dwa razy, bo są mniej liczne', 'prawdopodobieństwo należy podzielić przez liczbę kolorów'],
    };
  },
  () => ({
    claim: 'Ania rzuca trzy razy monetą. Liczba orłów może wynosić 0, 1, 2 lub 3, czyli są cztery wyniki. Dlatego uważa, że prawdopodobieństwo dokładnie dwóch orłów wynosi 1/4.',
    powod: 'liczba orłów nie ma jednakowych szans; trzeba rozróżnić ciągi rzutów: wszystkich jest 8, a dwa orły mają 3 ciągi (OOR, ORO, ROO)',
    dobra: u(3, 8), zla: u(1, 4), inne: u(1, 8),
    zlePowody: ['trzeba policzyć tylko ciągi z samymi orłami', 'wyniki należy dodać, a nie liczyć ich ciągów'],
  }),
];

// "Błąd: …. Prawidłowa wartość to X." jako jedna odpowiedź.
const werdykt = (powod, p) => `Błąd: ${powod}. Prawidłowa wartość to ${p}.`;

const rozumowanie = wynikiG('rozumowanie', ZAG, [
  ['jednakowo', 'nie-jednakowo', 'porownanie'],
  ['jednakowo', 'nie-jednakowo', 'ocena-rozumowania', 'porownanie'],
  ['ocena-rozumowania', 'porownanie', 'obciazona', 'kolo-fortuny'],
], (los, poziom, typ, id) => {
  if (typ === 'jednakowo' || typ === 'nie-jednakowo') {
    const tak = TAK(los);
    const nie = NIE(los);
    const pytamyTak = typ === 'jednakowo';
    const dobra = los.wybierz(pytamyTak ? tak : nie);
    const zle = los.tasuj(pytamyTak ? nie : tak).slice(0, 3);
    const zdanie = (t) => t[0].toUpperCase() + t.slice(1);
    return {
      klucz: `kl8.prawdopodobienstwo.rozumowanie:${id(typ, dobra, ...[...zle].sort())}`,
      tresc: pytamyTak
        ? 'W którym doświadczeniu wszystkie możliwe wyniki są jednakowo prawdopodobne?'
        : 'W którym doświadczeniu możliwe wyniki NIE są jednakowo prawdopodobne?',
      poprawna: odp(zdanie(dobra)),
      dystraktory: zle.map((t) => odp(zdanie(t))),
      omowienie: pytamyTak
        ? `Wyniki są jednakowo prawdopodobne, gdy każdy ma te same szanse – tak jest w doświadczeniu: ${dobra}. W pozostałych jedne wyniki mają większe szanse niż inne (np. kolor, gdy kul danego koloru jest więcej, suma oczek). Odpowiedź: ${zdanie(dobra)}.`
        : `W doświadczeniu „${dobra}” niektóre wyniki mają większe szanse niż inne, więc wyniki nie są jednakowo prawdopodobne. W pozostałych każdy wynik ma te same szanse. Odpowiedź: ${zdanie(dobra)}.`,
    };
  }
  if (typ === 'ocena-rozumowania') {
    const nr = los.calkowita(0, BLEDY.length - 1);
    const b = BLEDY[nr](los);
    const poprawna = odp(werdykt(b.powod, b.dobra));
    const kand = [
      odp(`Rozumowanie jest poprawne, prawdopodobieństwo wynosi ${b.zla}.`),
      odp(werdykt(b.powod, b.inne)),
      odp(werdykt(b.zlePowody[0], b.dobra)),
      odp(werdykt(b.zlePowody[1], b.zla)),
    ];
    return {
      klucz: `kl8.prawdopodobienstwo.ocena:${id(nr, b.claim)}`,
      tresc: `${b.claim} Która ocena tego rozumowania jest prawdziwa?`,
      poprawna,
      dystraktory: [kand[0], ...los.tasuj(kand.slice(1)).slice(0, 2)],
      omowienie: `Wzór „liczba wyników sprzyjających : liczba wszystkich wyników” działa tylko wtedy, gdy wszystkie wyniki są jednakowo prawdopodobne. Tutaj ${b.powod}. Poprawne prawdopodobieństwo to ${b.dobra}. Odpowiedź: rozumowanie jest błędne, a prawidłowa wartość to ${b.dobra}.`,
    };
  }
  if (typ === 'porownanie') {
    const rodzajP = los.wybierz(['rowne', 'pulapka', 'pulapka', 'zwykle']);
    const baza = los.calkowita(2, 9);
    const N0 = baza + los.calkowita(2, 9);
    const m = los.calkowita(2, 3);
    const d = los.calkowita(1, 4);
    // Pułapka: w jednym worku czerwonych kul jest więcej, ale prawdopodobieństwo jest mniejsze.
    const [r1, N1, r2, N2] = rodzajP === 'rowne' ? [baza, N0, baza * m, N0 * m]
      : rodzajP === 'pulapka' ? [baza, N0, baza + d, Math.floor(((baza + d) * N0) / baza) + los.calkowita(1, 3)]
        : [baza, N0, los.calkowita(2, 12), 0];
    if (N2 === 0 || N2 <= r2) return null;
    const p1 = u(r1, N1);
    const p2 = u(r2, N2);
    const c = p1.porownaj(p2);
    // Pułapka: więcej czerwonych kul nie zawsze daje większe prawdopodobieństwo.
    const a1 = N1 - r1;
    const a2 = N2 - r2;
    const odpowiedzi = ['W worku I', 'W worku II', 'W obu workach prawdopodobieństwo jest takie samo', 'Nie da się tego ustalić, bo w workach jest różna liczba kul'];
    const dobra = c > 0 ? odpowiedzi[0] : c < 0 ? odpowiedzi[1] : odpowiedzi[2];
    return {
      klucz: `kl8.prawdopodobienstwo.porownanie:${id(r1, N1, r2, N2)}`,
      tresc: `W worku I jest ${kule(0, r1)} i ${kule(1, a1)}, a w worku II jest ${kule(0, r2)} i ${kule(1, a2)}. Z każdego worka losujemy jedną kulę. W którym worku jest większe prawdopodobieństwo wylosowania kuli czerwonej?`,
      poprawna: odp(dobra),
      dystraktory: odpowiedzi.filter((t) => t !== dobra).map((t) => odp(t)),
      omowienie: `Porównujemy prawdopodobieństwa, a nie liczby czerwonych kul. Worek I: ${r1}/${N1}, worek II: ${r2}/${N2}. Po sprowadzeniu do wspólnego mianownika: ${r1 * N2}/${N1 * N2} i ${r2 * N1}/${N1 * N2}. Odpowiedź: ${dobra}.`,
    };
  }
  if (typ === 'obciazona') {
    const probka = () => {
      const t = [];
      let reszta = 20;
      for (let i = 0; i < 5; i++) { const x = los.calkowita(1, Math.min(6, reszta - (5 - i))); t.push(x); reszta -= x; }
      return t;
    };
    // Wartości jako wielokrotności 0,05; suma pięciu pierwszych jest mniejsza od 1.
    let t;
    do { t = probka(); } while (t.reduce((a, b) => a + b) > 18 || t.reduce((a, b) => a + b) < 8);
    const szosta = 20 - t.reduce((a, b) => a + b);
    const pytanieParz = los.liczba() < 0.5;
    const p = (x) => u(5 * x, 100);
    const tabela = t.map((x, i) => `${i + 1} – ${dz(p(x))}`).join(', ');
    const parz = t[1] + t[3] + szosta;
    return liczba(los, id(...t, pytanieParz), `Kostka jest obciążona. Prawdopodobieństwa wyrzucenia kolejnych liczb oczek wynoszą: ${tabela}, a prawdopodobieństwo szóstki jest takie, że suma prawdopodobieństw wszystkich wyników wynosi 1. ${pytanieParz ? 'Ile wynosi prawdopodobieństwo wyrzucenia parzystej liczby oczek?' : 'Ile wynosi prawdopodobieństwo wyrzucenia szóstki?'}`,
      pytanieParz ? p(parz) : p(szosta), '',
      pytanieParz ? [u(1, 2), p(t[1] + t[3]), p(20 - parz), p(szosta)] : [p(20 - szosta), u(1, 6), p(t[4]), p(szosta + 1)],
      pytanieParz
        ? `Najpierw P(6) = 1 − (${t.map((x) => dz(p(x))).join(' + ')}) = ${dz(p(szosta))}. Parzyste liczby oczek to 2, 4 i 6: ${dz(p(t[1]))} + ${dz(p(t[3]))} + ${dz(p(szosta))} = ${dz(p(parz))}. Wyniki nie są jednakowo prawdopodobne, więc nie wolno dzielić 3 przez 6.`
        : `Suma prawdopodobieństw wszystkich wyników to 1, więc P(6) = 1 − (${t.map((x) => dz(p(x))).join(' + ')}) = ${dz(p(szosta))}. Wyniki nie są jednakowo prawdopodobne, więc nie wolno przyjąć 1/6.`,
      { ujemne: false });
  }
  // koło fortuny: prawdopodobieństwo proporcjonalne do kąta wycinka
  const katy = los.wybierz([[180, 90, 90], [120, 120, 60, 60], [90, 90, 90, 60, 30], [180, 120, 60], [150, 120, 90], [200, 100, 60]]);
  const KOL = ['czerwony', 'niebieski', 'zielony', 'żółty', 'biały'];
  const i = los.calkowita(0, katy.length - 1);
  const w = u(katy[i], 360);
  return ulamek(los, id(...katy, i), `Koło fortuny jest podzielone na sektory o kątach środkowych: ${katy.map((k, j) => `${KOL[j]} – ${k}°`).join(', ')}. Wskazówka zatrzymuje się losowo, a szansa zatrzymania w sektorze jest proporcjonalna do jego kąta. Ile wynosi prawdopodobieństwo zatrzymania wskazówki na sektorze ${KOL[i]}m?`, w,
  [u(1, katy.length), u(katy[i], 180), u(360 - katy[i], 360), u(katy[i], 100)],
  `Sektory nie są jednakowe, więc nie wolno dzielić 1 przez liczbę sektorów. Cały kąt to 360°, a sektor ${KOL[i]} ma ${katy[i]}°. Prawdopodobieństwo: ${katy[i]}/360${w.mianownik === 360n ? '' : `, czyli ${w}`}.`, Number(w.mianownik));
});

export default [wyniki, obliczanie, rozumowanie];
