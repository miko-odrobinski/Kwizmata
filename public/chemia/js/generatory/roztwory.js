// Woda i roztwory wodne (V.1–V.6).

import { bank, zadania, liczbowe, slowne, przez, razy, l } from './pomoc.js';
import { ROZPUSZCZALNOSC, TEMPERATURY } from './dane.js';

const woda = bank('chem7.woda-i-rozpuszczanie.pojecia', [
  [1, 'Jak zbudowana jest cząsteczka wody?', 'Z dwóch atomów wodoru i jednego atomu tlenu', ['Z dwóch atomów tlenu i jednego wodoru', 'Z atomu wodoru i atomu tlenu', 'Z trzech atomów wodoru'], 'Wzór H₂O; cząsteczka jest zgięta (kątowa).', 'V.1'],
  [2, 'Dlaczego woda dobrze rozpuszcza wiele substancji jonowych?', 'Jej cząsteczki są polarne i przyciągają jony', ['Jej cząsteczki nie mają ładunków', 'Woda jest metalem', 'Woda nie ma cząsteczek'], 'Atom tlenu ma cząstkowy ładunek ujemny, a atomy wodoru dodatni.', 'V.1'],
  [1, 'Która substancja praktycznie nie rozpuszcza się w wodzie?', 'Olej', ['Cukier', 'Sól kuchenna', 'Alkohol etylowy'], 'Olej tworzy osobną warstwę.', 'V.1'],
  [1, 'Która substancja tworzy z wodą roztwór właściwy?', 'Cukier', ['Piasek', 'Kreda', 'Mąka'], 'W roztworze właściwym cząstek nie widać i nie opadają.', 'V.1'],
  [2, 'Które jest przykładem koloidu?', 'Mleko', ['Woda z solą', 'Woda z piaskiem', 'Czysta woda destylowana'], 'Koloid wygląda jednorodnie, lecz rozprasza światło.', 'V.1'],
  [2, 'Jak zachowa się zawiesina kredy w wodzie po odstawieniu?', 'Kreda opadnie na dno', ['Całkowicie się rozpuści', 'Zamieni się w gaz', 'Powstanie roztwór właściwy'], 'Cząstki zawiesiny są duże i sedymentują.', 'V.1'],
  [3, 'Przez dwie zlewki z bezbarwną i mętnawą cieczą puszczono wiązkę światła. W drugiej widać świecącą smugę. Co jest w drugiej?', 'Koloid', ['Roztwór właściwy', 'Czysta woda', 'Gaz szlachetny'], 'To efekt Tyndalla – rozpraszanie światła na cząstkach koloidu.', 'V.1'],
  [1, 'Która woda zawiera najwięcej rozpuszczonych soli?', 'Woda morska', ['Woda destylowana', 'Deszczówka', 'Woda z kranu'], 'Woda morska z otwartego oceanu ma około 35 g soli w 1 kg.', 'V.2'],
  [2, 'Na etykiecie wody A: 1800 mg/dm³ składników mineralnych, wody B: 150 mg/dm³. Która jest wodą wysokozmineralizowaną?', 'Woda A', ['Woda B', 'Obie', 'Żadna'], 'Woda wysokozmineralizowana ma powyżej 1500 mg/dm³ składników mineralnych.', 'V.2'],
  [2, 'Jak sprawdzić, czy woda zawiera rozpuszczone sole (w pracowni, pod opieką)?', 'Odparować kroplę na szkiełku i obejrzeć pozostałość', ['Przesączyć ją przez sączek', 'Spróbować jej', 'Zbadać magnesem'], 'Sole zostają po odparowaniu wody.', 'V.2'],
  [2, 'Uczniowie badają, czy sól i skrobia rozpuszczają się w zimnej wodzie. Co muszą ujednolicić?', 'Masy próbek, objętość i temperaturę wody', ['Tylko kolor zlewek', 'Nic – każda próbka może być inna', 'Tylko godzinę pomiaru'], 'Porównanie jest rzetelne, gdy różni się tylko badana substancja.', 'V.2'],
  [1, 'Co przyspiesza rozpuszczanie cukru w herbacie?', 'Mieszanie', ['Oziębienie herbaty', 'Użycie większej kostki', 'Przykrycie kubka'], 'Mieszanie doprowadza świeżą wodę do kryształów.', 'V.3'],
  [1, 'Która porcja cukru rozpuści się najszybciej w tych samych warunkach?', 'Cukier puder', ['Kostka cukru', 'Duży kryształ', 'Kilka dużych kryształów'], 'Drobniejsze ziarna mają większą powierzchnię kontaktu z wodą.', 'V.3'],
  [2, 'Jak zbadać wpływ temperatury na szybkość rozpuszczania?', 'Do wody zimnej i ciepłej dodać takie same porcje cukru i mierzyć czas bez różnicy w mieszaniu', ['Do wody zimnej dodać puder, a do ciepłej kostkę', 'Ciepłą wodę mieszać, zimnej nie', 'Użyć różnych objętości wody'], 'Zmienia się tylko temperatura.', 'V.3'],
  [3, 'Czy mieszanie zwiększa rozpuszczalność cukru w danej temperaturze?', 'Nie, przyspiesza tylko rozpuszczanie', ['Tak, zawsze dwukrotnie', 'Tak, bo dodaje cukru', 'Nie, a ponadto spowalnia rozpuszczanie'], 'Rozpuszczalność zależy od rodzaju substancji, rozpuszczalnika i temperatury.', 'V.3'],
  [2, 'Które wody należą do wód powierzchniowych?', 'Wody rzek i jezior', ['Woda ze studni głębinowej', 'Woda w warstwie wodonośnej pod ziemią', 'Woda destylowana w butelce'], 'Wody powierzchniowe stoją lub płyną na powierzchni lądu; studnie czerpią wody podziemne.', 'V.2'],
  [2, 'Dlaczego wodę z rzeki uzdatnia się, zanim trafi do kranów?', 'Może zawierać zawiesiny, drobnoustroje i zanieczyszczenia', ['Nie zawiera w ogóle wody', 'Jest zawsze wrząca', 'Składa się z samych soli'], 'Uzdatnianie obejmuje m.in. filtrowanie i dezynfekcję.', 'V.2'],
  [3, 'Tabela (mg/dm³) – woda P: magnez 10, suma składników 180; woda Q: magnez 90, suma składników 1900. Który wniosek jest poprawny?', 'Woda Q ma więcej magnezu i jest wysokozmineralizowana', ['Woda P ma więcej magnezu', 'Obie wody są wysokozmineralizowane', 'Woda Q ma mniej składników mineralnych niż P'], '90 to więcej niż 10, a 1900 mg/dm³ przekracza próg 1500 mg/dm³.', 'V.2'],
  [3, 'Czas rozpuszczania takich samych porcji cukru: kostka w zimnej wodzie 300 s, kostka w ciepłej 120 s, puder w zimnej 60 s. Które dwa pomiary pokazują wpływ temperatury?', 'Kostka w zimnej i kostka w ciepłej wodzie', ['Kostka w zimnej i puder w zimnej wodzie', 'Kostka w ciepłej i puder w zimnej wodzie', 'Wystarczy sam pomiar z pudrem'], 'W porównaniu może różnić się tylko temperatura.', 'V.3'],
]);

