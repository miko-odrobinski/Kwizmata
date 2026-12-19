// Niezależna kontrola generatorów Q10d: poprawność każdej z czterech odpowiedzi
// ustalana wyłącznie z treści pytania, bez funkcji z generatorów.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { utworzLosowanie } from '../public/js/rdzen/losowanie.js';
import { utworzPytanie, dobierzPytania } from '../public/js/rdzen/silnik.js';
import { GENERATORY, generatoryZProgramu } from '../public/js/generatory/rejestr.js';

const DZIALY = ['figury', 'pola-uklad', 'statystyka', 'praktyczne'];
const NOWE = GENERATORY.filter((g) => /^kl7\.(figury|uklad|praktyczne)\.|^kl7\.statystyka\.(analiza|tworzenie)/.test(g.id));
const program = JSON.parse(readFileSync(new URL('../public/data/program.json', import.meta.url), 'utf8'));
const SEEDY = 1500;

// --- Odczyt liczb, punktów i pierwiastków z tekstu ---
const num = (s) => Number(s.replace(/−/g, '-').replace(/ /g, '').replace(',', '.'));
const liczby = (s) => (s.match(/−?\d+(?:,\d+)?/g) ?? []).map(num);
const punkty = (s) => [...s.matchAll(/\((−?[\d,]+);\s(−?[\d,]+)\)/g)].map((m) => [num(m[1]), num(m[2])]);
const wartosc = (o) => {
  const r = /^(\d*)√(\d+)/.exec(o);
  if (r) return Number(r[1] || 1) * Math.sqrt(Number(r[2]));
  const m = /^(−?[\d ]+(?:,\d+)?)(?: ?(?:cm²|cm|dm|m|km|zł|gr|pkt|min|°C|°|%))?$/.exec(o);
  assert.ok(m, `nie liczba: ${o}`);
  return num(m[1]);
};
const blisko = (a, b) => Math.abs(a - b) < 1e-9;
const ile = (v) => (o) => blisko(wartosc(o), v);
const tekst = (v) => (o) => o === v;
const jestPunktem = (p) => (o) => { const [q] = punkty(o); return blisko(q[0], p[0]) && blisko(q[1], p[1]); };
const suma = (t) => t.reduce((a, b) => a + b, 0);
const srednia = (t) => suma(t) / t.length;
const dl = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const shoelace = (w) => Math.abs(suma(w.map((p, i) => { const q = w[(i + 1) % w.length]; return p[0] * q[1] - q[0] * p[1]; }))) / 2;
const naProstej = (a, b, p) => blisko((b[0] - a[0]) * (p[1] - a[1]), (b[1] - a[1]) * (p[0] - a[0]));
const nwd = (a, b) => (b ? nwd(b, a % b) : Math.abs(a));
const BOKI_FIGUR = { 'trójkąt równoboczny': 3, kwadrat: 4, 'pięciokąt foremny': 5, 'sześciokąt foremny': 6, 'ośmiokąt foremny': 8, 'dziewięciokąt foremny': 9, 'dziesięciokąt foremny': 10, 'dwunastokąt foremny': 12 };
const figury = (t) => [...t.matchAll(new RegExp(`(${Object.keys(BOKI_FIGUR).join('|')})`, 'g'))].map((m) => BOKI_FIGUR[m[1]]);
const kat = (n) => (180 * (n - 2)) / n;
const przesun = (t) => {
  const dx = /o (\d+) jednost\S+ w (prawo|lewo)/.exec(t);
  const dy = /i (\d+) jednost\S+ w (górę|dół)/.exec(t);
  return [Number(dx[1]) * (dx[2] === 'prawo' ? 1 : -1), Number(dy[1]) * (dy[2] === 'górę' ? 1 : -1)];
};
const CW = { I: [1, 1], II: [-1, 1], III: [-1, -1], IV: [1, -1] };
const cwiartka = ([x, y]) => Object.keys(CW).find((k) => CW[k][0] === Math.sign(x) && CW[k][1] === Math.sign(y));
const ankieta = (t) => liczby(t.slice(t.indexOf('”:') + 2, t.indexOf('(liczby osób)')));
const nazwaWycinka = (t) => {
  const pary = [...t.slice(t.indexOf('”:') + 2, t.indexOf('(liczby')).matchAll(/([^,–]+) – (\d+)/g)];
  const n = /(?:słupek|wycinek|wycinka) „([^”]+)”/.exec(t)[1];
  return Number(pary.find((p) => p[1].trim() === n)[2]);
};
const serie = (t) => [...t.matchAll(/(Ola|Kuba|Maja|Tomek): ([\d, ]+)/g)].map((m) => [m[1], liczby(m[2].replace(/, /g, ' ; '))]);
const jedyny = (tab, f) => { const w = tab.filter((x) => f(x) === Math.max(...tab.map(f))); assert.equal(w.length, 1); return w[0][0]; };
const dane = (t) => [...t.slice(t.indexOf(': ') + 2, t.indexOf('. ')).matchAll(/– (\d+)/g)].map((m) => Number(m[1]));

