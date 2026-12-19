// Klasa V: typy zadań rozdawane z talii (jak w Danych), żeby w jednym quizie
// ten sam schemat nie wracał, zanim nie pojawią się pozostałe.

import { talia } from './dane.js';

export function zTalii(typy, zbuduj) {
  const rozdaj = talia(typy);
  return (los, poziom) => rozdaj(los, poziom, (typ) => zbuduj(los, poziom, typ));
}
