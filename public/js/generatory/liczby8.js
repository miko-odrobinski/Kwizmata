// Klasa VIII – wieloetapowe działania na liczbach wymiernych, szacowanie i przybliżenia.

import { u, dz, formy } from './pomoc.js';
import { rodzina } from './pomoc8.js';
import { zw, naw, kwota, odp, trzyRozne, trzyLiczby } from './pomoc7.js';
import { liczba } from './zadania7.js';

const g = rodzina('liczby', 'liczby-dzialania');
const niezero = (los, min, max) => los.calkowita(min, max) * (los.liczba() < 0.5 ? -1 : 1);
const d = (q) => naw(dz(q));
const odpD = (q) => odp(dz(q), q);

// --- Wyrażenia i sytuacje wieloetapowe ---

const wyrazenia = g('wyrazenia-wymierne', 'kl6.wyrazenia-arytmetyczne', [
  ['nawiasy', 'kreska', 'temperatura'],
  ['nawiasy', 'kreska', 'temperatura', 'saldo'],
  ['nawiasy', 'kreska', 'ulamki', 'saldo'],
], (los, poziom, typ, id) => {
  // Na poziomie 1 liczby całkowite, dalej z częściami dziesiętnymi.
  const skala = poziom === 1 ? 1 : 10;
  // L1: dodatnie liczby całkowite (bez zagnieżdżonych ujemnych w nawiasach); dalej liczby z częścią dziesiętną.
  const losuj = () => (poziom === 1 ? u(los.calkowita(2, 12)) : u(niezero(los, 2, 60), skala));
  if (typ === 'nawiasy') {
    const [a, c, e] = [losuj(), losuj(), losuj()];
    const b = poziom === 1 ? u(los.calkowita(2, 6)) : u(niezero(los, 2, 6));
    const nawiasie = c.odejmij(e);
    const iloczyn = b.pomnoz(nawiasie);
    const przed = a.odejmij(iloczyn);
    const k = poziom === 3 ? los.wybierz([u(1, 2), u(2), u(1, 5), u(-1, 2), u(-2)]) : null;
    const w = k ? przed.podziel(k) : przed;
    if (nawiasie.rowny(0) || w.rowny(0)) return null;
    const rdzen = `${dz(a)} − ${d(b)} · (${dz(c)} − ${d(e)})`;
    const zle = [a.odejmij(b).pomnoz(nawiasie), a.dodaj(iloczyn), a.odejmij(b.pomnoz(c)).odejmij(e)];
    return {
      klucz: id(a, b, c, e, k),
      tresc: `Oblicz: ${k ? `[${rdzen}] : ${d(k)}` : rdzen}.`,
      poprawna: odpD(w),
      dystraktory: trzyLiczby(los, w, [...zle.map((z) => (k ? z.podziel(k) : z)), w.przeciwny()], u(1, skala), dz),
      omowienie: `Najpierw nawias: ${dz(c)} − ${d(e)} = ${dz(nawiasie)}. Potem mnożenie: ${d(b)} · ${d(nawiasie)} = ${dz(iloczyn)}. Następnie odejmowanie: ${dz(a)} − ${d(iloczyn)} = ${dz(przed)}${k ? `. Na końcu dzielenie: ${d(przed)} : ${d(k)} = ${dz(w)}` : ''}. Odpowiedź: ${dz(w)}.`,
    };
  }
  if (typ === 'kreska') {
    const mianownik = niezero(los, 2, 8);
    const e = niezero(los, 1, 9);
    const s = mianownik + e;
    // L1: wynik całkowity, L2: z połówkami, L3: z dziesiątymi.
    const w = poziom === 3 ? u(niezero(los, 11, 45), 10) : u(niezero(los, 2, 9), poziom === 1 ? 1 : 2);
    const [q, r] = [niezero(los, 2, 6), niezero(los, 2, 7)];
    const licznik = w.pomnoz(mianownik);
    const p = licznik.dodaj(q * r);
    if (s === 0 || p.rowny(0)) return null;
    // Typowe błędy, o ile dają skończone rozwinięcie dziesiętne.
    const bledy = [w.przeciwny(), p.odejmij(q).pomnoz(r).podziel(mianownik), p.dodaj(q * r).podziel(mianownik), licznik, w.dodaj(1)]
      .filter((z) => { let m = z.mianownik; for (const f of [2n, 5n]) while (m % f === 0n) m /= f; return m === 1n; });
    return {
      klucz: id(p, q, r, s, e),
      tresc: `Oblicz: (${dz(p)} − ${d(u(q))} · ${d(u(r))}) : (${d(u(s))} − ${d(u(e))}).`,
      poprawna: odpD(w),
      dystraktory: trzyRozne(los, odpD(w), bledy.map(odpD), (i) => odpD(w.dodaj(u(i + 1, 2)))),
      omowienie: `Obliczamy osobno oba nawiasy. Pierwszy: ${dz(p)} − ${d(u(q * r))} = ${dz(licznik)}. Drugi: ${d(u(s))} − ${d(u(e))} = ${dz(u(mianownik))}. Dzielimy: ${d(licznik)} : ${d(u(mianownik))} = ${dz(w)}. Odpowiedź: ${dz(w)}.`,
    };
  }
  if (typ === 'ulamki') {
    const [b, m] = los.tasuj([2, 3, 4, 6]).slice(0, 2);
    const a = u(-los.calkowita(1, b - 1), b);
    const c = u(los.calkowita(1, m - 1), m);
    const k = 12 * niezero(los, 1, 3);
    const e = u(niezero(los, 1, 19), 2);
    const suma = a.dodaj(c);
    const w = suma.pomnoz(k).odejmij(e);
    if (suma.rowny(0) || w.rowny(0)) return null;
    return {
      klucz: id(a, c, k, e),
      tresc: `Oblicz: (${naw(zw(a))} + ${zw(c)}) · ${d(u(k))} − ${naw(dz(e))}.`,
      poprawna: odp(zw(w), w),
      dystraktory: trzyLiczby(los, w, [c.odejmij(a).pomnoz(k).odejmij(e), a.pomnoz(k).dodaj(c).odejmij(e), suma.pomnoz(k).dodaj(e), w.przeciwny()], u(1, 2)),
      omowienie: `W nawiasie sprowadzamy ułamki do wspólnego mianownika: ${zw(a)} + ${zw(c)} = ${zw(suma)}. Mnożymy: ${naw(zw(suma))} · ${d(u(k))} = ${zw(suma.pomnoz(k))}. Na końcu odejmujemy ${naw(dz(e))} i otrzymujemy ${zw(w)}. Odpowiedź: ${zw(w)}.`,
    };
  }
  if (typ === 'temperatura') {
    const start = u(-los.calkowita(2, 12) * skala - (poziom === 1 ? 0 : los.calkowita(1, 9)), skala);
    const wzrost = u(los.calkowita(3 * skala, 15 * skala), skala);
    const spadek = u(los.calkowita(2 * skala, 12 * skala), skala);
    const w = start.dodaj(wzrost).odejmij(spadek);
    return liczba(los, id(start, wzrost, spadek),
      `Rano termometr wskazywał ${dz(start)}°C. Do południa temperatura wzrosła o ${dz(wzrost)}°C, a do wieczora spadła o ${dz(spadek)}°C. Jaka była temperatura wieczorem?`,
      w, '°C', [start.dodaj(wzrost).dodaj(spadek), start.przeciwny().dodaj(wzrost).odejmij(spadek), w.przeciwny(), start.dodaj(wzrost)],
      `Wzrost dodajemy, spadek odejmujemy: ${d(start)} + ${dz(wzrost)} = ${dz(start.dodaj(wzrost))}, a potem ${dz(start.dodaj(wzrost))} − ${dz(spadek)} = ${dz(w)}.`, { ujemne: true });
  }
  const debet = los.calkowita(20, 300);
  const n = los.calkowita(3, 6);
  const rata = u(los.calkowita(30, 180) * (poziom === 3 ? 5 : 10), 10);
  const rachunek = u(los.calkowita(40, 400));
  const wplaty = rata.pomnoz(n);
  const w = wplaty.odejmij(debet).odejmij(rachunek);
  return liczba(los, id(debet, n, rata, rachunek),
    `Saldo konta wynosiło −${debet} zł. Następnie ${n} razy wpłacono po ${kwota(rata)} zł i opłacono rachunek na ${kwota(rachunek)} zł. Jakie jest saldo po tych operacjach?`,
    w, 'zł', [wplaty.dodaj(debet).odejmij(rachunek), rata.odejmij(debet).odejmij(rachunek), w.przeciwny(), wplaty.odejmij(debet).dodaj(rachunek)],
    `Wpłaty: ${n} · ${kwota(rata)} = ${kwota(wplaty)} zł. Saldo: (−${debet}) + ${kwota(wplaty)} − ${kwota(rachunek)} = ${kwota(w)} zł.`, { ujemne: true });
});

