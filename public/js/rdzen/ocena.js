// Wspólne ocenianie. Progi są porównywane na liczbach całkowitych,
// więc procent nie jest zaokrąglany przed wystawieniem oceny.

const PROGI = [
  [100, 6],
  [95, 5],
  [85, 4],
  [70, 3],
  [50, 2],
];

export function ocenaZaWynik(punkty, maksimum) {
  if (!Number.isSafeInteger(punkty) || !Number.isSafeInteger(maksimum) || maksimum <= 0 || punkty < 0 || punkty > maksimum) {
    throw new RangeError(`Nieprawidłowy wynik: ${punkty} / ${maksimum}`);
  }
  const prog = PROGI.find(([procent]) => punkty * 100 >= procent * maksimum);
  return prog ? prog[1] : 1;
}

// "wybrane[i]" to indeks zaznaczonej odpowiedzi w pytaniu i (brak = bez odpowiedzi).
export function ocenOdpowiedzi(pytania, wybrane) {
  const poprawne = pytania.map((p, i) => wybrane[i] === p.indeksPoprawnej);
  const punkty = poprawne.filter(Boolean).length;
  return {
    punkty,
    maksimum: pytania.length,
    procent: (punkty / pytania.length) * 100,
    ocena: ocenaZaWynik(punkty, pytania.length),
    poprawne,
  };
}
