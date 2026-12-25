// Klasa IV – figury płaskie i prostopadłościany (bez rysowania i konstrukcji).

import { generator, lb, formy, trzy, trzyZPuli, zJednostka, rosnaco } from './pomoc.js';
import { BRYLY_DO_ROZPOZNANIA, wierzcholki } from './rysunki.js';

const g = (nazwa, generuj) => generator(`kl4.figury.${nazwa}`, 'figury', `kl4.${nazwa}`, generuj);

// Bez określenia "wypukły", które obejmuje kilka z poniższych rodzajów.
const KATY = ['ostry', 'prosty', 'rozwarty', 'półpełny', 'wklęsły', 'pełny'];
const REGULY = {
  ostry: 'Kąt ostry ma mniej niż 90°',
  prosty: 'Kąt prosty ma dokładnie 90°',
  rozwarty: 'Kąt rozwarty ma więcej niż 90° i mniej niż 180°',
  półpełny: 'Kąt półpełny ma dokładnie 180°',
  wklęsły: 'Kąt wklęsły ma więcej niż 180° i mniej niż 360°',
  pełny: 'Kąt pełny ma dokładnie 360°',
};
const MIARY = {
  ostry: [1, 89], prosty: [90, 90], rozwarty: [91, 179], półpełny: [180, 180], wklęsły: [181, 359], pełny: [360, 360],
};

const rodzajKata = (s) => KATY.find((k) => s >= MIARY[k][0] && s <= MIARY[k][1]);
const stopnie = (x) => ({ tekst: `${x}°`, wartosc: x });

// Pytania o rodzaj kąta: błędne odpowiedzi to rodzaje zbliżone do poprawnego.
function oRodzaj(los, poziom, klucz, tresc, s, obliczenie = '') {
  const dobra = rodzajKata(s);
  const i = KATY.indexOf(dobra);
  const bliskie = poziom === 1 ? KATY.slice(0, 4) : KATY.filter((_, j) => Math.abs(i - j) <= 3);
  return {
    klucz: `kl4.katy:${klucz}`,
    tresc,
    poprawna: dobra,
    dystraktory: trzyZPuli(los, dobra, bliskie),
    omowienie: `${obliczenie}${REGULY[dobra]}. Dlatego kąt ${s}° to kąt ${dobra}.`,
  };
}

// Losuje rodzaj (każdy tak samo często), a potem miarę tego rodzaju.
function losujMiare(los, poziom) {
  const dobra = los.wybierz(KATY.slice(0, [4, 6, 5][poziom - 1]));
  let [min, max] = MIARY[dobra];
  // Poziom 1: miary dalekie od granic. Poziomy 2–3 obejmują także graniczne.
  if (poziom === 1 && min !== max) [min, max] = dobra === 'ostry' ? [10, 70] : [110, 170];
  return los.calkowita(min, max);
}

const FORMY_KATOW = {
  miara(los, poziom) {
    const s = losujMiare(los, poziom);
    return oRodzaj(los, poziom, `${s}`, `Kąt ma miarę ${s}°. Jaki to kąt?`, s);
  },
  // Odwrotnie: dany jest rodzaj, trzeba wskazać miarę.
  wybor(los, poziom) {
    const rodzaje = KATY.slice(0, poziom === 1 ? 4 : 6);
    const dobry = los.wybierz(rodzaje);
    const miaraZ = (k) => los.calkowita(...MIARY[k]);
    const s = miaraZ(dobry);
    const inne = trzyZPuli(los, dobry, rodzaje).map(miaraZ);
    const miary = los.tasuj([s, ...inne]);
    return {
      klucz: `kl4.katy:wybor:${dobry}:${rosnaco(miary)}`,
      tresc: `Dane są miary: ${miary.map((x) => `${x}°`).join('; ')}. Która z nich jest miarą kąta o nazwie „kąt ${dobry}”?`,
      poprawna: stopnie(s),
      dystraktory: inne.map(stopnie),
      omowienie: `${REGULY[dobry]}. Spośród podanych miar pasuje tylko ${s}°.`,
    };
  },
  // Wskazówki o pełnej godzinie: między sąsiednimi liczbami na tarczy jest 30°.
  zegar(los, poziom) {
    const h = los.calkowita(1, 11);
    const odstep = Math.min(h, 12 - h);
    const wiekszy = poziom > 1 && odstep !== 6 && los.liczba() < 0.5;
    const s = wiekszy ? 360 - 30 * odstep : 30 * odstep;
    const ktory = odstep === 6 ? 'każdy z nich' : `${wiekszy ? 'większy' : 'mniejszy'} z nich`;
    const rachunek = wiekszy ? `, więc większy kąt ma 360° − ${30 * odstep}° = ${s}°` : `, czyli ${s}°`;
    return oRodzaj(
      los,
      poziom,
      `zegar:${wiekszy ? 'wiekszy' : 'mniejszy'}:${odstep}`,
      `O godzinie ${h}:00 wskazówki zegara tworzą dwa kąty. Jakim kątem jest ${ktory}?`,
      s,
      `Tarcza to kąt pełny podzielony na 12 równych części po 30°. Między wskazówkami jest takich części ${odstep}${rachunek}. `,
    );
  },
  // Ile kątów z listy jest danego rodzaju.
  lista(los, poziom) {
    const szukany = los.wybierz(['ostry', 'rozwarty', 'wklęsły']);
    const ile = los.calkowita(1, 4);
    const razem = poziom === 3 ? 6 : 5;
    const miary = new Set();
    while (miary.size < ile) miary.add(los.calkowita(...MIARY[szukany]));
    while (miary.size < razem) {
      // Także 90° i 180°, które łatwo pomylić z sąsiednimi rodzajami.
      const x = los.liczba() < 0.3 ? los.wybierz([90, 180]) : los.calkowita(1, 359);
      if (rodzajKata(x) !== szukany) miary.add(x);
    }
    const lista = los.tasuj([...miary]);
    const pasujace = lista.filter((x) => rodzajKata(x) === szukany).map((x) => `${x}°`);
    return {
      klucz: `kl4.katy:lista:${szukany}:${rosnaco(lista)}`,
      tresc: `Dane są kąty o miarach: ${lista.map((x) => `${x}°`).join('; ')}. Ile z nich to kąty o nazwie „kąt ${szukany}”?`,
      poprawna: ile,
      dystraktory: trzyZPuli(los, ile, [1, 2, 3, 4]),
      omowienie: `${REGULY[szukany]}. Pasują: ${pasujace.join(', ')}. Odpowiedź: ${ile}.`,
    };
  },
  // Porównanie z kątem prostym, półpełnym albo pełnym.
  brakuje(los) {
    const [nazwa, cel] = los.wybierz([['prostego', 90], ['półpełnego', 180], ['pełnego', 360]]);
    const s = los.calkowita(5, cel - 5);
    const w = cel - s;
    return {
      klucz: `kl4.katy:brakuje:${cel}:${s}`,
      tresc: `O ile stopni kąt o mierze ${s}° jest mniejszy od kąta ${nazwa}?`,
      poprawna: stopnie(w),
      dystraktory: trzy(los, w, [Math.abs(90 - s), Math.abs(180 - s), 360 - s, w + 10, w - 10, cel + s], stopnie),
      omowienie: `Miara kąta ${nazwa} to ${cel}°, więc ${cel}° − ${s}° = ${w}°. Odpowiedź: ${w}°.`,
    };
  },
  // Kąt podzielony na dwie części: rodzaj tej drugiej.
  podzial(los, poziom) {
    const [nazwa, cel] = los.wybierz([['półpełny', 180], ['pełny', 360]]);
    const a = los.calkowita(10, cel - 10);
    const s = cel - a;
    return oRodzaj(los, poziom, `podzial:${cel}:${a}`, `Kąt ${nazwa} podzielono na dwa kąty. Jeden z nich ma ${a}°. Jakim kątem jest drugi?`, s, `${cel}° − ${a}° = ${s}°. `);
  },
  // Miarę trzeba najpierw obliczyć.
  obliczenie(los, poziom) {
    const s = losujMiare(los, poziom);
    const dzielniki = [2, 3, 4, 5, 6].filter((k) => s % k === 0);
    const sposob = los.wybierz(['suma', 'roznica', 'razy']);
    if (sposob === 'razy' && dzielniki.length > 0) {
      const k = los.wybierz(dzielniki);
      return oRodzaj(los, poziom, `razy:${k}:${s / k}`, `Miara kąta jest ${k} razy większa niż ${s / k}°. Jaki to kąt?`, s, `${k} · ${s / k}° = ${s}°. `);
    }
    if (sposob === 'suma' && s > 1) {
      const a = los.calkowita(1, s - 1);
      return oRodzaj(los, poziom, `suma:${rosnaco([a, s - a])}`, `Miara kąta jest równa sumie ${a}° i ${s - a}°. Jaki to kąt?`, s, `${a}° + ${s - a}° = ${s}°. `);
    }
    const b = los.calkowita(5, 90);
    return oRodzaj(los, poziom, `roznica:${s + b}:${b}`, `Miara kąta jest o ${b}° mniejsza niż ${s + b}°. Jaki to kąt?`, s, `${s + b}° − ${b}° = ${s}°. `);
  },
};

