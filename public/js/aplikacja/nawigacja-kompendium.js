// Historia widoków Kompendium (przycisk „← Wróć”). Każdy wpis przeglądarki dostaje w history.state numer `enc`:
// ile widoków Kompendium jest przed nim. Wpis numer 0 pamięta też, czy przed Kompendium była inna strona
// (`poprzednia`): jeśli tak, „Wróć” cofa do niej, a jeśli nie (np. link otwarty w nowej karcie) – idzie do menu przedmiotu.

export function utworzNawigacje(okno, menu) {
  const { history, location } = okno;
  let glebokosc = 0;
  let adres = location.href;
  // Przy pierwszym wejściu nie ma wpisów „w przód”, więc długość > 1 oznacza, że jest dokąd wrócić.
  let poprzednia = history.state?.poprzednia ?? history.length > 1;

  const numer = () => (typeof history.state?.enc === 'number' ? history.state.enc : null);
  const stanWpisu = () => (glebokosc === 0 ? { enc: 0, poprzednia } : { enc: glebokosc });
  const naPoczatku = () => location.hash === '' || location.hash === '#';
  const bezHasha = () => location.pathname + location.search;

  // Start strony i każde popstate (link, filtr, Wstecz/Dalej). Nowy wpis nie ma numeru; ten sam adres to zastąpienie
  // wpisu (ponowne kliknięcie bieżącego linku), więc historia się nie wydłuża.
  function zapisz() {
    const n = numer();
    if (n !== null) {
      glebokosc = n;
      poprzednia = history.state.poprzednia ?? poprzednia;
    } else {
      if (location.href !== adres) glebokosc += 1;
      history.replaceState(stanWpisu(), '');
    }
    adres = location.href;
  }

  // Szukanie na bieżąco: pierwsza litera dodaje jeden wpis, kolejne go zastępują, więc „Wróć” prowadzi do widoku
  // sprzed szukania. Powrót do adresu sprzed szukania (wyczyszczone pole) cofa ten wpis.
  // Zwraca: null (bez zmian), 'cofnij' (przyjdzie popstate) albo 'pokaz' (trzeba odświeżyć widok).
  function szukanie(hash) {
    const biezacy = location.hash || '#';
    if (hash === biezacy) return null;
    const url = hash === '#' ? bezHasha() : hash;
    const stan = history.state;
    if (stan?.szukanie) {
      if (stan.przed === hash && glebokosc > 0) { history.back(); return 'cofnij'; }
      history.replaceState(stan, '', url);
    } else {
      glebokosc += 1;
      history.pushState({ enc: glebokosc, szukanie: true, przed: biezacy }, '', url);
    }
    adres = location.href;
    return 'pokaz';
  }

  // „← Wróć”: poprzedni widok lub poprzednia strona, a bez historii – menu przedmiotu.
  function wroc() {
    if (glebokosc > 0 || poprzednia) { history.back(); return 'cofnij'; }
    location.replace(menu);
    return 'menu';
  }

  zapisz();
  return { zapisz, szukanie, wroc, naPoczatku };
}
