// Klasa VI – liczby naturalne: zapis słowny i cyfrowy, działania pisemne
// i wygodne sposoby obliczeń, liczebność zbiorów.

import { generator, lb, trzy, formy, rozne, rosnaco, zJednostka } from './pomoc.js';
import { cyframi } from './liczby.js';
import { zTalii } from './talia5.js';

const g = (nazwa, typy, zbuduj) => generator(`kl6.liczby.${nazwa}`, 'liczby', `kl6.${nazwa}`, zTalii(typy, zbuduj));
const zakres = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

// --- Zapis i odczytywanie liczb wielocyfrowych ---

const JEDNOSCI = ['', 'jeden', 'dwa', 'trzy', 'cztery', 'pięć', 'sześć', 'siedem', 'osiem', 'dziewięć'];
const NASCIE = ['dziesięć', 'jedenaście', 'dwanaście', 'trzynaście', 'czternaście', 'piętnaście', 'szesnaście', 'siedemnaście', 'osiemnaście', 'dziewiętnaście'];
const DZIESIATKI = ['', '', 'dwadzieścia', 'trzydzieści', 'czterdzieści', 'pięćdziesiąt', 'sześćdziesiąt', 'siedemdziesiąt', 'osiemdziesiąt', 'dziewięćdziesiąt'];
const SETKI = ['', 'sto', 'dwieście', 'trzysta', 'czterysta', 'pięćset', 'sześćset', 'siedemset', 'osiemset', 'dziewięćset'];
const RZEDY = [null, ['tysiąc', 'tysiące', 'tysięcy'], ['milion', 'miliony', 'milionów'], ['miliard', 'miliardy', 'miliardów']];

function trojka(n) {
  const d = n % 100;
  const reszta = d >= 10 && d < 20 ? [NASCIE[d - 10]] : [DZIESIATKI[Math.floor(d / 10)], JEDNOSCI[d % 10]];
  return [SETKI[Math.floor(n / 100)], ...reszta].filter(Boolean).join(' ');
}

// Grupy po trzy cyfry, od najwyższej.
const grupy = (n) => {
  const t = [];
  for (let r = n; r > 0; r = Math.floor(r / 1000)) t.unshift(r % 1000);
  return t;
};

// Liczebnik główny dla 0 < n < 10^12.
export function slownie(n) {
  const t = grupy(n);
  return t.map((x, i) => {
    const rzad = t.length - 1 - i;
    if (x === 0) return '';
    if (rzad === 0) return trojka(x);
    return `${x === 1 ? '' : `${trojka(x)} `}${formy(x, ...RZEDY[rzad])}`;
  }).filter(Boolean).join(' ');
}

const zGrup = (t) => t.reduce((s, x) => s * 1000 + x, 0);

// Poziom 1: tysiące; 2: miliony; 3: miliardy. Na wyższych poziomach liczba ma "puste" miejsca.
function duzaLiczba(los, poziom) {
  const mala = () => los.wybierz([los.calkowita(1, 9), los.calkowita(10, 99), los.calkowita(101, 999), 10 * los.calkowita(10, 99)]);
  if (poziom === 1) return zGrup([los.calkowita(1, 999), los.calkowita(1, 999)]);
  if (poziom === 2) return zGrup([los.calkowita(1, 99), mala(), los.calkowita(0, 99)]);
  const t = [los.calkowita(1, 99), mala(), mala(), mala()];
  t[los.calkowita(1, 3)] = 0;
  return zGrup(t);
}

