// Dane chemiczne i zapis wzorów. Wzory zapisywane są znakami Unicode (H₂SO₄, SO₄²⁻),
// a równania jako "2H₂ + O₂ → 2H₂O" (współczynnik bez spacji, składniki rozdzielone " + ").

const DOLNE = '₀₁₂₃₄₅₆₇₈₉';
const GORNE = '⁰¹²³⁴⁵⁶⁷⁸⁹';
export const dolny = (n) => String(n).split('').map((c) => DOLNE[c]).join('');
export const gorny = (n) => String(n).split('').map((c) => GORNE[c]).join('');
export const ladunek = (q) => `${Math.abs(q) > 1 ? gorny(Math.abs(q)) : ''}${q > 0 ? '⁺' : '⁻'}`;
export const RZYMSKIE = ['0', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];

// Rozkład wzoru na atomy i ładunek: "Ca(OH)₂" → { atomy: {Ca:1, O:2, H:2}, ladunek: 0 }.
export function rozbierz(wzor) {
  let s = String(wzor).replace(/[↑↓]/g, '');
  let q = 0;
  const m = /([⁰¹²³⁴⁵⁶⁷⁸⁹]*)([⁺⁻])$/.exec(s);
  if (m) {
    q = (m[1] ? Number([...m[1]].map((c) => GORNE.indexOf(c)).join('')) : 1) * (m[2] === '⁺' ? 1 : -1);
    s = s.slice(0, m.index);
  }
  s = s.replace(/[₀-₉]/g, (c) => DOLNE.indexOf(c));
  const stos = [{}];
  const re = /([A-Z][a-z]?)(\d*)|(\()|\)(\d*)/y;
  let t;
  while (re.lastIndex < s.length && (t = re.exec(s))) {
    if (t[1]) stos.at(-1)[t[1]] = (stos.at(-1)[t[1]] ?? 0) + Number(t[2] || 1);
    else if (t[3]) stos.push({});
    else {
      const grupa = stos.pop();
      for (const [e, n] of Object.entries(grupa)) stos.at(-1)[e] = (stos.at(-1)[e] ?? 0) + n * Number(t[4] || 1);
    }
  }
  if (!t || re.lastIndex < s.length || stos.length !== 1) throw new TypeError(`Nieprawidłowy wzór: ${wzor}`);
  return { atomy: stos[0], ladunek: q };
}

// Równanie zapisane napisem → { l: [[współczynnik, wzór]], p: [...] }.
export function czytajRownanie(napis) {
  const [l, p] = napis.split(' → ').map((strona) => strona.split(' + ').map((s) => {
    const m = /^(\d*)(.+)$/.exec(s.trim());
    return [Number(m[1] || 1), m[2]];
  }));
  return { l, p };
}

export const piszRownanie = ({ l, p }) => [l, p].map((s) => s.map(([k, w]) => `${k > 1 ? k : ''}${w}`).join(' + ')).join(' → ');

// Bilans atomów i ładunku.
export function czyZbilansowane(rownanie) {
  const { l, p } = typeof rownanie === 'string' ? czytajRownanie(rownanie) : rownanie;
  const suma = new Map();
  for (const [znak, strona] of [[1, l], [-1, p]]) {
    for (const [k, w] of strona) {
      const { atomy, ladunek: q } = rozbierz(w);
      for (const [e, n] of Object.entries({ ...atomy, ladunek: q })) suma.set(e, (suma.get(e) ?? 0) + znak * k * n);
    }
  }
  return [...suma.values()].every((x) => x === 0);
}

