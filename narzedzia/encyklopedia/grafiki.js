// Grafiki SVG Encyklopedii (Q12g): kontrola ścieżki i zawartości pliku oraz czytnik plików z katalogu grafik.
// Przeglądarka wyświetla SVG wyłącznie jako <img> (bez wykonywania skryptów i bez zasobów zewnętrznych), ale
// plik i tak musi przejść poniższą kontrolę: biała lista elementów, brak skryptów, stylów zewnętrznych,
// odwołań poza dokument, encji zewnętrznych i procedur zdarzeń. Funkcje sprawdzające są czyste.

import { lstatSync, realpathSync, readFileSync } from 'node:fs';
import { join, relative, isAbsolute, sep } from 'node:path';
import { RE_SCIEZKA_GRAFIKI, LIMITY_GRAFIK } from './schemat.js';

const NS_SVG = 'http://www.w3.org/2000/svg';
const NS_XLINK = 'http://www.w3.org/1999/xlink';

// Elementy dozwolone w SVG Encyklopedii (nazwy z uwzględnieniem wielkości liter).
export const ELEMENTY_SVG = Object.freeze(['svg', 'g', 'defs', 'title', 'desc', 'path', 'rect', 'circle', 'ellipse',
  'line', 'polyline', 'polygon', 'text', 'tspan', 'marker', 'clipPath', 'linearGradient', 'radialGradient', 'stop', 'symbol', 'use']);
const ELEMENTY = new Set(ELEMENTY_SVG);
const ELEMENTY_Z_TEKSTEM = new Set(['text', 'tspan', 'title', 'desc']);

