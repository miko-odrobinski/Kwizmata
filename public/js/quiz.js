// Interfejs quizu: konfiguracja → (informacja o brakach) → quiz → wyniki.
// Stan i wyniki istnieją tylko w pamięci strony.

import { ocenOdpowiedzi } from './rdzen/ocena.js';
import {
  LICZBY_PYTAN, dzialyDoWyboru, przygotujQuiz, utworzSesje, formatCzasu, formatProcentu, naTex, zlaczJednostki, podzielTex,
} from './aplikacja/logika.js';
import { utworzWyjscie, utworzStraznika } from './aplikacja/wyjscie.js';
import { utworzPowrot } from './aplikacja/powrot.js';
import { pozycjeZagadnien } from './encyklopedia/powiazania.js';
import { czesciRysunku, odpowiedzLiterowa } from './generatory/rysunki.js';

const LITERY = ['A', 'B', 'C', 'D'];
const $ = (id) => document.getElementById(id);

// Strona innego przedmiotu (body data-przedmiot, data-menu) korzysta z tego samego quizu; bez atrybutów to matematyka.
const MENU = document.body.dataset.menu ?? 'matematyka.html';
// Wybór przedmiotów leży obok menu przedmiotu.
const MENU_GLOWNE = MENU.replace(/[^/]*$/, 'index.html');
const WSTECZ = 'wstecz'; // cel wyjścia „← Wróć”: poprzednia strona zamiast adresu
let przedmiot; // undefined = matematyka (domyślne argumenty logiki)
let rysunkiPytania; // inny przedmiot podaje własne rysunki
let program = null;
let encyklopedia = null; // { mapa, indeks } – opcjonalne: bez nich quiz działa jak dotąd, tylko bez linków
let pytania = [];
let sesja = null;
let zegar = null;
let wyjscie = null;
let powrot = null;

const quizTrwa = () => sesja !== null && !sesja.czyZakonczona();

const straznik = utworzStraznika({
  historia: history,
  trwa: quizTrwa,
  naWstecz: () => {
    if ($('potwierdzenie').open) $('potwierdzenie').close();
    wyjscie.popros();
  },
});

function element(znacznik, klasa, tekst) {
  const e = document.createElement(znacznik);
  if (klasa) e.className = klasa;
  if (tekst !== undefined) e.textContent = tekst;
  return e;
}

// Nawias, interpunkcja i krótkie działanie zostają w jednym wierszu ze wzorem.
function wstawTex(e, tex) {
  e.replaceChildren(...podzielTex(tex).map((c, i) => (i % 2 ? element('span', 'razem', c) : c)));
}

// Element z treścią matematyczną. Do czasu załadowania MathJax widać zapis "3/4".
function wzor(znacznik, klasa, surowy) {
  const tekst = zlaczJednostki(surowy);
  const e = element(znacznik, klasa, tekst);
  if (naTex(tekst) !== tekst) e.dataset.wzor = tekst;
  return e;
}

function skladajWzory() {
  if (!window.MathJax?.typesetPromise) return;
  const elementy = [...document.querySelectorAll('[data-wzor]')];
  for (const e of elementy) {
    wstawTex(e, naTex(e.dataset.wzor));
    delete e.dataset.wzor;
  }
  if (elementy.length) window.MathJax.typesetPromise(elementy).catch((b) => console.error(b));
}

function pokazEkran(nazwa) {
  for (const ekran of ['konfiguracja', 'braki', 'quiz']) $(`ekran-${ekran}`).hidden = ekran !== nazwa;
  window.scrollTo(0, 0);
}

// --- Konfiguracja ---

const wybranaKlasa = () => Number(document.querySelector('input[name="klasa"]:checked').value);
const wybranyPoziom = () => Number(document.querySelector('input[name="poziom"]:checked').value);
const polaDzialow = () => [...document.querySelectorAll('input[name="dzial"]')];

function odswiezWszystkie() {
  const pola = polaDzialow();
  const zaznaczone = pola.filter((p) => p.checked).length;
  $('wszystkie').checked = zaznaczone === pola.length;
  $('wszystkie').indeterminate = zaznaczone > 0 && zaznaczone < pola.length;
  $('blad').textContent = '';
}

