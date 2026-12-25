// Rysunki brył do pytań klasy IV (wymagania 4.18 i 4.19). SVG powstaje lokalnie z modelu 3D
// (krawędzie niewidoczne są przerywane) i trafia tylko do <img>. Rysunek wynika z klucza pytania,
// dzięki czemu silnik quizu pozostaje bez zmian.

const LITERY = 'ABCDEFGHIJKL';

// Litery, którymi oznaczone są rysunki do rozpoznawania (nie zdradzają nazwy bryły).
export const BRYLY_DO_ROZPOZNANIA = Object.freeze({
  g3: 'G', o4: 'H', walec: 'K', prostopadloscian: 'L', o3: 'M', g5: 'N',
  stozek: 'P', o5: 'R', szescian: 'T', g6: 'U', kula: 'W', o6: 'Z',
});

// Nazwy wierzchołków: graniastosłup „g5” (dolna i górna podstawa), ostrosłup „o4” (podstawa i S).
export function wierzcholki(kod) {
  const n = Number(kod.slice(1));
  const dol = [...LITERY.slice(0, n)];
  return kod[0] === 'g' ? { n, dol, gora: [...LITERY.slice(n, 2 * n)] } : { n, dol, szczyt: 'S' };
}

const KAT_STARTU = { g3: -150, g5: -120, g6: -126, o3: -145, o4: -98, o5: -119, o6: -113 };
const KRESKA = 'stroke="#1f5fa8" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"';
const UKRYTA = 'stroke="#1f5fa8" stroke-width="1.5" stroke-dasharray="5 4"';
const napis = (x, y, t, rozmiar = 16) =>
  `<text x="${x}" y="${y}" font-size="${rozmiar}" text-anchor="middle" fill="#222222" font-weight="bold" font-family="Arial, Helvetica, sans-serif">${t}</text>`;
const zaokr = (x) => Math.round(x * 10) / 10;

// Wielościan: punkty [X, Y (w głąb), Z (w górę)] i ściany jako listy numerów punktów.
function model(kod) {
  if (kod === 'szescian' || kod === 'prostopadloscian') {
    const [a, b, c] = kod === 'szescian' ? [100, 100, 100] : [170, 90, 70];
    const dol = [[0, 0], [a, 0], [a, b], [0, b]];
    return { ...graniastoslup(dol, c), s: 0.45, k: 0.35 };
  }
  const n = Number(kod.slice(1));
  const R = 92;
  const dol = Array.from({ length: n }, (_, i) => {
    const f = ((KAT_STARTU[kod] + (360 / n) * i) * Math.PI) / 180;
    return [R * Math.cos(f), R * Math.sin(f)];
  });
  if (kod[0] === 'g') return { ...graniastoslup(dol, 105), s: 0.12, k: 0.42 };
  const punkty = [...dol.map(([x, y]) => [x, y, 0]), [0, 0, 150]];
  const sciany = [dol.map((_, i) => i), ...dol.map((_, i) => [i, (i + 1) % n, n])];
  return { punkty, sciany, s: 0.12, k: 0.5 };
}

function graniastoslup(dol, wysokosc) {
  const n = dol.length;
  const punkty = [...dol.map(([x, y]) => [x, y, 0]), ...dol.map(([x, y]) => [x, y, wysokosc])];
  const nr = dol.map((_, i) => i);
  return { punkty, sciany: [nr, nr.map((i) => i + n), ...nr.map((i) => [i, (i + 1) % n, ((i + 1) % n) + n, i + n])] };
}

const srodek = (lista) => lista[0].map((_, j) => lista.reduce((s, p) => s + p[j], 0) / lista.length);

// Krawędzie z informacją o widoczności: widoczna, gdy należy do ściany zwróconej do patrzącego.
export function krawedzie(kod) {
  const { punkty, sciany, s, k } = model(kod);
  const wnetrze = srodek(punkty);
  const wynik = new Map();
  for (const sciana of sciany) {
    const [a, b, c] = sciana.map((i) => punkty[i]);
    const u = b.map((x, j) => x - a[j]);
    const v = c.map((x, j) => x - a[j]);
    let norm = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const naZewnatrz = srodek(sciana.map((i) => punkty[i])).map((x, j) => x - wnetrze[j]);
    if (norm.reduce((suma, x, j) => suma + x * naZewnatrz[j], 0) < 0) norm = norm.map((x) => -x);
    const widoczna = norm[0] * s - norm[1] + norm[2] * k > 0;
    sciana.forEach((i, j) => {
      const l = sciana[(j + 1) % sciana.length];
      const para = i < l ? `${i}-${l}` : `${l}-${i}`;
      wynik.set(para, wynik.get(para) || widoczna);
    });
  }
  return [...wynik].map(([para, widoczna]) => ({ konce: para.split('-').map(Number), widoczna }));
}