// Typowe pomyłki przy zapisie: przesunięte zera, zamienione lub pominięte grupy.
function przekrecone(los, n) {
  const t = grupy(n);
  const wynik = new Set();
  const zmien = (i, x) => {
    const kopia = [...t];
    kopia[i] = x;
    wynik.add(zGrup(kopia));
  };
  t.forEach((x, i) => {
    if (x > 0 && x < 100) zmien(i, x * 10);
    if (x % 10 === 0 && x > 0) zmien(i, x / 10);
    const s = String(x).padStart(3, '0');
    zmien(i, Number(s[0] + s[2] + s[1]));
    zmien(i, Number(s[1] + s[0] + s[2]));
  });
  // Grupy dopisane bez zer uzupełniających.
  wynik.add(Number(t.filter(Boolean).join('')));
  wynik.add(n + 1000);
  wynik.add(n + 100);
  wynik.add(n + 10);
  wynik.add(zGrup([...t].reverse()));
  wynik.delete(n);
  wynik.delete(0);
  return los.tasuj([...wynik].filter((x) => x < 1e12)).slice(0, 3);
}

// Nazwy rzędów w dopełniaczu, od jedności.
const RZAD = ['jedności', 'dziesiątek', 'setek', 'tysięcy', 'dziesiątek tysięcy', 'setek tysięcy', 'milionów', 'dziesiątek milionów', 'setek milionów', 'miliardów', 'dziesiątek miliardów'];

const zapisLiczb = g('zapis-liczb', [['cyframi', 'slowami', 'wartosc'], ['slowami', 'wartosc', 'grupy'], ['cyframi', 'grupy', 'rzad']], (los, poziom, typ) => {
  const n = duzaLiczba(los, poziom);
  const opisGrup = () => {
    const t = grupy(n);
    return t.map((x, i) => `${String(x).padStart(i ? 3 : 1, '0')}${i < t.length - 1 ? ` (${['tysiące', 'miliony', 'miliardy'][t.length - 2 - i]})` : ' (jedności)'}`).join(', ');
  };
  if (typ === 'cyframi') {
    return {
      klucz: `kl6.zapis-liczb:cyframi:${n}`,
      tresc: `Zapisz cyframi liczbę: ${slownie(n)}.`,
      poprawna: lb(n),
      dystraktory: przekrecone(los, n).map(lb),
      omowienie: `Zapisujemy grupy po trzy cyfry, a brakujące miejsca uzupełniamy zerami: ${opisGrup()}. Odpowiedź: ${lb(n)}.`,
    };
  }
  if (typ === 'slowami') {
    return {
      klucz: `kl6.zapis-liczb:slowami:${n}`,
      tresc: `Który zapis słowny oznacza liczbę ${lb(n)}?`,
      poprawna: slownie(n),
      dystraktory: przekrecone(los, n).map(slownie),
      omowienie: `Czytamy grupami po trzy cyfry od lewej strony: ${opisGrup()}. Odpowiedź: ${slownie(n)}.`,
    };
  }
  if (typ === 'grupy') {
    const t = grupy(n);
    const nazwy = ['miliardów', 'milionów', 'tysięcy', 'jedności'].slice(-t.length);
    const opis = t.map((x, i) => `w grupie ${nazwy[i]} ${x}`);
    return {
      klucz: `kl6.zapis-liczb:grupy:${n}`,
      tresc: `Która liczba ma ${opis.slice(0, -1).join(', ')}, a ${opis.at(-1)}?`,
      poprawna: lb(n),
      dystraktory: przekrecone(los, n).map(lb),
      omowienie: `Każda grupa po prawej stronie pierwszej ma dokładnie trzy miejsca, więc brakujące uzupełniamy zerami: ${opisGrup()}. Odpowiedź: ${lb(n)}.`,
    };
  }
  const s = String(n);
  if (typ === 'rzad') {
    const k = los.calkowita(1, s.length - 1);
    const w = Number(s[s.length - 1 - k]);
    return {
      klucz: `kl6.zapis-liczb:rzad:${n}:${k}`,
      tresc: `Która cyfra stoi w rzędzie ${RZAD[k]} w liczbie ${lb(n)}?`,
      poprawna: String(w),
      dystraktory: trzy(los, w, [Number(s[s.length - k]), Number(s[s.length - 2 - k] ?? 0), ...[...s].map(Number)], String, { min: 0, dobre: (x) => x <= 9 }),
      omowienie: `Od prawej strony stoją kolejno jedności, dziesiątki i setki, potem tak samo tysiące, miliony i miliardy. Rząd ${RZAD[k]} to ${k + 1}. miejsce od prawej, a stoi tam cyfra ${w}. Odpowiedź: ${w}.`,
    };
  }
  // Cyfra różna od zera, występująca w liczbie tylko raz.
  const pojedyncze = [...s].map((c, i) => [Number(c), s.length - 1 - i]).filter(([c]) => c && s.indexOf(c) === s.lastIndexOf(c));
  if (!pojedyncze.length) return null;
  const [c, k] = los.wybierz(pojedyncze);
  const w = c * 10 ** k;
  const inne = [...new Set([c, c * 10 ** (k + 1), c * 10 ** (k + 2), k ? c * 10 ** (k - 1) : c * 1000, k > 1 ? c * 10 ** (k - 2) : c * 10000])].filter((x) => x !== w);
  return {
    klucz: `kl6.zapis-liczb:wartosc:${n}:${c}`,
    tresc: `Jaką wartość ma cyfra ${c} w liczbie ${lb(n)}?`,
    poprawna: lb(w),
    dystraktory: los.tasuj(inne).slice(0, 3).map(lb),
    omowienie: k === 0
      ? `Cyfra ${c} stoi na końcu liczby, czyli w rzędzie jedności, więc jej wartość to ${c}. Odpowiedź: ${lb(w)}.`
      : `Po prawej stronie cyfry ${c} ${formy(k, 'stoi', 'stoją', 'stoi')} jeszcze ${k} ${formy(k, 'cyfra', 'cyfry', 'cyfr')}, więc jej wartość to ${c} · ${lb(10 ** k)} = ${lb(w)}. Odpowiedź: ${lb(w)}.`,
  };
});

