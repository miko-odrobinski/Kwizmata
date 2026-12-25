// Walidator Encyklopedii (Q12a): schemat, zgodność z program.json, odwołania i znaczniki matematyczne.
// Funkcje są czyste – wejście/wyjście plikowe jest w narzedzie.js.

import { KLASY, TEMATY, TYPY, RODZAJE_BLOKU, RE_ID, RE_ID_LOKALNE, POLECENIA_TEX, POLA_HASLA, FORMAT_MATEMATYCZNY, LIMITY_GRAFIK } from './schemat.js';
import { sprawdzSciezkeGrafiki, sprawdzSvg } from './grafiki.js';
import { zagadnieniaProgramu, kodyWymagan } from './program.js';
import { porownaj } from './tekst.js';

// ---------- znaczniki matematyczne ----------

const SYMBOLE = new Set(FORMAT_MATEMATYCZNY.symbole);
const OGRANICZNIKI = new Set(FORMAT_MATEMATYCZNY.ogranicznikiLeftRight);
const STOPNIE = new Set(FORMAT_MATEMATYCZNY.stopnieNiestandardowe);

// Zwraca listę problemów w zapisie matematycznym (TeX bez znaków $).
export function sprawdzMatematyke(zrodlo) {
  const bl = [];
  if (!zrodlo.trim()) return ['pusty zapis matematyczny'];
  let left = 0;
  const pomijaj = (i) => { while (zrodlo[i] === ' ') i++; return i; };
  const parsuj = (start, wGrupie) => {
    let i = start;
    while (i < zrodlo.length) {
      const c = zrodlo[i];
      if (c === '}') {
        if (wGrupie) return i;
        bl.push('nadmiarowa }'); i++;
      } else if (c === '{') {
        i = parsuj(i + 1, true);
        if (zrodlo[i] !== '}') { bl.push('niezamknięta {'); return i; }
        i++;
      } else if (c === '\\') {
        const m = /^[A-Za-z]+/.exec(zrodlo.slice(i + 1));
        if (!m) {
          if (SYMBOLE.has(zrodlo[i + 1])) i += 2;
          else { bl.push(`niedozwolona sekwencja „\\${zrodlo[i + 1] ?? ''}”`); i += 2; }
          continue;
        }
        const nazwa = m[0];
        i += 1 + nazwa.length;
        if (nazwa === 'left' || nazwa === 'right') {
          nazwa === 'left' ? left++ : left--;
          if (left < 0) { bl.push('\\right bez \\left'); left = 0; }
          i = pomijaj(i);
          if (OGRANICZNIKI.has(zrodlo[i])) i++;
          else if (zrodlo[i] === '\\' && (zrodlo[i + 1] === '{' || zrodlo[i + 1] === '}')) i += 2;
          else bl.push(`po \\${nazwa} brak ogranicznika`);
          continue;
        }
        if (!Object.hasOwn(POLECENIA_TEX, nazwa)) { bl.push(`nieznane polecenie \\${nazwa}`); continue; }
        if (nazwa === 'sqrt' && zrodlo[pomijaj(i)] === '[') {
          const k = zrodlo.indexOf(']', i);
          const stopien = k < 0 ? '' : zrodlo.slice(pomijaj(i) + 1, k);
          if (!STOPNIE.has(stopien)) { bl.push('niedozwolony stopień pierwiastka'); continue; }
          i = k + 1;
        }
        for (let k = 0; k < POLECENIA_TEX[nazwa]; k++) {
          i = pomijaj(i);
          if (zrodlo[i] !== '{') { bl.push(`\\${nazwa} wymaga ${POLECENIA_TEX[nazwa]} argumentów w { }`); break; }
          i = parsuj(i + 1, true);
          if (zrodlo[i] !== '}') { bl.push('niezamknięta {'); return i; }
          i++;
        }
      } else if (c === '^' || c === '_') {
        const j = pomijaj(i + 1);
        if (j >= zrodlo.length || '}^_'.includes(zrodlo[j])) bl.push(`„${c}” bez argumentu`);
        i++;
      } else if (c === '$') {
        bl.push('nieoczekiwany $ w zapisie'); i++;
      } else i++;
    }
    return i;
  };
  parsuj(0, false);
  if (left > 0) bl.push('\\left bez \\right');
  return [...new Set(bl)];
}