const pojecia = bank('chem7.rozpuszczalnosc.pojecia', [
  [1, 'Co to jest rozpuszczalność substancji w wodzie?', 'Największa masa substancji, jaką można rozpuścić w 100 g wody w danej temperaturze', ['Masa roztworu w naczyniu', 'Czas rozpuszczania', 'Procent wody w soli'], 'Podaje się ją w gramach na 100 g wody.', 'V.4'],
  [1, 'Jaki roztwór nazywamy nasyconym?', 'Taki, w którym w danej temperaturze nie rozpuści się już więcej substancji', ['Zawsze bardzo stężony', 'Taki, w którym nie ma wody', 'Taki, w którym rozpuści się jeszcze dowolna ilość'], 'Nadmiar substancji pozostaje na dnie.', 'V.4'],
  [1, 'Do roztworu dodano kryształek soli i kryształek się rozpuścił. Jaki to był roztwór?', 'Nienasycony', ['Nasycony', 'Zawiesina', 'Czysty rozpuszczalnik musiał zniknąć'], 'Roztwór nienasycony może przyjąć kolejną porcję substancji.', 'V.4'],
  [2, 'Jak z roztworu nasyconego KNO₃ w 60 °C wytrącić część kryształów?', 'Oziębić roztwór', ['Ogrzać roztwór', 'Dolać wody', 'Mocno zamieszać bez zmiany temperatury'], 'Rozpuszczalność KNO₃ maleje przy oziębianiu.', 'V.4'],
  [3, 'Czy roztwór nasycony może być rozcieńczony?', 'Tak, gdy substancja jest słabo rozpuszczalna', ['Nie, nasycony zawsze jest stężony', 'Tylko w próżni', 'Tylko dla gazów szlachetnych'], 'Np. nasycony roztwór gipsu zawiera bardzo mało soli.', 'V.4'],
]);

