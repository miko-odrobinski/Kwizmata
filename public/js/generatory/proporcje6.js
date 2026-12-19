// Klasa VI – droga, prędkość i czas oraz (rozszerzenie) stosunek i proporcjonalność.

import { generator, lb, u, dz, trzy, trzyWymierne, formy, rozne, rosnaco, zJednostka } from './pomoc.js';
import { nwd } from './ulamki.js';
import { zTalii } from './talia5.js';

const g = (nazwa, typy, zbuduj) => generator(`kl6.proporcje.${nazwa}`, 'proporcje', `kl6.${nazwa}`, zTalii(typy, zbuduj));

const wynik = (los, klucz, tresc, w, jednostka, bledy, opis) => {
  const jako = (x) => zJednostka(x, jednostka);
  return {
    klucz,
    tresc,
    poprawna: jako(w),
    dystraktory: trzy(los, w, bledy.filter(Number.isInteger), jako),
    omowienie: `${opis} Odpowiedź: ${lb(w)} ${jednostka}.`,
  };
};

// --- Droga, prędkość i czas ---

const POJAZDY = [
  { kto: 'Rowerzysta', v: [10, 24] },
  { kto: 'Pociąg', v: [60, 140] },
  { kto: 'Autobus', v: [40, 80] },
  { kto: 'Samochód', v: [50, 120] },
];

// Czas w minutach: "45 min", "2 h", "2 h 15 min".
const czas = (t) => {
  const h = Math.floor(t / 60);
  const m = t % 60;
  return [h ? `${h} h` : '', m ? `${m} min` : ''].filter(Boolean).join(' ');
};
const godzina = (t) => `${Math.floor(t / 60) % 24}:${String(t % 60).padStart(2, '0')}`;

// Losuje prędkość (wielokrotność 4) i czas w kwadransach tak, aby droga była całkowita.
function przejazd(los) {
  const p = los.wybierz(POJAZDY);
  const v = 4 * los.calkowita(Math.ceil(p.v[0] / 4), Math.floor(p.v[1] / 4));
  const kwadranse = los.wybierz([2, 3, 5, 6, 7, 9, 10]);
  return { ...p, v, t: 15 * kwadranse, s: (v / 4) * kwadranse };
}