// Powtórzona nazwa to większa częstość; formy o małej puli są rzadsze.
const KATY_NA_POZIOMIE = [
  ['miara', 'miara', 'wybor', 'wybor', 'wybor', 'zegar'],
  ['miara', 'wybor', 'zegar', 'lista', 'lista', 'brakuje', 'brakuje'],
  ['obliczenie', 'obliczenie', 'podzial', 'podzial', 'lista', 'brakuje', 'zegar'],
];

const katy = g('katy', (los, poziom) => FORMY_KATOW[los.wybierz(KATY_NA_POZIOMIE[poziom - 1])](los, poziom));

// Położenie dwóch prostych: r – równoległe, p – prostopadłe,
// u – przecinają się na ukos, n – nie wiadomo.
const PARA = {
  r: 'równoległe',
  p: 'prostopadłe',
  u: 'przecinają się, ale nie są prostopadłe',
  n: 'nie można tego ustalić',
};
const zdanie = ({ x, y, rel }) => (rel === 'u'
  ? `Prosta ${x} przecina prostą ${y}, ale nie jest do niej prostopadła.`
  : `Prosta ${x} jest ${rel === 'r' ? 'równoległa' : 'prostopadła'} do prostej ${y}.`);
const opisPary = (a, b, stan) => {
  if (stan === 'n') return `położenia prostych ${a} i ${b} nie można ustalić`;
  return `proste ${a} i ${b} ${stan === 'u' ? PARA.u : `są ${PARA[stan]}`}`;
};

// Złożenie położeń: x względem a, potem y względem x.
function zloz(a, b) {
  if (a === 'n' || b === 'n' || (a === 'u' && b === 'u')) return 'n';
  if (a === 'u' || b === 'u') return 'u';
  return a === b ? 'r' : 'p';
}

// Ciąg zdań prowadzący od prostej "start" do prostej "cel" (albo null).
function sciezka(krawedzie, start, cel, skad = null) {
  if (start === cel) return [];
  for (const k of krawedzie) {
    const dalej = k.x === start ? k.y : k.y === start ? k.x : null;
    if (dalej === null || dalej === skad) continue;
    const reszta = sciezka(krawedzie, dalej, cel, start);
    if (reszta) return [{ x: dalej, y: start, rel: k.rel }, ...reszta];
  }
  return null;
}

const polozenie = (krawedzie, a, b) => {
  const droga = sciezka(krawedzie, a, b);
  return droga ? droga.reduce((s, k) => zloz(s, k.rel), 'r') : 'n';
};

// Zapis układu niezależny od liter i kolejności zdań; "cel" jest oznaczony gwiazdką.
function ksztalt(krawedzie, wezel, cel, skad = null) {
  const dzieci = krawedzie
    .filter((k) => k.x === wezel || k.y === wezel)
    .map((k) => [k.x === wezel ? k.y : k.x, k.rel])
    .filter(([w]) => w !== skad)
    .map(([w, rel]) => rel + ksztalt(krawedzie, w, cel, wezel))
    .sort();
  return `${wezel === cel ? '*' : ''}(${dzieci.join('')})`;
}

// Układ widziany z prostej "a", z wyróżnioną prostą "b", oraz proste z nimi niezwiązane.
function widok(krawedzie, nazwy, a, b) {
  const widziane = new Set();
  const zabierz = (w) => {
    const grupa = nazwy.filter((v) => sciezka(krawedzie, w, v));
    grupa.forEach((v) => widziane.add(v));
    return grupa;
  };
  zabierz(a);
  const czesci = [ksztalt(krawedzie, a, b)];
  if (!widziane.has(b)) {
    zabierz(b);
    czesci.push(ksztalt(krawedzie, b, null));
  }
  const pozostale = [];
  for (const w of nazwy) {
    if (!widziane.has(w)) pozostale.push(zabierz(w).map((v) => ksztalt(krawedzie, v, null)).sort()[0]);
  }
  return [...czesci, ...pozostale.sort()].join('|');
}

// Pytanie o parę jest symetryczne.
const kluczUkladu = (krawedzie, nazwy, a, b) => [widok(krawedzie, nazwy, a, b), widok(krawedzie, nazwy, b, a)].sort()[0];

// Każda kolejna prosta jest opisana względem jednej z wcześniejszych
// (poziom 1: poprzedniej), więc dane nigdy nie są sprzeczne.
function losujUklad(los, poziom) {
  const nazwy = 'abcde'.slice(0, [3, 4, los.calkowita(4, 5)][poziom - 1]).split('');
  const krawedzie = nazwy.slice(1).map((x, i) => ({
    x,
    y: poziom === 1 ? nazwy[i] : los.wybierz(nazwy.slice(0, i + 1)),
    rel: los.wybierz(['r', 'p']),
  }));
  return { nazwy, krawedzie };
}

const wszystkiePary = (nazwy) => nazwy.flatMap((a, i) => nazwy.slice(i + 1).map((b) => [a, b]));

function opisProstych(los, poziom, nazwy, krawedzie) {
  const zdania = krawedzie.map(zdanie);
  return `Na kartce narysowano różne proste ${nazwy.slice(0, -1).join(', ')} i ${nazwy.at(-1)}. ${(poziom === 3 ? los.tasuj(zdania) : zdania).join(' ')}`;
}

// Omówienie krok po kroku: położenie kolejnych prostych względem prostej "a".
function objasnij(krawedzie, a, b) {
  const droga = sciezka(krawedzie, a, b);
  if (!droga) return `Żadne zdania nie łączą prostej ${a} z prostą ${b}, więc nie można tego ustalić.`;
  let stan = 'r';
  const kroki = droga.map((k) => {
    stan = zloz(stan, k.rel);
    if (k.y === a) return zdanie(k);
    const powod = stan === 'n' ? 'to drugie przecięcie na ukos, więc' : 'więc';
    return `${zdanie(k).slice(0, -1)}, ${powod} ${opisPary(a, k.x, stan)}.`;
  });
  return `${kroki.join(' ')} Odpowiedź: ${PARA[stan]}.`;
}

const pozostalePary = (dobra) => Object.keys(PARA).filter((k) => k !== dobra).map((k) => PARA[k]);