// --- Działania pisemne i wygodne sposoby obliczeń ---

const KOLUMNY = ['jedności', 'dziesiątki', 'setki', 'tysiące', 'dziesiątki tysięcy', 'setki tysięcy', 'miliony'];

// Opis działania pisemnego kolumna po kolumnie, z przeniesieniami i pożyczkami.
function kolumny(a, b, znak) {
  const [x, y] = [String(a), String(b)];
  const n = Math.max(x.length, y.length);
  let dalej = 0;
  return zakres(0, n - 1).map((i) => {
    const c = Number(x[x.length - 1 - i] ?? 0);
    const d = Number(y[y.length - 1 - i] ?? 0);
    if (znak === '+') {
      const suma = c + d + dalej;
      const skladniki = `${c} + ${d}${dalej ? ` + ${dalej}` : ''}`;
      dalej = Math.floor(suma / 10);
      return `${KOLUMNY[i]}: ${skladniki} = ${suma}${dalej && i < n - 1 ? `, piszemy ${suma % 10}, 1 przenosimy` : ''}`;
    }
    const pozyczone = dalej;
    const zostalo = c - pozyczone;
    dalej = zostalo < d ? 1 : 0;
    const gora = zostalo + 10 * dalej;
    const wynik = `${gora} − ${d} = ${gora - d}`;
    // W zerze nie ma czego oddać, więc najpierw samo pożycza z wyższego rzędu.
    if (zostalo < 0) return `${KOLUMNY[i]}: było 0, a 1 trzeba oddać niższemu rzędowi, więc pożyczamy z wyższego: 10 − 1 = 9, potem ${wynik}`;
    const oddane = pozyczone ? `było ${c}, 1 pożyczyliśmy niższemu rzędowi, zostało ${c} − 1 = ${zostalo}; ` : '';
    const pozyczka = dalej ? `${zostalo} to mniej niż ${d}, więc pożyczamy 1 z wyższego rzędu: ${zostalo} + 10 = ${gora}; ` : '';
    return `${KOLUMNY[i]}: ${oddane}${pozyczka}${wynik}`;
  }).join('; ');
}

const PAKIETY = [
  [['piłkę', 'piłki', 'piłek'], ['skakankę', 'skakanki', 'skakanek']],
  [['mapę', 'mapy', 'map'], ['globus', 'globusy', 'globusów']],
  [['krzesło', 'krzesła', 'krzeseł'], ['lampę', 'lampy', 'lamp']],
];

