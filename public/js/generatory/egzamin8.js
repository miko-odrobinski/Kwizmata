// Klasa VIII – autorskie zadania w stylu egzaminacyjnym (ABCD): wieloetapowe obliczenia
// łączące arytmetykę, procenty, algebrę, geometrię i dane, wybór poprawnej metody
// oraz wykrywanie błędu w cudzym rozwiązaniu. Nie sprawdzają samodzielnego zapisu rozwiązania.

import { u, dz, lb, formy, rozne } from './pomoc.js';
import { kwota } from './pomoc7.js';
import { liczba, wybor } from './zadania7.js';
import { rodzina, skonczony } from './pomocgeo8.js';

const g = rodzina('praktyczne', 'praktyczne');
const ZAG = 'kl6.zadania-wieloetapowe';
const PI = u(314, 100);
const dec = (z) => Number(z.replace(',', '.'));
const suma = (t) => t.reduce((a, b) => a + b, 0);
const zl = (q) => `${kwota(q)} zł`;
const pr = (p) => dz(u(100 + p, 100));

// --- Zadania obliczeniowe ---

const zadania = g('zadania-egzaminacyjne', ZAG, [
  ['sciezka', 'rabat-rachunek', 'tabela-sprzedazy'],
  ['akwarium', 'stol-okragly', 'mapa-czas', 'marza-wyprzedaz'],
  ['pitagoras-dzialka', 'basen-procent', 'rownanie-oszczednosci', 'dwie-oferty', 'lokata-podatek'],
], (los, poziom, typ, id) => {
  if (typ === 'sciezka') {
    const a = los.calkowita(6, 14);
    const b = los.calkowita(3, 8);
    const s = los.wybierz([1, 2]);
    const c = 10 * los.calkowita(4, 12);
    const pole = (a + 2 * s) * (b + 2 * s) - a * b;
    return liczba(los, id(a, b, s, c), `Wokół prostokątnego basenu o wymiarach ${a} m × ${b} m ułożono ze wszystkich stron ścieżkę o szerokości ${s} m. Metr kwadratowy kostki brukowej kosztuje ${c} zł. Ile kosztuje kostka na całą ścieżkę?`, pole * c, 'zł',
      [2 * (a + b) * s * c, (a + 2 * s) * (b + 2 * s) * c, ((a + s) * (b + s) - a * b) * c, pole],
      `Basen razem ze ścieżką ma wymiary ${a + 2 * s} m × ${b + 2 * s} m, czyli pole ${(a + 2 * s) * (b + 2 * s)} m². Pole samego basenu: ${a} · ${b} = ${a * b} m². Pole ścieżki: ${(a + 2 * s) * (b + 2 * s)} − ${a * b} = ${pole} m². Koszt: ${pole} · ${c} = ${pole * c} zł.`);
  }
  if (typ === 'rabat-rachunek') {
    const x = los.calkowita(2, 5);
    const y = los.calkowita(2, 4);
    const px = u(los.calkowita(30, 80), 10);
    const py = u(los.calkowita(30, 90), 10);
    const rabat = los.wybierz([10, 20, 25]);
    const calosc = px.pomnoz(x).dodaj(py.pomnoz(y));
    const po = calosc.pomnoz(u(100 - rabat, 100));
    // Kwota do zapłaty musi być w pełnych groszach.
    if (100 % Number(po.mianownik) !== 0) return null;
    return liczba(los, id(x, y, px, py, rabat), `Kupiono ${x} kg jabłek po ${zl(px)} za kilogram i ${y} kg gruszek po ${zl(py)} za kilogram. Sklep udzielił ${rabat}% rabatu na cały rachunek. Ile zapłacono?`, po, 'zł',
      [calosc, calosc.odejmij(rabat), px.pomnoz(x).pomnoz(u(100 - rabat, 100)).dodaj(py.pomnoz(y)), calosc.pomnoz(u(rabat, 100))],
      `Jabłka: ${x} · ${kwota(px)} = ${kwota(px.pomnoz(x))} zł, gruszki: ${y} · ${kwota(py)} = ${kwota(py.pomnoz(y))} zł. Razem: ${kwota(calosc)} zł. Po rabacie płacimy ${100 - rabat}% tej kwoty: ${kwota(calosc)} · ${dz(u(100 - rabat, 100))} = ${kwota(po)} zł.`);
  }
  if (typ === 'tabela-sprzedazy') {
    const dni = ['poniedziałek', 'wtorek', 'środa', 'czwartek', 'piątek'];
    const sr = los.calkowita(18, 40);
    const odch = rozne(2, () => los.calkowita(1, 8));
    const t = los.tasuj([sr - odch[0], sr + odch[0], sr - odch[1], sr + odch[1], sr]);
    const cena = u(los.calkowita(25, 90), 10);
    const dniSprzedazy = los.wybierz([20, 24, 26]);
    const w = cena.pomnoz(sr * dniSprzedazy);
    return liczba(los, id(...t, cena, dniSprzedazy), `W piekarni sprzedano w kolejnych dniach tygodnia (${dni.map((d, i) => `${d} – ${t[i]}`).join(', ')}) bochenków chleba. Jeden bochenek kosztuje ${zl(cena)}. Ile pieniędzy wpłynie za ${dniSprzedazy} dni, jeśli dzienna sprzedaż będzie równa średniej z tych pięciu dni?`, w, 'zł',
      [cena.pomnoz(suma(t)), cena.pomnoz(sr).pomnoz(5), cena.pomnoz(Math.max(...t) * dniSprzedazy), cena.pomnoz(u(suma(t), 4)).pomnoz(dniSprzedazy)],
      `Średnia: (${t.join(' + ')}) : 5 = ${suma(t)} : 5 = ${sr} bochenków dziennie. Przez ${dniSprzedazy} dni: ${sr} · ${dniSprzedazy} = ${sr * dniSprzedazy} bochenków. Przychód: ${sr * dniSprzedazy} · ${kwota(cena)} = ${kwota(w)} zł.`);
  }
  if (typ === 'akwarium') {
    const a = los.wybierz([40, 50, 60, 80, 100]);
    const b = los.wybierz([30, 40, 50]);
    const h = los.wybierz([20, 25, 30, 40]);
    const wlew = los.wybierz([2, 4, 5, 10, 20]);
    const litry = u(a * b * h, 1000);
    const t = litry.podziel(wlew);
    if (!skonczony(t) || !skonczony(litry)) return null;
    return liczba(los, id(a, b, h, wlew), `Do prostopadłościennego akwarium o wymiarach dna ${a} cm × ${b} cm nalewamy wodę do wysokości ${h} cm. Z kranu wypływa ${wlew} ${formy(wlew, 'litr', 'litry', 'litrów')} wody na minutę. Ile minut potrwa napełnianie akwarium? (1 litr = 1000 cm³)`, t, 'min',
      [litry, u(a * b * h, wlew), litry.pomnoz(wlew), u(a * b * h, 100 * wlew)],
      `Objętość wody: ${a} · ${b} · ${h} = ${a * b * h} cm³ = ${dz(litry)} l. Czas: ${dz(litry)} : ${wlew} = ${dz(t)} min.`);
  }
  if (typ === 'stol-okragly') {
    const d = los.wybierz([80, 100, 120, 140, 160]);
    const c = los.wybierz([150, 200, 250, 300, 400]);
    const r = d / 2;
    const polem2 = PI.pomnoz(r * r).podziel(10000);
    const w = polem2.pomnoz(c);
    return liczba(los, id(d, c), `Okrągły blat stołu ma średnicę ${d} cm. Szkło na blat kosztuje ${c} zł za 1 m². Przyjmij π ≈ 3,14. Ile kosztuje szkło na ten blat?`, w, 'zł',
      [PI.pomnoz(d * d).podziel(10000).pomnoz(c), PI.pomnoz(2 * r).podziel(100).pomnoz(c), PI.pomnoz(r * r).pomnoz(c), PI.pomnoz(r * r).podziel(1000).pomnoz(c)],
      `Promień: ${d} : 2 = ${r} cm. Pole: 3,14 · ${r} · ${r} = ${dz(PI.pomnoz(r * r))} cm², czyli ${dz(PI.pomnoz(r * r))} : 10 000 = ${dz(polem2)} m². Koszt: ${dz(polem2)} · ${c} = ${dz(w)} zł.`);
  }
  if (typ === 'mapa-czas') {
    const l = los.calkowita(3, 12);
    const skala = los.wybierz([25000, 50000, 100000]);
    const v = los.wybierz([30, 40, 50, 60, 80]);
    const km = u(l * skala, 100000);
    const t = km.podziel(v).pomnoz(60);
    if (!skonczony(t)) return null;
    return liczba(los, id(l, skala, v), `Na mapie w skali 1 : ${lb(skala)} odległość między dwiema miejscowościami wynosi ${l} cm. Rowerzysta jedzie ze średnią prędkością ${v} km/h. Ile minut zajmie mu przejechanie tej trasy w linii prostej?`, t, 'min',
      [km, km.podziel(v), u(l * skala, 1000).podziel(v).pomnoz(60), km.pomnoz(v).pomnoz(60)],
      `Rzeczywista odległość: ${l} · ${skala} = ${l * skala} cm = ${dz(km)} km. Czas w minutach: ${dz(km)} : ${v} · 60 = ${dz(t)} min.`);
  }
  if (typ === 'marza-wyprzedaz') {
    const c = 100 * los.calkowita(2, 12);
    const m = los.wybierz([20, 30, 40, 50]);
    const r = los.wybierz([10, 20, 25]);
    const cena = u(c * (100 + m), 100);
    const po = cena.pomnoz(u(100 - r, 100));
    const zysk = po.odejmij(c);
    if (zysk.porownaj(0) <= 0) return null;
    return liczba(los, id(c, m, r), `Sklep kupił rower za ${c} zł i doliczył ${m}% marży. Podczas wyprzedaży cenę sklepową obniżono o ${r}%. Ile złotych zysku ma sklep na sprzedaży jednego roweru po obniżce?`, zysk, 'zł',
      [po, cena.odejmij(c), u(c * (m - r), 100), po.dodaj(c)],
      `Cena z marżą: ${c} · ${pr(m)} = ${kwota(cena)} zł. Po obniżce: ${kwota(cena)} · ${dz(u(100 - r, 100))} = ${kwota(po)} zł. Zysk: ${kwota(po)} − ${c} = ${kwota(zysk)} zł.`);
  }
  if (typ === 'pitagoras-dzialka') {
    const [a, b, d] = los.wybierz([[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [12, 16, 20]]);
    const k = los.wybierz([1, 2, 3, 5]);
    const cena = 5 * los.calkowita(4, 20);
    const ob = 2 * (a + b) * k;
    return liczba(los, id(a, b, k, cena), `Prostokątna działka ma jeden bok długości ${a * k} m, a jej przekątna ma długość ${d * k} m. Całą działkę trzeba ogrodzić siatką w cenie ${cena} zł za metr bieżący. Ile kosztuje siatka?`, ob * cena, 'zł',
      [2 * (a * k + d * k) * cena, (a + b) * k * cena, a * b * k * k * cena, (a * k + b * k) * cena + cena],
      `Drugi bok z twierdzenia Pitagorasa: ${b * k}² = ${d * k}² − ${a * k}², więc ${b * k} m. Obwód: 2 · (${a * k} + ${b * k}) = ${ob} m. Koszt: ${ob} · ${cena} = ${ob * cena} zł.`);
  }
  if (typ === 'basen-procent') {
    const a = los.wybierz([8, 10, 12, 15]);
    const b = los.wybierz([4, 5, 6]);
    const h = los.wybierz([1, 2]);
    const p = los.wybierz([40, 50, 60, 75, 80]);
    const V = a * b * h * 1000;
    const brakuje = u(V * (100 - p), 100);
    return liczba(los, id(a, b, h, p), `Basen ma kształt prostopadłościanu o wymiarach ${a} m × ${b} m × ${h} m (długość, szerokość, głębokość). Woda wypełnia ${p}% jego pojemności. Ile litrów wody trzeba jeszcze dolać, aby basen był pełny? (1 m³ = 1000 litrów)`, brakuje, 'l',
      [u(V * p, 100), V, u(a * b * h * (100 - p), 100), u(V * (100 - p), 1000)],
      `Pojemność: ${a} · ${b} · ${h} = ${a * b * h} m³ = ${V} l. Brakuje ${100 - p}% pojemności: ${V} · ${dz(u(100 - p, 100))} = ${dz(brakuje)} l.`);
  }
  if (typ === 'rownanie-oszczednosci') {
    const k = 10 * los.calkowita(2, 9);
    const p = 10 * los.calkowita(1, 8);
    const ola = k + p;
    return liczba(los, id(k, p), `Kasia ma o ${k} zł więcej niż Ola. Gdy Kasia dostała jeszcze ${p} zł, miała dwa razy więcej pieniędzy niż Ola. Ile złotych ma Ola?`, ola, 'zł',
      [k, 2 * k + p, k + 2 * p, ola + k],
      `Niech Ola ma x zł, wtedy Kasia ma x + ${k} zł. Po otrzymaniu ${p} zł: x + ${k} + ${p} = 2x. Stąd x = ${k} + ${p} = ${ola}. Sprawdzenie: Kasia ma ${ola + k + p} zł, a Ola ${ola} zł, więc ${ola + k + p} = 2 · ${ola}.`);
  }
  if (typ === 'dwie-oferty') {
    const h = los.calkowita(4, 14);
    const b = los.calkowita(3, 9);
    const d = b + los.calkowita(2, 6);
    const A = los.calkowita(2, 6) * 10;
    // Oferta I: A + b·x; oferta II: stała + d·x; koszty zrównują się dla x = h.
    const stalaII = A + (b - d) * h;
    if (stalaII <= 0) return null;
    return liczba(los, id(h, b, d, A), `Oferta I: opłata stała ${A} zł oraz ${b} zł za każdą godzinę. Oferta II: opłata stała ${stalaII} zł oraz ${d} zł za każdą godzinę. Dla ilu godzin w miesiącu obie oferty kosztują tyle samo?`, h, 'h',
      [A - stalaII, d - b, h + 1, h - 1],
      `Koszty są równe, gdy ${A} + ${b}x = ${stalaII} + ${d}x. Stąd ${A} − ${stalaII} = ${d}x − ${b}x, czyli ${A - stalaII} = ${d - b}x i x = ${A - stalaII} : ${d - b} = ${h}. Sprawdzenie: ${A} + ${b} · ${h} = ${A + b * h} i ${stalaII} + ${d} · ${h} = ${stalaII + d * h}.`);
  }
  // lokata z podatkiem
  const K = 1000 * los.calkowita(2, 12);
  const r = los.calkowita(2, 6);
  const odsetki = u(K * r, 100);
  const netto = odsetki.pomnoz(u(81, 100));
  return liczba(los, id(K, r), `Na lokatę wpłacono ${K} zł na rok z oprocentowaniem ${r}% w skali roku. Od odsetek bank pobiera 19% podatku. Ile złotych będzie na koncie po roku, po zapłaceniu podatku?`, netto.dodaj(K), 'zł',
    [odsetki.dodaj(K), netto, u(K * (100 + r) * 81, 10000), odsetki.pomnoz(u(19, 100)).dodaj(K)],
    `Odsetki: ${K} · ${dz(u(r, 100))} = ${kwota(odsetki)} zł. Podatek 19% odsetek: ${kwota(odsetki)} · 0,19 = ${kwota(odsetki.pomnoz(u(19, 100)))} zł, więc odsetki netto to ${kwota(netto)} zł. Na koncie: ${K} + ${kwota(netto)} = ${kwota(netto.dodaj(K))} zł.`);
});

// --- Wybór właściwej metody lub zapisu ---

// Zapis szkolny → liczba (tylko do wykrycia odpowiedzi równych co do wartości).
const wartoscZapisu = (z, x = 0) => Function('x', `return (${z.replace(/(\d) (?=\d{3}(?!\d))/g, '$1').replace(/,/g, '.').replace(/·/g, '*').replace(/:/g, '/').replace(/−/g, '-').replace(/½/g, '0.5').replace(/π/g, 'Math.PI').replace(/√/g, 'Math.sqrt').replace(/²/g, '**2').replace(/(\d)x/g, '$1*x')})`)(x);
const wyb = (los, klucz, tresc, dobra, pula, om, { rownanie = false, x = 0 } = {}) => {
  const licz = (z) => { if (!rownanie) return wartoscZapisu(z); const [l, r] = z.split(' = '); return wartoscZapisu(l.replace(/x : (\d)/, 'x / $1'), x) - wartoscZapisu(r, x); };
  const wd = licz(dobra);
  // Zapis błędny nie może mieć tej samej wartości co poprawny (albo spełniać równania dla szukanej liczby).
  if (pula.some((z) => z !== dobra && Math.abs(licz(z) - (rownanie ? 0 : wd)) < 1e-9)) return null;
  return wybor(los, klucz, tresc, dobra, pula, `${om} Odpowiedź: ${dobra}.`);
};

const metody = g('wybor-metody', ZAG, [
  ['sciezka', 'podwyzka-obnizka', 'rownanie-zadania'],
  ['rownanie-zadania', 'srednia-brakujaca', 'cena-przed-obnizka', 'pierscien'],
  ['cena-przed-obnizka', 'wysokosc-trojkata', 'prawdopodobienstwo-zapis', 'podwyzka-obnizka'],
], (los, poziom, typ, id) => {
  if (typ === 'sciezka') {
    const a = los.calkowita(6, 14);
    const b = los.calkowita(3, 8);
    const s = los.wybierz([1, 2, 3]);
    const dobra = `(${a} + 2 · ${s}) · (${b} + 2 · ${s}) − ${a} · ${b}`;
    return wyb(los, id(a, b, s), `Wokół prostokątnego basenu o wymiarach ${a} m × ${b} m ma powstać ścieżka o stałej szerokości ${s} m. Które działanie daje pole ścieżki w metrach kwadratowych?`, dobra,
      [`2 · (${a} + ${b}) · ${s}`, `(${a} + ${s}) · (${b} + ${s}) − ${a} · ${b}`, `(${a} + 2 · ${s}) · (${b} + 2 · ${s})`, `${a} · ${b} + 2 · ${s}`],
      `Pole ścieżki to różnica pól: prostokąta obejmującego basen i ścieżkę oraz samego basenu. Prostokąt zewnętrzny ma wymiary (${a} + 2 · ${s}) i (${b} + 2 · ${s}), bo ścieżka biegnie po obu stronach każdego boku.`);
  }
  if (typ === 'podwyzka-obnizka') {
    const p = los.wybierz([10, 20, 25, 30]);
    const q = los.wybierz([10, 20, 40, 50]);
    const C = 100 * los.calkowita(2, 20);
    const dobra = `${C} · ${pr(p)} · ${dz(u(100 - q, 100))}`;
    return wyb(los, id(C, p, q), `Cenę towaru wynoszącą ${C} zł najpierw podwyższono o ${p}%, a potem nową cenę obniżono o ${q}%. Które działanie daje cenę końcową?`, dobra,
      [`${C} · ${dz(u(100 + p - q, 100))}`, `${C} · ${pr(p)} − ${C} · ${dz(u(q, 100))}`, `${C} · ${pr(p)} · ${pr(q)}`, `(${C} + ${p}) · ${dz(u(100 - q, 100))}`],
      `Podwyżka o ${p}% to mnożenie przez ${pr(p)}. Obniżka o ${q}% dotyczy już nowej ceny, więc mnożymy przez ${dz(u(100 - q, 100))}. Zmian nie wolno dodawać ani odejmować procentowo.`);
  }
  if (typ === 'rownanie-zadania') {
    const n = los.calkowita(20, 90);
    const rodzajR = los.calkowita(0, 2);
    if (rodzajR === 0) {
      const k = los.calkowita(3, 15);
      return wyb(los, id('o', n, k), `Ania ma o ${k} zł więcej niż Bartek, a razem mają ${n} zł. Niech x oznacza liczbę złotych Bartka. Które równanie opisuje tę sytuację?`, `x + (x + ${k}) = ${n}`,
        [`x + ${k} = ${n}`, `x + ${k}x = ${n}`, `x + (x − ${k}) = ${n}`, `${k}x = ${n}`],
        `Bartek ma x zł, a Ania o ${k} więcej, czyli x + ${k} zł. Razem mają ${n} zł, więc x + (x + ${k}) = ${n}.`, { rownanie: true, x: (n - k) / 2 });
    }
    if (rodzajR === 1) {
      const k = los.calkowita(2, 4);
      return wyb(los, id('razy', n, k), `Ania ma ${k} razy więcej pieniędzy niż Bartek, a razem mają ${n} zł. Niech x oznacza liczbę złotych Bartka. Które równanie opisuje tę sytuację?`, `x + ${k}x = ${n}`,
        [`x + ${k} = ${n}`, `x + (x + ${k}) = ${n}`, `${k}x = ${n}`, `x : ${k} + x = ${n}`],
        `Bartek ma x zł, a Ania ${k} razy więcej, czyli ${k}x zł. Razem: x + ${k}x = ${n}.`, { rownanie: true, x: n / (1 + k) });
    }
    const p = los.wybierz([20, 25, 50]);
    return wyb(los, id('proc', n, p), `Ania ma o ${p}% więcej pieniędzy niż Bartek, a razem mają ${n} zł. Niech x oznacza liczbę złotych Bartka. Które równanie opisuje tę sytuację?`, `x + ${dz(u(100 + p, 100))}x = ${n}`,
      [`x + ${dz(u(p, 100))}x = ${n}`, `x + (x + ${p}) = ${n}`, `${dz(u(100 + p, 100))}x = ${n}`, `x + ${p}x = ${n}`],
      `Bartek ma x zł. Ania ma o ${p}% więcej, czyli ${dz(u(100 + p, 100))}x zł. Razem: x + ${dz(u(100 + p, 100))}x = ${n}.`, { rownanie: true, x: n / (1 + (100 + p) / 100) });
  }
  if (typ === 'srednia-brakujaca') {
    // Pięć ocen i średnia z sześciu: szósta ocena jest wtedy całkowita (1–6) także dla średnich 3,5 i 4,5.
    const oceny = Array.from({ length: 5 }, () => los.calkowita(2, 6));
    const cel = los.wybierz(['4,5', '4', '3,5']);
    const brakuje = 6 * dec(cel) - suma(oceny);
    if (brakuje < 1 || brakuje > 6) return null;
    return wyb(los, id(...oceny, cel), `Marta ma pięć ocen: ${oceny.join(', ')}. Chce, aby średnia z sześciu ocen wyniosła ${cel}. Niech x oznacza szóstą ocenę. Które równanie jest poprawne?`, `(${oceny.join(' + ')} + x) : 6 = ${cel}`,
      [`(${oceny.join(' + ')} + x) : 5 = ${cel}`, `${oceny.join(' + ')} + x : 6 = ${cel}`, `(${oceny.join(' + ')}) : 6 + x = ${cel}`, `(${oceny.join(' + ')} + x) · 6 = ${cel}`],
      `Średnia z sześciu ocen to ich suma podzielona przez 6. Suma zawiera pięć znanych ocen i x, więc (${oceny.join(' + ')} + x) : 6 = ${cel}. Nawiasy są potrzebne, bo dzielimy całą sumę.`, { rownanie: true, x: brakuje });
  }
  if (typ === 'cena-przed-obnizka') {
    const p = los.wybierz([10, 20, 25, 30]);
    const po = 20 * los.calkowita(5, 40);
    return wyb(los, id(po, p), `Po obniżce ceny o ${p}% kurtka kosztuje ${po} zł. Które działanie pozwala obliczyć cenę przed obniżką?`, `${po} : ${dz(u(100 - p, 100))}`,
      [`${po} · ${pr(p)}`, `${po} : ${dz(u(p, 100))}`, `${po} + ${po} · ${dz(u(p, 100))}`, `${po} + ${p}`],
      `Cena po obniżce to ${100 - p}% ceny początkowej, czyli ${dz(u(100 - p, 100))} · x = ${po}. Dlatego x = ${po} : ${dz(u(100 - p, 100))}. Procent liczymy od ceny początkowej, a nie od ceny po obniżce.`);
  }
  if (typ === 'pierscien') {
    const R = los.calkowita(6, 14);
    const r = los.calkowita(2, R - 2);
    return wyb(los, id(R, r), `Pierścień kołowy jest ograniczony dwoma okręgami o wspólnym środku i promieniach ${R} cm oraz ${r} cm. Które działanie daje jego pole w cm²?`, `π · ${R}² − π · ${r}²`,
      [`π · (${R} − ${r})²`, `2 · π · (${R} − ${r})`, `π · ${R}² − ${r}²`, `π · (${R} + ${r})²`],
      `Pole pierścienia to pole większego koła minus pole mniejszego: π · ${R}² − π · ${r}². Nie wolno odejmować promieni przed podniesieniem do kwadratu.`);
  }
  if (typ === 'wysokosc-trojkata') {
    const [h, e, ramie] = los.wybierz([[12, 5, 13], [8, 6, 10], [15, 8, 17], [24, 7, 25]]);
    const podstawa = 2 * e;
    return wyb(los, id(e, ramie), `W trójkącie równoramiennym podstawa ma ${podstawa} cm, a każde ramię ${ramie} cm. Które działanie daje pole tego trójkąta w cm²?`, `½ · ${podstawa} · √(${ramie}² − ${e}²)`,
      [`½ · ${podstawa} · √(${ramie}² − ${podstawa}²)`, `½ · ${podstawa} · ${ramie}`, `½ · ${podstawa} · √(${ramie}² + ${e}²)`, `${podstawa} · √(${ramie}² − ${e}²)`],
      `Wysokość poprowadzona do podstawy dzieli ją na dwie części po ${e} cm. Z twierdzenia Pitagorasa h = √(${ramie}² − ${e}²) (${h} cm). Pole: ½ · ${podstawa} · h.`);
  }
  const r = los.calkowita(2, 8);
  const b = los.calkowita(2, 8);
  const z = los.calkowita(2, 8);
  return wyb(los, id(r, b, z), `W urnie są kule w trzech kolorach: czerwonych jest ${r}, niebieskich ${b}, a zielonych ${z}. Losujemy jedną kulę. Który zapis przedstawia prawdopodobieństwo, że nie będzie ona czerwona?`, `(${b} + ${z}) : (${r} + ${b} + ${z})`,
    [`(${b} + ${z}) : ${r}`, `${r} : (${r} + ${b} + ${z})`, `(${b} + ${z}) : (${r} + ${b})`, `1 : 3`],
    `Wszystkich kul jest ${r} + ${b} + ${z}. Kulom, które nie są czerwone, sprzyja ${b} + ${z} wyników. Prawdopodobieństwo to liczba wyników sprzyjających podzielona przez liczbę wszystkich wyników.`);
});

// --- Błąd w rozwiązaniu ---

// Każdy scenariusz: wiersze rozwiązania, numer wiersza z błędem (od 1), opis błędu i trzy fałszywe opisy.
const SCENARIUSZE = {
  'podwyzka-obnizka': (los) => {
    const p = los.wybierz([10, 20, 25, 50]);
    const C = 100 * los.calkowita(2, 12);
    const x = C * (100 + p) / 100;
    const y = C * p / 100;
    return {
      tresc: `Cenę towaru ${C} zł podwyższono o ${p}%, a następnie obniżono nową cenę o ${p}%. Uczeń chce sprawdzić, czy cena wróciła do początkowej.`,
      kroki: [`Po podwyżce: ${C} · ${pr(p)} = ${dz(u(x))} zł.`, `Obniżka o ${p}% to ${p}% z ${C} zł, czyli ${dz(u(y))} zł.`, `Cena końcowa: ${dz(u(x))} − ${dz(u(y))} = ${dz(u(C))} zł.`, 'Cena wróciła do początkowej.'],
      blad: 2, przyczyna: `obniżkę liczymy od ceny po podwyżce (${dz(u(x))} zł), a nie od ceny początkowej`,
      falsz: ['podwyżkę należało liczyć od ceny po obniżce', 'procenty zawsze wolno odejmować od siebie, więc wynik jest dobry', `obniżka o ${p}% oznacza mnożenie ceny przez ${p}`],
    };
  },
  srednia: (los) => {
    const n = los.calkowita(4, 6);
    const t = Array.from({ length: n }, () => los.calkowita(2, 9));
    const s = suma(t);
    return {
      tresc: `Wyniki ${n} sprawdzianów: ${t.join(', ')}. Uczeń oblicza średnią arytmetyczną.`,
      kroki: ['Dodaję wszystkie wyniki.', `${t.join(' + ')} = ${s}.`, `Dzielę sumę przez ${n - 1}, bo najniższy wynik pomijam: ${s} : ${n - 1}.`, 'To jest średnia.'],
      blad: 3, przyczyna: `średnią liczymy, dzieląc sumę przez liczbę wszystkich wyników (${n}), bez pomijania żadnego`,
      falsz: ['suma wyników została zapisana niepoprawnie', 'średnią oblicza się, dzieląc sumę przez największy wynik', 'wyniki należało pomnożyć zamiast dodać'],
    };
  },
  prawdopodobienstwo: (los) => {
    const r = los.calkowita(2, 8);
    const b = los.calkowita(2, 8);
    if (r === b || r + b < 5) return null;
    return {
      tresc: `W worku jest ${r + b} kul: ${r} czerwonych i ${b} niebieskich. Losujemy jedną kulę. Uczeń oblicza prawdopodobieństwo wylosowania kuli czerwonej.`,
      kroki: [`Czerwonych kul jest ${r}.`, `Niebieskich kul jest ${b}, a wszystkich kul ${r + b}.`, `P = ${r} : ${b}.`, `Prawdopodobieństwo wynosi ${u(r, b)}.`],
      blad: 3, przyczyna: `prawdopodobieństwo to liczba wyników sprzyjających podzielona przez liczbę WSZYSTKICH wyników, czyli ${r} : ${r + b}`,
      falsz: ['kul czerwonych jest więcej, więc trzeba je policzyć dwa razy', 'należało podzielić przez liczbę kolorów', 'należało dodać liczby kul zamiast dzielić'],
    };
  },
  jednostki: (los) => {
    const a = los.calkowita(3, 9);
    const b = los.calkowita(2, 6);
    return {
      tresc: `Podłoga pokoju ma wymiary ${a} m × ${b} m. Uczeń zamienia jej pole na centymetry kwadratowe.`,
      kroki: [`Pole podłogi: ${a} · ${b} = ${a * b} m².`, '1 m = 100 cm.', `Skoro 1 m² = 100 cm², to ${a * b} m² = ${a * b * 100} cm².`, `Pole podłogi to ${a * b * 100} cm².`],
      blad: 3, przyczyna: `1 m² = 100 · 100 = 10 000 cm², więc pole trzeba pomnożyć przez 10 000, a nie przez 100`,
      falsz: ['pole podłogi należało obliczyć jako obwód', 'wymiary trzeba było dodać zamiast pomnożyć', '1 m jest równy 10 cm'],
    };
  },
  pitagoras: (los) => {
    const [a, b, c] = los.wybierz([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17]]);
    return {
      tresc: `Drabina o długości ${c} m stoi oparta o pionową ścianę, a jej dolny koniec jest ${a} m od ściany. Uczeń oblicza wysokość, na której drabina dotyka ściany.`,
      kroki: ['Drabina, ściana i podłoga tworzą trójkąt prostokątny; drabina jest jego przeciwprostokątną.', `Oznaczam wysokość przez h i zapisuję: ${a}² + ${c}² = h².`, `Stąd h² = ${a * a + c * c}.`, `h = √${a * a + c * c} m.`],
      blad: 2, przyczyna: `przeciwprostokątna (${c} m) jest po tej stronie równania, na której stoi suma kwadratów przyprostokątnych: h² + ${a}² = ${c}²`,
      falsz: ['twierdzenia Pitagorasa nie wolno stosować w trójkącie prostokątnym', `wysokość wynosi ${a} m, bo jest to odległość od ściany`, 'drabina jest przyprostokątną, a nie przeciwprostokątną'],
    };
  },
  'pole-kola': (los) => {
    const r = los.calkowita(3, 12);
    return {
      tresc: `Koło ma średnicę ${2 * r} cm. Uczeń oblicza jego pole, przyjmując π ≈ 3,14.`,
      kroki: [`Średnica to ${2 * r} cm.`, 'Pole koła obliczam ze wzoru P = π · r².', `P = 3,14 · ${2 * r}² = 3,14 · ${4 * r * r}.`, `P = ${dz(PI.pomnoz(4 * r * r))} cm².`],
      blad: 3, przyczyna: `do wzoru trzeba podstawić promień ${r} cm (połowę średnicy), a nie średnicę ${2 * r} cm`,
      falsz: ['wzór na pole koła to P = 2 · π · r', 'liczbę π należało przyjąć jako 3', `wynik trzeba było podzielić przez ${2 * r}`],
    };
  },
  objetosc: (los) => {
    const a = los.wybierz([40, 50, 60]);
    const b = los.wybierz([30, 40]);
    const h = los.wybierz([20, 25, 30]);
    return {
      tresc: `Akwarium ma dno ${a} cm × ${b} cm i wysokość ${h} cm. Uczeń oblicza, ile litrów wody się w nim zmieści.`,
      kroki: [`Objętość: ${a} · ${b} · ${h} = ${lb(a * b * h)} cm³.`, '1 litr to 1 dm³, czyli 1000 cm³.', `Liczba litrów: ${lb(a * b * h)} · 1000 = ${lb(a * b * h * 1000)}.`, `W akwarium zmieści się ${lb(a * b * h * 1000)} l wody.`],
      blad: 3, przyczyna: `zamieniając cm³ na litry, dzielimy przez 1000 (${lb(a * b * h)} : 1000 = ${dz(u(a * b * h, 1000))}), a nie mnożymy`,
      falsz: ['objętość należało obliczyć, dodając wymiary', '1 litr to 100 cm³', 'wysokość nie powinna być uwzględniona w objętości'],
    };
  },
};

