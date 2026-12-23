#!/usr/bin/env node
// Narzędzie Encyklopedii: node narzedzia/encyklopedia/narzedzie.js <waliduj|buduj|sprawdz>
//   waliduj – schemat i zgodność z program.json (kod wyjścia 1 przy błędach)
//   buduj   – waliduje i zapisuje indeks.json, mapa.json oraz format-matematyczny.json
//   sprawdz – waliduje i porównuje zapisane pliki publiczne z wynikiem generatora

import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { waliduj } from './walidator.js';
import { zbudujIndeks, zbudujMape, serializuj } from './generator.js';
import { porownaj } from './tekst.js';
import { FORMAT_MATEMATYCZNY, KATALOG_GRAFIK } from './schemat.js';
import { utworzCzytnikGrafik } from './grafiki.js';
import { zbudujKatalog, raportMarkdown, planPubliczny } from './katalog.js';

const KORZEN = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const DANE = join(KORZEN, 'public', 'data');
const KATALOG_DIR = join(KORZEN, 'narzedzia', 'encyklopedia', 'katalog');

export function wczytajPliki(katalog = join(DANE, 'encyklopedia')) {
  const hasla = join(katalog, 'hasla');
  const nazwy = existsSync(hasla) ? readdirSync(hasla).filter((n) => n.endsWith('.json')).sort(porownaj) : [];
  return nazwy.map((plik) => ({ plik, dane: JSON.parse(readFileSync(join(hasla, plik), 'utf8')) }));
}

export function zbuduj({ katalog = join(DANE, 'encyklopedia'), program } = {}) {
  const prog = program ?? JSON.parse(readFileSync(join(DANE, 'program.json'), 'utf8'));
  const { bledy, hasla } = waliduj(wczytajPliki(katalog), prog, { czytajGrafike: utworzCzytnikGrafik(join(katalog, KATALOG_GRAFIK)) });
  return { bledy, hasla, indeks: zbudujIndeks(hasla, prog), mapa: zbudujMape(hasla, prog) };
}

// katalog / katalog-sprawdz – plan haseł (Q12d): katalog/katalog.json, katalog/raport.json i katalog/RAPORT.md.
function komendaKatalog(komenda) {
  const prog = JSON.parse(readFileSync(join(DANE, 'program.json'), 'utf8'));
  const { bledy, katalog: kat, raport } = zbudujKatalog(prog);
  for (const b of bledy) console.error(`${b.id} [${b.kod}] ${b.komunikat}`);
  if (bledy.length) { console.error(`Błędy: ${bledy.length}`); return 1; }
  const pliki = {
    [join(KATALOG_DIR, 'katalog.json')]: serializuj(kat),
    [join(KATALOG_DIR, 'raport.json')]: serializuj(raport),
    [join(KATALOG_DIR, 'RAPORT.md')]: raportMarkdown(raport),
    [join(DANE, 'encyklopedia', 'plan.json')]: serializuj(planPubliczny(kat)),
  };
  for (const [p, tresc] of Object.entries(pliki)) {
    if (komenda === 'katalog') writeFileSync(p, tresc);
    else if (!existsSync(p) || readFileSync(p, 'utf8') !== tresc) { console.error(`${p} jest nieaktualny – uruchom: npm run encyklopedia:katalog`); return 1; }
  }
  console.log(`OK: haseł ${kat.hasla.length}, przypisań ${raport.podsumowanie.przypisaniaPokryte}/${raport.podsumowanie.przypisania}`);
  return 0;
}

function main(komenda) {
  if (komenda === 'katalog' || komenda === 'katalog-sprawdz') return komendaKatalog(komenda);
  const katalog = join(DANE, 'encyklopedia');
  const { bledy, hasla, indeks, mapa } = zbuduj({ katalog });
  for (const b of bledy) console.error(`${b.plik} ${b.hasloId ?? '-'} ${b.sciezka} [${b.kod}] ${b.komunikat}`);
  if (bledy.length) { console.error(`Błędy: ${bledy.length}`); return 1; }
  // format-matematyczny.json to kopia FORMAT_MATEMATYCZNY dla przeglądarki (jedno źródło prawdy: schemat.js).
  const pliki = { 'indeks.json': serializuj(indeks), 'mapa.json': serializuj(mapa), 'format-matematyczny.json': serializuj(FORMAT_MATEMATYCZNY) };
  if (komenda === 'buduj') {
    for (const [n, tresc] of Object.entries(pliki)) writeFileSync(join(katalog, n), tresc);
  } else if (komenda === 'sprawdz') {
    for (const [n, tresc] of Object.entries(pliki)) {
      const p = join(katalog, n);
      if (!existsSync(p) || readFileSync(p, 'utf8') !== tresc) { console.error(`${n} jest nieaktualny – uruchom: npm run encyklopedia:buduj`); return 1; }
    }
  } else if (komenda !== 'waliduj') { console.error('Użycie: waliduj | buduj | sprawdz'); return 2; }
  const bez = Object.values(mapa.zagadnienia).filter((l) => !l.hasla.length).length;
  console.log(`OK: haseł ${hasla.length}, zagadnień ${Object.keys(mapa.zagadnienia).length} (bez hasła: ${bez})`);
  return 0;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) process.exitCode = main(process.argv[2] ?? 'waliduj');
