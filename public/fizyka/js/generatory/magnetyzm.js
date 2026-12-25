// Magnetyzm (VII.1–VII.7b).

import { bank } from './pomoc.js';

const magnesy = bank('fiz8.magnesy-i-kompas.pojecia', [
  [1, 'Jak nazywają się bieguny magnesu stałego?', 'północny (N) i południowy (S)', ['dodatni (+) i ujemny (−)', 'górny i dolny', 'ciepły i zimny'], 'Magnes ma biegun N i biegun S.'],
  [1, 'Jak oddziałują dwa bieguny północne?', 'Odpychają się', ['Przyciągają się', 'Nie oddziałują', 'Neutralizują się i znikają'], 'Jednoimienne bieguny się odpychają.'],
  [1, 'Jak oddziałują biegun północny i południowy?', 'Przyciągają się', ['Odpychają się', 'Nie oddziałują', 'Zamieniają się w ładunki'], 'Różnoimienne bieguny się przyciągają.'],
  [2, 'Przełamiesz magnes sztabkowy na pół. Co otrzymasz?', 'Dwa mniejsze magnesy, każdy z biegunami N i S', ['Osobno sam biegun N i sam biegun S', 'Dwa kawałki bez magnetyzmu w ogóle', 'Jeden magnes bez bieguna S'], 'Nie da się odizolować pojedynczego bieguna.'],
  [1, 'Czym jest igła kompasu?', 'Małym magnesem, który może się swobodnie obracać', ['Kawałkiem plastiku', 'Przewodnikiem z prądem', 'Ładunkiem elektrycznym'], 'Igła ustawia się w polu magnetycznym Ziemi.'],
  [2, 'W którą stronę wskazuje północny koniec igły kompasu?', 'W przybliżeniu na geograficzną północ', ['Na geograficzne południe', 'Zawsze w stronę najbliższej góry', 'Pionowo w górę'], 'Igła wskazuje kierunek północ–południe.'],
  [3, 'W pobliżu geograficznego bieguna północnego Ziemi znajduje się biegun magnetyczny:', 'o charakterze bieguna południowego (S) magnesu', ['o charakterze bieguna północnego (N)', 'bez charakteru magnetycznego', 'z ładunkiem dodatnim'], 'Północny biegun igły (N) jest przyciągany, więc na północy Ziemi musi być biegun typu S.'],
  [2, 'Co się dzieje, gdy zbliżysz magnes do igły kompasu?', 'Igła się odchyla pod wpływem oddziaływania magnetycznego', ['Igła traci masę', 'Igła na pewno się zatrzyma i nie ruszy', 'Nic, bo igła nie jest magnesem'], 'Magnes działa siłą na igłę.'],
  [3, 'Jak w doświadczeniu ustalić, który koniec nieopisanego magnesu jest północny?', 'Zawiesić magnes swobodnie: koniec wskazujący północ to N', ['Sprawdzić, który koniec jest cięższy', 'Zmierzyć temperaturę obu końców', 'Policzyć zadrapania na końcach'], 'Swobodny magnes ustawia się w polu Ziemi.'],
  [2, 'Gdy kompas leży obok dużego magnesu, jego wskazania:', 'Mogą być błędne', ['Są dokładniejsze', 'Nie zmieniają się nigdy', 'Pokazują temperaturę'], 'Magnes zaburza pole ziemskie w tym miejscu.'],
  [1, 'Północny biegun magnesu zbliżony do północnego bieguna igły kompasu:', 'odpycha go', ['przyciąga go', 'nie działa na niego', 'rozładowuje go'], 'Jednoimienne bieguny się odpychają.'],
  [3, 'Dwie sztabki stalowe wyglądają jednakowo, jedna jest magnesem. Sztabka A przyciąga oba końce sztabki B. Który wniosek jest poprawny?', 'Magnesem jest tylko jedna z nich, ale samo to przyciąganie nie mówi która', ['Na pewno magnesem jest sztabka A', 'Na pewno magnesem jest sztabka B', 'Obie są magnesami o jednakowych biegunach'], 'Magnes i niemagnesowana stal przyciągają się wzajemnie. Aby rozstrzygnąć, trzeba np. zbliżyć koniec jednej sztabki do środka drugiej.'],
  [3, 'Który wynik doświadczenia dowodzi, że oba badane ciała są magnesami?', 'Zaobserwowanie odpychania przy pewnym ustawieniu ich końców', ['Zaobserwowanie przyciągania przy jednym ustawieniu', 'Brak jakiegokolwiek oddziaływania', 'To, że oba są wykonane z metalu'], 'Przyciąganie może wystąpić także między magnesem a żelazem; odpychają się tylko dwa magnesy.'],
  [3, 'Igła kompasu leży na stole daleko od magnesów i przewodów z prądem. Co ustala jej kierunek?', 'Pole magnetyczne Ziemi', ['Siła ciężkości działająca na ostrze igły', 'Ładunek elektryczny obudowy', 'Ciśnienie atmosferyczne'], 'Ziemia zachowuje się jak duży magnes, a igła ustawia się wzdłuż jego oddziaływania.'],
  [3, 'Magnes zawieszony swobodnie na nitce, z dala od innych magnesów i stali, po uspokojeniu:', 'ustawia się w przybliżeniu w kierunku północ–południe', ['zawsze ustawia się w kierunku wschód–zachód', 'zatrzymuje się w zupełnie przypadkowym kierunku', 'obraca się bez końca'], 'Ziemia oddziałuje magnetycznie na magnes tak jak na igłę kompasu.'],
  [3, 'Magnes sztabkowy przecięto w poprzek w środku. Obie połówki z powrotem zbliżasz miejscami przecięcia, nie obracając ich. Co zaobserwujesz?', 'Przyciąganie, bo przy przecięciu powstały bieguny różnoimienne', ['Odpychanie, bo oba końce pochodzą z jednego magnesu', 'Brak oddziaływania, bo przecięcie rozmagnesowuje', 'Przyciąganie, bo jeden kawałek stał się zwykłym drewnem'], 'Po przecięciu na jednej powierzchni powstaje biegun N, a na drugiej S.'],
  [3, 'Do jednego bieguna magnesu przyczepiły się dwa spinacze wiszące obok siebie. Ich dolne końce lekko się od siebie odsuwają. Dlaczego?', 'Namagnesowały się tak samo, więc ich dolne końce to bieguny jednoimienne', ['Mają różne masy', 'Jeden ze spinaczy jest z miedzi', 'Grawitacja odpycha przedmioty leżące obok siebie'], 'Spinacze stają się małymi magnesami o jednakowo ułożonych biegunach.'],
  [3, 'Biegun N magnesu zbliżasz od wschodu do kompasu. Co stanie się z północnym końcem igły?', 'Odchyli się na zachód, bo biegun N magnesu go odpycha', ['Odchyli się na wschód, bo biegun N magnesu go przyciąga', 'Nie drgnie, bo magnes działa tylko na żelazo', 'Obróci się pionowo w dół'], 'Jednoimienne bieguny się odpychają, więc koniec N igły odsuwa się od bieguna N magnesu.'],
  [2, 'Południowy biegun magnesu przy północnym biegunie igły:', 'przyciąga go', ['odpycha go', 'nie działa', 'sprawia, że igła traci bieguny'], 'Różnoimienne bieguny się przyciągają.'],
]);

