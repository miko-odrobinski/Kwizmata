// Rysunki SVG wzorów strukturalnych związków o prostym łańcuchu (C1–C4) i zapisu atomu z liczbami A i Z.
// rodzaj: 'en' | 'yn' (wiązanie wielokrotne przy pierwszym węglu), 'ol' (grupa OH), 'kwas' (grupa COOH).

const FONT = 'fill="#222222" font-family="Arial, Helvetica, sans-serif" text-anchor="middle"';
const KRATKA = 46;

export function polstrukturalny(rodzaj, n) {
  if (rodzaj === 'ol') return `${['CH₃', ...Array(n - 1).fill('CH₂')].join('–')}–OH`;
  if (rodzaj === 'kwas') return n === 1 ? 'HCOOH' : `${['CH₃', ...Array(n - 2).fill('CH₂')].join('–')}–COOH`;
  const poczatek = rodzaj === 'en' ? ['CH₂', n > 2 ? 'CH' : 'CH₂'] : ['HC', n > 2 ? 'C' : 'CH'];
  const reszta = n > 2 ? [...Array(n - 3).fill('CH₂'), 'CH₃'] : [];
  return `${poczatek.join(rodzaj === 'en' ? '=' : '≡')}${reszta.map((x) => `–${x}`).join('')}`;
}

// Zawartość rysunku (bez znacznika <svg>) w układzie o wysokości 130; zwraca też szerokość.
export function cialoStruktury(rodzaj, n) {
  const czesci = [];
  const atom = (s, x, y) => czesci.push(`<text x="${x}" y="${y + 6}" font-size="17" ${FONT}>${s}</text>`);
  const kreska = (x1, y1, x2, y2) => czesci.push(`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#222222" stroke-width="2"/>`);
  const wiazanie = (x, rzad) => { // poziome, od atomu w x do atomu w x + KRATKA
    for (const dy of { 1: [0], 2: [-3, 3], 3: [-5, 0, 5] }[rzad]) kreska(x + 11, 65 + dy, x + KRATKA - 11, 65 + dy);
  };
  const rzad = (i) => (i === 0 && n > 1 ? { en: 2, yn: 3 }[rodzaj] ?? 1 : 1);
  const xC = (i) => 66 + i * KRATKA;
  for (let i = 0; i < n; i++) {
    const x = xC(i);
    atom('C', x, 65);
    if (i < n - 1) wiazanie(x, rzad(i));
    const karboks = rodzaj === 'kwas' && i === n - 1;
    const grupa = (rodzaj === 'ol' || rodzaj === 'kwas') && i === n - 1;
    let wodory = 4 - (i > 0 ? rzad(i - 1) : 0) - (i < n - 1 ? rzad(i) : 0) - (grupa ? 1 : 0) - (karboks ? 2 : 0);
    if (i === 0 && wodory > 0) { atom('H', x - KRATKA, 65); kreska(x - KRATKA + 11, 65, x - 11, 65); wodory--; }
    if (i === n - 1 && !grupa && wodory > 0) { wiazanie(x, 1); atom('H', x + KRATKA, 65); wodory--; }
    if (wodory > 0) { atom('H', x, 22); kreska(x, 34, x, 52); wodory--; }
    if (wodory > 0) { atom('H', x, 108); kreska(x, 78, x, 96); }
    if (karboks) { atom('O', x, 22); kreska(x - 3, 34, x - 3, 52); kreska(x + 3, 34, x + 3, 52); }
    if (grupa) { wiazanie(x, 1); atom('O', x + KRATKA, 65); wiazanie(x + KRATKA, 1); atom('H', x + 2 * KRATKA, 65); }
  }
  const prawy = xC(n - 1) + (rodzaj === 'ol' || rodzaj === 'kwas' ? 2 * KRATKA : KRATKA);
  return { czesci: czesci.join(''), szerokosc: prawy + 20 };
}

export function svgStruktury(rodzaj, n) {
  const { czesci, szerokosc } = cialoStruktury(rodzaj, n);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${szerokosc} 130" width="${szerokosc}" height="130" role="img"><title>Wzór strukturalny</title><rect x="0" y="0" width="${szerokosc}" height="130" fill="#ffffff"/>${czesci}</svg>`;
}

export const svgZapisuAZ = (symbol, z, a) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 90" width="140" height="90" role="img"><title>Zapis atomu</title><rect x="0" y="0" width="140" height="90" fill="#ffffff"/><text x="68" y="36" font-size="22" fill="#222222" font-family="Arial, Helvetica, sans-serif" text-anchor="end">${a}</text><text x="68" y="70" font-size="22" fill="#222222" font-family="Arial, Helvetica, sans-serif" text-anchor="end">${z}</text><text x="72" y="62" font-size="46" fill="#222222" font-family="Arial, Helvetica, sans-serif">${symbol}</text></svg>`;