const FORMY_PROSTYCH = {
  // Położenie pary prostych; każda z czterech odpowiedzi bywa poprawna.
  relacja(los, poziom) {
    const cel = los.wybierz(['r', 'p', 'u', 'n']);
    let nazwy;
    let krawedzie;
    let pary = [];
    while (pary.length === 0) {
      ({ nazwy, krawedzie } = losujUklad(los, poziom));
      const [i, j] = los.tasuj(krawedzie.map((_, k) => k));
      if (cel === 'u') krawedzie[i].rel = 'u';
      if (cel === 'n') {
        // Dwa przecięcia na ukos albo brak zdań łączących dwie części układu.
        if (los.liczba() < 0.5) krawedzie[i].rel = krawedzie[j].rel = 'u';
        else krawedzie = krawedzie.filter((_, k) => k !== i);
      }
      // Para opisana wprost jednym zdaniem byłaby zbyt łatwa.
      pary = wszystkiePary(nazwy).filter(([a, b]) => sciezka(krawedzie, a, b)?.length !== 1 && polozenie(krawedzie, a, b) === cel);
    }
    const [a, b] = los.wybierz(pary);
    return {
      klucz: `kl4.proste:relacja:${kluczUkladu(krawedzie, nazwy, a, b)}`,
      tresc: `${opisProstych(los, poziom, nazwy, krawedzie)} Jakie są względem siebie proste ${a} i ${b}?`,
      poprawna: PARA[cel],
      dystraktory: pozostalePary(cel),
      omowienie: objasnij(krawedzie, a, b),
    };
  },
  // Wskazanie prostej o zadanym położeniu.
  ktora(los, poziom) {
    const rel = los.wybierz(['r', 'p']);
    const zadna = los.liczba() < 0.2;
    let nazwy;
    let krawedzie;
    let a;
    let pasujace = null;
    while (!pasujace) {
      ({ nazwy, krawedzie } = losujUklad(los, Math.max(poziom, 2)));
      a = los.wybierz(nazwy);
      const p = nazwy.filter((x) => x !== a && polozenie(krawedzie, a, x) === rel);
      if (p.length === (zadna ? 0 : 1)) pasujace = p;
    }
    const reszta = nazwy.filter((x) => x !== a);
    const bledne = los.tasuj(reszta.filter((x) => !pasujace.includes(x))).map((x) => `prosta ${x}`);
    const dobra = zadna ? 'żadna z nich' : `prosta ${pasujace[0]}`;
    const slowo = rel === 'r' ? 'równoległa' : 'prostopadła';
    const wszystkie = reszta.map((x) => opisPary(a, x, polozenie(krawedzie, a, x))).join(', ');
    return {
      klucz: `kl4.proste:ktora:${rel}:${zadna ? 'zadna' : kluczUkladu(krawedzie, nazwy, a, pasujace[0])}:${widok(krawedzie, nazwy, a, a)}`,
      tresc: `${opisProstych(los, poziom, nazwy, krawedzie)} Która z pozostałych prostych jest ${slowo} do prostej ${a}?`,
      poprawna: dobra,
      dystraktory: zadna ? bledne.slice(0, 3) : [...bledne.slice(0, 2), 'żadna z nich'],
      omowienie: `Porównujemy każdą prostą z prostą ${a}, idąc po kolejnych zdaniach: ${wszystkie}. Poprawna odpowiedź: ${dobra}.`,
    };
  },
  // Wybór jedynego prawdziwego zdania o układzie.
  zdania(los, poziom) {
    const { nazwy, krawedzie } = losujUklad(los, poziom);
    const pary = los.tasuj(wszystkiePary(nazwy));
    // Prawdziwe zdanie dotyczy pary, której nie opisano wprost.
    const [a, b] = pary.find(([x, y]) => sciezka(krawedzie, x, y).length > 1);
    const stan = polozenie(krawedzie, a, b);
    const zapis = (x, y, r) => `Proste ${x} i ${y} są ${PARA[r]}`;
    const falsz = (x, y) => zapis(x, y, polozenie(krawedzie, x, y) === 'r' ? 'p' : 'r');
    const dobra = zapis(a, b, stan);
    return {
      // Pytanie dotyczy całego układu, więc klucz nie zależy od wybranej pary.
      klucz: `kl4.proste:zdania:${nazwy.map((x) => widok(krawedzie, nazwy, x, x)).sort()[0]}`,
      tresc: `${opisProstych(los, poziom, nazwy, krawedzie)} Które zdanie jest prawdziwe?`,
      poprawna: dobra,
      dystraktory: [falsz(a, b), ...pary.filter(([x, y]) => x !== a || y !== b).slice(0, 2).map(([x, y]) => falsz(x, y))],
      omowienie: `${objasnij(krawedzie, a, b)} Prawdziwe zdanie: ${dobra}.`,
    };
  },
  // Kąt przecięcia albo brak punktu wspólnego.
  przeciecie(los) {
    const stan = los.wybierz(['r', 'p', 'u']);
    const [a, b] = los.tasuj(['a', 'b', 'c', 'd', 'k', 'l']).slice(0, 2).sort();
    const miara = stan === 'p' ? 90 : los.calkowita(2, 17) * 5;
    return {
      // Każdy kąt ostry przecięcia to to samo zadanie.
      klucz: `kl4.proste:przeciecie:${stan}`,
      tresc: stan === 'r'
        ? `Różne proste ${a} i ${b} leżą na kartce i nie przetną się, nawet gdy je dowolnie przedłużymy. Jakie są względem siebie te proste?`
        : `Proste ${a} i ${b} przecinają się i jeden z utworzonych kątów ma ${miara}°. Jakie są względem siebie te proste?`,
      poprawna: PARA[stan],
      dystraktory: pozostalePary(stan),
      omowienie: {
        r: `Różne proste na kartce, które nigdy się nie przecinają, są ${PARA.r}.`,
        p: `Proste przecinające się pod kątem 90° są ${PARA.p}.`,
        u: `Kąt ${miara}° nie jest prosty. Proste ${PARA.u}.`,
      }[stan],
    };
  },
};

const PROSTE_NA_POZIOMIE = [
  ['relacja', 'relacja', 'relacja', 'relacja', 'ktora', 'ktora', 'zdania', 'przeciecie'],
  ['relacja', 'relacja', 'relacja', 'ktora', 'zdania'],
  ['relacja', 'relacja', 'relacja', 'ktora', 'zdania'],
];

const proste = g('proste', (los, poziom) => FORMY_PROSTYCH[los.wybierz(PROSTE_NA_POZIOMIE[poziom - 1])](los, poziom));

const okrag = g('okrag', (los, poziom) => {
  const r = los.calkowita(2, [30, 100, 90][poziom - 1]);
  const naSrednice = poziom === 1 || los.liczba() < 0.5;
  const d = 2 * r;
  if (poziom < 3) {
    const [dane, w] = naSrednice ? [r, d] : [d, r];
    const jako = (x) => zJednostka(x, 'cm');
    return {
      klucz: `kl4.okrag:${naSrednice ? 'srednica' : 'promien'}:${r}`,
      tresc: `${naSrednice ? 'Promień' : 'Średnica'} okręgu ma długość ${dane} cm. Jaką długość ma ${naSrednice ? 'średnica' : 'promień'} tego okręgu?`,
      poprawna: jako(w),
      dystraktory: trzy(los, w, naSrednice ? [r, r + 2, 4 * r, d + 2] : [d, 2 * d, d - 2, r + 2], jako),
      omowienie: naSrednice
        ? `Średnica to dwa promienie: 2 · ${r} = ${d}. Średnica ma ${d} cm.`
        : `Promień to połowa średnicy: ${d} : 2 = ${r}. Promień ma ${r} cm.`,
    };
  }
  // Poziom 3: dodatkowa zamiana jednostek.
  const dane = naSrednice ? r : d;
  const wynikCm = naSrednice ? d : r;
  const w = wynikCm * 10;
  const jako = (x) => zJednostka(x, 'mm');
  return {
    klucz: `kl4.okrag:${naSrednice ? 'srednica' : 'promien'}-mm:${r}`,
    tresc: `${naSrednice ? 'Promień' : 'Średnica'} okręgu ma długość ${dane} cm. Ile milimetrów ma ${naSrednice ? 'średnica' : 'promień'} tego okręgu?`,
    poprawna: jako(w),
    dystraktory: trzy(los, w, [wynikCm, dane * 10, naSrednice ? w * 2 : dane * 20, w * 10], jako),
    omowienie: `${naSrednice ? `Średnica to dwa promienie: 2 · ${r} = ${d}` : `Promień to połowa średnicy: ${d} : 2 = ${r}`} (w cm). 1 cm = 10 mm, więc ${wynikCm} · 10 = ${w}. Odpowiedź: ${w} mm.`,
  };
});

const NAZWY = { 3: 'trójkąt', 4: 'czworokąt', 5: 'pięciokąt', 6: 'sześciokąt', 7: 'siedmiokąt', 8: 'ośmiokąt', 9: 'dziewięciokąt', 10: 'dziesięciokąt' };
const przekatne = (k) => formy(k, 'przekątna', 'przekątne', 'przekątnych');

const sztuki = (k, n) => `${k} ${formy(k, NAZWY[n], `${NAZWY[n]}y`, `${NAZWY[n]}ów`)}`;
const patyczkow = (k) => `${k} ${formy(k, 'patyczek', 'patyczki', 'patyczków')}`;
const dwaRozne = (los) => rosnaco(los.tasuj([3, 4, 5, 6, 7, 8, 9, 10]).slice(0, 2));
const nazwyObok = (los, n) => trzyZPuli(los, NAZWY[n], [-3, -2, -1, 1, 2, 3].map((d) => NAZWY[n + d]).filter(Boolean));
const liczbowe = (klucz, tresc, los, w, bledne, opis) => ({
  klucz: `kl4.wielokaty:${klucz}`,
  tresc,
  poprawna: w,
  dystraktory: trzy(los, w, bledne),
  omowienie: `${opis} Odpowiedź: ${w}.`,
});
const O_PRZEKATNYCH = 'Przekątnej nie poprowadzimy do tego samego wierzchołka ani do dwóch sąsiednich, więc jest ich o 3 mniej niż wierzchołków:';

