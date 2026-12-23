// Widok Encyklopedii: budowanie DOM z danych. Brak innerHTML – cały tekst trafia przez textContent
// albo przez renderer wzorów (węzły DOM z białej listy). Linki to zwykłe <a href="#…">, więc działają
// z klawiatury, z przyciskiem „Wstecz” i zachowują filtry (każdy href niesie pełny stan).

import {
  KLASY, TEMATY, TYPY, RODZAJE, doHasha, filtryAktywne, wiersze, dzialyKlasy, podsumowanieKlas,
  znajdzKlase, znajdzDzial, znajdzZagadnienie, trescDlaKlasy, tytulHasla, haslaKlasy, haslaWPrzygotowaniu, oznaczeniaHasla,
} from './logika.js';
import { adresGrafiki, grafikaPoprawna } from './grafiki.js';

const RZYMSKIE = { 4: 'IV', 5: 'V', 6: 'VI', 7: 'VII', 8: 'VIII' };
export const nazwaKlasy = (k) => `Klasa ${RZYMSKIE[k] ?? k}`;
const RODZAJE_BLOKU = { tekst: null, definicja: 'Definicja', uwaga: 'Uwaga', wskazowka: 'Wskazówka' };

export function el(doc, nazwa, opcje = {}, dzieci = []) {
  const e = doc.createElement(nazwa);
  if (opcje.klasa) e.className = opcje.klasa;
  if (opcje.tekst !== undefined) e.textContent = opcje.tekst;
  for (const [k, v] of Object.entries(opcje.atr ?? {})) e.setAttribute(k, v);
  for (const d of [].concat(dzieci)) if (d) e.appendChild(d);
  return e;
}

const liczba = (n, formy) => {
  const m10 = n % 10; const m100 = n % 100;
  if (n === 1) return `${n} ${formy[0]}`;
  return `${n} ${m10 >= 2 && m10 <= 4 && !(m100 >= 12 && m100 <= 14) ? formy[1] : formy[2]}`;
};
export const opisLiczby = {
  dzialow: (n) => liczba(n, ['dział', 'działy', 'działów']),
  zagadnien: (n) => liczba(n, ['zagadnienie', 'zagadnienia', 'zagadnień']),
  hasel: (n) => liczba(n, ['hasło', 'hasła', 'haseł']),
};

