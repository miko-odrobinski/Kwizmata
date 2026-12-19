// Klasa VI – wieloetapowe zadania praktyczne (XIV.1–4, 6, 7).
//
// Uczeń wybiera metodę (XIV.2), łączy informacje, z których nie wszystkie są
// potrzebne (XIV.1, XIV.3), liczy w kilku etapach (XIV.4), sprawdza cudze
// rozwiązanie (XIV.6) i dopasowuje zadanie do obliczenia (XIV.7, tylko tyle).
// Droga–prędkość i procenty mają osobne generatory i tu się nie powtarzają.

import { generator, lb, u, dz, trzy, formy, zJednostka } from './pomoc.js';
import { zTalii } from './talia5.js';

const klucz = (typ, ...dane) => `kl6.zadania-wieloetapowe:${typ}:${dane.join(':')}`;

const liczbowe = (los, w, jednostka, bledy, opcje) => {
  const jako = (x) => zJednostka(x, jednostka);
  return { poprawna: jako(w), dystraktory: trzy(los, w, bledy.filter(Number.isInteger), jako, opcje) };
};
const zadanie = (id, tresc, odpowiedzi, opis) => ({
  klucz: id,
  tresc,
  ...odpowiedzi,
  omowienie: `${opis} Odpowiedź: ${odpowiedzi.poprawna.tekst ?? odpowiedzi.poprawna}.`,
});
const zGory = (a, b) => Math.ceil(a / b);
const godzina = (t) => `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
const zegar = (x) => ({ tekst: godzina(x), wartosc: x });
const odm = (n, jeden, kilka, wiele) => `${n} ${formy(n, jeden, kilka, wiele)}`;
const osob = (n) => odm(n, 'osoba', 'osoby', 'osób');

const TYPY = {
  // --- Poziom 1: dwa etapy ---
  opakowania(los) {
    const [co, biernik, ...formyNaczynia] = los.wybierz([['jajka', 'wytłaczanek', 'wytłaczanka', 'wytłaczanki', 'wytłaczanek'], ['bułki', 'toreb', 'torba', 'torby', 'toreb'], ['soki', 'zgrzewek', 'zgrzewka', 'zgrzewki', 'zgrzewek']]);
    const ileNaczyn = (x) => ({ tekst: odm(x, ...formyNaczynia), wartosc: x });
    const po = los.wybierz([6, 8, 10, 12]);
    const osoby = los.calkowita(9, 30);
    const na = los.calkowita(2, 3);
    const n = osoby * na;
    const w = zGory(n, po);
    if (n % po === 0) return null;
    return zadanie(klucz('opakowania', co, po, osoby, na),
      `Na piknik potrzeba po ${na} sztuki na osobę, a uczestników jest ${osoby}. Kupujemy ${co} pakowane po ${po} sztuk. Ile co najmniej ${biernik} trzeba kupić?`,
      { poprawna: ileNaczyn(w), dystraktory: trzy(los, w, [Math.floor(n / po), zGory(osoby, po), n - po, w + 1], ileNaczyn) },
      `Potrzeba ${osoby} · ${na} = ${odm(n, 'sztuka', 'sztuki', 'sztuk')}. ${ileNaczyn(Math.floor(n / po)).tekst} to za mało (${odm(Math.floor(n / po) * po, 'sztuka', 'sztuki', 'sztuk')}), więc trzeba kupić ${w}.`);
  },
  godzinaWyjscia(los) {
    const start = 60 * los.calkowita(9, 17) + 5 * los.calkowita(0, 11);
    const dojazd = 5 * los.calkowita(3, 9);
    const dojscie = 5 * los.calkowita(1, 3);
    const zapas = 5 * los.calkowita(1, 4);
    const w = start - zapas - dojazd - dojscie;
    return zadanie(klucz('wyjscie', start, dojazd, dojscie, zapas),
      `Seans zaczyna się o ${godzina(start)}. Ola chce być w kinie ${zapas} min wcześniej. Dojście na przystanek zajmuje ${dojscie} min, a jazda autobusem ${dojazd} min (czekania na autobus nie liczymy). O której najpóźniej musi wyjść z domu?`,
      { poprawna: zegar(w), dystraktory: trzy(los, w, [start - dojazd - dojscie, start - dojazd - zapas, w + 2 * zapas, start - dojazd], zegar, { krok: 5 }) },
      `Od godziny seansu cofamy kolejno: zapas ${zapas} min, jazdę ${dojazd} min i dojście ${dojscie} min, razem ${zapas + dojazd + dojscie} min.`);
  },
  jakieDzialanie(los) {
    const n = los.calkowita(3, 8);
    const [cena, wstep] = [los.calkowita(12, 30), los.calkowita(4, 11)];
    const kwota = n * (cena + wstep) + los.calkowita(5, 40);
    const poprawna = `${kwota} − ${n} · (${cena} + ${wstep})`;
    return {
      klucz: klucz('dzialanie', n, cena, wstep, kwota),
      tresc: `Tata ma ${kwota} zł. Dla ${n} osób kupuje bilety: każda osoba płaci ${cena} zł za kolejkę i ${wstep} zł za wstęp na wieżę. Które wyrażenie pokazuje, ile złotych mu zostanie?`,
      poprawna,
      dystraktory: [`${kwota} − ${n} · ${cena} + ${wstep}`, `(${kwota} − ${n}) · (${cena} + ${wstep})`, `${kwota} − (${n} + ${cena} + ${wstep})`],
      omowienie: `Jedna osoba płaci ${cena} + ${wstep} zł, a wszyscy (${osob(n)}) ${n} razy tyle. Ten koszt odejmujemy od ${kwota} zł. Odpowiedź: ${poprawna}.`,
    };
  },
  potrzebne(los) {
    const n = los.calkowita(3, 9);
    const cena = los.calkowita(3, 9);
    const scena = los.wybierz([
      { co: `Kupiono ${odm(n, 'karnet', 'karnety', 'karnetów')} na basen po ${cena * 10} zł.`, pytanie: 'Ile reszty otrzyma kupujący?', brak: 'kwota, którą zapłacono', powod: 'Reszta to zapłacona kwota minus koszt karnetów, a kosztu nie da się od niczego odjąć bez tej kwoty.', zle: ['głębokość basenu', 'godzina otwarcia basenu', 'liczba torów'] },
      { co: `Działka ma kształt prostokąta o długości ${n * 10} m.`, pytanie: 'Ile metrów siatki potrzeba na ogrodzenie?', brak: 'szerokość działki', powod: 'Ogrodzenie to obwód prostokąta, a do obwodu potrzebne są oba wymiary.', zle: ['cena metra siatki', 'liczba drzew na działce', 'adres działki'] },
      { co: `Autokar przejechał ${n * cena * 10} km.`, pytanie: 'Jaka była jego prędkość, jeśli jechał równym tempem?', brak: 'czas jazdy', powod: 'Prędkość to droga podzielona przez czas, a znana jest tylko droga.', zle: ['liczba pasażerów', 'cena biletu', 'kolor autokaru'] },
      { co: `W klasie zebrano po ${cena} zł od ucznia na wycieczkę.`, pytanie: 'Ile pieniędzy zebrano razem?', brak: 'liczba uczniów, którzy wpłacili', powod: 'Zebrana suma to wpłata jednego ucznia razy liczba wpłacających.', zle: ['cel wycieczki', 'data wycieczki', 'liczba opiekunów, którzy nie płacą'] },
    ]);
    return {
      klucz: klucz('potrzebne', scena.co),
      tresc: `${scena.co} ${scena.pytanie} Której informacji brakuje, aby to obliczyć?`,
      poprawna: scena.brak,
      dystraktory: scena.zle,
      omowienie: `${scena.powod} Pozostałe propozycje nie wchodzą do obliczenia. Odpowiedź: ${scena.brak}.`,
    };
  },
  zbiorka(los) {
    const ileTygodni = (x) => ({ tekst: odm(x, 'tydzień', 'tygodnie', 'tygodni'), wartosc: x });
    const tydzien = 5 * los.calkowita(2, 9);
    const mam = 5 * los.calkowita(2, 20);
    const tygodnie = los.calkowita(4, 12);
    const cena = mam + tydzien * tygodnie - los.calkowita(0, tydzien - 1);
    const wzrost = los.calkowita(5, 16);
    return zadanie(klucz('zbiorka', tydzien, mam, cena),
      `Staś ma ${wzrost} lat i odkłada ${tydzien} zł tygodniowo. Ma już ${mam} zł, a chce kupić lunetę za ${cena} zł. Po ilu tygodniach będzie go na nią stać?`,
      { poprawna: ileTygodni(tygodnie), dystraktory: trzy(los, tygodnie, [zGory(cena, tydzien), Math.floor((cena - mam) / tydzien), tygodnie + 2], ileTygodni) },
      `Brakuje ${cena} − ${mam} = ${cena - mam} zł. Po ${tygodnie - 1} tygodniach odłoży ${(tygodnie - 1) * tydzien} zł (za mało), po ${tygodnie} – ${tygodnie * tydzien} zł. Wiek Stasia nie jest potrzebny.`);
  },

  // --- Poziom 2: trzy etapy ---
  paliwo(los) {
    const spalanie = los.calkowita(5, 9);
    const km = 50 * los.calkowita(2, 9);
    const cena = los.calkowita(6, 8);
    const litry = u(spalanie * km, 100);
    const koszt = litry.pomnoz(u(cena));
    if (koszt.mianownik !== 1n) return null;
    const w = Number(koszt.licznik) * 2;
    return zadanie(klucz('paliwo', spalanie, km, cena),
      `Samochód spala ${spalanie} l benzyny na 100 km. Litr benzyny kosztuje ${cena} zł. Ile będzie kosztować paliwo na drogę ${km} km i z powrotem tą samą trasą?`,
      liczbowe(los, w, 'zł', [w / 2, spalanie * km * cena / 100 + cena, 2 * spalanie * cena, w + 2 * cena], { krok: cena }),
      `W obie strony to ${2 * km} km. Zużycie: ${2 * km} : 100 · ${spalanie} = ${dz(litry.pomnoz(u(2)))} l. Koszt: ${dz(litry.pomnoz(u(2)))} · ${cena} = ${lb(w)} zł.`);
  },
  malowanie(los) {
    const a = los.calkowita(3, 7);
    const b = los.calkowita(3, 6);
    const h = 3;
    const otwory = los.calkowita(3, 7);
    const wydajnosc = los.wybierz([8, 10, 12]);
    const warstwy = 2;
    const sciany = 2 * (a + b) * h - otwory;
    const w = zGory(sciany * warstwy, wydajnosc);
    return zadanie(klucz('malowanie', a, b, otwory, wydajnosc),
      `Pokój ma ${a} m długości, ${b} m szerokości i ${h} m wysokości. Drzwi i okno zajmują razem ${otwory} m². Ściany (bez sufitu) malujemy ${warstwy} razy. Litr farby wystarcza na ${wydajnosc} m². Ile pełnych litrów farby trzeba kupić?`,
      liczbowe(los, w, 'l', [zGory(sciany, wydajnosc), zGory((sciany + otwory) * warstwy, wydajnosc), Math.floor((sciany * warstwy) / wydajnosc), zGory(a * b * warstwy, wydajnosc), w + 1]),
      `Ściany: 2 · (${a} + ${b}) · ${h} − ${otwory} = ${sciany} m². Dwie warstwy: ${sciany * warstwy} m². Dzielimy przez ${wydajnosc} m² z litra i bierzemy tyle pełnych litrów, żeby wystarczyło: ${w} · ${wydajnosc} = ${w * wydajnosc} m², a ${w - 1} l to za mało.`);
  },
  wycieczka(los) {
    const uczniowie = los.calkowita(22, 30);
    const opiekunowie = los.calkowita(2, 4);
    const bilet = los.calkowita(8, 25);
    const naUcznia = los.calkowita(20, 45);
    const autokar = uczniowie * naUcznia;
    const w = naUcznia + bilet;
    return zadanie(klucz('wycieczka', uczniowie, opiekunowie, bilet, autokar),
      `Na wycieczkę jedzie ${uczniowie} uczniów i ${osob(opiekunowie)} z opieki. Autokar kosztuje ${lb(autokar)} zł i płacą za niego po równo tylko uczniowie. Każdy uczeń kupuje też bilet do muzeum za ${bilet} zł, opiekunowie wchodzą bezpłatnie. Ile płaci jeden uczeń?`,
      liczbowe(los, w, 'zł', [naUcznia, autokar % (uczniowie + opiekunowie) === 0 ? autokar / (uczniowie + opiekunowie) + bilet : w - 2, w + bilet, autokar + bilet]),
      `Autokar na ucznia: ${lb(autokar)} : ${uczniowie} = ${naUcznia} zł. Z biletem: ${naUcznia} + ${bilet} = ${w} zł. Liczba opiekunów nie wpływa na wynik.`);
  },
  dwieOferty(los) {
    const n = 3 * los.calkowita(2, 8);
    const cena = los.calkowita(4, 12);
    const rabat = los.calkowita(1, 3);
    const a = (n - n / 3) * cena;
    const b = n * (cena - rabat);
    if (a === b) return null;
    const tansza = a < b ? 'A' : 'B';
    const w = Math.abs(a - b);
    const odp = (s, x) => ({ tekst: `w sklepie ${s}, o ${x} zł`, wartosc: `${s}${x}` });
    const inna = tansza === 'A' ? 'B' : 'A';
    return {
      klucz: klucz('oferty', n, cena, rabat),
      tresc: `Potrzeba ${n} zeszytów po ${cena} zł. Sklep A: co trzeci zeszyt gratis. Sklep B: każdy zeszyt tańszy o ${rabat} zł. Gdzie zapłacimy mniej i o ile?`,
      poprawna: odp(tansza, w),
      dystraktory: [odp(inna, w), odp(tansza, w + cena), odp(inna, w + cena)],
      omowienie: `A: płacimy za ${odm(n - n / 3, 'zeszyt', 'zeszyty', 'zeszytów')}, czyli ${n - n / 3} · ${cena} = ${a} zł. B: ${n} · ${cena - rabat} = ${b} zł. Różnica: ${w} zł. Odpowiedź: ${odp(tansza, w).tekst}.`,
    };
  },
  sprawdzRozwiazanie(los) {
    const n = los.calkowita(3, 8);
    const cena = los.calkowita(12, 29);
    const m = los.calkowita(2, 6);
    const drobne = los.calkowita(3, 9);
    const [k1, k2] = [n * cena, m * drobne];
    const suma = k1 + k2;
    // Banknot wystarcza także na zawyżone kwoty z błędnego rozwiązania.
    const banknot = suma + cena + drobne < 200 ? 200 : 500;
    // Błąd w jednym z trzech etapów (albo nigdzie); dalsze rachunki są zgodne z błędem.
    const etap = los.calkowita(0, 3);
    const p1 = k1 + (etap === 1 ? cena : 0);
    const p2 = k2 + (etap === 2 ? drobne : 0);
    const p3 = p1 + p2;
    const reszta = banknot - p3 + (etap === 3 ? 10 : 0);
    const opcje = ['w kroku 1', 'w kroku 2', 'w kroku 3', 'we wszystkich krokach jest dobrze'];
    const poprawna = opcje[etap === 0 ? 3 : etap - 1];
    return {
      klucz: klucz('sprawdz', n, cena, m, drobne, etap),
      tresc: [`Kupiono ${odm(n, 'bilet', 'bilety', 'biletów')} po ${cena} zł i ${odm(m, 'program', 'programy', 'programów')} po ${drobne} zł. Zapłacono banknotem ${banknot} zł. Zosia liczy resztę:`,
        `krok 1: ${n} · ${cena} = ${p1}`, `krok 2: ${m} · ${drobne} = ${p2}`, `krok 3: ${banknot} − (${p1} + ${p2}) = ${reszta}`,
        'Gdzie jest pierwszy błąd?'].join('\n'),
      poprawna,
      dystraktory: opcje.filter((x) => x !== poprawna),
      omowienie: `Poprawnie: ${n} · ${cena} = ${k1}, ${m} · ${drobne} = ${k2}, reszta ${banknot} − ${suma} = ${banknot - suma} zł. Odpowiedź: ${poprawna}.`,
    };
  },

  // --- Poziom 3: zależności, optymalizacja, układanie zadań ---
  transport(los) {
    const osoby = los.calkowita(50, 130);
    const [maly, duzy] = [los.wybierz([18, 20, 24]), los.wybierz([45, 50])];
    const cm = 100 * los.calkowita(5, 7);
    const cd = 100 * los.calkowita(9, 12);
    const warianty = [];
    for (let d = 0; d <= zGory(osoby, duzy); d++) {
      const m = Math.max(0, zGory(osoby - d * duzy, maly));
      warianty.push({ d, m, koszt: d * cd + m * cm });
    }
    const naj = warianty.reduce((x, y) => (y.koszt < x.koszt ? y : x));
    const tylkoD = zGory(osoby, duzy) * cd;
    const tylkoM = zGory(osoby, maly) * cm;
    const w = naj.koszt;
    return zadanie(klucz('transport', osoby, maly, duzy, cm, cd),
      `Trzeba przewieźć ${osob(osoby)}. Mały bus ma ${maly} miejsc i kosztuje ${cm} zł, duży autokar ma ${duzy} miejsc i kosztuje ${lb(cd)} zł. Można mieszać pojazdy. Jaki jest najmniejszy koszt przewozu wszystkich?`,
      liczbowe(los, w, 'zł', [tylkoD, tylkoM, w + cm, w - cm, w + cd - cm], { krok: 100 }),
      `Sprawdzamy kolejne liczby autokarów, a resztę osób wozimy busami: ${warianty.map((x) => `autokary: ${x.d}, busy: ${x.m}, koszt ${lb(x.koszt)} zł`).join('; ')}. Najtaniej jest ${lb(w)} zł.`);
  },
  kafelki(los) {
    const bok = los.wybierz([20, 25, 50]);
    const a = los.calkowita(2, 5);
    const b = los.calkowita(2, 4);
    const po = los.wybierz([8, 10, 12]);
    const cena = los.calkowita(35, 80);
    const sztuk = ((a * 100) / bok) * ((b * 100) / bok);
    const zapas = sztuk / 20;
    const razem = sztuk + Math.ceil(zapas);
    const paczki = zGory(razem, po);
    const w = paczki * cena;
    return zadanie(klucz('kafelki', a, b, bok, po, cena),
      `Podłogę ${a} m × ${b} m wykładamy kwadratowymi płytkami o boku ${bok} cm. Na docinki dokupujemy 1 płytkę zapasu na każde rozpoczęte 20 płytek. Paczka ma ${po} płytek i kosztuje ${cena} zł. Ile trzeba zapłacić?`,
      liczbowe(los, w, 'zł', [zGory(sztuk, po) * cena, Math.floor(razem / po) * cena, razem * cena, w + cena], { krok: cena }),
      `Płytki: ${(a * 100) / bok} · ${(b * 100) / bok} = ${sztuk}. Zapas: ${sztuk} płytek to ${odm(Math.ceil(zapas), 'rozpoczęta dwudziestka', 'rozpoczęte dwudziestki', 'rozpoczętych dwudziestek')}, więc dokupujemy ${odm(Math.ceil(zapas), 'płytkę', 'płytki', 'płytek')}, razem ${razem}. Paczek: ${paczki} (bo ${paczki - 1} · ${po} = ${(paczki - 1) * po} to za mało). Koszt: ${paczki} · ${cena} = ${lb(w)} zł.`);
  },
  wstecz(los) {
    const x = 4 * los.calkowita(10, 60);
    const bilet = los.calkowita(8, 30);
    const zostalo = (x * 3) / 4 - bilet;
    if (zostalo <= 0 || zostalo % 2) return null;
    const koniec = zostalo / 2;
    return zadanie(klucz('wstecz', x, bilet),
      `Hania wydała czwartą część swoich pieniędzy na książkę, potem ${bilet} zł na bilet, a potem połowę tego, co zostało, na prezent. Zostało jej ${koniec} zł. Ile miała na początku?`,
      liczbowe(los, x, 'zł', [4 * (koniec + bilet), 2 * koniec + bilet, (2 * koniec + bilet) * 2, x + 4], { krok: 4 }),
      `Liczymy od końca: przed prezentem było ${koniec} · 2 = ${zostalo} zł, przed biletem ${zostalo} + ${bilet} = ${zostalo + bilet} zł. To trzy czwarte całości, więc całość to ${zostalo + bilet} : 3 · 4 = ${x} zł.`);
  },
  ulozZadanie(los) {
    const n = los.calkowita(3, 9);
    const c = los.calkowita(4, 15);
    // Wystarcza także na dwa komplety biletów z błędnych propozycji; reszta jest parzysta.
    const k = 2 * n * c + (n * c) % 2 + 2 * los.calkowita(3, 30);
    const wyr = `(${k} − ${c} · ${n}) : 2`;
    const bilety = odm(n, 'bilet', 'bilety', 'biletów');
    const poprawna = `Ania miała ${k} zł, kupiła ${bilety} po ${c} zł, a resztę podzieliła po równo z bratem. Ile dostał brat?`;
    return {
      klucz: klucz('uloz', n, c, k),
      tresc: `Do którego zadania pasuje obliczenie ${wyr}?`,
      poprawna,
      dystraktory: [
        `Ania miała ${k} zł i kupiła ${bilety} po ${c} zł dla siebie i tyle samo dla brata. Ile jej zostało?`,
        `Ania miała ${k} zł, podzieliła je po równo z bratem i kupiła ${bilety} po ${c} zł. Ile jej zostało?`,
        `Ania miała ${k} zł, kupiła 2 bilety po ${c} zł, a resztę rozdzieliła po równo na ${odm(n, 'osobę', 'osoby', 'osób')}. Ile dostała każda?`,
      ],
      omowienie: `W ${wyr} najpierw liczymy koszt ${c} · ${n}, odejmujemy go od ${k}, a dopiero resztę dzielimy na 2. Odpowiedź: ${poprawna}`,
    };
  },
  etapy(los) {
    const dni = los.calkowita(4, 9);
    const psy = los.calkowita(2, 5);
    const porcja = 50 * los.calkowita(3, 9);
    const worek = los.wybierz([2, 3, 5]);
    const cena = los.calkowita(19, 60);
    const gramy = dni * psy * porcja;
    const worki = zGory(gramy, worek * 1000);
    const w = worki * cena;
    return zadanie(klucz('etapy', dni, psy, porcja, worek, cena),
      `W schronisku każdy z ${psy} psów dostaje codziennie po ${porcja} g karmy. Karma jest w workach po ${worek} kg, worek kosztuje ${cena} zł. Ile trzeba wydać na karmę na ${dni} dni?`,
      liczbowe(los, w, 'zł', [(worki - 1) * cena, zGory(dni * porcja, worek * 1000) * cena, dni * cena, w + cena], { krok: cena }),
      `1) Karma: ${psy} · ${porcja} · ${dni} = ${lb(gramy)} g. 2) Worki po ${lb(worek * 1000)} g: trzeba ${worki}. 3) Koszt: ${worki} · ${cena} = ${w} zł.`);
  },
};

const wieloetapowe = generator('kl6.praktyczne.zadania-wieloetapowe', 'praktyczne', 'kl6.zadania-wieloetapowe', zTalii([
  ['opakowania', 'godzinaWyjscia', 'jakieDzialanie', 'potrzebne', 'zbiorka'],
  ['paliwo', 'malowanie', 'wycieczka', 'dwieOferty', 'sprawdzRozwiazanie'],
  ['transport', 'kafelki', 'wstecz', 'ulozZadanie', 'etapy'],
], (los, poziom, typ) => TYPY[typ](los)));

export default [wieloetapowe];
