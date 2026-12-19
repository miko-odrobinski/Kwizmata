// Regresje po audycie Q10e oraz kontrola równości w omówieniach wszystkich
// generatorów klasy VII: także z literami, procentami, pierwiastkami i potęgami.
// Własny parser i arytmetyka – bez funkcji generatorów.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { utworzLosowanie } from '../public/js/rdzen/losowanie.js';
import { utworzPytanie } from '../public/js/rdzen/silnik.js';
import { GENERATORY } from '../public/js/generatory/rejestr.js';

const VII = GENERATORY.filter((g) => g.id.startsWith('kl7.'));
const program = JSON.parse(readFileSync(new URL('../public/data/program.json', import.meta.url), 'utf8'));
const SEEDY = 600;

const pytania = [];
for (const gen of VII) {
  for (const poziom of gen.poziomy ?? [1, 2, 3]) {
    for (let seed = 0; seed < SEEDY; seed++) {
      const { pytanie: p } = utworzPytanie(gen, { los: utworzLosowanie(seed), poziom });
      assert.ok(p, `${gen.id} p${poziom} s${seed}`);
      pytania.push({ ...p, gen: gen.id.slice(4), poziom, seed, typ: p.klucz.split(':')[1], dobra: p.odpowiedzi[p.indeksPoprawnej] });
    }
  }
}
const zTypu = (gen, typ) => {
  const t = pytania.filter((p) => p.gen === gen && p.typ === typ);
  assert.ok(t.length > 0, `${gen}:${typ}`);
  return t;
};
const opis = (p) => `${p.gen} p${p.poziom} s${p.seed}: ${p.tresc} → ${p.dobra} || ${p.omowienie}`;
const liczba = (s) => Number(String(s).replace(/(\d) (?=\d{3})/g, '$1').replace('−', '-').replace(',', '.').replace(/[^\d.-].*$/, ''));

// --- Równości ---

const GORNE = '⁰¹²³⁴⁵⁶⁷⁸⁹';
// Zmienne: pojedyncze litery i jednomiany (xy, aab). Inne słowa przerywają działanie.
const TOKEN = new RegExp([
  String.raw`(?<ln>\d+ \d+\/\d+|\d+\/\d+|\d{1,3}(?: \d{3})+(?!\d)(?:,\d+)?|\d+(?:,\d+)?)`,
  String.raw`(?<sl>\p{L}+)`,
  String.raw`(?<wy>⁻?[${GORNE}]+)`,
  String.raw`(?<zn>[=+−·:/()√∛])`,
  String.raw`(?<po>[%°])`,
  String.raw`(?<od>[ \u00a0])`,
  String.raw`(?<in>.)`,
].join('|'), 'gu');
const ZMIENNA = /^(?:[abcdhkmnstvxyzCFKLPSV]|[xyab]{2,6})$/;
const SLOWA = new Set(['aby', 'by']);

// Ciągi tokenów matematycznych zawierające "=".
function dzialania(tekst) {
  const ciagi = [[]];
  let przed = null;
  let odstep = false;
  const przerwa = () => { ciagi.push([]); przed = null; };
  // Dzielenie to " : "; dwukropek przy słowie wprowadza wyliczenie.
  for (const m of tekst.replace(/(?<! ):|[,;](?= )|\.(?!\d)/g, ' | ').matchAll(TOKEN)) {
    const g = m.groups;
    if (g.od !== undefined) { odstep = true; continue; }
    let t = null;
    if (g.ln) t = { typ: 'ln', s: g.ln };
    else if (g.zn) t = { typ: 'zn', s: g.zn };
    else if (g.wy) t = { typ: 'wy', s: g.wy };
    else if (g.sl && ZMIENNA.test(g.sl) && !(przed === 'ln' && odstep)
      // "aby" i "by" to słowa, chyba że stoją tuż za liczbą (36aby).
      && (!SLOWA.has(g.sl) || (przed === 'ln' && !odstep))) t = { typ: 'zm', s: g.sl };
    if (g.po) continue; // % i ° są po obu stronach tak samo
    odstep = false;
    if (!t) { przerwa(); continue; }
    ciagi.at(-1).push(t);
    przed = t.typ;
  }
  return ciagi.filter((c) => c.some((t) => t.s === '='));
}