export function utworzWidok({ doc, model, renderer, ladowarka, korzen, stanEl }) {
  let numer = 0; // chroni przed spóźnionym wynikiem ładowania po zmianie widoku

  const link = (stan, zmiany, tekst, opcje = {}) => el(doc, 'a', { klasa: opcje.klasa ?? 'enc-link', tekst, atr: { href: doHasha(stan, zmiany), ...(opcje.atr ?? {}) } });

  const plakietki = (z) => {
    const lista = el(doc, 'ul', { klasa: 'enc-plakietki', atr: { 'aria-label': 'Status zagadnienia' } });
    const dodaj = (klasa, tekst) => lista.appendChild(el(doc, 'li', { klasa: `enc-plakietka ${klasa}`, tekst }));
    dodaj(`enc-r-${z.rodzaj}`, RODZAJE[z.rodzaj].etykieta);
    if (z.planowane) dodaj('enc-r-planowane', 'Planowane');
    else if (z.czescPlanowana) dodaj('enc-r-planowane', 'Część planowana');
    return lista;
  };

  // Separator „›” stoi przed elementem (nie zostaje na końcu wiersza), a element zaczynający nowy wiersz dostaje
  // klasę enc-pierwszy-w-wierszu: jego separator jest niewidoczny (zajmuje miejsce, więc podział wierszy się nie zmienia).
  const oznaczPoczatkiWierszy = (nav) => {
    const pozycje = [...nav.querySelectorAll('li')];
    let poprzedni = null;
    for (const li of pozycje) {
      const gora = li.getBoundingClientRect().top;
      li.classList.toggle('enc-pierwszy-w-wierszu', poprzedni !== null && gora > poprzedni + 2);
      poprzedni = gora;
    }
  };
  const pilnujWierszyOkruszkow = (nav) => {
    const okno = doc.defaultView;
    if (!okno || typeof okno.ResizeObserver !== 'function') return;
    const obserwator = new okno.ResizeObserver(() => oznaczPoczatkiWierszy(nav));
    obserwator.observe(nav);
  };

  const okruszki = (stan, haslo) => {
    const nav = el(doc, 'nav', { klasa: 'enc-okruszki', atr: { 'aria-label': 'Ścieżka nawigacji' } });
    const ol = el(doc, 'ol');
    const pozycje = [{ tekst: 'Kompendium', zmiany: { klasa: null, dzial: null, zag: null, haslo: null } }];
    if (stan.klasa) pozycje.push({ tekst: nazwaKlasy(stan.klasa), zmiany: { dzial: null, zag: null, haslo: null } });
    const dzial = stan.klasa && stan.dzial ? znajdzDzial(model, stan.klasa, stan.dzial) : null;
    if (dzial) pozycje.push({ tekst: dzial.nazwa, zmiany: { zag: null, haslo: null } });
    const traf = stan.klasa && stan.zag ? znajdzZagadnienie(model, stan.klasa, stan.zag) : null;
    if (traf) pozycje.push({ tekst: traf.zagadnienie.nazwa, zmiany: { haslo: null } });
    if (haslo) pozycje.push({ tekst: haslo, biezaca: true });
    pozycje.forEach((p, i) => {
      const ostatnia = i === pozycje.length - 1;
      const li = el(doc, 'li');
      if (ostatnia) li.appendChild(el(doc, 'span', { tekst: p.tekst, atr: { 'aria-current': 'page' } }));
      else li.appendChild(link(stan, p.zmiany, p.tekst));
      ol.appendChild(li);
    });
    nav.appendChild(ol);
    pilnujWierszyOkruszkow(nav);
    return nav;
  };

  const naglowek = (tekst) => el(doc, 'h2', { klasa: 'enc-tytul', tekst, atr: { tabindex: '-1', id: 'enc-tytul' } });
  const komunikat = (tekst, opcje = {}) => el(doc, 'p', { klasa: `enc-komunikat ${opcje.klasa ?? ''}`.trim(), tekst, atr: opcje.rola ? { role: opcje.rola } : {} });

  // ----- listy -----

  // Przełącznik widoku klasy: „Działy” (program) albo „Hasła” (alfabetyczna lista haseł tej klasy).
  function przelacznikWidoku(stan) {
    const nav = el(doc, 'nav', { klasa: 'enc-widoki', atr: { 'aria-label': 'Widok klasy' } });
    for (const [nazwa, widok] of [['Działy', null], ['Hasła', 'hasla']]) {
      const a = link(stan, { widok, dzial: null, zag: null, haslo: null }, nazwa, { klasa: 'enc-przycisk enc-widok-przycisk' });
      if ((stan.widok ?? null) === widok) a.setAttribute('aria-current', 'true');
      nav.appendChild(a);
    }
    return nav;
  }

  function oznaczeniaListy(stan, id) {
    const o = oznaczeniaHasla(model, id, stan.klasa);
    const lista = el(doc, 'ul', { klasa: 'enc-plakietki', atr: { 'aria-label': 'Oznaczenia hasła' } });
    const dodaj = (tekst) => lista.appendChild(el(doc, 'li', { klasa: 'enc-plakietka enc-r-planowane', tekst }));
    if (o.grafika) dodaj('Grafika w przygotowaniu');
    if (o.planowane) dodaj('Część planowana');
    return o.grafika || o.planowane ? lista : null;
  }

  function listaHasel(stan) {
    const wrap = el(doc, 'div');
    const hasla = haslaKlasy(model, stan);
    const wPrzyg = stan.dzial || stan.rodzaj || stan.tylko || stan.q.trim() ? [] : haslaWPrzygotowaniu(model, stan.klasa, stan.temat);
    if (!hasla.length && !wPrzyg.length) {
      wrap.appendChild(komunikat(wiadomoscPustaListy(stan) ?? 'Brak haseł dla wybranych filtrów.', { klasa: 'enc-pusto', rola: 'status' }));
      if (filtryAktywne(stan)) wrap.appendChild(link(stan, { q: '', rodzaj: null, temat: null, tylko: false }, 'Wyczyść filtry', { klasa: 'enc-przycisk' }));
      return wrap;
    }
    if (hasla.length) {
      const ul = el(doc, 'ul', { klasa: 'enc-lista' });
      for (const { haslo, tytul } of hasla) {
        const a = link(stan, { widok: null, haslo: haslo.id, zag: null, dzial: null }, tytul, { klasa: 'enc-wiersz' });
        a.appendChild(el(doc, 'small', { tekst: `${TYPY[haslo.typ] ?? haslo.typ} · ${TEMATY[haslo.temat] ?? haslo.temat}` }));
        const oz = oznaczeniaListy(stan, haslo.id);
        if (oz) a.appendChild(oz);
        ul.appendChild(el(doc, 'li', {}, a));
      }
      wrap.appendChild(ul);
    } else {
      wrap.appendChild(komunikat('Dla tej klasy nie ma jeszcze gotowych haseł. Treść Kompendium jest w przygotowaniu.', { klasa: 'enc-info', rola: 'status' }));
    }
    if (wPrzyg.length) {
      wrap.appendChild(el(doc, 'h3', { klasa: 'enc-grupa', tekst: `W przygotowaniu (${wPrzyg.length})` }));
      wrap.appendChild(el(doc, 'p', { klasa: 'enc-meta', tekst: 'Te hasła są w planie, ale nie mają jeszcze treści.' }));
      const ul = el(doc, 'ul', { klasa: 'enc-lista enc-w-przygotowaniu' });
      for (const p of wPrzyg) {
        const li = el(doc, 'li', { klasa: 'enc-pozycja', tekst: p.tytul });
        const oz = oznaczeniaListy(stan, p.id);
        if (oz) li.appendChild(oz);
        ul.appendChild(li);
      }
      wrap.appendChild(ul);
    }
    return wrap;
  }

  function kartyKlas(stan) {
    const ul = el(doc, 'ul', { klasa: 'enc-lista enc-karty' });
    for (const p of podsumowanieKlas(model)) {
      const a = link(stan, { klasa: p.klasa, dzial: null, zag: null, haslo: null }, nazwaKlasy(p.klasa), { klasa: 'enc-karta' });
      a.appendChild(el(doc, 'small', { tekst: `${opisLiczby.dzialow(p.dzialow)} · ${opisLiczby.zagadnien(p.zagadnien)} · ${opisLiczby.hasel(p.hasel)}` }));
      ul.appendChild(el(doc, 'li', {}, a));
    }
    return ul;
  }

  function kartyDzialow(stan) {
    const dzialy = dzialyKlasy(model, stan);
    if (!dzialy.length) return komunikat('Brak działów spełniających wybrane filtry.', { klasa: 'enc-pusto', rola: 'status' });
    const ul = el(doc, 'ul', { klasa: 'enc-lista enc-karty' });
    for (const d of dzialy) {
      const a = link(stan, { dzial: d.id, zag: null, haslo: null }, d.nazwa, { klasa: 'enc-karta' });
      a.appendChild(el(doc, 'small', { tekst: `${opisLiczby.zagadnien(d.zagadnien)} · ${opisLiczby.hasel(d.hasel)}` }));
      ul.appendChild(el(doc, 'li', {}, a));
    }
    return ul;
  }

  function wiadomoscPustaListy(stan) {
    if (!model.liczbaHasel && !stan.q.trim() && !stan.temat && !stan.tylko) return null;
    const opis = [];
    if (stan.q.trim()) opis.push(`„${stan.q.trim()}”`);
    if (stan.rodzaj) opis.push(RODZAJE[stan.rodzaj].etykieta.toLowerCase());
    if (stan.temat) opis.push(TEMATY[stan.temat].toLowerCase());
    const tekst = opis.length ? `Nic nie znaleziono dla: ${opis.join(', ')}.` : 'Brak zagadnień z hasłami dla wybranych filtrów.';
    return tekst;
  }

  function listaWierszy(stan) {
    const w = wiersze(model, stan);
    const wrap = el(doc, 'div');
    if (!w.length) {
      wrap.appendChild(komunikat(wiadomoscPustaListy(stan) ?? 'Brak zagadnień dla wybranych filtrów.', { klasa: 'enc-pusto', rola: 'status' }));
      if (filtryAktywne(stan)) wrap.appendChild(link(stan, { q: '', rodzaj: null, temat: null, tylko: false }, 'Wyczyść filtry', { klasa: 'enc-przycisk' }));
      return wrap;
    }
    let ostatnia = null;
    let ul = null;
    for (const r of w) {
      const grupa = `${r.klasa}|${r.dzial.id}`;
      if (grupa !== ostatnia) {
        ostatnia = grupa;
        const tytul = stan.klasa && stan.dzial ? null : (stan.klasa ? r.dzial.nazwa : `${nazwaKlasy(r.klasa)} · ${r.dzial.nazwa}`);
        if (tytul) wrap.appendChild(el(doc, 'h3', { klasa: 'enc-grupa', tekst: tytul }));
        ul = el(doc, 'ul', { klasa: 'enc-lista' });
        wrap.appendChild(ul);
      }
      const zmiany = { klasa: r.klasa, dzial: r.dzial.id, zag: r.zagadnienie.id, haslo: null };
      const a = link(stan, zmiany, r.zagadnienie.nazwa, { klasa: 'enc-wiersz' });
      a.appendChild(plakietki(r.zagadnienie));
      a.appendChild(el(doc, 'small', { tekst: r.hasla.length ? opisLiczby.hasel(r.hasla.length) : (model.planPoZagadnieniu.has(r.zagadnienie.id) ? 'Hasło w przygotowaniu' : 'Brak haseł') }));
      const li = el(doc, 'li', {}, a);
      for (const h of r.hasla.slice(0, 5)) {
        li.appendChild(link(stan, { klasa: r.klasa, dzial: r.dzial.id, zag: r.zagadnienie.id, haslo: h.id }, tytulHasla(h, r.klasa), { klasa: 'enc-haslo-link' }));
      }
      ul.appendChild(li);
    }
    return wrap;
  }

  function widokZagadnienia(stan) {
    const traf = znajdzZagadnienie(model, stan.klasa, stan.zag);
    const z = traf.zagadnienie;
    const wrap = el(doc, 'div');
    wrap.appendChild(okruszki(stan));
    wrap.appendChild(naglowek(z.nazwa));
    wrap.appendChild(plakietki(z));
    const w = wiersze(model, { ...stan, dzial: null, zag: null, q: '', rodzaj: null, tylko: false }).find((x) => x.klasa === stan.klasa && x.zagadnienie.id === z.id);
    const hasla = w ? w.hasla : [];
    if (!hasla.length) {
      const planowane = (model.planPoZagadnieniu.get(z.id) ?? []).map((id) => model.plan.get(id).tytul);
      wrap.appendChild(komunikat(z.planowane
        ? 'To zagadnienie jest dopiero planowane – hasła pojawią się później.'
        : (planowane.length
          ? `Hasło „${planowane.join('”, „')}” jest w przygotowaniu – nie ma jeszcze treści.`
          : 'Dla tego zagadnienia nie ma jeszcze haseł. Treść Kompendium jest w przygotowaniu.'), { klasa: 'enc-pusto', rola: 'status' }));
    } else {
      const ul = el(doc, 'ul', { klasa: 'enc-lista' });
      for (const h of hasla) {
        const a = link(stan, { haslo: h.id }, tytulHasla(h, stan.klasa), { klasa: 'enc-wiersz' });
        a.appendChild(el(doc, 'small', { tekst: `${TYPY[h.typ] ?? h.typ} · ${TEMATY[h.temat] ?? h.temat}` }));
        ul.appendChild(el(doc, 'li', {}, a));
      }
      wrap.appendChild(ul);
    }
    return wrap;
  }

  // ----- hasło -----

  const tekstZeWzorami = (nazwa, tekst, klasa) => { const e = el(doc, nazwa, { klasa }); renderer.wstawTekst(e, tekst); return e; };
  const sekcja = (tytul, ...dzieci) => {
    const s = el(doc, 'section', { klasa: 'enc-sekcja' });
    s.appendChild(el(doc, 'h3', { tekst: tytul }));
    for (const d of dzieci) s.appendChild(d);
    return s;
  };

  // Grafika SVG: <figure> z <img> (tekst alternatywny z `opis`) i opcjonalnym podpisem. Brak pliku lub błąd
  // ładowania zastępuje rysunek komunikatem z opisem, więc treść nie znika. Zła ścieżka/opis → nic nie renderujemy.
  function grafika(g) {
    if (!grafikaPoprawna(g)) return null;
    const fig = el(doc, 'figure', { klasa: 'enc-grafika' });
    const img = el(doc, 'img', { klasa: 'enc-grafika-obraz', atr: {
      src: adresGrafiki(g.plik), alt: g.opis, loading: 'lazy', decoding: 'async', referrerpolicy: 'no-referrer',
    } });
    img.addEventListener('error', () => {
      img.remove?.();
      fig.insertBefore?.(el(doc, 'p', { klasa: 'enc-komunikat enc-blad-ladowania', tekst: `Nie udało się wczytać rysunku. Opis: ${g.opis}`, atr: { role: 'note' } }), fig.firstChild ?? null);
    });
    fig.appendChild(img);
    if (typeof g.podpis === 'string' && g.podpis) {
      const cap = el(doc, 'figcaption', { klasa: 'enc-grafika-podpis' });
      renderer.wstawTekst(cap, g.podpis);
      fig.appendChild(cap);
    }
    return fig;
  }

  function trescHasla(stan, h) {
    const t = trescDlaKlasy(h, stan.klasa);
    const rysunki = t.grafiki.map(grafika).filter(Boolean);
    const wrap = el(doc, 'div', { klasa: 'enc-haslo' });

    const meta = el(doc, 'p', { klasa: 'enc-meta', tekst: `${TYPY[h.typ] ?? h.typ} · ${TEMATY[h.temat] ?? h.temat}` });
    wrap.appendChild(meta);
    const oz = oznaczeniaHasla(model, h.id, stan.klasa);
    if (oz.grafika && !rysunki.length) wrap.appendChild(el(doc, 'p', { klasa: 'enc-uwaga', tekst: `Grafika do tego hasła jest w przygotowaniu (planowane: ${oz.grafika}). Opis słowny nie zastępuje rysunku.`, atr: { role: 'note' } }));
    if (oz.planowaneKlasy.length) wrap.appendChild(el(doc, 'p', { klasa: 'enc-uwaga', tekst: `Część wymagań powiązanych z tym hasłem (klasa ${oz.planowaneKlasy.map((k) => RZYMSKIE[k] ?? k).join(', ')}) jest dopiero planowana – to hasło nie omawia ich jeszcze.`, atr: { role: 'note' } }));
    if (Array.isArray(h.klasy) && h.klasy.length > 1) {
      const nav = el(doc, 'nav', { klasa: 'enc-klasy-hasla', atr: { 'aria-label': 'Wersja hasła dla klasy' } });
      for (const k of h.klasy) {
        const a = link(stan, { klasa: k, dzial: null, zag: null, haslo: h.id }, RZYMSKIE[k] ?? String(k), { klasa: 'enc-przycisk enc-klasa-przycisk' });
        a.setAttribute('aria-label', nazwaKlasy(k));
        if (k === stan.klasa) a.setAttribute('aria-current', 'true');
        nav.appendChild(a);
      }
      wrap.appendChild(nav);
    }
    if (t.streszczenie) wrap.appendChild(tekstZeWzorami('p', t.streszczenie, 'enc-streszczenie'));
    for (const b of t.bloki) {
      const rodzaj = Object.prototype.hasOwnProperty.call(RODZAJE_BLOKU, b.rodzaj) ? b.rodzaj : 'tekst';
      const d = el(doc, 'div', { klasa: `enc-blok enc-blok-${rodzaj}` });
      if (RODZAJE_BLOKU[rodzaj]) d.appendChild(el(doc, 'strong', { klasa: 'enc-blok-nazwa', tekst: RODZAJE_BLOKU[rodzaj] }));
      d.appendChild(tekstZeWzorami('p', b.tekst));
      wrap.appendChild(d);
    }
    if (rysunki.length) wrap.appendChild(el(doc, 'div', { klasa: 'enc-grafiki' }, rysunki));
    if (t.wzory.length) {
      const dl = el(doc, 'dl', { klasa: 'enc-wzory' });
      for (const w of t.wzory) {
        const dt = el(doc, 'dt'); renderer.wstawTekst(dt, w.nazwa);
        const dd = el(doc, 'dd');
        const m = el(doc, 'div', { klasa: 'enc-wzor' }); renderer.wstawWzor(m, w.zapis);
        dd.appendChild(m);
        if (w.opis) dd.appendChild(tekstZeWzorami('p', w.opis, 'enc-opis'));
        dl.append(dt, dd);
      }
      wrap.appendChild(sekcja('Wzory', dl));
    }
    const krok = (k) => {
      const li = el(doc, 'li');
      li.appendChild(tekstZeWzorami('span', k.tekst));
      if (k.zapis) { const m = el(doc, 'div', { klasa: 'enc-wzor' }); renderer.wstawWzor(m, k.zapis); li.appendChild(m); }
      return li;
    };
    if (t.kroki.length) wrap.appendChild(sekcja('Jak to zrobić', el(doc, 'ol', { klasa: 'enc-kroki' }, t.kroki.map(krok))));
    if (t.przyklady.length) {
      const s = sekcja('Przykłady');
      t.przyklady.forEach((p, i) => {
        const a = el(doc, 'article', { klasa: 'enc-przyklad' });
        a.appendChild(el(doc, 'h4', { tekst: `Przykład ${i + 1}` }));
        a.appendChild(tekstZeWzorami('p', p.tresc));
        a.appendChild(el(doc, 'ol', { klasa: 'enc-kroki' }, (p.kroki ?? []).map(krok)));
        const odp = el(doc, 'p', { klasa: 'enc-odpowiedz' }, el(doc, 'strong', { tekst: 'Odpowiedź: ' }));
        odp.appendChild(tekstZeWzorami('span', p.odpowiedz));
        a.appendChild(odp);
        s.appendChild(a);
      });
      wrap.appendChild(s);
    }
    if (t.typoweBledy.length) {
      const s = sekcja('Typowe błędy');
      for (const b of t.typoweBledy) {
        const d = el(doc, 'div', { klasa: 'enc-blad' });
        d.appendChild(el(doc, 'p', {}, [el(doc, 'strong', { tekst: 'Błąd: ' }), tekstZeWzorami('span', b.blad)]));
        d.appendChild(el(doc, 'p', {}, [el(doc, 'strong', { tekst: 'Poprawnie: ' }), tekstZeWzorami('span', b.poprawnie)]));
        s.appendChild(d);
      }
      wrap.appendChild(s);
    }
    const odwolania = (tytul, ids) => {
      const znane = (ids ?? []).filter((id) => model.hasla.has(id));
      if (!znane.length) return null;
      const ul = el(doc, 'ul', { klasa: 'enc-lista' });
      for (const id of znane) {
        const w = model.hasla.get(id);
        const k = w.klasy.includes(stan.klasa) ? stan.klasa : w.klasy[0];
        ul.appendChild(el(doc, 'li', {}, link(stan, { klasa: k, dzial: null, zag: null, haslo: id }, tytulHasla(w, k), { klasa: 'enc-wiersz' })));
      }
      return sekcja(tytul, ul);
    };
    for (const s of [odwolania('Warto znać wcześniej', h.prerekwizyty), odwolania('Zobacz także', h.powiazane)]) if (s) wrap.appendChild(s);
    return wrap;
  }

  async function widokHasla(stan, uwagi, moj) {
    const wrap = el(doc, 'div');
    const wpis = model.hasla.get(stan.haslo);
    if (!wpis) {
      wrap.appendChild(okruszki({ ...stan, klasa: null, dzial: null, zag: null }));
      wrap.appendChild(naglowek('Nie znaleziono hasła'));
      wrap.appendChild(komunikat('Takiego hasła nie ma w Kompendium. Link mógł być nieaktualny.', { klasa: 'enc-pusto', rola: 'status' }));
      wrap.appendChild(link(stan, { haslo: null, klasa: null, dzial: null, zag: null }, 'Wróć do Kompendium', { klasa: 'enc-przycisk' }));
      return wrap;
    }
    const tytulWpisu = tytulHasla(wpis, stan.klasa);
    wrap.appendChild(okruszki(stan, tytulWpisu));
    wrap.appendChild(naglowek(tytulWpisu));
    if (uwagi.includes('klasa-poza-haslem')) wrap.appendChild(komunikat(`To hasło nie dotyczy podanej klasy – pokazano wersję dla: ${nazwaKlasy(stan.klasa)}.`, { rola: 'status' }));
    const miejsce = el(doc, 'div', { atr: { 'aria-busy': 'true' } });
    miejsce.appendChild(komunikat('Ładowanie hasła…', { rola: 'status' }));
    wrap.appendChild(miejsce);
    wrap.appendChild(link(stan, { haslo: null }, '‹ Wróć do listy', { klasa: 'enc-przycisk enc-wroc' }));
    // Treść ładuje się na żądanie; wynik trafia do `miejsce`, jeśli widok jest wciąż aktualny.
    ladowarka.haslo(stan.haslo).then((h) => {
      if (moj !== numer) return;
      miejsce.removeAttribute('aria-busy');
      miejsce.textContent = '';
      if (!h) miejsce.appendChild(komunikat('Nie znaleziono treści tego hasła. Plik z hasłami nie zawiera takiego wpisu.', { klasa: 'enc-pusto', rola: 'status' }));
      else miejsce.appendChild(trescHasla(stan, h));
    }, () => {
      if (moj !== numer) return;
      miejsce.removeAttribute('aria-busy');
      miejsce.textContent = '';
      miejsce.appendChild(komunikat('Nie udało się wczytać hasła (brak połączenia lub pliku).', { klasa: 'enc-blad-ladowania', rola: 'alert' }));
      const b = el(doc, 'button', { klasa: 'enc-przycisk', tekst: 'Spróbuj ponownie', atr: { type: 'button' } });
      b.addEventListener('click', () => ponow?.());
      miejsce.appendChild(b);
    });
    return wrap;
  }

  let ponow = null;

  // ----- główne wejście -----

  // Zwraca opis do komunikatu dla czytników ekranu i ustawia zawartość `korzen`.
  async function pokaz(stan, uwagi = [], { fokus = false, odswiez } = {}) {
    const moj = ++numer;
    ponow = odswiez ?? null;
    korzen.textContent = '';
    let wezel;
    let opis;
    if (stan.haslo) {
      wezel = await widokHasla(stan, uwagi, moj);
      const wpisOpisu = model.hasla.get(stan.haslo);
      opis = wpisOpisu ? tytulHasla(wpisOpisu, stan.klasa) : 'Nie znaleziono hasła';
    } else if (stan.zag && stan.klasa) {
      wezel = widokZagadnienia(stan);
      opis = znajdzZagadnienie(model, stan.klasa, stan.zag).zagadnienie.nazwa;
    } else {
      wezel = el(doc, 'div');
      const aktywne = filtryAktywne(stan);
      const dzial = stan.klasa && stan.dzial ? znajdzDzial(model, stan.klasa, stan.dzial) : null;
      wezel.appendChild(okruszki(stan));
      if (!stan.klasa && !aktywne) {
        opis = 'Wybierz klasę';
        wezel.appendChild(naglowek(opis));
        wezel.appendChild(kartyKlas(stan));
        if (!model.liczbaHasel) wezel.appendChild(komunikat('Treść haseł jest w przygotowaniu. Na razie możesz przeglądać program nauczania.', { klasa: 'enc-info', rola: 'status' }));
      } else if (stan.klasa && stan.widok === 'hasla') {
        opis = `${nazwaKlasy(stan.klasa)} – hasła`;
        wezel.appendChild(naglowek(opis));
        wezel.appendChild(przelacznikWidoku(stan));
        wezel.appendChild(el(doc, 'p', { klasa: 'enc-licznik', tekst: opisLiczby.hasel(haslaKlasy(model, stan).length) }));
        wezel.appendChild(listaHasel(stan));
      } else if (stan.klasa && !stan.dzial && !aktywne) {
        opis = nazwaKlasy(stan.klasa);
        wezel.appendChild(naglowek(opis));
        wezel.appendChild(przelacznikWidoku(stan));
        wezel.appendChild(kartyDzialow(stan));
      } else {
        const n = wiersze(model, stan).length;
        opis = dzial ? dzial.nazwa : (stan.klasa ? nazwaKlasy(stan.klasa) : 'Wyniki');
        wezel.appendChild(naglowek(opis));
        if (stan.klasa) wezel.appendChild(przelacznikWidoku(stan));
        wezel.appendChild(el(doc, 'p', { klasa: 'enc-licznik', tekst: opisLiczby.zagadnien(n) }));
        wezel.appendChild(listaWierszy(stan));
      }
    }
    if (moj !== numer) return opis;
    korzen.appendChild(wezel);
    if (stanEl) stanEl.textContent = opis;
    if (fokus) { const h = korzen.querySelector('#enc-tytul'); if (h) h.focus({ preventScroll: false }); }
    return opis;
  }

  return { pokaz, KLASY, znajdzKlase };
}
