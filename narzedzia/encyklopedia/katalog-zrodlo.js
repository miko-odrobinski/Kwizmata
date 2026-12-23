// Autorskie źródło katalogu haseł Encyklopedii (Q12d). Tylko plan: bez definicji, przykładów i wzorów.
// Klasy, wymagania i rodzaje materiału generator wylicza z program.json – tu są wyłącznie decyzje redakcyjne.
//
// Wpis: [id, tytuł, typ, [zagadnienia], { pre, pow, grafika, wzory }]
//   pre     – prerekwizyty (graf bez cykli, kolejność tworzenia: najpierw prerekwizyty)
//   pow     – hasła pokrewne (generator czyni relację symetryczną)
//   grafika – opis rysunku/schematu, bez którego hasło jest niepełne (brak pola = grafika niepotrzebna)
//   status  – 'gotowe', gdy hasło ma już treść w hasla/*.json (brak pola = 'do-napisania')
//   wzory   – true: sekcja „wzory” także dla typu, który jej domyślnie nie ma

export const SEKCJE_DOMYSLNE = {
  pojecie: ['definicja', 'przyklady', 'typowe-bledy'],
  metoda: ['definicja', 'metody', 'przyklady', 'typowe-bledy'],
  wzor: ['definicja', 'wzory', 'przyklady', 'typowe-bledy'],
  twierdzenie: ['definicja', 'wzory', 'metody', 'przyklady', 'typowe-bledy'],
  zestawienie: ['definicja', 'wzory', 'przyklady', 'typowe-bledy'],
};