const droga = g('droga-predkosc-czas', [['droga', 'predkosc', 'czas'], ['droga-min', 'predkosc-min', 'na-ms', 'na-kmh'], ['spotkanie', 'przyjazd', 'porownanie', 'postoj']], (los, poziom, typ) => {
  const klucz = (dane) => `kl6.droga-predkosc-czas:${typ}:${dane}`;
  if (poziom === 1) {
    const p = los.wybierz(POJAZDY);
    const v = los.calkowita(...p.v);
    const t = los.calkowita(2, 6);
    const s = v * t;
    if (typ === 'droga') {
      return wynik(los, klucz(`${p.kto}:${v}:${t}`), `${p.kto} porusza się z prędkością ${v} km/h. Jaką drogę pokona w ciągu ${t} h?`, s, 'km', [v + t, s + v, s - v, v],
        `Droga to prędkość razy czas: ${v} · ${t} = ${s} km.`);
    }
    if (typ === 'predkosc') {
      return wynik(los, klucz(`${p.kto}:${s}:${t}`), `${p.kto} pokonuje ${s} km w ciągu ${t} h, jadąc ze stałą prędkością. Jaka to prędkość?`, v, 'km/h', [s - t, v + t, s * t, v + 10],
        `Prędkość to droga podzielona przez czas: ${s} : ${t} = ${v} km/h.`);
    }
    return wynik(los, klucz(`${p.kto}:${s}:${v}`), `${p.kto} ma do pokonania ${s} km i porusza się z prędkością ${v} km/h. Ile godzin potrwa podróż?`, t, 'h', [t + 1, t - 1, s - v, t + 2],
      `Czas to droga podzielona przez prędkość: ${s} : ${v} = ${t} h.`);
  }
  if (typ === 'droga-min') {
    const p = przejazd(los);
    return wynik(los, klucz(`${p.kto}:${p.v}:${p.t}`), `${p.kto} porusza się z prędkością ${p.v} km/h przez ${czas(p.t)}. Jaką drogę pokona?`, p.s, 'km', [p.v * p.t, p.s + p.v, p.s - p.v / 4, p.v * Math.floor(p.t / 60) + (p.t % 60)],
      `${czas(p.t)} to ${p.t} min, czyli ${dz(u(p.t, 60))} h. Droga: ${p.v} · ${dz(u(p.t, 60))} = ${p.s} km.`);
  }
  if (typ === 'predkosc-min') {
    const p = przejazd(los);
    return wynik(los, klucz(`${p.kto}:${p.s}:${p.t}`), `${p.kto} pokonuje ${p.s} km w czasie ${czas(p.t)}, poruszając się ze stałą prędkością. Jaka to prędkość w km/h?`, p.v, 'km/h', [p.s * p.t, p.v + 10, p.v - 10, Math.round(p.s / (p.t / 100))],
      `${czas(p.t)} to ${dz(u(p.t, 60))} h. Prędkość: ${p.s} : ${dz(u(p.t, 60))} = ${p.v} km/h.`);
  }
  if (typ === 'na-ms' || typ === 'na-kmh') {
    const ms = 5 * los.calkowita(1, 8);
    const kmh = (ms * 18) / 5;
    if (typ === 'na-ms') {
      return wynik(los, klucz(kmh), `Ile metrów na sekundę to prędkość ${kmh} km/h?`, ms, 'm/s', [(kmh * 18) / 5, kmh * 1000, Math.round(kmh / 60), ms + 5, ms * 2],
        `${kmh} km w godzinę to ${lb(kmh * 1000)} m w 3600 s, więc ${lb(kmh * 1000)} : 3600 = ${ms} m/s.`);
    }
    return wynik(los, klucz(ms), `Ile kilometrów na godzinę to prędkość ${ms} m/s?`, kmh, 'km/h', [ms * 60, (ms * 5) / 18, ms * 36, kmh - ms],
      `W godzinę (3600 s) pokonamy ${ms} · 3600 = ${lb(ms * 3600)} m, czyli ${kmh} km, więc to ${kmh} km/h.`);
  }
  if (typ === 'spotkanie') {
    const [v1, v2] = [5 * los.calkowita(2, 16), 5 * los.calkowita(2, 16)];
    const t = los.calkowita(2, 5);
    const s = (v1 + v2) * t;
    return wynik(los, klucz(`${rosnaco([v1, v2])}:${s}`), `Z dwóch miejscowości odległych o ${s} km wyjechały jednocześnie naprzeciw siebie dwa pojazdy: jeden z prędkością ${v1} km/h, drugi ${v2} km/h. Po ilu godzinach się spotkają?`, t, 'h',
      [Math.round(s / v1), Math.round(s / v2), t + 1, 2 * t],
      `W ciągu godziny pojazdy zbliżają się o ${v1} + ${v2} = ${v1 + v2} km. Czas: ${s} : ${v1 + v2} = ${t} h.`);
  }
  if (typ === 'przyjazd') {
    const p = przejazd(los);
    const start = 60 * los.calkowita(6, 17) + 5 * los.calkowita(0, 11);
    const koniec = start + p.t;
    const jako = (x) => ({ tekst: godzina(x), wartosc: x });
    return {
      klucz: klucz(`${p.kto}:${start}:${p.s}:${p.v}`),
      tresc: `${p.kto} wyrusza o godzinie ${godzina(start)} i ma do pokonania ${p.s} km ze stałą prędkością ${p.v} km/h. O której godzinie dotrze na miejsce?`,
      poprawna: jako(koniec),
      dystraktory: trzy(los, koniec, [start + Math.floor(p.t / 60) * 100 + (p.t % 60), koniec + 15, koniec - 15, koniec + 60], jako, { krok: 30 }),
      omowienie: `Czas jazdy: ${p.s} : ${p.v} = ${dz(u(p.t, 60))} h, czyli ${czas(p.t)}. Dodajemy go do godziny ${godzina(start)}. Odpowiedź: ${godzina(koniec)}.`,
    };
  }
  if (typ === 'porownanie') {
    const ms = 5 * los.calkowita(2, 7);
    const kmh = (ms * 18) / 5;
    const inna = kmh + los.wybierz([-1, 1]) * los.calkowita(2, 15);
    const w = Math.abs(inna - kmh);
    return wynik(los, klucz(`${ms}:${inna}`), `Pojazd A jedzie z prędkością ${ms} m/s, a pojazd B z prędkością ${inna} km/h. O ile km/h różnią się ich prędkości?`, w, 'km/h',
      [Math.abs(inna - ms), kmh, w + 10, w * 2],
      `Zamieniamy: ${ms} m/s to ${kmh} km/h. Różnica: ${Math.max(inna, kmh)} − ${Math.min(inna, kmh)} = ${w} km/h.`);
  }
  const v = 2 * los.calkowita(5, 10);
  const [t1, t2] = [los.calkowita(1, 3), los.calkowita(1, 3)];
  const p = los.wybierz([15, 30, 45]);
  const t = (t1 + t2) * 60 + p;
  const s = v * (t1 + t2);
  const jako = (x) => ({ tekst: czas(x), wartosc: x });
  return {
    klucz: klucz(`${v}:${t1}:${t2}:${p}`),
    tresc: `Turysta na rowerze jedzie ze stałą prędkością ${v} km/h. Przejeżdża ${v * t1} km, odpoczywa ${p} min i przejeżdża jeszcze ${v * t2} km. Ile czasu trwa cała wycieczka?`,
    poprawna: jako(t),
    dystraktory: trzy(los, t, [t - p, t + p, t + 60, t - 60], jako, { krok: 15 }),
    omowienie: `Jazda: ${s} : ${v} = ${t1 + t2} h. Doliczamy postój ${p} min. Odpowiedź: ${czas(t)}.`,
  };
});