const FORMY_WIELOKATOW = {
  // Pytania o boki, wierzchołki i kąty to to samo zadanie, stąd wspólny klucz.
  elementy(los) {
    const n = los.calkowita(3, 10);
    const cecha = los.wybierz(['boków', 'wierzchołków', 'kątów wewnętrznych']);
    return liczbowe(`elementy:${n}`, `Ile ${cecha} ma ${NAZWY[n]}?`, los, n, [n - 1, n + 1, n + 2, n - 2],
      `Nazwa „${NAZWY[n]}” mówi, ile figura ma kątów: ${n}. Wielokąt ma tyle samo boków, wierzchołków i kątów wewnętrznych.`);
  },
  // Nazwa figury na podstawie porównania z inną.
  porownanie(los) {
    const k = los.calkowita(1, 4);
    const wiecej = los.liczba() < 0.5;
    const n = wiecej ? los.calkowita(3 + k, 10) : los.calkowita(3, 10 - k);
    const m = wiecej ? n - k : n + k;
    const cecha = los.wybierz([['bok', 'boki', 'boków'], ['wierzchołek', 'wierzchołki', 'wierzchołków']]);
    return {
      klucz: `kl4.wielokaty:porownanie:${m}:${n}`,
      tresc: `Który wielokąt ma o ${k} ${formy(k, ...cecha)} ${wiecej ? 'więcej' : 'mniej'} niż ${NAZWY[m]}?`,
      poprawna: NAZWY[n],
      dystraktory: nazwyObok(los, n),
      omowienie: `Wielokąt ma tyle samo boków i wierzchołków: ${NAZWY[m]} – ${m}. Zatem ${m} ${wiecej ? '+' : '−'} ${k} = ${n}. Szukany wielokąt to ${NAZWY[n]}.`,
    };
  },
  roznica(los) {
    const [m, n] = dwaRozne(los);
    const cecha = los.wybierz(['boków', 'wierzchołków']);
    const w = n - m;
    return liczbowe(`roznica:${m}:${n}`, `O ile więcej ${cecha} ma ${NAZWY[n]} niż ${NAZWY[m]}?`, los, w, [n + m, w + 1, w - 1, n, m],
      `Liczymy osobno: ${NAZWY[n]} – ${n}, ${NAZWY[m]} – ${m}. Różnica: ${n} − ${m} = ${w}.`);
  },
  razem(los) {
    const [m, n] = dwaRozne(los);
    const cecha = los.wybierz(['boków', 'wierzchołków']);
    const w = m + n;
    return liczbowe(`razem:${m}:${n}`, `Ile ${cecha} mają łącznie ${NAZWY[m]} i ${NAZWY[n]}?`, los, w, [w - 1, w + 1, w - 2, n, 2 * n],
      `Liczymy osobno: ${NAZWY[m]} – ${m}, ${NAZWY[n]} – ${n}. Razem: ${m} + ${n} = ${w}.`);
  },
  patyczki(los, poziom) {
    const n = los.calkowita(3, poziom === 1 ? 6 : 10);
    const k = los.calkowita(2, poziom === 1 ? 5 : 9);
    const w = k * n;
    return liczbowe(`patyczki:${k}:${n}`, `Z patyczków ułożono ${sztuki(k, n)}. Każdy bok to jeden patyczek, a figury się nie stykają. Ile patyczków użyto?`,
      los, w, [k + n, w + k, w - k, w + n, (k - 1) * n],
      `Jedna figura ma tyle patyczków, ile boków: ${n}. Razem: ${k} · ${n} = ${w}.`);
  },
  figury(los) {
    const n = los.calkowita(3, 8);
    const k = los.calkowita(2, 9);
    return liczbowe(`figury:${k}:${n}`, `Z ${k * n} patyczków ułożono same ${NAZWY[n]}y, które się nie stykają. Każdy bok to jeden patyczek. Ile figur powstało?`,
      los, k, [k * n - n, k + 1, k - 1, n, k + 2],
      `Na jedną figurę potrzeba ${patyczkow(n)}. Liczba figur: ${k * n} : ${n} = ${k}.`);
  },
  mieszane(los) {
    const [m, n] = dwaRozne(los);
    const [a, b] = [los.calkowita(2, 5), los.calkowita(2, 5)];
    const w = a * m + b * n;
    return liczbowe(`mieszane:${a}x${m}:${b}x${n}`, `Ile wierzchołków mają łącznie ${sztuki(a, m)} i ${sztuki(b, n)}? Figury się nie stykają.`,
      los, w, [m + n, (a + b) * (m + n), a * n + b * m, w + m, w - n],
      `Liczymy osobno: ${a} · ${m} = ${a * m} oraz ${b} · ${n} = ${b * n}. Razem: ${a * m} + ${b * n} = ${w}.`);
  },
  reszta(los) {
    const [m, n] = los.tasuj([3, 4, 5, 6, 8]).slice(0, 2);
    const [a, b] = [los.calkowita(2, 6), los.calkowita(2, 8)];
    const razem = a * m + b * n;
    return liczbowe(`reszta:${a}x${m}:${b}x${n}`, `Masz ${patyczkow(razem)}. Układasz z nich ${sztuki(a, m)}, a z pozostałych patyczków same ${NAZWY[n]}y. Figury się nie stykają. Ile powstanie figur o nazwie ${NAZWY[n]}?`,
      los, b, [b + a, b + 1, b - 1, Math.floor(razem / n), b + 2],
      `Na pierwsze figury: ${a} · ${m} = ${a * m}. Zostaje ${razem} − ${a * m} = ${b * n}. Potem dzielimy: ${b * n} : ${n} = ${b}.`);
  },
  trojkaty(los) {
    const n = los.calkowita(4, 9);
    const w = n - 2;
    return liczbowe(`trojkaty:${n}`, `Z jednego wierzchołka figury o nazwie ${NAZWY[n]} poprowadzono wszystkie przekątne. Na ile trójkątów ją podzieliły?`,
      los, w, [n - 3, n, n - 1, 2 * n],
      `Przekątnych z jednego wierzchołka: ${n} − 3 = ${n - 3}. Trójkątów jest o jeden więcej: ${n - 3} + 1 = ${w}.`);
  },
  wszystkie(los) {
    // Tylko figury, w których przekątne da się policzyć na rysunku.
    const n = los.calkowita(4, 6);
    const w = (n * (n - 3)) / 2;
    return liczbowe(`wszystkie:${n}`, `Ile wszystkich przekątnych ma ${NAZWY[n]}?`, los, w, [n * (n - 3), n - 3, n, w + 1, w - 1],
      `Z jednego wierzchołka: ${n} − 3 = ${n - 3}. Wierzchołków jest ${n}, więc ${n} · ${n - 3} = ${n * (n - 3)}. Każdą przekątną policzyliśmy dwa razy (z obu końców): ${n * (n - 3)} : 2 = ${w}.`);
  },
  zWierzcholka(los) {
    const n = los.calkowita(5, 10);
    const k = n - 3;
    return liczbowe(`z-wierzcholka:${n}`, `Ile przekątnych wychodzi z jednego wierzchołka figury o nazwie ${NAZWY[n]}?`, los, k, [n - 1, n, n - 2, k + 3 + k],
      `${O_PRZEKATNYCH} ${n} − 3 = ${k}.`);
  },
  nazwa(los) {
    const n = los.calkowita(5, 10);
    const k = n - 3;
    return {
      klucz: `kl4.wielokaty:nazwa:${n}`,
      tresc: `Z jednego wierzchołka pewnego wielokąta ${k >= 2 && k <= 4 ? 'wychodzą' : 'wychodzi'} ${k} ${przekatne(k)}. Jaki to wielokąt?`,
      poprawna: NAZWY[n],
      dystraktory: nazwyObok(los, n),
      omowienie: `Wierzchołków jest o 3 więcej niż przekątnych z jednego wierzchołka: ${k} + 3 = ${n}. To ${NAZWY[n]}.`,
    };
  },
};

const WIELOKATY_NA_POZIOMIE = [
  ['elementy', 'elementy', 'porownanie', 'porownanie', 'roznica', 'patyczki'],
  ['razem', 'roznica', 'patyczki', 'patyczki', 'figury', 'figury', 'porownanie'],
  ['mieszane', 'mieszane', 'reszta', 'reszta', 'trojkaty', 'wszystkie', 'zWierzcholka', 'nazwa'],
];

const wielokaty = g('wielokaty', (los, poziom) => FORMY_WIELOKATOW[los.wybierz(WIELOKATY_NA_POZIOMIE[poziom - 1])](los, poziom));

const cm = (x) => zJednostka(x, 'cm');