const materialy = bank('fiz8.materialy-magnetyczne.pojecia', [
  [1, 'Który materiał jest wyraźnie przyciągany przez magnes?', 'żelazo', ['aluminium', 'drewno', 'szkło'], 'Żelazo jest materiałem magnetycznym.'],
  [1, 'Który przedmiot magnes przyciągnie?', 'stalowy gwóźdź', ['plastikowa linijka', 'miedziany drut', 'gumka'], 'Stal zawiera żelazo.'],
  [2, 'Jak magnes działa na aluminiową puszkę (w zwykłych warunkach)?', 'Praktycznie jej nie przyciąga', ['Przyciąga ją tak mocno jak żelazo', 'Odpycha ją gwałtownie', 'Zmienia ją w magnes stały'], 'Aluminium nie jest materiałem magnetycznym w tym sensie.'],
  [2, 'Dlaczego spinacz trzymający się magnesu może przyciągnąć kolejny spinacz?', 'Spinacz z żelaza namagnesowuje się i działa jak mały magnes', ['Spinacz zyskuje ładunek dodatni', 'Spinacz staje się cięższy i ciągnie drugi grawitacją', 'Magnes rozpuszcza spinacz'], 'Magnes indukuje magnetyzm w żelazie.'],
  [1, 'Które zastosowanie korzysta z przyciągania żelaza przez magnes?', 'Sortowanie odpadów stalowych w zakładach recyklingu', ['Gotowanie wody w czajniku', 'Mierzenie czasu w klepsydrze', 'Ważenie na wadze szalkowej'], 'Magnes wyławia żelazne odpady.'],
  [3, 'Jak sprawdzić, czy moneta zawiera dużo żelaza?', 'Zbliżyć do niej magnes i sprawdzić, czy ją przyciąga', ['Zmierzyć jej opór linijką', 'Położyć ją w wodzie z solą i czekać miesiąc', 'Zważyć ją tylko'], 'Przyciąganie magnesem wskazuje materiał magnetyczny.'],
  [2, 'Na drzwiach lodówki stosuje się uszczelkę z magnesem. Po co?', 'Aby drzwi były dociągnięte do stalowej obudowy', ['Aby chłodzić powietrze', 'Aby świeciła lampka', 'Aby zmniejszyć ciężar drzwi'], 'Magnes przyciąga stalowe części.'],
  [3, 'Czy magnes przyciągnie gwóźdź przez kartkę papieru?', 'Tak, oddziaływanie magnetyczne działa przez papier', ['Nie, papier całkowicie je blokuje', 'Tylko w ciemności', 'Tylko po zwilżeniu kartki'], 'Magnetyzm działa na odległość, także przez cienkie niemagnetyczne materiały.'],
  [2, 'Który zestaw zawiera tylko materiały niemagnetyczne w codziennym sensie?', 'drewno, plastik, szkło', ['żelazo, nikiel, stal', 'stal, szkło, żelazo', 'nikiel, drewno, kobalt'], 'Żelazo, nikiel i kobalt są magnetyczne.'],
  [1, 'Magnesem można wyjąć z dywanu:', 'rozsypane stalowe szpilki', ['okruchy chleba', 'kawałki plastiku', 'nitki bawełniane'], 'Stal jest przyciągana przez magnes.'],
  [3, 'Ostre uderzanie lub silne ogrzewanie magnesu stałego może:', 'osłabić jego własności magnetyczne', ['zwiększyć je bez ograniczeń', 'zamienić bieguny w ładunki', 'nie mieć żadnego związku z magnetyzmem'], 'Mocne wstrząsy i wysoka temperatura osłabiają namagnesowanie.'],
]);