// Zadania z tabelą (poziom 1–2) i wykresem (klucz „rozp” rysuje rysunki.js).
const tabela = zadania('chem7.rozpuszczalnosc.oblicz', ['V.5'], (los, poziom, klucz) => {
  const sole = Object.keys(ROZPUSZCZALNOSC);
  const typ = poziom === 1 ? los.wybierz(['odczyt', 'woda']) : los.wybierz(['odczyt', 'woda', 'roznica', 'jaka']);
  // NaCl prawie nie krystalizuje przy oziębianiu, więc po zaokrągleniach różnica byłaby fałszywa.
  const id = los.wybierz(typ === 'roznica' ? sole.filter((x) => x !== 'nacl') : sole);
  const [nazwa, wartosci] = ROZPUSZCZALNOSC[id];
  const i = los.calkowita(0, TEMPERATURY.length - 1);
  const t = TEMPERATURY[i];
  const r = wartosci[i];
  const wiersz = `Rozpuszczalność ${nazwa} w g na 100 g wody: ${TEMPERATURY.map((x, j) => `${x} °C – ${wartosci[j]}`).join(', ')}.`;
  if (typ === 'jaka') {
    return slowne(klucz('jaka', id, i), `Wskaż sól o największej rozpuszczalności w temperaturze ${t} °C spośród: KNO₃, NaNO₃, KCl, NaCl. Dane (g na 100 g wody w tej temperaturze): ${sole.map((x) => `${x.toUpperCase().replace('NO3', 'NO₃').replace('KCL', 'KCl').replace('NACL', 'NaCl').replace('NANO₃', 'NaNO₃')} – ${ROZPUSZCZALNOSC[x][1][i]}`).join(', ')}.`,
      (() => { const m = sole.reduce((a, b) => (ROZPUSZCZALNOSC[b][1][i] > ROZPUSZCZALNOSC[a][1][i] ? b : a)); return { kno3: 'KNO₃', nano3: 'NaNO₃', kcl: 'KCl', nacl: 'NaCl' }[m]; })(),
      ['KNO₃', 'NaNO₃', 'KCl', 'NaCl'], 'Porównujemy liczby dla tej samej temperatury.');
  }
  if (typ === 'odczyt') {
    return liczbowe({ klucz: klucz('odczyt', id, i), tresc: `${wiersz} Ile gramów tej soli można najwięcej rozpuścić w 100 g wody w temperaturze ${t} °C?`, wynik: r, jednostka: 'g', bledy: [wartosci[(i + 1) % 5], wartosci[(i + 4) % 5], 100], omowienie: `Z tabeli dla ${t} °C: ${r} g.` });
  }
  if (typ === 'woda') {
    const k = los.wybierz(['0.5', '2', '3', '5']);
    const m = razy(100, k);
    const wynik = razy(r, k);
    return liczbowe({ klucz: klucz('woda', id, i, k), tresc: `${wiersz} Ile gramów soli można najwięcej rozpuścić w ${l(m)} g wody w temperaturze ${t} °C?`, wynik, jednostka: 'g', bledy: [r, przez(r, k), razy(wynik, '2')], omowienie: `W 100 g: ${r} g, więc w ${l(m)} g: ${l(k)} · ${r} = ${l(wynik)} g.` });
  }
  const j = (i + los.calkowita(1, 4)) % 5;
  const [a, b] = i < j ? [i, j] : [j, i];
  const wynik = wartosci[b] - wartosci[a];
  return liczbowe({ klucz: klucz('roznica', id, a, b), tresc: `${wiersz} Nasycony w ${TEMPERATURY[b]} °C roztwór zawierający 100 g wody oziębiono do ${TEMPERATURY[a]} °C. Ile gramów soli wykrystalizuje?`, wynik, jednostka: 'g', bledy: [wartosci[b], wartosci[a], wartosci[b] + wartosci[a]], ujemne: true, omowienie: `${wartosci[b]} g − ${wartosci[a]} g = ${wynik} g.` });
});