// --- Szacowanie i przybliżenia ---

const RZEDY = [['jedności', 0], ['części dziesiątych', 1], ['części setnych', 2], ['części tysięcznych', 3]];

const szacowanie = g('szacowanie-i-przyblizenia', 'kl4.szacowanie', [
  ['iloczyn', 'przyblizenie', 'wystarczy'],
  ['iloczyn', 'iloraz', 'przyblizenie', 'wystarczy'],
  ['iloczyn', 'iloraz', 'przyblizenie', 'mozliwa'],
], (los, poziom, typ, id) => {
  // Liczba tuż obok "okrągłej": odchylenie 0,1–0,3.
  const obok = (n) => u(n * 10 + niezero(los, 1, 3), 10);
  if (typ === 'iloczyn' || typ === 'iloraz') {
    const a = 10 * los.calkowita(2, [6, 9, 30][poziom - 1]);
    const b = los.calkowita(4, 9);
    const mnoz = typ === 'iloczyn';
    const w = mnoz ? a * b : a;
    const dzielna = mnoz ? a : a * b;
    const [x, y] = [obok(dzielna), obok(b)];
    const opis = (n) => odp(`około ${dz(n)}`, u(n));
    return {
      klucz: id(x, y),
      tresc: `Która wartość jest najlepszym oszacowaniem ${mnoz ? 'iloczynu' : 'ilorazu'} ${dz(x)} ${mnoz ? '·' : ':'} ${dz(y)}?`,
      poprawna: opis(w),
      dystraktory: [w * 10, w / 10, w * 100].map(opis),
      omowienie: `Zaokrąglamy liczby do wygodnych: ${dz(x)} ≈ ${dz(dzielna)}, ${dz(y)} ≈ ${b}. Wtedy ${dz(dzielna)} ${mnoz ? '·' : ':'} ${b} = ${dz(w)}. Odpowiedź: około ${dz(w)}.`,
    };
  }
  if (typ === 'przyblizenie') {
    const [nazwa, miejsca] = RZEDY[los.calkowita(...[[0, 1], [1, 2], [1, 3]][poziom - 1])];
    const n = los.calkowita(10_000, 999_999);
    const krok = 10 ** (4 - miejsca);
    const reszta = n % krok;
    const gora = 2 * reszta > krok;
    const m = Math.floor(n / krok) + (gora ? 1 : 0);
    // Bez remisu i bez zera na końcu wyniku (zapis pokazuje dokładnie żądaną cyfrę).
    if (2 * reszta === krok || reszta === 0 || (miejsca > 0 && m % 10 === 0)) return null;
    const s = poziom > 1 && los.liczba() < 0.5 ? -1 : 1;
    const q = (k, p = miejsca) => u(s * k, 10 ** p);
    const x = u(s * n, 10_000);
    const w = q(m);
    const grubsze = Math.max(miejsca - 1, 0);
    const kandydaci = [q(gora ? m - 1 : m + 1), q(Math.round(n / 10 ** (4 - grubsze)), grubsze),
      q(Math.round(n / 10 ** (3 - miejsca)), miejsca + 1), q(gora ? m + 1 : m - 1)];
    return {
      klucz: id(x, miejsca),
      tresc: `Zaokrąglij liczbę ${dz(x)} do ${nazwa}.`,
      poprawna: odpD(w),
      dystraktory: trzyLiczby(los, w, kandydaci, u(1, 10 ** miejsca), dz),
      omowienie: `Patrzymy na pierwszą odrzucaną cyfrę. ${gora ? 'Jest nią 5 lub więcej, więc ostatnią zostawioną cyfrę zwiększamy o 1' : 'Jest mniejsza od 5, więc ostatnia zostawiona cyfra się nie zmienia'}${s < 0 ? ' (co do wartości bezwzględnej)' : ''}. ${dz(x)} ≈ ${dz(w)}. Odpowiedź: ${dz(w)}.`,
    };
  }
  if (typ === 'mozliwa') {
    const miejsca = los.calkowita(0, 1);
    const m = los.calkowita(21, 189);
    if (m % 10 === 0) return null;
    // Wszystko w tysięcznych.
    const pol = miejsca ? 50 : 500;
    const baza = miejsca ? m * 100 : m * 1000;
    const q = (k) => odpD(u(k, 1000));
    const dobra = q(baza + los.calkowita(-pol, pol - 1));
    const zle = [baza - pol - 1, baza + pol, baza + pol + los.calkowita(1, pol), baza - pol - los.calkowita(2, pol), baza + 2 * pol];
    const w = u(baza, 1000);
    return {
      klucz: id(miejsca, m, dobra.tekst),
      tresc: `Po zaokrągleniu do ${miejsca ? 'części dziesiątych' : 'jedności'} pewna liczba dodatnia jest równa ${dz(w)}. Która z liczb mogła to być?`,
      poprawna: dobra,
      dystraktory: trzyRozne(los, dobra, zle.map(q), null),
      omowienie: `Do ${dz(w)} zaokrąglają się liczby od ${dz(u(baza - pol, 1000))} włącznie do ${dz(u(baza + pol, 1000))} wyłącznie. W tym przedziale leży tylko ${dobra.tekst}. Odpowiedź: ${dobra.tekst}.`,
    };
  }
  const n = los.calkowita(3, 5 + poziom);
  const zlote = los.calkowita(3, 10 * poziom);
  const cena = u(zlote * 100 + los.calkowita(5, 95), 100);
  const inna = u(los.calkowita(2, 20) * 100 + los.calkowita(5, 95), 100);
  const suma = cena.pomnoz(n).dodaj(inna);
  const w = Number((suma.licznik + suma.mianownik - 1n) / suma.mianownik);
  return liczba(los, id(n, cena, inna),
    `Kupujemy ${n} ${formy(n, 'zeszyt', 'zeszyty', 'zeszytów')} po ${kwota(cena)} zł i jeden segregator za ${kwota(inna)} zł. Jaka najmniejsza kwota w pełnych złotych wystarczy na te zakupy?`,
    w, 'zł', [w - 1, n * zlote + Number(inna.licznik / inna.mianownik), w + 1, w + n],
    `Koszt: ${n} · ${kwota(cena)} + ${kwota(inna)} = ${kwota(suma)} zł. Kwotę zaokrąglamy w górę do pełnych złotych, bo ${w - 1} zł nie wystarczy.`);
});

export default [wyrazenia, szacowanie];
