// Q12g-G0: lokalne grafiki SVG w Encyklopedii – schemat, walidacja plików, bezpieczeństwo i renderowanie.
// Bez prawdziwych grafik: pliki testowe powstają w katalogu tymczasowym albo są tekstami w teście.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, mkdtempSync, mkdirSync, writeFileSync, symlinkSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { sprawdzSciezkeGrafiki, sprawdzSvg, utworzCzytnikGrafik, ELEMENTY_SVG } from '../narzedzia/encyklopedia/grafiki.js';
import { walidujHaslo, waliduj } from '../narzedzia/encyklopedia/walidator.js';
import { wczytajPliki } from '../narzedzia/encyklopedia/narzedzie.js';
import { RE_SCIEZKA_GRAFIKI as RE_SCHEMAT, POLA_HASLA, LIMITY_GRAFIK, FORMAT_MATEMATYCZNY } from '../narzedzia/encyklopedia/schemat.js';
import { zagadnieniaProgramu, kodyWymagan } from '../narzedzia/encyklopedia/program.js';
import * as L from '../public/js/encyklopedia/logika.js';
import { utworzWidok } from '../public/js/encyklopedia/widok.js';
import { utworzRenderer } from '../public/js/encyklopedia/matematyka.js';
import { adresGrafiki, grafikaPoprawna, RE_SCIEZKA_GRAFIKI as RE_PRZEGLADARKA } from '../public/js/encyklopedia/grafiki.js';

const tekst = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
const json = (p) => JSON.parse(tekst(p));
const program = json('../public/data/program.json');
const indeks = json('../public/data/encyklopedia/indeks.json');
const mapa = json('../public/data/encyklopedia/mapa.json');
const plan = json('../public/data/encyklopedia/plan.json');
const model = L.zbudujModel(program, indeks, mapa, plan);

const SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 50" width="100" height="50"><title>Test</title><rect x="1" y="1" width="98" height="48" fill="none" stroke="#000"/></svg>';
const zSvg = (wnetrze, atr = 'xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10" width="10" height="10"') => `<svg ${atr}>${wnetrze}</svg>`;

// ---------- ścieżki ----------

test('ścieżki grafik: poprawne przechodzą, niebezpieczne i niepoprawne są odrzucane', () => {
  for (const ok of ['a.svg', 'liczby/os-liczbowa.svg', 'geometria/katy/kat-prosty-1.svg']) assert.deepEqual(sprawdzSciezkeGrafiki(ok), [], ok);
  const zle = ['', null, 42, '../a.svg', 'a/../b.svg', '/a.svg', '\\a.svg', 'a\\b.svg', 'C:/a.svg', 'c:a.svg', 'http://x/a.svg', '//x/a.svg',
    'https://x.pl/a.svg', 'data:image/svg+xml,<svg/>', 'javascript:alert(1).svg', 'a.svg?x=1', 'a.svg#id', 'a.png', 'a.svgz', 'a.SVG', 'A.svg',
    'a b.svg', 'a%2e%2e/b.svg', './a.svg', 'a//b.svg', 'a/.svg', '.svg', 'a.svg ', ' a.svg', 'a.svg\n', 'a\u0000.svg', 'ą.svg', `${'a'.repeat(130)}.svg`];
  for (const z of zle) assert.ok(sprawdzSciezkeGrafiki(z).length > 0, JSON.stringify(z));
});

test('wzorzec ścieżki w przeglądarce jest identyczny ze schematem', () => {
  assert.equal(RE_PRZEGLADARKA.source, RE_SCHEMAT.source);
  assert.equal(adresGrafiki('liczby/a.svg'), 'data/encyklopedia/grafiki/liczby/a.svg');
  for (const z of ['../a.svg', 'http://x/a.svg', '/a.svg', 'a.png', '', null, undefined, 5, {}]) assert.equal(adresGrafiki(z), null);
  assert.equal(grafikaPoprawna({ plik: 'a.svg', opis: 'Opis rysunku' }), true);
  assert.equal(grafikaPoprawna({ plik: 'a.svg', opis: '  ' }), false);
  assert.equal(grafikaPoprawna({ plik: '../a.svg', opis: 'Opis rysunku' }), false);
  assert.equal(grafikaPoprawna(null), false);
});

// ---------- zawartość SVG ----------

