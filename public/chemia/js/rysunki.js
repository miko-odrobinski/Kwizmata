// Rysunki do pytań: piktogramy, wykres rozpuszczalności, wzory strukturalne i zapis atomu. Wynikają wyłącznie z klucza pytania;
// SVG powstaje lokalnie i trafia tylko do <img>.

import { wykres } from '../../fizyka/js/rysunki.js';
import { ROZPUSZCZALNOSC, TEMPERATURY, PIERWIASTKI } from './generatory/dane.js';
import { svgStruktury, polstrukturalny, svgZapisuAZ } from './struktury.js';

const CZARNY = 'fill="#111111"';
// Uproszczone symbole na białym rombie z czerwoną ramką (układ współrzędnych 0–120).
const SYMBOLE = {
  GHS01: { opis: 'wybuchająca bomba', d: `<circle ${CZARNY} cx="54" cy="76" r="17"/><path stroke="#111111" stroke-width="6" stroke-linecap="round" fill="none" d="M62 62 L70 50 M74 46 L76 30 M78 50 L94 42 M80 58 L96 66 M66 42 L56 30 M48 52 L32 46"/><circle ${CZARNY} cx="88" cy="30" r="4"/><circle ${CZARNY} cx="38" cy="30" r="4"/><circle ${CZARNY} cx="84" cy="78" r="4"/>` },
  GHS02: { opis: 'płomień nad poziomą kreską', d: `<path ${CZARNY} d="M62 26 C66 44 84 50 80 68 C78 80 70 84 60 84 C48 84 40 76 40 66 C40 56 48 52 50 44 C54 50 54 54 56 58 C62 50 56 38 62 26 Z"/><rect ${CZARNY} x="36" y="88" width="48" height="6"/>` },
  GHS03: { opis: 'płomień nad okręgiem', d: `<path ${CZARNY} d="M60 24 C64 36 76 40 72 52 C70 58 66 60 60 60 C52 60 46 55 47 48 C48 42 54 40 54 34 C58 40 58 42 59 44 C62 38 58 32 60 24 Z"/><circle cx="60" cy="76" r="13" fill="none" stroke="#111111" stroke-width="7"/><rect ${CZARNY} x="34" y="92" width="52" height="6"/>` },
  GHS04: { opis: 'butla na gaz', d: `<g transform="rotate(-20 60 62)"><rect ${CZARNY} x="28" y="50" width="56" height="24" rx="12"/><rect ${CZARNY} x="83" y="57" width="10" height="10"/><rect ${CZARNY} x="92" y="53" width="5" height="18"/></g>` },
  GHS05: { opis: 'dwie probówki, z których kapie ciecz niszcząca dłoń i płytkę', d: `<path ${CZARNY} d="M30 36 L52 46 L48 55 L26 45 Z M90 36 L68 46 L72 55 L94 45 Z"/><circle ${CZARNY} cx="46" cy="62" r="3"/><circle ${CZARNY} cx="44" cy="70" r="3"/><circle ${CZARNY} cx="74" cy="62" r="3"/><circle ${CZARNY} cx="76" cy="70" r="3"/><path ${CZARNY} d="M26 80 H40 L44 75 L48 80 H56 V90 H26 Z M64 78 H70 C72 86 78 86 80 78 H94 V88 H64 Z"/>` },
  GHS06: { opis: 'czaszka i skrzyżowane piszczele', d: `<path ${CZARNY} d="M60 26 C46 26 38 35 38 46 C38 53 42 57 47 59 V68 H73 V59 C78 57 82 53 82 46 C82 35 74 26 60 26 Z"/><circle cx="51" cy="46" r="6" fill="#ffffff"/><circle cx="69" cy="46" r="6" fill="#ffffff"/><path stroke="#111111" stroke-width="7" stroke-linecap="round" d="M38 76 L82 96 M82 76 L38 96"/>` },
  GHS07: { opis: 'wykrzyknik', d: `<path ${CZARNY} d="M52 30 H68 L64 74 H56 Z"/><circle ${CZARNY} cx="60" cy="88" r="7"/>` },
  GHS08: { opis: 'popiersie człowieka z jasną gwiazdą na piersi', d: `<circle ${CZARNY} cx="60" cy="36" r="13"/><path ${CZARNY} d="M36 94 V68 C36 56 46 52 52 52 H68 C74 52 84 56 84 68 V94 Z"/><path fill="#ffffff" d="M60 56 L64 68 L77 66 L67 74 L74 86 L63 79 L58 92 L56 79 L43 82 L53 73 L45 64 L57 68 Z"/>` },
  GHS09: { opis: 'uschnięte drzewo i martwa ryba', d: `<path stroke="#111111" stroke-width="5" fill="none" stroke-linecap="round" d="M46 84 V34 M46 52 L32 40 M46 46 L60 34 M46 66 L34 58"/><rect ${CZARNY} x="28" y="84" width="64" height="5"/><path ${CZARNY} d="M58 74 C66 64 80 64 86 74 C80 82 66 82 58 74 L52 82 V66 Z"/><circle cx="78" cy="72" r="2.5" fill="#ffffff"/>` },
};

