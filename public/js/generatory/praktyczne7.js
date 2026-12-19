// Klasa VII – wieloetapowe zadania praktyczne łączące procenty, algebrę,
// geometrię i dane.

import { u, dz, rozne, formy } from './pomoc.js';
import { rodzina, liczba } from './zadania7.js';
import { kwota as zl } from './pomoc7.js';

const g = rodzina('kl7.praktyczne', 'praktyczne');
const wGore = (a, b) => Math.ceil(a / b);

const zadania = g('zadania-praktyczne', 'kl6.zadania-wieloetapowe', [
  ['reszta', 'ogrodzenie', 'zuzycie'],
  ['malowanie', 'dwie-zmiany', 'trawnik', 'rampa'],
  ['abonament', 'plytki', 'zagiel', 'budzet'],
], (los, poziom, typ, id) => {
  if (typ === 'reszta') {
    const n = los.calkowita(3, 8);
    const cena = 10 * los.calkowita(1, 6);
    const p = los.wybierz([10, 20, 30, 50]);
    const koszt = n * cena * (100 - p) / 100;
    const banknot = koszt < 100 ? 100 : koszt < 200 ? 200 : 500;
    return liczba(los, id(n, cena, p), `Kupiono ${n} ${formy(n, 'jednakowy zeszyt', 'jednakowe zeszyty', 'jednakowych zeszytów')} w twardej oprawie po ${cena} zł i otrzymano rabat ${p}% od całego rachunku. Zapłacono banknotem ${banknot} zł. Ile wyniosła reszta?`, banknot - koszt, 'zł',
      [koszt, banknot - n * cena, banknot - (n * cena - p), banknot - n * cena * p / 100],
      `Przed rabatem: ${n} · ${cena} = ${n * cena} zł. Po rabacie płacimy ${100 - p}%: ${n * cena} · ${100 - p} : 100 = ${koszt} zł. Reszta: ${banknot} − ${koszt} = ${banknot - koszt} zł.`);
  }
  if (typ === 'ogrodzenie') {
    const a = los.calkowita(12, 40);
    const b = los.calkowita(8, 30);
    const brama = los.calkowita(2, 5);
    const cena = los.calkowita(20, 90);
    const dl = 2 * (a + b) - brama;
    return liczba(los, id(a, b, brama, cena), `Prostokątną działkę ${a} m × ${b} m trzeba ogrodzić, zostawiając ${brama} m na bramę. Metr siatki kosztuje ${cena} zł. Ile kosztuje cała siatka?`, dl * cena, 'zł',
      [2 * (a + b) * cena, a * b * cena, (a + b - brama) * cena, (2 * (a + b) + brama) * cena],
      `Długość siatki: 2 · (${a} + ${b}) − ${brama} = ${dl} m. Koszt: ${dl} · ${cena} = ${dl * cena} zł.`);
  }
  if (typ === 'zuzycie') {
    const t = rozne(4, () => los.calkowita(6, 20));
    t[3] += (4 - (t.reduce((x, y) => x + y) % 4)) % 4;
    const s = t.reduce((x, y) => x + y) / 4;
    const cena = los.calkowita(2, 9);
    return liczba(los, id(...t, cena), `Dzienne zużycie wody w litrach na podlewanie przez cztery dni: ${t.join(', ')}. Przyjmij, że przez 30 dni średnie zużycie będzie takie samo, a 10 litrów kosztuje ${cena} gr. Ile groszy będzie kosztować woda przez 30 dni?`, s * 3 * cena, 'gr',
      [s * 30 * cena, s * cena, t.reduce((x, y) => x + y) * 3 * cena, s * 3],
      `Średnio dziennie: ${t.join(' + ')} = ${4 * s}, ${4 * s} : 4 = ${s} l. Przez 30 dni: ${30 * s} l, czyli ${3 * s} ${formy(3 * s, 'porcja', 'porcje', 'porcji')} po 10 l. Koszt: ${3 * s} · ${cena} = ${3 * s * cena} gr.`);
  }
  if (typ === 'malowanie') {
    const dl = los.calkowita(4, 12);
    const h = los.wybierz([3, 4]);
    const okna = los.calkowita(2, 5);
    const wydajnosc = los.calkowita(5, 12);
    const pole = 2 * dl * h - okna;
    const puszki = wGore(pole * 2, wydajnosc);
    return liczba(los, id(dl, h, okna, wydajnosc), `Dwie ściany o wymiarach ${dl} m × ${h} m mają być pomalowane dwukrotnie. Okna o łącznej powierzchni ${okna} m² nie są malowane. Jedna puszka wystarcza na ${wydajnosc} m² jednej warstwy. Ile puszek trzeba kupić?`, puszki, '',
      [wGore(pole, wydajnosc), wGore(4 * dl * h, wydajnosc) + 1, puszki - 1, wGore(dl * h * 2 - okna, wydajnosc) + 1],
      `Do pomalowania: 2 · ${dl} · ${h} − ${okna} = ${pole} m², dwie warstwy: ${2 * pole} m². Puszek: ${2 * pole} : ${wydajnosc}, zaokrąglone w górę do ${puszki}.`);
  }
  if (typ === 'dwie-zmiany') {
    const cena = 100 * los.calkowita(2, 30);
    const p = los.wybierz([10, 20, 25, 30, 40]);
    const q = los.wybierz([10, 20, 30, 50]);
    const po = cena * (100 + p) / 100;
    const w = u(po * (100 - q), 100);
    const ile = los.calkowita(2, 5);
    return liczba(los, id(cena, p, q, ile), `Rower kosztował ${cena} zł. Cenę podniesiono o ${p}%, a potem nową cenę obniżono o ${q}%. Ile zapłaci wypożyczalnia za ${ile} ${formy(ile, 'taki rower', 'takie rowery', 'takich rowerów')} po obu zmianach?`, w.pomnoz(ile), 'zł',
      [u(ile * cena * (100 + p - q), 100), ile * cena, ile * po, w],
      `Po podwyżce: ${cena} · ${100 + p} : 100 = ${po} zł. Po obniżce: ${po} · ${100 - q} : 100 = ${zl(w)} zł. Razem: ${ile} · ${zl(w)} = ${zl(w.pomnoz(ile))} zł.`);
  }
  if (typ === 'trawnik') {
    const a = 10 * los.calkowita(1, 4);
    const b = 2 * los.calkowita(3, 12);
    const p = los.wybierz([10, 20, 30, 40]);
    const paczka = los.wybierz([15, 20, 25, 50]);
    const trawa = a * b * (100 - p) / 100;
    return liczba(los, id(a, b, p, paczka), `Ogród ma kształt prostokąta ${a} m × ${b} m. Kwiaty zajmują ${p}% jego powierzchni, a resztę trzeba obsiać trawą. Paczka nasion wystarcza na ${paczka} m². Ile paczek trzeba kupić?`, wGore(trawa, paczka), '',
      [wGore(a * b, paczka), wGore(a * b * p / 100, paczka), wGore(trawa, paczka) - 1, wGore(2 * (a + b), paczka)],
      `Pole ogrodu: ${a} · ${b} = ${a * b} m². Trawnik to ${100 - p}%: ${dz(trawa)} m². Paczek: ${dz(trawa)} : ${paczka}, w górę do ${wGore(trawa, paczka)}.`);
  }
  if (typ === 'rampa') {
    const [a, b, c] = los.wybierz([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]]);
    const k = los.calkowita(1, 4);
    const listwy = los.calkowita(2, 4);
    const cena = los.calkowita(12, 60);
    return liczba(los, id(a, b, k, listwy, cena), `Połać dachu wznosi się o ${a * k} dm na odcinku ${b * k} dm mierzonym poziomo. Wzdłuż jej skośnej krawędzi zamontowano ${listwy} listwy. Decymetr listwy kosztuje ${cena} zł. Ile kosztują wszystkie listwy?`, listwy * c * k * cena, 'zł',
      [listwy * (a + b) * k * cena, listwy * b * k * cena, c * k * cena, listwy * a * k * cena],
      `Długość skośnej krawędzi: √(${a * k}² + ${b * k}²) = ${c * k} dm. Koszt: ${listwy} · ${c * k} · ${cena} = ${listwy * c * k * cena} zł.`);
  }
  if (typ === 'abonament') {
    const taniej = los.calkowita(1, 6);
    const drozej = taniej + los.calkowita(1, 5);
    const x = los.calkowita(4, 40);
    const b = los.calkowita(2, 20);
    const a = b + (drozej - taniej) * x;
    return liczba(los, id(a, taniej, b, drozej), `Wypożyczalnia A pobiera ${a} zł opłaty stałej i ${taniej} zł za godzinę, a wypożyczalnia B ${b} zł opłaty stałej i ${drozej} zł za godzinę. Po ilu godzinach koszt w obu będzie taki sam?`, x, '',
      [u(a - b, drozej + taniej), a - b, u(a + b, drozej - taniej), x + 1],
      `Równanie ${a} + ${taniej}x = ${b} + ${drozej}x daje ${a - b} = ${drozej - taniej}x, więc x = ${x}.`);
  }
  if (typ === 'plytki') {
    const a = los.calkowita(3, 8);
    const b = los.calkowita(2, 6);
    const bok = los.wybierz([50, 25]);
    const zapas = los.wybierz([5, 10, 15]);
    const wPaczce = los.wybierz([6, 8, 10, 12]);
    const plytek = a * b * (100 / bok) ** 2;
    const zZapasem = wGore(plytek * (100 + zapas), 100);
    const w = wGore(zZapasem, wPaczce);
    return liczba(los, id(a, b, bok, zapas, wPaczce), `Podłogę ${a} m × ${b} m trzeba wyłożyć kwadratowymi płytkami o boku ${bok} cm. Należy dokupić ${zapas}% płytek zapasu (liczbę płytek zaokrągl w górę). W paczce jest ${wPaczce} płytek. Ile paczek trzeba kupić?`, w, '',
      [wGore(plytek, wPaczce), w + 1, w - 1, wGore(a * b * (100 / bok), wPaczce)],
      `Liczba płytek na 1 m² to ${(100 / bok) ** 2}, więc potrzeba ich ${plytek}. Z zapasem: ${zZapasem}. Paczek: ${zZapasem} : ${wPaczce}, w górę do ${w}.`);
  }
  if (typ === 'zagiel') {
    const [a, b, c] = los.wybierz([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17]]);
    const cena = 10 * los.calkowita(3, 20);
    const p = los.wybierz([10, 20, 30, 40]);
    const tasma = los.calkowita(4, 15);
    const tkanina = a * b * cena / 2;
    const obszycie = (a + b + c) * tasma;
    const w = u((tkanina + obszycie) * (100 - p), 100);
    return liczba(los, id(a, b, cena, p, tasma), `Żagiel ma kształt trójkąta prostokątnego o przyprostokątnych ${a} m i ${b} m. Metr kwadratowy tkaniny kosztuje ${cena} zł, a metr taśmy obszywającej cały brzeg ${tasma} zł. Od sumy udzielono ${p}% rabatu. Ile trzeba zapłacić?`, w, 'zł',
      [tkanina + obszycie, u((a * b * cena + obszycie) * (100 - p), 100), u((tkanina + (a + b) * tasma) * (100 - p), 100)],
      `Trzeci bok: √(${a}² + ${b}²) = ${c} m. Tkanina: ${a} · ${b} : 2 · ${cena} = ${tkanina} zł, taśma: (${a} + ${b} + ${c}) · ${tasma} = ${obszycie} zł. Po rabacie: (${tkanina} + ${obszycie}) · ${100 - p} : 100 = ${zl(w)} zł.`);
  }
  const s = 10 * los.calkowita(20, 90);
  const d = 10 * los.calkowita(1, 8);
  const p = los.wybierz([10, 20, 30, 50]);
  const t = los.tasuj([s - d, s, s + d]);
  const w = s * (100 + p) / 100 * 12;
  return liczba(los, id(...t, p), `Rachunki za prąd w trzech kolejnych miesiącach wyniosły: ${t.join(' zł, ')} zł. Od nowego roku ceny rosną o ${p}%. Ile wyniesie roczny koszt, jeśli co miesiąc rachunek będzie o ${p}% wyższy od dotychczasowej średniej?`, w, 'zł',
    [s * 12, s * (100 + p) / 100, (s + d) * (100 + p) / 100 * 12, s * 12 + p * 12],
    `Średnia: (${t.join(' + ')}) : 3 = ${s} zł. Po podwyżce: ${s} · ${100 + p} : 100 = ${s * (100 + p) / 100} zł miesięcznie, rocznie 12 · ${s * (100 + p) / 100} = ${w} zł.`);
});

export default [zadania];