const dzialaniaPisemne = g('dzialania-pisemne', [['pisemne', 'luka', 'wygodnie'], ['pisemne', 'wygodnie', 'zapis', 'zakupy'], ['luka', 'wygodnie', 'zapis', 'zakupy']], (los, poziom, typ) => {
  const [min, max] = [[100, 999], [1000, 9999], [10000, 99999]][poziom - 1];

  if (typ === 'pisemne' || typ === 'luka') {
    const znak = los.wybierz(['+', '−']);
    let a = los.calkowita(min, max);
    let b = los.calkowita(min, max);
    if (znak === '−') {
      if (a === b) a += 1;
      [b, a] = rosnaco([a, b]);
    }
    const w = znak === '+' ? a + b : a - b;
    if (typ === 'pisemne') {
      const bezPrzeniesien = cyframi(a, b, znak === '+' ? (x, y) => (x + y) % 10 : (x, y) => Math.abs(x - y));
      return {
        klucz: `kl6.dzialania-pisemne:pisemne:${znak}:${znak === '+' ? rosnaco([a, b]) : [a, b]}`,
        tresc: `Oblicz sposobem pisemnym: ${lb(a)} ${znak} ${lb(b)}.`,
        poprawna: lb(w),
        dystraktory: trzy(los, w, [bezPrzeniesien, w + 10, w - 10, w + 100, w - 100], lb),
        omowienie: `Liczymy od prawej – ${kolumny(a, b, znak)}. Wynik: ${lb(w)}.`,
      };
    }
    const s = String(a);
    const i = los.calkowita(1, s.length - 1);
    const cyfra = Number(s[i]);
    const wzor = `${s.slice(0, i)}□${s.slice(i + 1)}`;
    const odwrotnie = znak === '+' ? `${lb(w)} − ${lb(b)}` : `${lb(w)} + ${lb(b)}`;
    return {
      klucz: `kl6.dzialania-pisemne:luka:${znak}:${wzor}:${b}:${w}`,
      tresc: `Jaką cyfrę trzeba wstawić w miejsce □, aby równość była prawdziwa: ${wzor} ${znak} ${lb(b)} = ${lb(w)}?`,
      poprawna: String(cyfra),
      // Błąd: pominięte przeniesienie albo pożyczka.
      dystraktory: trzy(los, cyfra, [(cyfra + 1) % 10, (cyfra + 9) % 10, (cyfra + 5) % 10], String, { min: 0, dobre: (x) => x <= 9 }),
      omowienie: `Działanie odwrotne daje brakującą liczbę: ${odwrotnie} = ${lb(a)}. W miejscu □ stoi więc cyfra ${cyfra}. Odpowiedź: ${cyfra}.`,
    };
  }

  if (typ === 'wygodnie') {
    if (poziom === 1) {
      const [p, q] = los.wybierz([[25, 4], [50, 2], [5, 20]]);
      const n = los.calkowita(11, 99);
      const w = p * q * n;
      return {
        klucz: `kl6.dzialania-pisemne:wygodnie:${p}·${q}·${n}`,
        tresc: `Oblicz wygodnym sposobem: ${p} · ${n} · ${q}.`,
        poprawna: lb(w),
        dystraktory: trzy(los, w, [(p + q) * n, p * n + q, w / 10, w + 100], lb, { krok: 100 }),
        omowienie: `Z przemienności mnożenia najpierw liczymy ${p} · ${q} = ${p * q}. Potem ${p * q} · ${n} = ${lb(w)}. Odpowiedź: ${lb(w)}.`,
      };
    }
    if (poziom === 2) {
      const k = los.calkowita(6, 49);
      const a = los.calkowita(11, 89);
      const b = 100 - a;
      const w = 100 * k;
      return {
        klucz: `kl6.dzialania-pisemne:wygodnie:${rosnaco([a, b])}·${k}`,
        tresc: `Oblicz wygodnym sposobem: ${a} · ${k} + ${b} · ${k}.`,
        poprawna: lb(w),
        dystraktory: trzy(los, w, [100 * k * 2, a * k + b, w - k, w + k], lb, { krok: 100 }),
        omowienie: `Wspólny czynnik ${k} zapisujemy raz (rozdzielność): (${a} + ${b}) · ${k} = 100 · ${k} = ${lb(w)}. Odpowiedź: ${lb(w)}.`,
      };
    }
    const n = los.calkowita(23, 98);
    const a = los.wybierz([99, 101, 98, 102]);
    const r = a - 100;
    const w = a * n;
    const znak = r < 0 ? '−' : '+';
    return {
      klucz: `kl6.dzialania-pisemne:wygodnie:${a}·${n}`,
      tresc: `Oblicz wygodnym sposobem: ${a} · ${n}.`,
      poprawna: lb(w),
      // Błąd: poprawka o 1 lub 2 zamiast o tyle razy drugi czynnik.
      dystraktory: trzy(los, w, [100 * n + r, 100 * n - r * n, w + 100, w - 100], lb, { krok: n }),
      omowienie: `${a} = 100 ${znak} ${Math.abs(r)}, więc ${a} · ${n} = 100 · ${n} ${znak} ${Math.abs(r)} · ${n} = ${lb(100 * n)} ${znak} ${Math.abs(r) * n} = ${lb(w)}. Odpowiedź: ${lb(w)}.`,
    };
  }

  if (typ === 'zapis') {
    const r = los.wybierz(poziom === 2 ? [-1, 1] : [-3, -2, 2, 3]);
    const a = (poziom === 2 ? 100 : los.wybierz([100, 200, 1000])) + r;
    const baza = a - r;
    const d = Math.abs(r);
    // Przy a = d · n dystraktor "baza · n ± a" miałby tę samą wartość co poprawna odpowiedź.
    let n;
    do n = los.calkowita(12, 89);
    while (d * n === a);
    const znak = r < 0 ? '−' : '+';
    const dobra = `${baza} · ${n} ${znak} ${d === 1 ? n : `${d} · ${n}`}`;
    const zle = [
      `${baza} · ${n} ${znak} ${d}`,
      `${baza} · ${n} ${r < 0 ? '+' : '−'} ${d === 1 ? n : `${d} · ${n}`}`,
      `${baza} · ${n} ${znak} ${a}`,
    ];
    return {
      klucz: `kl6.dzialania-pisemne:zapis:${a}·${n}`,
      tresc: `Które wyrażenie ma tę samą wartość co ${a} · ${n} i pozwala wygodnie ją obliczyć?`,
      poprawna: dobra,
      dystraktory: zle,
      omowienie: `${a} = ${baza} ${znak} ${d}. Z rozdzielności mnożenia każdy z tych składników mnożymy przez ${n}. Odpowiedź: ${dobra}.`,
    };
  }

  // Zakupy w kilku krokach: dwa iloczyny, suma, a na poziomie 3 także reszta i podział.
  const [rzecz1, rzecz2] = los.wybierz(PAKIETY);
  const n = los.calkowita(12, 36);
  const m = los.calkowita(5, 24);
  const c = los.calkowita(15, 85);
  const d = los.calkowita(8, 45);
  const razem = n * c + m * d;
  const zakup = `Szkoła kupiła ${n} ${formy(n, ...rzecz1)} po ${c} zł i ${m} ${formy(m, ...rzecz2)} po ${d} zł.`;
  const kroki = `Pierwszy zakup: ${n} · ${c} = ${lb(n * c)} zł. Drugi zakup: ${m} · ${d} = ${lb(m * d)} zł. Razem ${lb(n * c)} + ${lb(m * d)} = ${lb(razem)} zł.`;
  const format = (x) => zJednostka(x, 'zł');
  if (poziom === 2) {
    return {
      klucz: `kl6.dzialania-pisemne:zakupy:${n}·${c}+${m}·${d}`,
      tresc: `${zakup} Ile zapłaciła razem?`,
      poprawna: format(razem),
      dystraktory: trzy(los, razem, [(n + m) * (c + d), n * d + m * c, n * c + d, razem + 100, razem - 10], format),
      omowienie: `${kroki} Odpowiedź: ${lb(razem)} zł.`,
    };
  }
  const raty = los.wybierz([3, 4, 5, 6]);
  const rata = los.calkowita(Math.ceil(razem / (2 * raty)), Math.floor((razem - 1) / raty));
  const wplata = razem - raty * rata;
  return {
    klucz: `kl6.dzialania-pisemne:zakupy:${n}·${c}+${m}·${d}:${wplata}:${raty}`,
    tresc: `${zakup} Od razu wpłaciła ${lb(wplata)} zł, a resztę rozłożyła na ${raty} ${formy(raty, 'ratę', 'równe raty', 'równych rat')}. Ile wynosi jedna rata?`,
    poprawna: format(rata),
    dystraktory: trzy(los, rata, [Math.round(razem / raty), razem - wplata, Math.round((n * c - wplata) / raty), rata + 10, rata - 10], format),
    omowienie: `${kroki} Po wpłacie zostało ${lb(razem)} − ${lb(wplata)} = ${lb(razem - wplata)} zł. Jedna rata: ${lb(razem - wplata)} : ${raty} = ${rata} zł. Odpowiedź: ${rata} zł.`,
  };
});

