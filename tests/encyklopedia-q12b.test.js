// Q12b: lokalny renderer ograniczonego TeX-a Encyklopedii – poprawność, błędy, bezpieczeństwo, zgodność z walidatorem.

import test from 'node:test';
import assert from 'node:assert/strict';
import { FORMAT_MATEMATYCZNY, POLECENIA_TEX } from '../narzedzia/encyklopedia/schemat.js';
import { sprawdzMatematyke, sprawdzTekst } from '../narzedzia/encyklopedia/walidator.js';
import { utworzRenderer, doDom, doHtml } from '../public/js/encyklopedia/matematyka.js';

const r = utworzRenderer(FORMAT_MATEMATYCZNY);
const wzor = (z, o) => r.html.wzor(z, o);
const ok = (z) => { const p = r.parsuj(z); assert.equal(p.ok, true, `„${z}”: ${p.blad}`); return wzor(z); };
const zle = (z) => { const p = r.parsuj(z); assert.equal(p.ok, false, `„${z}” powinno być odrzucone`); return p.blad; };
const bezSmieci = (html, z) => assert.doesNotMatch(html, /NaN|undefined|\[object|null/, z);

test('format: renderer korzysta z FORMAT_MATEMATYCZNY i obsługuje każde jego polecenie', () => {
  assert.throws(() => utworzRenderer(null));
  for (const [nazwa, n] of Object.entries(POLECENIA_TEX)) {
    if (nazwa === 'left' || nazwa === 'right') continue;
    const zapis = `a \\${nazwa}${"{x}".repeat(n)}`;
    const p = r.parsuj(zapis);
    assert.equal(p.ok, true, `${nazwa}: ${p.blad}`);
    bezSmieci(wzor(zapis), nazwa);
  }
  for (const s of FORMAT_MATEMATYCZNY.symbole) assert.equal(r.parsuj(`a\\${s}b`).ok, true, `symbol \\${s}`);
  for (const o of FORMAT_MATEMATYCZNY.ogranicznikiLeftRight) assert.equal(r.parsuj(`\\left${o} x \\right${o}`).ok, true, o);
  // Polecenie spoza formatu jest odrzucane, nawet jeśli renderer zna jego wygląd.
  const waski = utworzRenderer({ ...FORMAT_MATEMATYCZNY, polecenia: { frac: 2 } });
  assert.equal(waski.parsuj('\\frac{1}{2}').ok, true);
  assert.equal(waski.parsuj('\\cdot').ok, false);
  assert.equal(waski.parsuj('\\sqrt{2}').ok, false);
  // Zmiana liczby argumentów w formacie nie może po cichu dawać złego składu.
  assert.equal(utworzRenderer({ ...FORMAT_MATEMATYCZNY, polecenia: { frac: 1 } }).parsuj('\\frac{1}').ok, false);
});

test('ułamki: proste i zagnieżdżone', () => {
  const h = ok('\\frac{1}{2}');
  assert.match(h, /<span class="m-ul"><span class="m-lc"><span class="m-n">1<\/span><\/span><span class="m-mn"><span class="m-n">2<\/span><\/span><\/span>/);
  const g = ok('\\frac{1}{\\frac{2}{3}}');
  assert.equal(g.match(/class="m-ul"/g).length, 2);
  assert.equal(ok('\\frac{\\frac{a}{b}}{\\frac{c}{d}}').match(/class="m-ul"/g).length, 3);
  assert.match(ok('\\frac{a \\cdot n}{b \\cdot n} = \\frac{a}{b}'), /m-rel/);
});

test('potęgi i indeksy dolne', () => {
  assert.match(ok('x^2'), /<span class="m-z">x<\/span><span class="m-g"><span class="m-gr">?|<span class="m-n">2/);
  assert.match(ok('x^{n+1}'), /m-g/);
  assert.match(ok('a_1'), /class="m-dd"/);
  const oba = ok('x_i^2');
  assert.match(oba, /class="m-gd"><span class="m-g">.*<\/span><span class="m-dd">/);
  assert.match(ok('2^{3^{4}}'), /m-g.*m-g/);
  assert.match(ok('\\text{cm}^2'), /<span class="m-tx">cm<\/span><span class="m-g">/);
  assert.match(ok('50^\\circ'), /<span class="m-n">50<\/span><span class="m-o">°<\/span>/);
  assert.doesNotMatch(ok('50^\\circ'), /m-g/);
  assert.match(ok('{}^3'), /m-g/);
});

test('pierwiastki kwadratowe i sześcienne', () => {
  assert.match(ok('\\sqrt{16} = 4'), /<span class="m-pier"><span class="m-rad">√<\/span><span class="m-pod"><span class="m-n">16/);
  const s = ok('\\sqrt[3]{27}');
  assert.match(s, /<span class="m-st">3<\/span><span class="m-rad">√<\/span>/);
  assert.match(ok('\\sqrt{\\frac{1}{4}}'), /m-pier m-wys.*m-rad m-s2/);
  assert.match(ok('\\sqrt{\\sqrt{2}}'), /m-pier.*m-pier/);
  zle('\\sqrt[4]{16}');
  zle('\\sqrt[x]{16}');
  zle('\\sqrt[3');
});

test('nawiasy skalowane \\left i \\right', () => {
  assert.match(ok('\\left( x + 1 \\right)'), /<span class="m-naw"><span class="m-d">\(<\/span>.*<span class="m-d">\)<\/span>/);
  const duzy = ok('\\left( \\frac{1}{2} \\right)^2');
  assert.match(duzy, /m-naw m-wys.*m-d m-s2/);
  assert.match(ok('\\left[ \\frac{\\frac{1}{2}}{3} \\right]'), /m-d m-s3/);
  assert.match(ok('\\left\\{ x \\right\\}'), /<span class="m-d">\{<\/span>.*<span class="m-d">\}<\/span>/);
  assert.match(ok('\\left| x \\right.'), /<span class="m-d">\|<\/span>/);
  assert.doesNotMatch(ok('\\left| x \\right.'), /class="m-d"><\/span>/);
  assert.match(ok('\\left( \\left( a \\right) + b \\right)'), /m-naw.*m-naw/);
});

test('π, znaki działań, porównań, jednostki, \\text i grupowanie', () => {
  assert.match(ok('2\\pi r'), /<span class="m-z">π<\/span>/);
  const dz = ok('a \\cdot b \\times c \\div d \\pm e');
  for (const z of ['·', '×', '÷', '±']) assert.ok(dz.includes(z), z);
  const rel = ok('a \\le b \\ge c \\ne d \\approx e \\lt f \\gt g');
  for (const z of ['≤', '≥', '≠', '≈', '&lt;', '&gt;']) assert.ok(rel.includes(z), z);
  assert.ok(ok('A \\cup B \\cap C').includes('∪'));
  assert.ok(ok('x \\in A \\notin B \\subset C \\Rightarrow D \\rightarrow E').includes('∉'));
  assert.ok(ok('\\angle ABC = 90^\\circ').includes('∠'));
  assert.ok(ok('AB \\parallel CD \\perp EF').includes('∥'));
  assert.ok(ok('\\triangle ABC').includes('△'));
  assert.ok(ok('1, 2, \\ldots, n \\quad 1 \\cdots 9').includes('…'));
  assert.ok(ok('\\sum a_i').includes('∑'));
  assert.ok(ok('a \\mid b').includes('∣'));
  assert.match(ok('\\overline{AB}'), /class="m-nad"/);
  assert.match(ok('\\bar{x}'), /class="m-nad"/);
  assert.match(ok('50\\%'), /<span class="m-o">%<\/span>/);
  assert.match(ok('5\\ \\text{zł}'), /<span class="m-tx">zł<\/span>/);
  assert.match(ok('12\\,\\text{km}'), /m-sp m-sp-cienka/);
  assert.match(ok('\\text{pole } P = a^2'), /<span class="m-tx">pole <\/span>/);
  assert.match(ok('{a + b}^2'), /class="m-gr"/);
  // przecinek dziesiętny jest jedną liczbą, minus jednoargumentowy nie ma odstępów jak działanie
  assert.match(ok('3{,}14'), /<span class="m-n">3<\/span><span class="m-o">,<\/span><span class="m-n">14/);
  assert.match(ok('0,5 + 2.75'), /<span class="m-n">0,5<\/span>.*<span class="m-n">2\.75<\/span>/);
  assert.match(ok('-3 + (-2)'), /class="m-un">−/);
  assert.match(ok('5 - 3'), /class="m-op">−/);
  assert.match(ok('a = -b'), /class="m-un">−/);
});

test('miejsca złamania wiersza po działaniach i relacjach, aria-label bez śmieci', () => {
  assert.ok(ok('a + b = c').includes('+</span>\u200B'));
  assert.ok(!ok('x^{a+b}').includes('\u200B'));
  const html = wzor('\\frac{1}{2} + \\sqrt[3]{x^2}', { blokowy: true });
  assert.match(html, /^<span class="m-wzor m-blok" role="math" aria-label="\(1\)\/\(2\)\+∛\(x\^\(2\)\)"><span class="m-wew" aria-hidden="true">/);
});

test('błędna składnia: czytelny tekst źródła, bez pustych wzorów, NaN i undefined', () => {
  const zle1 = ['', '   ', '\\frac{a}', '\\frac a b', '\\nieznane{x}', '{a', 'a}', 'x^', 'x_', 'x^^2', 'x^2^3', 'x_1_2', '\\left( x', 'x \\right)',
    '\\x', '\\sqrt', '\\sqrt{', 'a $ b', '\\left x \\right)', '\\left( x \\right', '{\\left( a } \\right)', '\\left( { x \\right) }', 'x^}', '\\\\',
    '\\def\\x{1}', '\\text{', '\\text{a} }', '\\frac{1}{2', '^', '\\', 'a < b', 'a > b', '{}', '\\,'];
  for (const z of zle1) {
    zle(z);
    const html = wzor(z);
    bezSmieci(html, z);
    assert.match(html, /class="m-wzor m-blok m-blad"/, z);
    assert.ok(/\S/.test(html.replace(/<[^>]*>/g, '')), `wzór nie może być pusty: „${z}”`);
  }
  assert.match(wzor('\\frac{1}'), />\\frac\{1\}<\/span>$/);
  assert.match(wzor('\\frac{1}'), /title="/);
  assert.match(wzor(''), />\[pusty wzór\]</);
  for (const bez of [undefined, null, 5, {}, []]) { assert.equal(r.parsuj(bez).ok, false); bezSmieci(wzor(bez), String(bez)); }
});

test('bezpieczeństwo: HTML, skrypty, niedozwolone polecenia i właściwości obiektów', () => {
  const ataki = [
    '<script>alert(1)</script>', '<img src=x onerror=alert(1)>', 'x" onmouseover="alert(1)', '\\href{javascript:alert(1)}{x}',
    '\\text{<b>x</b>}', '\\unicode{x}', '\\style{color:red}{x}', '\\class{a}{x}', '\\html{x}', '\\input{a}', '\\def\\a{b}',
    '\\constructor', '\\toString', '\\__proto__', '\\hasOwnProperty{x}', '\\valueOf', '\\prototype{x}', '&lt;script&gt;', 'javascript:alert(1)',
  ];
  for (const a of ataki) {
    const html = wzor(a);
    assert.doesNotMatch(html, /<(?!\/?span[ >])/i, `nowy znacznik w wyniku dla ${a}`);
    assert.doesNotMatch(html, /<span[^>]* on\w+=/i, a);
    assert.doesNotMatch(html, /<span[^>]*\s(?:href|src|style)=/i, a);
    bezSmieci(html, a);
  }
  for (const a of ['\\constructor', '\\toString', '\\hasOwnProperty{x}', '\\valueOf', '\\href{x}{y}', '\\style{a}{b}']) zle(a);
  // <, > i & w zapisie nie przechodzą jako znaczniki; w tekście zwykłym są zamieniane na encje
  assert.ok(r.html.tekst('a <b>pogrubione</b> & "cudzysłów" \'x\'').includes('a &lt;b&gt;pogrubione&lt;/b&gt; &amp; &quot;cudzysłów&quot; &#39;x&#39;'));
  assert.equal(r.html.tekst('<img src=x onerror=alert(1)>').includes('<img'), false);
  // atrybut title z komunikatem błędu jest zamieniany na encje (źródło trafia tylko do tekstu)
  const t = wzor('\\a"onclick="x');
  assert.doesNotMatch(t, / onclick=/);
  assert.match(t, /title="nieznane polecenie \\a"/);
  // własne znaczniki i atrybuty spoza białej listy są odrzucane na etapie serializacji i DOM
  assert.throws(() => doHtml([{ z: 'script', k: '', d: ['x'] }]));
  assert.throws(() => doHtml([{ z: 'span', k: '', a: { onclick: 'x' }, d: [] }]));
});

test('bezpieczeństwo: zasoby – głębokość, długość i liczba węzłów', () => {
  assert.equal(r.parsuj('{'.repeat(5000) + 'x' + '}'.repeat(5000)).ok, false);
  assert.equal(r.parsuj('{'.repeat(200) + 'x' + '}'.repeat(200)).ok, false);
  assert.equal(r.parsuj('\\frac{1}{'.repeat(100) + '2' + '}'.repeat(100)).ok, false);
  assert.equal(r.parsuj('x^{'.repeat(100) + '2' + '}'.repeat(100)).ok, false);
  assert.equal(r.parsuj('\\left( '.repeat(100) + 'x' + ' \\right)'.repeat(100)).ok, false);
  assert.equal(r.parsuj('x'.repeat(4001)).ok, false);
  assert.equal(r.parsuj('x+'.repeat(1900) + 'x').ok, true);
  assert.equal(r.parsuj('x '.repeat(2001)).ok, false);
  assert.equal(r.parsuj('a+'.repeat(1999) + 'a').ok, true);
  const t0 = Date.now();
  wzor('\\frac{'.repeat(30) + 'x' + '}{1}'.repeat(30));
  assert.ok(Date.now() - t0 < 1000);
  assert.equal(r.parsuj('{'.repeat(30) + 'x' + '}'.repeat(30)).ok, true);
});

test('tekst z fragmentami $…$: zwykły tekst, polskie znaki, dolary, błędy', () => {
  const t = r.tekst('Zażółć gęślą jaźń: $\\frac{1}{2}$ to połowa, a $x^2$ – kwadrat.');
  assert.deepEqual(t.bledy, []);
  const html = doHtml(t.wezly);
  assert.ok(html.startsWith('Zażółć gęślą jaźń: <span class="m-wzor"'));
  assert.ok(html.includes(' to połowa, a '));
  assert.ok(html.endsWith(' – kwadrat.'));
  assert.equal(r.html.tekst('Brak wzorów, tylko tekst.'), 'Brak wzorów, tylko tekst.');
  assert.equal(r.html.tekst('Cena to 5 \\$, a nie \\$6.'), 'Cena to 5 $, a nie $6.');
  assert.equal(r.html.tekst('\\$ i $a\\$b$'), '$ i ' + r.html.wzor('a\\$b', { blokowy: false }));
  assert.equal(r.html.tekst('x \\ y'), 'x \\ y');
  assert.equal(r.html.tekst(''), '');
  assert.equal(r.html.tekst(null), '');
  assert.equal(r.html.tekst(undefined), '');
  assert.equal(r.html.tekst(42), '42');
  const nz = r.tekst('Brak zamknięcia $x oraz tekst');
  assert.deepEqual(nz.bledy, ['niezamknięty znacznik $']);
  assert.equal(doHtml(nz.wezly), 'Brak zamknięcia $x oraz tekst');
  const pusty = r.tekst('Pusty $$ znacznik');
  assert.equal(pusty.bledy.length, 1);
  assert.match(doHtml(pusty.wezly), /\[pusty wzór\]/);
  const zly = r.tekst('Błąd $\\frac{1}$ tutaj');
  assert.equal(zly.bledy.length, 1);
  assert.match(doHtml(zly.wezly), /m-blad/);
  assert.match(doHtml(zly.wezly), /^Błąd .* tutaj$/);
  for (const t2 of ['$a$$b$', '$a$ $b$', '$$$$', '$a', 'a$', '$', '\\$', '$\\$$']) bezSmieci(r.html.tekst(t2), t2);
  // wzór w tekście jest inline, osobny wzór – blokowy
  assert.doesNotMatch(r.html.tekst('$x$'), /m-blok/);
  assert.match(r.html.wzor('x'), /m-blok/);
  assert.doesNotMatch(r.html.wzor('x', { blokowy: false }), /m-blok/);
});

// Minimalny sztuczny DOM: bez innerHTML/outerHTML/insertAdjacentHTML – każde użycie zgłasza błąd.
function sztucznyDokument() {
  const zabronione = () => { throw new Error('użyto zabronionego API HTML'); };
  const wezel = (typ, extra = {}) => {
    const n = { typ, dzieci: [], firstChild: null, ...extra };
    for (const k of ['innerHTML', 'outerHTML']) Object.defineProperty(n, k, { get: zabronione, set: zabronione });
    n.insertAdjacentHTML = zabronione;
    n.appendChild = (d) => { n.dzieci.push(d); n.firstChild = n.dzieci[0] ?? null; return d; };
    n.removeChild = (d) => { n.dzieci.splice(n.dzieci.indexOf(d), 1); n.firstChild = n.dzieci[0] ?? null; return d; };
    return n;
  };
  const doc = {
    createDocumentFragment: () => wezel('fragment'),
    createTextNode: (t) => ({ typ: 'tekst', tekst: t }),
    createElement: (z) => { const e = wezel('el', { z, attrs: {}, className: '' }); e.setAttribute = (a, v) => { e.attrs[a] = v; }; return e; },
  };
  // appendChild fragmentu do elementu przenosi dzieci, jak w prawdziwym DOM
  const baseFrag = doc.createDocumentFragment;
  doc.createDocumentFragment = () => { const f = baseFrag(); f.typ = 'fragment'; return f; };
  const rodzic = wezel('el', { z: 'div', attrs: {}, className: '' });
  const appendOryg = rodzic.appendChild;
  rodzic.appendChild = (d) => { if (d.typ === 'fragment') d.dzieci.forEach((x) => appendOryg(x)); else appendOryg(d); return d; };
  rodzic.ownerDocument = doc;
  return { doc, rodzic };
}
const tekstDrzewa = (n) => (n.typ === 'tekst' ? n.tekst : n.dzieci.map(tekstDrzewa).join(''));

test('DOM: wstawianie bez innerHTML, z podmianą zawartości', () => {
  const { rodzic } = sztucznyDokument();
  rodzic.appendChild({ typ: 'tekst', tekst: 'stare' });
  const bledy = r.wstawTekst(rodzic, 'Pole: $\\frac{a}{2}$ <b>x</b>');
  assert.deepEqual(bledy, []);
  assert.equal(rodzic.dzieci.length, 3);
  assert.equal(tekstDrzewa(rodzic).includes('stare'), false);
  assert.equal(tekstDrzewa(rodzic).includes('<b>x</b>'), true); // jako zwykły tekst, nie znacznik
  assert.equal(rodzic.dzieci[1].z, 'span');
  assert.equal(rodzic.dzieci[1].attrs.role, 'math');
  assert.deepEqual(r.wstawWzor(rodzic, '\\frac{1}'), [r.parsuj('\\frac{1}').blad]);
  assert.equal(rodzic.dzieci.length, 1);
  assert.match(rodzic.dzieci[0].className, /m-blad/);
  assert.deepEqual(r.wstawWzor(rodzic, '\\frac{1}{2}'), []);
  assert.throws(() => doDom([{ z: 'script', k: '', d: [] }], rodzic.ownerDocument));
  assert.throws(() => doDom([{ z: 'span', k: '', a: { onclick: 'x' }, d: [] }], rodzic.ownerDocument));
});

test('zgodność z walidatorem Q12a: te same zapisy poprawne i błędne', () => {
  const dobre = ['\\frac{a}{b}', '2^{3} \\cdot 5', 'x^2 + y_1', '\\sqrt{16} = 4', '\\left( \\frac{1}{2} \\right)', '50\\%', 'a \\lt b',
    '\\text{cm}^2', '\\frac{1}{\\frac{2}{3}}', '\\sqrt[3]{8} = 2', '\\left\\{ a \\right\\}', 'P = \\pi r^2', 'a\\,b\\;c\\!d', '\\left. x \\right|',
    '0{,}5', '\\overline{AB} \\parallel \\bar{x}', 'x \\in \\{ 1, 2 \\}', '\\text{a \\cdot b}'];
  for (const z of dobre) {
    assert.deepEqual(sprawdzMatematyke(z), [], `walidator: ${z}`);
    assert.equal(r.parsuj(z).ok, true, `renderer: ${z} → ${r.parsuj(z).blad}`);
    bezSmieci(wzor(z), z);
  }
  const zleZapisy = ['', '\\frac{a}', '\\frac a b', '\\nieznane{x}', '{a', 'a}', 'x^', '\\left( x', 'x \\right)', '\\x', '\\sqrt', 'a $ b',
    '\\constructor', '\\toString{x}', '\\sqrt[4]{x}', '\\sqrt[3]', '\\href{a}{b}', '\\\\'];
  for (const z of zleZapisy) {
    assert.ok(sprawdzMatematyke(z).length > 0, `walidator powinien odrzucić: „${z}”`);
    assert.equal(r.parsuj(z).ok, false, `renderer powinien odrzucić: „${z}”`);
  }
  assert.deepEqual(sprawdzTekst('Cena to 5 \\$, a $\\sqrt[3]{27}$ to 3.'), []);
});

test('walidator: \\sqrt[3]{x} jedynym dozwolonym stopniem, brak obejścia przez właściwości Object', () => {
  assert.deepEqual(sprawdzMatematyke('\\sqrt[3]{x}'), []);
  assert.deepEqual(sprawdzMatematyke('\\sqrt [3] {x}'), []);
  for (const z of ['\\sqrt[2]{x}', '\\sqrt[ 3 ]{x}', '\\sqrt[n]{x}', '\\sqrt[]{x}', '\\sqrt[3{x}', '\\sqrt[3]']) assert.ok(sprawdzMatematyke(z).length, z);
  for (const z of ['\\constructor', '\\toString', '\\valueOf', '\\hasOwnProperty{x}']) {
    assert.ok(sprawdzMatematyke(z).some((b) => b.startsWith('nieznane polecenie')), z);
  }
  assert.deepEqual(FORMAT_MATEMATYCZNY.stopnieNiestandardowe, ['3']);
});