// Rzut wielościanu wpasowany w pole o środku (cx, cy); etykiety są odsunięte na zewnątrz.
function wieloscian(kod, cx, cy, skala, opisany) {
  const { punkty, s, k } = model(kod);
  const rzut = punkty.map(([x, y, z]) => [x + s * y, -z - k * y]);
  const granice = [0, 1].map((j) => [Math.min(...rzut.map((p) => p[j])), Math.max(...rzut.map((p) => p[j]))]);
  const ekran = rzut.map((p) => p.map((x, j) => zaokr((x - (granice[j][0] + granice[j][1]) / 2) * skala + [cx, cy][j])));
  let svg = krawedzie(kod)
    .sort((a, b) => Number(a.widoczna) - Number(b.widoczna))
    .map(({ konce: [a, b], widoczna }) => `<line x1="${ekran[a][0]}" y1="${ekran[a][1]}" x2="${ekran[b][0]}" y2="${ekran[b][1]}" ${widoczna ? KRESKA : UKRYTA}/>`)
    .join('');
  if (!opisany) return svg;
  const { n, dol, gora, szczyt } = wierzcholki(kod);
  const nazwy = [...dol, ...(gora ?? [szczyt])];
  const srodki = [srodek(ekran.slice(0, n)), gora ? srodek(ekran.slice(n)) : null];
  ekran.forEach(([x, y], i) => {
    const od = srodki[i < n ? 0 : 1];
    const [dx, dy] = od ? [x - od[0], y - od[1]] : [0, -1];
    const d = Math.hypot(dx, dy) || 1;
    svg += `<circle cx="${x}" cy="${y}" r="3" fill="#1f5fa8"/>`;
    svg += napis(zaokr(x + (dx / d) * 14), zaokr(y + (dy / d) * 14 + 6), nazwy[i]);
  });
  return svg;
}

const OKRAGLE = {
  walec: `<path d="M95 70 L95 190 A65 20 0 0 0 225 190 L225 70" fill="none" ${KRESKA}/><path d="M95 190 A65 20 0 0 1 225 190" fill="none" ${UKRYTA}/><ellipse cx="160" cy="70" rx="65" ry="20" fill="none" ${KRESKA}/>`,
  stozek: `<path d="M160 40 L90 188 A70 22 0 0 0 230 188 Z" fill="none" ${KRESKA}/><path d="M90 188 A70 22 0 0 1 230 188" fill="none" ${UKRYTA}/>`,
  kula: `<circle cx="160" cy="130" r="85" fill="none" ${KRESKA}/><path d="M75 130 A85 26 0 0 1 245 130" fill="none" ${UKRYTA}/><path d="M75 130 A85 26 0 0 0 245 130" fill="none" ${KRESKA}/>`,
};

const dokument = (wysokosc, tytul, opis, tresc) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 ${wysokosc}" width="320" height="${wysokosc}" role="img"><title>${tytul}</title><desc>${opis}</desc>${tresc}</svg>`;

// Rysunek do rozpoznawania (z literą) albo z nazwanymi wierzchołkami.
export function rysunekSvg(kod, opisany = false) {
  const bryla = OKRAGLE[kod] ?? wieloscian(kod, 160, opisany ? 130 : 135, 0.95, opisany);
  const litera = opisany ? '' : napis(20, 28, BRYLY_DO_ROZPOZNANIA[kod], 20);
  return dokument(250, 'Rysunek do pytania', 'Krawędzie niewidoczne narysowano linią przerywaną.', litera + bryla);
}

// Ilustracja w Kompendium (klasa IV): elementy graniastosłupa i ostrosłupa. Plik SVG powstaje z tej funkcji,
// a „opis” musi być taki sam jak tekst alternatywny w haśle.
export function ilustracjaElementow() {
  return dokument(230, 'Elementy graniastosłupa i ostrosłupa',
    'Po lewej graniastosłup trójkątny ABCDEF o podstawach ABC i DEF. Po prawej ostrosłup czworokątny ABCDS o podstawie ABCD i wierzchołku S. Krawędzie niewidoczne są przerywane.',
    `${wieloscian('g3', 80, 110, 0.66, true)}${napis(80, 220, 'graniastosłup', 13)}${wieloscian('o4', 240, 110, 0.66, true)}${napis(240, 220, 'ostrosłup', 13)}`);
}