// Wartość wyrażenia albo null, gdy to nie jest pełne wyrażenie.
function wartosc(tokeny, env) {
  let i = 0;
  const s = () => tokeny[i]?.s;
  class Zla extends Error {}
  const atom = () => {
    const t = tokeny[i++];
    if (!t) throw new Zla();
    let w;
    if (t.s === '(') {
      w = suma();
      if (tokeny[i++]?.s !== ')') throw new Zla();
    } else if (t.s === '√') w = Math.sqrt(atom());
    else if (t.s === '∛') w = Math.cbrt(atom());
    else if (t.typ === 'ln') {
      const mieszana = /^(\d+) (\d+)\/(\d+)$/.exec(t.s);
      const zwykla = /^(\d+)\/(\d+)$/.exec(t.s);
      if (mieszana) w = Number(mieszana[1]) + mieszana[2] / mieszana[3];
      else w = zwykla ? zwykla[1] / zwykla[2] : Number(t.s.replace(/ /g, '').replace(',', '.'));
    } else if (t.typ === 'zm') {
      w = [...t.s].reduce((a, z, j) => {
        if (!(z in env)) throw new Zla();
        // Wykładnik po jednomianie dotyczy tylko ostatniej litery.
        const n = j === t.s.length - 1 && tokeny[i]?.typ === 'wy' ? potegaZ(tokeny[i++].s) : 1;
        return a * env[z] ** n;
      }, 1);
    } else throw new Zla();
    while (tokeny[i]?.typ === 'wy') w **= potegaZ(tokeny[i++].s);
    return w;
  };
  const czlon = () => {
    let w = atom();
    while (['(', '√', '∛'].includes(s()) || tokeny[i]?.typ === 'zm') w *= atom();
    return w;
  };
  const czynnik = () => {
    if (s() !== '−') return czlon();
    i++;
    return -czynnik();
  };
  const iloczyn = () => {
    let w = czynnik();
    while (['·', ':', '/'].includes(s())) w = tokeny[i++].s === '·' ? w * czynnik() : w / czynnik();
    return w;
  };
  function suma() {
    let w = iloczyn();
    while (s() === '+' || s() === '−') w = tokeny[i++].s === '+' ? w + iloczyn() : w - iloczyn();
    return w;
  }
  try {
    const w = suma();
    return i === tokeny.length ? w : null;
  } catch (e) {
    if (e instanceof Zla) return null;
    throw e;
  }
}
const potegaZ = (s) => (s.startsWith('⁻') ? -1 : 1) * Number([...s.replace('⁻', '')].map((c) => GORNE.indexOf(c)).join(''));

// Usuwa z brzegów operatory i nawiasy bez pary.
function przytnij(t) {
  const w = [...t];
  const ile = (z) => w.filter((x) => x.s === z).length;
  for (;;) {
    const [a, b] = [w[0]?.s, w.at(-1)?.s];
    if (['+', '·', ':', '/', ')'].includes(a) || (a === '(' && ile('(') > ile(')'))) w.shift();
    else if (['+', '−', '·', ':', '/', '(', '√', '∛'].includes(b) || (b === ')' && ile(')') > ile('('))) w.pop();
    else return w;
  }
}
const rowne = (a, b) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));
const PUNKTY = [3, 5, 7, 11].map((k) => new Proxy({}, {
  has: () => true,
  get: (_, z) => 1 + ((z.charCodeAt(0) * k) % 13) / 7,
}));

// Zwraca { sprawdzone, bledy } dla jednego tekstu. "dane" to wartości z treści.
// "scisle" (algebra): równość z literami bez podanych wartości musi być tożsamością.
function rownosci(tekst, dane = '', scisle = false) {
  const strony = (c) => {
    const t = [[]];
    for (const x of c) if (x.s === '=') t.push([]); else t.at(-1).push(x);
    return t.map(przytnij).filter((x) => x.length);
  };
  const env = {};
  // Przypisania "x = 5" (także "c = √n") ustalają wartości liter.
  for (const c of [...dzialania(dane), ...dzialania(tekst)]) {
    const t = strony(c);
    t.slice(1).forEach((prawa, i) => {
      const lewa = t[i];
      if (lewa.length !== 1 || lewa[0].typ !== 'zm' || lewa[0].s.length !== 1) return;
      const v = wartosc(prawa, env);
      if (v !== null) env[lewa[0].s] = v;
    });
  }
  let sprawdzone = 0;
  const bledy = [];
  for (const c of dzialania(tekst)) {
    const t = strony(c);
    for (let i = 1; i < t.length; i++) {
      const para = [t[i - 1], t[i]];
      const zgodne = (e) => {
        const [a, b] = para.map((x) => wartosc(x, e));
        return a === null || b === null ? null : rowne(a, b);
      };
      const tozsamosc = PUNKTY.map(zgodne);
      if (tozsamosc.every((x) => x === true)) { sprawdzone++; continue; }
      const zWartosciami = zgodne(env);
      if (zWartosciami === true) { sprawdzone++; continue; }
      // null: wzór z literami bez wartości albo fragment, którego nie da się policzyć.
      const falsz = zWartosciami === false || (scisle && zWartosciami === null && tozsamosc.includes(false));
      if (falsz) bledy.push(para.map((x) => x.map((y) => y.s).join(' ')).join(' = '));
    }
  }
  return { sprawdzone, bledy };
}

