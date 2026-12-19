// Klasa V – diagramy obrazkowe (pp2017 XIII.2).
//
// Diagram to rzędy symboli z legendą: liczbę trzeba odczytać z grafiki, licząc
// symbole. Analizy danych (sumy, różnice, progi) i konteksty pochodzą z dane.js.

import { generator, trzy, rozne, rosnaco } from './pomoc.js';
import { KONTEKSTY, TABELA, talia, suma, dodawanie, lista } from './dane.js';

const SYMBOL = '■';
const SKROTY = ['pon.', 'wt.', 'śr.', 'czw.', 'pt.'];
// Konteksty z dane.js mają klasy 4a–4e; w klasie V pokazujemy 5a–5e.
// Zamiana dotyczy tylko tekstu dla ucznia, klucze zostają bez zmian.
const klasaV = (x) => (typeof x === 'string' ? x.replace(/\b4(?=[a-e]\b)/g, '5') : x);

const W_DNIU = ['w poniedziałek', 'we wtorek', 'w środę', 'w czwartek', 'w piątek'];
const wielka = (t) => t[0].toUpperCase() + t.slice(1);

// Zdania o diagramie w języku jego kontekstu; "i", "j" to numery rzędów.
function zdania(k) {
  // Zwykła spacja: odpowiedź w zadaniu i w omówieniu ma być tym samym tekstem.
  const ile = (n) => k.ile(n).replace('\u00a0', ' ');
  if (k.nazwa(0).startsWith('klasa ')) {
    return {
      roznica: (i, j, d) => `Klasa ${k.nazwy[i]} zebrała o ${ile(d)} więcej niż klasa ${k.nazwy[j]}`,
      razem: (n) => `Wszystkie klasy zebrały razem ${ile(n)}`,
      skrajna: (rodzaj, i) => `${wielka(rodzaj)} makulatury zebrała klasa ${k.nazwy[i]}`,
    };
  }
  const czas = k.rzecz === 'książek' ? 'wypożyczono' : 'sprzedano';
  return {
    roznica: (i, j, d) => `${wielka(W_DNIU[i])} ${czas} o ${ile(d)} więcej niż ${W_DNIU[j]}`,
    razem: (n) => `Od poniedziałku do piątku ${czas} razem ${ile(n)}`,
    skrajna: (rodzaj, i) => `${wielka(rodzaj)} ${k.rzecz} ${czas} ${W_DNIU[i]}`,
  };
}

const DODATKOWE = {
  // Ile symboli powinien mieć ukryty rząd, jeśli znana jest suma?
  brakujacy({ k, liczby, idx, skala }) {
    const ukryty = idx.at(-1);
    const znane = liczby.slice(0, -1);
    const razem = suma(liczby);
    const w = liczby[ukryty] / skala;
    return {
      pytanie: `Razem było ${k.ile(razem)}. Ile symboli ${SYMBOL} powinien mieć rząd oznaczony „?”?`,
      w,
      ukryty,
      bledy: [liczby[ukryty], w + 1, w - 1, w + 2],
      klucz: `${rosnaco(znane)}:${razem}`,
      opis: `Pozostałe rzędy to razem ${dodawanie(znane)}. W ukrytym rzędzie jest ${razem} − ${suma(znane)} = ${liczby[ukryty]}, a ${liczby[ukryty]} : ${skala} = ${w}.`,
    };
  },
  // Które zdanie o diagramie jest prawdziwe? Treść pytania nie wymienia zdań,
  // więc zestaw zdań wynika z samego diagramu (jeden diagram to jedno zadanie).
  wniosek({ k, liczby, idx, skala }) {
    const [i, j] = [idx[0], idx.at(-1)].sort((a, b) => liczby[b] - liczby[a]);
    const d = liczby[i] - liczby[j];
    const razem = suma(liczby);
    const max = liczby.indexOf(Math.max(...liczby));
    const min = liczby.indexOf(Math.min(...liczby));
    const zd = zdania(k);
    // Każda para: zdanie prawdziwe i jego fałszywy odpowiednik.
    const pary = [
      [zd.roznica(i, j, d), zd.roznica(j, i, d)],
      [zd.razem(razem), zd.razem(razem + liczby[min])],
      [zd.skrajna('najwięcej', max), zd.skrajna('najwięcej', min)],
      [zd.skrajna('najmniej', min), zd.skrajna('najmniej', max)],
    ];
    const powody = [
      `${liczby[i]} − ${liczby[j]} = ${d}`,
      dodawanie(liczby),
      `największa z liczb to ${liczby[max]}`,
      `najmniejsza z liczb to ${liczby[min]}`,
    ];
    const nr = (razem / skala) % pary.length;
    const [dobre, ...reszta] = [...pary.slice(nr), ...pary.slice(0, nr)];
    const zle = reszta.map((p) => p[1]);
    return {
      pytanie: 'Które zdanie o diagramie jest prawdziwe?',
      tekst: dobre[0],
      zle,
      klucz: [dobre[0], ...zle].sort().join('|'),
      opis: `Po odczytaniu: ${lista(liczby.map((x, n) => `${k.nazwy[n]} – ${x}`))}. Sprawdzamy prawdziwe zdanie: ${powody[nr]}. Pozostałe zdania nie zgadzają się z tymi liczbami.`,
    };
  },
};

