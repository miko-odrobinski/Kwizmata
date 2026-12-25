// Logika Encyklopedii bez DOM-u: model z program.json + indeksu + mapy, stan w adresie (#…), wyszukiwanie i filtry.
// Cały moduł jest czysty (bez fetch i document), dzięki czemu testuje się go w Node.

export const KLASY = [4, 5, 6, 7, 8];

// Tematy hasła (zgodne z TEMATY w narzedzia/encyklopedia/schemat.js – test pilnuje zgodności).
export const TEMATY = {
  liczby: 'Liczby', podzielnosc: 'Podzielność', ulamki: 'Ułamki', miary: 'Miary', calkowite: 'Liczby całkowite',
  procenty: 'Procenty', algebra: 'Algebra', rownania: 'Równania', proporcje: 'Proporcje',
  'potegi-pierwiastki': 'Potęgi i pierwiastki', geometria: 'Geometria', bryly: 'Bryły', uklad: 'Układ współrzędnych',
  dane: 'Dane i statystyka', praktyczne: 'Zadania praktyczne',
};
export const TYPY = { pojecie: 'Pojęcie', wzor: 'Wzór', metoda: 'Metoda', twierdzenie: 'Twierdzenie', zestawienie: 'Zestawienie' };

// Rodzaje (statusy) zagadnień. Klucz = wartość w adresie; `program` = wartość pola `rodzaj` w program.json.
export const RODZAJE = {
  obowiazkowe: { etykieta: 'Obowiązkowe', program: 'obowiązkowe' },
  utrwalajace: { etykieta: 'Utrwalające', program: 'utrwalające' },
  rozszerzenie: { etykieta: 'Rozszerzenie', program: 'rozszerzenie' },
  planowane: { etykieta: 'Planowane', program: null },
};
const RODZAJ_Z_PROGRAMU = Object.fromEntries(Object.entries(RODZAJE).filter(([, v]) => v.program).map(([k, v]) => [v.program, k]));

// Inny przedmiot niesie własne tematy i etykiety rodzajów w indeksie (indeks.tematy, indeks.rodzaje).
// Indeks matematyki ich nie ma, więc słowniki powyżej zostają bez zmian.
export function ustawSlowniki({ tematy, rodzaje } = {}) {
  if (tematy) {
    for (const k of Object.keys(TEMATY)) delete TEMATY[k];
    Object.assign(TEMATY, tematy);
  }
  if (rodzaje) {
    for (const k of Object.keys(RODZAJE)) {
      if (rodzaje[k]) RODZAJE[k] = { ...RODZAJE[k], etykieta: rodzaje[k] };
      else delete RODZAJE[k];
    }
  }
}

// ---------- tekst ----------
// Te same reguły co narzedzia/encyklopedia/tekst.js (indeks jest budowany tą normalizacją).
export function normalizuj(tekst) {
  return String(tekst).normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[łŁ]/g, 'l').replace(/ø/g, 'o').replace(/đ/g, 'd')
    .toLowerCase().replace(/\s+/g, ' ').trim();
}
export const tokeny = (tekst) => normalizuj(tekst).match(/[a-z0-9]+(?:[,.][0-9]+)?/g) ?? [];

// ---------- model ----------

// Zwraca: { klasy: [{klasa, dzialy:[{id,nazwa,zagadnienia:[Zag]}]}], hasla: Map(id→wpis), zagadnienia: Map(id→nazwa) }
// Zag: { id, nazwa, rodzaj ('obowiazkowe'|…), planowane, czescPlanowana, hasla:[id], tokeny:[…] }
export function zbudujModel(program, indeks, mapa, plan = null) {
  const hasla = new Map((indeks?.hasla ?? []).map((h) => [h.id, {
    ...h,
    tagi: [...new Set([...tokeny(TEMATY[h.temat] ?? h.temat), ...tokeny(TYPY[h.typ] ?? h.typ)])],
  }]));
  const zagadnienia = new Map();
  const klasy = program.klasy.map((k) => ({
    klasa: k.klasa,
    dzialy: k.dzialy.map((d) => ({
      id: d.id,
      nazwa: d.nazwa,
      zagadnienia: d.zagadnienia.map((z) => {
        zagadnienia.set(z.id, z.nazwa);
        const wpisMapy = mapa?.zagadnienia?.[z.id]?.klasy?.[k.klasa];
        const planowane = z.status === 'planowane';
        return {
          id: z.id,
          nazwa: z.nazwa,
          rodzaj: RODZAJ_Z_PROGRAMU[z.rodzaj] ?? 'utrwalajace',
          planowane,
          czescPlanowana: !planowane && (z.wymaganiaPlanowane?.length ?? 0) > 0,
          hasla: (wpisMapy?.hasla ?? []).filter((id) => hasla.has(id)),
          tokeny: tokeny(z.nazwa),
        };
      }),
    })),
  }));
  // Plan haseł (plan.json, Q12f): oznaczenia „w przygotowaniu”, grafiki i planowane wymagania. Opcjonalny.
  const planHasel = new Map(Object.entries(plan?.hasla ?? {}));
  const planPoZagadnieniu = new Map();
  for (const [id, p] of planHasel) for (const z of p.zagadnienia) (planPoZagadnieniu.get(z) ?? planPoZagadnieniu.set(z, []).get(z)).push(id);
  return { klasy, hasla, zagadnienia, liczbaHasel: hasla.size, plan: planHasel, planPoZagadnieniu };
}

