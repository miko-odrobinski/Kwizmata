// Narzędzia generatorów chemii. Format banku i zadań liczbowych jest wspólny z fizyką.

import { bank as bankWspolny, obliczeniowy, liczbowe, slowne, Q, razy, przez, plus, minus, l, jm, NB } from '../../../fizyka/js/generatory/pomoc.js';

export { liczbowe, slowne, Q, razy, przez, plus, minus, l, jm, NB };

// Pozycja banku: [poziom, treść, poprawna, [dystraktory], objaśnienie, wymaganie].
export const bank = (id, pozycje) => ({
  ...bankWspolny(id, pozycje),
  wymagania: [...new Set(pozycje.map((p) => p[5]))],
});

// Generator z danych: zbuduj(los, poziom, klucz); wymagania – kody, które sprawdza (np. 'II.13').
export const zadania = (id, wymagania, zbuduj) => ({ ...obliczeniowy(id, zbuduj), wymagania });

// Trzy różne błędne odpowiedzi (silnik wybiera z podanych).
export const inne = (los, poprawna, pula, ile = 6) => los.tasuj([...new Set(pula)].filter((x) => x !== poprawna)).slice(0, ile);
