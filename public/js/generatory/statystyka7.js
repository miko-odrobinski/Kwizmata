// Klasa VII – średnia (brakująca wartość, łączenie i porównywanie danych) oraz
// dane potrzebne do sporządzenia diagramu. Średnie z tabeli i cennika są w dane.js.

import { u, dz, formy, rozne } from './pomoc.js';
import { rodzina, liczba, wybor } from './zadania7.js';

const g = rodzina('kl7.statystyka', 'statystyka');
const suma = (t) => t.reduce((a, b) => a + b, 0);

// Liczby z przedziału o sumie podzielnej przez ich liczbę (całkowita średnia).
function zeSrednia(los, n, od, doo) {
  for (;;) {
    const t = Array.from({ length: n }, () => los.calkowita(od, doo));
    if (suma(t) % n === 0 && new Set(t).size > 1) return t;
  }
}

// [wstęp, jednostka, najmniejsza i największa realna wartość]
const KONTEKSTY = [
  ['Liczby przeczytanych stron w kolejnych dniach', '', 5, 40],
  ['Czasy dojazdu do szkoły w kolejnych dniach (w minutach)', 'min', 10, 35],
  ['Odległości rzutów piłką lekarską na treningach w kolejnych dniach (w metrach)', 'm', 5, 12],
  ['Liczby sprzedanych soków w kolejnych dniach', '', 5, 40],
  ['Temperatury w kolejne południa (w °C)', '°C', 12, 24],
];
const DNI = ['poniedziałek', 'wtorek', 'środa', 'czwartek', 'piątek', 'sobota'];
const tabelka = (t) => t.map((v, i) => `${DNI[i]} – ${v}`).join(', ');
const IMIONA = ['Ola', 'Kuba', 'Maja', 'Tomek'];

