// Lokalny renderer ograniczonego TeX-a Encyklopedii (Q12b). Bez MathJax, bez zależności, działa offline.
//
// Składnię (polecenia, symbole, ograniczniki \left/\right, stopnie pierwiastka) określa wyłącznie
// FORMAT_MATEMATYCZNY ze schematu Q12a – renderer dostaje go jako argument i nie ma własnej listy poleceń.
// Tu są tylko wygląd i sposób składu poleceń, które format dopuszcza.
//
//   const r = utworzRenderer(FORMAT_MATEMATYCZNY);
//   r.wstawTekst(element, 'Skróć $\\frac{4}{8}$.');      // tekst ze wzorami $…$ → DOM
//   r.wstawWzor(element, '\\frac{a}{b} = 0{,}5');         // osobny wzór (bez $) → DOM, blokowy
//
// Bezpieczeństwo: wynik powstaje z drzewa węzłów (znacznik z białej listy, atrybuty z białej listy,
// cały tekst użytkownika trafia do węzłów tekstowych). Nie używamy innerHTML, nie wykonujemy HTML ani JS.
// Błędny zapis daje widoczny, zwykły tekst źródła z klasą m-blad – nigdy pusty wzór, NaN ani undefined.

const MAX_DLUGOSC = 4000;
const MAX_GLEBOKOSC = 32;
const MAX_WEZLOW = 4000;
const ZNACZNIKI = new Set(['span']);
const ATRYBUTY = new Set(['class', 'role', 'aria-label', 'aria-hidden', 'title']);
const ZWSP = '\u200B'; // miejsce dozwolonego złamania wiersza po działaniu lub relacji

// Wygląd poleceń bezargumentowych: [znak, rodzaj]. Rodzaje: op, rel, ord, zm (jak litera), duzy.
const GLIFY = {
  cdot: ['·', 'op'], times: ['×', 'op'], div: ['÷', 'op'], pm: ['±', 'op'], cup: ['∪', 'op'], cap: ['∩', 'op'],
  pi: ['π', 'zm'], le: ['≤', 'rel'], ge: ['≥', 'rel'], ne: ['≠', 'rel'], approx: ['≈', 'rel'], mid: ['∣', 'rel'],
  parallel: ['∥', 'rel'], perp: ['⊥', 'rel'], in: ['∈', 'rel'], notin: ['∉', 'rel'], subset: ['⊂', 'rel'],
  Rightarrow: ['⇒', 'rel'], rightarrow: ['→', 'rel'], lt: ['<', 'rel'], gt: ['>', 'rel'],
  circ: ['°', 'ord'], angle: ['∠', 'ord'], triangle: ['△', 'ord'], ldots: ['…', 'ord'], cdots: ['⋯', 'ord'],
  sum: ['∑', 'duzy'],
};
// Polecenia z argumentami w { } i liczba argumentów, jakiej oczekuje skład (zgodność z formatem jest sprawdzana).
const STRUKTURA = { frac: 2, sqrt: 1, text: 1, overline: 1, bar: 1 };
const SPACJE_SYMBOLI = { ',': 'cienka', ';': 'srednia', '!': 'ujemna', ' ': 'zwykla' };

const maWlasne = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
class BladSkladni extends Error {}
const blad = (komunikat) => { throw new BladSkladni(komunikat); };
const skroc = (t) => (t.length > 24 ? `${t.slice(0, 24)}…` : t);
const jestSterujacy = (c) => /[\u0000-\u001F\u007F-\u009F\u2028\u2029]/.test(c);

// ---------- węzły wynikowe ----------
// Węzeł: ciąg (tekst) albo { z: 'span', k: klasy, a: atrybuty, d: [węzły] }.

const w = (k, d = [], a) => (a ? { z: 'span', k, a, d } : { z: 'span', k, d });

