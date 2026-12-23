// Grafiki SVG Encyklopedii (Q12g) po stronie przeglądarki. Rysunek jest wyświetlany wyłącznie jako <img>
// z lokalnego katalogu data/encyklopedia/grafiki/ – nigdy przez innerHTML, <object>, <iframe> ani inline SVG,
// więc nawet błędny plik nie wykona skryptu ani nie pobierze zasobu zewnętrznego.
// Wzorzec ścieżki jest kopią RE_SCIEZKA_GRAFIKI z narzedzia/encyklopedia/schemat.js (pilnuje tego test).

export const BAZA_GRAFIK = 'data/encyklopedia/grafiki/';
export const RE_SCIEZKA_GRAFIKI = /^[a-z0-9]+(?:-[a-z0-9]+)*(?:\/[a-z0-9]+(?:-[a-z0-9]+)*)*\.svg$/;

// Adres względny do pliku SVG albo null, gdy ścieżka jest niedozwolona.
export function adresGrafiki(plik, baza = BAZA_GRAFIK) {
  return typeof plik === 'string' && plik.length <= 120 && RE_SCIEZKA_GRAFIKI.test(plik) ? `${baza}${plik}` : null;
}

// Czy wpis grafiki nadaje się do wyświetlenia (poprawna ścieżka i niepusty opis alternatywny).
export const grafikaPoprawna = (g) => !!g && typeof g === 'object' && adresGrafiki(g.plik) !== null
  && typeof g.opis === 'string' && g.opis.trim() !== '';
