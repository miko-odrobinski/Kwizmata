// Wymagania przekrojowe (I.1–I.9). Konteksty klasy VII nie wychodzą poza jej materiał.

import { bankiKlas, obliczeniowy, liczbowe, slowne, razy, przez, Q, l, jm } from './pomoc.js';

const informacje = bankiKlas('informacje-i-wykresy.pojecia', [
  [1, 'W tabeli w jednej kolumnie są czasy, a w drugiej odpowiadające im wartości. Wraz ze wzrostem czasu wartości rosną. Jak nazwiesz tę zależność?', 'Zależność rosnąca', ['Zależność malejąca', 'Wartość stała', 'Brak jakiejkolwiek zależności'], 'Gdy większym argumentom odpowiadają większe wartości, zależność jest rosnąca. Nie musi to być proporcjonalność prosta.'],
  [1, 'Wykres zależności jednej wielkości od drugiej jest linią prostą przechodzącą przez początek układu i wznoszącą się w prawo. Co to oznacza?', 'Wielkości są wprost proporcjonalne', ['Wielkości są odwrotnie proporcjonalne', 'Jedna wielkość nie zależy od drugiej', 'Druga wielkość maleje, gdy pierwsza rośnie'], 'Prosta przez punkt (0, 0) oznacza stały iloraz wielkości, czyli proporcjonalność prostą.'],
  [2, 'Wykres jest wznoszącą się linią prostą, ale zaczyna się w punkcie, w którym przy zerowym argumencie wartość jest większa od zera. Które zdanie jest prawdziwe?', 'Zależność jest rosnąca, ale nie jest proporcjonalnością prostą', ['Zależność jest proporcjonalnością prostą', 'Zależność jest malejąca', 'Wartość jest stała'], 'Proporcjonalność prosta wymaga prostej przechodzącej przez początek układu współrzędnych.'],
  [2, 'Na wykresie linia opada w prawo. Jak zmienia się wielkość z osi pionowej, gdy rośnie wielkość z osi poziomej?', 'Maleje', ['Rośnie', 'Nie zmienia się', 'Najpierw rośnie, potem maleje'], 'Linia opadająca w prawo przedstawia zależność malejącą.'],
  [1, 'Na wykresie linia jest pozioma. Co wynika z tego o wielkości z osi pionowej?', 'Ma stałą wartość', ['Jest równa zeru', 'Rośnie', 'Maleje'], 'Pozioma linia oznacza, że wartość się nie zmienia. Nie musi być równa zeru.'],
  [2, 'Co należy odczytać z wykresu najpierw, zanim zacznie się interpretować jego kształt?', 'Jakie wielkości i w jakich jednostkach są na osiach', ['Kolor linii', 'Grubość linii', 'Rozmiar rysunku'], 'Bez nazw wielkości i jednostek na osiach nie wiadomo, co przedstawia wykres.'],
  [3, 'Dla trzech pomiarów uzyskano pary (2, 6), (3, 9), (5, 15). Które zdanie najlepiej opisuje te dane?', 'Wartości są wprost proporcjonalne: iloraz drugiej do pierwszej jest stały i równy 3', ['Wartości są odwrotnie proporcjonalne: ich iloczyn jest stały', 'Zależność jest malejąca', 'Różnica wartości w parze jest stała i równa 4'], '6 : 2 = 9 : 3 = 15 : 5 = 3. Stały iloraz oznacza proporcjonalność prostą.'],
  [3, 'Dla trzech pomiarów uzyskano pary (1, 5), (2, 7), (3, 9). Które zdanie jest prawdziwe?', 'Zależność jest rosnąca, ale nie jest wprost proporcjonalna', ['Wielkości są wprost proporcjonalne', 'Zależność jest malejąca', 'Druga wielkość nie zależy od pierwszej'], 'Ilorazy 5 : 1, 7 : 2 i 9 : 3 są różne, więc nie ma proporcjonalności prostej, choć wartości rosną.'],
  [2, 'W tekście popularnonaukowym o zjawisku fizycznym szukasz informacji kluczowej. Która to?', 'Ta, od której zależy opis lub wyjaśnienie zjawiska', ['Imię autora artykułu', 'Liczba zdjęć w artykule', 'Kolor tytułu'], 'Informacja kluczowa dotyczy przebiegu zjawiska i czynników, które na nie wpływają.'],
  [2, 'Schemat blokowy doświadczenia ma kolejno: „przygotowanie przyrządów”, „pomiar”, „?”, „wniosek”. Co najlepiej pasuje w miejsce znaku zapytania?', 'Zapisanie i opracowanie wyników', ['Wyrzucenie wyników', 'Zmiana celu doświadczenia po fakcie', 'Zgadywanie wyniku bez pomiaru'], 'Między pomiarem a wnioskiem wyniki trzeba zapisać i opracować.'],
], { 7: [], 8: [] });