const analiza = g('analiza-danych', 'kl6.wykresy', [
  ['srednia', 'brakujaca', 'powyzej'],
  ['brakujaca', 'porownanie', 'nowa', 'najwyzsza'],
  ['polaczone', 'usunieta', 'wymagana', 'rozstep'],
], (los, poziom, typ, id) => {
  const [wstep, jedn, od, doo] = los.wybierz(KONTEKSTY);
  const n = [4, 5, 6][poziom - 1];
  // Pozostałe typy nie używają kontekstu, więc mają własny zakres.
  const rozpietosc = [12, 25, 40][poziom - 1];
  const zKontekstem = ['srednia', 'brakujaca', 'powyzej'].includes(typ);
  const t = zKontekstem ? zeSrednia(los, n, od, Math.min(doo, od + rozpietosc)) : zeSrednia(los, n, 2, rozpietosc);
  const s = suma(t) / n;
  if (typ === 'srednia') {
    return liczba(los, id(wstep, ...t), `${wstep}: ${tabelka(t)}. Ile wynosi średnia arytmetyczna tych danych?`, s, jedn,
      [suma(t), Math.max(...t) - Math.min(...t), u(suma(t), n - 1), [...t].sort((a, b) => a - b)[1]],
      `Dodajemy wartości: ${t.join(' + ')} = ${suma(t)}, i dzielimy przez ich liczbę: ${suma(t)} : ${n} = ${s}.`);
  }
  if (typ === 'brakujaca') {
    const znane = t.slice(0, -1);
    const w = t.at(-1);
    return liczba(los, id(wstep, ...t), `${wstep}: ${tabelka(znane)}. Średnia z ${n} dni, łącznie z ${n === 4 ? 'czwartkiem' : 'piątkiem'}, wynosi ${s}. Jaka jest wartość z ${n === 4 ? 'czwartku' : 'piątku'}?`, w, jedn,
      [s, suma(znane) - s, n * s - s, Math.abs(s * (n - 1) - suma(znane)) || s + 1],
      `Suma wszystkich wartości to ${n} · ${s} = ${n * s}. Po odjęciu znanych: ${n * s} − ${suma(znane)} = ${w}.`);
  }
  if (typ === 'powyzej') {
    const w = t.filter((v) => v > s).length;
    return liczba(los, id(wstep, ...t), `${wstep}: ${tabelka(t)}. W ilu dniach wartość była wyższa od średniej?`, w, '',
      [t.filter((v) => v >= s).length, t.filter((v) => v < s).length, n - w, w + 1],
      `Średnia: ${suma(t)} : ${n} = ${s}. Liczymy tylko wartości większe od ${s}; jest ich ${w}.`);
  }
  if (typ === 'porownanie') {
    const b = zeSrednia(los, n, 2, 25);
    const sb = suma(b) / n;
    if (sb === s) return null;
    const [W, M] = s > sb ? ['I', 'II'] : ['II', 'I'];
    return liczba(los, id(...t, ...b), `Grupa I uzyskała punkty: ${t.join(', ')}, a grupa II: ${b.join(', ')}. O ile punktów średnia grupy ${W} jest wyższa od średniej grupy ${M}?`, Math.abs(s - sb), '',
      [Math.abs(suma(t) - suma(b)), Math.max(s, sb), Math.abs(Math.max(...t) - Math.max(...b)), Math.abs(s - sb) + 1],
      `Średnie: grupa I ${suma(t)} : ${n} = ${s}, grupa II ${suma(b)} : ${n} = ${sb}. Różnica: ${Math.max(s, sb)} − ${Math.min(s, sb)} = ${Math.abs(s - sb)}.`);
  }
  if (typ === 'nowa') {
    const k = los.calkowita(1, 4) * los.wybierz([1, -1]);
    const nowa = s + k * (n + 1);
    if (nowa <= 0) return null;
    return liczba(los, id(...t, nowa), `Dane: ${t.join(', ')}. Dopisano do nich liczbę ${nowa}. Ile wynosi nowa średnia arytmetyczna?`, s + k, '',
      [u(s + nowa, 2), s, u(suma(t) + nowa, n), s + 2 * k],
      `Nowa suma: ${suma(t)} + ${nowa} = ${suma(t) + nowa}, a liczb jest ${n + 1}, więc średnia to ${suma(t) + nowa} : ${n + 1} = ${s + k}.`);
  }
  if (typ === 'najwyzsza') {
    const srednie = rozne(4, () => los.calkowita(8, 20));
    const serie = srednie.map((m) => {
      const [p, q] = [los.calkowita(1, 6), los.calkowita(1, 6)];
      return los.tasuj([m - p, m + p, m - q, m + q]);
    });
    const nr = srednie.indexOf(Math.max(...srednie));
    return wybor(los, id(...serie.flat()), `Wyniki czterech osób w czterech próbach: ${IMIONA.map((o, i) => `${o}: ${serie[i].join(', ')}`).join('; ')}. Kto ma najwyższą średnią?`, IMIONA[nr], IMIONA,
      `Średnie: ${IMIONA.map((o, i) => `${o} – ${srednie[i]}`).join(', ')}. Najwyższą ma ${IMIONA[nr]}.`);
  }
  if (typ === 'polaczone') {
    const [p, q] = rozne(2, () => los.calkowita(2, 8));
    const x = los.calkowita(5, 20);
    const k = los.calkowita(1, 3) * los.wybierz([1, -1]);
    const a = x + k * q;
    const b = x - k * p;
    if (a <= 0 || b <= 0) return null;
    const w = u(a * p + b * q, p + q);
    return liczba(los, id(p, a, q, b), `W grupie ${p}-osobowej średni wynik testu to ${a} pkt, a w grupie ${q}-osobowej ${b} pkt. Jaka jest średnia wszystkich ${p + q} osób?`, w, 'pkt',
      [u(a + b, 2), u(a + b, p + q), u(a * q + b * p, p + q)],
      `Nie wolno uśredniać samych średnich. Suma punktów: ${p} · ${a} + ${q} · ${b} = ${p * a + q * b}, więc średnia: ${p * a + q * b} : ${p + q} = ${dz(w)}.`);
  }
  if (typ === 'usunieta') {
    const i = los.calkowita(0, n - 1);
    const reszta = t.filter((_, j) => j !== i);
    const nowa = u(suma(reszta), n - 1);
    if (nowa.mianownik !== 1n) return null;
    const sn = Number(nowa.licznik);
    if (sn === s) return null;
    return liczba(los, id(...t, sn), `Średnia ${n} liczb wynosi ${s}. Po usunięciu jednej z nich średnia pozostałych ${n - 1} liczb wynosi ${sn}. Jaką liczbę usunięto?`, t[i], '',
      [Math.abs(s - sn), s, sn, n * s - sn],
      `Suma przed usunięciem: ${n} · ${s} = ${n * s}, po usunięciu: ${n - 1} · ${sn} = ${(n - 1) * sn}. Różnica: ${n * s} − ${(n - 1) * sn} = ${t[i]}.`);
  }
  if (typ === 'wymagana') {
    const oceny = Array.from({ length: 4 }, () => los.calkowita(50, 90));
    const cel = Math.ceil(suma(oceny) / 4) + los.calkowita(1, 3);
    const w = 5 * cel - suma(oceny);
    if (w > 100) return null;
    return liczba(los, id(...oceny, cel), `Wyniki czterech sprawdzianów (w punktach na 100): ${oceny.join(', ')}. Ile punktów trzeba zdobyć na piątym, aby średnia z pięciu wyniosła dokładnie ${cel}?`, w, 'pkt',
      [cel, 4 * cel - suma(oceny), cel + 5, w - 5],
      `Pięć sprawdzianów musi dać 5 · ${cel} = ${5 * cel} pkt. Brakuje ${5 * cel} − ${suma(oceny)} = ${w} pkt.`);
  }
  // Cztery serie o tej samej średniej różnią się rozstępem.
  const m = los.calkowita(12, 30);
  const rozstepy = rozne(4, () => los.calkowita(1, 10));
  const serie = rozstepy.map((r) => los.tasuj([m - r, m, m + r]));
  const szukany = los.wybierz(['najbardziej', 'najmniej']);
  const nr = rozstepy.indexOf(szukany === 'najbardziej' ? Math.max(...rozstepy) : Math.min(...rozstepy));
  return wybor(los, id(szukany, ...serie.flat()), `Czworo zawodników ma tę samą średnią wyników: ${IMIONA.map((o, i) => `${o}: ${serie[i].join(', ')}`).join('; ')}. U której osoby różnica między najlepszym a najsłabszym wynikiem jest ${szukany === 'najbardziej' ? 'największa' : 'najmniejsza'}?`, IMIONA[nr], IMIONA,
    `Każda średnia to ${m}, ale rozrzut jest inny: ${IMIONA.map((o, i) => `${o} – ${2 * rozstepy[i]}`).join(', ')}.`);
});