export const svgPiktogramu = (kod) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-4 -4 128 128" width="120" height="120" role="img"><title>Znak ostrzegawczy</title><path d="M60 4 L116 60 L60 116 L4 60 Z" fill="#ffffff" stroke="#d01c1f" stroke-width="7"/>${SYMBOLE[kod].d}</svg>`;

// Zwraca { src, alt, opis } albo null dla pytania bez rysunku.
export function rysunekPytania(klucz) {
  let m;
  let svg;
  let alt;
  let opis;
  if ((m = /:pikt:(GHS\d\d)$/.exec(klucz))) {
    svg = svgPiktogramu(m[1]);
    alt = 'Piktogram ostrzegawczy';
    opis = `Czerwony romb z białym tłem, a w nim: ${SYMBOLE[m[1]].opis}.`;
  } else if ((m = /\.wykres:rozp:([a-z0-9]+):/.exec(klucz))) {
    const [nazwa, wartosci] = ROZPUSZCZALNOSC[m[1]];
    const punkty = TEMPERATURY.map((t, i) => [t, wartosci[i]]);
    svg = wykres({ punkty, osX: 't [°C]', osY: 'g / 100 g wody', tytul: 'Wykres rozpuszczalności', gesta: false });
    alt = `Wykres rozpuszczalności ${nazwa} w zależności od temperatury`;
    opis = `Punkty wykresu: ${punkty.map(([t, r]) => `${t} °C – ${r} g`).join('; ')}.`;
  } else if ((m = /:struktura:(en|yn|ol|kwas):(\d)$/.exec(klucz))) {
    svg = svgStruktury(m[1], Number(m[2]));
    alt = 'Wzór strukturalny związku';
    opis = `Ten sam związek zapisany półstrukturalnie: ${polstrukturalny(m[1], Number(m[2]))}.`;
  } else if ((m = /:zapisAZ:(\d+):(\d+):[np]$/.exec(klucz))) {
    const [z, a] = [Number(m[1]), Number(m[2])];
    const symbol = PIERWIASTKI.find((p) => p[0] === z)[1];
    svg = svgZapisuAZ(symbol, z, a);
    alt = 'Zapis atomu z dwiema liczbami przed symbolem';
    opis = `Symbol ${symbol}; przed nim u góry liczba ${a}, a u dołu liczba ${z}.`;
  } else return null;
  return { src: `data:image/svg+xml,${encodeURIComponent(svg)}`, alt: `${alt}. Pod rysunkiem jest wersja tekstowa.`, opis };
}

export function czesciRysunku({ klucz }, element) {
  const rysunek = rysunekPytania(klucz);
  if (!rysunek) return [];
  const obraz = element('img', 'rysunek');
  obraz.src = rysunek.src;
  obraz.alt = rysunek.alt;
  const tekstowa = element('details', 'wersja-tekstowa');
  tekstowa.append(element('summary', '', 'Wersja tekstowa (bez rysunku)'), element('p', '', rysunek.opis));
  return [obraz, tekstowa];
}