test('SVG: poprawny plik przechodzi (z deklaracją XML, BOM i komentarzem)', () => {
  assert.deepEqual(sprawdzSvg(SVG), []);
  assert.deepEqual(sprawdzSvg(`\uFEFF<?xml version="1.0" encoding="UTF-8"?>\n<!-- rysunek -->\n${SVG}\n`), []);
  assert.deepEqual(sprawdzSvg(Buffer.from(SVG, 'utf8')), []);
  const bogaty = zSvg('<defs><linearGradient id="g"><stop offset="0" stop-color="#fff"/></linearGradient><marker id="m"><path d="M0 0L5 5"/></marker></defs>'
    + '<g transform="translate(1 1)"><use href="#m"/><circle cx="5" cy="5" r="2" fill="url(#g)"/><text x="1" y="9">α &amp; β &#x3b3;</text></g>',
  'xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 10 10" width="10" height="10"');
  assert.deepEqual(sprawdzSvg(bogaty), []);
});

test('SVG: skrypty, elementy aktywne i zewnętrzne zasoby są blokowane', () => {
  const niebezpieczne = {
    script: zSvg('<script>alert(1)</script>'),
    'script w CDATA': zSvg('<script><![CDATA[alert(1)]]></script>'),
    foreignObject: zSvg('<foreignObject width="5" height="5"><div xmlns="http://www.w3.org/1999/xhtml">x</div></foreignObject>'),
    iframe: zSvg('<iframe src="http://x"/>'),
    image: zSvg('<image href="http://x/a.png" width="5" height="5"/>'),
    'image data': zSvg('<image href="data:image/png;base64,AAAA" width="5" height="5"/>'),
    a: zSvg('<a href="javascript:alert(1)"><rect width="5" height="5"/></a>'),
    style: zSvg('<style>@import url(http://x/a.css);</style>'),
    animate: zSvg('<rect width="5" height="5"><animate attributeName="href" to="javascript:alert(1)"/></rect>'),
    set: zSvg('<a><set attributeName="href" to="javascript:alert(1)"/></a>'),
    'on*': zSvg('<rect width="5" height="5" onclick="alert(1)"/>'),
    'onload na svg': zSvg('<rect/>', 'xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10" width="10" height="10" onload="alert(1)"'),
    'ONLOAD wielkie litery': zSvg('<rect/>', 'xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10" width="10" height="10" ONLOAD="x()"'),
    'use zewnętrzny': zSvg('<use href="http://x/a.svg#b"/>'),
    'use xlink zewnętrzny': zSvg('<use xlink:href="a.svg#b"/>'),
    'use data': zSvg('<use href="data:image/svg+xml;base64,AAAA#x"/>'),
    'href poza use': zSvg('<rect href="#a" width="5" height="5"/>'),
    'fill url zewnętrzny': zSvg('<rect width="5" height="5" fill="url(http://x/a.svg#g)"/>'),
    'fill url względny': zSvg('<rect width="5" height="5" fill="url(a.svg#g)"/>'),
    'style url': zSvg('<rect width="5" height="5" style="fill:url(//x/a)"/>'),
    'style @import': zSvg('<rect width="5" height="5" style="@import \'a.css\'"/>'),
    'style expression': zSvg('<rect width="5" height="5" style="width:expression(alert(1))"/>'),
    'javascript: w wartości': zSvg('<rect width="5" height="5" id="javascript:alert(1)"/>'),
    'javascript: z encją': zSvg('<rect width="5" height="5" id="java&#x73;cript:alert(1)"/>'),
    'javascript: z tabulatorem': zSvg('<rect width="5" height="5" id="java&#9;script:alert(1)"/>'),
    'xml:base': zSvg('<rect width="5" height="5" xml:base="http://x/"/>'),
    'obcy xmlns': zSvg('<rect xmlns:h="http://www.w3.org/1999/xhtml" width="5" height="5"/>'),
    DOCTYPE: `<!DOCTYPE svg PUBLIC "-//W3C//DTD SVG 1.1//EN" "http://www.w3.org/Graphics/SVG/1.1/DTD/svg11.dtd">${SVG}`,
    'encje własne (XXE)': `<?xml version="1.0"?><!DOCTYPE svg [<!ENTITY x SYSTEM "file:///etc/passwd">]>${zSvg('<text>&x;</text>')}`,
    'encja w tekście': zSvg('<text x="1" y="1">&xxe;</text>'),
    'encja w atrybucie': zSvg('<rect width="5" height="5" id="&xxe;"/>'),
    'instrukcja przetwarzania': `<?xml-stylesheet href="a.css"?>${SVG}`,
    'źle zamknięty': zSvg('<g><rect width="5" height="5"/></rect></g>'),
    'bez cudzysłowu': zSvg('<rect width=5 height=5/>'),
    'tekst w rect': zSvg('<rect width="5" height="5">tekst</rect>'),
    'drugi korzeń': `${SVG}${SVG}`,
    'korzeń nie svg': '<g xmlns="http://www.w3.org/2000/svg"/>',
    'HTML zamiast SVG': '<html><body>x</body></html>',
    'zwykły tekst': 'to nie jest svg',
    pusty: '',
  };
  for (const [nazwa, svg] of Object.entries(niebezpieczne)) assert.ok(sprawdzSvg(svg).length > 0, `powinno być odrzucone: ${nazwa}`);
  assert.ok(!ELEMENTY_SVG.some((e) => /script|foreign|iframe|image|style|animate|^set$|^a$|object|embed/i.test(e)));
});

