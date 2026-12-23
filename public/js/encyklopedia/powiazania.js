// Powiązania zagadnień quizu z hasłami Encyklopedii (Q12f). Czysta logika bez DOM: korzysta wyłącznie z mapy zagadnień
// (mapa.json) i indeksu – nie zgaduje powiązań. Hasło bez treści w indeksie nie daje linku (brak martwych odnośników).

import { tytulHasla } from './logika.js';

export const STRONA_ENCYKLOPEDII = 'encyklopedia.html';

// Adres hasła z kontekstem klasy i zagadnienia: encyklopedia.html#haslo=<id globalne>&klasa=K&zag=<zagadnienie>.
export function adresHasla(idHasla, klasa, idZagadnienia) {
  const p = new URLSearchParams({ haslo: idHasla, klasa: String(klasa) });
  if (idZagadnienia) p.set('zag', idZagadnienia);
  return `${STRONA_ENCYKLOPEDII}#${p.toString()}`;
}

// Linki do gotowych haseł zagadnienia w klasie: [{ id, tytul, href }]. Puste, gdy hasła nie ma lub nie ma jeszcze treści.
export function linkiZagadnienia(mapa, indeks, klasa, idZagadnienia) {
  const hasla = mapa?.zagadnienia?.[idZagadnienia]?.klasy?.[klasa]?.hasla ?? [];
  const poId = new Map((indeks?.hasla ?? []).map((h) => [h.id, h]));
  return hasla
    .map((id) => poId.get(id))
    .filter((h) => h && h.klasy.includes(klasa))
    .map((h) => ({ id: h.id, tytul: tytulHasla(h, klasa), href: adresHasla(h.id, klasa, idZagadnienia) }));
}

// Pozycje listy „Zagadnienia” działu w quizie: [{ nazwa, href }] w kolejności działu. Zagadnienie z gotowym hasłem
// dostaje adres pierwszego hasła (haslo, klasa, zag); bez hasła href to null i nazwa nie jest klikalna.
export function pozycjeZagadnien(mapa, indeks, klasa, dzial) {
  return dzial.zagadnienia.map((nazwa, i) => ({
    nazwa,
    href: linkiZagadnienia(mapa, indeks, klasa, dzial.zagadnieniaId[i])[0]?.href ?? null,
  }));
}
