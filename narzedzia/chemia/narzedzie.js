#!/usr/bin/env node
// Kompendium chemii: node narzedzia/chemia/narzedzie.js <waliduj|buduj|sprawdz>
// Używa wspólnego walidatora i generatora Encyklopedii na danych z public/chemia/data.

import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { waliduj } from '../encyklopedia/walidator.js';
import { zbudujIndeks, zbudujMape, serializuj } from '../encyklopedia/generator.js';
import { wczytajPliki } from '../encyklopedia/narzedzie.js';
import { FORMAT_MATEMATYCZNY, KATALOG_GRAFIK } from '../encyklopedia/schemat.js';
import { utworzCzytnikGrafik } from '../encyklopedia/grafiki.js';

const DANE = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'public', 'chemia', 'data');
const KATALOG = join(DANE, 'encyklopedia');

export const TEMATY_CHEMII = Object.freeze({
  substancje: 'Substancje', budowa: 'Budowa materii', reakcje: 'Reakcje chemiczne', gazy: 'Gazy i powietrze',
  roztwory: 'Woda i roztwory', kwasy: 'Wodorotlenki i kwasy', sole: 'Sole', weglowodory: 'Węglowodory',
  pochodne: 'Pochodne węglowodorów', biologiczne: 'Związki biologiczne',
});
const RODZAJE_CHEMII = { obowiazkowe: 'Obowiązkowe' };

export function zbudujChemie() {
  const program = JSON.parse(readFileSync(join(DANE, 'program.json'), 'utf8'));
  const { bledy, hasla } = waliduj(wczytajPliki(KATALOG), program,
    { czytajGrafike: utworzCzytnikGrafik(join(KATALOG, KATALOG_GRAFIK)), tematy: Object.keys(TEMATY_CHEMII) });
  const indeks = { ...zbudujIndeks(hasla, program), tematy: TEMATY_CHEMII, rodzaje: RODZAJE_CHEMII };
  const pliki = {
    'indeks.json': serializuj(indeks),
    'mapa.json': serializuj(zbudujMape(hasla, program)),
    'format-matematyczny.json': serializuj(FORMAT_MATEMATYCZNY),
    'plan.json': serializuj({ wersja: 1, hasla: {} }),
  };
  return { program, bledy, hasla, indeks, pliki };
}

function main(komenda) {
  if (!['waliduj', 'buduj', 'sprawdz'].includes(komenda)) { console.error('Użycie: waliduj | buduj | sprawdz'); return 2; }
  const { bledy, hasla, pliki } = zbudujChemie();
  for (const b of bledy) console.error(`${b.plik} ${b.hasloId ?? '-'} ${b.sciezka} [${b.kod}] ${b.komunikat}`);
  if (bledy.length) { console.error(`Błędy: ${bledy.length}`); return 1; }
  for (const [n, tresc] of Object.entries(komenda === 'waliduj' ? {} : pliki)) {
    const p = join(KATALOG, n);
    if (komenda === 'buduj') writeFileSync(p, tresc);
    else if (!existsSync(p) || readFileSync(p, 'utf8').replace(/\r\n/g, '\n') !== tresc) { console.error(`${n} jest nieaktualny – uruchom: npm run chemia:buduj`); return 1; }
  }
  console.log(`OK: haseł ${hasla.length}`);
  return 0;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) process.exitCode = main(process.argv[2] ?? 'waliduj');