const RE_TAG = /<(\/?)([A-Za-z][A-Za-z0-9_.:-]*)((?:\s+[^\s=/>"']+\s*=\s*(?:"[^"]*"|'[^']*'))*)\s*(\/?)>/y;
const RE_ATR = /([^\s=/>"']+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
const RE_NAZWA_ATR = /^[A-Za-z_][A-Za-z0-9_.:-]*$/;
const RE_DEKLARACJA_XML = /^<\?xml\s+version\s*=\s*["']1\.0["'](?:\s+encoding\s*=\s*["'][Uu][Tt][Ff]-8["'])?(?:\s+standalone\s*=\s*["'](?:yes|no)["'])?\s*\?>/;
const RE_ENCJA_NIEDOZWOLONA = /&(?!(?:amp|lt|gt|quot|apos|#\d{1,7}|#x[0-9A-Fa-f]{1,6});)/;
const RE_LICZBA = /^\d+(?:\.\d+)?$/;
// Po usunięciu białych znaków i znaków sterujących (przeglądarki ignorują je w schematach adresów).
const RE_SCHEMAT = /(?:javascript|vbscript|livescript|data|https?|ftp|file|blob|mailto|about|chrome|resource):/i;
const RE_URL_ZEWNETRZNY = /url\((?!["']?#)/i;

const bezBialych = (v) => v.replace(/[\s\u0000-\u001f\u007f-\u009f]/g, '');
const dekoduj = (v) => v.replace(/&#(x?)([0-9A-Fa-f]+);/g, (_, h, n) => {
  const kod = Number.parseInt(n, h ? 16 : 10);
  return Number.isFinite(kod) && kod <= 0x10ffff ? String.fromCodePoint(kod) : '\uFFFD';
});

// Ścieżka z pola `plik` hasła. Zwraca listę problemów (pustą, gdy ścieżka jest poprawna).
export function sprawdzSciezkeGrafiki(plik) {
  if (typeof plik !== 'string' || !plik) return ['oczekiwano ścieżki do pliku .svg'];
  if (plik.length > 120) return ['ścieżka jest zbyt długa (maks. 120 znaków)'];
  if (!RE_SCIEZKA_GRAFIKI.test(plik)) {
    return ['ścieżka musi być względna, w postaci „katalog/nazwa.svg”: małe litery, cyfry i myślniki, bez „..”, ukośników wiodących, odwrotnych, dysków, adresów URL i parametrów'];
  }
  return [];
}

// Zawartość pliku SVG (tekst lub bajty UTF-8). Zwraca listę problemów (bez duplikatów).
export function sprawdzSvg(zrodlo) {
  const bl = new Set();
  let s;
  if (typeof zrodlo === 'string') s = zrodlo;
  else {
    try { s = new TextDecoder('utf-8', { fatal: true }).decode(zrodlo); } catch { return ['plik nie jest poprawnym UTF-8']; }
  }
  const bajty = typeof zrodlo === 'string' ? Buffer.byteLength(zrodlo, 'utf8') : zrodlo.byteLength;
  if (bajty > LIMITY_GRAFIK.bajty) return [`plik jest zbyt duży (${bajty} B, limit ${LIMITY_GRAFIK.bajty} B)`];
  if (s.charCodeAt(0) === 0xfeff) s = s.slice(1);
  if (!s.trim()) return ['plik jest pusty'];
  // eslint-disable-next-line no-control-regex
  if (/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/.test(s)) bl.add('znaki sterujące w pliku');

  const e = (m) => bl.add(m);
  const sprawdzWartosc = (nazwa, wartosc) => {
    if (RE_ENCJA_NIEDOZWOLONA.test(wartosc)) e(`atrybut „${nazwa}”: niedozwolona encja`);
    if (wartosc.includes('<')) e(`atrybut „${nazwa}”: znak < w wartości`);
    const zwarta = bezBialych(dekoduj(wartosc));
    if (RE_SCHEMAT.test(zwarta)) e(`atrybut „${nazwa}”: odwołanie zewnętrzne lub niebezpieczny schemat adresu`);
    if (RE_URL_ZEWNETRZNY.test(zwarta)) e(`atrybut „${nazwa}”: url() może wskazywać wyłącznie na #id w tym pliku`);
    if (/@import|expression\(|behavior:|-moz-binding/i.test(zwarta)) e(`atrybut „${nazwa}”: niedozwolona konstrukcja CSS`);
    if (nazwa === 'style' && wartosc.includes('\\')) e('atrybut „style”: znak \\ jest niedozwolony');
  };

  let i = 0;
  const stos = [];
  let korzenie = 0;
  let elementy = 0;
  let koniecKorzenia = false;
  if (s.startsWith('<?')) {
    const m = RE_DEKLARACJA_XML.exec(s);
    if (m) i = m[0].length; else { e('niepoprawna deklaracja XML'); return [...bl]; }
  }
  while (i < s.length) {
    if (s[i] !== '<') {
      const j = s.indexOf('<', i);
      const tekst = s.slice(i, j < 0 ? s.length : j);
      if (RE_ENCJA_NIEDOZWOLONA.test(tekst)) e('niedozwolona encja w tekście (dozwolone: &amp; &lt; &gt; &quot; &apos; i znaki numeryczne)');
      if (tekst.trim()) {
        if (!stos.length) e('tekst poza elementem głównym');
        else if (!ELEMENTY_Z_TEKSTEM.has(stos[stos.length - 1])) e(`tekst wewnątrz elementu <${stos[stos.length - 1]}>`);
      }
      i = j < 0 ? s.length : j;
      continue;
    }
    if (s.startsWith('<!--', i)) {
      const k = s.indexOf('-->', i + 4);
      if (k < 0) { e('niezamknięty komentarz'); break; }
      i = k + 3;
      continue;
    }
    if (s.startsWith('<!DOCTYPE', i) || s.startsWith('<!doctype', i)) { e('DOCTYPE i encje własne są niedozwolone'); break; }
    if (s.startsWith('<![CDATA[', i)) { e('sekcje CDATA są niedozwolone'); break; }
    if (s.startsWith('<?', i)) { e('instrukcje przetwarzania (<?…?>) są niedozwolone'); break; }
    if (s.startsWith('<!', i)) { e('niedozwolona konstrukcja <!…>'); break; }

    RE_TAG.lastIndex = i;
    const m = RE_TAG.exec(s);
    if (!m) { e('niepoprawny lub niedomknięty znacznik'); break; }
    i = RE_TAG.lastIndex;
    const [, zamykajacy, nazwa, atrybuty, samoZamykajacy] = m;
    if (zamykajacy) {
      if (atrybuty.trim() || samoZamykajacy) e(`niepoprawny znacznik zamykający </${nazwa}>`);
      if (stos.pop() !== nazwa) { e(`niedopasowany znacznik zamykający </${nazwa}>`); break; }
      if (!stos.length) koniecKorzenia = true;
      continue;
    }
    if (!stos.length) {
      if (koniecKorzenia) e('więcej niż jeden element główny');
      korzenie++;
      if (nazwa !== 'svg') { e('elementem głównym musi być <svg>') }
    }
    if (++elementy > 5000) { e('zbyt wiele elementów (limit 5000)'); break; }
    if (stos.length >= 32) { e('zbyt głębokie zagnieżdżenie (limit 32)'); break; }
    if (!ELEMENTY.has(nazwa)) e(`niedozwolony element <${nazwa}>`);

    const atr = new Map();
    for (const a of atrybuty.matchAll(RE_ATR)) {
      const [, an, wd, wp] = a;
      const wartosc = wd ?? wp ?? '';
      if (!RE_NAZWA_ATR.test(an)) { e(`niepoprawna nazwa atrybutu „${an}”`); continue; }
      if (atr.has(an)) e(`powtórzony atrybut „${an}”`);
      atr.set(an, wartosc);
      if (/^on/i.test(an)) { e(`procedura zdarzenia „${an}” jest niedozwolona`); continue; }
      if (an === 'xmlns') { if (wartosc !== NS_SVG) e('xmlns musi wskazywać http://www.w3.org/2000/svg'); continue; }
      if (an === 'xmlns:xlink') { if (wartosc !== NS_XLINK) e('xmlns:xlink ma niedozwoloną wartość'); continue; }
      if (/^xmlns:/i.test(an) || /^xml:base$/i.test(an)) { e(`atrybut „${an}” jest niedozwolony`); continue; }
      if (/^(?:xlink:)?href$/i.test(an)) {
        if (nazwa !== 'use' || !/^#[A-Za-z][A-Za-z0-9_.-]*$/.test(wartosc)) e(`atrybut „${an}” może wskazywać wyłącznie na #id i tylko w <use>`);
        continue;
      }
      if (/^(?:src|srcset|action|formaction|data|poster|background|ping|manifest)$/i.test(an)) { e(`atrybut „${an}” jest niedozwolony`); continue; }
      sprawdzWartosc(an, wartosc);
    }
    if (korzenie === 1 && !stos.length && nazwa === 'svg') {
      if (atr.get('xmlns') !== NS_SVG) e('<svg> wymaga xmlns="http://www.w3.org/2000/svg"');
      const vb = (atr.get('viewBox') ?? '').trim().split(/[\s,]+/);
      if (vb.length !== 4 || !vb.every((x) => /^-?\d+(?:\.\d+)?$/.test(x)) || !(Number(vb[2]) > 0) || !(Number(vb[3]) > 0)) e('<svg> wymaga viewBox z czterema liczbami (szerokość i wysokość > 0)');
      for (const w of ['width', 'height']) {
        const v = atr.get(w);
        if (v === undefined || !RE_LICZBA.test(v) || !(Number(v) > 0) || Number(v) > LIMITY_GRAFIK.wymiarMax) e(`<svg> wymaga atrybutu ${w} jako liczby dodatniej bez jednostki (maks. ${LIMITY_GRAFIK.wymiarMax})`);
      }
    }
    if (!samoZamykajacy) stos.push(nazwa);
    else if (!stos.length) koniecKorzenia = true;
  }
  if (!korzenie && !bl.size) e('brak elementu <svg>');
  if (stos.length && !bl.size) e('niezamknięty element');
  return [...bl];
}

// Czytnik plików z katalogu grafik: zwraca Buffer albo null (brak pliku, nie-plik, dowiązanie symboliczne
// lub plik poza katalogiem). Ścieżka musi wcześniej przejść sprawdzSciezkeGrafiki.
export function utworzCzytnikGrafik(katalogGrafik) {
  let korzen = null;
  try { korzen = realpathSync(katalogGrafik); } catch { korzen = null; }
  return (plik) => {
    if (!korzen || sprawdzSciezkeGrafiki(plik).length) return null;
    const sciezka = join(katalogGrafik, ...plik.split('/'));
    try {
      if (!lstatSync(sciezka).isFile()) return null;
      const rzeczywista = realpathSync(sciezka);
      const wzg = relative(korzen, rzeczywista);
      if (!wzg || wzg.startsWith('..') || isAbsolute(wzg) || wzg.split(sep).join('/') !== plik) return null;
      return readFileSync(rzeczywista);
    } catch { return null; }
  };
}
