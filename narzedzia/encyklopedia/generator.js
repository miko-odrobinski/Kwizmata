// Deterministyczny generator indeksu i mapy Encyklopedii. Dane pochodzą wyłącznie z haseł i program.json.

import { WERSJA_SCHEMATU } from './schemat.js';
import { zagadnieniaProgramu, przypisaniaProgramu } from './program.js';
import { normalizuj, tokeny, unikalnePosortowane, porownaj } from './tekst.js';

// indeks.json: wpis na hasło, posortowany po id. `frazy` – całe nazwy po normalizacji (podciąg),
// `szukaj` – pojedyncze słowa po normalizacji (prefiks). Polskie znaki są sprowadzane do ASCII.
export function zbudujIndeks(hasla, program) {
  const zag = zagadnieniaProgramu(program);
  const wpisy = [...hasla].sort((a, b) => porownaj(a.id, b.id)).map((h) => {
    const dodatkowe = Object.values(h.synonimyKlasowe ?? {}).flat();
    const nazwy = [h.tytul, ...(h.synonimy ?? []), ...dodatkowe]; // wyszukiwanie bez klasy widzi wszystkie synonimy
    const nazwyZagadnien = h.zagadnienia.map((z) => zag.get(z)?.nazwa ?? '');
    const wpis = {
      id: h.id,
      tytul: h.tytul,
      temat: h.temat,
      typ: h.typ,
      klasy: [...h.klasy],
      zagadnienia: [...h.zagadnienia].sort(porownaj),
      synonimy: [...(h.synonimy ?? [])],
      frazy: unikalnePosortowane(nazwy.map(normalizuj)),
      szukaj: unikalnePosortowane([...nazwy, ...nazwyZagadnien].flatMap(tokeny)),
    };
    // Klasy, dla których hasło ma co najmniej jedną grafikę SVG (element bez `klasy` dotyczy wszystkich klas hasła).
    // Lista widoków wie dzięki temu, że plakietka „Grafika w przygotowaniu” jest zbędna, i nie musi ładować haseł.
    const klasyGrafik = [...new Set((h.grafiki ?? []).flatMap((x) => x.klasy ?? h.klasy))].sort((x, y) => x - y);
    if (klasyGrafik.length) wpis.grafikiKlasy = klasyGrafik;
    // Tytuły klasowe: wyszukiwanie w klasie używa jej tytułu zamiast globalnego (synonimy i zagadnienia bez zmian).
    // Synonimy klasowe (synonimyKlasowe): synonim działa tylko w wymienionej klasie, więc takie hasło dostaje wpisy klasowe dla wszystkich swoich klas.
    // Zagadnienia różnicujące klasy (Q12h): gdy któreś zagadnienie nie występuje we wszystkich klasach hasła, nazwy zagadnień klasy VI nie mogą
    // przeciekać do wyszukiwania w klasach IV–V, więc takie hasło też dostaje wpisy klasowe dla wszystkich swoich klas.
    const roznicuje = h.zagadnienia.some((z) => { const k = zag.get(z)?.klasy; return k && h.klasy.some((kl) => !k.has(kl)); });
    if (h.tytulyKlasowe || h.synonimyKlasowe || roznicuje) {
      if (h.tytulyKlasowe) wpis.tytulyKlasowe = { ...h.tytulyKlasowe };
      wpis.frazyKlasowe = {}; wpis.szukajKlasowe = {};
      const klasyWpisow = h.synonimyKlasowe || roznicuje ? h.klasy.map(String) : Object.keys(h.tytulyKlasowe);
      for (const kl of klasyWpisow) {
        const t = h.tytulyKlasowe?.[kl] ?? h.tytul;
        const n = [t, ...(h.synonimy ?? []), ...(h.synonimyKlasowe?.[kl] ?? [])];
        wpis.frazyKlasowe[kl] = unikalnePosortowane(n.map(normalizuj));
        // Wyszukiwanie w klasie używa tylko zagadnień obecnych w tej klasie (zagadnienia innych klas nie przeciekają).
        const nazwyKlasy = h.zagadnienia.filter((z) => zag.get(z)?.klasy.has(Number(kl))).map((z) => zag.get(z).nazwa);
        wpis.szukajKlasowe[kl] = unikalnePosortowane([...n, ...nazwyKlasy].flatMap(tokeny));
      }
    }
    return wpis;
  });
  return { wersja: WERSJA_SCHEMATU, liczbaHasel: wpisy.length, hasla: wpisy };
}

// mapa.json: każde zagadnienie z program.json → `hasla` (wszystkie powiązane, posortowane id) oraz
// `klasy`: dla każdej klasy, w której zagadnienie występuje, podstawa (pp2026/pp2017), rodzaj, kody
// wymagań tej klasy i hasła przeznaczone dla tej klasy. Zagadnienie bez hasła ma puste listy.
export function zbudujMape(hasla, program) {
  const posortowane = [...hasla].sort((a, b) => porownaj(a.id, b.id));
  const zagadnienia = {};
  for (const p of przypisaniaProgramu(program).sort((a, b) => porownaj(a.id, b.id) || a.klasa - b.klasa)) {
    const wpis = (zagadnienia[p.id] ??= { hasla: [], klasy: {} });
    const klasa = { podstawa: p.podstawa, rodzaj: p.rodzaj, wymagania: p.wymagania };
    if (p.wymaganiaPlanowane.length) klasa.wymaganiaPlanowane = p.wymaganiaPlanowane;
    klasa.hasla = posortowane.filter((h) => h.zagadnienia.includes(p.id) && h.klasy.includes(p.klasa)).map((h) => h.id);
    wpis.klasy[p.klasa] = klasa;
  }
  for (const h of posortowane) {
    for (const z of h.zagadnienia) if (zagadnienia[z]) zagadnienia[z].hasla.push(h.id);
  }
  return { wersja: WERSJA_SCHEMATU, zagadnienia };
}

// Serializacja stabilna: wcięcie 2 spacje, LF, końcowy znak nowej linii.
export const serializuj = (obiekt) => `${JSON.stringify(obiekt, null, 2)}\n`;
