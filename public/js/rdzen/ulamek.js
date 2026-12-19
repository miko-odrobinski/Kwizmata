// Dokładna arytmetyka ułamków na BigInt.
// Postać znormalizowana: skrócona, mianownik dodatni, zero jako 0/1.

function naBigInt(x) {
  if (typeof x === 'bigint') return x;
  if (Number.isSafeInteger(x)) return BigInt(x);
  throw new TypeError(`Oczekiwano liczby całkowitej, otrzymano: ${x}`);
}

function nwd(a, b) {
  if (a < 0n) a = -a;
  if (b < 0n) b = -b;
  while (b !== 0n) [a, b] = [b, a % b];
  return a;
}

export class Ulamek {
  constructor(licznik, mianownik = 1) {
    let l = naBigInt(licznik);
    let m = naBigInt(mianownik);
    if (m === 0n) throw new RangeError('Mianownik nie może być zerem');
    if (m < 0n) {
      l = -l;
      m = -m;
    }
    const d = nwd(l, m);
    this.licznik = l / d;
    this.mianownik = m / d;
    Object.freeze(this);
  }

  static z(x) {
    return x instanceof Ulamek ? x : new Ulamek(x);
  }

  // Rozpoznaje zapis: "-3", "3/4", "1 1/2", "0,5", "50%", "1 000".
  // Zwraca null, gdy napis nie jest liczbą.
  static parsuj(tekst) {
    let s = String(tekst).trim().replace(/\u2212/g, '-').replace(/\s+/g, ' ');
    let procent = false;
    if (s.endsWith('%')) {
      procent = true;
      s = s.slice(0, -1).trim();
    }
    let znak = 1n;
    if (s.startsWith('-')) {
      znak = -1n;
      s = s.slice(1).trim();
    }
    if (/^\d{1,3}( \d{3})+([.,]\d+)?$/.test(s)) s = s.replace(/ /g, '');

    let l;
    let m = 1n;
    let dopasowanie;
    if ((dopasowanie = /^(\d+)(?:[.,](\d+))?$/.exec(s))) {
      const po = dopasowanie[2] ?? '';
      l = BigInt(dopasowanie[1] + po);
      m = 10n ** BigInt(po.length);
    } else if ((dopasowanie = /^(?:(\d+) )?(\d+) ?\/ ?(\d+)$/.exec(s))) {
      m = BigInt(dopasowanie[3]);
      if (m === 0n) return null;
      l = BigInt(dopasowanie[1] ?? 0) * m + BigInt(dopasowanie[2]);
    } else {
      return null;
    }
    return new Ulamek(znak * l, procent ? m * 100n : m);
  }

  dodaj(x) {
    const b = Ulamek.z(x);
    return new Ulamek(this.licznik * b.mianownik + b.licznik * this.mianownik, this.mianownik * b.mianownik);
  }

  odejmij(x) {
    return this.dodaj(Ulamek.z(x).przeciwny());
  }

  pomnoz(x) {
    const b = Ulamek.z(x);
    return new Ulamek(this.licznik * b.licznik, this.mianownik * b.mianownik);
  }

  podziel(x) {
    const b = Ulamek.z(x);
    if (b.licznik === 0n) throw new RangeError('Dzielenie przez zero');
    return new Ulamek(this.licznik * b.mianownik, this.mianownik * b.licznik);
  }

  przeciwny() {
    return new Ulamek(-this.licznik, this.mianownik);
  }

  odwrotnosc() {
    return new Ulamek(1).podziel(this);
  }

  // -1, 0 lub 1
  porownaj(x) {
    const b = Ulamek.z(x);
    const roznica = this.licznik * b.mianownik - b.licznik * this.mianownik;
    return roznica < 0n ? -1 : roznica > 0n ? 1 : 0;
  }

  rowny(x) {
    return this.porownaj(x) === 0;
  }

  toString() {
    return this.mianownik === 1n ? `${this.licznik}` : `${this.licznik}/${this.mianownik}`;
  }
}
