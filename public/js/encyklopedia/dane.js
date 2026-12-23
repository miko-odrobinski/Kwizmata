// Wczytywanie danych Encyklopedii: pliki publiczne w public/data (program, indeks, mapa, format wzorów)
// oraz pliki haseł ładowane na żądanie (jeden plik na temat). `pobierz` to fetch (wstrzykiwany w testach).

const BAZA = 'data/';

async function json(pobierz, adres) {
  const odp = await pobierz(adres);
  if (!odp.ok) throw new Error(`HTTP ${odp.status}: ${adres}`);
  return odp.json();
}

export async function wczytajPodstawy(pobierz, baza = BAZA) {
  const [program, indeks, mapa, format] = await Promise.all([
    json(pobierz, `${baza}program.json`),
    json(pobierz, `${baza}encyklopedia/indeks.json`),
    json(pobierz, `${baza}encyklopedia/mapa.json`),
    json(pobierz, `${baza}encyklopedia/format-matematyczny.json`),
  ]);
  // Plan haseł jest dodatkiem (oznaczenia): jego brak nie blokuje Encyklopedii.
  const plan = await json(pobierz, `${baza}encyklopedia/plan.json`).catch(() => null);
  if (!Array.isArray(program?.klasy) || !Array.isArray(indeks?.hasla) || !mapa?.zagadnienia || !format?.polecenia) {
    throw new Error('nieprawidłowy format danych Encyklopedii');
  }
  return { program, indeks, mapa, format, plan: plan?.hasla ? plan : null };
}

export const tematHasla = (id) => String(id).split('.')[0];

// Ładowarka haseł z pamięcią podręczną: jeden plik na temat, pobierany przy pierwszym użyciu.
// Nieudane pobranie nie jest zapamiętywane, więc „Spróbuj ponownie” naprawdę ponawia próbę.
export function utworzLadowarkeHasel(pobierz, baza = BAZA) {
  const pliki = new Map();
  const plik = (temat) => {
    if (!/^[a-z0-9-]+$/.test(temat)) return Promise.reject(new Error('nieprawidłowy temat'));
    if (!pliki.has(temat)) {
      const obietnica = json(pobierz, `${baza}encyklopedia/hasla/${temat}.json`).then((dane) => {
        if (!Array.isArray(dane?.hasla)) throw new Error('nieprawidłowy plik haseł');
        return dane;
      });
      pliki.set(temat, obietnica);
      obietnica.catch(() => pliki.delete(temat));
    }
    return pliki.get(temat);
  };
  return {
    async haslo(id) {
      const dane = await plik(tematHasla(id));
      return dane.hasla.find((h) => h?.id === id) ?? null;
    },
    zaladowane: () => [...pliki.keys()],
  };
}