// Przystawanie: cecha wynikająca z wypisanych równości.
function cecha(t) {
  const czesc = t.slice(t.indexOf('zachodzi: ') + 10, t.indexOf('. Czy te dane'));
  const boki = [...czesc.matchAll(/([A-Z])([A-Z]) = [A-Z]{2} = (\d+) cm/g)];
  const katy = [...czesc.matchAll(/kąty przy ([A-Z]) i [A-Z] mają po (\d+)°/g)];
  if (boki.length === 3) return 'BBB';
  if (boki.length === 2) {
    const wspolny = [boki[0][1], boki[0][2]].find((v) => [boki[1][1], boki[1][2]].includes(v));
    if (katy[0][1] === wspolny) return 'BKB';
    // SSK: trójkąt niejednoznaczny, gdy bok naprzeciw kąta a: c·sin α < a < c.
    const [c, a] = [Number(boki[0][3]), Number(boki[1][3])];
    assert.ok(c * Math.sin((Number(katy[0][2]) * Math.PI) / 180) < a && a < c, t);
    return 'żadna';
  }
  if (boki.length === 1) {
    assert.deepEqual(katy.map((k) => k[1]).sort(), [boki[0][1], boki[0][2]].sort(), t);
    return 'KBK';
  }
  assert.equal(katy.length, 3, t);
  return 'żadna';
}