// --- Dane do diagramu i wykresu ---

const BADANIA = [
  ['ulubiony sport', ['piłka nożna', 'siatkówka', 'pływanie', 'rower']],
  ['sposób dojazdu do szkoły', ['pieszo', 'autobus', 'rower', 'samochód']],
  ['ulubiony owoc', ['jabłko', 'banan', 'gruszka', 'śliwka']],
  ['wybrane kółko', ['teatralne', 'szachowe', 'muzyczne', 'sportowe']],
];
// Udziały w dwudziestych częściach całości: procenty i kąty są liczbami całkowitymi.
function udzialy(los) {
  for (;;) {
    const t = [los.calkowita(1, 9), los.calkowita(1, 9), los.calkowita(1, 9)];
    const r = 20 - suma(t);
    if (r >= 1 && r <= 9) return [...t, r];
  }
}
const wypisz = (nazwy, t) => nazwy.map((n, i) => `${n} – ${t[i]}`).join(', ');

const diagramy = g('tworzenie-diagramow', 'kl7.tworzenie-diagramow', [
  ['slupek', 'skala', 'procent'],
  ['kat', 'roznica-slupkow', 'punkty', 'zestaw-procentow'],
  ['brakujacy-kat', 'liczba-z-kata', 'zmiana-skali', 'zestaw-katow'],
], (los, poziom, typ, id) => {
  const [temat, nazwy] = los.wybierz(BADANIA);
  const i = los.calkowita(0, 3);
  const czesci = udzialy(los);
  const k = los.calkowita(1, [3, 6, 12][poziom - 1]);
  const t = czesci.map((c) => c * k);
  const N = 20 * k;
  const dane = `Ankieta „${temat}”: ${wypisz(nazwy, t)} (liczby osób).`;
  if (typ === 'slupek' || typ === 'roznica-slupkow') {
    const skala = los.wybierz([2, 4, 5]);
    if (typ === 'slupek') {
      return liczba(los, id(temat, ...t, i, skala), `${dane} Na diagramie słupkowym 1 cm wysokości oznacza ${skala} ${formy(skala, 'osobę', 'osoby', 'osób')}. Jaką wysokość powinien mieć słupek „${nazwy[i]}”?`, u(t[i], skala), 'cm',
        [t[i], t[i] * skala, u(t[i], skala + 1), u(N, skala)],
        `Dzielimy liczbę osób przez liczbę osób na 1 cm: ${t[i]} : ${skala} = ${dz(u(t[i], skala))} cm.`);
    }
    const max = Math.max(...t);
    const min = Math.min(...t);
    if (max === min) return null;
    return liczba(los, id(temat, ...t, skala), `${dane} Na diagramie słupkowym 1 cm oznacza ${skala} ${formy(skala, 'osobę', 'osoby', 'osób')}. O ile centymetrów najwyższy słupek będzie wyższy od najniższego?`, u(max - min, skala), 'cm',
      [max - min, u(max, skala), u(max + min, skala), (max - min) * skala],
      `Różnica liczb: ${max} − ${min} = ${max - min}. Na diagramie: ${max - min} : ${skala} = ${dz(u(max - min, skala))} cm.`);
  }
  if (typ === 'skala') {
    const wys = los.wybierz([8, 10, 12, 15]);
    const na = los.wybierz([2, 5, 10, 20, 50]);
    // Największa wartość mieści się przy "na", a nie mieści przy mniejszej jednostce.
    const poprzednia = { 2: 1, 5: 2, 10: 5, 20: 10, 50: 20 }[na];
    const max = los.calkowita(wys * poprzednia + 1, wys * na);
    const inne = rozne(2, () => los.calkowita(1, max - 1));
    const w = [1, 2, 5, 10, 20, 50];
    return wybor(los, id(wys, max, ...inne), `Na diagramie słupkowym trzeba przedstawić wartości ${los.tasuj([max, ...inne]).join(', ')}. Najwyższy słupek może mieć najwyżej ${wys} cm. Która z poniższych skal jest najmniejszą dopuszczalną (daje najwyższe słupki, które się mieszczą)?`,
      `1 cm – ${na}`, w.filter((v) => v < na || v > na).map((v) => `1 cm – ${v}`),
      `Największa wartość ${max} musi zająć najwyżej ${wys} cm, więc na 1 cm trzeba co najmniej ${max} : ${wys}. Najmniejsza z podanych skal spełniająca warunek to 1 cm – ${na}.`);
  }
  if (typ === 'procent') {
    const w = czesci[i] * 5;
    return liczba(los, id(temat, ...t, i), `${dane} Jaki procent diagramu kołowego powinien zająć wycinek „${nazwy[i]}”?`, w, '%',
      [t[i], czesci[i] * 18, 100 - w, u(t[i] * 100, N - t[i])],
      `Wszystkich osób jest ${N}. Udział: ${t[i]} : ${N} = ${dz(u(t[i], N))}, czyli ${w}%.`);
  }
  if (typ === 'kat') {
    const w = czesci[i] * 18;
    return liczba(los, id(temat, ...t, i), `${dane} Jaką miarę powinien mieć kąt wycinka „${nazwy[i]}” na diagramie kołowym?`, w, '°',
      [t[i], czesci[i] * 5, 360 - w, czesci[i] * 36],
      `Wszystkich osób jest ${N}, a całe koło to 360°. Kąt: ${t[i]} : ${N} · 360 = ${w}, czyli ${w}°.`);
  }
  if (typ === 'punkty') {
    const y = rozne(4, () => los.calkowita(1, 15));
    const zapis = (xs, ys) => xs.map((x, j) => `(${x}; ${ys[j]})`).join(', ');
    const xs = [1, 2, 3, 4];
    const przes = [...y.slice(1), y[0]];
    return wybor(los, id(...y), `Liczby książek wypożyczonych w kolejnych tygodniach (1–4) to: ${y.join(', ')}. Które punkty (tydzień; liczba książek) należy zaznaczyć na wykresie?`,
      zapis(xs, y), [zapis(y, xs), zapis(xs, przes), zapis(xs, [...y].reverse()), zapis(xs, y.map((v) => v + 1))],
      'Pierwsza współrzędna to numer tygodnia, a druga – liczba książek z tego tygodnia.');
  }
  if (typ === 'zestaw-procentow' || typ === 'zestaw-katow') {
    const [mnoznik, znak, calosc] = typ === 'zestaw-procentow' ? [5, '%', '100%'] : [18, '°', '360°'];
    const zapis = (c) => c.map((v) => `${v * mnoznik}${znak}`).join(', ');
    const zle = [[...czesci.slice(1), czesci[0]], [...czesci].reverse(), [czesci[1], czesci[0], czesci[3], czesci[2]], [czesci[0] + 1, czesci[1] - 1, czesci[2], czesci[3]], [czesci[0], czesci[1], czesci[2] + 1, czesci[3] - 1]]
      .filter((c) => c.every((v) => v > 0)).map(zapis);
    if (new Set(zle.filter((z) => z !== zapis(czesci))).size < 3) return null;
    return wybor(los, id(temat, ...t), `${dane} Który zestaw ${typ === 'zestaw-katow' ? 'kątów wycinków' : 'procentów'} diagramu kołowego (w tej samej kolejności) jest poprawny?`, zapis(czesci), zle,
      `Wszystkich osób jest ${N}, a całe koło to ${calosc}. Udziały kolejnych grup: ${t.map((v, j) => `${v} z ${N} to ${czesci[j] * mnoznik}${znak}`).join(', ')}.`);
  }
  if (typ === 'brakujacy-kat') {
    const inne = czesci.filter((_, j) => j !== i).map((c) => c * 18);
    const w = czesci[i] * k;
    return liczba(los, id(temat, i, k, ...czesci), `Diagram kołowy przedstawia odpowiedzi ${N} osób (temat: ${temat}). Trzy wycinki mają kąty ${inne.join('°, ')}°. Ile osób odpowiada czwartemu wycinkowi?`, w, '',
      [360 - suma(inne), czesci[i] * 5, N - w, u(N, 4)],
      `Czwarty kąt: 360° − (${inne.join('° + ')}°) = ${czesci[i] * 18}°. Liczba osób: ${czesci[i] * 18} : 360 · ${N} = ${w}.`);
  }
  if (typ === 'liczba-z-kata') {
    const kat = czesci[i] * 18;
    return liczba(los, id(temat, i, t[i], kat), `Na diagramie kołowym (temat: ${temat}) wycinek o kącie ${kat}° odpowiada ${t[i]} ${t[i] === 1 ? 'osobie' : 'osobom'}. Ile osób wzięło udział w ankiecie?`, N, '',
      [t[i] * 100 / 5, 360 - kat, t[i] + kat, u(t[i] * 100, czesci[i] * 10)],
      `Koło to 360°, więc wszystkich osób jest ${t[i]} · 360 : ${kat} = ${N}.`);
  }
  const [a, b] = los.tasuj([2, 4, 5, 8, 10]);
  const h = los.calkowita(1, 6) * b;
  const w = u(h * a, b);
  return liczba(los, id(a, b, h), `Na diagramie słupkowym, na którym 1 cm oznacza ${a} ${formy(a, 'osobę', 'osoby', 'osób')}, słupek ma ${dz(h)} cm. Jaką wysokość będzie miał ten słupek, gdy 1 cm będzie oznaczać ${b} ${formy(b, 'osobę', 'osoby', 'osób')}?`, w, 'cm',
    [u(h * b, a), h, h * a, h + a - b],
    `Liczba osób na słupku to ${dz(h)} · ${a} = ${dz(h * a)}. W nowej skali: ${dz(h * a)} : ${b} = ${dz(w)} cm.`);
});

export default [analiza, diagramy];