// ---------- pierwiastki ----------
// [Z, symbol, nazwa, liczba masowa najczęstszego izotopu, rodzaj ('m' metal | 'n' niemetal | '' nie klasyfikujemy), grupa, okres]
export const PIERWIASTKI = Object.freeze([
  [1, 'H', 'wodór', 1, 'n', 1, 1], [2, 'He', 'hel', 4, 'n', 18, 1], [3, 'Li', 'lit', 7, 'm', 1, 2], [4, 'Be', 'beryl', 9, 'm', 2, 2],
  [5, 'B', 'bor', 11, '', 13, 2], [6, 'C', 'węgiel', 12, 'n', 14, 2], [7, 'N', 'azot', 14, 'n', 15, 2], [8, 'O', 'tlen', 16, 'n', 16, 2],
  [9, 'F', 'fluor', 19, 'n', 17, 2], [10, 'Ne', 'neon', 20, 'n', 18, 2], [11, 'Na', 'sód', 23, 'm', 1, 3], [12, 'Mg', 'magnez', 24, 'm', 2, 3],
  [13, 'Al', 'glin', 27, 'm', 13, 3], [14, 'Si', 'krzem', 28, '', 14, 3], [15, 'P', 'fosfor', 31, 'n', 15, 3], [16, 'S', 'siarka', 32, 'n', 16, 3],
  [17, 'Cl', 'chlor', 35, 'n', 17, 3], [18, 'Ar', 'argon', 40, 'n', 18, 3], [19, 'K', 'potas', 39, 'm', 1, 4], [20, 'Ca', 'wapń', 40, 'm', 2, 4],
  [26, 'Fe', 'żelazo', 56, 'm', 8, 4], [29, 'Cu', 'miedź', 63, 'm', 11, 4], [30, 'Zn', 'cynk', 64, 'm', 12, 4], [35, 'Br', 'brom', 79, 'n', 17, 4],
  [47, 'Ag', 'srebro', 107, 'm', 11, 5], [53, 'I', 'jod', 127, 'n', 17, 5], [56, 'Ba', 'bar', 138, 'm', 2, 6], [82, 'Pb', 'ołów', 208, 'm', 14, 6],
]);
export const pierwiastek = (symbol) => PIERWIASTKI.find((p) => p[1] === symbol);
// Symbole wymienione w wymaganiu I.9.
export const SYMBOLE_PODSTAWY = Object.freeze(['H', 'C', 'N', 'O', 'Na', 'Mg', 'Al', 'Si', 'P', 'S', 'Cl', 'K', 'Ca', 'Fe', 'Cu', 'Zn', 'Br', 'Ag', 'I', 'Ba', 'Pb']);

// Liczby elektronów na powłokach (Z ≤ 20).
export function powloki(z) {
  const wynik = [];
  for (const pojemnosc of [2, 8, 8, 2]) {
    if (z <= 0) break;
    wynik.push(Math.min(z, pojemnosc));
    z -= pojemnosc;
  }
  return wynik;
}

// ---------- tlenki ----------
// [symbol, dopełniacz nazwy, wartościowość, czy nazwa wymaga podania wartościowości]
export const TLENKI = Object.freeze([
  ['Li', 'litu', 1, false], ['Na', 'sodu', 1, false], ['K', 'potasu', 1, false], ['Mg', 'magnezu', 2, false],
  ['Ca', 'wapnia', 2, false], ['Ba', 'baru', 2, false], ['Al', 'glinu', 3, false], ['Zn', 'cynku', 2, false],
  ['Fe', 'żelaza', 2, true], ['Fe', 'żelaza', 3, true], ['Cu', 'miedzi', 1, true], ['Cu', 'miedzi', 2, true],
  ['Pb', 'ołowiu', 2, true], ['Pb', 'ołowiu', 4, true], ['C', 'węgla', 2, true], ['C', 'węgla', 4, true],
  ['S', 'siarki', 4, true], ['S', 'siarki', 6, true], ['N', 'azotu', 2, true], ['N', 'azotu', 4, true],
  ['P', 'fosforu', 3, true], ['P', 'fosforu', 5, true], ['Si', 'krzemu', 4, true],
]);
const indeks = (n) => (n > 1 ? dolny(n) : '');
export function wzorTlenku(symbol, w) {
  return w % 2 ? `${symbol}${indeks(2)}O${indeks(w)}` : `${symbol}O${indeks(w / 2)}`;
}
export const nazwaTlenku = ([, dop, w, zWart]) => `tlenek ${dop}${zWart ? `(${RZYMSKIE[w]})` : ''}`;

