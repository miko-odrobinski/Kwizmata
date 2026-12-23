// Pomocnik testów: grafiki dodane lub rozszerzone o kolejne klasy w Q12k-FIX (W1). Testy etapowe Q12g–Q12h opisują stan sprzed tych poprawek,
// więc w swoich licznikach pomijają te pliki (osobno sprawdza je tests/encyklopedia-q12k.test.js).
export const GRAFIKI_Q12K = new Set([
  'bryly/prostopadloscian-elementy.svg', 'dane/tabela-bulki.svg', 'geometria/rodzaje-katow.svg', 'geometria/obwod-wielokatow.svg',
  'geometria/okrag-promien-srednica.svg', 'geometria/pole-prostokata-kratki.svg', 'geometria/rownolegle-prostopadle.svg',
  'geometria/wielokaty-nazwy-przekatne.svg', 'miary/zegar-kalendarz.svg', 'miary/skala-mapa.svg', 'ulamki/modele-czesci-calosci.svg',
]);
export const bezQ12k = (lista) => (lista ?? []).filter((g) => !GRAFIKI_Q12K.has(g.plik));
// Dla klasy VI: dodatkowo bryly-rozne.svg (istniejący rysunek G4–G5, rozszerzony o klasę VI).
export const bezQ12kVI = (lista) => bezQ12k(lista).filter((g) => g.plik !== 'bryly/bryly-rozne.svg');