function pokazDzialy() {
  if (!program) return; // poziom można wybrać, zanim program się wczyta
  const poprzednie = new Map(polaDzialow().map((p) => [p.value, p.checked]));
  $('dzialy').replaceChildren(
    ...dzialyDoWyboru(program, wybranyPoziom(), wybranaKlasa(), przedmiot).map((d) => {
      const pole = element('div', 'dzial');
      const etykieta = element('label', 'wybor');
      const input = element('input');
      input.type = 'checkbox';
      input.name = 'dzial';
      input.value = d.id;
      input.checked = poprzednie.get(d.id) ?? true;
      input.addEventListener('change', odswiezWszystkie);
      etykieta.append(input, element('span', '', d.nazwa));
      const szczegoly = element('details');
      szczegoly.append(element('summary', '', `Zagadnienia (${d.zagadnienia.length})`));
      // Zagadnienie z gotowym hasłem Kompendium jest jednym linkiem z samą nazwą; bez hasła – zwykły tekst.
      const lista = element('ul', 'zagadnienia');
      const pozycje = encyklopedia
        ? pozycjeZagadnien(encyklopedia.mapa, encyklopedia.indeks, wybranaKlasa(), d)
        : d.zagadnienia.map((nazwa) => ({ nazwa, href: null }));
      for (const p of pozycje) {
        const li = element('li', 'zagadnienie');
        if (p.href) {
          const a = element('a', 'zagadnienie-link', p.nazwa);
          a.href = p.href;
          li.append(a);
        } else {
          li.append(element('span', 'zagadnienie-nazwa', p.nazwa));
        }
        lista.append(li);
      }
      szczegoly.append(lista);
      pole.append(etykieta, szczegoly);
      return pole;
    }),
  );
  odswiezWszystkie();
}

// Działy obu klas mają częściowo te same identyfikatory, więc po zmianie klasy
// lista powstaje od nowa, bez przenoszenia zaznaczeń.
function zmienKlase() {
  if (!program) return;
  $('dzialy').replaceChildren();
  pokazDzialy();
}

function generuj(zdarzenie) {
  zdarzenie.preventDefault();
  const dzialy = polaDzialow().filter((p) => p.checked).map((p) => p.value);
  const liczba = Number(document.querySelector('input[name="liczba"]:checked').value);
  if (dzialy.length === 0) {
    $('blad').textContent = 'Wybierz co najmniej jeden dział.';
    return;
  }

  let wynik;
  try {
    wynik = przygotujQuiz(program, {
      dzialy, liczba, poziom: wybranyPoziom(), klasa: wybranaKlasa(),
    }, undefined, przedmiot);
  } catch (blad) {
    console.error(blad);
    $('blad').textContent = 'Nie udało się przygotować pytań. Spróbuj ponownie.';
    return;
  }

  pytania = wynik.pytania;
  if (wynik.kompletny) {
    rozpocznij();
    return;
  }
  $('braki-opis').textContent = pytania.length
    ? `Udało się przygotować tylko ${pytania.length} z ${liczba} pytań dla wybranych działów i poziomu.`
    : 'Dla wybranych działów i poziomu nie udało się przygotować żadnego pytania.';
  $('rozpocznij-mimo').hidden = pytania.length === 0;
  $('rozpocznij-mimo').textContent = `Rozpocznij z liczbą pytań: ${pytania.length}`;
  pokazEkran('braki');
}

// --- Quiz ---

function kartaPytania(pytanie, i) {
  const karta = element('fieldset', 'question');
  karta.id = `pytanie-${i}`;
  karta.append(element('legend', '', `Pytanie ${i + 1} z ${pytania.length}`), wzor('p', 'tresc', pytanie.tresc));
  karta.append(...(rysunkiPytania ? rysunkiPytania(pytanie, element) : czesciRysunku(pytanie, element)));
  pytanie.odpowiedzi.forEach((odpowiedz, j) => {
    const etykieta = element('label', 'wybor option-line');
    const input = element('input');
    input.type = 'radio';
    input.name = `odp-${i}`;
    input.value = String(j);
    input.autocomplete = 'off';
    etykieta.append(input, element('strong', 'litera', LITERY[j]),
      odpowiedzLiterowa(pytanie.klucz, odpowiedz, element) ?? wzor('span', '', odpowiedz));
    karta.append(etykieta);
  });
  return karta;
}

const wybraneOdpowiedzi = () => pytania.map((_, i) => {
  const zaznaczone = document.querySelector(`input[name="odp-${i}"]:checked`);
  return zaznaczone ? Number(zaznaczone.value) : undefined;
});

function odswiezPostep() {
  const liczba = wybraneOdpowiedzi().filter((w) => w !== undefined).length;
  $('postep').textContent = `Odpowiedziano: ${liczba} / ${pytania.length}`;
  $('linia-postepu').style.transform = `scaleX(${liczba / pytania.length})`;
}

function tik() {
  if (!sesja || sesja.czyZakonczona()) return;
  const teraz = Date.now();
  $('time-left').textContent = `Czas: ${formatCzasu(sesja.pozostalo(teraz), Math.ceil)}`;
  $('time-left').classList.toggle('malo', sesja.pozostalo(teraz) <= 60_000);
  if (sesja.czyMinal(teraz)) zakoncz();
}

const ostrzezPrzedWyjsciem = (e) => {
  e.preventDefault();
  e.returnValue = '';
};