const obwod = g('obwod', (los, poziom) => {
  const a = los.calkowita(2, 30 * poziom);
  const b = los.calkowita(2, 30 * poziom);
  let tresc;
  let w;
  let opis;
  let klucz;
  let bledne;
  if (poziom === 1) {
    tresc = `Prostokąt ma boki długości ${a} cm i ${b} cm. Jaki jest jego obwód?`;
    w = 2 * (a + b);
    opis = `Dwa boki mają po ${a} cm, a dwa po ${b} cm. 2 · ${a} + 2 · ${b} = ${2 * a} + ${2 * b} = ${w}.`;
    klucz = `prostokat:${rosnaco([a, b])}`;
    bledne = [a + b, a * b, w - a, w + b];
  } else if (poziom === 2) {
    // Najdłuższy bok musi być krótszy niż suma pozostałych.
    let boki;
    do boki = Array.from({ length: los.calkowita(3, 5) }, () => los.calkowita(5, 60));
    while (2 * Math.max(...boki) >= boki.reduce((s, x) => s + x, 0));
    tresc = `Wielokąt ma boki o długościach (w cm): ${boki.join(', ')}. Jaki jest jego obwód?`;
    w = boki.reduce((s, x) => s + x, 0);
    opis = `Obwód to suma wszystkich boków: ${boki.join(' + ')} = ${w}.`;
    klucz = `wielokat:${rosnaco(boki)}`;
    bledne = [w - boki.at(-1), w - boki[0], w + boki[0], w - 10, w + 10];
  } else {
    const ob = 2 * (a + b);
    tresc = `Obwód prostokąta jest równy ${ob} cm, a jeden bok ma ${a} cm. Jaką długość ma drugi bok?`;
    w = b;
    opis = `Dwa znane boki: 2 · ${a} = ${2 * a}. Na dwa pozostałe zostaje ${ob} − ${2 * a} = ${2 * b}. Jeden z nich: ${2 * b} : 2 = ${b}.`;
    klucz = `bok:${a}:${b}`;
    bledne = [ob - a, ob - 2 * a, ob / 2, b + 2];
  }
  return {
    klucz: `kl4.obwod:${klucz}`,
    tresc,
    poprawna: cm(w),
    dystraktory: trzy(los, w, bledne, cm),
    omowienie: `${opis} Odpowiedź: ${w} cm.`,
  };
});

const pole = g('pole-prostokata', (los, poziom) => {
  const a = los.calkowita(2, [12, 30, 20][poziom - 1]);
  const b = los.calkowita(2, [12, 30, 8][poziom - 1]);
  let tresc;
  let w;
  let opis;
  let klucz;
  let bledne;
  let jednostka = 'cm²';
  if (poziom === 1) {
    tresc = `Prostokąt ma boki długości ${a} cm i ${b} cm. Jakie jest jego pole?`;
    w = a * b;
    opis = `Pole prostokąta to długość razy szerokość: ${a} · ${b} = ${w}.`;
    klucz = `pole:${rosnaco([a, b])}`;
    bledne = [2 * (a + b), a + b, w + a, w - a];
  } else if (poziom === 2) {
    tresc = `Pole prostokąta jest równe ${a * b} cm², a jeden bok ma ${a} cm. Jaką długość ma drugi bok?`;
    w = b;
    opis = `Drugi bok pomnożony przez ${a} daje ${a * b}, więc dzielimy: ${a * b} : ${a} = ${b}.`;
    klucz = `bok:${a}:${b}`;
    jednostka = 'cm';
    bledne = [a * b - a, b + 1, b - 1, a, b + 2];
  } else {
    const k = los.calkowita(2, 5);
    tresc = `Jeden bok prostokąta ma ${a} cm, a drugi jest ${k} razy dłuższy. Jakie jest pole tego prostokąta?`;
    w = a * a * k;
    opis = `Najpierw drugi bok: ${k} · ${a} = ${a * k} (cm). Potem pole: ${a} · ${a * k} = ${lb(w)}.`;
    klucz = `razy:${a}:${k}`;
    bledne = [a * k, 2 * (a + a * k), a * (a + k), a * a];
  }
  const jako = (x) => zJednostka(x, jednostka);
  return {
    klucz: `kl4.pole-prostokata:${klucz}`,
    tresc,
    poprawna: jako(w),
    dystraktory: trzy(los, w, bledne, jako),
    omowienie: `${opis} Odpowiedź: ${lb(w)} ${jednostka}.`,
  };
});

const ELEMENTY = { wierzchołków: 8, krawędzi: 12, ścian: 6 };
const O_BRYLE = 'Prostopadłościan (także sześcian) ma 8 wierzchołków, 12 krawędzi i 6 ścian.';

// Fakty o elementach bryły: [klucz, pytanie, odpowiedź, wyjaśnienie]. Są takie same
// dla sześcianu i prostopadłościanu, więc nazwa bryły nie wchodzi do klucza.
const FAKTY = [
  ...Object.entries(ELEMENTY).map(([czesc, w]) => [czesc, (bryla) => `Ile ${czesc} ma ${bryla}?`, w, O_BRYLE]),
  ['krawedzie-z-wierzcholka', (bryla) => `Ile krawędzi wychodzi z jednego wierzchołka bryły o nazwie ${bryla}?`, 3, 'W każdym wierzchołku spotykają się trzy krawędzie: długość, szerokość i wysokość.'],
  ['sciany-w-wierzcholku', (bryla) => `Ile ścian spotyka się w jednym wierzchołku bryły o nazwie ${bryla}?`, 3, 'W narożniku pudełka spotykają się trzy ściany.'],
  ['krawedzie-sciany', (bryla) => `Ile krawędzi ma jedna ściana bryły o nazwie ${bryla}?`, 4, 'Każda ściana jest prostokątem (w sześcianie kwadratem), więc ma cztery krawędzie.'],
  ['sciany-przy-krawedzi', (bryla) => `Ile ścian ma wspólną jedną krawędź bryły o nazwie ${bryla}?`, 2, 'Każda krawędź to miejsce, w którym stykają się dwie ściany.'],
  ['krawedzie-minus-sciany', (bryla) => `O ile więcej krawędzi niż ścian ma ${bryla}?`, 6, 'Krawędzi jest 12, ścian 6, a 12 − 6 = 6.'],
  ['krawedzie-minus-wierzcholki', (bryla) => `O ile więcej krawędzi niż wierzchołków ma ${bryla}?`, 4, 'Krawędzi jest 12, wierzchołków 8, a 12 − 8 = 4.'],
  ['patyczki-i-kulki', (bryla) => `Model szkieletowy bryły o nazwie ${bryla} buduje się z patyczków (krawędzie) i kulek z plasteliny (wierzchołki). Ile to razem patyczków i kulek?`, 20, 'Krawędzi jest 12, wierzchołków 8, a 12 + 8 = 20.'],
];

// Klucz sumy krawędzi nie zależy od kolejności wymiarów; sześcian to a, a, a.
const zadanieCm = (los, klucz, tresc, w, bledne, opis) => ({
  klucz: `kl4.prostopadloscian:${klucz}`,
  tresc,
  poprawna: cm(w),
  dystraktory: trzy(los, w, bledne, cm),
  omowienie: `${opis} Odpowiedź: ${w} cm.`,
});