// Równanie z błędem znaku przy przenoszeniu wyrazu.
SCENARIUSZE.rownanie = (los) => {
  const a = los.calkowita(2, 4);
  const k = los.calkowita(2, 6);
  const m = a + los.calkowita(2, 4);
  const x = los.calkowita(2, 9);
  const c = m * x - a * (x + k);
  if (c <= 0) return null;
  const zle = a * k - c;
  if (zle === 0) return null;
  return {
    tresc: `Uczeń rozwiązuje równanie ${a}(x + ${k}) = ${m}x − ${c}.`,
    kroki: [`Wymnażam nawias: ${a}x + ${a * k} = ${m}x − ${c}.`, `Przenoszę wyrazy z x na prawą stronę, a liczby na lewą: ${a * k} − ${c} = ${m}x − ${a}x.`, `Upraszczam: ${zle} = ${m - a}x.`, `Dzielę przez ${m - a}: x = ${u(zle, m - a)}.`],
    blad: 2, przyczyna: `wyraz −${c} po przeniesieniu na drugą stronę zmienia znak: ${a * k} + ${c}, a nie ${a * k} − ${c}`,
    falsz: ['nawiasu nie wolno wymnażać przez liczbę stojącą przed nim', `x należało podzielić przez ${a}, a nie przez ${m - a}`, 'przy przenoszeniu na drugą stronę zmieniają znak wyłącznie wyrazy z x'],
  };
};