function rozpocznij() {
  if (pytania.length === 0) return;
  sesja = utworzSesje(pytania.length, Date.now());
  $('quiz-form').replaceChildren(...pytania.map(kartaPytania));
  $('result').replaceChildren();
  $('pasek').hidden = false;
  $('send-button').hidden = false;
  $('send-button').disabled = false;
  $('nowy-quiz').hidden = true;
  $('nowy-quiz-gora').hidden = true;
  pokazEkran('quiz');
  straznik.uzbroj();
  odswiezPostep();
  tik();
  clearInterval(zegar);
  zegar = setInterval(tik, 250);
  window.addEventListener('beforeunload', ostrzezPrzedWyjsciem);
  skladajWzory();
}

function poprosOZakonczenie() {
  if (!sesja || sesja.czyZakonczona()) return;
  if (sesja.czyMinal(Date.now())) {
    zakoncz();
    return;
  }
  const bez = wybraneOdpowiedzi().filter((w) => w === undefined).length;
  $('potwierdz-opis').textContent = bez
    ? `Pytania bez odpowiedzi: ${bez}. Po zakończeniu nie można zmienić odpowiedzi.`
    : 'Po zakończeniu nie można zmienić odpowiedzi.';
  if (!$('potwierdzenie').open) $('potwierdzenie').showModal();
}

// --- Wyniki ---

function opisz(karta, pytanie, wybrana, dobrze) {
  karta.querySelectorAll('input').forEach((input, j) => {
    input.disabled = true;
    const etykieta = input.parentElement;
    if (j === pytanie.indeksPoprawnej) {
      etykieta.classList.add('poprawna');
      etykieta.append(element('em', 'znacznik', '✓ Poprawna odpowiedź'));
    } else if (j === wybrana) {
      etykieta.classList.add('bledna');
      etykieta.append(element('em', 'znacznik', '✕ Twoja odpowiedź'));
    }
  });
  const ocena = dobrze ? '✓ Dobrze' : wybrana === undefined ? '— Brak odpowiedzi' : '✕ Błąd';
  const omowienie = element('div', 'omowienie');
  omowienie.append(
    wzor('p', '', `Poprawna odpowiedź: ${LITERY[pytanie.indeksPoprawnej]}) ${pytanie.odpowiedzi[pytanie.indeksPoprawnej]}`),
    wzor('p', '', pytanie.omowienie),
  );
  karta.append(element('p', `plakietka ${dobrze ? 'correct' : 'incorrect'}`, ocena), omowienie);
}

function zakoncz() {
  const koniec = sesja?.zakoncz(Date.now());
  if (!koniec) return;
  clearInterval(zegar);
  window.removeEventListener('beforeunload', ostrzezPrzedWyjsciem);
  straznik.zwolnij();
  for (const id of ['potwierdzenie', 'wyjscie']) if ($(id).open) $(id).close();

  const wybrane = wybraneOdpowiedzi();
  const wynik = ocenOdpowiedzi(pytania, wybrane);
  pytania.forEach((p, i) => opisz($(`pytanie-${i}`), p, wybrane[i], wynik.poprawne[i]));

  $('pasek').hidden = true;
  $('send-button').hidden = true;
  $('send-button').disabled = true;
  $('nowy-quiz').hidden = false;
  $('nowy-quiz-gora').hidden = false;
  const ocena = element('p', 'ocena');
  ocena.append(element('small', '', 'Ocena'), element('strong', '', String(wynik.ocena)));
  const karta = element('div', 'panel karta-wyniku');
  karta.append(
    element('h2', '', koniec.poCzasie ? '⏰ Czas minął! Quiz został zakończony.' : 'Quiz zakończony'),
    ocena,
    element('p', 'punkty', `Punkty: ${wynik.punkty} / ${wynik.maksimum} (${formatProcentu(wynik.punkty, wynik.maksimum)})`),
    element('p', '', `Czas rozwiązania: ${formatCzasu(koniec.czas)}`),
  );
  $('result').replaceChildren(karta);
  skladajWzory();
  $('result').scrollIntoView();
}

function nowyQuiz() {
  sesja = null;
  pytania = [];
  $('quiz-form').replaceChildren();
  $('result').replaceChildren();
  pokazEkran('konfiguracja');
}

// --- Wyjście do menu ---

function opuscQuiz(cel = MENU) {
  // Sesja kończy się bez oceniania; stan jest czyszczony także na wypadek
  // powrotu przyciskiem "wstecz" (strona może wrócić z pamięci przeglądarki).
  sesja?.zakoncz(Date.now());
  clearInterval(zegar);
  window.removeEventListener('beforeunload', ostrzezPrzedWyjsciem);
  nowyQuiz();
  if (cel === WSTECZ) {
    powrot.wroc();
    return;
  }
  // Menu zastępuje wpis-strażnika, więc nie zostaje on w historii.
  if (history.state?.straz) location.replace(cel);
  else location.href = cel;
}