const FORMY_BRYL = {
  fakt(los) {
    const [klucz, pytanie, w, opis] = los.wybierz(FAKTY);
    return {
      klucz: `kl4.prostopadloscian:fakt:${klucz}`,
      tresc: pytanie(los.wybierz(['sześcian', 'prostopadłościan'])),
      poprawna: w,
      dystraktory: trzy(los, w, w > 12 ? [12, 16, 18, 24] : [2, 3, 4, 6, 8, 10, 12]),
      omowienie: `${opis} Odpowiedź: ${w}.`,
    };
  },
  // Ile krawędzi ma podaną długość: 4 albo 8.
  rowne(los) {
    const [a, b, c] = los.tasuj([2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15, 20]).slice(0, 3);
    const w = los.wybierz([4, 8]);
    const wymiary = los.tasuj(w === 4 ? [a, b, c] : [a, a, b]);
    return {
      klucz: `kl4.prostopadloscian:rowne:${a}:${rosnaco(wymiary)}`,
      tresc: `Prostopadłościan ma wymiary ${wymiary.join(' cm × ')} cm. Ile jego krawędzi ma długość ${a} cm?`,
      poprawna: w,
      dystraktory: trzy(los, w, [w === 4 ? 8 : 4, 2, 12, 6]),
      omowienie: `Każdy z trzech wymiarów to długość 4 krawędzi. Wymiar ${a} cm występuje tu ${w === 4 ? 'raz' : '2 razy'}, więc takich krawędzi jest ${w}. Odpowiedź: ${w}.`,
    };
  },
  szescian(los, poziom) {
    const a = los.calkowita(2, poziom === 1 ? 30 : 90);
    const w = 12 * a;
    const tresc = los.wybierz([
      `Krawędź sześcianu ma ${a} cm. Jaka jest suma długości wszystkich jego krawędzi?`,
      `Ile centymetrów drutu potrzeba na szkielet sześcianu o krawędzi ${a} cm?`,
    ]);
    return zadanieCm(los, `suma:${[a, a, a]}`, tresc, w, [4 * a, 6 * a, 8 * a, a * a], `Sześcian ma 12 jednakowych krawędzi: 12 · ${a} = ${w}.`);
  },
  suma(los, poziom) {
    const [a, b, c] = [0, 1, 2].map(() => los.calkowita(2, poziom === 1 ? 10 : 30));
    const w = 4 * (a + b + c);
    const tresc = los.wybierz([
      `Prostopadłościan ma wymiary ${a} cm × ${b} cm × ${c} cm. Jaka jest suma długości wszystkich jego krawędzi?`,
      `Ile centymetrów drutu potrzeba na szkielet prostopadłościanu o wymiarach ${a} cm × ${b} cm × ${c} cm?`,
    ]);
    return zadanieCm(los, `suma:${rosnaco([a, b, c])}`, tresc, w, [a + b + c, 2 * (a + b + c), 8 * (a + b + c), w - 4 * c],
      `Każdy z trzech wymiarów występuje 4 razy. ${a} + ${b} + ${c} = ${a + b + c}, potem 4 · ${a + b + c} = ${w}.`);
  },
  naroznik(los) {
    const [a, b, c] = [0, 1, 2].map(() => los.calkowita(2, 30));
    const w = a + b + c;
    return zadanieCm(los, `naroznik:${rosnaco([a, b, c])}`, `Prostopadłościan ma wymiary ${a} cm × ${b} cm × ${c} cm. Jaka jest łączna długość krawędzi wychodzących z jednego wierzchołka?`,
      w, [4 * w, 3 * a, a + b, 2 * w], `Z jednego wierzchołka wychodzą trzy krawędzie, po jednej każdej długości: ${a} + ${b} + ${c} = ${w}.`);
  },
  krawedz(los, poziom) {
    const a = los.calkowita(2, poziom === 1 ? 20 : 60);
    const s = 12 * a;
    return zadanieCm(los, `krawedz:${a}`, `Suma długości wszystkich krawędzi sześcianu jest równa ${s} cm. Jaką długość ma jedna krawędź?`,
      a, [s / 4, s / 6, s / 8, s - 12, a + 2], `Sześcian ma 12 jednakowych krawędzi: ${s} : 12 = ${a}.`);
  },
  drut(los) {
    const a = los.calkowita(2, 20);
    const zapas = los.calkowita(2, 40);
    const d = 12 * a + zapas;
    return zadanieCm(los, `drut:${a}:${d}`, `Z drutu długości ${d} cm zrobiono szkielet sześcianu o krawędzi ${a} cm. Ile centymetrów drutu zostało?`,
      zapas, [d - a, d - 4 * a, d - 6 * a, zapas + 12, d - 8 * a], `Na 12 krawędzi zużyto 12 · ${a} = ${12 * a}. Zostało ${d} − ${12 * a} = ${zapas}.`);
  },
  trzecia(los) {
    const [a, b, c] = [0, 1, 2].map(() => los.calkowita(2, 20));
    const s = 4 * (a + b + c);
    return zadanieCm(los, `trzecia:${rosnaco([a, b])}:${c}`, `Suma długości wszystkich krawędzi prostopadłościanu to ${s} cm. Dwa jego wymiary to ${a} cm i ${b} cm. Jaki jest trzeci wymiar?`,
      c, [s - a - b, s / 4, s - 4 * (a + b), a + b, c + 2],
      `Trzy różne krawędzie mają razem ${s} : 4 = ${a + b + c}. Trzeci wymiar: ${a + b + c} − ${a} − ${b} = ${c}.`);
  },
  opisany(los) {
    const a = los.calkowita(5, 20);
    const k = los.calkowita(1, 4);
    const m = los.calkowita(1, 9);
    const [b, c] = [a - k, a + m];
    const w = 4 * (a + b + c);
    return zadanieCm(los, `suma:${rosnaco([a, b, c])}`, `Prostopadłościan ma długość ${a} cm. Szerokość jest o ${k} cm mniejsza od długości, a wysokość o ${m} cm większa od długości. Jaka jest suma długości wszystkich krawędzi?`,
      w, [a + b + c, 12 * a, 2 * (a + b + c), w - 4 * k],
      `Szerokość: ${a} − ${k} = ${b}. Wysokość: ${a} + ${m} = ${c}. Razem 4 · (${a} + ${b} + ${c}) = ${w}.`);
  },
};

const BRYLY_NA_POZIOMIE = [
  ['fakt', 'fakt', 'fakt', 'rowne', 'szescian', 'suma', 'naroznik', 'krawedz'],
  ['suma', 'szescian', 'rowne', 'krawedz', 'drut', 'drut', 'trzecia', 'trzecia', 'opisany'],
];

const prostopadloscian = g('prostopadloscian', (los, poziom) => {
  // Klasa IV to poziomy 1–2.
  if (poziom < 3) return FORMY_BRYL[los.wybierz(BRYLY_NA_POZIOMIE[poziom - 1])](los, poziom);
  // Poziom 3 należy do klasy V: pole powierzchni.
  const [a, b, c] = [0, 1, 2].map(() => los.calkowita(2, 10));
  const pary = a * b + a * c + b * c;
  const w = 2 * pary;
  const jako = (x) => zJednostka(x, 'cm²');
  return {
    klucz: `kl4.prostopadloscian:pole:${rosnaco([a, b, c])}`,
    tresc: `Prostopadłościan ma wymiary ${a} cm × ${b} cm × ${c} cm. Jakie jest pole powierzchni tego prostopadłościanu?`,
    poprawna: jako(w),
    dystraktory: trzy(los, w, [pary, a * b * c, 4 * (a + b + c), 6 * a * b], jako),
    omowienie: `Są trzy pary jednakowych ścian. Pola trzech różnych ścian: ${a} · ${b} = ${a * b}, ${a} · ${c} = ${a * c}, ${b} · ${c} = ${b * c}. Razem: ${a * b} + ${a * c} + ${b * c} = ${pary}. Ścian każdego rodzaju są dwie: 2 · ${pary} = ${w}. Odpowiedź: ${lb(w)} cm².`,
  };
});

// Graniastosłupy proste i ostrosłupy (wymagania 4.18 i 4.19, klasa IV): rozpoznawanie, wierzchołki, krawędzie,
// ściany boczne i podstawy, także na rysunkach; walec, stożek i kula tylko do rozpoznawania. Bez siatek, pól i objętości. n = 4 (prostopadłościan) liczy generator „prostopadloscian”.
const PODSTAWY = { 3: 'trój', 4: 'czworo', 5: 'pięcio', 6: 'sześcio', 7: 'siedmio', 8: 'ośmio' };
const wielokat = (n) => `${PODSTAWY[n]}kąt`;
const graniastoslup = (n) => `graniastosłup ${PODSTAWY[n]}kątny`;
const graniastoslupa = (n) => `graniastosłupa ${PODSTAWY[n]}kątnego`;
const scianyBoczne = (n) => `${n} ${formy(n, 'ściana boczna', 'ściany boczne', 'ścian bocznych')}`;
const boki = (n) => `${n} ${formy(n, 'bok', 'boki', 'boków')}`;
const CZESCI = {
  wierzchołków: { ile: (n) => 2 * n, opis: (n) => `Dwie podstawy mają po ${n} ${formy(n, 'wierzchołku', 'wierzchołki', 'wierzchołków')}: 2 · ${n} = ${2 * n}.` },
  krawędzi: { ile: (n) => 3 * n, opis: (n) => `Są trzy grupy po ${n} ${formy(n, 'krawędź', 'krawędzie', 'krawędzi')}: w dolnej podstawie, w górnej i między podstawami. 3 · ${n} = ${3 * n}.` },
  ścian: { ile: (n) => n + 2, opis: (n) => `Ściany boczne (${n}) i 2 podstawy to ${n} + 2 = ${n + 2}.` },
};

const oElementach = (los, klucz, tresc, w, bledne, opis) => ({
  klucz: `kl4.prostopadloscian:graniastoslup:${klucz}`,
  tresc,
  poprawna: w,
  dystraktory: trzy(los, w, bledne),
  omowienie: `${opis} Odpowiedź: ${w}.`,
});
const oNazwie = (klucz, tresc, poprawna, dystraktory, opis) => ({
  klucz: `kl4.prostopadloscian:graniastoslup:${klucz}`,
  tresc,
  poprawna,
  dystraktory,
  omowienie: `${opis} Odpowiedź: ${poprawna}.`,
});
const inneNazwy = (los, n, forma) => trzyZPuli(los, forma(n), [3, 4, 5, 6, 7, 8].map(forma));