// ---------- jony i sole ----------
// [symbol, ładunek, dopełniacz, wartościowość w nazwie?]
export const KATIONY = Object.freeze([
  ['Na', 1, 'sodu'], ['K', 1, 'potasu'], ['Mg', 2, 'magnezu'], ['Ca', 2, 'wapnia'], ['Ba', 2, 'baru'],
  ['Al', 3, 'glinu'], ['Zn', 2, 'cynku'], ['Cu', 2, 'miedzi', true], ['Fe', 2, 'żelaza', true], ['Fe', 3, 'żelaza', true],
  ['Ag', 1, 'srebra'], ['Pb', 2, 'ołowiu', true],
]);
// [wzór reszty, ładunek, nazwa soli, wzór kwasu]
export const RESZTY = Object.freeze([
  ['Cl', 1, 'chlorek', 'HCl'], ['S', 2, 'siarczek', 'H₂S'], ['NO₃', 1, 'azotan(V)', 'HNO₃'], ['SO₃', 2, 'siarczan(IV)', 'H₂SO₃'],
  ['SO₄', 2, 'siarczan(VI)', 'H₂SO₄'], ['CO₃', 2, 'węglan', 'H₂CO₃'], ['PO₄', 3, 'fosforan(V)', 'H₃PO₄'],
]);
const nwd = (a, b) => (b ? nwd(b, a % b) : a);
export function wzorSoli([symbol, q], [reszta, r]) {
  const d = nwd(q, r);
  const [k, a] = [r / d, q / d];
  const zlozona = /[₀-₉]/.test(reszta);
  return `${symbol}${indeks(k)}${zlozona && a > 1 ? `(${reszta})` : reszta}${indeks(a)}`;
}
export const nazwaSoli = ([, q, dop, zWart], [, , nazwa]) => `${nazwa} ${dop}${zWart ? `(${RZYMSKIE[q]})` : ''}`;
// Sole nietrwałe lub niepowstające w roztworze wodnym – nie używamy ich w zadaniach.
export function solIstnieje([symbol, q], [reszta]) {
  if (q === 3 && ['CO₃', 'SO₃', 'S'].includes(reszta)) return false;
  if (symbol === 'Cu' && reszta === 'SO₃') return false;
  if (symbol === 'Ag' && ['SO₃', 'CO₃'].includes(reszta)) return false;
  return true;
}
export const SOLE = Object.freeze(KATIONY.flatMap((k) => RESZTY.filter((r) => solIstnieje(k, r)).map((r) => [k, r])));
export const jon = (symbol, q) => `${symbol}${ladunek(q)}`;

// ---------- równania do dobierania współczynników (poziom 1–3) ----------
export const ROWNANIA = Object.freeze([
  [1, '2Mg + O₂ → 2MgO'], [1, '2H₂ + O₂ → 2H₂O'], [1, '2Cu + O₂ → 2CuO'], [1, '2Ca + O₂ → 2CaO'], [1, 'H₂ + Cl₂ → 2HCl'],
  [1, '2Na + Cl₂ → 2NaCl'], [1, 'Mg + 2HCl → MgCl₂ + H₂'], [1, '2HgO → 2Hg + O₂'], [1, '2H₂O → 2H₂ + O₂'], [1, 'Zn + 2HCl → ZnCl₂ + H₂'],
  [1, '2Zn + O₂ → 2ZnO'],
  [2, '4Al + 3O₂ → 2Al₂O₃'], [2, 'N₂ + 3H₂ → 2NH₃'], [2, '4Na + O₂ → 2Na₂O'], [2, '4K + O₂ → 2K₂O'], [2, '2H₂O₂ → 2H₂O + O₂'],
  [2, '4P + 5O₂ → 2P₂O₅'], [2, '2CO + O₂ → 2CO₂'], [2, 'CH₄ + 2O₂ → CO₂ + 2H₂O'], [2, '2Na + 2H₂O → 2NaOH + H₂'],
  [2, '2SO₂ + O₂ → 2SO₃'], [2, '2CuO + C → 2Cu + CO₂'], [2, 'Fe₂O₃ + 3H₂ → 2Fe + 3H₂O'], [2, 'P₂O₅ + 3H₂O → 2H₃PO₄'],
  [3, '2KMnO₄ → K₂MnO₄ + MnO₂ + O₂'], [3, '3Fe + 2O₂ → Fe₃O₄'], [3, '4Fe + 3O₂ → 2Fe₂O₃'], [3, '2C₂H₆ + 7O₂ → 4CO₂ + 6H₂O'],
  [3, 'C₃H₈ + 5O₂ → 3CO₂ + 4H₂O'], [3, '2C₄H₁₀ + 13O₂ → 8CO₂ + 10H₂O'], [3, '2Al + 6HCl → 2AlCl₃ + 3H₂'], [3, '2Fe₂O₃ + 3C → 4Fe + 3CO₂'],
  [3, '2Al(OH)₃ + 3H₂SO₄ → Al₂(SO₄)₃ + 6H₂O'], [3, '3Ca(OH)₂ + 2H₃PO₄ → Ca₃(PO₄)₂ + 6H₂O'], [3, 'C₂H₅OH + 3O₂ → 2CO₂ + 3H₂O'],
  [3, '2CH₃OH + 3O₂ → 2CO₂ + 4H₂O'],
]);

