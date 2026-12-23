// Pomocnik testów Encyklopedii: widok danych tak, jak widzą je klasy IV–V (bez haseł i elementów klasy VI).
// Testy Q12e–Q12g sprawdzają zakres klas IV–V, a Q12h dodaje klasę VI, więc porównują dane przefiltrowane do klas ≤ 5.

const bezSzostki = (obiekt, klasa) => {
  if (!obiekt) return obiekt;
  const kopia = { ...obiekt };
  delete kopia[klasa];
  return Object.keys(kopia).length ? kopia : undefined;
};

export function widokDoKlasy(wynik, maks = 5) {
  const widoczne = wynik.hasla.filter((h) => h.klasy.some((k) => k <= maks));
  const ids = new Set(widoczne.map((h) => h.id));
  const klasyEl = (e) => !e.klasy || e.klasy.some((k) => k <= maks);
  const lista = (l) => l?.filter(klasyEl).map((e) => (e.klasy ? { ...e, klasy: e.klasy.filter((k) => k <= maks) } : e));
  const hasla = widoczne.map((h) => {
    const w = { ...h, klasy: h.klasy.filter((k) => k <= maks) };
    w.zagadnienia = h.zagadnienia.filter((z) => Number(z.match(/^kl(\d)/)?.[1] ?? 0) <= maks);
    for (const pole of ['bloki', 'wzory', 'kroki', 'przyklady', 'typoweBledy']) if (h[pole]) w[pole] = lista(h[pole]);
    if (h.prerekwizyty) w.prerekwizyty = h.prerekwizyty.filter((x) => ids.has(x));
    if (h.powiazane) w.powiazane = h.powiazane.filter((x) => ids.has(x));
    for (const pole of ['tytulyKlasowe', 'synonimyKlasowe', 'streszczenie']) {
      let o = h[pole];
      for (let k = maks + 1; k <= 8; k++) o = bezSzostki(o, String(k));
      if (o) w[pole] = o; else delete w[pole];
    }
    if (h.grafiki) { w.grafiki = lista(h.grafiki); if (!w.grafiki.length) delete w.grafiki; }
    for (const pole of ['bloki', 'wzory', 'kroki', 'przyklady', 'typoweBledy']) if (w[pole] && !w[pole].length) delete w[pole];
    return w;
  });
  return { ...wynik, hasla, wszystkie: wynik.hasla };
}
