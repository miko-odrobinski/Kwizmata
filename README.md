# Quizwanie

Quiz matematyczny dla uczniów klas IV, V, VI, VII i VIII szkoły podstawowej, do ćwiczeń na telefonie i komputerze. Strona statyczna: bez serwera aplikacji, kont i zbierania danych.

## Funkcjonalności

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
- Encyklopedia matematyczna (w menu: „Definicje”) z pojęciami, wzorami i przykładami.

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

Publikacja z gałęzi `main`, katalog `/ (root)`: https://miko-odrobinski.github.io/quizwanie/

Plik `index.html` w katalogu głównym przekierowuje do `public/`.

## Ograniczenia obecnej wersji

- Quiz obejmuje klasy IV–VIII. W klasie V nie ma jeszcze siatek brył, a w klasie VI siatek brył oraz cięciw i promieni na rysunku. W klasie VII dwa wymagania podstawy (X.3 i VIII.2) nie mają jeszcze pytań. W klasie VIII nie ma jeszcze kątów w okręgu ani zadań otwartych, a siatki brył (kl6.siatki) i rysowanie okręgu (kl6.rysowanie-okregu) są ukryte jako planowane.
- Dostępność zagadnień zależy od poziomu: cztery (zapis dziesiętny, porównywanie ułamków dziesiętnych, wyrażenia dwumianowane, prostopadłościan) w klasie IV nie występują na poziomie trudnym, a w klasie V występują tylko na nim.
- Encyklopedia wykracza poza materiał klasy IV.
- Wyniki nie są zapisywane i znikają po zamknięciu lub odświeżeniu strony.
- Brak trybu offline.
- MathJax 3.2.2 jest pobierany z CDN (jsDelivr). Bez niego ułamki w quizie wyświetlają się jako „3/4”, a wzory w encyklopedii jako zapis LaTeX.

## Fonty

Cinzel i Nunito na licencji SIL Open Font License; treść licencji w `public/fonts/`.