test('Q10e: kontrola równości wykrywa błędy z literami, procentami, pierwiastkami i potęgami', () => {
  for (const zla of ['3x − 5x = 2x.', '2 · (3x + 1) = 6x + 1.', '20% z 50 to 50 · 20 : 100 = 11.', '√49 + ∛8 = 10.',
    '2³ · 2⁴ = 2¹².', 'x² = 16, więc x = 4 i x + 1 = 6.', '(x + 2)(x − 2) = x² − 2.']) {
    assert.equal(rownosci(zla, '', true).bledy.length, 1, zla);
  }
  for (const dobra of ['3x − 5x = −2x.', 'c² = 3² + 4² = 25, więc c = 5 cm.', '√49 + ∛8 = 9.', 'x · x = x².', 'a = 12 : 3 = 4.']) {
    const w = rownosci(dobra, '', true);
    assert.deepEqual(w.bledy, [], dobra);
    assert.ok(w.sprawdzone >= 1, dobra);
  }
});

test('Q10e: równości w omówieniach generatorów klasy VII są prawdziwe', () => {
  const licznik = {};
  const bledne = [];
  for (const p of pytania) {
    const dzial = p.gen.split('.')[0];
    const w = rownosci(p.omowienie, p.tresc, dzial === 'algebra');
    licznik[dzial] = (licznik[dzial] ?? 0) + w.sprawdzone;
    if (w.bledy.length) bledne.push(`${w.bledy.join(' ; ')} | ${opis(p)}`);
  }
  assert.deepEqual(bledne.slice(0, 5), [], `błędnych omówień: ${bledne.length}`);
  for (const dzial of ['wymierne', 'potegi', 'pierwiastki', 'procenty', 'algebra', 'rownania', 'figury']) {
    assert.ok(licznik[dzial] > 500, `${dzial}: ${licznik[dzial]}`);
  }
});

// --- Regresje Q10e ---

test('Q10e: „szukana” nazywa wielkości i kierunek; klucz to x dla podanego y', () => {
  for (const p of zTypu('proporcje.zaleznosci-i-podzial', 'szukana')) {
    const m = /^Wielkości x i y są wprost proporcjonalne\. Dla x = ([\d ]+) jest y = ([\d ,]+)\. Dla jakiego x jest y = ([\d ,]+)\?$/.exec(p.tresc);
    assert.ok(m, opis(p));
    const [x, y, w] = m.slice(1).map(liczba);
    assert.ok(rowne(liczba(p.dobra), (w * x) / y), opis(p));
    assert.equal(p.odpowiedzi.filter((o) => rowne(liczba(o), (w * x) / y)).length, 1, opis(p));
  }
});

test('Q10e: pytanie o przystawanie nie zakłada przystawania', () => {
  for (const p of [...zTypu('figury.przystawanie', 'cecha'), ...zTypu('figury.przystawanie', 'cecha-pulapka')]) {
    assert.match(p.tresc, /Czy te dane wystarczają, by stwierdzić przystawanie/, opis(p));
  }
});

test('Q10e: odmiana, kwoty i zbędne działania', () => {
  const ZLE = [
    /(?<!\d)[234] (?:boków(?! |\.)|osób (?:będzie|,))/, /ma [34] boków/, /ma [1-4] takich udziałów/, /(?:oznacza|oznaczać) [234] osób/,
    /(?<!\d)[234] jednakowych zeszytów/, /wchodzi \d*[234] płytek/, /(?<!1)[234] porcji/, /(?<![\d ])1 osobom/, /z czego 1 to/,
    /na [234] równych kroków/, /(?<![\d ])(?:[234]|24) trójkątów/, /ma [34] osi /, /na \d*(?<!1)[234] (?:osób|sztuk)\b/,
    /pole figury/, /liczba biletów: 1|przez 1\.(?!\d)/, /na ułamek −?\d+[ .]/,
    // Kwota z jednym miejscem po przecinku.
    /\d,\d(?=[ \u00a0]zł)/,
    // Zbędne "+ 0" przy niewiadomej.
    /x[²³]? [+−] 0(?![,\d])/,
  ];
  for (const p of pytania) {
    const tekst = [p.tresc, ...p.odpowiedzi, p.omowienie].join(' | ');
    for (const zle of ZLE) assert.doesNotMatch(tekst, zle, opis(p));
    if (p.gen === 'potegi.notacja-wykladnicza') {
      // Bez "0,000530" i bez poprawnej odpowiedzi z 10⁰.
      assert.doesNotMatch(tekst, /\d,\d*0(?!\d)/, opis(p));
      assert.doesNotMatch(p.dobra, /· 10⁰/, opis(p));
    }
  }
});