const rozdaj = talia([
  ['dokladnie', 'ekstremum', 'roznica', 'suma'],
  ['suma', 'roznica', 'wszystkie', 'prog', 'wiecejO'],
  ['kontra', 'cel', 'brakujacy', 'wniosek', 'prog'],
]);

const diagramy = generator('kl5.dane.diagramy', 'dane', 'kl5.diagramy', (los, poziom) => rozdaj(los, poziom, (typ) => {
  const k = los.wybierz(KONTEKSTY);
  const idx = [0, 1, 2, 3, 4].slice(0, poziom === 1 ? 4 : 5);
  const skala = los.wybierz([[2, 5, 10], [4, 5, 20], [15, 25, 50]][poziom - 1]);
  const symbole = rozne(idx.length, () => los.calkowita(1, poziom === 1 ? 6 : 8));
  const liczby = symbole.map((n) => n * skala);
  const wynik = (TABELA[typ] ?? DODATKOWE[typ])({ los, poziom, k, liczby, idx, skala });
  if (!wynik) return null;
  const { pytanie, klucz, opis, w, bledy, wybor, zakres, ukryty, tekst, zle } = wynik;

  // Rząd to jedna nierozdzielna całość: symbole nie przechodzą do innego wiersza niż nazwa.
  const nazwa = (i) => (k.nazwy[i].length > 2 ? SKROTY[i] : k.nazwy[i]);
  const rzedy = idx.map((i) => `${nazwa(i)}\u00a0${i === ukryty ? '?' : SYMBOL.repeat(symbole[i])}`);
  // Nagłówek, legenda, każdy rząd i pytanie w osobnych liniach.
  const tresc = [`Diagram: ${k.naglowek.toLowerCase()}`, `(${SYMBOL}\u00a0=\u00a0${skala})`, ...rzedy, pytanie].join('\n');

  let poprawna;
  let dystraktory;
  if (tekst) {
    [poprawna, dystraktory] = [tekst, zle];
  } else if (wybor !== undefined) {
    poprawna = k.nazwy[wybor];
    dystraktory = los.tasuj(idx.filter((i) => i !== wybor)).slice(0, 3).map((i) => k.nazwy[i]);
  } else {
    poprawna = w;
    // Pierwszy błąd: policzone symbole bez legendy.
    const liczbaPozycji = typ === 'prog';
    const bezLegendy = !liczbaPozycji && typ !== 'brakujacy' && w % skala === 0 ? [w / skala] : [];
    dystraktory = trzy(los, w, [...bezLegendy, ...bledy], undefined, { dobre: (x) => !zakres || x <= zakres });
  }
  const odczyt = lista(idx.filter((i) => i !== ukryty).map((i) => `${nazwa(i)} ${symbole[i]} · ${skala} = ${liczby[i]}`));
  // Odpowiedź zależy od przypisania liczb do nazw tylko w zadaniach o pozycjach i zdaniach.
  const uklad = wybor === undefined && !tekst ? `${skala}` : `${skala}:${k.naglowek}:${symbole}`;
  return {
    klucz: `kl5.diagramy:${typ}:${uklad}:${klucz}`,
    tresc: klasaV(tresc),
    poprawna: klasaV(poprawna),
    dystraktory: dystraktory.map(klasaV),
    omowienie: klasaV(`Jeden ${SYMBOL} oznacza ${skala}, więc liczymy symbole w rzędach: ${odczyt}. ${opis} Odpowiedź: ${poprawna}.`),
  };
}));

export default [diagramy];