export function doDom(wezly, doc) {
  const frag = doc.createDocumentFragment();
  const dodaj = (rodzic, wezel) => {
    if (typeof wezel === 'string') { rodzic.appendChild(doc.createTextNode(wezel)); return; }
    if (!ZNACZNIKI.has(wezel.z)) throw new Error('niedozwolony znacznik');
    const el = doc.createElement(wezel.z);
    if (wezel.k) el.className = wezel.k;
    for (const [nazwa, wartosc] of Object.entries(wezel.a ?? {})) {
      if (!ATRYBUTY.has(nazwa)) throw new Error('niedozwolony atrybut');
      el.setAttribute(nazwa, String(wartosc));
    }
    for (const d of wezel.d) dodaj(el, d);
    rodzic.appendChild(el);
  };
  for (const wezel of wezly) dodaj(frag, wezel);
  return frag;
}

const uciekaj = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

// Serializacja do HTML (testy, renderowanie po stronie serwera). Cały tekst jest zamieniany na encje.
export function doHtml(wezly) {
  const jeden = (wezel) => {
    if (typeof wezel === 'string') return uciekaj(wezel);
    if (!ZNACZNIKI.has(wezel.z)) throw new Error('niedozwolony znacznik');
    const atr = Object.entries(wezel.a ?? {}).map(([n, v]) => {
      if (!ATRYBUTY.has(n)) throw new Error('niedozwolony atrybut');
      return ` ${n}="${uciekaj(v)}"`;
    }).join('');
    return `<${wezel.z}${wezel.k ? ` class="${uciekaj(wezel.k)}"` : ''}${atr}>${wezel.d.map(jeden).join('')}</${wezel.z}>`;
  };
  return wezly.map(jeden).join('');
}

// ---------- fabryka renderera ----------