// Dane z tabeli: wartość dla nowego argumentu przy proporcjonalności prostej albo rozpoznanie zależności.
const KONTEKSTY = {
  7: [['droga przebyta przez rowerzystę jadącego ruchem jednostajnym', 's', 'm', 't', 's', 4, 12], ['masa jednakowych klocków', 'm', 'g', 'V', 'cm³', 2, 9]],
  8: [['natężenie prądu płynącego przez opornik', 'I', 'mA', 'U', 'V', 5, 40], ['ładunek przepływający przez przewodnik przy stałym natężeniu prądu', 'q', 'C', 't', 's', 2, 8]],
};
const dane = [7, 8].map((klasa) => obliczeniowy(`fiz${klasa}.informacje-i-wykresy.dane`, (los, poziom, klucz) => {
  const [opis, y, jy, x, jx, od, do_] = los.wybierz(KONTEKSTY[klasa]);
  const k = los.calkowita(od, do_);
  const x1 = los.calkowita(2, 4);
  const xs = [x1, 2 * x1, 3 * x1];
  const szukany = los.calkowita(4, 4 + 2 * poziom) * x1;
  const tabela = xs.map((v) => `${x} = ${v} ${jx} → ${y} = ${k * v} ${jy}`).join('; ');
  return liczbowe({
    klucz: klucz('prop', k, x1, szukany, x),
    tresc: `Tabela przedstawia, jak zmienia się ${opis}: ${tabela}. Zależność pozostaje taka sama (wprost proporcjonalna). Ile wynosi ${y} dla ${x} = ${szukany} ${jx}?`,
    wynik: k * szukany,
    jednostka: jy,
    bledy: [k * xs[2] + (szukany - xs[2]), k + szukany, k * (szukany - x1)],
    omowienie: `Iloraz ${y} : ${x} jest stały i równy ${k}. Dla ${x} = ${szukany} ${jx} otrzymujemy ${y} = ${k} · ${szukany} = ${k * szukany} ${jy}.`,
  });
}));