const wykresRozp = zadania('chem7.rozpuszczalnosc.wykres', ['V.5'], (los, poziom, klucz) => {
  const id = los.wybierz(['kno3', 'nano3', 'kcl']);
  const [nazwa, wartosci] = ROZPUSZCZALNOSC[id];
  const i = los.calkowita(0, 4);
  const t = TEMPERATURY[i];
  return liczbowe({ klucz: klucz('rozp', id, i), tresc: `Na podstawie wykresu odczytaj w przybliżeniu rozpuszczalność ${nazwa} w temperaturze ${t} °C (g na 100 g wody).`, wynik: wartosci[i], jednostka: 'g', bledy: [wartosci[(i + 1) % 5], wartosci[(i + 4) % 5], wartosci[i] + 25], omowienie: `Dla ${t} °C punkt na wykresie odpowiada ${wartosci[i]} g.` });
});

const stezeniePojecia = bank('chem7.stezenie.pojecia', [
  [1, 'Co oznacza, że roztwór soli ma stężenie 5%?', 'W 100 g roztworu jest 5 g soli', ['W 100 g wody jest 5 g soli', 'W 5 g roztworu jest 100 g soli', 'Roztwór zawiera 5 g wody'], 'Stężenie procentowe odnosi się do masy całego roztworu.', 'V.6'],
  [2, 'Jak zmieni się stężenie procentowe po dolaniu wody?', 'Zmaleje', ['Wzrośnie', 'Nie zmieni się', 'Masa soli zmaleje, stężenie wzrośnie'], 'Masa substancji bez zmian, masa roztworu rośnie.', 'V.6'],
]);