// --- Liczebność zbiorów liczb ---

const DWUCYFROWE = zakres(10, 99);
const cyfraD = (x) => Math.floor(x / 10);

const liczebnoscZbiorow = g('liczebnosc-zbiorow', [['miedzy', 'od-do', 'parzyste'], ['miedzy', 'parzyste', 'wielokrotnosci'], ['suma-cyfr', 'cyfry', 'jedna-z-dwoch']], (los, poziom, typ) => {
  const odpowiedz = (klucz, tresc, w, bledy, opis) => ({
    klucz: `kl6.liczebnosc-zbiorow:${klucz}`,
    tresc,
    poprawna: w,
    dystraktory: trzy(los, w, bledy, String),
    omowienie: `${opis} Odpowiedź: ${w}.`,
  });
  if (typ === 'miedzy' || typ === 'od-do') {
    const a = los.calkowita(...(poziom === 1 ? [3, 30] : [40, 400]));
    const b = a + los.calkowita(...(poziom === 1 ? [6, 25] : [30, 250]));
    if (typ === 'od-do') {
      const w = b - a + 1;
      return odpowiedz(`od-do:${a}:${b}`, `Ile jest liczb naturalnych od ${a} do ${b}, licząc obie te liczby?`, w, [b - a, w - 2, w + 1],
        `Od różnicy trzeba dodać jeszcze 1, bo liczymy oba końce: ${b} − ${a} + 1 = ${w}.`);
    }
    const w = b - a - 1;
    return odpowiedz(`miedzy:${a}:${b}`, `Ile jest liczb naturalnych większych od ${a} i mniejszych od ${b}?`, w, [b - a, w + 2, w - 1],
      `Liczby ${a} i ${b} nie należą do zbioru. Liczymy ${b} − ${a} − 1 = ${w}.`);
  }
  if (typ === 'parzyste') {
    const parzyste = los.liczba() < 0.5;
    const a = los.calkowita(...(poziom === 1 ? [10, 60] : [100, 600]));
    const b = a + los.calkowita(...(poziom === 1 ? [9, 30] : [30, 120]));
    const zbior = zakres(a + 1, b - 1).filter((x) => (x % 2 === 0) === parzyste);
    const w = zbior.length;
    const nazwa = parzyste ? 'parzystych' : 'nieparzystych';
    return odpowiedz(`parzyste:${nazwa}:${a}:${b}`, `Ile jest liczb ${nazwa} większych od ${a} i mniejszych od ${b}?`, w, [b - a - 1, w + 1, w - 1, b - a],
      `Pierwsza z tych liczb to ${zbior[0]}, a ostatnia to ${zbior.at(-1)}. Kolejne różnią się o 2, więc jest ich (${zbior.at(-1)} − ${zbior[0]}) : 2 + 1 = ${w}.`);
  }
  if (typ === 'wielokrotnosci') {
    const k = los.calkowita(3, 25);
    const zbior = DWUCYFROWE.filter((x) => x % k === 0);
    const w = zbior.length;
    const [p, q] = [zbior[0] / k, zbior.at(-1) / k];
    return odpowiedz(`wielokrotnosci:${k}`, `Ile jest liczb dwucyfrowych podzielnych przez ${k}?`, w, [Math.floor(99 / k), q - p, w + 1, w + 2],
      `Najmniejsza z nich to ${zbior[0]} = ${p} · ${k}, a największa to ${zbior.at(-1)} = ${q} · ${k}. Liczba mnożników od ${p} do ${q} to ${q} − ${p} + 1 = ${w}.`);
  }
  if (typ === 'suma-cyfr') {
    const s = los.calkowita(2, 17);
    const zbior = DWUCYFROWE.filter((x) => cyfraD(x) + (x % 10) === s);
    const w = zbior.length;
    return odpowiedz(`suma-cyfr:${s}`, `Ile jest liczb dwucyfrowych, których suma cyfr jest równa ${s}?`, w, [s + 1, w - 1, w + 1, s],
      `Wypisujemy je według cyfry dziesiątek: ${zbior.join(', ')}. Cyfra dziesiątek nie może być zerem.`);
  }
  if (typ === 'cyfry') {
    const ile = los.calkowita(3, 4);
    const trzycyfrowe = los.liczba() < 0.5;
    const zZerem = los.liczba() < 0.5;
    const cyfry = rosnaco([...(zZerem ? [0] : []), ...rozne(ile - (zZerem ? 1 : 0), () => los.calkowita(1, 9))]);
    const pierwsze = cyfry.filter((c) => c !== 0).length;
    const w = pierwsze * ile ** (trzycyfrowe ? 2 : 1);
    const czynniki = [pierwsze, ...Array(trzycyfrowe ? 2 : 1).fill(ile)];
    return odpowiedz(`cyfry:${trzycyfrowe ? 3 : 2}:${cyfry}`, `Ile liczb ${trzycyfrowe ? 'trzycyfrowych' : 'dwucyfrowych'} można zapisać, używając tylko cyfr ${cyfry.join(', ')}? Cyfry mogą się powtarzać.`, w,
      [ile ** (trzycyfrowe ? 3 : 2), pierwsze * (ile - 1) * (trzycyfrowe ? ile - 2 : 1), w - ile, w + ile, ile * (trzycyfrowe ? 3 : 2)],
      `${zZerem ? 'Zero nie może stać na pierwszym miejscu. ' : ''}Na pierwszym miejscu możliwości jest ${pierwsze}, a na każdym następnym ${ile}, więc liczb jest ${czynniki.join(' · ')} = ${w}.`);
  }
  const [a, b] = los.wybierz([[2, 3], [2, 5], [2, 7], [3, 4], [3, 5], [3, 7], [3, 8], [4, 5], [4, 6], [4, 10], [5, 6], [5, 7], [6, 8], [6, 9], [6, 10], [8, 12]]);
  const [za, zb] = [a, b].map((k) => DWUCYFROWE.filter((x) => x % k === 0).length);
  const w = DWUCYFROWE.filter((x) => x % a === 0 && x % b !== 0).length;
  return odpowiedz(`jedna-z-dwoch:${a}:${b}`, `Ile jest liczb dwucyfrowych podzielnych przez ${a}, ale niepodzielnych przez ${b}?`, w, [za, za - zb, zb, w + 1, w - 1],
    `Liczb dwucyfrowych podzielnych przez ${a} jest ${za}. Spośród nich przez ${b} dzielą się: ${DWUCYFROWE.filter((x) => x % a === 0 && x % b === 0).join(', ')}. Odejmujemy je: ${za} − ${za - w} = ${w}.`);
});

export default [zapisLiczb, dzialaniaPisemne, liczebnoscZbiorow];