const KROKI = ['W kroku 1', 'W kroku 2', 'W kroku 3', 'W kroku 4'];

const bledy = g('bledy-w-rozwiazaniu', ZAG, [
  ['podwyzka-obnizka', 'srednia', 'prawdopodobienstwo'],
  ['jednostki', 'pitagoras', 'pole-kola', 'objetosc'],
  ['rownanie', 'podwyzka-obnizka', 'pitagoras', 'przyczyna'],
], (los, poziom, typ, id) => {
  const nazwa = typ === 'przyczyna' ? los.wybierz(['jednostki', 'pitagoras', 'pole-kola', 'objetosc', 'prawdopodobienstwo', 'srednia']) : typ;
  const s = SCENARIUSZE[nazwa](los);
  if (!s) return null;
  const wypisz = s.kroki.map((k, i) => `${i + 1}. ${k}`).join(' ');
  if (typ === 'przyczyna') {
    return wybor(los, id(nazwa, s.tresc), `${s.tresc} Rozwiązanie: ${wypisz} W rozwiązaniu jest jeden błąd. Na czym on polega?`, `W kroku ${s.blad}: ${s.przyczyna}.`,
      s.falsz.map((f) => `W kroku ${s.blad}: ${f}.`),
      `Sprawdzamy kolejne kroki. Kroki przed ${s.blad}. są poprawne, a w kroku ${s.blad}. ${s.przyczyna}. Wszystkie następne kroki opierają się na tej pomyłce. Odpowiedź: w kroku ${s.blad}.`);
  }
  return wybor(los, id(nazwa, s.tresc), `${s.tresc} Rozwiązanie: ${wypisz} W którym kroku popełniono pierwszy błąd?`, KROKI[s.blad - 1], KROKI,
    `Sprawdzamy kolejno każdy krok. Kroki przed ${s.blad}. są poprawne. W kroku ${s.blad}. jest błąd: ${s.przyczyna}. Odpowiedź: w kroku ${s.blad}.`);
});

export default [zadania, metody, bledy];
