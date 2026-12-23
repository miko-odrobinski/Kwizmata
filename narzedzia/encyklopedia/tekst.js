// Wspólne funkcje tekstowe: porównywanie bez zależności od lokalizacji i normalizacja polskich znaków.

export const porownaj = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

const LITERY = { 'ł': 'l', 'Ł': 'l', 'ø': 'o', 'đ': 'd' };

// Małe litery, bez znaków diakrytycznych (ą→a, ł→l, ń→n…), białe znaki zredukowane do spacji.
export function normalizuj(tekst) {
  return String(tekst)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[łŁøđ]/g, (c) => LITERY[c])
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

// Słowa wyszukiwania: ciągi liter i cyfr po normalizacji (liczby dziesiętne zostają jako „0,5”).
export function tokeny(tekst) {
  return normalizuj(tekst).match(/[a-z0-9]+(?:[,.][0-9]+)?/g) ?? [];
}

export function unikalnePosortowane(lista) {
  return [...new Set(lista)].sort(porownaj);
}