const przewodnik = bank('fiz8.przewodnik-z-pradem.pojecia', [
  [1, 'Co się dzieje z igłą magnetyczną umieszczoną obok przewodnika, w którym zaczyna płynąć prąd?', 'Odchyla się', ['Pozostaje nieruchoma w każdych warunkach', 'Topi się', 'Staje się izolatorem'], 'Prąd wytwarza pole magnetyczne.'],
  [1, 'Co pokazuje doświadczenie z igłą kompasu obok przewodnika z prądem?', 'Prąd elektryczny wytwarza oddziaływanie magnetyczne', ['Przewodnik staje się naładowaną kulką', 'Prąd nie ma związku z magnetyzmem', 'Kompas mierzy napięcie'], 'To związek elektryczności z magnetyzmem (odkrycie Oersteda).'],
  [2, 'Po wyłączeniu prądu igła obok przewodnika:', 'Wraca do położenia wyznaczonego przez pole Ziemi', ['Pozostaje odchylona na zawsze', 'Obraca się bez końca', 'Znika jej namagnesowanie'], 'Bez prądu nie ma dodatkowego pola.'],
  [2, 'Co się stanie z wychyleniem igły, gdy zmienimy kierunek prądu w przewodniku?', 'Igła odchyli się w przeciwną stronę', ['Odchylenie się nie zmieni', 'Igła przestanie reagować', 'Igła zamieni bieguny z przewodnikiem'], 'Zmiana zwrotu prądu zmienia zwrot pola magnetycznego.'],
  [2, 'Jak ułożyć przewodnik, aby efekt na kompasie był dobrze widoczny?', 'Tuż nad lub pod igłą, równolegle do niej (kierunek północ–południe)', ['Bardzo daleko od kompasu', 'W zamkniętym metalowym pudełku z dala od igły', 'Pionowo dwa metry od kompasu'], 'Bliskie i równoległe ułożenie daje wyraźne wychylenie.'],
  [3, 'Jak wpływa większe natężenie prądu na odchylenie igły (przy tym samym ułożeniu)?', 'Odchylenie jest zwykle większe', ['Odchylenie zanika', 'Odchylenie nie zależy od prądu', 'Igła przestaje być magnesem'], 'Silniejszy prąd daje silniejsze pole.'],
  [1, 'Który obiekt wytwarza pole magnetyczne tylko wtedy, gdy płynie w nim prąd?', 'zwykły miedziany przewód', ['sztabkowy magnes stały', 'Ziemia', 'magnes na lodówkę'], 'Magnesy stałe i Ziemia mają pole bez prądu z gniazdka.'],
  [2, 'Jakie ostrożności zachować w doświadczeniu z przewodnikiem i baterią?', 'Nie zwierać biegunów baterii na długo, bo przewód się nagrzewa', ['Podłączyć przewód do gniazdka 230 V', 'Trzymać odsłonięty przewód mokrymi rękami', 'Użyć jak najwyższego napięcia'], 'Zwarcie nagrzewa przewód i niszczy baterię; nigdy nie wolno używać napięcia sieci.'],
  [3, 'Czy przewód miedziany bez prądu przyciąga opiłki żelaza?', 'Nie, miedź nie jest magnetyczna i bez prądu nie ma pola przewodnika', ['Tak, bo miedź jest najsilniejszym magnesem', 'Tak, bo ma elektrony', 'Tylko w dzień'], 'Bez prądu przewód miedziany nie działa magnetycznie.'],
  [1, 'Prąd w przewodniku i igła magnetyczna oddziałują ze sobą w sposób:', 'magnetyczny', ['wyłącznie grawitacyjny', 'wyłącznie cieplny', 'akustyczny'], 'To oddziaływanie magnetyczne.'],
]);