const FORMY_GRANIASTOSLUPOW = {
  liczba(los, n) {
    const czesc = los.wybierz(Object.keys(CZESCI));
    const { ile, opis } = CZESCI[czesc];
    return oElementach(los, `liczba:${czesc}:${n}`, `Ile ${czesc} ma ${graniastoslup(n)}?`, ile(n),
      [2 * n, 3 * n, n + 2, n, 4 * n], opis(n));
  },
  boczne(los, n) {
    return oElementach(los, `boczne:${n}`, `Ile ścian bocznych ma ${graniastoslup(n)}?`, n, [n + 2, 2 * n, 2, 3 * n],
      `Każdemu bokowi podstawy odpowiada jedna ściana boczna, a podstawa ma ${boki(n)}.`);
  },
  podstawy(los, n) {
    return oElementach(los, `podstawy:${n}`, `Ile podstaw ma ${graniastoslup(n)}?`, 2, [1, n, n + 2, 3],
      'Każdy graniastosłup ma 2 jednakowe podstawy: dolną i górną.');
  },
  nazwa(los, n) {
    return oNazwie(`nazwa:${n}`, `Podstawą graniastosłupa jest ${wielokat(n)}. Jak nazywa się ten graniastosłup?`,
      graniastoslup(n), inneNazwy(los, n, graniastoslup), `Nazwa graniastosłupa pochodzi od wielokąta w podstawie: ${wielokat(n)}.`);
  },
  sciany() {
    return oNazwie('sciany-boczne', 'Jaki kształt mają ściany boczne graniastosłupa prostego?', 'prostokąty',
      ['trójkąty', 'koła', 'pięciokąty'], 'Ściany boczne graniastosłupa prostego łączą obie podstawy i są prostokątami.');
  },
  ktora() {
    return oNazwie('ktora', 'Która z tych brył jest graniastosłupem?', 'prostopadłościan', ['walec', 'stożek', 'kula'],
      'Prostopadłościan ma dwie jednakowe podstawy będące prostokątami. Walec, stożek i kula są zaokrąglone.');
  },
  odwrotnie(los, n) {
    const czesc = los.wybierz(Object.keys(CZESCI));
    const ile = CZESCI[czesc].ile(n);
    return oNazwie(`odwrotnie:${czesc}:${n}`, `Graniastosłup ma ${ile} ${czesc}. Jaki wielokąt jest jego podstawą?`,
      wielokat(n), inneNazwy(los, n, wielokat), `${CZESCI[czesc].opis(n)} Podstawa ma więc ${boki(n)}.`);
  },
  zBocznych(los, n) {
    const czesc = los.wybierz(['wierzchołków', 'krawędzi']);
    const { ile, opis } = CZESCI[czesc];
    return oElementach(los, `liczba:${czesc}:${n}`, `Graniastosłup ma ${scianyBoczne(n).replace('ściana boczna', 'ścianę boczną')}. Ile ma ${czesc}?`, ile(n),
      [2 * n, 3 * n, n + 2, 4 * n], `Podstawa ma tyle boków, ile jest ścian bocznych. ${opis(n)}`);
  },
  roznica(los, n) {
    return oElementach(los, `roznica:${n}`, `O ile więcej krawędzi niż wierzchołków ma ${graniastoslup(n)}?`, n,
      [2 * n, 3 * n, 2, n + 2], `Krawędzi jest ${3 * n}, wierzchołków ${2 * n}, a ${3 * n} − ${2 * n} = ${n}.`);
  },
};

const ostroslup = (n) => `ostrosłup ${PODSTAWY[n]}kątny`;
const CZESCI_OSTROSLUPA = {
  wierzchołków: { ile: (n) => n + 1, opis: (n) => `Wierzchołki podstawy (${n}) i 1 wierzchołek, w którym schodzą się ściany boczne: ${n} + 1 = ${n + 1}.` },
  krawędzi: { ile: (n) => 2 * n, opis: (n) => `Krawędzie podstawy (${n}) i tyle samo krawędzi bocznych: 2 · ${n} = ${2 * n}.` },
  ścian: { ile: (n) => n + 1, opis: (n) => `Ściany boczne (${n}) i 1 podstawa to ${n} + 1 = ${n + 1}.` },
};
const MIANOWNIKI = {
  wierzchołków: ['wierzchołek', 'wierzchołki', 'wierzchołków'],
  krawędzi: ['krawędź', 'krawędzie', 'krawędzi'],
  ścian: ['ścianę', 'ściany', 'ścian'],
};
const jakoOstroslup = (pytanie) => ({ ...pytanie, klucz: pytanie.klucz.replace(':graniastoslup:', ':ostroslup:') });

const FORMY_OSTROSLUPOW = {
  liczba(los, n) {
    const czesc = los.wybierz(Object.keys(CZESCI_OSTROSLUPA));
    const { ile, opis } = CZESCI_OSTROSLUPA[czesc];
    return jakoOstroslup(oElementach(los, `liczba:${czesc}:${n}`, `Ile ${czesc} ma ${ostroslup(n)}?`, ile(n),
      [n, n + 2, 2 * n, 3 * n, n + 1], opis(n)));
  },
  boczne(los, n) {
    return jakoOstroslup(oElementach(los, `boczne:${n}`, `Ile ścian bocznych ma ${ostroslup(n)}?`, n, [n + 1, 2 * n, 1, n + 2],
      `Każdemu bokowi podstawy odpowiada jedna trójkątna ściana boczna, a podstawa ma ${boki(n)}.`));
  },
  krawedzieBoczne(los, n) {
    return jakoOstroslup(oElementach(los, `krawedzie-boczne:${n}`, `Ile krawędzi bocznych ma ${ostroslup(n)}?`, n, [2 * n, n + 1, 3 * n, 1],
      `Krawędzie boczne łączą wierzchołki podstawy ze wspólnym wierzchołkiem ścian bocznych, a podstawa ma ${n} ${formy(n, 'wierzchołek', 'wierzchołki', 'wierzchołków')}.`));
  },
  podstawy(los, n) {
    // Czworościan (n = 3) można postawić na każdej ścianie, więc o liczbę podstaw pytamy od czworokąta.
    const m = Math.max(n, 4);
    return jakoOstroslup(oElementach(los, `podstawy:${m}`, `Ile podstaw ma ${ostroslup(m)}?`, 1, [2, m, m + 1, 3],
      'Ostrosłup ma 1 podstawę. Pozostałe ściany to trójkąty schodzące się w jednym wierzchołku.'));
  },
  sciany(los) {
    return jakoOstroslup(oNazwie('sciany-boczne', 'Jaki kształt mają ściany boczne ostrosłupa?', 'trójkąty',
      ['prostokąty', 'koła', 'pięciokąty'], 'Ściany boczne ostrosłupa łączą boki podstawy z jednym wierzchołkiem, więc są trójkątami.'));
  },
  nazwa(los, n) {
    return jakoOstroslup(oNazwie(`nazwa:${n}`,
      `Bryła ma jedną podstawę, którą jest ${wielokat(n)}, a jej ściany boczne są trójkątami o wspólnym wierzchołku. Jak nazywa się ta bryła?`,
      ostroslup(n), [graniastoslup(n), ...trzyZPuli(los, ostroslup(n), [3, 4, 5, 6, 7, 8].map(ostroslup)).slice(0, 2)],
      'Jedna podstawa i trójkątne ściany boczne to ostrosłup. Jego nazwa pochodzi od wielokąta w podstawie.'));
  },
  odwrotnie(los, n) {
    const czesc = los.wybierz(Object.keys(CZESCI_OSTROSLUPA));
    const ile = CZESCI_OSTROSLUPA[czesc].ile(n);
    return jakoOstroslup(oNazwie(`odwrotnie:${czesc}:${n}`, `Ostrosłup ma ${ile} ${formy(ile, ...MIANOWNIKI[czesc])}. Jaki wielokąt jest jego podstawą?`,
      wielokat(n), inneNazwy(los, n, wielokat), `${CZESCI_OSTROSLUPA[czesc].opis(n)} Podstawa ma więc ${boki(n)}.`));
  },
};