// --- Stosunek, podział i proporcjonalność (rozszerzenie) ---

const stosunek = (a, b) => {
  const d = nwd(a, b);
  return `${a / d} : ${b / d}`;
};
const odpStosunek = (a, b) => {
  const d = nwd(a, b);
  return { tekst: stosunek(a, b), wartosc: u(a / d, b / d) };
};
const paraWzgledna = (los, max) => {
  for (;;) {
    const [a, b] = rozne(2, () => los.calkowita(1, max));
    if (nwd(a, b) === 1) return [a, b];
  }
};

const proporcjonalnosc = g('proporcjonalnosc', [['stosunek', 'wprost', 'czesc'], ['stosunek-jednostki', 'podzial', 'wprost', 'brakujaca'], ['trzy-czesci', 'roznica', 'odwrotnie']], (los, poziom, typ) => {
  const klucz = (dane) => `kl6.proporcjonalnosc:${typ}:${dane}`;
  const [a, b] = paraWzgledna(los, poziom === 1 ? 5 : 9);
  const k = los.calkowita(2, poziom === 1 ? 9 : 15);

  if (typ === 'stosunek' || typ === 'stosunek-jednostki') {
    const jednostki = typ === 'stosunek-jednostki';
    let [x, y] = [a * k, b * k];
    let tresc = `W klubie liczba dziewczynek wynosi ${x}, a liczba chłopców ${y}. Jaki jest stosunek liczby dziewczynek do liczby chłopców?`;
    let opis = `Stosunek ${x} : ${y} skracamy przez ${k}.`;
    let dane = `${x}:${y}`;
    let zamiana = 1;
    if (jednostki) {
      const [duza, mala, ile] = los.wybierz([['m', 'cm', 100], ['kg', 'dag', 100], ['h', 'min', 60]]);
      const duze = los.calkowita(1, 3);
      y = duze * ile;
      x = los.wybierz([ile / 5, ile / 4, ile / 2, (ile * 3) / 4, (ile * 3) / 2]);
      zamiana = ile;
      tresc = `Jaki jest stosunek wielkości ${x} ${mala} do wielkości ${duze} ${duza}?`;
      opis = `Najpierw ta sama jednostka: ${duze} ${duza} = ${y} ${mala}. Stosunek ${x} : ${y} skracamy przez ${nwd(x, y)}.`;
      dane = `${x}${mala}:${duze}${duza}`;
    }
    const d = nwd(x, y);
    const [p, q] = [x / d, y / d];
    const kandydaci = [[q, p], [p, p + q], [p + 1, q], [p, q + 1], [x, y / zamiana]];
    const rozneOd = new Map(kandydaci.filter(([m, n]) => n && u(m, n).porownaj(u(p, q)) !== 0).map(([m, n]) => [String(u(m, n)), odpStosunek(m, n)]));
    return {
      klucz: klucz(dane),
      tresc,
      poprawna: odpStosunek(x, y),
      // Zamieniona kolejność to najczęstsza pomyłka, więc pojawia się zawsze.
      dystraktory: [...rozneOd.values()].slice(0, 1).concat(los.tasuj([...rozneOd.values()].slice(1)).slice(0, 2)),
      omowienie: `${opis} Odpowiedź: ${p} : ${q}.`,
    };
  }
  if (typ === 'wprost') {
    const cena = los.calkowita(2, 12);
    const [n, m] = rozne(2, () => los.calkowita(2, poziom === 1 ? 9 : 20));
    if (poziom === 1) {
      return wynik(los, klucz(`${n}:${cena}:${m}`), `${n} ${formy(n, 'jednakowy zeszyt kosztuje', 'jednakowe zeszyty kosztują', 'jednakowych zeszytów kosztuje')} ${n * cena} zł. Ile ${formy(m, 'kosztuje', 'kosztują', 'kosztuje')} ${m} ${formy(m, 'taki zeszyt', 'takie zeszyty', 'takich zeszytów')}?`, m * cena, 'zł',
        [n * cena + (m - n), n * cena * m, cena, m * cena + cena],
        `Jeden zeszyt: ${n * cena} : ${n} = ${cena} zł. Razem: ${m} · ${cena} = ${m * cena} zł.`);
    }
    const osoby = 2 * los.calkowita(2, 4);
    const porcja = 25 * los.calkowita(2, 8);
    const nowe = osoby + los.calkowita(1, 6);
    return wynik(los, klucz(`przepis:${osoby}:${porcja}:${nowe}`), `Przepis dla ${osoby} osób wymaga ${osoby * porcja} g mąki. Ile mąki potrzeba dla ${nowe} osób, przy takiej samej porcji na osobę?`, nowe * porcja, 'g',
      [osoby * porcja + (nowe - osoby), osoby * porcja + porcja, nowe * porcja + porcja, osoby * porcja * 2],
      `Na jedną osobę: ${osoby * porcja} : ${osoby} = ${porcja} g. Dla ${nowe} osób: ${nowe} · ${porcja} = ${lb(nowe * porcja)} g.`);
  }
  const suma = (a + b) * k;
  if (typ === 'czesc' || typ === 'podzial') {
    const dluzsza = typ === 'czesc' ? (los.liczba() < 0.5 ? 'pierwsza' : 'druga') : 'większa';
    const czesc = dluzsza === 'pierwsza' ? a : dluzsza === 'druga' ? b : Math.max(a, b);
    const w = czesc * k;
    return wynik(los, klucz(`${suma}:${a}:${b}:${dluzsza}`), `Wstążkę o długości ${suma} cm pocięto na dwie części w stosunku ${a} : ${b}. Jaką długość ma ${dluzsza} część?`, w, 'cm',
      [suma - w, Math.round(suma / 2), czesc, Math.round(suma / czesc)],
      `Razem jest ${a} + ${b} = ${a + b} równych udziałów po ${suma} : ${a + b} = ${k} cm. Szukana część: ${czesc} · ${k} = ${w} cm.`);
  }
  if (typ === 'brakujaca') {
    // Każda odpowiedź dostaje formę rzeczownika zgodną ze swoją liczbą.
    const kulki = (n) => ({ tekst: `${lb(n)} ${formy(n, 'kulka', 'kulki', 'kulek')}`, wartosc: n });
    return {
      klucz: klucz(`${a}:${b}:${k}`),
      tresc: `Liczby kulek czerwonych i niebieskich są w stosunku ${a} : ${b}. Czerwonych jest ${a * k}. Ile jest niebieskich?`,
      poprawna: kulki(b * k),
      dystraktory: trzy(los, b * k, [a * k + (b - a), (a + b) * k, b * k + b, a * k * b], kulki),
      omowienie: `Jeden udział to ${a * k} : ${a} = ${k}. Niebieskich: ${b} · ${k} = ${b * k}. Odpowiedź: ${kulki(b * k).tekst}.`,
    };
  }
  if (typ === 'trzy-czesci') {
    const c = los.calkowita(2, 7);
    const razem = (a + b + c) * k;
    const udzialy = [a, b, c];
    const max = Math.max(...udzialy);
    const w = max * k;
    return wynik(los, klucz(`${razem}:${udzialy}`), `Trzy osoby dzielą ${razem} zł w stosunku ${a} : ${b} : ${c}. Ile złotych wynosi największa część?`, w, 'zł',
      [Math.round(razem / 3), razem - w, Math.min(...udzialy) * k, Math.round(razem / max)],
      `Udziałów jest ${a} + ${b} + ${c} = ${a + b + c}, każdy po ${k} zł. Największa część: ${max} · ${k} = ${w} zł.`);
  }
  if (typ === 'roznica') {
    const [m, w_] = rosnaco([a, b]);
    const r = (w_ - m) * k;
    return wynik(los, klucz(`${m}:${w_}:${k}`), `Długości dwóch desek są w stosunku ${m} : ${w_}, a dłuższa ma o ${r} cm więcej niż krótsza. Jaka jest łączna długość obu desek?`, (m + w_) * k, 'cm',
      [(m + w_) * r, w_ * k, r * 2, (m + w_) * k + r],
      `Różnica to ${w_} − ${m} = ${w_ - m} udziałów, więc jeden udział ma ${r} : ${w_ - m} = ${k} cm. Razem: ${m + w_} · ${k} = ${(m + w_) * k} cm.`);
  }
  const [p, dni, q] = los.wybierz([[4, 6, 8], [3, 8, 6], [6, 10, 4], [5, 12, 3], [8, 9, 6], [2, 15, 5], [4, 9, 6], [6, 8, 12], [10, 6, 4], [3, 12, 9]]);
  const m = los.calkowita(1, 4);
  const praca = p * dni * m;
  const w = praca / q;
  const t = u(w);
  const jako = (x) => ({ tekst: `${dz(x)} ${x.mianownik !== 1n ? 'dnia' : x.licznik === 1n ? 'dzień' : 'dni'}`, wartosc: x });
  return {
    klucz: klucz(`${p}:${dni * m}:${q}`),
    tresc: `${p} malarzy pracujących w jednakowym tempie pomaluje płot w ${dni * m} dni. W ile dni zrobi to ${q} takich malarzy?`,
    poprawna: jako(t),
    dystraktory: trzyWymierne(los, t, [u(Math.round((dni * m * q) / p)), u(dni * m + (q - p)), u(dni * m), u(dni * m + p - q)], u(1), jako),
    omowienie: `Im więcej malarzy, tym krócej trwa praca. Cała praca to ${p} · ${dni * m} = ${praca} dniówek, więc ${q} malarzy potrzebuje ${praca} : ${q} = ${w} dni. Odpowiedź: ${jako(t).tekst}.`,
  };
});

export default [droga, proporcjonalnosc];
