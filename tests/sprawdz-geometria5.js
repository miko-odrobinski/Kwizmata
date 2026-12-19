// Niezależne weryfikatory Q8c. Każdy czyta wyłącznie treść zadania i zwraca
// predykat "czy ta odpowiedź jest poprawna". Fakty geometryczne spisane na nowo.

import assert from 'node:assert/strict';

const bezSpacji = (t) => t.replace(/(\d) (?=\d{3}(?!\d))/g, '$1');
// Liczby z treści (z grupami tysięcy i przecinkiem), bez wykładników ² i ³.
const liczby = (t) => (bezSpacji(t).match(/\d+(?:,\d+)?/g) ?? []).map((x) => Number(x.replace(',', '.')));
const N = (o) => liczby(o)[0];

// Odpowiedź z dokładnie tą jednostką ('' – sama liczba, '°' – bez spacji).
const rowna = (w, j = '') => {
  assert.ok(Number.isInteger(w) && w > 0, `wynik ${w} ${j}`);
  const zapis = String(w).length < 5 ? String(w) : String(w).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return (o) => o === (j === '' ? zapis : j === '°' ? `${zapis}°` : `${zapis} ${j}`);
};
const kat = (w) => rowna(w, '°');
const tekst = (w) => (o) => o === w;
const istnieje = ([a, b, c]) => a + b > c && a + c > b && b + c > a;
const wgKatow = (t) => (t.reduce((s, x) => s + x) !== 180 ? 'taki trójkąt nie istnieje'
  : Math.max(...t) === 90 ? 'prostokątny' : Math.max(...t) > 90 ? 'rozwartokątny' : 'ostrokątny');

const CECHY = {
  kwadrat: ['wszystkie boki równej długości', 'wszystkie kąty proste', 'przekątne równej długości', 'przekątne prostopadłe'],
  prostokąt: ['wszystkie kąty proste', 'przekątne równej długości'],
  romb: ['wszystkie boki równej długości', 'przekątne prostopadłe'],
  równoległobok: [],
  trapez: [],
};