export function utworzRenderer(format) {
  if (!format || typeof format !== 'object' || !format.polecenia) throw new TypeError('wymagany FORMAT_MATEMATYCZNY');
  const polecenia = format.polecenia;
  const symbole = new Set(format.symbole);
  const ogranicznikiLR = new Set(format.ogranicznikiLeftRight);
  const stopnie = new Set(format.stopnieNiestandardowe ?? []);
  const zdefiniowane = (nazwa) => maWlasne(polecenia, nazwa);

  // ----- parser: zapis → drzewo -----
  function parsuj(zrodlo) {
    if (typeof zrodlo !== 'string') return { ok: false, blad: 'zapis musi być tekstem' };
    if (!zrodlo.trim()) return { ok: false, blad: 'pusty zapis matematyczny' };
    if (zrodlo.length > MAX_DLUGOSC) return { ok: false, blad: 'zapis jest za długi' };
    const s = zrodlo;
    let i = 0;
    let tryb = 'm'; // 'm' – matematyka, 't' – wnętrze \text
    let glebokosc = 0;
    let wezlow = 0;
    const nowy = (o) => { if (++wezlow > MAX_WEZLOW) blad('zapis jest zbyt złożony'); return o; };
    const pomijaj = () => { while (i < s.length && /\s/.test(s[i])) i++; };

    const wGlab = (f) => {
      if (++glebokosc > MAX_GLEBOKOSC) blad('zbyt głębokie zagnieżdżenie');
      try { return f(); } finally { glebokosc--; }
    };

    // Argument w { } (po poleceniu).
    const grupa = (nazwa, oczekiwane, trybWew = tryb) => {
      pomijaj();
      if (s[i] !== '{') blad(`\\${nazwa} wymaga ${oczekiwane} argumentów w { }`);
      i++;
      const zapas = tryb;
      tryb = trybWew;
      const d = wGlab(() => sekwencja('grupa'));
      tryb = zapas;
      if (s[i] !== '}') blad('niezamknięta {');
      i++;
      return d;
    };

    const rodzajPrzed = (d) => (d.length ? d[d.length - 1].r ?? 'ord' : 'start');
    const jednoargumentowy = (d) => ['start', 'op', 'rel', 'otw', 'przec'].includes(rodzajPrzed(d));

    function sekwencja(stop) {
      const d = [];
      for (;;) {
        if (tryb === 'm') pomijaj();
        if (i >= s.length) {
          if (stop === 'grupa') blad('niezamknięta {');
          if (stop === 'right') blad('\\left bez \\right');
          return d;
        }
        const c = s[i];
        if (c === '}') {
          if (stop === 'grupa') return d;
          blad('nadmiarowa }');
        }
        if (c === '\\' && stop === 'right' && /^\\right(?![A-Za-z])/.test(s.slice(i, i + 7))) return d;
        const atom = c === '^' || c === '_' ? nowy({ t: 'pusty' }) : atom1(d, false);
        d.push(przyrostek(atom));
      }
    }

    function przyrostek(baza) {
      let g = null;
      let dol = null;
      for (;;) {
        if (tryb === 'm') pomijaj();
        const c = s[i];
        if (c !== '^' && c !== '_') break;
        i++;
        const arg = argSkryptu(c);
        if (c === '^') { if (g) blad('podwójny indeks górny'); g = arg; } else { if (dol) blad('podwójny indeks dolny'); dol = arg; }
      }
      return g || dol ? nowy({ t: 'skrypt', b: baza, g, d: dol, r: baza.r === 'duzy' ? 'duzy' : 'ord' }) : baza;
    }

    function argSkryptu(znak) {
      pomijaj();
      if (i >= s.length || s[i] === '}' || s[i] === '^' || s[i] === '_') blad(`„${znak}” bez argumentu`);
      if (s[i] === '{') { i++; const d = wGlab(() => sekwencja('grupa')); i++; return nowy({ t: 'grupa', d }); }
      return atom1([], true);
    }

    // Jeden element: liczba, litera, znak, polecenie, grupa, \left…\right.
    function atom1(poprzednie, pojedynczy) {
      const c = s[i];
      if (c === '{') {
        i++;
        const d = wGlab(() => sekwencja('grupa'));
        i++; // sekwencja('grupa') kończy się tylko na }
        return nowy({ t: 'grupa', d });
      }
      if (c === '\\') return polecenie(poprzednie, pojedynczy);
      if (c === '$') blad('nieoczekiwany $ w zapisie');
      if (c === '<' || c === '>') blad('znaki < i > są zabronione (użyj \\lt i \\gt)');
      const punkt = String.fromCodePoint(s.codePointAt(i));
      if (!/\s/.test(punkt) && jestSterujacy(punkt)) blad('znak sterujący w zapisie');
      if (tryb === 't') { i += punkt.length; return nowy({ t: 'lit', v: /\s/.test(punkt) ? ' ' : punkt, r: 'ord' }); }
      if (/[0-9]/.test(c)) {
        const m = (pojedynczy ? /^[0-9]/ : /^[0-9]+(?:[.,][0-9]+)?/).exec(s.slice(i));
        i += m[0].length;
        return nowy({ t: 'liczba', v: m[0], r: 'ord' });
      }
      i += punkt.length;
      if (/\p{L}/u.test(punkt)) return nowy({ t: 'zmienna', v: punkt, r: 'ord' });
      switch (c) {
        case '+': case '-': return nowy({ t: 'znak', v: c === '-' ? '−' : '+', k: 'op', un: jednoargumentowy(poprzednie), r: 'op' });
        case ':': return nowy({ t: 'znak', v: ':', k: 'op', r: 'op' });
        case '*': return nowy({ t: 'znak', v: '∗', k: 'op', r: 'op' });
        case '=': return nowy({ t: 'znak', v: '=', k: 'rel', r: 'rel' });
        case '(': case '[': return nowy({ t: 'znak', v: c, k: 'ord', r: 'otw' });
        case ',': case ';': return nowy({ t: 'znak', v: c, k: 'przec', r: 'przec' });
        case "'": return nowy({ t: 'znak', v: '′', k: 'ord', r: 'ord' });
        default: return nowy({ t: 'znak', v: punkt, k: 'ord', r: 'ord' });
      }
    }

    function polecenie(poprzednie, pojedynczy) {
      const m = /^[A-Za-z]+/.exec(s.slice(i + 1));
      if (!m) {
        const n = s[i + 1];
        if (n === undefined) blad('\\ na końcu zapisu');
        if (!symbole.has(n)) blad(`niedozwolona sekwencja „\\${n}”`);
        i += 2;
        if (maWlasne(SPACJE_SYMBOLI, n)) return nowy({ t: 'spacja', w: SPACJE_SYMBOLI[n], r: 'ord' });
        return nowy({ t: 'znak', v: n, k: 'ord', r: 'ord' });
      }
      const nazwa = m[0];
      i += 1 + nazwa.length;
      if (nazwa === 'right') blad('\\right bez \\left');
      if (nazwa === 'left') {
        if (pojedynczy) blad('\\left nie może być argumentem indeksu');
        return nawias();
      }
      if (!zdefiniowane(nazwa)) blad(`nieznane polecenie \\${skroc(nazwa)}`);
      if (maWlasne(STRUKTURA, nazwa)) {
        const n = polecenia[nazwa];
        if (n !== STRUKTURA[nazwa]) blad(`polecenie \\${nazwa} ma w formacie inną liczbę argumentów niż obsługuje renderer`);
        if (nazwa === 'frac') return nowy({ t: 'ulamek', l: grupa(nazwa, n), m: grupa(nazwa, n), r: 'ord' });
        if (nazwa === 'sqrt') {
          let stopien = null;
          pomijaj();
          if (s[i] === '[') {
            const k = s.indexOf(']', i);
            const tekst = k < 0 ? '' : s.slice(i + 1, k);
            if (!stopnie.has(tekst)) blad('niedozwolony stopień pierwiastka');
            stopien = tekst;
            i = k + 1;
          }
          return nowy({ t: 'pierwiastek', n: stopien, d: grupa(nazwa, n), r: 'ord' });
        }
        if (nazwa === 'text') return nowy({ t: 'tekst', d: grupa(nazwa, n, 't'), r: 'ord' });
        return nowy({ t: 'nadkreslenie', d: grupa(nazwa, n), r: 'ord' });
      }
      if (nazwa === 'quad') return nowy({ t: 'spacja', w: 'duza', r: 'ord' });
      if (polecenia[nazwa] !== 0 || !maWlasne(GLIFY, nazwa)) blad(`polecenie \\${nazwa} nie jest obsługiwane przez renderer`);
      const [v, k] = GLIFY[nazwa];
      const un = (nazwa === 'pm') && jednoargumentowy(poprzednie);
      return nowy({ t: 'znak', v, k, un, nazwa, r: k === 'zm' || k === 'duzy' ? (k === 'duzy' ? 'duzy' : 'ord') : k });
    }

    function ogranicznik(nazwa) {
      pomijaj();
      const c = s[i];
      if (c !== undefined && ogranicznikiLR.has(c)) { i++; return c === '.' ? '' : c; }
      if (c === '\\' && (s[i + 1] === '{' || s[i + 1] === '}') && symbole.has(s[i + 1])) { i += 2; return s[i - 1]; }
      return blad(`po \\${nazwa} brak ogranicznika`);
    }

    function nawias() {
      const l = ogranicznik('left');
      const d = wGlab(() => sekwencja('right'));
      i += '\\right'.length;
      const p = ogranicznik('right');
      return nowy({ t: 'nawias', l, p, d, r: 'ord' });
    }

    try {
      const drzewo = sekwencja('koniec');
      if (!opis(drzewo)) return { ok: false, blad: 'pusty zapis matematyczny' };
      return { ok: true, drzewo };
    } catch (e) {
      if (e instanceof BladSkladni) return { ok: false, blad: e.message };
      if (e instanceof RangeError) return { ok: false, blad: 'zapis jest zbyt złożony' };
      throw e;
    }
  }

  // ----- skład: drzewo → węzły -----
  const wysRzad = (d) => d.reduce((m, n) => Math.max(m, wys(n)), 1);
  function wys(n) {
    switch (n.t) {
      case 'ulamek': return wysRzad(n.l) + wysRzad(n.m) + 0.2;
      case 'pierwiastek': return wysRzad(n.d) + 0.25;
      case 'nadkreslenie': return wysRzad(n.d) + 0.2;
      case 'grupa': case 'nawias': case 'tekst': return wysRzad(n.d);
      case 'skrypt': return Math.max(wys(n.b), 1) + 0.4 * (n.g ? wys(n.g) : 0) + 0.4 * (n.d ? wys(n.d) : 0);
      default: return 1;
    }
  }
  const poziom = (h) => (h <= 1.5 ? 1 : h <= 2.6 ? 2 : h <= 3.9 ? 3 : 4);

  // Ciąg węzłów drzewa → węzły wynikowe; kolejne litery tekstu scalane, po działaniach i relacjach miejsce złamania.
  function rzad(d, skrypt = false) {
    const wynik = [];
    let lit = '';
    const zrzut = () => { if (lit) { wynik.push(lit); lit = ''; } };
    for (let i = 0; i < d.length; i++) {
      const n = d[i];
      if (n.t === 'lit') { lit += n.v; continue; }
      zrzut();
      // Liczba mieszana (liczba tuż przed ułamkiem) nie może się łamać między częścią całkowitą a ułamkiem.
      if (!skrypt && n.t === 'liczba' && d[i + 1]?.t === 'ulamek') {
        wynik.push(w('m-mieszana', [...sklad(n, skrypt), ...sklad(d[i + 1], skrypt)]));
        i++;
        continue;
      }
      wynik.push(...sklad(n, skrypt));
      if (!skrypt && n.t === 'znak' && !n.un && (n.k === 'op' || n.k === 'rel' || n.k === 'przec')) wynik.push(ZWSP);
    }
    zrzut();
    return wynik;
  }

  function sklad(n, skrypt) {
    switch (n.t) {
      case 'pusty': return [];
      case 'lit': return [n.v];
      case 'liczba': return [w('m-n', [n.v])];
      case 'zmienna': return [w('m-z', [n.v])];
      case 'znak': {
        if (n.k === 'zm') return [w('m-z', [n.v])];
        const klasa = { op: n.un ? 'm-un' : 'm-op', rel: 'm-rel', przec: 'm-pr', duzy: 'm-duzy', ord: 'm-o' }[n.k];
        return [w(klasa, [n.v])];
      }
      case 'spacja': return [w(`m-sp m-sp-${n.w}`)];
      case 'grupa':
        // {,} – przecinek dziesiętny bez odstępu jak po przecinku w wyliczeniu
        if (n.d.length === 1 && n.d[0].t === 'znak' && n.d[0].k === 'przec') return [w('m-o', [n.d[0].v])];
        return [w('m-gr', rzad(n.d, skrypt))];
      case 'tekst': return [w('m-tx', rzad(n.d, true))];
      case 'ulamek': return [w('m-ul', [w('m-lc', rzad(n.l)), w('m-mn', rzad(n.m))])];
      case 'nadkreslenie': return [w('m-nad', rzad(n.d, skrypt))];
      case 'pierwiastek': {
        const p = poziom(wysRzad(n.d) + 0.25);
        const czesci = [];
        if (n.n) czesci.push(w('m-st', [n.n]));
        czesci.push(w(p > 1 ? `m-rad m-s${p}` : 'm-rad', ['√']));
        czesci.push(w('m-pod', rzad(n.d, skrypt)));
        return [w(p > 1 ? 'm-pier m-wys' : 'm-pier', czesci)];
      }
      case 'nawias': {
        const p = poziom(wysRzad(n.d));
        const kl = p > 1 ? `m-d m-s${p}` : 'm-d';
        const czesci = [];
        if (n.l) czesci.push(w(kl, [n.l]));
        czesci.push(w('m-nt', rzad(n.d, skrypt)));
        if (n.p) czesci.push(w(kl, [n.p]));
        return [w(p > 1 ? 'm-naw m-wys' : 'm-naw', czesci)];
      }
      case 'skrypt': {
        const baza = sklad(n.b, skrypt);
        const g0 = n.g && n.g.t === 'grupa' && n.g.d.length === 1 ? n.g.d[0] : n.g;
        const stopien = g0 && !n.d && g0.t === 'znak' && g0.nazwa === 'circ';
        if (stopien) return [...baza, w('m-o', ['°'])];
        const gora = n.g ? w('m-g', rzad([n.g], true)) : null;
        const dol = n.d ? w('m-dd', rzad([n.d], true)) : null;
        if (gora && dol) return [...baza, w('m-gd', [gora, dol])];
        return [...baza, gora ?? dol];
      }
      default: throw new Error('nieznany węzeł drzewa');
    }
  }

  // Czytelny opis tekstowy (aria-label); zawsze niepusty dla poprawnego drzewa.
  function opis(d) {
    return d.map((n) => {
      switch (n.t) {
        case 'pusty': return '';
        case 'lit': case 'liczba': case 'zmienna': case 'znak': return n.v;
        case 'spacja': return ' ';
        case 'grupa': case 'tekst': return opis(n.d);
        case 'ulamek': return `(${opis(n.l)})/(${opis(n.m)})`;
        case 'pierwiastek': return `${n.n === '3' ? '∛' : '√'}(${opis(n.d)})`;
        case 'nadkreslenie': return `(${opis(n.d)})‾`;
        case 'nawias': return `${n.l}${opis(n.d)}${n.p}`;
        case 'skrypt': return `${opis([n.b])}${n.g ? `^(${opis([n.g])})` : ''}${n.d ? `_(${opis([n.d])})` : ''}`;
        default: return '';
      }
    }).join('').replace(/\s+/g, ' ').trim();
  }

  // ----- publiczne API -----

  // Wzór (TeX bez $) → { wezly, ok, blad }. Błąd → źródło jako zwykły tekst w m-blad.
  function wzor(zrodlo, { blokowy = false } = {}) {
    const baza = blokowy ? 'm-wzor m-blok' : 'm-wzor';
    const wynik = parsuj(zrodlo);
    if (!wynik.ok) {
      const tekst = typeof zrodlo === 'string' && zrodlo.trim() ? zrodlo.trim() : '[pusty wzór]';
      return { ok: false, blad: wynik.blad, wezly: [w(`${baza} m-blad`, [tekst], { title: wynik.blad })] };
    }
    const tresc = rzad(wynik.drzewo);
    const etykieta = opis(wynik.drzewo);
    if (!tresc.length || !etykieta) {
      return { ok: false, blad: 'pusty wzór', wezly: [w(`${baza} m-blad`, ['[pusty wzór]'], { title: 'pusty wzór' })] };
    }
    return { ok: true, wezly: [w(baza, [w('m-wew', tresc, { 'aria-hidden': 'true' })], { role: 'math', 'aria-label': etykieta })] };
  }

  // Tekst ze wstawkami $…$ (dosłowny dolar: \$) → { wezly, bledy }. Zwykły tekst i polskie znaki bez zmian.
  function tekst(wejscie) {
    const t = wejscie === null || wejscie === undefined ? '' : String(wejscie);
    const wezly = [];
    const bledy = [];
    let bufor = '';
    const zrzut = () => { if (bufor) { wezly.push(bufor); bufor = ''; } };
    let i = 0;
    while (i < t.length) {
      if (t[i] === '\\' && t[i + 1] === '$') { bufor += '$'; i += 2; continue; }
      if (t[i] !== '$') { bufor += t[i]; i++; continue; }
      let j = i + 1;
      while (j < t.length && t[j] !== '$') j += t[j] === '\\' ? 2 : 1;
      if (j >= t.length) { bufor += t.slice(i); bledy.push('niezamknięty znacznik $'); break; }
      zrzut();
      const r = wzor(t.slice(i + 1, j));
      if (!r.ok) bledy.push(r.blad);
      wezly.push(...r.wezly);
      i = j + 1;
    }
    zrzut();
    return { wezly, bledy };
  }

  const dokument = (el) => el.ownerDocument;
  const wstaw = (el, wezly) => {
    while (el.firstChild) el.removeChild(el.firstChild);
    el.appendChild(doDom(wezly, dokument(el)));
  };

  return {
    parsuj,
    wzor,
    tekst,
    // Wstawia wynik do elementu DOM (zastępując jego zawartość); zwraca listę błędów.
    wstawTekst(el, wejscie) { const r = tekst(wejscie); wstaw(el, r.wezly); return r.bledy; },
    wstawWzor(el, zrodlo, opcje = { blokowy: true }) { const r = wzor(zrodlo, opcje); wstaw(el, r.wezly); return r.ok ? [] : [r.blad]; },
    html: { tekst: (t) => doHtml(tekst(t).wezly), wzor: (z, o = { blokowy: true }) => doHtml(wzor(z, o).wezly) },
  };
}
