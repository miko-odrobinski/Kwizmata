// Deterministyczne losowanie (mulberry32). Nie służy do celów kryptograficznych.

// FNV-1a: zamienia dowolny seed (liczbę lub napis) na 32-bitowy stan.
function skrot(tekst) {
  let h = 0x811c9dc5;
  for (let i = 0; i < tekst.length; i++) {
    h ^= tekst.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

export function utworzLosowanie(seed) {
  const uzytySeed = seed ?? Math.floor(Math.random() * 0x100000000);
  let stan = skrot(String(uzytySeed));

  // Liczba z przedziału [0, 1).
  function liczba() {
    stan = (stan + 0x6d2b79f5) >>> 0;
    let t = stan;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 0x100000000;
  }

  // Liczba całkowita z przedziału [min, max], obustronnie domkniętego.
  function calkowita(min, max) {
    if (!Number.isSafeInteger(min) || !Number.isSafeInteger(max) || min > max) {
      throw new RangeError(`Nieprawidłowy przedział: [${min}, ${max}]`);
    }
    return min + Math.floor(liczba() * (max - min + 1));
  }

  function wybierz(tablica) {
    if (tablica.length === 0) throw new RangeError('Nie można losować z pustej tablicy');
    return tablica[calkowita(0, tablica.length - 1)];
  }

  // Fisher–Yates; zwraca kopię.
  function tasuj(tablica) {
    const wynik = [...tablica];
    for (let i = wynik.length - 1; i > 0; i--) {
      const j = calkowita(0, i);
      [wynik[i], wynik[j]] = [wynik[j], wynik[i]];
    }
    return wynik;
  }

  return Object.freeze({ seed: uzytySeed, liczba, calkowita, wybierz, tasuj });
}
