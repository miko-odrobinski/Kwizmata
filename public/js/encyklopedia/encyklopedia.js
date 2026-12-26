// Punkt wejścia Encyklopedii: wczytuje dane, łączy kontrolki (szukanie, filtry) z adresem (#…) i widokiem.

import { wczytajPodstawy, utworzLadowarkeHasel } from './dane.js';
import { zbudujModel, odczytajStan, doHasha, znajdzKlase, znajdzDzial, filtryAktywne, ustawSlowniki, TEMATY, RODZAJE, KLASY } from './logika.js';
import { utworzWidok, nazwaKlasy, el } from './widok.js';
import { utworzRenderer } from './matematyka.js';
import { utworzNawigacje } from '../aplikacja/nawigacja-kompendium.js';

const doc = document;
const $ = (id) => doc.getElementById(id);
const korzen = $('enc-tresc');
const pobierz = (adres) => fetch(adres);

function opcje(select, pozycje, pierwsza) {
  select.textContent = '';
  select.appendChild(el(doc, 'option', { tekst: pierwsza, atr: { value: '' } }));
  for (const [wartosc, tekst] of pozycje) select.appendChild(el(doc, 'option', { tekst, atr: { value: wartosc } }));
}

async function start() {
  // Przed wczytaniem danych, żeby wpis od razu pamiętał, czy było dokąd wrócić.
  const nawigacja = utworzNawigacje(window, doc.body.dataset.menu);
  korzen.textContent = '';
  korzen.appendChild(el(doc, 'p', { klasa: 'enc-komunikat', tekst: 'Wczytywanie Kompendium…', atr: { role: 'status' } }));
  let dane;
  try {
    dane = await wczytajPodstawy(pobierz);
  } catch {
    korzen.textContent = '';
    korzen.appendChild(el(doc, 'p', { klasa: 'enc-komunikat enc-blad-ladowania', tekst: 'Nie udało się wczytać danych Kompendium (brak połączenia lub plików).', atr: { role: 'alert' } }));
    const b = el(doc, 'button', { klasa: 'enc-przycisk', tekst: 'Spróbuj ponownie', atr: { type: 'button' } });
    b.addEventListener('click', start);
    korzen.appendChild(b);
    return;
  }
  ustawSlowniki(dane.indeks);
  const model = zbudujModel(dane.program, dane.indeks, dane.mapa, dane.plan);
  const widok = utworzWidok({
    doc, model, renderer: utworzRenderer(dane.format), ladowarka: utworzLadowarkeHasel(pobierz), korzen, stanEl: $('enc-stan'),
  });

  const pole = { q: $('enc-q'), klasa: $('enc-klasa'), dzial: $('enc-dzial'), rodzaj: $('enc-rodzaj'), temat: $('enc-temat'), tylko: $('enc-tylko') };
  opcje(pole.klasa, KLASY.filter((k) => znajdzKlase(model, k)).map((k) => [String(k), nazwaKlasy(k)]), 'Wszystkie klasy');
  opcje(pole.rodzaj, Object.entries(RODZAJE).map(([k, v]) => [k, v.etykieta]), 'Wszystkie rodzaje');
  opcje(pole.temat, Object.entries(TEMATY), 'Wszystkie tematy');

  let stan;
  let uwagi = [];
  let zKontrolki = false;
  const wstecz = $('enc-wstecz');

  function synchronizuj() {
    if (doc.activeElement !== pole.q) pole.q.value = stan.q;
    pole.klasa.value = stan.klasa ? String(stan.klasa) : '';
    const dzialy = stan.klasa ? znajdzKlase(model, stan.klasa).dzialy : [];
    opcje(pole.dzial, dzialy.map((d) => [d.id, d.nazwa]), 'Wszystkie działy');
    pole.dzial.value = stan.dzial ?? '';
    pole.dzial.disabled = !stan.klasa;
    pole.rodzaj.value = stan.rodzaj ?? '';
    pole.temat.value = stan.temat ?? '';
    pole.tylko.checked = stan.tylko;
    const n = [stan.q.trim(), stan.rodzaj, stan.temat, stan.tylko, stan.klasa, stan.dzial].filter(Boolean).length;
    if ((stan.rodzaj || stan.temat || stan.tylko) && !stan.haslo && !stan.zag) $('enc-filtry').open = true;
    $('enc-filtry-opis').textContent = n ? `Filtry (aktywne: ${n})` : 'Filtry';
    $('enc-czysc').hidden = !(n || filtryAktywne(stan));
  }

  function odswiez(fokus) {
    ({ stan, uwagi } = odczytajStan(location.hash, model));
    synchronizuj();
    wstecz.disabled = false;
    doc.title = doc.body.dataset.tytul ?? 'Kompendium matematyczne – Kwizmanta';
    return widok.pokaz(stan, uwagi, { fokus, odswiez: () => odswiez(false) });
  }

  // Zmiana filtra dodaje wpis do historii („Wstecz” przywraca poprzednie filtry), fokus zostaje na kontrolce.
  const ustaw = (zmiany) => {
    const nowy = doHasha(stan, zmiany);
    if (nowy === (location.hash || '#')) return;
    zKontrolki = true;
    location.hash = nowy;
  };
  const bezWidoku = { haslo: null, zag: null };
  pole.klasa.addEventListener('change', () => ustaw({ klasa: pole.klasa.value ? Number(pole.klasa.value) : null, dzial: null, ...bezWidoku }));
  pole.dzial.addEventListener('change', () => ustaw({ dzial: pole.dzial.value || null, ...bezWidoku }));
  pole.rodzaj.addEventListener('change', () => ustaw({ rodzaj: pole.rodzaj.value || null, ...bezWidoku }));
  pole.temat.addEventListener('change', () => ustaw({ temat: pole.temat.value || null, ...bezWidoku }));
  pole.tylko.addEventListener('change', () => ustaw({ tylko: pole.tylko.checked, ...bezWidoku }));
  $('enc-czysc').addEventListener('click', () => ustaw({ q: '', rodzaj: null, temat: null, tylko: false, klasa: null, dzial: null, ...bezWidoku }));

  // Szukanie na bieżąco nie zaśmieca historii (jeden wpis na całe szukanie) i nie zabiera fokusu z pola.
  let czas = 0;
  const szukaj = () => {
    const wynik = nawigacja.szukanie(doHasha(stan, { q: pole.q.value, ...bezWidoku }));
    if (wynik === 'cofnij') zKontrolki = true;
    else if (wynik === 'pokaz') odswiez(false);
  };
  pole.q.addEventListener('input', () => { clearTimeout(czas); czas = setTimeout(szukaj, 200); });
  $('enc-formularz').addEventListener('submit', (e) => { e.preventDefault(); clearTimeout(czas); szukaj(); });

  // popstate przychodzi przy linkach, filtrach oraz Wstecz/Dalej.
  window.addEventListener('popstate', () => {
    clearTimeout(czas);
    nawigacja.zapisz();
    const f = !zKontrolki;
    zKontrolki = false;
    if (f) pole.q.blur(); // po cofnięciu pole pokazuje szukanie z tamtego widoku, także gdy miało fokus
    odswiez(f);
  });
  wstecz.addEventListener('click', () => {
    clearTimeout(czas);
    nawigacja.wroc();
  });
  // Nagłówek: początkowy widok wyboru klasy (bez filtrów i szukania).
  $('enc-poczatek').addEventListener('click', (e) => {
    clearTimeout(czas);
    pole.q.value = '';
    $('enc-filtry').open = false;
    if (nawigacja.naPoczatku()) e.preventDefault();
  });
  await odswiez(false);
  if (location.hash.includes('haslo=')) $('enc-tytul')?.focus();
}

start();
