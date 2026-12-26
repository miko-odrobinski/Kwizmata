// Przycisk „← Wróć” w Quizie: poprzednia strona, a bez niej (np. link otwarty w nowej karcie) – menu przedmiotu.
// Wpis strony quizu pamięta w history.state (`poprzednia`), czy coś było przed nim, więc przeżywa to
// przeładowanie i powrót z Kompendium. Wpis-strażnik (patrz wyjscie.js) leży nad nim i trzeba go przeskoczyć.

export function utworzPowrot({ historia, miejsce, menu }) {
  let poprzednia = false;

  // Start strony i każde popstate. Na strażniku nic nie czytamy: długość historii obejmuje już wpis quizu.
  function zapamietaj() {
    if (historia.state?.straz) return;
    const zapisana = historia.state?.poprzednia;
    poprzednia = zapisana ?? historia.length > 1;
    if (zapisana === undefined) historia.replaceState({ poprzednia }, '');
  }

  function wroc() {
    if (poprzednia) historia.go(historia.state?.straz ? -2 : -1);
    else miejsce.replace(menu);
  }

  zapamietaj();
  return Object.freeze({ zapamietaj, wroc });
}
