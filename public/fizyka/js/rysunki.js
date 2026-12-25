// Wykresy do pytań. Rysunek i jego wersja tekstowa wynikają wyłącznie z klucza pytania, więc silnik quizu
// pozostaje bez zmian. SVG powstaje lokalnie i trafia tylko do <img>.

const CIEMNY = '#222222';
const LINIA = '#1f5fa8';
const napis = (x, y, t, { kotwica = 'middle', rozmiar = 13 } = {}) =>
  `<text x="${x}" y="${y}" font-size="${rozmiar}" text-anchor="${kotwica}" fill="${CIEMNY}" font-family="Arial, Helvetica, sans-serif">${t}</text>`;
const zaokr = (x) => Math.round(x * 10) / 10;

// Układ współrzędnych 320×240 z podziałkami; skala dobrana do danych.
// gesta: linie pomocnicze co 1 jednostkę (co 5 wyraźniejsze), a wysokość rośnie tak, by dało się je policzyć.
export function wykres({ punkty, osX, osY, tytul, yMin = 0, krzywa = null, gesta = false }) {
  const xs = punkty.map((p) => p[0]);
  const ys = punkty.map((p) => p[1]);
  const xMax = Math.max(...xs);
  const krok = (zakres) => [1, 2, 5, 10, 20, 50, 100].find((k) => zakres / k <= 8) ?? 200;
  const dol = Math.min(yMin, ...ys);
  const gora = Math.max(1, ...ys);
  const ky = krok(gora - dol);
  const y0 = Math.floor(dol / ky) * ky;
  const y1 = Math.ceil(gora / ky) * ky;
  const kx = krok(xMax);
  const px = (x) => zaokr(46 + (x / xMax) * 254);
  const H = gesta ? Math.max(176, (y1 - y0) * 5) : 176; // wysokość pola wykresu
  const dolY = 24 + H;
  const py = (y) => zaokr(dolY - ((y - y0) / (y1 - y0 || 1)) * H);
  let s = '';
  if (gesta) {
    const pomocnicza = (x1, y1p, x2, y2, piata) => `<line x1="${x1}" y1="${y1p}" x2="${x2}" y2="${y2}" stroke="${piata ? '#bbbbbb' : '#e4e4e4'}" stroke-width="${piata ? 1 : 0.6}"/>`;
    for (let x = 1; x <= xMax; x++) if (x % kx) s += pomocnicza(px(x), 24, px(x), dolY, x % 5 === 0);
    for (let y = y0 + 1; y < y1; y++) if (y % ky) s += pomocnicza(46, py(y), 300, py(y), y % 5 === 0);
  }
  for (let x = 0; x <= xMax; x += kx) s += `<line x1="${px(x)}" y1="24" x2="${px(x)}" y2="${dolY}" stroke="${gesta ? '#999999' : '#dddddd'}" stroke-width="1"/>${napis(px(x), dolY + 16, x)}`;
  for (let y = y0; y <= y1; y += ky) s += `<line x1="46" y1="${py(y)}" x2="300" y2="${py(y)}" stroke="${gesta ? '#999999' : '#dddddd'}" stroke-width="1"/>${napis(40, py(y) + 4, String(y).replace('-', '−'), { kotwica: 'end' })}`;
  s += `<line x1="46" y1="${py(Math.max(y0, 0))}" x2="308" y2="${py(Math.max(y0, 0))}" stroke="${CIEMNY}" stroke-width="2"/>`;
  s += `<line x1="46" y1="${dolY + 3}" x2="46" y2="16" stroke="${CIEMNY}" stroke-width="2"/>`;
  s += napis(300, dolY + 34, osX, { kotwica: 'end' });
  s += napis(8, 14, osY, { kotwica: 'start' });
  const linia = krzywa ?? punkty;
  s += `<polyline fill="none" stroke="${LINIA}" stroke-width="3" points="${linia.map(([x, y]) => `${px(x)},${py(y)}`).join(' ')}"/>`;
  if (!krzywa) s += punkty.map(([x, y]) => `<circle cx="${px(x)}" cy="${py(y)}" r="3.5" fill="${LINIA}"/>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 ${dolY + 40}" width="320" height="${dolY + 40}" role="img"><title>${tytul}</title>${s}</svg>`;
}

const punktyZ = (tekst) => tekst.split(';').map((p) => p.split(',').map(Number));
const lista = (punkty, x, y) => punkty.map(([a, b]) => `${x} = ${a}: ${y} = ${String(b).replace('-', '−')}`).join('; ');

// Zwraca { src, alt, opis } albo null dla pytania bez rysunku.
export function rysunekPytania(klucz) {
  let dane;
  let m;
  if ((m = /:(st|vt):([\d,;]+):/.exec(klucz)) && /wykres/.test(klucz)) {
    const [, rodzaj, p] = m;
    const punkty = punktyZ(p);
    const droga = rodzaj === 'st';
    dane = {
      svg: wykres({ punkty, osX: 't [s]', osY: droga ? 's [m]' : 'v [m/s]', tytul: droga ? 'Wykres drogi od czasu' : 'Wykres prędkości od czasu', gesta: true }),
      alt: droga ? 'Wykres zależności drogi od czasu' : 'Wykres zależności prędkości od czasu',
      opis: `Punkty załamania wykresu (między nimi linie proste): ${lista(punkty, 't w s', droga ? 's w m' : 'v w m/s')}.`,
    };
  } else if ((m = /:topn:([-\d,;]+):/.exec(klucz))) {
    const punkty = punktyZ(m[1]);
    dane = {
      svg: wykres({ punkty, osX: 't [min]', osY: 'temperatura [°C]', tytul: 'Wykres temperatury od czasu' }),
      alt: 'Wykres temperatury ogrzewanej substancji w czasie',
      opis: `Punkty załamania wykresu (między nimi linie proste): ${lista(punkty, 't w min', 'temperatura w °C')}.`,
    };
  } else if ((m = /:xt:(\d+),(\d+),(\d+):/.exec(klucz))) {
    const [A, T, n] = m.slice(1).map(Number);
    const krzywa = Array.from({ length: 24 * n + 1 }, (_, i) => [(i * T) / 24, A * Math.cos((2 * Math.PI * i) / 24)]);
    dane = {
      svg: wykres({ punkty: [[0, -A], [n * T, A]], krzywa, osX: 't [s]', osY: 'x [cm]', tytul: 'Wykres położenia od czasu', yMin: -A, gesta: true }),
      alt: 'Wykres położenia drgającego ciała od czasu w kształcie fali',
      opis: `Ciało startuje w największym dodatnim wychyleniu x = ${A} cm. Do największego wychylenia po przeciwnej stronie (x = −${A} cm) dochodzi po ${T / 2} s, a do punktu startu wraca po ${T} s. Zapis obejmuje ${n * T} s.`,
    };
  } else return null;
  return { src: `data:image/svg+xml,${encodeURIComponent(dane.svg)}`, alt: `${dane.alt}. Pod rysunkiem jest wersja tekstowa.`, opis: dane.opis };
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
