// Klasa VIII – kolejne zmiany procentowe, obliczanie całości i zadania praktyczne.

import { u, dz, formy } from './pomoc.js';
import { rodzina } from './pomoc8.js';
import { kwota } from './pomoc7.js';
import { liczba, wybor } from './zadania7.js';

const g = rodzina('procenty', 'procenty-proporcje');
const czyn = (p) => u(100 + p, 100);
const opisZmiany = (p) => `${p > 0 ? 'podwyższono' : 'obniżono'} o ${Math.abs(p)}%`;
const RZECZY = ['roweru', 'biurka', 'plecaka', 'telewizora', 'namiotu'];

// --- Kolejne zmiany ---

const kolejne = g('kolejne-zmiany', 'kl6.inne-procenty', [
  ['cena', 'punkty', 'oferta'],
  ['cena', 'laczna', 'punkty', 'lokata'],
  ['cena', 'laczna', 'poczatek', 'lokata', 'oferta'],
], (los, poziom, typ, id) => {
  const zmiana = () => los.wybierz(poziom === 1 ? [10, 20, 50] : [10, 20, 25, 30, 40, 50]) * (los.liczba() < 0.5 ? -1 : 1);
  const [p, q] = [zmiana(), zmiana()];
  const rzecz = los.wybierz(RZECZY);
  const n = 200 * los.calkowita(1, 5 * poziom);
  const po1 = czyn(p).pomnoz(n);
  const po2 = po1.pomnoz(czyn(q));
  if (typ === 'cena') {
    return liczba(los, id(rzecz, n, p, q),
      `Cenę ${rzecz}, równą ${n} zł, najpierw ${opisZmiany(p)}, a potem nową cenę ${opisZmiany(q)}. Ile wynosi cena po obu zmianach?`,
      po2, 'zł', [czyn(p + q).pomnoz(n), po1, czyn(q).pomnoz(n), po2.dodaj(10)],
      `Po pierwszej zmianie: ${n} · ${dz(czyn(p))} = ${kwota(po1)} zł. Druga zmiana dotyczy nowej ceny: ${kwota(po1)} · ${dz(czyn(q))} = ${kwota(po2)} zł.`);
  }
  if (typ === 'laczna') {
    const iloczyn = czyn(p).pomnoz(czyn(q));
    const w = iloczyn.odejmij(1).pomnoz(100);
    if (w.rowny(0) || w.mianownik > 2n || p + q === 0 || w.rowny(-p - q)) return null;
    const opis = (x) => `${x.porownaj(0) > 0 ? 'wzrosła' : 'spadła'} o ${dz(x.porownaj(0) > 0 ? x : x.przeciwny())}%`;
    const poprawna = opis(w);
    const suma = u(p + q);
    return wybor(los, id(...[p, q].sort((a, b) => a - b)),
      `Cenę towaru ${opisZmiany(p)}, a potem nową cenę ${opisZmiany(q)}. Jak zmieniła się cena w porównaniu z początkową?`,
      poprawna, [opis(suma), opis(w.przeciwny()), 'nie zmieniła się', opis(suma.przeciwny())],
      `Mnożymy czynniki zmian: ${dz(czyn(p))} · ${dz(czyn(q))} = ${dz(iloczyn)}. Nowa cena to ${dz(iloczyn.pomnoz(100))}% ceny początkowej, więc cena ${poprawna}. Odpowiedź: ${poprawna}.`);
  }
  if (typ === 'poczatek') {
    if (po2.mianownik !== 1n) return null;
    return liczba(los, id(rzecz, po2, p, q),
      `Cenę ${rzecz} najpierw ${opisZmiany(p)}, a potem nową cenę ${opisZmiany(q)}. Teraz wynosi ona ${po2} zł. Ile wynosiła na początku?`,
      n, 'zł', [po2.podziel(czyn(p + q && p + q > -100 ? p + q : 10)), po2.pomnoz(czyn(-p)).pomnoz(czyn(-q)), po2.podziel(czyn(q)), n + 100],
      `Szukana cena to x. Po dwóch zmianach: x · ${dz(czyn(p))} · ${dz(czyn(q))} = ${po2}, czyli x = ${po2} : ${dz(czyn(p).pomnoz(czyn(q)))} = ${n}.`);
  }
  if (typ === 'punkty') {
    const a = los.wybierz([10, 20, 25, 40, 50]);
    const r = los.wybierz([20, 40, 60, 80]);
    const b = (a * (100 + r)) / 100;
    const pytanieProc = los.liczba() < 0.5;
    const w = pytanieProc ? r : b - a;
    const o = (x, jedn) => `o ${x}${jedn}`;
    const poprawna = o(w, pytanieProc ? '%' : ' p.p.');
    return wybor(los, id(a, b, pytanieProc),
      `Poparcie dla projektu wzrosło z ${a}% do ${b}%. O ile ${pytanieProc ? 'procent' : 'punktów procentowych'} wzrosło?`,
      poprawna, pytanieProc ? [o(b - a, '%'), o(b, '%'), o(100 + r, '%'), o(a, '%')] : [o(r, ' p.p.'), o(b, ' p.p.'), o(a + b, ' p.p.'), o(a, ' p.p.')],
      pytanieProc
        ? `Przyrost ${b} − ${a} = ${b - a} odnosimy do wartości początkowej: ${b - a} : ${a} = ${dz(u(r, 100))}, czyli ${r}%. Odpowiedź: ${poprawna}.`
        : `Punkty procentowe to zwykła różnica procentów: ${b} − ${a} = ${b - a}. Odpowiedź: ${poprawna}.`);
  }
  if (typ === 'lokata') {
    const r = los.wybierz([2, 4, 5, 10]);
    const k = 500 * los.calkowita(2, 10 * poziom);
    const rok1 = czyn(r).pomnoz(k);
    const w = rok1.pomnoz(czyn(r));
    return liczba(los, id(k, r),
      `Na dwuletnią lokatę wpłacono ${k} zł. Po każdym roku bank dopisuje odsetki w wysokości ${r}% kwoty z konta (pomijamy podatek). Ile będzie na koncie po dwóch latach?`,
      w, 'zł', [czyn(2 * r).pomnoz(k), rok1, w.odejmij(k), w.dodaj(k / 100)],
      `Po roku: ${k} · ${dz(czyn(r))} = ${kwota(rok1)} zł. W drugim roku odsetki liczymy od tej kwoty: ${kwota(rok1)} · ${dz(czyn(r))} = ${kwota(w)} zł.`);
  }
  const [a, b] = los.tasuj([10, 20, 30, 40]).slice(0, 2);
  const jedna = czyn(-(a + b)).pomnoz(n);
  const dwie = czyn(-a).pomnoz(czyn(-b)).pomnoz(n);
  const w = dwie.odejmij(jedna);
  return liczba(los, id(n, a, b),
    `Towar kosztuje ${n} zł. Sklep A obniża tę cenę raz o ${a + b}%. Sklep B obniża ją o ${a}%, a potem nową cenę o ${b}%. O ile złotych więcej zapłacimy w sklepie B?`,
    w, 'zł', [w.pomnoz(2), jedna, dwie, w.pomnoz(10)],
    `Sklep A: ${n} · ${dz(czyn(-(a + b)))} = ${kwota(jedna)} zł. Sklep B: ${n} · ${dz(czyn(-a))} · ${dz(czyn(-b))} = ${kwota(dwie)} zł. Różnica: ${kwota(dwie)} − ${kwota(jedna)} = ${kwota(w)} zł.`);
});