const zjawisko = bankiKlas('zjawisko-i-czynniki.pojecia', [
  [1, 'Badasz, jak szybko wysycha mokra koszulka. Który czynnik jest nieistotny?', 'Wzór nadrukowany na koszulce (przy tym samym materiale)', ['Temperatura powietrza', 'Ruch powietrza', 'Powierzchnia, na jakiej koszulka jest rozłożona'], 'Szybkość parowania zależy od temperatury, ruchu powietrza i powierzchni, a nie od obrazka.'],
  [2, 'Chcesz sprawdzić, czy czas opadania kartki zależy od jej kształtu. Co należy zrobić?', 'Zmieniać tylko kształt, a pozostałe warunki zostawić takie same', ['Zmieniać jednocześnie kształt, masę i wysokość', 'Za każdym razem zmieniać miejsce i przyrząd', 'Wykonać jeden pomiar dla jednego kształtu'], 'Wpływ jednego czynnika bada się, zmieniając tylko ten czynnik.'],
  [2, 'Zmieniasz nachylenie pochylni i mierzysz czas staczania się kulki. Które postępowanie jest błędne?', 'Zmienianie jednocześnie nachylenia pochylni i długości drogi kulki', ['Powtórzenie pomiaru dla każdego nachylenia', 'Zapisywanie czasu z jednostką', 'Puszczanie kulki zawsze z tego samego miejsca'], 'Jeśli zmieniają się dwa czynniki naraz, nie wiadomo, który spowodował zmianę wyniku.'],
  [1, 'Czym różni się zjawisko fizyczne od przedmiotu, w którym zachodzi?', 'Zjawisko to zmiana lub proces, a przedmiot to ciało, które w nim uczestniczy', ['Niczym, to to samo', 'Zjawisko to zawsze przyrząd pomiarowy', 'Przedmiot to jednostka, a zjawisko to wielkość'], 'Na przykład topnienie to zjawisko, a kostka lodu to ciało, które mu podlega.'],
  [3, 'Chcesz porównać hamowanie roweru na asfalcie i na żwirze. Który zestaw warunków powinien pozostać stały?', 'Ten sam rower, ta sama prędkość początkowa i ten sam sposób hamowania', ['Tylko kolor roweru', 'Rodzaj nawierzchni', 'Żaden warunek nie musi być stały'], 'Badanym czynnikiem jest nawierzchnia, więc wszystko inne, co wpływa na hamowanie, utrzymujemy stałe.'],
], {
  7: [
    [1, 'Kostka lodu zostawiona na talerzu po pewnym czasie zamienia się w wodę. Jak nazywa się to zjawisko?', 'Topnienie', ['Krzepnięcie', 'Skraplanie', 'Sublimacja'], 'Przejście ze stanu stałego w ciekły to topnienie.'],
    [2, 'Po wyjęciu z lodówki na zimnej butelce pojawiają się krople wody. Które zjawisko je tworzy?', 'Skraplanie pary wodnej z powietrza', ['Przesączanie wody przez szkło', 'Topnienie szkła', 'Sublimacja wody w butelce'], 'Para wodna z otoczenia skrapla się na chłodnej powierzchni.'],
    [3, 'Badasz, od czego zależy czas staczania kulki po pochylni. Który czynnik można uznać za mało istotny, gdy kulka jest mała, ciężka i toczy się krótko?', 'Kolor kulki', ['Długość pochylni', 'Kąt nachylenia pochylni', 'Chropowatość powierzchni'], 'Barwa nie wpływa na ruch kulki, pozostałe czynniki wpływają.'],
    [2, 'Piłka rzucona na ścianę odbija się i zmienia kształt w chwili uderzenia. Co jest tu zjawiskiem wynikającym z działania siły?', 'Odkształcenie i zmiana ruchu piłki', ['Masa piłki', 'Metr służący do pomiaru', 'Nazwa producenta'], 'Skutkiem oddziaływania może być zmiana kształtu i zmiana ruchu ciała.'],
  ],
  8: [
    [1, 'Potarty balon przyciąga skrawki papieru. Jak nazywa się to zjawisko?', 'Elektryzowanie przez potarcie i przyciąganie elektrostatyczne', ['Przewodnictwo cieplne', 'Załamanie światła', 'Konwekcja'], 'Balon po potarciu zyskuje ładunek i oddziałuje elektrycznie na papier.'],
    [2, 'Słomka włożona do szklanki z wodą wygląda na złamaną. Które zjawisko to powoduje?', 'Załamanie światła', ['Rozszczepienie dźwięku', 'Indukcja elektrostatyczna', 'Przewodnictwo cieplne'], 'Światło zmienia kierunek na granicy wody i powietrza.'],
    [3, 'Badasz, od czego zależy natężenie prądu w obwodzie z jednym opornikiem. Który czynnik jest nieistotny?', 'Kolor izolacji przewodów', ['Napięcie źródła', 'Opór opornika', 'Ciągłość obwodu'], 'Barwa izolacji nie wpływa na przepływ prądu.'],
    [2, 'Po uderzeniu w kamerton słychać dźwięk. Co jest jego źródłem?', 'Drgania ramion kamertonu', ['Kolor kamertonu', 'Temperatura pokoju', 'Cień kamertonu'], 'Dźwięk powstaje, gdy drgające ciało pobudza do drgań powietrze.'],
  ],
});

