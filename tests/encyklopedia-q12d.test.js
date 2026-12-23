// Q12d: katalog planowanych haseł Encyklopedii – kompletność, spójność z program.json i schematem Q12a, determinizm.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { zbudujKatalog, raportMarkdown } from '../narzedzia/encyklopedia/katalog.js';
import { KATALOG } from '../narzedzia/encyklopedia/katalog-zrodlo.js';
import { serializuj } from '../narzedzia/encyklopedia/generator.js';
import { KLASY, TEMATY, TYPY, RE_ID } from '../narzedzia/encyklopedia/schemat.js';
import { przypisaniaProgramu, zagadnieniaProgramu, kodyWymagan } from '../narzedzia/encyklopedia/program.js';

const wczytaj = (sciezka) => readFileSync(new URL(sciezka, import.meta.url), 'utf8');
const program = JSON.parse(wczytaj('../public/data/program.json'));
const wynik = zbudujKatalog(program);

test('katalog buduje się bez błędów', () => {
  assert.deepEqual(wynik.bledy, []);
});

test('354 przypisania i 129 unikalnych zagadnień są pokryte', () => {
  const przyp = przypisaniaProgramu(program);
  assert.equal(przyp.length, 354);
  assert.equal(zagadnieniaProgramu(program).size, 129);
  for (const p of przyp) {
    const hasla = wynik.katalog.hasla.filter((h) => h.zagadnienia.includes(p.id) && h.klasy.includes(p.klasa));
    assert.equal(hasla.length, 1, `${p.id} w klasie ${p.klasa}`);
  }
  assert.equal(wynik.raport.podsumowanie.przypisaniaPokryte, 354);
  assert.deepEqual(wynik.raport.brakujace.zagadnieniaBezHasla, []);
  assert.deepEqual(wynik.raport.duplikaty.zagadnieniaWWieluHaslach, []);
});

test('hasła zgodne ze schematem Q12a: id, temat, typ, klasy, wymagania', () => {
  const kody = kodyWymagan(program);
  const ids = new Set();
  for (const h of wynik.katalog.hasla) {
    assert.match(h.id, RE_ID);
    assert.equal(h.id.split('.')[0], h.temat);
    assert.ok(TEMATY.includes(h.temat) && TYPY.includes(h.typ), h.id);
    assert.ok(h.klasy.length && h.klasy.every((k) => KLASY.includes(k)), h.id);
    assert.ok(!ids.has(h.id), `duplikat ${h.id}`); ids.add(h.id);
    assert.ok(h.wymaganiaPodstawy.every((r) => kody.has(r)), h.id);
    assert.ok(h.sekcje.includes('definicja') && h.sekcje.includes('przyklady') && h.sekcje.includes('typowe-bledy'), h.id);
  }
  assert.equal(ids.size, wynik.katalog.hasla.length);
});

test('prerekwizyty i powiązania: brak osieroconych i cykli, powiązania symetryczne', () => {
  const poId = new Map(wynik.katalog.hasla.map((h) => [h.id, h]));
  for (const h of poId.values()) {
    for (const r of [...h.prerekwizyty, ...h.powiazane]) assert.ok(poId.has(r), `${h.id} → ${r}`);
    for (const r of h.powiazane) assert.ok(poId.get(r).powiazane.includes(h.id), `${h.id} ↔ ${r}`);
  }
  assert.deepEqual(wynik.raport.osierocone, []);
  assert.deepEqual(wynik.raport.niezgodnosci.prerekwizytPozniejszegoEtapu, []);
});

test('kolejność tworzenia: klasy IV → VIII, prerekwizyty przed hasłami zależnymi', () => {
  const kolejnosc = wynik.raport.kolejnoscTworzenia.flatMap((e) => e.hasla);
  assert.deepEqual(wynik.raport.kolejnoscTworzenia.map((e) => e.etap), [4, 5, 6, 7, 8]);
  assert.equal(kolejnosc.length, wynik.katalog.hasla.length);
  const pozycja = new Map(kolejnosc.map((id, i) => [id, i]));
  for (const h of wynik.katalog.hasla) for (const r of h.prerekwizyty) assert.ok(pozycja.get(r) < pozycja.get(h.id), `${r} przed ${h.id}`);
  const etapy = kolejnosc.map((id) => wynik.katalog.hasla.find((h) => h.id === id).etap);
  assert.deepEqual(etapy, [...etapy].sort((a, b) => a - b));
});

test('planowane wymagania są oznaczone osobno i nie mieszają się z aktywnymi', () => {
  const planowane = wynik.katalog.hasla.flatMap((h) => h.planowane.map((p) => p.zagadnienie)).sort();
  assert.deepEqual(planowane, ['kl4.proste', 'kl6.mierzenie-katow', 'kl6.punkty-i-odcinki', 'kl6.zadania-wieloetapowe', 'kl7.uklad-punkty']);
  for (const h of wynik.katalog.hasla) {
    const aktywne = new Set([...h.wymagania.pp2026, ...h.wymagania.pp2017]);
    for (const r of [...h.wymaganiaPlanowane.pp2026, ...h.wymaganiaPlanowane.pp2017]) assert.ok(!aktywne.has(r), `${h.id} ${r}`);
  }
});

test('wykrywa błędy: duplikat, luka, osierocone odwołanie, cykl, nieznane zagadnienie', () => {
  const kopia = (zmien) => zbudujKatalog(program, zmien(KATALOG.map((w) => [...w.slice(0, 4), { ...w[4] }])));
  const kody = (r) => new Set(r.bledy.map((b) => b.kod));
  assert.ok(kody(kopia((k) => [...k, k[0]])).has('duplikat-id'));
  assert.ok(kody(kopia((k) => k.slice(1))).has('luka'));
  assert.ok(kody(kopia((k) => { k[1][4].pre = ['liczby.nie-ma']; return k; })).has('osierocone'));
  assert.ok(kody(kopia((k) => { k[0][4].pre = ['liczby.porownywanie']; return k; })).has('cykl'));
  assert.ok(kody(kopia((k) => { k[0][3] = [...k[0][3], 'kl9.nie-ma']; return k; })).has('osierocone'));
  assert.ok(kody(kopia((k) => { k[0][3] = [...k[0][3], k[1][3][0]]; return k; })).has('duplikat-zagadnienia'));
});

test('generator jest deterministyczny', () => {
  const drugi = zbudujKatalog(program);
  assert.equal(serializuj(drugi.katalog), serializuj(wynik.katalog));
  assert.equal(serializuj(drugi.raport), serializuj(wynik.raport));
  assert.equal(raportMarkdown(drugi.raport), raportMarkdown(wynik.raport));
});

test('zapisane pliki katalogu i raportu są aktualne', () => {
  assert.equal(wczytaj('../narzedzia/encyklopedia/katalog/katalog.json'), serializuj(wynik.katalog));
  assert.equal(wczytaj('../narzedzia/encyklopedia/katalog/raport.json'), serializuj(wynik.raport));
  assert.equal(wczytaj('../narzedzia/encyklopedia/katalog/RAPORT.md'), raportMarkdown(wynik.raport));
});
