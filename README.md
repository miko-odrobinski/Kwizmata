# Kwizmanta

Quizy i kompendia dla uczniów szkoły podstawowej (matematyka dla klas IV, V, VI, VII i VIII oraz fizyka i chemia dla klas VII i VIII), do ćwiczeń na telefonie i komputerze. Strona statyczna: bez serwera aplikacji, kont i zbierania danych.

## Przedmioty

Strona główna (`public/index.html`) to wybór przedmiotu; każdy przedmiot ma własną stronę wejściową `public/<przedmiot>.html`.

- **Matematyka** (`public/matematyka.html`): Quiz (`public/quiz.html`) i Kompendium (`public/encyklopedia.html`). Ich kod i dane leżą bezpośrednio w `public/js/` i `public/data/`; adresy się nie zmieniają.
- **Fizyka** (`public/fizyka.html`): Quiz (`public/fizyka/quiz.html`) i Kompendium (`public/fizyka/encyklopedia.html`) dla klas VII i VIII. Kod quizu i Kompendium jest wspólny z matematyką; w `public/fizyka/` leżą tylko strony, program, generatory, hasła i rysunki.
- **Chemia** (`public/chemia.html`): Quiz (`public/chemia/quiz.html`) i Kompendium (`public/chemia/encyklopedia.html`) dla klas VII i VIII, na tych samych zasadach co fizyka.

Nowy przedmiot dostaje własny katalog `public/<przedmiot>/` na quiz, Kompendium, program i generatory, a linki do nich trafiają na jego stronę wejściową. Plików matematyki nie trzeba w tym celu przenosić.

## Funkcjonalności

Poniższy opis dotyczy matematyki.


- Quiz ABCD z pytaniami generowanymi w przeglądarce, z omówieniem każdej odpowiedzi.
- Wybór klasy. IV (podstawa 2026): liczby naturalne, ułamki zwykłe i dziesiętne, miary, figury i bryły, dane.
- V (podstawa 2017): liczby naturalne, podzielność, ułamki zwykłe, ułamki dziesiętne, figury płaskie, pola figur, liczby całkowite, bryły i objętość, dane i zadania praktyczne.
- VI (podstawa 2017): liczby naturalne i całkowite, ułamki, procenty, wyrażenia algebraiczne i równania, proporcjonalność, geometria, dane i zadania praktyczne.
- VII (podstawa 2017): liczby wymierne, potęgi, pierwiastki, procenty, algebra, równania, proporcjonalność, geometria płaska, pola figur i układ współrzędnych, statystyka i dane, zadania praktyczne.
- VIII (podstawa 2017): liczby i przybliżenia, potęgi, procenty, algebra, równania, figury i koła, bryły, symetrie, układ współrzędnych, prawdopodobieństwo, zadania egzaminacyjne.
- 20, 25 lub 30 pytań na trzech poziomach trudności.
- Limit czasu: 2 minuty na pytanie; po jego upływie quiz kończy się sam.
- Wynik w punktach i procentach oraz ocena: 100% – 6, od 95% – 5, od 85% – 4, od 70% – 3, od 50% – 2, poniżej – 1.
- Potwierdzenie przed zakończeniem i wyjściem z quizu (także po systemowym „Wstecz”).
- Encyklopedia matematyczna (w menu matematyki osobny przycisk „Kompendium matematyczne”, strona `public/encyklopedia.html`): 72 hasła dla klas IV–VIII, z widokiem dla wybranej klasy, wyszukiwarką i filtrami (klasa, dział, rodzaj, temat), definicjami, wzorami, przykładami krok po kroku, typowymi błędami, powiązaniami między hasłami i rysunkami SVG. Hasło wspólne dla kilku klas pokazuje w każdej klasie tylko jej zakres; w quizie, w wyborze działów (lista „Zagadnienia”), są linki do właściwych haseł.
- Wzory w Encyklopedii są renderowane lokalnie, własnym rendererem ograniczonego TeX-a (bez MathJax, bez CDN i bez zależności), a rysunki to lokalne pliki SVG wyświetlane jako obrazy.

## Fizyka (klasy VII–VIII)