const doswiadczenia = bankiKlas('doswiadczenia-i-bezpieczenstwo.pojecia', [
  [1, 'Co należy zrobić przed rozpoczęciem doświadczenia?', 'Przeczytać opis, poznać przyrządy i zasady bezpieczeństwa', ['Od razu włączyć wszystkie urządzenia', 'Zacząć od zapisania wyniku', 'Usunąć opis, żeby nie przeszkadzał'], 'Znajomość opisu i zasad bezpieczeństwa chroni przed błędami i wypadkami.'],
  [1, 'Który przyrząd służy do mierzenia czasu w doświadczeniu?', 'Stoper', ['Siłomierz', 'Termometr', 'Cylinder miarowy'], 'Stoper mierzy czas; siłomierz siłę, termometr temperaturę, a cylinder objętość.'],
  [1, 'Który przyrząd służy do pomiaru objętości cieczy?', 'Cylinder miarowy', ['Waga', 'Siłomierz', 'Linijka'], 'Cylinder miarowy ma podziałkę objętości, np. w mililitrach.'],
  [2, 'Przy odczytywaniu poziomu cieczy w cylindrze miarowym oko powinno być:', 'Na wysokości poziomu cieczy', ['Wyraźnie powyżej poziomu cieczy', 'Wyraźnie poniżej poziomu cieczy', 'W dowolnym miejscu'], 'Patrzenie pod kątem powoduje błąd odczytu (paralaksę).'],
  [2, 'Dlaczego w doświadczeniu powtarza się pomiar kilka razy i oblicza średnią?', 'Aby zmniejszyć wpływ przypadkowych błędów', ['Aby zmienić badaną wielkość', 'Aby uniknąć zapisywania jednostek', 'Aby wynik był zawsze liczbą całkowitą'], 'Przypadkowe błędy częściowo znoszą się przy uśrednianiu.'],
  [1, 'Co zrobisz, gdy podczas doświadczenia stłucze się szklany przyrząd?', 'Zgłosisz to nauczycielowi i nie będziesz zbierać szkła gołymi rękami', ['Zbierzesz odłamki gołą ręką', 'Przemilczysz i będziesz pracować dalej', 'Wrzucisz odłamki do zlewu'], 'Odłamki mogą skaleczyć, dlatego sprząta je się bezpiecznie, za zgodą nauczyciela.'],
  [2, 'W opisie doświadczenia kluczowe kroki zapisuje się po to, by:', 'Inna osoba mogła powtórzyć doświadczenie i porównać wyniki', ['Wynik był tajny', 'Nie trzeba było wykonywać pomiarów', 'Zmienić prawa fizyki'], 'Powtarzalność to podstawa sprawdzania wyników.'],
  [3, 'Czas staczania się kulki po krótkiej pochylni trudno zmierzyć stoperem w ręku. Jak poprawić pomiar?', 'Powtórzyć staczanie w tych samych warunkach i obliczyć średni czas', ['Zmierzyć czas raz i uznać go za dokładny', 'Dodać czasy kilku prób i nie dzielić', 'Za każdym razem puszczać kulkę z innego miejsca'], 'Przy uśrednianiu przypadkowe błędy uruchamiania i zatrzymywania stopera częściowo się znoszą.'],
], {
  7: [
    [1, 'Który przyrząd służy do pomiaru siły?', 'Siłomierz', ['Termometr', 'Stoper', 'Barometr'], 'Siłomierz pokazuje wartość siły w niutonach.'],
    [1, 'Ogrzewasz wodę w zlewce palnikiem. Które zachowanie jest bezpieczne?', 'Nie dotykać gorącego naczynia i nie zaglądać do niego z bliska', ['Chwytać zlewkę gołą ręką', 'Zostawić palnik bez nadzoru', 'Nalać wody po sam brzeg'], 'Gorące naczynie i para mogą poparzyć, a ogień wymaga nadzoru.'],
    [2, 'Do wyznaczenia prędkości autka potrzebujesz zmierzyć:', 'Drogę i czas', ['Tylko masę', 'Tylko temperaturę', 'Objętość i barwę'], 'Prędkość w ruchu jednostajnym to iloraz drogi i czasu.'],
  ],
  8: [
    [1, 'Które zachowanie jest bezpieczne przy budowaniu obwodu elektrycznego?', 'Łączenie elementów przy wyłączonym zasilaniu', ['Łączenie przewodów mokrymi rękami', 'Podłączenie amperomierza bezpośrednio do biegunów źródła', 'Korzystanie z przewodów z uszkodzoną izolacją'], 'Zasilanie włącza się po sprawdzeniu połączeń; uszkodzona izolacja i wilgoć są niebezpieczne.'],
    [2, 'W doświadczeniu z laserem należy przede wszystkim:', 'Nie kierować wiązki w oczy ludzi', ['Oglądać wiązkę wprost w kierunku źródła', 'Świecić w okna sąsiadów', 'Kierować wiązkę w lustro trzymane przed twarzą'], 'Światło lasera jest skupione i może uszkodzić wzrok, także po odbiciu.'],
    [2, 'Do wyznaczenia oporu opornika potrzebujesz zmierzyć:', 'Napięcie na oporniku i natężenie płynącego przez niego prądu', ['Tylko długość przewodów', 'Masę i objętość opornika', 'Temperaturę w sali i czas lekcji'], 'Opór wyznacza się z ilorazu napięcia i natężenia prądu.'],
  ],
});