// Reakcje strąceniowe: [cząsteczkowo, jonowo skrócony zapis, osad, barwa osadu]
export const STRACENIA = Object.freeze([
  ['AgNO₃ + NaCl → AgCl + NaNO₃', 'Ag⁺ + Cl⁻ → AgCl', 'AgCl', 'biała'],
  ['BaCl₂ + Na₂SO₄ → BaSO₄ + 2NaCl', 'Ba²⁺ + SO₄²⁻ → BaSO₄', 'BaSO₄', 'biała'],
  ['CaCl₂ + Na₂CO₃ → CaCO₃ + 2NaCl', 'Ca²⁺ + CO₃²⁻ → CaCO₃', 'CaCO₃', 'biała'],
  ['CuSO₄ + 2NaOH → Cu(OH)₂ + Na₂SO₄', 'Cu²⁺ + 2OH⁻ → Cu(OH)₂', 'Cu(OH)₂', 'niebieska'],
  ['FeCl₃ + 3NaOH → Fe(OH)₃ + 3NaCl', 'Fe³⁺ + 3OH⁻ → Fe(OH)₃', 'Fe(OH)₃', 'brunatna'],
  ['MgCl₂ + 2NaOH → Mg(OH)₂ + 2NaCl', 'Mg²⁺ + 2OH⁻ → Mg(OH)₂', 'Mg(OH)₂', 'biała'],
  ['3CaCl₂ + 2Na₃PO₄ → Ca₃(PO₄)₂ + 6NaCl', '3Ca²⁺ + 2PO₄³⁻ → Ca₃(PO₄)₂', 'Ca₃(PO₄)₂', 'biała'],
  ['3AgNO₃ + K₃PO₄ → Ag₃PO₄ + 3KNO₃', '3Ag⁺ + PO₄³⁻ → Ag₃PO₄', 'Ag₃PO₄', 'żółta'],
  ['CuCl₂ + Na₂S → CuS + 2NaCl', 'Cu²⁺ + S²⁻ → CuS', 'CuS', 'czarna'],
  ['Ba(NO₃)₂ + K₂CO₃ → BaCO₃ + 2KNO₃', 'Ba²⁺ + CO₃²⁻ → BaCO₃', 'BaCO₃', 'biała'],
]);

// Rozpuszczalność w g na 100 g wody w temperaturach 0, 20, 40, 60, 80 °C (wartości tablicowe, zaokrąglone).
export const TEMPERATURY = Object.freeze([0, 20, 40, 60, 80]);
export const ROZPUSZCZALNOSC = Object.freeze({
  kno3: ['azotanu(V) potasu (KNO₃)', [13, 32, 64, 110, 169]],
  nano3: ['azotanu(V) sodu (NaNO₃)', [73, 88, 104, 125, 148]],
  kcl: ['chlorku potasu (KCl)', [28, 34, 40, 46, 51]],
  nacl: ['chlorku sodu (NaCl)', [36, 36, 36, 37, 38]],
});

// Gęstości w g/cm³ (wartości tablicowe).
export const GESTOSCI = Object.freeze([
  ['glinu', '2.7'], ['cynku', '7.1'], ['żelaza', '7.9'], ['miedzi', '8.9'], ['ołowiu', '11.3'], ['etanolu', '0.79'], ['wody', '1'], ['rtęci', '13.6'],
]);