// Tekst z wstawkami $...$ (dosłowny dolar: \$). Zwraca listę problemów.
export function sprawdzTekst(tekst) {
  const bl = [];
  if (/[<>]/.test(tekst)) bl.push('znaki < i > są zabronione (użyj \\lt i \\gt w zapisie matematycznym)');
  // eslint-disable-next-line no-control-regex
  if (/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/.test(tekst)) bl.push('znaki sterujące');
  let i = 0;
  while (i < tekst.length) {
    if (tekst[i] === '\\' && tekst[i + 1] === '$') { i += 2; continue; }
    if (tekst[i] !== '$') { i++; continue; }
    let j = i + 1;
    while (j < tekst.length && tekst[j] !== '$') j += tekst[j] === '\\' ? 2 : 1;
    if (j >= tekst.length) { bl.push('niezamknięty znacznik $'); break; }
    for (const p of sprawdzMatematyke(tekst.slice(i + 1, j))) bl.push(`$…$: ${p}`);
    i = j + 1;
  }
  return bl;
}

// ---------- walidacja schematu hasła ----------

const jestObiekt = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const jestTekstem = (v) => typeof v === 'string' && v.trim() !== '' && v === v.trim();

export function walidujHaslo(h, ctx) {
  const bl = [];
  const e = (sciezka, komunikat, kod = 'schemat') => bl.push({ kod, sciezka, komunikat });
  if (!jestObiekt(h)) { e('', 'hasło musi być obiektem'); return bl; }
  const dozwolone = new Set([...POLA_HASLA.wymagane, ...POLA_HASLA.opcjonalne]);
  for (const k of Object.keys(h)) if (!dozwolone.has(k)) e(k, 'nieznane pole');
  for (const k of POLA_HASLA.wymagane) if (!(k in h)) e(k, 'brak wymaganego pola');

  const tekst = (v, sciezka) => {
    if (!jestTekstem(v)) { e(sciezka, 'oczekiwano niepustego tekstu bez spacji na brzegach'); return; }
    for (const p of sprawdzTekst(v)) e(sciezka, p, 'matematyka');
  };
  const zapis = (v, sciezka) => {
    if (typeof v !== 'string') { e(sciezka, 'oczekiwano tekstu z zapisem matematycznym'); return; }
    if (v.includes('$')) e(sciezka, 'zapis nie może zawierać $', 'matematyka');
    if (/[<>]/.test(v)) e(sciezka, 'znaki < i > są zabronione', 'matematyka');
    for (const p of sprawdzMatematyke(v)) e(sciezka, p, 'matematyka');
  };
  const lista = (v, sciezka, min = 0) => {
    if (!Array.isArray(v)) { e(sciezka, 'oczekiwano listy'); return null; }
    if (v.length < min) e(sciezka, `lista musi mieć co najmniej ${min} el.`);
    return v;
  };

  if ('id' in h) {
    if (typeof h.id !== 'string' || !RE_ID.test(h.id)) e('id', 'id musi mieć postać <temat>.<nazwa> (małe litery, cyfry, myślniki)');
    else if (typeof h.temat === 'string' && h.id.split('.')[0] !== h.temat) e('id', 'prefiks id musi być równy tematowi');
  }
  if ('tytul' in h) {
    if (!jestTekstem(h.tytul)) e('tytul', 'oczekiwano niepustego tekstu');
    else if (/[$<>]/.test(h.tytul)) e('tytul', 'tytuł nie może zawierać znaczników');
  }
  const klasyTytulow = Array.isArray(h.klasy) ? h.klasy.map(String) : [];
  if ('tytulyKlasowe' in h) {
    if (!jestObiekt(h.tytulyKlasowe) || !Object.keys(h.tytulyKlasowe).length) e('tytulyKlasowe', 'oczekiwano niepustego obiektu {klasa: tytuł}');
    else for (const [kl, t] of Object.entries(h.tytulyKlasowe)) {
      if (!klasyTytulow.includes(kl)) e(`tytulyKlasowe.${kl}`, 'klasa spoza pola klasy hasła');
      if (!jestTekstem(t)) e(`tytulyKlasowe.${kl}`, 'oczekiwano niepustego tekstu bez spacji na brzegach');
      else if (/[$<>]/.test(t)) e(`tytulyKlasowe.${kl}`, 'tytuł nie może zawierać znaczników');
      else if (t === h.tytul) e(`tytulyKlasowe.${kl}`, 'wariant jest równy tytułowi globalnemu – usuń go');
    }
  }
  const tematy = ctx?.tematy ?? TEMATY;
  if ('temat' in h && !tematy.includes(h.temat)) e('temat', `temat spoza listy: ${tematy.join(', ')}`);
  if ('typ' in h && !TYPY.includes(h.typ)) e('typ', `typ spoza listy: ${TYPY.join(', ')}`);

  let klasy = [];
  let klasyOk = false;
  const k = 'klasy' in h ? lista(h.klasy, 'klasy', 1) : null;
  if (k) {
    if (!k.every((x) => KLASY.includes(x))) e('klasy', 'klasy muszą być liczbami 4–8');
    else if (new Set(k).size !== k.length || k.some((x, i) => i && x < k[i - 1])) e('klasy', 'klasy muszą być rosnące i bez powtórzeń');
    else { klasy = k; klasyOk = true; }
  }
  const idLista = (v, sciezka, min = 0) => {
    const l = lista(v, sciezka, min);
    if (!l) return [];
    l.forEach((x, i) => { if (typeof x !== 'string' || !x.trim()) e(`${sciezka}[${i}]`, 'oczekiwano niepustego tekstu'); });
    const t = l.filter((x) => typeof x === 'string');
    if (new Set(t).size !== t.length) e(sciezka, 'powtórzone wartości');
    return t;
  };
  const zag = 'zagadnienia' in h ? idLista(h.zagadnienia, 'zagadnienia', 1) : [];
  const wym = 'wymaganiaPodstawy' in h ? idLista(h.wymaganiaPodstawy, 'wymaganiaPodstawy') : [];
  if ('synonimy' in h) {
    const l = lista(h.synonimy, 'synonimy');
    l?.forEach((x, i) => { if (!jestTekstem(x) || /[$<>]/.test(x)) e(`synonimy[${i}]`, 'synonim: niepusty tekst bez znaczników'); });
  }
  if ('synonimyKlasowe' in h) {
    if (!jestObiekt(h.synonimyKlasowe) || !Object.keys(h.synonimyKlasowe).length) e('synonimyKlasowe', 'oczekiwano niepustego obiektu {klasa: [synonimy]}');
    else for (const [kl, l] of Object.entries(h.synonimyKlasowe)) {
      if (klasyOk && !klasy.map(String).includes(kl)) e(`synonimyKlasowe.${kl}`, 'klasa spoza pola klasy hasła');
      const lista2 = lista(l, `synonimyKlasowe.${kl}`, 1);
      lista2?.forEach((x, i) => { if (!jestTekstem(x) || /[$<>]/.test(x)) e(`synonimyKlasowe.${kl}[${i}]`, 'synonim: niepusty tekst bez znaczników'); });
      if (lista2 && Array.isArray(h.synonimy) && lista2.some((x) => h.synonimy.includes(x))) e(`synonimyKlasowe.${kl}`, 'synonim już jest na liście ogólnej – usuń go z klasowych');
    }
  }
  if ('streszczenie' in h) {
    if (!jestObiekt(h.streszczenie)) e('streszczenie', 'oczekiwano obiektu {klasa: tekst}');
    else for (const [kl, t] of Object.entries(h.streszczenie)) {
      if (klasyOk && !klasy.map(String).includes(kl)) e(`streszczenie.${kl}`, 'klasa spoza pola klasy hasła');
      tekst(t, `streszczenie.${kl}`);
    }
  }

  const filtr = (el, sciezka) => {
    if (!('klasy' in el)) return;
    const l = lista(el.klasy, `${sciezka}.klasy`, 1);
    if (klasyOk && l && l.some((x) => !klasy.includes(x))) e(`${sciezka}.klasy`, 'klasy elementu muszą należeć do klas hasła');
    if (l && new Set(l).size !== l.length) e(`${sciezka}.klasy`, 'powtórzone klasy');
  };
  const elementy = (nazwa, pola, opcjonalne, sprawdz, min = 0) => {
    if (!(nazwa in h)) return [];
    const l = lista(h[nazwa], nazwa, min);
    if (!l) return [];
    const ids = new Set();
    l.forEach((el, i) => {
      const s = `${nazwa}[${i}]`;
      if (!jestObiekt(el)) { e(s, 'oczekiwano obiektu'); return; }
      const ok = new Set([...pola, ...opcjonalne, 'id', 'klasy']);
      for (const kk of Object.keys(el)) if (!ok.has(kk)) e(`${s}.${kk}`, 'nieznane pole');
      for (const kk of ['id', ...pola]) if (!(kk in el)) e(`${s}.${kk}`, 'brak wymaganego pola');
      if ('id' in el) {
        if (typeof el.id !== 'string' || !RE_ID_LOKALNE.test(el.id)) e(`${s}.id`, 'id lokalne: małe litery, cyfry, myślniki');
        else if (ids.has(el.id)) e(`${s}.id`, `powtórzone id „${el.id}”`);
        else ids.add(el.id);
      }
      filtr(el, s);
      sprawdz(el, s);
    });
    return l;
  };
  const krok = (el, s) => { tekst(el.tekst, `${s}.tekst`); if ('zapis' in el) zapis(el.zapis, `${s}.zapis`); };

  const bloki = elementy('bloki', ['rodzaj', 'tekst'], [], (el, s) => {
    if (!RODZAJE_BLOKU.includes(el.rodzaj)) e(`${s}.rodzaj`, `rodzaj spoza listy: ${RODZAJE_BLOKU.join(', ')}`);
    tekst(el.tekst, `${s}.tekst`);
  }, 1);
  elementy('wzory', ['nazwa', 'zapis'], ['opis'], (el, s) => {
    tekst(el.nazwa, `${s}.nazwa`); zapis(el.zapis, `${s}.zapis`);
    if ('opis' in el) tekst(el.opis, `${s}.opis`);
  });
  elementy('kroki', ['tekst'], ['zapis'], krok);
  elementy('przyklady', ['tresc', 'kroki', 'odpowiedz'], [], (el, s) => {
    tekst(el.tresc, `${s}.tresc`); tekst(el.odpowiedz, `${s}.odpowiedz`);
    if (!Array.isArray(el.kroki) || !el.kroki.length) { e(`${s}.kroki`, 'przykład wymaga co najmniej jednego kroku'); return; }
    const ids = new Set();
    el.kroki.forEach((kr, i) => {
      const ss = `${s}.kroki[${i}]`;
      if (!jestObiekt(kr)) { e(ss, 'oczekiwano obiektu'); return; }
      for (const kk of Object.keys(kr)) if (!['id', 'tekst', 'zapis'].includes(kk)) e(`${ss}.${kk}`, 'nieznane pole');
      if (typeof kr.id !== 'string' || !RE_ID_LOKALNE.test(kr.id)) e(`${ss}.id`, 'id lokalne: małe litery, cyfry, myślniki');
      else if (ids.has(kr.id)) e(`${ss}.id`, `powtórzone id „${kr.id}”`);
      else ids.add(kr.id);
      krok(kr, ss);
    });
  });
  elementy('typoweBledy', ['blad', 'poprawnie'], [], (el, s) => { tekst(el.blad, `${s}.blad`); tekst(el.poprawnie, `${s}.poprawnie`); });
  // Grafiki SVG (Q12g): ścieżka, wymagany opis alternatywny, podpis oraz – gdy walidator zna katalog grafik –
  // istnienie i bezpieczeństwo pliku (ctx.czytajGrafike(plik) → bajty albo null).
  const grafiki = elementy('grafiki', ['plik', 'opis'], ['podpis'], (el, s) => {
    const sciezka = sprawdzSciezkeGrafiki(el.plik);
    for (const p of sciezka) e(`${s}.plik`, p, 'grafika');
    if (!sciezka.length && ctx?.czytajGrafike) {
      const bajty = ctx.czytajGrafike(el.plik);
      if (!bajty) e(`${s}.plik`, `plik „${el.plik}” nie istnieje w katalogu grafik (lub jest dowiązaniem poza nim)`, 'grafika');
      else for (const p of sprawdzSvg(bajty)) e(`${s}.plik`, `SVG „${el.plik}”: ${p}`, 'grafika');
    }
    if (!('opis' in el)) return;
    if (!jestTekstem(el.opis)) e(`${s}.opis`, 'wymagany opis alternatywny: niepusty tekst bez spacji na brzegach', 'grafika');
    else {
      if (/[$<>\u0000-\u001F]/.test(el.opis)) e(`${s}.opis`, 'opis alternatywny jest zwykłym tekstem: bez $, < i > oraz znaków sterujących', 'grafika');
      if (el.opis.length < LIMITY_GRAFIK.opisMin || el.opis.length > LIMITY_GRAFIK.opisMax) e(`${s}.opis`, `opis alternatywny musi mieć ${LIMITY_GRAFIK.opisMin}–${LIMITY_GRAFIK.opisMax} znaków`, 'grafika');
    }
    if ('podpis' in el) tekst(el.podpis, `${s}.podpis`);
  });
  if (grafiki.length > LIMITY_GRAFIK.najwiecejNaHaslo) e('grafiki', `zbyt wiele grafik w haśle (limit ${LIMITY_GRAFIK.najwiecejNaHaslo})`, 'grafika');

  // Każda klasa hasła musi mieć wariant treści (blok dla niej lub bez filtra).
  if (klasyOk && Array.isArray(bloki)) {
    for (const kl of klasy) {
      if (!bloki.some((b) => jestObiekt(b) && (!b.klasy || b.klasy.includes(kl)))) e('bloki', `brak treści dla klasy ${kl}`, 'warianty');
    }
  }

  const pre = 'prerekwizyty' in h ? idLista(h.prerekwizyty, 'prerekwizyty') : [];
  const pow = 'powiazane' in h ? idLista(h.powiazane, 'powiazane') : [];
  if (typeof h.id === 'string') {
    if (pow.includes(h.id)) e('powiazane', 'hasło nie może wskazywać samego siebie', 'osierocone');
  }

  // Zgodność z program.json.
  if (ctx?.zagadnienia) {
    const znane = zag.filter((z) => ctx.zagadnienia.has(z));
    zag.forEach((z, i) => { if (!ctx.zagadnienia.has(z)) e(`zagadnienia[${i}]`, `zagadnienie „${z}” nie istnieje w program.json`, 'program'); });
    if (znane.length === zag.length && klasyOk) {
      const klasyZag = new Set(znane.flatMap((z) => [...ctx.zagadnienia.get(z).klasy]));
      for (const kl of klasy) if (!klasyZag.has(kl)) e('klasy', `klasa ${kl} nie występuje w żadnym z powiązanych zagadnień`, 'program');
      for (const z of znane) {
        if (!klasy.some((kl) => ctx.zagadnienia.get(z).klasy.has(kl))) e('zagadnienia', `zagadnienie „${z}” nie występuje w żadnej z klas hasła`, 'program');
      }
      wym.forEach((r, i) => {
        if (!ctx.kody.has(r)) e(`wymaganiaPodstawy[${i}]`, `wymaganie „${r}” nie istnieje w program.json`, 'program');
        else if (!znane.some((z) => ctx.zagadnienia.get(z).wymagania.has(r))) e(`wymaganiaPodstawy[${i}]`, `wymaganie „${r}” nie należy do powiązanych zagadnień`, 'program');
      });
    }
  }
  return bl;
}