test('Q10e: realistyczne dane', () => {
  for (const p of zTypu('rownania.rownania-tekstowe', 'wiek')) {
    const k = Number(/jest teraz (\d) razy/.exec(p.tresc)[1]);
    const mama = k * liczba(p.dobra);
    assert.ok(mama >= 28 && mama <= 52, opis(p));
  }
  let auta = 0;
  for (const p of zTypu('proporcje.zaleznosci-i-podzial', 'zaleznosc')) {
    const m = /^Samochód zużywa ([\d ,]+) l paliwa na ([\d ]+) km/.exec(p.tresc);
    if (m) {
      auta++;
      const na100 = (liczba(m[1]) * 100) / liczba(m[2]);
      assert.ok(na100 >= 5 && na100 <= 8, opis(p));
    }
    if (/^Maszyna/.test(p.tresc)) assert.ok(Number.isInteger(liczba(p.dobra)), opis(p));
  }
  assert.ok(auta > 50);
  for (const p of pytania.filter((x) => x.gen === 'statystyka.srednia-tabela')) assert.doesNotMatch(p.tresc, /4[a-e]/, opis(p));
  assert.ok(pytania.some((p) => p.gen === 'statystyka.srednia-tabela' && /7[a-e]/.test(p.tresc)));
  for (const p of zTypu('figury.pitagoras', 'maszt')) assert.ok(liczba(p.dobra) <= 50, opis(p));
  for (const p of zTypu('rownania.rownania-tekstowe', 'drozszy')) assert.ok(liczba(p.dobra) <= 160, opis(p));
  for (const p of zTypu('procenty.zmiany-procentowe', 'jedna')) {
    const n = /pensja pana Nowaka \(początkowo ([\d ]+) zł/.exec(p.tresc);
    if (n) assert.ok(liczba(n[1]) >= 3500, opis(p));
  }
});

test('Q10e: omówienia pokazują rachunek', () => {
  for (const p of zTypu('rownania.przeksztalcanie-wzorow', 'oblicz')) assert.match(p.omowienie, /Wstawiamy dane: \S+ = .*\d.* = /, opis(p));
  for (const p of zTypu('wymierne.liczby-wymierne', 'suma')) assert.match(p.omowienie, /wspólnego mianownika \d+: /, opis(p));
  for (const p of zTypu('algebra.sumy-algebraiczne', 'przez-jednomian')) assert.match(p.omowienie, / · .+ = .+;/, opis(p));
  for (const p of zTypu('algebra.jednomiany', 'redukcja')) assert.match(p.omowienie, / = /, opis(p));
});

test('Q10e: porównanie w notacji wymaga porównania mnożników', () => {
  for (const p of zTypu('potegi.notacja-wykladnicza', 'porownaj')) {
    const czytaj = (o) => {
      const [m, e] = o.split(' · 10');
      return [liczba(m), potegaZ(e)];
    };
    const wszystkie = p.odpowiedzi.map(czytaj);
    const znak = /największa/.test(p.tresc) ? 1 : -1;
    const [m, e] = czytaj(p.dobra);
    const rowneE = wszystkie.filter((x) => x[1] === e);
    assert.equal(rowneE.length, 2, opis(p));
    assert.ok(wszystkie.every((x) => znak * (e - x[1]) >= 0), opis(p));
    assert.ok(rowneE.every((x) => znak * (m - x[0]) >= 0), opis(p));
    // Sam mnożnik nie wystarcza: skrajny mnożnik stoi przy innym wykładniku.
    assert.ok(wszystkie.some((x) => x[1] !== e && znak * (x[0] - m) > 0), opis(p));
  }
});

test('Q10e: łatwy poziom bez pierwiastków z bardzo dużych liczb', () => {
  for (const p of zTypu('pierwiastki.pierwiastki-dzialania', 'iloczyn')) {
    for (const n of p.tresc.match(/\d+/g)) assert.ok(Number(n) <= 500, opis(p));
  }
});

test('Q10e: VIII.2 bez pokrycia, X.3 planowane, bilans VII 31 / 16 / 2', () => {
  const w = program.podstawy.pp2017.wymaganiaVII_VIII;
  const ile = (s) => Object.values(w).filter((x) => x.klasa === 7 && x.pokrycie === s).length;
  assert.deepEqual(['pełne', 'częściowe', 'brak'].map(ile), [31, 16, 2]);
  assert.equal(w['M.VII-VIII.VIII.2'].pokrycie, 'brak');
  const z = program.klasy.find((k) => k.klasa === 7).dzialy.flatMap((d) => d.zagadnienia);
  assert.equal(z.length, 64);
  assert.deepEqual(z.find((x) => x.id === 'kl7.uklad-punkty').wymaganiaPlanowane, ['M.VII-VIII.X.3']);
});