const elektromagnes = bank('fiz8.elektromagnes-i-silnik.pojecia', [
  [1, 'Z czego składa się prosty elektromagnes?', 'Ze zwojnicy z prądem nawiniętej na żelazny rdzeń', ['Z gumowej kuli i baterii', 'Z kompasu i soczewki', 'Ze szklanego pręta bez przewodu'], 'Prąd w cewce magnesuje rdzeń.'],
  [1, 'Jak można wyłączyć działanie elektromagnesu?', 'Przerywając prąd', ['Ogrzewając rdzeń o 1 °C', 'Obracając rdzeń', 'Zwiększając masę cewki'], 'Bez prądu pole praktycznie znika.'],
  [2, 'Jak można zwiększyć siłę elektromagnesu?', 'Zwiększyć natężenie prądu, liczbę zwojów lub dodać żelazny rdzeń', ['Zmniejszyć liczbę zwojów do zera', 'Użyć rdzenia z drewna zamiast żelaza', 'Wyłączyć prąd'], 'Więcej zwojów i prądu to silniejsze pole.'],
  [2, 'Gdzie wykorzystuje się elektromagnesy?', 'W dźwigu na złomowisku', ['W zapałkach', 'W lupie', 'W termosie'], 'Elektromagnes można włączać i wyłączać.'],
  [3, 'Co się stanie po odwróceniu kierunku prądu w elektromagnesie?', 'Bieguny zamienią się miejscami', ['Elektromagnes przestanie działać na zawsze', 'Bieguny pozostaną takie same', 'Rdzeń się stopi'], 'Zmiana zwrotu prądu odwraca bieguny.'],
  [2, 'Jak elektromagnes oddziałuje z magnesem stałym?', 'Przyciąga lub odpycha go zależnie od zwróconych biegunów', ['Nigdy na niego nie działa', 'Zawsze tylko odpycha', 'Zawsze niszczy magnes stały'], 'Elektromagnes ma bieguny N i S.'],
  [1, 'Co jest podstawą działania silnika elektrycznego?', 'Oddziaływanie magnetyczne między prądem i magnesem', ['Prawo Archimedesa', 'Parowanie cieczy', 'Załamanie światła'], 'Siły magnetyczne obracają wirnik.'],
  [2, 'W jaką formę energii silnik elektryczny zamienia energię elektryczną głównie użytecznie?', 'W energię mechaniczną (ruch)', ['W energię chemiczną', 'W światło o barwie białej', 'W energię potencjalną sprężystości magnesu'], 'Silnik wykonuje pracę mechaniczną.'],
  [3, 'Który sprzęt domowy zawiera silnik elektryczny?', 'Pralka', ['Żarówka', 'Czajnik bez pompy', 'Opornik'], 'Bęben pralki obraca silnik.'],
  [3, 'Dlaczego dzwonek elektryczny wykorzystuje elektromagnes?', 'Bo można szybko włączać i wyłączać przyciąganie kotwicy', ['Bo elektromagnes jest zawsze włączony', 'Bo nie wymaga prądu', 'Bo przyciąga drewno'], 'Włączany prąd porusza kotwicę, która uderza w czaszę.'],
  [1, 'Czy elektromagnes przyciąga spinacze bez prądu?', 'Prawie wcale – działa, gdy płynie prąd', ['Zawsze równie mocno jak z prądem', 'Mocniej niż z prądem', 'Tylko przyciąga plastik'], 'Pole elektromagnesu pochodzi od prądu.'],
]);

export default [magnesy, materialy, przewodnik, elektromagnes];