const figury = {
  'katy-przylegle': (t) => {
    const n = liczby(t);
    let m;
    if (t.includes('przyległy do niego')) return kat(180 - n[0]);
    if (t.includes('wierzchołkowy do niego')) return kat(n[0]);
    if (t.includes('dwóch kątów wierzchołkowych')) return kat(180 - n[0] / 2);
    if (t.includes('trzech pozostałych')) return kat(360 - n[0]);
    if ((m = /o (\d+)° większy od drugiego\. Jaką miarę ma (większy|mniejszy)/.exec(t))) {
      return kat((180 + (m[2] === 'większy' ? 1 : -1) * Number(m[1])) / 2);
    }
    if ((m = /(\d+) razy większy od drugiego\. Jaką miarę ma (mniejszy|większy)/.exec(t))) {
      const x = 180 / (Number(m[1]) + 1);
      return kat(m[2] === 'mniejszy' ? x : 180 - x);
    }
    m = /trzech z nich wynosi (\d+)°/.exec(t);
    return kat(180 - (360 - Number(m[1])));
  },
  trojkaty: (t) => {
    const n = liczby(t);
    if (t.startsWith('Trójkąt ma kąty')) return tekst(wgKatow(n));
    if (t.startsWith('Dwa kąty trójkąta')) return tekst(n[0] + n[1] >= 180 ? 'taki trójkąt nie istnieje' : wgKatow([n[0], n[1], 180 - n[0] - n[1]]));
    if (t.startsWith('Dane są odcinki')) {
      const rozne = new Set(n).size;
      return tekst(!istnieje(n) ? 'taki trójkąt nie istnieje'
        : ['równoboczny', 'równoramienny, ale nie równoboczny', 'różnoboczny'][rozne - 1]);
    }
    if (t.startsWith('Z których odcinków')) {
      const chce = !t.includes('nie można');
      return (o) => istnieje(liczby(o)) === chce;
    }
    const [a, b] = n;
    const calkowite = [...Array(a + b + 1).keys()].filter((c) => c > 0 && istnieje([a, b, c]));
    if (t.includes('Która długość')) return (o) => o.endsWith(' cm') && istnieje([a, b, N(o)]);
    if (t.includes('równoramienny')) {
      const obwody = [[a, a, b], [a, b, b]].filter(istnieje).map((x) => x[0] + x[1] + x[2]);
      assert.equal(new Set(obwody).size, 1, t);
      return rowna(obwody[0], 'cm');
    }
    return rowna(calkowite.length);
  },
  'katy-trojkata': (t) => {
    const n = liczby(t);
    let m;
    if (t.startsWith('Dwa kąty trójkąta')) return kat(180 - n[0] - n[1]);
    if (t.includes('drugi kąt ostry')) return kat(90 - n[0]);
    if (t.includes('kąt między ramionami ma')) return kat((180 - n[0]) / 2);
    if (t.includes('kąt przy podstawie ma')) return kat(180 - 2 * n[0]);
    if (t.includes('jeden kąt ostry jest o')) return kat((90 + n[0]) / 2);
    if ((m = /przy wierzchołku C ma (\d+)°\. Kąt przy wierzchołku A ma (\d+)°/.exec(t))) return kat(m[1] - m[2]);
    if ((m = /(\d+) razy większy od pierwszego, a trzeci jest o (\d+)°/.exec(t))) {
      const [k, d] = [Number(m[1]), Number(m[2])];
      const x = (180 - d) / (k + 2);
      return kat(Math.max(x, k * x, x + d));
    }
    assert.ok(n[0] > 90, t);
    return kat((180 - n[0]) / 2);
  },
  czworokaty: (t) => {
    const n = liczby(t);
    let m;
    if ((m = /^Który z czworokątów ma zawsze (.+?): /.exec(t))) {
      const cechy = m[1].split(' oraz ');
      return (o) => cechy.every((c) => CECHY[o].includes(c));
    }
    if (t.startsWith('Ile osi')) {
      const w = t.includes('romb, który nie') || t.includes('prostokąt, który nie') ? 2
        : t.includes('trapez') ? 1 : t.includes('równoległobok,') ? 0 : 4;
      return (o) => o === String(w);
    }
    if (t.includes('naprzeciw')) return kat(n[0]);
    if (t.includes('sąsiedni (przy') || t.includes('W trapezie kąt')) return kat(180 - n[0]);
    if (t.startsWith('Obwód równoległoboku')) return rowna(n[0] / 2 - n[1], 'cm');
    if (t.includes('jego kąt ostry')) return kat(180 - n[0]);
    if (t.startsWith('Trzy kąty czworokąta')) return kat(360 - n[0] - n[1] - n[2]);
    if ((m = /(\d+) razy większy od kąta ostrego\. Jaką miarę ma kąt (ostry|rozwarty)/.exec(t))) {
      const x = 180 / (Number(m[1]) + 1);
      return kat(m[2] === 'ostry' ? x : 180 - x);
    }
    const [a, b, ob] = n;
    const r = (ob - a - b) / 2;
    assert.ok(r > Math.abs(a - b) / 2, `ramię za krótkie: ${t}`);
    return rowna(r, 'cm');
  },
};

const DL = '(mm|cm|dm|m)';
const jednostkaDl = (t) => new RegExp(` ${DL}(?![\\p{L}])`, 'u').exec(bezSpacji(t))[1];
const P = { 'mm²': 1, 'cm²': 100, 'dm²': 1e4, 'm²': 1e6, a: 1e8, ha: 1e10, 'km²': 1e12 };
const JP = '(mm²|cm²|dm²|m²|km²|ha|a)';
const miara = (o, tab) => {
  const m = /^([\d ]+) (\S+)$/.exec(o);
  return N(m[1]) * tab[m[2]];
};
const skrajna = (t, tab, max) => {
  const wszystkie = t.slice(t.indexOf(': ') + 2, -1).split('; ').map((o) => miara(o, tab));
  const w = max ? Math.max(...wszystkie) : Math.min(...wszystkie);
  return (o) => miara(o, tab) === w;
};