// Niepewność i cyfry znaczące: zaokrąglanie do zadanej liczby cyfr znaczących na liczbach dziesiętnych.
export function zaokraglijCyfry(cyfry, miejsce, ile) {
  // Liczba = cyfry · 10^(-miejsce), cyfry całkowite dodatnie; zwraca Ulamek.
  const s = String(cyfry);
  if (s.length <= ile) return przez(cyfry, 10 ** miejsce);
  const obciete = Math.floor((cyfry + 5 * 10 ** (s.length - ile - 1)) / 10 ** (s.length - ile));
  return przez(obciete * 10 ** (s.length - ile), 10 ** miejsce);
}
const zapisCyfr = (q, ile) => {
  // Dopisuje zera, aby zapis miał dokładnie "ile" cyfr znaczących (dla liczb z częścią ułamkową).
  let s = l(q);
  const zn = () => s.replace(/[^\d]/g, '').replace(/^0+/, '').length;
  if (zn() < ile) s += s.includes(',') ? '' : ',';
  while (zn() < ile) s += '0';
  return s;
};

const niepewnoscPojecia = bankiKlas('niepewnosc-i-cyfry.pojecia', [
  [1, 'Linijka ma działkę co 1 mm. Jaką niepewność przyjmiesz dla pojedynczego pomiaru tą linijką?', '1 mm', ['1 cm', '1 m', '0 mm – pomiar linijką jest zawsze dokładny'], 'Dla pojedynczego pomiaru przyjmuje się zwykle najmniejszą działkę przyrządu.'],
  [1, 'Zapis (25 ± 1) cm oznacza, że:', 'Wynik mieści się w przybliżeniu między 24 cm a 26 cm', ['Długość wynosi dokładnie 25 cm', 'Długość wynosi dokładnie 26 cm', 'Pomyłka wynosi 25 cm'], 'Zapis z niepewnością podaje przedział, w którym spodziewamy się wartości mierzonej.'],
  [2, 'Termometr ma działkę co 0,5 °C i pokazuje 21,5 °C. Który zapis wyniku jest poprawny?', '(21,5 ± 0,5) °C', ['21,5 ± 0,5', '(21,5 ± 5) °C', '21,500 °C bez niepewności, bo termometr jest cyfrowy'], 'Wynik zapisujemy z niepewnością i jednostką.'],
  [2, 'Który pomiar tej samej długości jest dokładniejszy: (10,0 ± 0,5) cm czy (10,0 ± 0,1) cm?', 'Drugi, bo ma mniejszą niepewność', ['Pierwszy, bo ma większą niepewność', 'Oba tak samo dokładne', 'Nie da się porównać wyników w tych samych jednostkach'], 'Mniejsza niepewność oznacza węższy przedział możliwych wartości.'],
  [3, 'Waga pokazuje 250 g przy działce 5 g. Który przedział najlepiej opisuje masę?', 'Od 245 g do 255 g', ['Dokładnie 250,000 g', 'Od 200 g do 300 g', 'Od 249 g do 251 g'], 'Przy niepewności równej działce 5 g masa to (250 ± 5) g.'],
  [2, 'Ile cyfr znaczących ma liczba 0,00320 (wynik pomiaru)?', '3', ['2', '5', '6'], 'Zera na początku nie są znaczące, zero na końcu po przecinku jest znaczące: 3, 2, 0.'],
  [3, 'Ile cyfr znaczących ma liczba 4,070?', '4', ['2', '3', '5'], 'Zera wewnętrzne i końcowe po przecinku są znaczące: 4, 0, 7, 0.'],
], { 7: [], 8: [] });