- Podstawa programowa 2017 w brzmieniu nadanym rozporządzeniem z 2024 r. (Dz.U. 2024 poz. 996). Klasy VII–VIII uczą się według niej także po 2026 r. na mocy przepisów przejściowych (Dz.U. 2026 poz. 378).
- Podstawa określa wymagania łącznie dla klas VII–VIII. **Podział na klasy VII i VIII jest propozycją Kwizmanty, a nie podziałem urzędowym.**
- `public/fizyka/data/program.json`: 106 wymagań (97 obowiązkowych, 9 fakultatywnych) i ich przypisanie do zagadnień, generatorów i haseł.
- Kompendium: 63 hasła i lokalne rysunki SVG. Po zmianie haseł: `npm run fizyka:buduj`, kontrola: `npm run fizyka:sprawdz`.

## Chemia (klasy VII–VIII)

- Podstawa programowa 2017 w brzmieniu nadanym rozporządzeniem z 2024 r. (Dz.U. 2024 poz. 996). Zmiany z 2025 r. (Dz.U. 2025 poz. 378 i 1052) nie dotyczą chemii. Klasy VII–VIII uczą się według niej także po 2026 r. na mocy przepisów przejściowych (Dz.U. 2026 poz. 378).
- **Podział na klasy VII i VIII jest propozycją Kwizmanty, a nie podziałem urzędowym.**
- `public/chemia/data/program.json`: 79 wymagań szczegółowych i ich przypisanie do zagadnień, generatorów i haseł.
- Kompendium: 60 haseł i lokalne rysunki SVG. Po zmianie haseł: `npm run chemia:buduj`, kontrola: `npm run chemia:sprawdz`.
- Quiz ABCD sprawdza wiedzę i rozpoznawanie, w tym interpretację prostych tabel, danych i opisów doświadczeń. Nie zastępuje pracy, której aplikacja nie sprawdza:
  - **samodzielnego wykonywania doświadczeń** – opisy w Kompendium służą tylko do nauki; doświadczenia wykonuje się w szkolnej pracowni pod opieką nauczyciela, a niebezpieczne wyłącznie jako pokaz;
  - **wyszukiwania i porządkowania informacji** – Kwizmanta podaje gotową wiedzę;
  - **prezentowania wyników** (tabele, wykresy, modele, projekty, wypowiedzi);
  - **samodzielnego zapisywania równań reakcji i rysowania wzorów** – w quizie wybiera się jedną z gotowych odpowiedzi.

## Uruchamianie lokalne

Strona używa modułów JavaScript i `fetch`, więc nie działa po otwarciu pliku z dysku. W katalogu repozytorium uruchom dowolny serwer plików statycznych, na przykład:

```
python -m http.server 8000
```

i otwórz http://localhost:8000/.

Testy (Node.js 18 lub nowszy, bez instalowania zależności):

```
npm test
```

## GitHub Pages

Publikacja z gałęzi `main`, katalog `/ (root)`: https://miko-odrobinski.github.io/Kwizmanta/

Plik `index.html` w katalogu głównym przekierowuje do `public/`.

## Ograniczenia obecnej wersji

- Quiz obejmuje klasy IV–VIII. W klasie V nie ma jeszcze siatek brył, a w klasie VI siatek brył oraz cięciw i promieni na rysunku. W klasie VII dwa wymagania podstawy (X.3 i VIII.2) nie mają jeszcze pytań. W klasie VIII nie ma jeszcze kątów w okręgu ani zadań otwartych, a siatki brył (kl6.siatki) i rysowanie okręgu (kl6.rysowanie-okregu) są ukryte jako planowane.
- Dostępność zagadnień zależy od poziomu: cztery (zapis dziesiętny, porównywanie ułamków dziesiętnych, wyrażenia dwumianowane, prostopadłościan) w klasie IV nie występują na poziomie trudnym, a w klasie V występują tylko na nim.
- Encyklopedia obejmuje klasy IV–VIII; zagadnienia, których quiz jeszcze nie sprawdza (np. kl6.siatki), są w niej oznaczone jako „planowane”.
- Pole powierzchni prostopadłościanu jest wymaganiem dla klas IV–VI łącznie i jest realizowane od klasy V; klasa IV go nie obejmuje.
- Wyniki nie są zapisywane i znikają po zamknięciu lub odświeżeniu strony.
- Brak trybu offline.
- MathJax 3.2.2 jest pobierany z CDN (jsDelivr) tylko w quizie. Bez niego ułamki w quizie wyświetlają się jako „3/4”. Kompendium matematyczne działa bez CDN.

## Fonty

Cinzel i Nunito na licencji SIL Open Font License; treść licencji w `public/fonts/`.