// Długości w różnych jednostkach: wynik w jednostce wskazanej w pytaniu.
const MM = { mm: 1, cm: 10, dm: 100, m: 1000 };
const wJednostkach = (t, pole) => {
  const cel = / w (mm|cm|dm|m)²\?/.exec(t)[1];
  const dl = [...bezSpacji(t).matchAll(/(\d+) (mm|cm|dm|m)(?![\p{L}²])/gu)].map((m) => (m[1] * MM[m[2]]) / MM[cel]);
  return rowna(pole(dl), `${cel}²`);
};

const pola = {
  'pole-rownolegloboku': (t) => {
    if (/ w (mm|cm|dm|m)²\?/.test(t)) return wJednostkach(t, ([a, h]) => a * h);
    const n = liczby(t);
    const j = jednostkaDl(t);
    const pole = (w) => rowna(w, `${j}²`);
    const dl = (w) => rowna(w, j);
    if (t.startsWith('Obwód rombu')) {
      assert.ok(n[1] < n[0] / 4, t);
      return pole((n[0] / 4) * n[1]);
    }
    if (t.startsWith('Boki równoległoboku')) {
      const [a, b, , ha] = n;
      const hb = (a * ha) / b;
      assert.ok(ha < b && hb < a, `niemożliwy równoległobok: ${t}`);
      return dl(hb);
    }
    if (t.startsWith('Pole rombu')) return dl((2 * n[0]) / n[1]);
    if (t.startsWith('Przekątne rombu')) return pole((n[0] * n[1]) / 2);
    if (t.includes(' o polu ')) {
      if (t.startsWith('Romb')) assert.ok(n[0] / n[1] < n[1], t);
      return dl(n[0] / n[1]);
    }
    if (t.startsWith('Romb ma bok')) assert.ok(n[1] < n[0], t);
    return pole(n[0] * n[1]);
  },
  'pole-trojkata': (t) => {
    const n = liczby(t);
    const j = jednostkaDl(t);
    const pole = (w) => rowna(w, `${j}²`);
    const dl = (w) => rowna(w, j);
    if (t.startsWith('Z prostokąta')) return pole(n[0] * n[1] - (n[0] * n[1]) / 2);
    if (t.startsWith('Dwa boki')) {
      const [a, b, , ha] = n;
      const hb = (a * ha) / b;
      assert.ok(ha < b && hb < a, `niemożliwy trójkąt: ${t}`);
      return dl(hb);
    }
    if (t.startsWith('Pole trójkąta')) return dl((2 * n[0]) / n[1]);
    if (t.includes('razy krótsza')) return pole((n[0] * (n[0] / n[1])) / 2);
    return pole((n[0] * n[1]) / 2);
  },
  'pole-trapezu': (t) => {
    if (/ w (mm|cm|dm|m)²\?/.test(t)) return wJednostkach(t, ([a, b, h]) => ((a + b) * h) / 2);
    const n = liczby(t);
    const j = jednostkaDl(t);
    const pole = (a, b, h) => rowna(((a + b) * h) / 2, `${j}²`);
    const dl = (w) => rowna(w, j);
    if (t.startsWith('Trapez ma podstawy')) return pole(n[0], n[1], n[2]);
    if (t.startsWith('W trapezie prostokątnym')) return pole(n[1], n[2], n[0]);
    if (t.includes('razy dłuższa')) return pole(n[0], n[0] * n[1], n[2]);
    if (t.startsWith('Krótsza')) return pole(n[0], n[0] + n[1], n[2]);
    if (t.startsWith('Trapez równoramienny')) {
      const [ob, r, h] = n;
      assert.ok(r > h && 2 * r < ob, t);
      return rowna(((ob - 2 * r) * h) / 2, `${j}²`);
    }
    if (t.includes('a jedna z podstaw')) return dl((2 * n[0]) / n[1] - n[2]);
    return dl((2 * n[0]) / (n[1] + n[2]));
  },
  'jednostki-pola': (t) => {
    const s = bezSpacji(t);
    let m;
    if ((m = new RegExp(`^Ile ${JP} to (\\d+) ${JP}\\?`).exec(s))) return rowna((m[2] * P[m[3]]) / P[m[1]], m[1]);
    if (t.startsWith('Które z pól')) return skrajna(t, P, t.includes('największe'));
    if ((m = new RegExp(`^Ile ${JP} ma łącznie pole równe (\\d+) ${JP} (\\d+) ${JP}\\?`).exec(s))) {
      return rowna((m[2] * P[m[3]] + m[4] * P[m[5]]) / P[m[1]], m[1]);
    }
    if ((m = new RegExp(`^Ile ${JP} to (\\d+),(\\d) ${JP}\\?`).exec(s))) return rowna(((m[2] * 10 + Number(m[3])) * P[m[4]]) / P[m[1]] / 10, m[1]);
    m = /wymiary (\d+) m × (\d+) m\. .* w (arach|hektarach)/.exec(s);
    const j = m[3] === 'arach' ? 'a' : 'ha';
    return rowna((m[1] * m[2] * P['m²']) / P[j], j);
  },
};