// ---------- walidacja całego zbioru ----------

// pliki: [{ plik: 'ulamki.json', dane }]; program: zawartość program.json;
// opcje.czytajGrafike: (plik) => bajty | null – czytnik katalogu grafik (bez niego nie sprawdza się istnienia plików SVG).
// Zwraca { bledy: [{plik, hasloId, sciezka, kod, komunikat}], hasla: [...] } – posortowane deterministycznie.
export function waliduj(pliki, program, opcje = {}) {
  const bledy = [];
  const ctx = { zagadnienia: zagadnieniaProgramu(program), kody: kodyWymagan(program), czytajGrafike: opcje.czytajGrafike, tematy: opcje.tematy };
  const dodaj = (plik, hasloId, b) => bledy.push({ plik, hasloId: hasloId ?? null, sciezka: b.sciezka ?? '', kod: b.kod, komunikat: b.komunikat });
  const hasla = [];
  const idy = new Map();

  for (const { plik, dane } of [...pliki].sort((a, b) => porownaj(a.plik, b.plik))) {
    if (!jestObiekt(dane) || !Array.isArray(dane.hasla) || typeof dane.temat !== 'string') {
      dodaj(plik, null, { kod: 'schemat', komunikat: 'plik musi mieć postać {temat, hasla: []}' });
      continue;
    }
    for (const k of Object.keys(dane)) if (!['temat', 'hasla'].includes(k)) dodaj(plik, null, { kod: 'schemat', sciezka: k, komunikat: 'nieznane pole pliku' });
    if (plik !== `${dane.temat}.json`) dodaj(plik, null, { kod: 'schemat', sciezka: 'temat', komunikat: `nazwa pliku musi być „${dane.temat}.json”` });
    dane.hasla.forEach((h, i) => {
      const id = jestObiekt(h) && typeof h.id === 'string' ? h.id : null;
      for (const b of walidujHaslo(h, ctx)) dodaj(plik, id, { ...b, sciezka: `hasla[${i}]${b.sciezka ? '.' + b.sciezka : ''}` });
      if (jestObiekt(h) && h.temat !== dane.temat) dodaj(plik, id, { kod: 'schemat', sciezka: `hasla[${i}].temat`, komunikat: 'temat hasła różni się od tematu pliku' });
      if (id) {
        if (idy.has(id)) dodaj(plik, id, { kod: 'unikalnosc', sciezka: `hasla[${i}].id`, komunikat: `id „${id}” już występuje w ${idy.get(id)}` });
        else { idy.set(id, plik); hasla.push(h); }
      }
    });
  }

  // Osierocone odwołania i cykle w prerekwizytach.
  const wszystkie = new Map(hasla.map((h) => [h.id, h]));
  const plikiId = idy;
  for (const h of hasla) {
    for (const pole of ['prerekwizyty', 'powiazane']) {
      (Array.isArray(h[pole]) ? h[pole] : []).forEach((r, i) => {
        if (typeof r === 'string' && !wszystkie.has(r)) {
          dodaj(plikiId.get(h.id), h.id, { kod: 'osierocone', sciezka: `${pole}[${i}]`, komunikat: `hasło „${r}” nie istnieje` });
        }
      });
    }
  }
  for (const cykl of znajdzCykle(wszystkie)) {
    dodaj(plikiId.get(cykl[0]), cykl[0], { kod: 'cykl', sciezka: 'prerekwizyty', komunikat: `cykl prerekwizytów: ${cykl.join(' → ')}` });
  }

  bledy.sort((a, b) => porownaj(a.plik, b.plik) || porownaj(a.hasloId ?? '', b.hasloId ?? '') || porownaj(a.sciezka, b.sciezka) || porownaj(a.kod, b.kod) || porownaj(a.komunikat, b.komunikat));
  return { bledy, hasla: hasla.sort((a, b) => porownaj(a.id, b.id)) };
}

// Zwraca listę cykli (każdy jako [a, b, …, a]) w grafie prerekwizytów; kolejność deterministyczna.
export function znajdzCykle(haslaPoId) {
  const cykle = [];
  const stan = new Map(); // 1 = na stosie, 2 = przetworzone
  const stos = [];
  const odwiedz = (id) => {
    stan.set(id, 1); stos.push(id);
    const nast = haslaPoId.get(id)?.prerekwizyty;
    for (const n of [...(Array.isArray(nast) ? nast : [])].filter((x) => typeof x === 'string' && haslaPoId.has(x)).sort(porownaj)) {
      if (stan.get(n) === 1) cykle.push([...stos.slice(stos.indexOf(n)), n]);
      else if (!stan.has(n)) odwiedz(n);
    }
    stos.pop(); stan.set(id, 2);
  };
  for (const id of [...haslaPoId.keys()].sort(porownaj)) if (!stan.has(id)) odwiedz(id);
  return cykle;
}