test('SVG: wymagane atrybuty korzenia (xmlns, viewBox, width i height) i limity', () => {
  const korzen = (atr) => zSvg('<rect width="1" height="1"/>', atr);
  const NS = 'xmlns="http://www.w3.org/2000/svg"';
  assert.deepEqual(sprawdzSvg(korzen(`${NS} viewBox="0 0 10 10" width="10" height="10"`)), []);
  assert.ok(sprawdzSvg(korzen('viewBox="0 0 10 10" width="10" height="10"')).some((p) => /xmlns/.test(p)));
  assert.ok(sprawdzSvg(korzen(`xmlns="http://evil.example/ns" viewBox="0 0 10 10" width="10" height="10"`)).length);
  assert.ok(sprawdzSvg(korzen(`${NS} width="10" height="10"`)).some((p) => /viewBox/.test(p)));
  assert.ok(sprawdzSvg(korzen(`${NS} viewBox="0 0 0 10" width="10" height="10"`)).some((p) => /viewBox/.test(p)));
  assert.ok(sprawdzSvg(korzen(`${NS} viewBox="a b c d" width="10" height="10"`)).some((p) => /viewBox/.test(p)));
  assert.ok(sprawdzSvg(korzen(`${NS} viewBox="0 0 10 10" height="10"`)).some((p) => /width/.test(p)));
  assert.ok(sprawdzSvg(korzen(`${NS} viewBox="0 0 10 10" width="100%" height="10"`)).some((p) => /width/.test(p)));
  assert.ok(sprawdzSvg(korzen(`${NS} viewBox="0 0 10 10" width="10px" height="10"`)).some((p) => /width/.test(p)));
  assert.ok(sprawdzSvg(korzen(`${NS} viewBox="0 0 10 10" width="10" height="${LIMITY_GRAFIK.wymiarMax + 1}"`)).some((p) => /height/.test(p)));
  assert.ok(sprawdzSvg(`${SVG.slice(0, -6)}${'<!-- x -->'.repeat(LIMITY_GRAFIK.bajty / 10)}</svg>`).some((p) => /zbyt duży/.test(p)));
  assert.deepEqual(sprawdzSvg(Buffer.from([0x3c, 0xff, 0xfe, 0x3e])), ['plik nie jest poprawnym UTF-8']);
  assert.ok(sprawdzSvg(zSvg('<g>'.repeat(40) + '</g>'.repeat(40))).some((p) => /zagnieżdżenie/.test(p)));
});

// ---------- schemat i walidacja haseł ----------

const ctxZPlikami = (pliki) => ({ czytajGrafike: (p) => (Object.hasOwn(pliki, p) ? Buffer.from(pliki[p]) : null) });
const wzorzec = () => structuredClone(json('../public/data/encyklopedia/hasla/liczby.json').hasla[0]);
const zGrafikami = (grafiki) => ({ ...wzorzec(), grafiki });
const bledyGrafik = (h, ctx) => walidujHaslo(h, ctx).filter((b) => b.sciezka.startsWith('grafiki'));
const graf = (o = {}) => ({ id: 'rys-1', plik: 'liczby/os.svg', opis: 'Oś liczbowa od 0 do 10', ...o });