const PRZEDMIOTY = {
  puszka: 'walec', świeca: 'walec', piłka: 'kula', kulka: 'kula', 'kostka do gry': 'sześcian',
  'pudełko po butach': 'prostopadłościan', cegła: 'prostopadłościan', czapeczka: 'stożek', piramida: 'ostrosłup',
};
const PODSTAWY = { trójkątny: 3, czworokątny: 4, pięciokątny: 5, sześciokątny: 6, siedmiokątny: 7, ośmiokątny: 8 };
const NAZWY_WIELOKATOW = { trójkąt: 3, czworokąt: 4, pięciokąt: 5, sześciokąt: 6, siedmiokąt: 7, ośmiokąt: 8 };
// Liczone z budowy bryły: ściany, krawędzie, wierzchołki.
const bryla = (rodzaj, n) => (rodzaj === 'graniastosłup'
  ? { ścian: 2 + n, krawędzi: n + n + n, wierzchołków: n + n }
  : { ścian: 1 + n, krawędzi: n + n, wierzchołków: n + 1 });

const V = { ml: 1, 'cm³': 1, l: 1000, 'dm³': 1000, 'm³': 1e6 };
const JV = '(ml|cm³|dm³|m³|l)';

const bryly = {
  'rozpoznawanie-bryl': (t) => {
    let m;
    if (t.startsWith('Jaką bryłę przypomina')) {
      const klucz = Object.keys(PRZEDMIOTY).find((k) => t.includes(k));
      return tekst(PRZEDMIOTY[klucz]);
    }
    if (t.startsWith('Która bryła')) {
      const w = t.includes('w kształcie kół') ? 'walec' : t.includes('jeden wierzchołek?') ? 'stożek'
        : t.includes('od środka') ? 'kula' : t.includes('o wspólnym wierzchołku') ? 'ostrosłup' : 'graniastosłup prosty';
      return tekst(w);
    }
    if ((m = /^Ile (ścian|krawędzi|wierzchołków) ma (graniastosłup|ostrosłup) (\S+)\?/.exec(t))) return rowna(bryla(m[2], PODSTAWY[m[3]])[m[1]]);
    if ((m = /^Ile razem (\S+) i (\S+) ma (graniastosłup|ostrosłup) (\S+)\?/.exec(t))) {
      const b = bryla(m[3], PODSTAWY[m[4]]);
      return rowna(b[m[1]] + b[m[2]]);
    }
    if ((m = /^Pewien (graniastosłup|ostrosłup) ma (\d+) (ścian|krawęd).*Jaki wielokąt/.exec(t))) {
      const cecha = m[3] === 'ścian' ? 'ścian' : 'krawędzi';
      return (o) => bryla(m[1], NAZWY_WIELOKATOW[o])[cecha] === Number(m[2]);
    }
    if ((m = /^Pewien (graniastosłup|ostrosłup) ma (\d+) kraw.*Ile ma (ścian|wierzchołków)\?/.exec(t))) {
      const n = Number(m[2]) / (m[1] === 'graniastosłup' ? 3 : 2);
      return rowna(bryla(m[1], n)[m[3]]);
    }
    const h = Number(/wysokość to (\d+) cm/.exec(t)[1]);
    if ((m = /w podstawie kwadrat o boku (\d+)/.exec(t))) return tekst(Number(m[1]) === h ? 'sześcian' : 'prostopadłościan, który nie jest sześcianem');
    if (t.includes('w podstawie prostokąt')) return tekst('prostopadłościan, który nie jest sześcianem');
    return tekst('graniastosłup, który nie jest prostopadłościanem');
  },
  objetosc: (t) => {
    const n = liczby(t);
    const j = /\d (cm|dm|m)(?![\p{L}])/u.exec(bezSpacji(t))[1];
    const obj = (w) => rowna(w, `${j}³`);
    if (t.startsWith('Sześcian ma krawędź')) return obj(n[0] ** 3);
    if (t.startsWith('Prostopadłościan zbudowano')) return obj(n[1] * n[2] * n[3]);
    if (t.startsWith('Prostopadłościan ma wymiary')) return obj(n[0] * n[1] * n[2]);
    if (t.startsWith('Objętość prostopadłościanu')) return rowna(n[0] / n[1] / n[2], j);
    if (t.startsWith('Pole podstawy')) return obj(n[0] * n[1]);
    if (t.startsWith('Suma długości')) return obj((n[0] / 12) ** 3);
    if (t.startsWith('Jedna ściana')) return obj(Math.sqrt(n[0]) ** 3);
    if (t.startsWith('Długość prostopadłościanu')) return obj(n[0] * (n[0] * n[1]) * (n[0] + n[2]));
    const [a, b, c, s] = n;
    return rowna(Math.floor(a / s) * Math.floor(b / s) * Math.floor(c / s));
  },
  'jednostki-objetosci': (t) => {
    const s = bezSpacji(t);
    const n = liczby(t);
    let m;
    if ((m = new RegExp(`^Ile ${JV} to razem (\\d+) ${JV} (\\d+) ${JV}\\?`).exec(s))) {
      return rowna((m[2] * V[m[3]] + m[4] * V[m[5]]) / V[m[1]], m[1]);
    }
    if ((m = new RegExp(`^Ile ${JV} to (\\d+),(\\d) ${JV}\\?`).exec(s))) return rowna(((m[2] * 10 + Number(m[3])) * V[m[4]]) / V[m[1]] / 10, m[1]);
    if ((m = new RegExp(`^Ile ${JV} to (\\d+) ${JV}\\?`).exec(s))) return rowna((m[2] * V[m[3]]) / V[m[1]], m[1]);
    if (t.startsWith('Ile szklanek')) return rowna((n[1] * 1000) / n[0]);
    if (t.startsWith('Która z objętości')) return skrajna(t, V, t.includes('największa'));
    if (t.startsWith('Akwarium')) return rowna((n[0] * n[1] * n[2] * V['dm³']) / V.l, 'l');
    if (t.startsWith('Pojemnik')) return rowna((n[0] * n[1] * n[2]) / V.l, 'l');
    return rowna(n[0] * V.l - n[1] * n[2], 'ml');
  },
};

export const SPRAWDZ_GEOMETRIE = { ...figury, ...pola, ...bryly };