const stezenie = zadania('chem7.stezenie.oblicz', ['V.6'], (los, poziom, klucz) => {
  const cp = los.wybierz([2, 4, 5, 8, 10, 12, 15, 20, 25]);
  const mr = los.calkowita(1, poziom === 1 ? 5 : 16) * 100;
  const ms = (cp * mr) / 100;
  const typ = poziom === 1 ? los.wybierz(['cp', 'ms']) : poziom === 2 ? los.wybierz(['cp', 'ms', 'woda', 'mr']) : los.wybierz(['mr', 'woda', 'gestosc', 'rozp', 'roz']);
  if (typ === 'ms') return liczbowe({ klucz: klucz('ms', cp, mr), tresc: `Ile gramów substancji znajduje się w ${mr} g roztworu o stężeniu ${cp}%?`, wynik: ms, jednostka: 'g', bledy: [mr - ms, przez(mr, cp), cp], omowienie: `mₛ = cₚ · mᵣ : 100% = ${cp} · ${mr} : 100 = ${l(ms)} g.` });
  if (typ === 'mr') return liczbowe({ klucz: klucz('mr', String(ms), cp), tresc: `Ile gramów roztworu o stężeniu ${cp}% można przygotować z ${l(ms)} g substancji?`, wynik: mr, jednostka: 'g', bledy: [razy(ms, cp), mr - ms, przez(mr, 2)], omowienie: `mᵣ = mₛ · 100% : cₚ = ${l(ms)} · 100 : ${cp} = ${mr} g.` });
  if (typ === 'woda') return liczbowe({ klucz: klucz('woda', cp, mr), tresc: `Ile gramów wody potrzeba do przygotowania ${mr} g roztworu soli o stężeniu ${cp}%?`, wynik: mr - ms, jednostka: 'g', bledy: [ms, mr, mr + ms], omowienie: `Sól: ${l(ms)} g, więc woda: ${mr} − ${l(ms)} = ${l(mr - ms)} g.` });
  if (typ === 'gestosc') {
    // gęstości wodnych roztworów NaCl (20 °C, zaokrąglone) dla losowanych stężeń
    const d = { 2: '1.01', 4: '1.03', 5: '1.03', 8: '1.06', 10: '1.07', 12: '1.09', 15: '1.11', 20: '1.15', 25: '1.19' }[cp];
    const V = los.calkowita(1, 8) * 100;
    const m = razy(d, V);
    const s = razy(m, cp, '0.01');
    return liczbowe({ klucz: klucz('gestosc', d, V, cp), tresc: `Roztwór soli kuchennej o stężeniu ${cp}% ma gęstość ${l(d)} g/cm³. Ile gramów substancji zawiera ${V} cm³ tego roztworu?`, wynik: s, jednostka: 'g', bledy: [razy(V, cp, '0.01'), m, razy(s, '2')], omowienie: `mᵣ = d · V = ${l(m)} g; mₛ = ${cp}% z ${l(m)} g = ${l(s)} g.` });
  }
  if (typ === 'rozp') {
    // nasycony roztwór: rozpuszczalność dobrana tak, by wynik był liczbą skończoną
    // [rozpuszczalność, stężenie, typowe pomyłki: R jako %, procent wody, inne działanie]
    const [r, c, pomylki] = los.wybierz([[25, 20, [25, 80, 75]], [100, 50, [100, 25, 75]], [150, 60, [40, 15, 50]],
      [300, 75, [25, 30, 70]], [60, '37.5', [60, '62.5', 40]], [400, 80, [20, 40, 60]]]);
    return liczbowe({ klucz: klucz('rozp', r), tresc: `Rozpuszczalność pewnej substancji w temperaturze T wynosi ${r} g na 100 g wody. Oblicz stężenie procentowe jej nasyconego roztworu w tej temperaturze.`, wynik: c, jednostka: '%', bledy: pomylki, omowienie: `cₚ = ${r} : (100 + ${r}) · 100% = ${l(c)}%.` });
  }
  if (typ === 'roz') {
    const n = los.wybierz([2, 4, 5]);
    const c0 = los.wybierz([20, 40]);
    const wynik = przez(c0, n);
    return liczbowe({ klucz: klucz('roz', c0, mr, n), tresc: `Do ${mr} g roztworu o stężeniu ${c0}% dolano ${(n - 1) * mr} g wody. Jakie jest stężenie po rozcieńczeniu?`, wynik, jednostka: '%', bledy: [razy(c0, n), przez(c0, n - 1 || 2), c0], omowienie: `Masa substancji się nie zmienia, a masa roztworu rośnie ${n} razy: ${c0}% : ${n} = ${l(wynik)}%.` });
  }
  return liczbowe({ klucz: klucz('cp', String(ms), mr), tresc: `W ${mr} g roztworu znajduje się ${l(ms)} g substancji. Oblicz stężenie procentowe.`, wynik: cp, jednostka: '%', bledy: [przez(mr, ms), razy(cp, '2'), ms], omowienie: `cₚ = mₛ : mᵣ · 100% = ${l(ms)} : ${mr} · 100% = ${cp}%.` });
});

export default [woda, pojecia, tabela, wykresRozp, stezeniePojecia, stezenie];