// „← Wróć”: w trakcie quizu po potwierdzeniu, z ekranu braków do konfiguracji, poza tym jak systemowe Wstecz.
function wstecz() {
  if (quizTrwa()) wyjscie.popros(WSTECZ);
  else if (sesja === null && !$('ekran-braki').hidden) pokazEkran('konfiguracja');
  else powrot.wroc();
}

// --- Start ---

async function uruchom() {
  wyjscie = utworzWyjscie({
    sesja: () => sesja,
    teraz: () => Date.now(),
    okno: $('wyjscie'),
    opusc: opuscQuiz,
    zakonczPoCzasie: zakoncz,
  });
  document.querySelectorAll('.do-menu').forEach((p) => p.addEventListener('click', () => wyjscie.popros(MENU_GLOWNE)));
  powrot = utworzPowrot({ historia: history, miejsce: location, menu: MENU });
  $('quiz-wstecz').addEventListener('click', wstecz);
  $('zostan').addEventListener('click', wyjscie.zostan);
  $('opusc').addEventListener('click', wyjscie.potwierdz);
  window.addEventListener('popstate', () => {
    powrot.zapamietaj();
    straznik.popstate();
  });
  straznik.zwolnij(); // strażnik osierocony po przeładowaniu strony
  $('konfiguracja').addEventListener('submit', generuj);
  $('wszystkie').addEventListener('change', (e) => {
    polaDzialow().forEach((p) => { p.checked = e.target.checked; });
    odswiezWszystkie();
  });
  document.querySelectorAll('input[name="klasa"]').forEach((p) => p.addEventListener('change', zmienKlase));
  document.querySelectorAll('input[name="poziom"]').forEach((p) => p.addEventListener('change', pokazDzialy));
  $('rozpocznij-mimo').addEventListener('click', rozpocznij);
  $('wroc').addEventListener('click', () => pokazEkran('konfiguracja'));

  $('quiz-form').addEventListener('submit', (e) => e.preventDefault());
  // Odpowiedź po upływie czasu (np. po wybudzeniu telefonu) nie jest przyjmowana.
  $('quiz-form').addEventListener('click', (e) => {
    if (!sesja || sesja.czyZakonczona() || !sesja.czyMinal(Date.now())) return;
    e.preventDefault();
    setTimeout(tik);
  }, true);
  $('quiz-form').addEventListener('change', odswiezPostep);
  $('send-button').addEventListener('click', poprosOZakonczenie);
  $('potwierdz-tak').addEventListener('click', zakoncz);
  $('potwierdz-nie').addEventListener('click', () => $('potwierdzenie').close());
  $('nowy-quiz').addEventListener('click', nowyQuiz);
  $('nowy-quiz-gora').addEventListener('click', nowyQuiz);
  document.addEventListener('visibilitychange', tik);
  window.addEventListener('pageshow', tik);
  // Skrypt MathJax ładuje się asynchronicznie i może być gotowy po quizie.
  $('MathJax-script')?.addEventListener('load', () => window.MathJax.startup.promise.then(skladajWzory));

  try {
    const nazwa = document.body.dataset.przedmiot;
    if (nazwa === 'fizyka' || nazwa === 'chemia') {
      const modul = await import(`../${nazwa}/js/przedmiot.js`);
      przedmiot = modul[nazwa.toUpperCase()];
      rysunkiPytania = modul.czesciRysunku;
    }
    const odpowiedz = await fetch('data/program.json');
    if (!odpowiedz.ok) throw new Error(`HTTP ${odpowiedz.status}`);
    program = await odpowiedz.json();
    pokazDzialy();
    $('generuj').disabled = false;
    // Mapa i indeks Encyklopedii ładują się po programie; błąd nie psuje quizu.
    try {
      const [m, i] = await Promise.all(['mapa', 'indeks'].map((n) => fetch(`data/encyklopedia/${n}.json`).then((o) => { if (!o.ok) throw new Error(n); return o.json(); })));
      encyklopedia = { mapa: m, indeks: i };
      pokazDzialy();
    } catch { encyklopedia = null; }
  } catch (blad) {
    console.error(blad);
    $('blad').textContent = 'Nie udało się wczytać programu. Odśwież stronę.';
  }
}

document.querySelector('#liczby').replaceChildren(
  ...LICZBY_PYTAN.map((n, i) => {
    const etykieta = element('label', 'wybor');
    const input = element('input');
    input.type = 'radio';
    input.name = 'liczba';
    input.value = String(n);
    input.checked = i === 0;
    etykieta.append(input, element('span', '', String(n)));
    return etykieta;
  }),
);

uruchom();