test('schemat: pole grafiki jest opcjonalne i dopuszczone; hasło bez grafik pozostaje poprawne', () => {
  assert.ok(POLA_HASLA.opcjonalne.includes('grafiki'));
  assert.deepEqual(walidujHaslo(wzorzec(), {}), []);
  const h = zGrafikami([graf({ podpis: 'Liczba $\\frac{1}{2}$ na osi', klasy: [4] })]);
  assert.deepEqual(walidujHaslo(h, ctxZPlikami({ 'liczby/os.svg': SVG })).filter((b) => !/klas/.test(b.komunikat)), []);
});

test('schemat: wymagany opis alternatywny i poprawne pola grafiki', () => {
  const bez = (pole) => { const g = graf(); delete g[pole]; return zGrafikami([g]); };
  assert.ok(bledyGrafik(bez('opis'), {}).some((b) => b.sciezka === 'grafiki[0].opis'));
  assert.ok(bledyGrafik(bez('plik'), {}).some((b) => b.sciezka === 'grafiki[0].plik'));
  assert.ok(bledyGrafik(bez('id'), {}).some((b) => b.sciezka === 'grafiki[0].id'));
  for (const opis of ['', '   ', ' Oś liczbowa od 0 do 10', 'krótki', 'Rysunek z <b>HTML</b> w opisie', 'Opis ze wzorem $x$ w środku', 42, 'x'.repeat(LIMITY_GRAFIK.opisMax + 1)]) {
    assert.ok(bledyGrafik(zGrafikami([graf({ opis })]), {}).some((b) => b.sciezka === 'grafiki[0].opis'), JSON.stringify(opis).slice(0, 30));
  }
  assert.ok(bledyGrafik(zGrafikami([graf({ obcePole: 1 })]), {}).some((b) => /obcePole/.test(b.sciezka)));
  assert.ok(bledyGrafik(zGrafikami([graf({ podpis: 'zły $\\nieznane$ zapis' })]), {}).some((b) => b.sciezka === 'grafiki[0].podpis'));
  assert.ok(bledyGrafik(zGrafikami([graf({ podpis: '<i>HTML</i>' })]), {}).some((b) => b.sciezka === 'grafiki[0].podpis'));
  assert.ok(bledyGrafik(zGrafikami([graf({ klasy: [3] })]), {}).length);
  assert.ok(bledyGrafik(zGrafikami([graf(), graf()]), {}).some((b) => /powtórzone id/.test(b.komunikat)));
  assert.ok(bledyGrafik({ ...wzorzec(), grafiki: 'x' }, {}).length);
  const wiele = Array.from({ length: LIMITY_GRAFIK.najwiecejNaHaslo + 1 }, (_, i) => graf({ id: `r-${i}`, plik: `a/r-${i}.svg` }));
  assert.ok(bledyGrafik(zGrafikami(wiele), {}).some((b) => /zbyt wiele/.test(b.komunikat)));
});

test('walidacja: niebezpieczne ścieżki w haśle są błędami (kod „grafika”)', () => {
  for (const plik of ['../tajne.svg', '/etc/a.svg', 'http://x/a.svg', 'a\\b.svg', 'data:image/svg+xml,x.svg', 'a.png', 'a.svg?x']) {
    const b = bledyGrafik(zGrafikami([graf({ plik })]), ctxZPlikami({ [plik]: SVG }));
    assert.ok(b.some((x) => x.kod === 'grafika' && x.sciezka === 'grafiki[0].plik'), plik);
  }
});

test('walidacja: brak pliku i niebezpieczny plik SVG są błędami; poprawny plik przechodzi', () => {
  const h = zGrafikami([graf()]);
  assert.ok(bledyGrafik(h, ctxZPlikami({})).some((b) => /nie istnieje/.test(b.komunikat)));
  assert.ok(bledyGrafik(h, ctxZPlikami({ 'liczby/os.svg': zSvg('<script>alert(1)</script>') })).some((b) => /niedozwolony element <script>/.test(b.komunikat)));
  assert.ok(bledyGrafik(h, ctxZPlikami({ 'liczby/os.svg': 'to nie jest svg' })).length);
  assert.deepEqual(bledyGrafik(h, ctxZPlikami({ 'liczby/os.svg': SVG })), []);
  // Bez czytnika (np. testy jednostkowe bez systemu plików) sprawdzany jest tylko schemat.
  assert.deepEqual(bledyGrafik(h, {}), []);
});