// --- Całość i zadania praktyczne ---

const calosc = g('calosc-i-praktyka', 'kl6.inne-procenty', [
  ['czesci', 'roznica', 'woda'],
  ['czesci', 'reszta', 'roznica', 'woda'],
  ['reszta', 'roznica', 'woda', 'sol'],
], (los, poziom, typ, id) => {
  if (typ === 'czesci') {
    const [p, q] = [5 * los.calkowita(3, 9), 5 * los.calkowita(2, 7)];
    const n = 20 * los.calkowita(3, 8 * poziom);
    const reszta = (n * (100 - p - q)) / 100;
    return liczba(los, id(p, q, reszta),
      `W szkole ${p}% uczniów dojeżdża autobusem, ${q}% rowerem, a pozostali, czyli ${reszta} ${formy(reszta, 'osoba', 'osoby', 'osób')}, chodzą pieszo. Ilu uczniów ma szkoła?`,
      n, '', [u(reszta * (100 + p + q), 100), Math.round((reszta * 100) / (100 - p)), reszta + p + q, n + 20],
      `Pieszo chodzi 100% − ${p}% − ${q}% = ${100 - p - q}% uczniów. Skoro ${100 - p - q}% to ${reszta}, to całość wynosi ${reszta} : ${dz(u(100 - p - q, 100))} = ${n}.`);
  }
  if (typ === 'reszta') {
    const [p, q] = [los.wybierz([20, 25, 40, 50, 60]), los.wybierz([10, 20, 25, 40, 50])];
    const n = 100 * los.calkowita(2, 6 * poziom);
    const po1 = (n * (100 - p)) / 100;
    const zostalo = (po1 * (100 - q)) / 100;
    if (!Number.isInteger(zostalo)) return null;
    const udzial = u((100 - p) * (100 - q), 10_000);
    return liczba(los, id(p, q, zostalo),
      `Kasia wydała ${p}% oszczędności na książki, a potem ${q}% pozostałej kwoty na bilety. Zostało jej ${zostalo} zł. Ile miała na początku?`,
      n, 'zł', [p + q < 100 ? Math.round((zostalo * 100) / (100 - p - q)) : n + 50, Math.round((zostalo * (100 + p + q)) / 100), po1, n + 100],
      `Po książkach zostało ${100 - p}% całości, a po biletach ${100 - q}% z tej reszty: ${dz(u(100 - p, 100))} · ${dz(u(100 - q, 100))} = ${dz(udzial)} całości. Zatem całość to ${zostalo} : ${dz(udzial)} = ${n} zł.`);
  }
  if (typ === 'roznica') {
    const q = 5 * los.calkowita(2, 7);
    const p = q + los.wybierz([10, 20, 25, 40]);
    const n = 20 * los.calkowita(3, 10 * poziom);
    const r = (n * (p - q)) / 100;
    return liczba(los, id(p, q, r),
      `W magazynie ${p}% wszystkich paczek to paczki małe, a ${q}% to paczki duże. Małych jest o ${r} więcej niż dużych. Ile jest wszystkich paczek?`,
      n, '', [Math.round((r * 100) / (p + q)), u(r * (100 + p - q), 100), Math.round((r * 100) / p), n + r],
      `Różnica ${p}% − ${q}% = ${p - q}% całości to ${r} ${formy(r, 'paczka', 'paczki', 'paczek')}. Całość: ${r} : ${dz(u(p - q, 100))} = ${n}.`);
  }
  if (typ === 'woda') {
    const a = los.calkowita(1, 4);
    const b = los.calkowita(1, 4);
    const [masa, dolane] = [100 * a, 100 * b];
    const w = los.calkowita(2, 4 * poziom);
    const p = (w * (a + b)) / a;
    if (!Number.isInteger(p) || p >= 60) return null;
    return liczba(los, id(masa, p, dolane),
      `Do ${masa} g roztworu soli o stężeniu ${p}% dolano ${dolane} g wody. Jakie stężenie ma nowy roztwór?`,
      w, '%', [p - w, u(p * dolane, masa + dolane), p, w + 1],
      `Soli jest ${p}% z ${masa} g, czyli ${(masa * p) / 100} g, i po dolaniu wody jej nie przybywa. Nowa masa: ${masa} + ${dolane} = ${masa + dolane} g. Stężenie: ${(masa * p) / 100} : ${masa + dolane} = ${dz(u(w, 100))} = ${w}%.`);
  }
  const m = 100 * los.calkowita(1, 8);
  const p = 5 * los.calkowita(1, 6);
  const q = p + 5 * los.calkowita(1, 6);
  const s = u(m * (q - p), 100 - q);
  if (s.mianownik !== 1n) return null;
  const woda = u(m * (100 - p), 100);
  return liczba(los, id(m, p, q),
    `Mamy ${m} g roztworu soli o stężeniu ${p}%. Ile gramów soli trzeba dosypać (i rozpuścić), aby stężenie wzrosło do ${q}%?`,
    s, 'g', [u(m * (q - p), 100), u(m * q, 100), u(m * (q - p), q), s.dodaj(10)],
    `Wody jest ${100 - p}% z ${m} g, czyli ${dz(woda)} g, i jej ilość się nie zmienia. W nowym roztworze stanowi ${100 - q}%, więc jego masa to ${dz(woda)} : ${dz(u(100 - q, 100))} = ${dz(s.dodaj(m))} g. Trzeba dosypać ${dz(s.dodaj(m))} − ${m} = ${dz(s)} g soli.`);
});

export default [kolejne, calosc];