// [fragment treści, (treść) => warunek na odpowiedź]
const REGULY = [
  // Kąty przy prostych równoległych.
  [/przecięto prostą c\. Kąt α/, (t) => ile(/jednostronnych/.test(t) ? 180 - liczby(t)[0] : liczby(t)[0])],
  [/Dwa kąty (odpowiadające|naprzemianległe) mają/, (t) => {
    const m = /\((\d+)x(?: ([+−]) (\d+))?\)° oraz \(x \+ (\d+)\)°/.exec(t);
    const [k, b, n] = [+m[1], m[3] ? (m[2] === '+' ? 1 : -1) * +m[3] : 0, +m[4]];
    return ile((n - b) / (k - 1) + n);
  }],
  [/jednostronnych wewnętrznych są w stosunku/, (t) => { const [p, q] = liczby(t); return ile((180 * (/większy z/.test(t) ? Math.max(p, q) : Math.min(p, q))) / (p + q)); }],
  [/o (\d+)° większy od drugiego/, (t) => { const d = +/o (\d+)°/.exec(t)[1]; return ile(/ma większy z/.test(t) ? (180 + d) / 2 : (180 - d) / 2); }],
  [/są równoległe\?$/, (t) => (o) => { const [x, y] = liczby(o); return /jednostronne/.test(t) ? x + y === 180 : x === y; }],
  [/a punkt C między tymi prostymi/, (t) => { const [a, b] = liczby(t); return ile(a + b); }],
  [/prostą DE równoległą/, (t) => { const [a, b] = liczby(t); return ile(180 - a - b); }],
  [/^W trapezie ABCD/, (t) => { const [a, c] = liczby(t); return ile(180 - a + (180 - c)); }],
  [/jednostronne wewnętrzne mają miary/, (t) => {
    const m = /\(x \+ (\d+)\)° oraz \((\d+)x(?: ([+−]) (\d+))?\)°/.exec(t);
    const [n, k, b] = [+m[1], +m[2], (m[3] === '−' ? -1 : 1) * +(m[4] ?? 0)];
    return ile(180 - ((180 - n - b) / (k + 1) + n));
  }],
  // Przystawanie.
  [/Czy te dane wystarczają/, (t) => { const c = cecha(t); return (o) => o.startsWith(c); }],
  [/Który odcinek jest równy/, (t) => {
    const [, x, y] = /wierzchołkom (.+) odpowiadają kolejno (.+)\. Który/.exec(t).map((s) => s.split(', '));
    const [, s] = [null, /odcinkowi (\w\w)\?/.exec(t)[1]];
    const d = [...s].map((c) => y[x.indexOf(c)]).join('');
    return (o) => o === d;
  }],
  [/Ile wynosi obwód trójkąta [A-Z]{3}\?$/, (t) => {
    if (/przecinają się w punkcie S/.test(t)) return ile(suma(liczby(t)));
    return ile(suma([...t.matchAll(/= (\d+) cm/g)].map((m) => +m[1])));
  }],
  [/dodatkowy warunek/, (t) => (o) => {
    const m = /trójkątach (\w)(\w)(\w) i (\w)(\w)(\w)/.exec(t);
    const [, A, B, C, D, E, F] = m;
    const c = /cechy (\w+)\?/.exec(t)[1];
    return o === { BKB: `kąt przy ${A} jest równy kątowi przy ${D}`, BBB: `${B}${C} = ${E}${F}`, KBK: `kąt przy ${B} jest równy kątowi przy ${E}` }[c];
  }],
  [/Jaką miarę ma kąt przy wierzchołku/, (t) => { const [a, b] = liczby(t); return ile(180 - a - b); }],
  [/Która cecha najprościej/, (t) => (o) => o.startsWith(/przecinają się/.test(t) ? 'BKB' : 'BBB')],
  [/Kąt ACD ma/, (t) => ile(2 * +/Kąt ACD ma (\d+)/.exec(t)[1])],
  [/Które uzasadnienie przystawania/, () => (o) => o.startsWith('KBK, po obliczeniu')],
  [/gwarantuje, że wszystkie/, () => (o) => /^boki \d+ cm, \d+ cm, \d+ cm$|kąt \d+° między nimi$|przy tym boku$/.test(o)],
  [/Ile wynosi długość [A-Z]{2}\?$/, (t) => ile(+/\. [A-Z]{2} = (\d+) cm\. Ile/.exec(t)[1])],
  // Pitagoras.
  [/^Przyprostokątne trójkąta prostokątnego/, (t) => { const [a, b] = liczby(t); return ile(Math.hypot(a, b)); }],
  [/przeciwprostokątna ma \d+ cm, a jedna|^Drabinę/, (t) => { const [c, a] = liczby(t); return ile(Math.sqrt(c * c - a * a)); }],
  [/^Prostokątny ekran/, (t) => { const [a, b] = liczby(t); return ile(Math.hypot(a, b)); }],
  [/^Turystka/, (t) => { const [a, b] = liczby(t); return ile(a + b - Math.hypot(a, b)); }],
  [/^Trójkąt prostokątny ma przeciwprostokątną/, (t) => { const [c, a] = liczby(t); return ile(a + c + Math.sqrt(c * c - a * a)); }],
  [/^Przekątne rombu/, (t) => { const [p, q] = liczby(t); return ile(4 * Math.hypot(p / 2, q / 2)); }],
  [/^Trapez równoramienny/, (t) => { const [a, b, h] = liczby(t); return ile(Math.hypot((a - b) / 2, h)); }],
  [/^Trójkąt równoramienny ma ramiona/, (t) => { const [c, a] = liczby(t); return ile((a / 2) * Math.sqrt(c * c - (a / 2) ** 2)); }],
  [/^Kwadrat ma bok/, (t) => ile(liczby(t)[0] * Math.SQRT2)],
  [/^Przekątna kwadratu ma długość/, (t) => ile((wartosc(/długość (\S+) cm/.exec(t)[1]) ** 2) / 2)],
  [/złamał się/, (t) => { const [b, a, d] = liczby(t); return ile(b + Math.hypot(a, b) + d); }],
  // Wielokąty foremne.
  [/^Ile wynosi obwód figury/, (t) => ile(figury(t)[0] * liczby(t)[0])],
  [/^Obwód figury/, (t) => ile(liczby(t)[0] / figury(t)[0])],
  [/jest wielokątem foremnym\?/, () => (o) => /^kwadrat|^trójkąt o bokach (\d+) cm, \1 cm, \1 cm|kątach po 120°|kątach prostych/.test(o)],
  [/osi symetrii/, (t) => ile(figury(t)[0])],
  [/dzieli się na 6 trójkątów/, (t) => ile(2 * +/o boku (\d+)/.exec(t)[1])],
  [/^Najdłuższa przekątna sześciokąta/, (t) => ile(3 * liczby(t)[0])],
  [/jego kąt wewnętrzny/, (t) => ile(kat(liczby(t)[0]))],
  [/suma kątów wewnętrznych/, (t) => ile(180 * (liczby(t)[0] - 2))],
  [/przekątnych wychodzi/, (t) => ile(liczby(t)[0] - 3)],
  [/^Z drutu/, (t) => { const [p, q] = figury(t); return ile((p * liczby(t)[0]) / q); }],
  [/^Kąt wewnętrzny wielokąta/, (t) => {
    const [k, a] = liczby(t);
    const n = 360 / (180 - k);
    return ile(/Ile boków/.test(t) ? n : n * a);
  }],
  [/łączące środek/, (t) => { const [a, s] = liczby(t); return ile((360 / s) * a); }],
  [/wspólny bok i nie nachodzą/, (t) => { const [p, q] = figury(t); return ile(360 - kat(p) - kat(q)); }],
  [/różnią się ich obwody/, (t) => { const [p, q] = figury(t); const [x, y] = liczby(t); return ile(Math.abs(p * x - q * y)); }],
  // Punkty.
  [/przesuwając początek układu/, (t) => jestPunktem(przesun(t))],
  [/^W której ćwiartce układu/, (t) => tekst(cwiartka(punkty(t)[0]))],
  [/^W jakiej odległości od osi/, (t) => { const [[x, y]] = punkty(t); return ile(Math.abs(/od osi x/.test(t) ? y : x)); }],
  [/^Punkt A = .+ przesunięto/, (t) => { const [[x, y]] = punkty(t); const [a, b] = przesun(t); return jestPunktem([x + a, y + b]); }],
  [/^Który punkt leży w ćwiartce/, (t) => { const c = /ćwiartce (\w+) /.exec(t)[1]; return (o) => cwiartka(punkty(o)[0]) === c; }],
  [/^Boki prostokąta ABCD/, (t) => { const [a, , c] = punkty(t); return jestPunktem([a[0], c[1]]); }],
  [/^Punkt P leży w ćwiartce/, (t) => {
    const c = /ćwiartce (\w+)\./.exec(t)[1];
    const [ox, oy] = liczby(t);
    return jestPunktem([CW[c][0] * oy, CW[c][1] * ox]);
  }],
  [/^Po przesunięciu punktu K/, (t) => { const [[x, y]] = punkty(t); const [a, b] = przesun(t); return jestPunktem([x - a, y - b]); }],
  [/^W równoległoboku ABCD/, (t) => { const [a, b, c] = punkty(t); return jestPunktem([a[0] + c[0] - b[0], a[1] + c[1] - b[1]]); }],
  [/przesunięto .+ W której ćwiartce/, (t) => { const [[x, y]] = punkty(t); const [a, b] = przesun(t); return tekst(cwiartka([x + a, y + b])); }],
  // Odcinki.
  [/^Jaką długość ma odcinek o końcach/, (t) => { const [a, b] = punkty(t); return ile(dl(a, b)); }],
  [/środek odcinka o końcach/, (t) => { const [a, b] = punkty(t); return jestPunktem([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]); }],
  [/jest środkiem odcinka AB/, (t) => { const [s, a] = punkty(t); return jestPunktem([2 * s[0] - a[0], 2 * s[1] - a[1]]); }],
  [/wyznaczają prostą|dokładnie jeden z punktów/, (t) => { const [a, b] = punkty(t); return (o) => naProstej(a, b, punkty(o)[0]); }],
  [/obu współrzędnych całkowitych/, (t) => { const [a, b] = punkty(t); return ile(nwd(b[0] - a[0], b[1] - a[1]) + 1); }],
  [/^Ile wynosi obwód trójkąta o wierzchołkach/, (t) => { const [a, b, c] = punkty(t); return ile(dl(a, b) + dl(b, c) + dl(c, a)); }],
  // Pola.
  [/^Ile jednostek kwadratowych/, (t) => ile(shoelace(punkty(t)))],
  [/o pierwszej współrzędnej/, (t) => {
    const [a, b] = punkty(t);
    const [, x, S] = /współrzędnej (−?\d+), leżący.+wynosi (\d+)/.exec(t);
    return (o) => blisko(shoelace([a, b, [num(x), wartosc(o)]]), +S) && wartosc(o) > a[1];
  }],
  // Statystyka.
  [/średnia arytmetyczna tych danych/, (t) => ile(srednia(dane(t)))],
  [/Jaka jest wartość z (czwartku|piątku)/, (t) => {
    const [, n, s] = /Średnia z (\d) dni, .+? wynosi (\d+)/.exec(t);
    return ile(n * s - suma(dane(t)));
  }],
  [/wyższa od średniej\?/, (t) => { const d = dane(t); return ile(d.filter((v) => v > srednia(d)).length); }],
  [/^Grupa I uzyskała/, (t) => { const [, a, b] = /punkty: (.+), a grupa II: (.+?)\. O ile/.exec(t); return ile(Math.abs(srednia(liczby(a.replace(/, /g, ' ; '))) - srednia(liczby(b.replace(/, /g, ' ; '))))); }],
  [/Dopisano do nich/, (t) => { const [, d, n] = /Dane: (.+)\. Dopisano do nich liczbę (\d+)/.exec(t); return ile(srednia([...liczby(d.replace(/, /g, ' ; ')), +n])); }],
  [/Kto ma najwyższą średnią/, (t) => tekst(jedyny(serie(t), (s) => srednia(s[1])))],
  [/^W grupie \d+-osobowej/, (t) => { const [p, a, q, b] = (t.match(/\d+/g)).map(Number); return ile((p * a + q * b) / (p + q)); }],
  [/Po usunięciu jednej z nich/, (t) => { const [n, s, m, r] = liczby(t); return ile(n * s - m * r); }],
  [/czterech sprawdzianów/, (t) => { const w = liczby(t.replace(/, /g, ' ; ')); const cel = w.at(-1); return ile(5 * cel - suma(w.slice(1, 5))); }],
  [/tę samą średnią wyników/, (t) => {
    const s = serie(t);
    assert.equal(new Set(s.map((x) => srednia(x[1]))).size, 1, t);
    const znak = /największa/.test(t) ? 1 : -1;
    return tekst(jedyny(s, (x) => znak * (Math.max(...x[1]) - Math.min(...x[1]))));
  }],
  // Diagramy.
  [/Jaką wysokość powinien mieć słupek/, (t) => ile(nazwaWycinka(t) / +/1 cm wysokości oznacza (\d+)/.exec(t)[1])],
  [/najwyższy słupek będzie wyższy/, (t) => { const d = ankieta(t); return ile((Math.max(...d) - Math.min(...d)) / +/1 cm oznacza (\d+)/.exec(t)[1]); }],
  [/najmniejszą dopuszczalną/, (t) => (o) => {
    const max = Math.max(...liczby(/wartości (.+?)\. Najwyższy/.exec(t)[1].replace(/, /g, ' ; ')));
    const h = +/najwyżej (\d+) cm/.exec(t)[1];
    return o === `1 cm – ${[1, 2, 5, 10, 20, 50].find((j) => max / j <= h)}`;
  }],
  [/Jaki procent diagramu kołowego/, (t) => ile((100 * nazwaWycinka(t)) / suma(ankieta(t)))],
  [/Jaką miarę powinien mieć kąt wycinka/, (t) => ile((360 * nazwaWycinka(t)) / suma(ankieta(t)))],
  [/należy zaznaczyć na wykresie/, (t) => { const y = liczby(/\(1–4\) to: (.+?)\. Które/.exec(t)[1].replace(/, /g, ' ; ')); return tekst(y.map((v, i) => `(${i + 1}; ${v})`).join(', ')); }],
  [/Który zestaw (kątów|procentów)/, (t) => {
    const d = ankieta(t);
    const [c, z] = /kątów wycinków/.test(t) ? [360, '°'] : [100, '%'];
    return tekst(d.map((v) => `${(c * v) / suma(d)}${z}`).join(', '));
  }],
  [/Trzy wycinki mają kąty/, (t) => { const N = +/odpowiedzi (\d+) osób/.exec(t)[1]; const k = liczby(/mają kąty (.+?)\. Ile/.exec(t)[1].replace(/°, /g, ' ; ')); return ile(((360 - suma(k)) * N) / 360); }],
  [/wycinek o kącie/, (t) => { const [k, n] = liczby(t.slice(t.indexOf('wycinek'))); return ile((n * 360) / k); }],
  [/gdy 1 cm będzie oznaczać/, (t) => { const [, a, h, , b] = liczby(t); return ile((h * a) / b); }],
  // Zadania praktyczne.
  [/jednakow(?:e|ych) zeszyt/, (t) => { const [n, c, p, b] = liczby(t); return ile(b - n * c * (1 - p / 100)); }],
  [/trzeba ogrodzić/, (t) => { const [a, b, br, c] = liczby(t); return ile((2 * a + 2 * b - br) * c); }],
  [/^Dzienne zużycie wody/, (t) => { const d = liczby(/cztery dni: (.+?)\. Przyjmij/.exec(t)[1].replace(/, /g, ' ; ')); const c = +/kosztuje (\d+) gr/.exec(t)[1]; return ile(((srednia(d) * 30) / 10) * c); }],
  [/pomalowane dwukrotnie/, (t) => { const [dlug, h, okna, w] = liczby(t); return ile(Math.ceil((2 * (2 * dlug * h - okna)) / w)); }],
  [/^Rower kosztował/, (t) => { const [c, p, q, n] = liczby(t); return ile(Math.round(n * c * (100 + p) * (100 - q)) / 10000); }],
  [/^Ogród ma kształt/, (t) => { const [a, b, p, w] = liczby(t); return ile(Math.ceil((a * b * (100 - p)) / 100 / w)); }],
  [/^Połać dachu/, (t) => { const [a, b, n, c] = liczby(t); return ile(n * Math.hypot(a, b) * c); }],
  [/^Wypożyczalnia A/, (t) => { const [a, x, b, y] = liczby(t); return (o) => blisko(a + x * wartosc(o), b + y * wartosc(o)); }],
  [/^Podłogę/, (t) => {
    const [a, b, bok, p, w] = liczby(t);
    const n = (a * 100 / bok) * (b * 100 / bok);
    return ile(Math.ceil(Math.ceil((n * (100 + p)) / 100) / w));
  }],
  [/^Żagiel/, (t) => { const [a, b, c, ta, p] = liczby(t); return ile(Math.round(((a * b) / 2 * c + (a + b + Math.hypot(a, b)) * ta) * (100 - p)) / 100); }],
  [/^Rachunki za prąd/, (t) => { const d = liczby(/wyniosły: (.+?) zł\. Od/.exec(t)[1].replace(/ zł, /g, ' ; ')); const p = +/rosną o (\d+)%/.exec(t)[1]; return ile((srednia(d) * (100 + p) * 12) / 100); }],
];

