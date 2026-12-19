// Minimalne generatory testowe. Nie są częścią quizu.

export function generatorSumy(id, dzial, { zagadnienie, zakres = 1000, poziomy } = {}) {
  return {
    id,
    dzial,
    zagadnienie,
    poziomy,
    generuj(los, poziom) {
      const a = los.calkowita(1, zakres * poziom);
      const b = los.calkowita(1, zakres * poziom);
      const [x, y] = a < b ? [a, b] : [b, a];
      return {
        klucz: `${id}:${x}+${y}`,
        tresc: `[${id}] ${a} + ${b} = ?`,
        poprawna: a + b,
        dystraktory: [a + b + 1, a + b - 1, a + b + 10, a + b - 10, a + b],
        omowienie: `${a} + ${b} = ${a + b}`,
      };
    },
  };
}

// Generator o stałym wyniku, do sprawdzania walidacji.
export function generatorStaly(wynik, id = 'staly', dzial = 'D') {
  return {
    id,
    dzial,
    generuj: () => ({ klucz: id, tresc: id, omowienie: '', ...wynik }),
  };
}