export const znajdzKlase = (model, klasa) => model.klasy.find((k) => k.klasa === klasa) ?? null;
export const znajdzDzial = (model, klasa, id) => znajdzKlase(model, klasa)?.dzialy.find((d) => d.id === id) ?? null;
export function znajdzZagadnienie(model, klasa, id) {
  for (const d of znajdzKlase(model, klasa)?.dzialy ?? []) {
    const z = d.zagadnienia.find((x) => x.id === id);
    if (z) return { dzial: d, zagadnienie: z };
  }
  return null;
}

// ---------- stan w adresie ----------

const PUSTY = Object.freeze({ klasa: null, dzial: null, zag: null, haslo: null, rodzaj: null, temat: null, q: '', tylko: false, widok: null });
export const pustyStan = () => ({ ...PUSTY });

// Parsuje „#klasa=6&zag=…&haslo=…” do znormalizowanego stanu. Nieznane i niespójne wartości są odrzucane,
// więc stan zawsze wskazuje istniejące miejsce w modelu. `uwagi` opisuje, co poprawiono lub czego nie znaleziono.
export function odczytajStan(hash, model) {
  const p = new URLSearchParams(String(hash ?? '').replace(/^#\/?/, ''));
  const stan = pustyStan();
  const uwagi = [];
  const klasa = Number(p.get('klasa'));
  if (KLASY.includes(klasa) && znajdzKlase(model, klasa)) stan.klasa = klasa;
  else if (p.get('klasa')) uwagi.push('klasa');
  const rodzaj = p.get('rodzaj');
  if (rodzaj && Object.prototype.hasOwnProperty.call(RODZAJE, rodzaj)) stan.rodzaj = rodzaj;
  const temat = p.get('temat');
  if (temat && Object.prototype.hasOwnProperty.call(TEMATY, temat)) stan.temat = temat;
  stan.q = (p.get('q') ?? '').slice(0, 80);
  stan.tylko = p.get('tylko') === '1';
  if (p.get('widok') === 'hasla' && stan.klasa) stan.widok = 'hasla';
  if (stan.klasa && p.get('dzial') && znajdzDzial(model, stan.klasa, p.get('dzial'))) stan.dzial = p.get('dzial');
  const zag = p.get('zag');
  if (zag) {
    const klasaZag = stan.klasa ?? KLASY.find((k) => znajdzZagadnienie(model, k, zag));
    const traf = klasaZag ? znajdzZagadnienie(model, klasaZag, zag) : null;
    if (traf) { stan.klasa = klasaZag; stan.zag = zag; stan.dzial = traf.dzial.id; } else uwagi.push('zag');
  }
  const id = p.get('haslo');
  if (id) {
    const wpis = model.hasla.get(id);
    if (!wpis) { stan.haslo = id; uwagi.push('brak-hasla'); } else {
      stan.haslo = id;
      // Kontekst klasy: podana klasa musi należeć do hasła, inaczej bierzemy pierwszą z klas hasła.
      if (!stan.klasa || !wpis.klasy.includes(stan.klasa)) {
        if (stan.klasa) uwagi.push('klasa-poza-haslem');
        stan.klasa = wpis.klasy.find((k) => znajdzKlase(model, k)) ?? wpis.klasy[0];
        stan.dzial = null; stan.zag = null;
      }
      if (stan.zag && !wpis.zagadnienia.includes(stan.zag)) { stan.zag = null; stan.dzial = null; }
    }
  }
  return { stan, uwagi };
}

// Serializuje stan do „#…”; `zmiany` nadpisują pola. Pola puste są pomijane, kolejność jest stała.
export function doHasha(stan, zmiany = {}) {
  const s = { ...stan, ...zmiany };
  if (!s.klasa) { s.dzial = null; if (!s.haslo) s.zag = null; }
  const p = new URLSearchParams();
  if (s.haslo) p.set('haslo', s.haslo);
  if (s.klasa) p.set('klasa', String(s.klasa));
  if (s.dzial) p.set('dzial', s.dzial);
  if (s.zag) p.set('zag', s.zag);
  if (s.rodzaj) p.set('rodzaj', s.rodzaj);
  if (s.temat) p.set('temat', s.temat);
  if (s.q && s.q.trim()) p.set('q', s.q.trim());
  if (s.tylko) p.set('tylko', '1');
  if (s.widok && s.klasa && !s.haslo && !s.zag) p.set('widok', s.widok);
  const t = p.toString();
  return t ? `#${t}` : '#';
}

export const filtryAktywne = (stan) => Boolean(stan.q.trim() || stan.rodzaj || stan.temat || stan.tylko);

// ---------- wyszukiwanie ----------

// Zapytanie pasuje, gdy każde jego słowo jest początkiem słowa wpisu (bez polskich znaków i wielkości liter)
// albo całe zapytanie jest fragmentem którejś pełnej nazwy (frazy), np. „skracanie ulam”.
export function przygotujZapytanie(q) {
  return { fraza: normalizuj(q), slowa: tokeny(q) };
}
function pasuje(zap, slowaWpisu, frazyWpisu = []) {
  if (!zap.fraza) return true;
  if (zap.slowa.length && zap.slowa.every((t) => slowaWpisu.some((s) => s.startsWith(t)))) return true;
  return frazyWpisu.some((f) => f.includes(zap.fraza));
}
// Tytuł hasła dla klasy: wariant klasowy albo globalny.
export const tytulHasla = (h, klasa) => h.tytulyKlasowe?.[klasa] ?? h.tytul;
export const pasujeHaslo = (zap, h, klasa) => {
  const kl = h.szukajKlasowe?.[klasa] ? String(klasa) : null;
  return pasuje(zap, [...(kl ? h.szukajKlasowe[kl] : h.szukaj), ...h.tagi], kl ? h.frazyKlasowe[kl] : h.frazy);
};
export const pasujeZagadnienie = (zap, z) => pasuje(zap, z.tokeny, [normalizuj(z.nazwa)]);

// ---------- filtry ----------

function rodzajPasuje(stan, z) {
  if (!stan.rodzaj) return true;
  return stan.rodzaj === 'planowane' ? z.planowane : z.rodzaj === stan.rodzaj;
}

// Zwraca wiersze zagadnień po filtrach: [{ klasa, dzial:{id,nazwa}, zagadnienie, hasla:[wpis] }].
// Zagadnienie bez haseł zostaje (nawigacja po programie), chyba że filtr tematu, `tylko` albo wyszukiwanie wymaga treści.
export function wiersze(model, stan) {
  const zap = przygotujZapytanie(stan.q);
  const wynik = [];
  for (const k of model.klasy) {
    if (stan.klasa && k.klasa !== stan.klasa) continue;
    for (const d of k.dzialy) {
      if (stan.dzial && d.id !== stan.dzial) continue;
      for (const z of d.zagadnienia) {
        if (!rodzajPasuje(stan, z)) continue;
        let hasla = z.hasla.map((id) => model.hasla.get(id)).filter((h) => h.klasy.includes(k.klasa));
        if (stan.temat) hasla = hasla.filter((h) => h.temat === stan.temat);
        const nazwaPasuje = Boolean(zap.fraza) && pasujeZagadnienie(zap, z);
        if (zap.fraza && !nazwaPasuje) hasla = hasla.filter((h) => pasujeHaslo(zap, h, k.klasa));
        const maTresc = hasla.length > 0;
        if (zap.fraza && !nazwaPasuje && !maTresc) continue;
        if ((stan.temat || stan.tylko) && !maTresc) continue;
        wynik.push({ klasa: k.klasa, dzial: { id: d.id, nazwa: d.nazwa }, zagadnienie: z, hasla });
      }
    }
  }
  return wynik;
}

// Działy klasy z liczbą zagadnień po filtrach; puste działy są pomijane.
export function dzialyKlasy(model, stan) {
  const k = znajdzKlase(model, stan.klasa);
  if (!k) return [];
  const bez = { ...stan, dzial: null };
  const w = wiersze(model, bez);
  return k.dzialy.map((d) => {
    const mojeWiersze = w.filter((x) => x.dzial.id === d.id);
    return { id: d.id, nazwa: d.nazwa, zagadnien: mojeWiersze.length, hasel: new Set(mojeWiersze.flatMap((x) => x.hasla.map((h) => h.id))).size };
  }).filter((d) => d.zagadnien > 0);
}

// Hasła wybranej klasy po filtrach (widok „Hasła”): tylko hasła przypisane do klasy, każde raz, z tytułem klasowym,
// posortowane po tytule (polskie znaki). Zagadnienia wielu klas nie dublują haseł wspólnych.
export function haslaKlasy(model, stan) {
  const widziane = new Map();
  for (const w of wiersze(model, { ...stan, dzial: stan.dzial })) for (const h of w.hasla) if (!widziane.has(h.id)) widziane.set(h.id, h);
  return [...widziane.values()]
    .map((h) => ({ haslo: h, tytul: tytulHasla(h, stan.klasa) }))
    .sort((a, b) => a.tytul.localeCompare(b.tytul, 'pl'));
}

// Hasła z planu przypisane do klasy, których treści dla tej klasy jeszcze nie ma w Encyklopedii (bez linków – nie ma dokąd).
// Hasło gotowe tylko dla niższej klasy też trafia tu dla wyższych klas, żeby nie sugerować kompletności.
export function haslaWPrzygotowaniu(model, klasa, temat = null) {
  return [...model.plan]
    .filter(([id, p]) => p.klasy.includes(klasa) && !model.hasla.get(id)?.klasy.includes(klasa) && (!temat || id.startsWith(`${temat}.`)))
    .map(([id, p]) => ({ id, tytul: p.tytul }))
    .sort((a, b) => a.tytul.localeCompare(b.tytul, 'pl'));
}

// Oznaczenia hasła dla klasy: grafika do dodania (tylko gdy hasło nie ma jej w tej klasie) i planowane wymagania dotyczące tej klasy.
export function oznaczeniaHasla(model, id, klasa) {
  const p = model.plan.get(id);
  if (!p) return { grafika: null, planowane: false, planowaneKlasy: [] };
  const planowaneKlasy = [...new Set(p.planowane.flatMap((x) => x.klasy))].sort((a, b) => a - b);
  // Hasło z grafiką SVG dla tej klasy (indeks: grafikiKlasy) nie jest już „do dodania”; brak grafiki dla klasy zostawia oznaczenie.
  const maGrafike = model.hasla.get(id)?.grafikiKlasy?.includes(klasa) ?? false;
  return { grafika: maGrafike ? null : p.grafika, planowane: planowaneKlasy.includes(klasa), planowaneKlasy };
}

// Liczba zagadnień i haseł każdej klasy (strona startowa).
export function podsumowanieKlas(model) {
  return model.klasy.map((k) => {
    const zag = k.dzialy.flatMap((d) => d.zagadnienia);
    return { klasa: k.klasa, dzialow: k.dzialy.length, zagadnien: zag.length, hasel: new Set(zag.flatMap((z) => z.hasla)).size };
  });
}

// ---------- treść hasła dla klasy ----------

// Warianty: element bez pola `klasy` dotyczy wszystkich klas hasła. Zwraca treść widoczną dla `klasa`.
export function trescDlaKlasy(haslo, klasa) {
  const dla = (lista) => (Array.isArray(lista) ? lista.filter((e) => !e.klasy || e.klasy.includes(klasa)) : []);
  return {
    streszczenie: haslo.streszczenie?.[String(klasa)] ?? null,
    bloki: dla(haslo.bloki),
    wzory: dla(haslo.wzory),
    kroki: dla(haslo.kroki),
    przyklady: dla(haslo.przyklady),
    typoweBledy: dla(haslo.typoweBledy),
    grafiki: dla(haslo.grafiki),
  };
}