// Łańcuchy równości liczbowych w omówieniu (bez liter, potęg i pierwiastków).
const CIAG = /[\d(−][\d ,()+−·:]*(?: = [\d(−][\d ,()+−·:]*)+/g;
function sprawdzRownosci(omowienie) {
  let n = 0;
  const t = omowienie.replace(/°|%| (?:zł|cm²|cm|dm|m²|m|km|pkt|gr|l)(?![\p{L}])/gu, '').replace(/(?<! ):|[,;](?= )|\. /g, ' | ');
  for (const m of t.matchAll(CIAG)) {
    if (/[\p{L}²√³×]\s*[·+−:]?\s*$/u.test(t.slice(0, m.index)) || /^[\p{L}²]/u.test(t.slice(m.index + m[0].length))) continue;
    const v = m[0].split(' = ').map((s) => {
      let w = s.trim().replace(/[ :·(+−]+$/, '');
      while (w.split('(').length < w.split(')').length && w.endsWith(')')) w = w.slice(0, -1);
      return Function(`return ${w.replace(/ /g, '').replace(/·/g, '*').replace(/:/g, '/').replace(/,/g, '.').replace(/−/g, '- ')}`)();
    });
    for (const x of v) assert.ok(blisko(x, v[0]), `fałszywa równość "${m[0]}" w: ${omowienie}`);
    n++;
  }
  return n;
}

test('Q10d: odpowiedź, dystraktory, omówienie i determinizm na każdym poziomie', () => {
  assert.equal(NOWE.length, 10);
  const uzyte = new Set();
  let rownosci = 0;
  for (const gen of NOWE) {
    for (const poziom of [1, 2, 3]) {
      const typy = new Set();
      for (let seed = 0; seed < SEEDY; seed++) {
        const los = () => ({ los: utworzLosowanie(seed), poziom, limitProb: 1 });
        const w = utworzPytanie(gen, los());
        assert.ok(w.ok, `${gen.id} p${poziom} seed ${seed}: ${w.powod}`);
        const p = w.pytanie;
        const opis = `${gen.id} p${poziom} seed ${seed}: ${p.tresc} ${JSON.stringify(p.odpowiedzi)}`;
        const pasuja = REGULY.map((_, i) => i).filter((i) => REGULY[i][0].test(p.tresc));
        assert.ok(pasuja.length >= 1, `brak reguły: ${opis}`);
        const i = pasuja[0];
        uzyte.add(i);
        let dobre;
        try { dobre = p.odpowiedzi.map(REGULY[i][1](p.tresc)); } catch (e) { throw new Error(`${opis}: ${e.message}`); }
        assert.equal(new Set(p.odpowiedzi).size, 4, opis);
        assert.deepEqual(dobre.map(Boolean), p.odpowiedzi.map((_, j) => j === p.indeksPoprawnej), opis);
        assert.doesNotMatch(`${p.tresc} ${p.odpowiedzi.join(' ')} ${p.omowienie}`, /undefined|NaN|null|Infinity|\[object|(?<![\w/])-\d|\d\.\d|\+ −|− −/, opis);
        assert.doesNotMatch(p.odpowiedzi.join(' '), /√(4|9|16|25|36|49|64|81|100|121|144)(?!\d)/, opis);
        rownosci += sprawdzRownosci(p.omowienie);
        assert.ok(p.omowienie.length >= 30, opis);
        typy.add(p.klucz.split(':')[1]);
        if (seed % 100 === 0) assert.deepEqual(utworzPytanie(gen, los()), w);
      }
      assert.ok(typy.size >= 3, `${gen.id} p${poziom}: za mało typów rozumowania (${[...typy]})`);
    }
  }
  assert.deepEqual(REGULY.filter((_, i) => !uzyte.has(i)).map((r) => String(r[0])), [], 'nieużyte reguły');
  assert.ok(rownosci > 8000, `sprawdzone równości: ${rownosci}`);
});

test('Q10d: ten sam klucz to to samo zadanie', () => {
  for (const gen of NOWE) {
    for (const poziom of [1, 2, 3]) {
      const poKluczu = new Map();
      for (let seed = 0; seed < SEEDY; seed++) {
        const p = utworzPytanie(gen, { los: utworzLosowanie(seed), poziom }).pytanie;
        const poprawna = p.odpowiedzi[p.indeksPoprawnej];
        if (poKluczu.has(p.klucz)) assert.equal(poprawna, poKluczu.get(p.klucz), `${p.klucz}: ${p.tresc}`);
        else poKluczu.set(p.klucz, poprawna);
      }
      assert.ok(poKluczu.size >= 30, `${gen.id} p${poziom}: ${poKluczu.size}`);
    }
  }
});

test('Q10d: quizy 20/25/30 z czterech działów i z każdego osobno, bez powtórzeń', () => {
  for (const wybrane of [DZIALY, ...DZIALY.map((d) => [d])]) {
    for (const liczba of [20, 25, 30]) {
      for (const poziom of [1, 2, 3]) {
        for (let seed = 0; seed < 25; seed++) {
          const quiz = () => dobierzPytania({ ...generatoryZProgramu(program, { klasa: 7, dzialy: wybrane }), liczba, poziom, los: utworzLosowanie(seed) });
          const a = quiz();
          assert.ok(a.kompletny, `${wybrane} ${liczba} p${poziom} s${seed}`);
          assert.equal(new Set(a.pytania.map((p) => p.klucz)).size, liczba);
          assert.equal(new Set(a.pytania.map((p) => p.tresc)).size, liczba);
          if (seed === 0) assert.deepEqual(a, quiz());
        }
      }
    }
  }
});

test('Q10d: program.json – mapowanie, statusy i pokrycie', () => {
  const VII = program.klasy.find((k) => k.klasa === 7);
  const z = VII.dzialy.flatMap((d) => d.zagadnienia.map((x) => ({ ...x, dzial: d.id })));
  assert.ok(z.every((x) => x.status !== 'planowane' && x.generatory.length > 0));
  for (const gen of NOWE) {
    const wpis = z.find((x) => x.generatory.includes(gen.id));
    assert.deepEqual([gen.dzial, gen.zagadnienie], [wpis.dzial, wpis.id], gen.id);
  }
  assert.deepEqual(z.find((x) => x.id === 'kl7.uklad-punkty').wymaganiaPlanowane, ['M.VII-VIII.X.3']);
  const { wymaganiaVII_VIII: w } = program.podstawy.pp2017;
  const stan = { 'VIII.3': 'częściowe', 'VIII.4': 'częściowe', 'VIII.7': 'częściowe', 'IX.1': 'pełne', 'X.2': 'częściowe', 'X.3': 'brak', 'X.4': 'pełne', 'X.5': 'pełne', 'X.6': 'pełne', 'XIII.2': 'częściowe' };
  for (const [id, s] of Object.entries(stan)) assert.equal(w[`M.VII-VIII.${id}`].pokrycie, s, id);
});
