// Wyjście do menu: w trakcie quizu wymaga potwierdzenia.
// Zależności są przekazywane z zewnątrz, więc moduł nie korzysta z DOM.

export function utworzWyjscie({ sesja, teraz, okno, opusc, zakonczPoCzasie }) {
  const trwa = () => sesja() !== null && !sesja().czyZakonczona();

  // Po upływie czasu quiz kończy się normalnie zamiast wyjścia.
  function uplynalCzas() {
    if (!trwa() || !sesja().czyMinal(teraz())) return false;
    zakonczPoCzasie();
    return true;
  }

  let cel; // dokąd wyjść po potwierdzeniu; bez wartości – menu przedmiotu

  return Object.freeze({
    popros(dokad) {
      if (!trwa()) opusc(dokad);
      else if (!uplynalCzas() && !okno.open) {
        cel = dokad;
        okno.showModal();
      }
    },
    zostan() {
      okno.close();
    },
    potwierdz() {
      // Zamknięte okno (np. po upływie czasu) niczego już nie potwierdza.
      if (!okno.open || uplynalCzas()) return;
      okno.close();
      opusc(cel);
    },
  });
}

// Systemowe "Wstecz": w czasie quizu nad wpisem strony leży jeden wpis-strażnik.
// "Wstecz" go zdejmuje, a popstate() wraca na niego przez forward() i pyta o wyjście.
// Nie wolno tu użyć pushState: WebView i Chrome pomijają przy "Wstecz" wpisy
// dodane bez gestu użytkownika i kolejne naciśnięcie zamknęłoby quiz.
export function utworzStraznika({ historia, trwa, naWstecz }) {
  let zdejmowanie = false;
  let powrot = false;
  const naStrazniku = () => historia.state?.straz === true;

  // Usuwa strażnika; history.back() działa asynchronicznie.
  function zwolnij() {
    if (zdejmowanie || !naStrazniku()) return;
    zdejmowanie = true;
    historia.back();
  }

  // Wywoływane tylko po kliknięciu "Rozpocznij", więc wpis ma gest użytkownika.
  function uzbroj() {
    if (zdejmowanie || powrot || naStrazniku()) return;
    // Bez tego "Wstecz" przewijałoby quiz do pozycji z chwili startu.
    historia.scrollRestoration = 'manual';
    historia.pushState({ straz: true }, '');
  }

  return Object.freeze({
    uzbroj,
    zwolnij,
    popstate() {
      if (zdejmowanie) {
        zdejmowanie = false;
        if (trwa()) uzbroj(); // nowy quiz zaczął się przed końcem zdejmowania
        return;
      }
      if (naStrazniku()) {
        // Czas mógł upłynąć, zanim forward() dotarł na miejsce.
        if (powrot && !trwa()) zwolnij();
        powrot = false;
        return;
      }
      if (!trwa()) return;
      powrot = true;
      historia.forward();
      naWstecz();
    },
  });
}