export const KATALOG = [
  // liczby
  ['liczby.zapis-liczb', 'Zapis liczb: dziesiętny i rzymski', 'pojecie', ['kl6.zapis-liczb', 'kl4.rzymskie'], { status: 'gotowe', pow: ['liczby.porownywanie'] }],
  ['liczby.porownywanie', 'Porównywanie liczb', 'metoda', ['kl4.porownywanie', 'kl4.porownywanie-roznicowe'], { status: 'gotowe', pre: ['liczby.zapis-liczb'] }],
  ['liczby.dzialania-na-naturalnych', 'Działania na liczbach naturalnych', 'metoda', ['kl4.dodawanie-odejmowanie', 'kl4.mnozenie-dzielenie', 'kl6.dzialania-pisemne'], { status: 'gotowe', pre: ['liczby.zapis-liczb'] }],
  ['liczby.dzielenie-z-reszta', 'Dzielenie z resztą', 'metoda', ['kl4.dzielenie-z-reszta'], { status: 'gotowe', pre: ['liczby.dzialania-na-naturalnych'] }],
  ['liczby.kolejnosc-dzialan', 'Kolejność działań i wyrażenia arytmetyczne', 'metoda', ['kl4.kolejnosc-dzialan', 'kl6.wyrazenia-arytmetyczne'], { status: 'gotowe', pre: ['liczby.dzialania-na-naturalnych'] }],
  ['liczby.zaokraglanie-szacowanie', 'Zaokrąglanie i szacowanie', 'metoda', ['kl4.zaokraglanie', 'kl4.szacowanie', 'kl5.zaokraglanie-dziesietnych'], { status: 'gotowe', pre: ['liczby.porownywanie', 'liczby.dzialania-na-naturalnych', 'ulamki.ulamki-dziesietne'] }],
  ['liczby.os-liczbowa', 'Oś liczbowa', 'pojecie', ['kl5.os-liczbowa', 'kl5.os-ulamki'], { status: 'gotowe', pre: ['liczby.porownywanie'], grafika: 'oś liczbowa z zaznaczonymi liczbami naturalnymi i ułamkami' }],
  ['liczby.zbiory-liczb', 'Zbiory liczb na osi i ich liczebność', 'pojecie', ['kl7.zbiory-na-osi', 'kl6.liczebnosc-zbiorow'], { status: 'gotowe', pre: ['liczby.os-liczbowa'], grafika: 'oś liczbowa z zaznaczonymi przedziałami' }],
  ['liczby.liczby-wymierne', 'Liczby wymierne i ich rozwinięcia dziesiętne', 'pojecie', ['kl7.liczby-wymierne', 'kl6.rozwiniecia'], { status: 'gotowe', pre: ['calkowite.liczby-calkowite', 'ulamki.ulamek-jako-czesc'] }],

  // podzielność
  ['podzielnosc.cechy-podzielnosci', 'Cechy podzielności', 'twierdzenie', ['kl5.cechy-podzielnosci'], { status: 'gotowe', pre: ['liczby.dzielenie-z-reszta'] }],
  ['podzielnosc.liczby-pierwsze-rozklad', 'Liczby pierwsze i rozkład na czynniki pierwsze', 'metoda', ['kl5.liczby-pierwsze', 'kl5.rozklad-na-czynniki'], { status: 'gotowe', pre: ['podzielnosc.cechy-podzielnosci'] }],
  ['podzielnosc.nwd-nww', 'Wielokrotności, NWD i NWW', 'metoda', ['kl5.nwd-nww'], { status: 'gotowe', pre: ['podzielnosc.liczby-pierwsze-rozklad'], pow: ['ulamki.skracanie-rozszerzanie'] }],

  // ułamki
  ['ulamki.ulamek-jako-czesc', 'Ułamek jako część całości i iloraz', 'pojecie', ['kl4.czesc-calosci', 'kl4.iloraz'], { status: 'gotowe', pre: ['liczby.dzielenie-z-reszta'], grafika: 'modele części całości (figury podzielone na równe części)' }],
  ['ulamki.liczby-mieszane', 'Liczby mieszane', 'pojecie', ['kl4.liczby-mieszane'], { status: 'gotowe', pre: ['ulamki.ulamek-jako-czesc'] }],
  ['ulamki.skracanie-rozszerzanie', 'Skracanie i rozszerzanie ułamków, wspólny mianownik', 'metoda', ['kl4.skracanie-rozszerzanie', 'kl5.wspolny-mianownik'], { status: 'gotowe', pre: ['ulamki.ulamek-jako-czesc'] }],
  ['ulamki.porownywanie-ulamkow', 'Porównywanie ułamków zwykłych', 'metoda', ['kl4.porownywanie-ulamkow', 'kl6.roznica-ulamkow'], { status: 'gotowe', pre: ['ulamki.skracanie-rozszerzanie', 'liczby.porownywanie'] }],
  ['ulamki.dodawanie-odejmowanie', 'Dodawanie i odejmowanie ułamków zwykłych', 'metoda', ['kl4.dodawanie-ulamkow', 'kl5.rozne-mianowniki'], { status: 'gotowe', pre: ['ulamki.skracanie-rozszerzanie', 'ulamki.liczby-mieszane'] }],
  ['ulamki.mnozenie-dzielenie', 'Mnożenie i dzielenie ułamków zwykłych', 'metoda', ['kl5.mnozenie-ulamkow'], { status: 'gotowe', pre: ['ulamki.skracanie-rozszerzanie', 'ulamki.liczby-mieszane'] }],
  ['ulamki.ulamek-liczby', 'Ułamek liczby i liczba na podstawie jej części', 'metoda', ['kl5.ulamek-liczby', 'kl6.liczba-z-czesci', 'kl6.zmiana-o-czesc'], { status: 'gotowe', pre: ['ulamki.mnozenie-dzielenie'], wzory: true }],
  ['ulamki.ulamki-dziesietne', 'Ułamki dziesiętne: zapis i porównywanie', 'pojecie', ['kl4.zapis-dziesietny', 'kl4.porownywanie-dziesietnych'], { status: 'gotowe', pre: ['ulamki.ulamek-jako-czesc', 'liczby.zapis-liczb'] }],
  ['ulamki.dzialania-dziesietne', 'Działania na ułamkach dziesiętnych', 'metoda', ['kl4.dzialania-dziesietne', 'kl5.mnozenie-dziesietnych'], { status: 'gotowe', pre: ['ulamki.ulamki-dziesietne', 'liczby.dzialania-na-naturalnych'] }],

  // miary
  ['miary.jednostki-dlugosci-masy', 'Jednostki długości i masy', 'zestawienie', ['kl4.dlugosc', 'kl4.masa'], { status: 'gotowe', pow: ['miary.wyrazenia-dwumianowane'] }],
  ['miary.wyrazenia-dwumianowane', 'Wyrażenia dwumianowane', 'metoda', ['kl4.dwumianowane'], { status: 'gotowe', pre: ['miary.jednostki-dlugosci-masy', 'liczby.dzialania-na-naturalnych'] }],
  ['miary.czas', 'Obliczenia zegarowe i kalendarzowe', 'metoda', ['kl4.zegar', 'kl4.kalendarz'], { status: 'gotowe', pre: ['miary.wyrazenia-dwumianowane'], grafika: 'tarcza zegara i fragment kalendarza' }],
  ['miary.jednostki-pola-objetosci', 'Jednostki pola, objętości i pojemności', 'zestawienie', ['kl5.jednostki-pola', 'kl5.jednostki-objetosci'], { status: 'gotowe', pre: ['miary.jednostki-dlugosci-masy'], pow: ['geometria.pola-wielokatow', 'bryly.objetosc-prostopadloscianu'] }],

  // liczby całkowite
  ['calkowite.liczby-calkowite', 'Liczby całkowite i oś liczbowa', 'pojecie', ['kl5.liczby-ujemne', 'kl5.os-calkowite'], { status: 'gotowe', pre: ['liczby.os-liczbowa'], grafika: 'oś liczbowa i termometr z liczbami ujemnymi' }],
  ['calkowite.wartosc-bezwzgledna', 'Wartość bezwzględna', 'pojecie', ['kl5.wartosc-bezwzgledna'], { status: 'gotowe', pre: ['calkowite.liczby-calkowite'], grafika: 'odległość od zera na osi liczbowej' }],
  ['calkowite.dzialania-calkowite', 'Działania na liczbach całkowitych', 'metoda', ['kl5.dzialania-calkowite'], { status: 'gotowe', pre: ['calkowite.liczby-calkowite', 'calkowite.wartosc-bezwzgledna'] }],

  // procenty
  ['procenty.procent-i-obliczanie', 'Procent i obliczanie procentu wielkości', 'metoda', ['kl6.procent-jako-czesc', 'kl6.procent-wielkosci'], { status: 'gotowe', pre: ['ulamki.ulamek-jako-czesc', 'ulamki.ulamek-liczby'], wzory: true }],
  ['procenty.zmiana-procentowa', 'Obniżki, podwyżki i inne zadania procentowe', 'metoda', ['kl6.inne-procenty'], { status: 'gotowe', pre: ['procenty.procent-i-obliczanie'], wzory: true }],

  // algebra i równania
  ['algebra.wyrazenia-algebraiczne', 'Wyrażenia algebraiczne i wzory z literami', 'pojecie', ['kl6.wyrazenia-algebraiczne', 'kl6.wzory', 'kl7.rozwiazanie-wyrazeniami'], { status: 'gotowe', pre: ['liczby.kolejnosc-dzialan'] }],
  ['algebra.mnozenie-dwumianow', 'Mnożenie dwumianów', 'metoda', ['kl7.mnozenie-dwumianow'], { status: 'gotowe', pre: ['algebra.wyrazenia-algebraiczne', 'calkowite.dzialania-calkowite'] }],
  ['rownania.proste-rownania', 'Proste równania', 'metoda', ['kl6.rownania'], { status: 'gotowe', pre: ['algebra.wyrazenia-algebraiczne'] }],
  ['rownania.przeksztalcanie-wzorow', 'Przekształcanie wzorów', 'metoda', ['kl7.przeksztalcanie-wzorow'], { status: 'gotowe', pre: ['rownania.proste-rownania'] }],

  // proporcje
  ['proporcje.skala', 'Skala', 'metoda', ['kl4.skala'], { status: 'gotowe', pre: ['miary.jednostki-dlugosci-masy'], grafika: 'plan lub mapa ze skalą liniową' }],
  ['proporcje.proporcjonalnosc', 'Proporcjonalność i podział w danym stosunku', 'metoda', ['kl6.proporcjonalnosc', 'kl7.wielkosci-proporcjonalne'], { status: 'gotowe', pre: ['ulamki.ulamek-liczby'] }],
  ['proporcje.droga-predkosc-czas', 'Droga, prędkość i czas', 'wzor', ['kl6.droga-predkosc-czas'], { status: 'gotowe', pre: ['proporcje.proporcjonalnosc', 'miary.czas'] }],

  // potęgi i pierwiastki
  ['potegi-pierwiastki.potegi', 'Potęgi: kwadraty, sześciany i zapis potęgowy', 'pojecie', ['kl4.potegi', 'kl6.potegi-ulamkow', 'kl7.potega-zapis'], { status: 'gotowe', pre: ['liczby.dzialania-na-naturalnych'] }],
  ['potegi-pierwiastki.dzialania-na-potegach', 'Działania na potęgach', 'wzor', ['kl7.potegi-dzialania', 'kl7.potega-potegi'], { status: 'gotowe', pre: ['potegi-pierwiastki.potegi'] }],
  ['potegi-pierwiastki.notacja-wykladnicza', 'Notacja wykładnicza', 'metoda', ['kl7.notacja-wykladnicza'], { status: 'gotowe', pre: ['potegi-pierwiastki.dzialania-na-potegach'] }],
  ['potegi-pierwiastki.pierwiastki', 'Pierwiastki: obliczanie i szacowanie', 'pojecie', ['kl7.pierwiastki-obliczanie', 'kl7.pierwiastki-szacowanie'], { status: 'gotowe', pre: ['potegi-pierwiastki.potegi'] }],
  ['potegi-pierwiastki.dzialania-na-pierwiastkach', 'Działania na pierwiastkach', 'wzor', ['kl7.pierwiastki-dzialania'], { status: 'gotowe', pre: ['potegi-pierwiastki.pierwiastki'] }],

  // geometria
  ['geometria.proste-odcinki', 'Punkty, proste i odcinki', 'pojecie', ['kl4.proste', 'kl6.punkty-i-odcinki'], { status: 'gotowe', pow: ['geometria.pola-wielokatow', 'miary.jednostki-dlugosci-masy'], grafika: 'proste równoległe i prostopadłe, odcinki' }],
  ['geometria.katy', 'Kąty: rodzaje, mierzenie i porównywanie', 'pojecie', ['kl4.katy', 'kl6.mierzenie-katow'], { status: 'gotowe', pre: ['geometria.proste-odcinki'], grafika: 'kąty ostre, proste, rozwarte; kątomierz' }],
  ['geometria.katy-przy-prostych', 'Kąty wierzchołkowe, przyległe i przy prostych równoległych', 'twierdzenie', ['kl5.katy-przylegle', 'kl7.katy-przy-prostych'], { status: 'gotowe', pre: ['geometria.katy'], grafika: 'proste przecięte siecznymi z oznaczonymi kątami' }],
  ['geometria.wielokaty', 'Wielokąty i wielokąty foremne', 'pojecie', ['kl4.wielokaty', 'kl7.wielokaty-foremne'], { status: 'gotowe', pre: ['geometria.katy'], grafika: 'przykłady wielokątów i wielokątów foremnych' }],
  ['geometria.obwod', 'Obwód wielokąta', 'wzor', ['kl4.obwod'], { status: 'gotowe', pre: ['geometria.wielokaty', 'miary.jednostki-dlugosci-masy'], grafika: 'wielokąty z oznaczonymi bokami' }],
  ['geometria.trojkaty', 'Trójkąty: rodzaje, budowa i suma kątów', 'twierdzenie', ['kl5.trojkaty', 'kl5.katy-trojkata'], { status: 'gotowe', pre: ['geometria.katy', 'geometria.wielokaty'], grafika: 'rodzaje trójkątów, wysokości, kąty trójkąta' }],
  ['geometria.czworokaty', 'Czworokąty i ich własności', 'zestawienie', ['kl5.czworokaty'], { status: 'gotowe', pre: ['geometria.wielokaty'], grafika: 'rodzina czworokątów (kwadrat, prostokąt, romb, równoległobok, trapez)' }],
  ['geometria.pola-wielokatow', 'Pola prostokąta, równoległoboku, trójkąta i trapezu', 'wzor', ['kl4.pole-prostokata', 'kl5.pole-rownolegloboku', 'kl5.pole-trojkata', 'kl5.pole-trapezu'], { status: 'gotowe', pre: ['geometria.obwod'], pow: ['geometria.trojkaty', 'geometria.czworokaty', 'miary.jednostki-pola-objetosci'], grafika: 'figury z zaznaczoną podstawą i wysokością' }],
  ['geometria.pola-figur-zlozonych', 'Pola wielokątów złożonych', 'metoda', ['kl6.pola-zlozone'], { status: 'gotowe', pre: ['geometria.pola-wielokatow'], grafika: 'figury złożone z podziałem na części' }],
  ['geometria.przystawanie-trojkatow', 'Cechy przystawania trójkątów', 'twierdzenie', ['kl7.przystawanie'], { status: 'gotowe', pre: ['geometria.trojkaty'], grafika: 'pary trójkątów przystających' }],
  ['geometria.pitagoras', 'Twierdzenie Pitagorasa', 'twierdzenie', ['kl7.pitagoras'], { status: 'gotowe', pre: ['geometria.trojkaty', 'potegi-pierwiastki.pierwiastki'], grafika: 'trójkąt prostokątny z kwadratami na bokach' }],
  ['geometria.okrag-kolo', 'Koło i okrąg', 'pojecie', ['kl4.okrag', 'kl6.rysowanie-okregu'], { status: 'gotowe', pre: ['geometria.proste-odcinki'], grafika: 'promień, średnica, cięciwa, łuk' }],
  ['geometria.dlugosc-okregu-pole-kola', 'Długość okręgu i pole koła', 'wzor', ['kl8.dlugosc-okregu', 'kl8.promien-z-dlugosci', 'kl8.pole-kola', 'kl8.promien-z-pola'], { status: 'gotowe', pre: ['geometria.okrag-kolo', 'geometria.pola-wielokatow', 'liczby.zaokraglanie-szacowanie'], grafika: 'koło z promieniem i obwodem' }],
  ['geometria.luk-wycinek-pierscien', 'Długość łuku, pole wycinka i pierścienia', 'wzor', ['kl8.luk-wycinek', 'kl8.pierscien'], { status: 'gotowe', pre: ['geometria.dlugosc-okregu-pole-kola', 'geometria.katy'], grafika: 'wycinek koła i pierścień kołowy' }],
  ['geometria.katy-w-okregu', 'Kąty środkowe i wpisane, styczna do okręgu', 'twierdzenie', ['kl8.katy-w-okregu', 'kl8.styczna'], { status: 'gotowe', pre: ['geometria.okrag-kolo', 'geometria.katy-przy-prostych', 'geometria.trojkaty'], grafika: 'okrąg z kątami środkowym i wpisanym oraz styczną' }],
  ['geometria.symetralna-dwusieczna', 'Symetralna odcinka i dwusieczna kąta', 'twierdzenie', ['kl8.symetralna-dwusieczna', 'kl8.symetralna-wlasnosci'], { status: 'gotowe', pre: ['geometria.katy', 'geometria.proste-odcinki', 'geometria.przystawanie-trojkatow'], grafika: 'konstrukcje symetralnej i dwusiecznej' }],
  ['geometria.symetria', 'Symetria osiowa i środkowa', 'pojecie', ['kl8.symetria-osiowa', 'kl8.symetria-srodkowa'], { status: 'gotowe', pre: ['geometria.wielokaty'], grafika: 'figury z osiami i środkiem symetrii' }],
  ['geometria.dowody', 'Dowody geometryczne', 'metoda', ['kl8.dowody'], { status: 'gotowe', pre: ['geometria.przystawanie-trojkatow', 'geometria.katy-przy-prostych', 'geometria.pitagoras'], grafika: 'rysunek pomocniczy do dowodu' }],

  // bryły
  ['bryly.rozpoznawanie-bryl', 'Prostopadłościan i rozpoznawanie brył', 'pojecie', ['kl4.prostopadloscian', 'kl5.rozpoznawanie-bryl'], { status: 'gotowe', pre: ['geometria.wielokaty'], grafika: 'bryły: prostopadłościan, graniastosłupy, ostrosłupy, walec, stożek, kula' }],
  ['bryly.siatki', 'Siatki brył', 'pojecie', ['kl5.siatki', 'kl6.siatki'], { status: 'gotowe', pre: ['bryly.rozpoznawanie-bryl'], grafika: 'siatki prostopadłościanu, graniastosłupów i ostrosłupów' }],
  ['bryly.objetosc-prostopadloscianu', 'Objętość prostopadłościanu', 'wzor', ['kl5.objetosc'], { status: 'gotowe', pre: ['bryly.rozpoznawanie-bryl', 'miary.jednostki-pola-objetosci', 'geometria.pola-wielokatow'], grafika: 'prostopadłościan z wymiarami i kostkami jednostkowymi' }],
  ['bryly.graniastoslupy-ostroslupy', 'Objętość i pole powierzchni graniastosłupów i ostrosłupów', 'wzor', ['kl8.graniastoslupy', 'kl8.ostroslupy'], { status: 'gotowe', pre: ['bryly.objetosc-prostopadloscianu', 'bryly.siatki'], grafika: 'graniastosłupy i ostrosłupy z wysokościami i siatkami' }],

  // układ współrzędnych
  ['uklad.punkty-odcinki', 'Punkty i odcinki w układzie współrzędnych', 'metoda', ['kl7.uklad-punkty', 'kl7.uklad-odcinki'], { status: 'gotowe', pre: ['calkowite.liczby-calkowite', 'liczby.os-liczbowa'], grafika: 'układ współrzędnych z punktami i odcinkami' }],

  // dane
  ['dane.odczytywanie-danych', 'Odczytywanie danych z tabel, diagramów i wykresów', 'metoda', ['kl4.tabela', 'kl5.diagramy', 'kl6.wykresy'], { status: 'gotowe', pow: ['praktyczne.zakupy-cennik', 'miary.jednostki-dlugosci-masy'], grafika: 'tabela, diagram słupkowy, wykres liniowy' }],
  ['dane.zbieranie-i-diagramy', 'Gromadzenie danych i tworzenie diagramów', 'metoda', ['kl6.zbieranie-danych', 'kl7.tworzenie-diagramow'], { status: 'gotowe', pre: ['dane.odczytywanie-danych'], grafika: 'diagramy tworzone krok po kroku' }],
  ['dane.srednia-arytmetyczna', 'Średnia arytmetyczna', 'wzor', ['kl7.srednia-tabela', 'kl7.srednia-cennik'], { status: 'gotowe', pre: ['dane.odczytywanie-danych', 'liczby.dzialania-na-naturalnych'] }],
  ['dane.prawdopodobienstwo', 'Doświadczenia losowe i prawdopodobieństwo', 'pojecie', ['kl8.prawdopodobienstwo'], { status: 'gotowe', pre: ['ulamki.ulamek-jako-czesc', 'dane.odczytywanie-danych'], wzory: true }],

  // zadania praktyczne
  ['praktyczne.zakupy-cennik', 'Zakupy i cenniki', 'metoda', ['kl4.zakupy', 'kl4.cennik'], { status: 'gotowe', pre: ['liczby.dzialania-na-naturalnych'] }],
  ['praktyczne.oszczedzanie', 'Oszczędzanie', 'metoda', ['kl4.oszczedzanie'], { status: 'gotowe', pre: ['praktyczne.zakupy-cennik'] }],
  ['praktyczne.zadania-wieloetapowe', 'Zadania wieloetapowe i otwarte', 'metoda', ['kl6.zadania-wieloetapowe', 'kl8.zadania-otwarte'], { status: 'gotowe', pre: ['praktyczne.zakupy-cennik', 'liczby.kolejnosc-dzialan'] }],
];