// Pytania na rysunkach (public/js/generatory/rysunki.js): rozpoznawanie brył i wskazywanie ich elementów.
const NAZWY_BRYL = {
  prostopadloscian: 'prostopadłościan', szescian: 'sześcian', walec: 'walec', stozek: 'stożek', kula: 'kula',
  g3: graniastoslup(3), g5: graniastoslup(5), g6: graniastoslup(6),
  o3: ostroslup(3), o4: ostroslup(4), o5: ostroslup(5), o6: ostroslup(6),
};
const OPISY_BRYL = {
  prostopadloscian: 'Wszystkie 6 ścian to prostokąty, a krawędzie mają różne długości.',
  szescian: 'Wszystkie 6 ścian to jednakowe kwadraty.',
  walec: 'Walec ma dwie podstawy w kształcie koła i zakrzywioną powierzchnię boczną.',
  stozek: 'Stożek ma jedną podstawę w kształcie koła i jeden wierzchołek.',
  kula: 'Kula jest okrągła z każdej strony: nie ma podstaw, krawędzi ani wierzchołków.',
  g: 'Graniastosłup ma dwie jednakowe podstawy, a jego ściany boczne są prostokątami.',
  o: 'Ostrosłup ma jedną podstawę, a jego ściany boczne to trójkąty o wspólnym wierzchołku.',
};
// Klucz „…:rysunek:<kod>:<tryb>:…” wskazuje quizowi, który rysunek pokazać.
const naRysunku = (pytanie) => ({ ...pytanie, klucz: pytanie.klucz.replace(':graniastoslup:', ':') });
const rozpoznawanie = (los, kod) => {
  const poprawna = NAZWY_BRYL[kod];
  // Dla sześcianu i prostopadłościanu nie ma wśród odpowiedzi innych prawdziwych nazw (np. „graniastosłup”).
  const pula = ['walec', 'stozek', 'kula', 'o4', 'o3'];
  const wielokatna = /^[go]\d$/.test(kod);
  const para = wielokatna ? NAZWY_BRYL[`${kod[0] === 'g' ? 'o' : 'g'}${kod.slice(1)}`] ?? 'prostopadłościan' : null;
  const inne = wielokatna ? ['walec', 'stozek', 'kula', 'g3', 'g5', 'g6', 'o3', 'o4', 'o5', 'o6'] : ['prostopadloscian', 'walec', 'stozek', 'kula', 'o4', 'o3'];
  const nazwy = (kod === 'szescian' || kod === 'prostopadloscian' ? pula : inne).map((k) => NAZWY_BRYL[k]);
  const dystraktory = para
    ? [para, ...trzyZPuli(los, poprawna, nazwy.filter((x) => x !== para)).slice(0, 2)]
    : trzyZPuli(los, poprawna, nazwy);
  return naRysunku(oNazwie(`rysunek:${kod}:bryla:nazwa`, `Jaką bryłę przedstawia rysunek oznaczony literą ${BRYLY_DO_ROZPOZNANIA[kod]}?`,
    poprawna, dystraktory, OPISY_BRYL[kod] ?? OPISY_BRYL[kod[0]]));
};

const PYTANIA_O_ELEMENTY = ['krawedzBoczna', 'krawedzPodstawy', 'scianaBoczna', 'podstawa', 'wierzcholek'];
const elementy = (los, kod, rodzaj) => {
  const { n, dol, gora, szczyt } = wierzcholki(kod);
  const pryzma = Boolean(gora);
  const nazwa = pryzma ? `graniastosłupa ${[...dol, ...gora].join('')}` : `ostrosłupa ${dol.join('')}${szczyt}`;
  const i = los.calkowita(0, n - 1);
  const j = (i + 1) % n;
  const h = (i + n - 1) % n;
  const odcinek = (a, b) => [a, b].sort().join('');
  const drugi = (x) => (pryzma ? gora[x] : szczyt);
  const boczna = (x) => odcinek(dol[x], drugi(x));
  const krawedz = (x) => odcinek(dol[x], dol[(x + 1) % n]);
  const sciana = (x) => `${dol[x]}${dol[(x + 1) % n]}${pryzma ? `${gora[(x + 1) % n]}${gora[x]}` : szczyt}`;
  const inneNiz = (x, lista) => trzyZPuli(los, x, lista);
  const pytanie = (tresc, poprawna, dystraktory, opis) =>
    naRysunku(oNazwie(`rysunek:${kod}:opis:${rodzaj}:${poprawna}`, tresc, poprawna, dystraktory, opis));
  const boczneSciany = dol.map((_, x) => sciana(x));

  if (rodzaj === 'krawedzBoczna') {
    return pytanie(`Która krawędź boczna ${nazwa} wychodzi z wierzchołka ${dol[i]}?`, boczna(i),
      [krawedz(i), krawedz(h), boczna(j)],
      `Krawędź boczna łączy wierzchołek podstawy z ${pryzma ? 'wierzchołkiem drugiej podstawy' : 'wierzchołkiem S'}.`);
  }
  if (rodzaj === 'krawedzPodstawy') {
    return pytanie(`Która krawędź ${pryzma ? 'dolnej podstawy' : 'podstawy'} ${nazwa} należy do ściany bocznej ${sciana(i)}?`, krawedz(i),
      [boczna(i), boczna(j), pryzma ? odcinek(gora[i], gora[j]) : krawedz((i + 2) % n)],
      `Ściana boczna ${sciana(i)} styka się z ${pryzma ? 'dolną ' : ''}podstawą wzdłuż krawędzi ${krawedz(i)}.`);
  }
  if (rodzaj === 'scianaBoczna') {
    return pytanie(`Która ściana boczna ${nazwa} zawiera krawędź ${krawedz(i)}?`, sciana(i),
      [dol.join(''), ...inneNiz(sciana(i), boczneSciany).slice(0, 2)],
      `Ściana boczna z krawędzią ${krawedz(i)} to ${sciana(i)}; wielokąt ${dol.join('')} jest podstawą.`);
  }
  if (rodzaj === 'podstawa') {
    const gorna = pryzma && los.wybierz([false, true]);
    const poprawna = (gorna ? gora : dol).join('');
    return pytanie(`Który wielokąt jest ${pryzma ? (gorna ? 'górną podstawą' : 'dolną podstawą') : 'podstawą'} ${nazwa}?`, poprawna,
      inneNiz(poprawna, boczneSciany),
      `${pryzma ? 'Podstawy graniastosłupa leżą na dole i na górze' : 'Podstawa ostrosłupa leży naprzeciw wierzchołka S'}; to wielokąt ${poprawna}.`);
  }
  if (pryzma) {
    return pytanie(`Który wierzchołek górnej podstawy ${nazwa} łączy krawędź boczna z wierzchołkiem ${dol[i]}?`, gora[i],
      [gora[j], gora[h], dol[j]], `Krawędź boczna ${boczna(i)} łączy dolną podstawę z górną.`);
  }
  return pytanie(`W którym punkcie schodzą się wszystkie ściany boczne ${nazwa}?`, szczyt, inneNiz(szczyt, dol),
    'Wszystkie trójkątne ściany boczne ostrosłupa mają wspólny wierzchołek S.');
};

const GRANIASTOSLUPY_NA_POZIOMIE = [
  { boki: [3, 5, 6], formy: ['liczba', 'liczba', 'liczba', 'boczne', 'podstawy', 'nazwa', 'sciany', 'ktora'],
    ostroslupy: ['liczba', 'liczba', 'liczba', 'boczne', 'krawedzieBoczne', 'podstawy', 'nazwa', 'sciany'],
    rysunki: ['g3', 'g5', 'o4'] },
  { boki: [3, 5, 6, 7, 8], formy: ['liczba', 'odwrotnie', 'odwrotnie', 'zBocznych', 'roznica', 'nazwa'],
    ostroslupy: ['liczba', 'odwrotnie', 'odwrotnie', 'krawedzieBoczne', 'nazwa'],
    rysunki: ['g3', 'g5', 'g6', 'o4', 'o5', 'o6'] },
];

const graniastoslupy = generator('kl4.figury.graniastoslupy', 'figury', 'kl4.prostopadloscian', (los, poziom) => {
  const { boki, formy: rodzaje, ostroslupy, rysunki } = GRANIASTOSLUPY_NA_POZIOMIE[poziom === 1 ? 0 : 1];
  if (los.wybierz([false, true])) {
    return los.wybierz([false, true])
      ? rozpoznawanie(los, los.wybierz(Object.keys(NAZWY_BRYL)))
      // Bez czworościanu i graniastosłupa czworokątnego: ich podstawę można wskazać na kilka sposobów.
      : elementy(los, los.wybierz(rysunki), los.wybierz(PYTANIA_O_ELEMENTY));
  }
  if (los.wybierz([false, true])) {
    // Ostrosłup czworokątny (w przeciwieństwie do graniastosłupa) nie ma odpowiednika w „prostopadloscian”.
    return FORMY_OSTROSLUPOW[los.wybierz(ostroslupy)](los, los.wybierz([...boki, 4]));
  }
  return FORMY_GRANIASTOSLUPOW[los.wybierz(rodzaje)](los, los.wybierz(boki));
});

export default [katy, proste, okrag, wielokaty, obwod, pole, prostopadloscian, graniastoslupy];
