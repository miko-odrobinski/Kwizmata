// Historia widoków Kompendium (przycisk „← Wróć”). Każdy wpis przeglądarki dostaje w history.state numer `enc`:
// ile widoków Kompendium jest przed nim. „Wróć” cofa tylko przy numerze > 0, więc nie wyprowadza ze strony
// (np. po wejściu prosto z quizu) – wtedy pokazuje wybór klasy.

export function utworzNawigacje(okno) {
  const { history, location } = okno;
  let glebokosc = 0;
  let adres = location.href;

  const numer = () => (typeof history.state?.enc === 'number' ? history.state.enc : null);
  const naPoczatku = () => location.hash === '' || location.hash === '#';
  const bezHasha = () => location.pathname + location.search;

  // Start strony i każde popstate (link, filtr, Wstecz/Dalej). Nowy wpis nie ma numeru; ten sam adres to zastąpienie
  // wpisu (ponowne kliknięcie bieżącego linku), więc historia się nie wydłuża.
  function zapisz() {
    const n = numer();
    if (n !== null) glebokosc = n;
    else {
      if (location.href !== adres) glebokosc += 1;
      history.replaceState({ enc: glebokosc }, '');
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

  // „← Wróć”: poprzedni widok Kompendium, a bez historii – wybór klasy.
  function wroc() {
    if (glebokosc > 0) { history.back(); return 'cofnij'; }
    if (naPoczatku()) return null;
    history.replaceState({ enc: 0 }, '', bezHasha());
    adres = location.href;
    return 'pokaz';
  }

  zapisz();
  return { zapisz, szukanie, wroc, naPoczatku, moznaWrocic: () => glebokosc > 0 || !naPoczatku() };
}
