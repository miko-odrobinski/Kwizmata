// Klasa IV – odczytywanie danych zapisanych w tekście i cennika.

import { generator, formy, trzy, trzyZPuli, rozne, zJednostka } from './pomoc.js';

const g = (nazwa, generuj) => generator(`kl4.dane.${nazwa}`, 'dane', `kl4.${nazwa}`, generuj);

const DNI = ['poniedziałek', 'wtorek', 'środa', 'czwartek', 'piątek'];
// "Kiedy?": przyimek z biernikiem.
const W_DNIU = ['w poniedziałek', 'we wtorek', 'w środę', 'w czwartek', 'w piątek'];

const tabela = g('tabela', (los, poziom) => {
  const dni = DNI.slice(0, poziom === 1 ? 4 : 5);
  const max = [30, 90, 250][poziom - 1];
  const liczby = rozne(dni.length, () => los.calkowita(5, max));
  const dane = dni.map((d, i) => `${d} – ${liczby[i]}`).join('; ');
  const wstep = `Liczba wypożyczonych książek: ${dane}.`;
  const klucz = `kl4.tabela:${poziom}:${liczby}`;
  if (poziom === 1) {
    const rodzaj = los.wybierz(['najwięcej', 'najmniej']);
    const w = rodzaj === 'najwięcej' ? Math.max(...liczby) : Math.min(...liczby);
    const dobry = dni[liczby.indexOf(w)];
    return {
      klucz: `${klucz}:${rodzaj}`,
      tresc: `${wstep} W którym dniu wypożyczono ${rodzaj} książek?`,
      poprawna: dobry,
      dystraktory: trzyZPuli(los, dobry, dni),
      omowienie: `${rodzaj === 'najwięcej' ? 'Największa' : 'Najmniejsza'} z podanych liczb to ${w}. Obok niej stoi dzień: ${dobry}.`,
    };
  }
  if (poziom === 2) {
    const [i, j] = los.tasuj([0, 1, 2, 3, 4]).slice(0, 2).sort((x, y) => liczby[y] - liczby[x]);
    const w = liczby[i] - liczby[j];
    return {
      klucz: `${klucz}:roznica:${i}:${j}`,
      tresc: `${wstep} O ile więcej książek wypożyczono ${W_DNIU[i]} niż ${W_DNIU[j]}?`,
      poprawna: w,
      dystraktory: trzy(los, w, [liczby[i] + liczby[j], w + 10, w - 10, liczby[i]]),
      omowienie: `Odczytujemy: ${DNI[i]} – ${liczby[i]}, ${DNI[j]} – ${liczby[j]}. Odejmujemy: ${liczby[i]} − ${liczby[j]} = ${w}. Odpowiedź: ${w}.`,
    };
  }
  const w = liczby.reduce((s, x) => s + x, 0);
  let suma = liczby[0];
  const kroki = liczby.slice(1).map((x) => `${suma} + ${x} = ${(suma += x)}`);
  return {
    klucz: `${klucz}:suma`,
    tresc: `${wstep} Ile książek wypożyczono łącznie w tych pięciu dniach?`,
    poprawna: w,
    dystraktory: trzy(los, w, [w - liczby[4], w - liczby[0], w + 10, w - 10, w + 100]),
    omowienie: `Dodajemy po kolei: ${kroki.join('; ')}. Odpowiedź: ${w}.`,
  };
});

const ZESZYTY = ['zeszyt', 'zeszyty', 'zeszytów'];
const DLUGOPISY = ['długopis', 'długopisy', 'długopisów'];
const LINIJKI = ['linijkę', 'linijki', 'linijek'];
const sztuki = (n, f) => `${n} ${formy(n, ...f)}`;

const cennik = g('cennik', (los, poziom) => {
  const [zeszyt, dlugopis, linijka] = rozne(3, () => los.calkowita(2, [9, 12, 15][poziom - 1]));
  const n = los.calkowita(2, 6);
  const m = los.calkowita(2, 5);
  const wstep = `Cennik: zeszyt – ${zeszyt} zł, długopis – ${dlugopis} zł, linijka – ${linijka} zł.`;
  let pytanie;
  let w;
  let opis;
  let klucz;
  let bledne;
  if (poziom === 1) {
    pytanie = 'Ile zapłacisz za zeszyt, długopis i linijkę?';
    w = zeszyt + dlugopis + linijka;
    opis = `Dodajemy trzy ceny: ${zeszyt} + ${dlugopis} + ${linijka} = ${w}.`;
    klucz = `trzy:${zeszyt},${dlugopis},${linijka}`;
    bledne = [zeszyt + dlugopis, w + 1, w - 1, dlugopis + linijka];
  } else if (poziom === 2) {
    pytanie = `Kupujesz ${sztuki(n, ZESZYTY)} i ${sztuki(m, DLUGOPISY)}. Ile zapłacisz?`;
    w = n * zeszyt + m * dlugopis;
    opis = `Zeszyty: ${n} · ${zeszyt} = ${n * zeszyt}. Długopisy: ${m} · ${dlugopis} = ${m * dlugopis}. Razem: ${n * zeszyt} + ${m * dlugopis} = ${w}.`;
    klucz = `dwa:${zeszyt},${dlugopis}:${n},${m}`;
    bledne = [zeszyt + dlugopis, m * zeszyt + n * dlugopis, w - dlugopis, w + zeszyt];
  } else {
    const koszt = n * zeszyt + m * linijka;
    const banknot = koszt < 50 ? 50 : koszt < 100 ? 100 : 200;
    pytanie = `Kupujesz ${sztuki(n, ZESZYTY)} i ${sztuki(m, LINIJKI)}. Płacisz banknotem ${banknot} zł. Ile reszty otrzymasz?`;
    w = banknot - koszt;
    opis = `Zeszyty: ${n} · ${zeszyt} = ${n * zeszyt}. Linijki: ${m} · ${linijka} = ${m * linijka}. Koszt: ${n * zeszyt} + ${m * linijka} = ${koszt}. Reszta: ${banknot} − ${koszt} = ${w}.`;
    klucz = `reszta:${zeszyt},${linijka}:${n},${m}`;
    bledne = [koszt, banknot - zeszyt - linijka, w + 10, w - 10];
  }
  const zl = (x) => zJednostka(x, 'zł');
  return {
    klucz: `kl4.cennik:${klucz}`,
    tresc: `${wstep} ${pytanie}`,
    poprawna: zl(w),
    dystraktory: trzy(los, w, bledne, zl),
    omowienie: `${opis} Odpowiedź: ${w} zł.`,
  };
});

export default [tabela, cennik];