// Opisy słowne: te same informacje, które widać na rysunku, bez nazw, o które pyta zadanie.
const OPISY_BRYL_OKRAGLYCH = {
  walec: 'Na dole i na górze są dwie jednakowe płaskie części w kształcie kół. Łączy je powierzchnia zakrzywiona.',
  stozek: 'Na dole jest jedna płaska część w kształcie koła. Powierzchnia zakrzywiona zwęża się od niej ku górze do jednego punktu.',
  kula: 'Cała powierzchnia jest zakrzywiona, a każdy jej punkt leży tak samo daleko od środka.',
  szescian: 'Liczba płaskich ścian: 6. Każda z nich to kwadrat tej samej wielkości.',
  prostopadloscian: 'Liczba płaskich ścian: 6. Wszystkie są prostokątami. Długość, szerokość i wysokość bryły są różne.',
};

function opisKsztaltu(kod) {
  if (OPISY_BRYL_OKRAGLYCH[kod]) return OPISY_BRYL_OKRAGLYCH[kod];
  const n = Number(kod.slice(1));
  const boki = `${n} ${n < 5 ? 'boki' : 'boków'}`;
  return kod[0] === 'g'
    ? `Na dole i na górze są dwie jednakowe płaskie ściany: wielokąty, z których każdy ma ${boki}. Liczba pozostałych ścian: ${n}. Każda z nich to prostokąt.`
    : `Na dole jest jedna płaska ściana: wielokąt, który ma ${boki}. Liczba pozostałych ścian: ${n}. Każda z nich to trójkąt, a wszystkie spotykają się w jednym punkcie u góry.`;
}

function opisWierzcholkow(kod) {
  const { dol, gora, szczyt } = wierzcholki(kod);
  const na_dole = `Na dole leżą punkty ${dol.join(', ')}, połączone odcinkami kolejno po obwodzie; ostatni łączy się z pierwszym.`;
  return gora
    ? `${na_dole} Na górze leżą punkty ${gora.join(', ')}, połączone w ten sam sposób. Odcinki łączą też: ${dol.map((x, i) => `${x} z ${gora[i]}`).join(', ')}.`
    : `${na_dole} Punkt ${szczyt} leży wyżej i łączy się odcinkiem z każdym z punktów na dole.`;
}

// Rysunek pytania o kluczu „…:rysunek:<kod>:<tryb>:…” albo null dla pytań bez rysunku.
export function rysunekPytania(klucz) {
  const m = /^kl4\.prostopadloscian:rysunek:([a-z0-9]+):(bryla|opis):/.exec(klucz);
  if (!m) return null;
  const [, kod, tryb] = m;
  const opisany = tryb === 'opis';
  // Tekst zastępczy nie może zdradzać odpowiedzi.
  let alt = `Rysunek bryły oznaczonej literą ${BRYLY_DO_ROZPOZNANIA[kod]}`;
  if (opisany) {
    const { dol, gora, szczyt } = wierzcholki(kod);
    alt = `Rysunek bryły o wierzchołkach ${[...dol, ...(gora ?? [szczyt])].join(', ')}`;
  }
  return {
    src: `data:image/svg+xml,${encodeURIComponent(rysunekSvg(kod, opisany))}`,
    alt: `${alt}. Pod rysunkiem jest wersja tekstowa pytania.`,
    opis: opisany ? opisWierzcholkow(kod) : opisKsztaltu(kod),
    // Treść pytania w wersji tekstowej; null oznacza tę samą treść co przy rysunku.
    pytanie: opisany ? null : 'Jak nazywa się opisana bryła?',
  };
}

// Obraz i rozwijana wersja tekstowa pytania (te same odpowiedzi). Dla pytań bez rysunku pusta lista.
export function czesciRysunku({ klucz, tresc }, element) {
  const rysunek = rysunekPytania(klucz);
  if (!rysunek) return [];
  const obraz = element('img', 'rysunek');
  obraz.src = rysunek.src;
  obraz.alt = rysunek.alt;
  const tekstowa = element('details', 'wersja-tekstowa');
  tekstowa.append(
    element('summary', '', 'Wersja tekstowa (bez rysunku)'),
    element('p', '', rysunek.opis),
    element('p', 'pytanie-tekstowe', rysunek.pytanie ?? tresc),
  );
  return [obraz, tekstowa];
}

// Odpowiedź złożona z liter wierzchołków (np. „BCFE”): czytnik ekranu dostaje litery osobno,
// a nie jedno „słowo”. Dla innych odpowiedzi null.
export function odpowiedzLiterowa(klucz, odpowiedz, element) {
  if (!rysunekPytania(klucz) || !/^\p{Lu}{2,}$/u.test(odpowiedz)) return null;
  const calosc = element('span');
  const widoczna = element('span', '', odpowiedz);
  widoczna.setAttribute('aria-hidden', 'true');
  calosc.append(widoczna, element('span', 'tylko-dla-czytnika', [...odpowiedz].join(' ')));
  return calosc;
}