test('walidacja zbioru: waliduj() przekazuje czytnik, a dane rzeczywiste pozostają bez błędów', () => {
  const dane = { plik: 'liczby.json', dane: { temat: 'liczby', hasla: [zGrafikami([graf()])] } };
  const zle = waliduj([dane], program, { czytajGrafike: () => null });
  assert.ok(zle.bledy.some((b) => b.kod === 'grafika' && b.plik === 'liczby.json' && b.sciezka === 'hasla[0].grafiki[0].plik'));
  const dobre = waliduj([dane], program, ctxZPlikami({ 'liczby/os.svg': SVG }));
  assert.ok(!dobre.bledy.some((b) => b.kod === 'grafika'));
  const czytnik = utworzCzytnikGrafik(new URL('../public/data/encyklopedia/grafiki', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
  const rzeczywiste = waliduj(wczytajPliki(), program, { czytajGrafike: czytnik });
  assert.deepEqual(rzeczywiste.bledy, []);
  assert.ok(rzeczywiste.hasla.length > 0);
  // Q12h dodaje grafiki klasy VI (elementy z klasy: [6]) – tu sprawdzamy tylko grafiki klas IV–V.
  assert.deepEqual(rzeczywiste.hasla.filter((h) => h.grafiki?.some((g) => !g.klasy || g.klasy.some((k) => k <= 5))).map((h) => h.id).sort(),
    ['bryly.objetosc-prostopadloscianu', 'bryly.rozpoznawanie-bryl', 'bryly.siatki', 'calkowite.liczby-calkowite', 'calkowite.wartosc-bezwzgledna', 'dane.odczytywanie-danych', 'geometria.czworokaty', 'geometria.katy', 'geometria.katy-przy-prostych', 'geometria.obwod', 'geometria.okrag-kolo', 'geometria.pola-wielokatow', 'geometria.proste-odcinki', 'geometria.trojkaty', 'geometria.wielokaty', 'liczby.os-liczbowa', 'miary.czas', 'proporcje.skala', 'ulamki.ulamek-jako-czesc'], 'grafiki dodane w Q12g-G1, G4–G5 i Q12k-FIX (W1: hasła z wymaganą grafiką bez rysunku w klasach IV–VI)');
  assert.ok(zagadnieniaProgramu(program).size && kodyWymagan(program).size);
});

test('czytnik grafik: czyta tylko zwykłe pliki z katalogu (bez wyjścia poza niego i bez dowiązań)', () => {
  const baza = mkdtempSync(join(tmpdir(), 'enc-grafiki-'));
  try {
    const kat = join(baza, 'grafiki');
    mkdirSync(join(kat, 'a'), { recursive: true });
    mkdirSync(join(kat, 'katalog.svg'));
    writeFileSync(join(kat, 'a', 'ok.svg'), SVG);
    writeFileSync(join(baza, 'tajne.svg'), SVG);
    const czytaj = utworzCzytnikGrafik(kat);
    assert.equal(czytaj('a/ok.svg').toString('utf8'), SVG);
    assert.equal(czytaj('a/brak.svg'), null);
    assert.equal(czytaj('katalog.svg'), null);
    assert.equal(czytaj('../tajne.svg'), null);
    assert.equal(czytaj('/tajne.svg'), null);
    assert.equal(utworzCzytnikGrafik(join(baza, 'nie-ma'))('a/ok.svg'), null);
    try { symlinkSync(join(baza, 'tajne.svg'), join(kat, 'link.svg')); } catch { return; } // brak uprawnień do dowiązań (Windows)
    assert.equal(czytaj('link.svg'), null);
  } finally { rmSync(baza, { recursive: true, force: true }); }
});

// ---------- renderowanie ----------

class Wezel {
  constructor(nazwa, doc) { this.nazwa = nazwa; this.ownerDocument = doc; this.dzieci = []; this.atr = {}; this.className = ''; this.nasluch = {}; this.rodzic = null; }
  appendChild(d) { if (d && typeof d === 'object') d.rodzic = this; this.dzieci.push(d); return d; }
  append(...ds) { for (const d of ds) this.appendChild(d); }
  get firstChild() { return this.dzieci[0] ?? null; }
  insertBefore(n, ref) { n.rodzic = this; const i = ref ? this.dzieci.indexOf(ref) : -1; if (i < 0) this.dzieci.push(n); else this.dzieci.splice(i, 0, n); return n; }
  remove() { if (this.rodzic) this.rodzic.dzieci = this.rodzic.dzieci.filter((d) => d !== this); this.rodzic = null; }
  setAttribute(k, v) { this.atr[k] = String(v); }
  removeAttribute(k) { delete this.atr[k]; }
  addEventListener(n, f) { this.nasluch[n] = f; }
  focus() {}
  set textContent(t) { this.dzieci = t === '' ? [] : [{ textContent: String(t) }]; }
  get textContent() { return this.dzieci.map((d) => d.textContent).join(''); }
  wszystkie(f, wynik = []) { for (const d of this.dzieci) { if (d.nazwa && f(d)) wynik.push(d); if (d.dzieci) d.wszystkie?.(f, wynik); } return wynik; }
}
const ID = 'geometria.katy'; // hasło z planowaną grafiką, klasa IV
// Q12k-FIX W1: wszystkie hasła mają już rysunki, więc oznaczenie „w przygotowaniu” sprawdzamy na modelu, z którego usunięto informację o rysunkach.
const bezRysunkow = (id) => { const w = model.hasla.get(id); const stare = w.grafikiKlasy; delete w.grafikiKlasy; return () => { if (stare) w.grafikiKlasy = stare; }; };
const nowyWidok = (grafiki) => {
  const doc = { createElement: (n) => new Wezel(n, doc), createTextNode: (t) => ({ textContent: t }), createDocumentFragment: () => new Wezel('#frag', doc) };
  const korzen = doc.createElement('div');
  const lad = { haslo: async (id) => {
    const h = JSON.parse(tekst(`../public/data/encyklopedia/hasla/${id.split('.')[0]}.json`)).hasla.find((x) => x.id === id);
    if (h && grafiki) h.grafiki = grafiki;
    return h ?? null;
  } };
  const w = utworzWidok({ doc, model, renderer: utworzRenderer(FORMAT_MATEMATYCZNY), ladowarka: lad, korzen, stanEl: doc.createElement('p') });
  return { korzen, pokaz: async (hash) => { const { stan, uwagi } = L.odczytajStan(hash, model); await w.pokaz(stan, uwagi); await new Promise((r) => setImmediate(r)); } };
};
const obrazy = (korzen) => korzen.wszystkie((n) => n.nazwa === 'img');

test('widok: grafika to <figure> z <img> (lokalny adres, alt z opisu, leniwe ładowanie) i podpisem', async () => {
  const v = nowyWidok([graf({ id: 'a', plik: 'geometria/kat-prosty.svg', opis: 'Kąt prosty zaznaczony kwadracikiem', podpis: 'Kąt $90^\\circ$' })]);
  await v.pokaz(`#haslo=${ID}&klasa=4`);
  const [img] = obrazy(v.korzen);
  assert.equal(img.atr.src, 'data/encyklopedia/grafiki/geometria/kat-prosty.svg');
  assert.equal(img.atr.alt, 'Kąt prosty zaznaczony kwadracikiem');
  assert.equal(img.atr.loading, 'lazy');
  assert.equal(img.atr.referrerpolicy, 'no-referrer');
  const [fig] = v.korzen.wszystkie((n) => n.nazwa === 'figure');
  assert.equal(fig.className, 'enc-grafika');
  assert.ok(v.korzen.wszystkie((n) => n.nazwa === 'figcaption').length === 1);
  assert.ok(v.korzen.textContent.includes('Kąt'));
  // Brak „Grafika w przygotowaniu”, gdy rysunek już jest.
  assert.ok(!v.korzen.textContent.includes('Grafika do tego hasła jest w przygotowaniu'));
});

test('widok: warianty klas, niepoprawne ścieżki i wpisy bez opisu nie są renderowane', async () => {
  const v = nowyWidok([
    graf({ id: 'a', plik: 'g/tylko-cztery.svg', klasy: [4] }),
    graf({ id: 'b', plik: 'g/tylko-piec.svg', klasy: [5] }),
    graf({ id: 'c', plik: '../tajne.svg' }),
    graf({ id: 'd', plik: 'http://evil.example/a.svg' }),
    graf({ id: 'e', plik: 'g/bez-opisu.svg', opis: '' }),
    graf({ id: 'f', plik: 'javascript:alert(1)' }),
  ]);
  await v.pokaz(`#haslo=${ID}&klasa=4`);
  assert.deepEqual(obrazy(v.korzen).map((i) => i.atr.src), ['data/encyklopedia/grafiki/g/tylko-cztery.svg']);
  // Wszystkie wpisy nieprawidłowe → brak rysunków, a oznaczenie „w przygotowaniu” zostaje.
  const puste = nowyWidok([graf({ plik: '../x.svg' })]);
  const przywroc = bezRysunkow(ID);
  try {
    await puste.pokaz(`#haslo=${ID}&klasa=4`);
    assert.equal(obrazy(puste.korzen).length, 0);
    assert.ok(puste.korzen.textContent.includes('Grafika do tego hasła jest w przygotowaniu'));
  } finally { przywroc(); }
});

test('widok: błąd ładowania obrazu zastępuje go komunikatem z opisem', async () => {
  const v = nowyWidok([graf({ plik: 'g/brak.svg', opis: 'Trójkąt prostokątny z zaznaczonym kątem' })]);
  await v.pokaz(`#haslo=${ID}&klasa=4`);
  const [img] = obrazy(v.korzen);
  assert.equal(typeof img.nasluch.error, 'function');
  img.nasluch.error();
  assert.equal(obrazy(v.korzen).length, 0);
  assert.match(v.korzen.textContent, /Nie udało się wczytać rysunku\. Opis: Trójkąt prostokątny z zaznaczonym kątem/);
});

test('widok: hasło bez grafik wygląda jak dotąd (bez figur, z oznaczeniem planowanej grafiki)', async () => {
  const v = nowyWidok([]);
  const przywroc = bezRysunkow(ID);
  try {
    await v.pokaz(`#haslo=${ID}&klasa=4`);
    assert.equal(v.korzen.wszystkie((n) => n.nazwa === 'figure').length, 0);
    assert.ok(v.korzen.textContent.includes('Grafika do tego hasła jest w przygotowaniu'));
    assert.equal(v.korzen.wszystkie((n) => n.className === 'enc-grafiki').length, 0);
  } finally { przywroc(); }
});

// ---------- bezpieczeństwo kodu widoku i responsywność ----------

test('bezpieczeństwo: widok nie używa innerHTML ani osadzania SVG, a SVG trafia tylko do <img>', () => {
  const bezKomentarzy = (z) => z.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
  const widok = bezKomentarzy(tekst('../public/js/encyklopedia/widok.js'));
  const grafiki = bezKomentarzy(tekst('../public/js/encyklopedia/grafiki.js'));
  for (const zrodlo of [widok, grafiki]) {
    assert.ok(!/innerHTML|outerHTML|insertAdjacentHTML|document\.write|eval\(|new Function|DOMParser|createElementNS|<object|<embed|<iframe/.test(zrodlo));
  }
  const elementy = [...widok.matchAll(/el\(doc, '(figure|img|object|embed|iframe|svg|use|script)'/g)].map((m) => m[1]);
  assert.deepEqual(elementy.sort(), ['figure', 'img']);
  assert.ok(!/fetch\(|XMLHttpRequest/.test(grafiki));
});

test('CSS: obraz skaluje się do szerokości kolumny (320 px) bez poziomego przewijania', () => {
  const css = tekst('../public/css/encyklopedia.css');
  const regula = /\.enc-grafika-obraz\s*\{([^}]*)\}/.exec(css)?.[1] ?? '';
  assert.match(regula, /max-width:\s*100%/);
  assert.match(regula, /height:\s*auto/);
  assert.match(regula, /box-sizing:\s*border-box/);
  assert.match(css, /\.enc\s*\{[^}]*overflow-x:\s*hidden/);
  assert.match(tekst('../public/encyklopedia.html'), /name="viewport" content="width=device-width, initial-scale=1\.0"/);
});