const zaokraglanie = [7, 8].map((klasa) => obliczeniowy(`fiz${klasa}.niepewnosc-i-cyfry.oblicz`, (los, poziom, klucz) => {
  const ile = poziom === 1 ? 2 : los.calkowita(2, 3);
  const dlugosc = ile + los.calkowita(1, poziom);
  let cyfry = los.calkowita(10 ** (dlugosc - 1), 10 ** dlugosc - 1);
  // Bez zera na końcu: w zapisie by zniknęło i zaokrąglenie dopisywałoby dokładność (np. „5 s” → „5,0 s”).
  if (cyfry % 10 === 0) cyfry += los.calkowita(1, 9);
  const miejsce = los.calkowita(1, dlugosc - 1);
  const liczba = przez(cyfry, 10 ** miejsce);
  const dobra = zaokraglijCyfry(cyfry, miejsce, ile);
  const [jednostka, wielkosc] = los.wybierz(klasa === 7
    ? [['m', 'długość'], ['s', 'czas'], ['kg', 'masę'], ['m/s', 'prędkość']]
    : [['V', 'napięcie'], ['A', 'natężenie prądu'], ['s', 'czas'], ['Hz', 'częstotliwość']]);
  const inne = [zaokraglijCyfry(cyfry, miejsce, ile + 1), zaokraglijCyfry(cyfry, miejsce, Math.max(1, ile - 1)),
    przez(Math.floor(cyfry / 10 ** (dlugosc - ile)) * 10 ** (dlugosc - ile), 10 ** miejsce), razy(dobra, 10)];
  const zapis = (x) => `${zapisCyfr(x, ile)}\u00a0${jednostka}`;
  const wynik = zapis(dobra);
  const zle = [...new Set(inne.filter((x) => !x.rowny(dobra)).map((x) => `${l(x)}\u00a0${jednostka}`))];
  for (let i = 1; zle.length < 3; i++) {
    const k = przez(plus10(dobra, i, cyfry, miejsce, ile), 1);
    const t = `${l(k)}\u00a0${jednostka}`;
    if (!k.rowny(dobra) && !zle.includes(t)) zle.push(t);
  }
  return slowne(
    klucz('cz', cyfry, miejsce, ile, jednostka),
    `Zaokrąglij ${wielkosc} ${jm(liczba, jednostka)} do ${ile} cyfr znaczących.`,
    wynik,
    zle,
    `Liczymy cyfry od pierwszej niezerowej. Po zostawieniu ${ile} cyfr patrzymy na następną: 5 lub więcej zaokrągla w górę. Wynik: ${wynik}.`,
  );
}));
// Sąsiednia wartość na ostatniej zachowanej pozycji (dystraktor zapasowy).
function plus10(dobra, i, cyfry, miejsce, ile) {
  const krok = przez(10 ** (String(cyfry).length - ile), 10 ** miejsce);
  return dobra.dodaj(razy(krok, i));
}

// Przedrostki: przeliczanie przez wykładniki potęgi dziesiątki.
export const PRZEDROSTKI = Object.freeze({ M: 6, k: 3, h: 2, '': 0, c: -2, m: -3, 'µ': -6 });
const PARY = {
  7: [['m', ['k', '', 'c', 'm', 'µ']], ['g', ['k', '', 'm']], ['Pa', ['M', 'k', 'h', '']], ['N', ['M', 'k', '']], ['J', ['M', 'k', '']], ['W', ['M', 'k', '']]],
  8: [['V', ['k', '', 'm']], ['A', ['', 'm', 'µ']], ['Ω', ['M', 'k', '']], ['W', ['M', 'k', '']], ['Hz', ['M', 'k', '']], ['C', ['', 'm', 'µ']]],
};
const potega = (e) => (e >= 0 ? Q(10 ** e) : przez(1, 10 ** -e));
const przedrostki = [7, 8].map((klasa) => obliczeniowy(`fiz${klasa}.przedrostki.oblicz`, (los, poziom, klucz) => {
  const [baza, lista] = los.wybierz(PARY[klasa]);
  let z;
  let na;
  do { z = los.wybierz(lista); na = los.wybierz(lista); } while (z === na || Math.abs(PRZEDROSTKI[z] - PRZEDROSTKI[na]) > (poziom === 1 ? 3 : 9));
  const x = poziom === 1 ? Q(los.calkowita(2, 90)) : przez(los.calkowita(11, 999), poziom === 2 ? 10 : 100);
  const roznica = PRZEDROSTKI[z] - PRZEDROSTKI[na];
  const wynik = razy(x, potega(roznica));
  return liczbowe({
    klucz: klucz(baza, z, na, String(x)),
    tresc: `Ile to ${na}${baza}? Zamień ${jm(x, z + baza)} na ${na}${baza}.`,
    wynik,
    jednostka: na + baza,
    bledy: [razy(x, potega(-roznica)), razy(wynik, 10), razy(wynik, '0.1'), razy(wynik, 1000)],
    omowienie: `1 ${z}${baza} = 10^${PRZEDROSTKI[z]} ${baza}, a 1 ${na}${baza} = 10^${PRZEDROSTKI[na]} ${baza}. Stąd ${jm(x, z + baza)} = ${jm(wynik, na + baza)}.`
      .replace(/10\^0 /g, '1 ').replace(/10\^(-?\d+)/g, (_, e) => (Number(e) >= 0 ? l(10 ** Number(e)) : l(przez(1, 10 ** -Number(e))))),
  });
}));

export default [...informacje, ...dane, ...zjawisko, ...doswiadczenia, ...niepewnoscPojecia, ...zaokraglanie, ...przedrostki];
