// Optyka (IX.1–IX.12b).

import { bank, obliczeniowy, liczbowe, jm } from './pomoc.js';

const cien = bank('fiz8.cien-i-polcien.pojecia', [
  [1, 'Jak rozchodzi się światło w jednorodnym ośrodku?', 'Po liniach prostych', ['Po okręgach', 'Po dowolnych zygzakach', 'Tylko w dół'], 'Dlatego powstają cienie.'],
  [1, 'Dlaczego za nieprzezroczystym przedmiotem powstaje cień?', 'Bo światło biegnie prosto i nie omija przeszkody', ['Bo przedmiot wysyła ciemność', 'Bo światło skręca za przedmiot', 'Bo przedmiot pochłania grawitację'], 'Promienie zatrzymane przez przeszkodę nie docierają za nią.'],
  [2, 'Kiedy obok cienia pojawia się półcień?', 'Gdy źródło światła jest rozciągłe (lub są dwa źródła)', ['Gdy źródło jest punktowe', 'Gdy przeszkoda jest przezroczysta w 100%', 'Gdy nie ma światła'], 'Do półcienia dociera tylko część światła źródła.'],
  [2, 'Co to jest półcień?', 'Obszar, do którego dociera tylko część światła z rozciągłego źródła', ['Obszar bez żadnego światła', 'Obszar oświetlony całym źródłem', 'Cień wytwarzany przez ziemskie pole magnetyczne'], 'Część źródła jest zasłonięta, część nie.'],
  [3, 'Jak przyniesienie przeszkody bliżej punktowego źródła zmienia wielkość cienia na ścianie?', 'Cień się powiększa', ['Cień się zmniejsza', 'Cień znika', 'Wielkość się nie zmienia'], 'Promienie z punktu rozchodzą się; bliska przeszkoda zasłania szerszy kąt.'],
  [2, 'Zaćmienie Słońca widziane z Ziemi powstaje, gdy:', 'Księżyc znajduje się między Słońcem a Ziemią i rzuca na Ziemię cień', ['Ziemia znajduje się między Słońcem a Księżycem', 'Słońce przestaje świecić', 'Księżyc świeci własnym światłem'], 'Wtedy obserwator w cieniu Księżyca nie widzi Słońca.'],
  [3, 'Jak doświadczalnie pokazać prostoliniowe rozchodzenie się światła?', 'Ustawić w jednej linii źródło i kilka ekranów z otworami i zobaczyć światło tylko przy wyrównaniu', ['Zagotować wodę w garnku', 'Zmierzyć masę żarówki', 'Zamoczyć żarówkę w wodzie'], 'Światło przechodzi przez otwory tylko, gdy leżą na jednej prostej.'],
  [1, 'Które z ciał może dawać cień?', 'Nieprzezroczysta książka', ['Całkowicie przezroczyste powietrze', 'Czyste szkło bez odbić', 'Próżnia'], 'Cień powstaje za przeszkodą.'],
  [2, 'Dwie żarówki oświetlają ołówek. Ile obszarów cienia i półcienia można zaobserwować?', 'Obszar ciemniejszy (cień) i obszary półcienia', ['Zawsze wyłącznie jeden identyczny cień', 'Żadnego, bo dwa źródła znoszą cień', 'Tylko półcień, nigdy cień'], 'Każda żarówka daje swój cień; nakładanie daje cień i półcienie.'],
]);

const odbicie = bank('fiz8.odbicie-i-rozproszenie.pojecia', [
  [1, 'Jak brzmi prawo odbicia?', 'Kąt odbicia jest równy kątowi padania, a oba mierzy się od normalnej', ['Kąt odbicia jest dwa razy większy', 'Kąt mierzy się od powierzchni i jest zawsze 90°', 'Promień odbity znika'], 'Promień padający, normalna i odbity leżą w jednej płaszczyźnie.'],
  [1, 'Normalna do powierzchni to:', 'Prosta prostopadła do powierzchni w punkcie padania', ['Promień odbity', 'Sama powierzchnia', 'Prosta równoległa do powierzchni'], 'Od niej mierzy się kąty.'],
  [2, 'Dlaczego widzimy kartkę papieru z różnych stron?', 'Chropowata powierzchnia rozprasza światło w wielu kierunkach', ['Kartka świeci własnym światłem', 'Kartka odbija tylko w jeden kierunek', 'Kartka pochłania całe światło'], 'Na nierównościach każdy promień odbija się w innym kierunku.'],
  [2, 'Czym różni się odbicie od gładkiego lustra i od ściany?', 'Lustro odbija równoległe promienie w jednym kierunku, ściana rozprasza je w wielu', ['Ściana nie odbija światła', 'Lustro rozprasza, a ściana nie', 'Obie odbijają identycznie'], 'Decyduje gładkość powierzchni.'],
  [3, 'Czy prawo odbicia obowiązuje na chropowatej powierzchni?', 'Tak, dla każdego małego fragmentu, choć kierunki fragmentów są różne', ['Nie, wcale', 'Tylko w nocy', 'Tylko dla światła czerwonego'], 'Rozproszenie wynika z różnych normalnych.'],
  [3, 'Na zwierciadło kuliste pada promień. Jak wyznaczyć promień odbity?', 'Zastosować prawo odbicia względem normalnej w punkcie padania (wzdłuż promienia kuli)', ['Poprowadzić go zawsze równolegle do padającego', 'Zawsze przez środek lustra bez względu na punkt', 'Odbić go pod kątem 90° niezależnie od padania'], 'Normalna w punkcie kuli leży wzdłuż promienia kuli.'],
]);

const odbicieOblicz = obliczeniowy('fiz8.odbicie-i-rozproszenie.oblicz', (los, poziom, klucz) => {
  const a = los.calkowita(1, 17) * 5;
  if (poziom === 1 || los.calkowita(0, 1)) {
    return liczbowe({ klucz: klucz('kat', a), tresc: `Promień pada na płaskie zwierciadło pod kątem ${a}° do normalnej. Jaki jest kąt odbicia?`, wynik: a, jednostka: '°', bledy: [90 - a, 2 * a, 180 - a], omowienie: `Kąt odbicia równy jest kątowi padania: ${a}°.` });
  }
  return liczbowe({ klucz: klucz('pow', a), tresc: `Promień tworzy z powierzchnią płaskiego zwierciadła kąt ${a}°. Jaki jest kąt między promieniem padającym a odbitym?`, wynik: 2 * (90 - a), jednostka: '°', bledy: [2 * a, 90 - a, a], omowienie: `Kąt padania to 90° − ${a}° = ${90 - a}°. Kąt między promieniami to 2 · ${90 - a}° = ${2 * (90 - a)}°.` });
});

const plaskie = bank('fiz8.zwierciadlo-plaskie.pojecia', [
  [1, 'Jaki obraz powstaje w zwierciadle płaskim?', 'Pozorny, prosty, tej samej wielkości', ['Rzeczywisty i odwrócony', 'Pozorny i zawsze powiększony', 'Rzeczywisty i pomniejszony'], 'Obraz jest za lustrem i nie można go rzucić na ekran.'],
  [1, 'Gdzie pozornie leży obraz punktu w zwierciadle płaskim?', 'Za lustrem, w tej samej odległości co przedmiot przed lustrem', ['Przed lustrem, na przedmiocie', 'Zawsze 1 m za lustrem', 'Na powierzchni lustra'], 'Obraz jest symetryczny względem lustra.'],
  [2, 'Jak konstruuje się obraz punktu w zwierciadle płaskim?', 'Przedłuża się wstecz (za lustro) promienie odbite od dwóch różnych punktów lustra', ['Rysuje się tylko jeden promień prostopadły i na nim kończy', 'Łączy się punkt z dowolnym miejscem na ścianie', 'Zmierzy się masę lustra'], 'Przedłużenia promieni odbitych przecinają się w obrazie pozornym.'],
  [2, 'Dlaczego napis AMBULANCE na karetce jest pisany odwrotnie (lustrzanie)?', 'Aby kierowca widział go poprawnie w lusterku', ['Aby był ładniejszy', 'Aby lepiej świecił', 'Bo tak świeci światło'], 'Lustro zamienia strony.'],
  [3, 'Lampa stoi przed lustrem. Promień odbity od lustra wpada do oka. Skąd „widzi” oko światło?', 'Jakby z punktu za lustrem, na przedłużeniu promienia odbitego', ['Z punktu na lustrze jako z nowego źródła', 'Z wnętrza oka', 'Z dowolnego miejsca'], 'Mózg zakłada, że światło biegnie po prostej.'],
  [3, 'Jak doświadczalnie sprawdzić położenie obrazu w lustrze płaskim?', 'Ustawić za lustrem (szybą) identyczny przedmiot tak, by pokrył się z obrazem i zmierzyć odległości', ['Sfotografować lustro z góry i zmierzyć temperaturę', 'Zważyć przedmiot', 'Rzucić obraz na ekran za lustrem'], 'Przy szybie widać jednocześnie obraz i przedmiot za nią.'],
]);

const plaskieOblicz = obliczeniowy('fiz8.zwierciadlo-plaskie.oblicz', (los, poziom, klucz) => {
  const d = los.calkowita(2, 30) * 5;
  if (poziom < 3 && los.calkowita(0, 1)) {
    return liczbowe({ klucz: klucz('za', d), tresc: `Przedmiot stoi ${jm(d, 'cm')} przed płaskim zwierciadłem. Jak daleko za zwierciadłem jest jego obraz?`, wynik: d, jednostka: 'cm', bledy: [2 * d, d / 2 === Math.floor(d / 2) ? d / 2 : d + 10, d + 5], omowienie: `Obraz jest symetryczny: w odległości ${d} cm za lustrem.` });
  }
  return liczbowe({ klucz: klucz('miedzy', d), tresc: `Przedmiot stoi ${jm(d, 'cm')} przed płaskim zwierciadłem. Jaka jest odległość między przedmiotem a jego obrazem?`, wynik: 2 * d, jednostka: 'cm', bledy: [d, 4 * d, d + 10], omowienie: `Obraz jest ${d} cm za lustrem, więc odległość to ${d} + ${d} = ${2 * d} cm.` });
});

const kuliste = bank('fiz8.zwierciadla-kuliste.pojecia', [
  [1, 'Co robi zwierciadło wklęsłe z promieniami równoległymi do osi optycznej?', 'Skupia je w ognisku', ['Rozprasza je jak soczewka', 'Przepuszcza bez zmiany', 'Zamienia je w dźwięk'], 'Zwierciadło wklęsłe jest skupiające.'],
  [1, 'Gdzie wykorzystuje się zwierciadła wklęsłe?', 'W reflektorach i teleskopach', ['W termosach wyłącznie jako izolator', 'W kompasach', 'W przewodach elektrycznych'], 'Skupiają światło lub tworzą wiązkę.'],
  [2, 'Co robi zwierciadło wypukłe z promieniami równoległymi do osi?', 'Rozprasza je (odbite wyglądają, jakby wychodziły z ogniska za lustrem)', ['Skupia je przed lustrem', 'Pochłania je w całości', 'Przepuszcza na drugą stronę'], 'Zwierciadło wypukłe rozbiega promienie.'],
  [2, 'Dlaczego na ostrych zakrętach stosuje się zwierciadła wypukłe?', 'Dają szerokie pole widzenia', ['Dają obraz powiększony kilkakrotnie', 'Skupiają światło w punkt', 'Świecą w nocy bez zasilania'], 'Obraz jest pomniejszony, ale obejmuje duży obszar.'],
  [3, 'Ognisko zwierciadła wklęsłego to punkt, w którym:', 'Przecinają się promienie odbite, które padły równolegle do osi', ['Promienie zawsze zawracają wzdłuż siebie bez skupienia', 'Światło zanika', 'Promienie załamują się do wnętrza szkła'], 'Ognisko leży na osi przed zwierciadłem.'],
  [3, 'Jeśli żarówka jest w ognisku zwierciadła wklęsłego, to odbite promienie:', 'Są (w przybliżeniu) równoległe do osi', ['Skupiają się w drugim punkcie za lustrem', 'Rozchodzą się we wszystkich kierunkach równo', 'Wracają wszystkie do żarówki'], 'Zasada reflektora: odwracalność biegu promieni.'],
  [2, 'Które zdanie o zwierciadle sferycznym jest prawdziwe?', 'Jest to fragment powierzchni kuli, wewnętrzny (wklęsłe) lub zewnętrzny (wypukłe)', ['Jest to płaska blacha', 'Jest to soczewka z wodą', 'Jest to pryzmat'], 'Lustro kuliste ma powierzchnię jak wycinek sfery.'],
  [1, 'Łyżka od wewnętrznej strony działa jak zwierciadło:', 'wklęsłe', ['wypukłe', 'płaskie', 'rozpraszające soczewki'], 'Wnętrze łyżki jest wklęsłe.'],
]);

const zalamanie = bank('fiz8.zalamanie.pojecia', [
  [1, 'Kiedy światło załamuje się?', 'Gdy przechodzi ukośnie przez granicę ośrodków o różnych prędkościach światła', ['Gdy biegnie w jednorodnym powietrzu', 'Gdy trafia w lustro', 'Gdy jest czerwone'], 'Zmiana prędkości zmienia kierunek.'],
  [2, 'Promień przechodzi z powietrza do wody (ukośnie). Jak załamie się względem normalnej?', 'W stronę normalnej, bo w wodzie światło jest wolniejsze', ['Od normalnej', 'Nie zmieni kierunku', 'Zawróci całkowicie'], 'W ośrodku o mniejszej prędkości promień zbliża się do normalnej.'],
  [2, 'Promień wychodzi ze szkła do powietrza (ukośnie). Jak się załamie?', 'Od normalnej, bo w powietrzu światło jest szybsze', ['W stronę normalnej', 'Nie załamie się', 'Zamieni się w dźwięk'], 'Przy przejściu do ośrodka o większej prędkości promień oddala się od normalnej.'],
  [1, 'Promień pada prostopadle na granicę powietrze–woda. Co się z nim dzieje?', 'Nie zmienia kierunku', ['Załamuje się o 45°', 'Rozszczepia się na tęczę', 'Zawraca'], 'Przy padaniu wzdłuż normalnej kierunek się nie zmienia.'],
  [2, 'Dlaczego łyżeczka w szklance wody wygląda jak złamana?', 'Światło od jej zanurzonej części załamuje się przy przejściu do powietrza', ['Łyżeczka się naprawdę łamie', 'Woda zmienia kolor łyżki', 'Łyżeczka odbija dźwięk'], 'Oko widzi przedłużenie załamanych promieni.'],
  [3, 'Dlaczego dno basenu wydaje się płycej niż jest naprawdę?', 'Promienie z dna załamują się od normalnej przy wyjściu z wody', ['Woda ściska dno', 'Światło w wodzie jest szybsze niż w powietrzu', 'Basen ma lustro pod spodem'], 'Pozorne położenie leży wyżej niż rzeczywiste.'],
  [3, 'Jak doświadczalnie pokazać załamanie światła?', 'Skierować wiązkę z lasera na naczynie z wodą z odrobiną mleka i obserwować zmianę kierunku', ['Zmierzyć temperaturę wody', 'Zważyć naczynie', 'Potrzeć pałeczkę o wełnę'], 'Mleko czyni wiązkę widoczną w wodzie.'],
  [1, 'Która zmiana towarzyszy przejściu światła do ośrodka, w którym biegnie wolniej?', 'Zmiana kierunku przy ukośnym padaniu', ['Zmiana barwy na zawsze', 'Wzrost masy', 'Zniknięcie światła'], 'Na granicy ośrodków światło się załamuje.'],
]);

const soczewki = bank('fiz8.soczewki.pojecia', [
  [1, 'Co robi soczewka skupiająca z promieniami równoległymi do osi?', 'Skupia je w ognisku po drugiej stronie', ['Rozprasza je', 'Przepuszcza bez zmian', 'Odbija z powrotem'], 'Soczewka skupiająca jest grubsza w środku.'],
  [1, 'Co robi soczewka rozpraszająca z promieniami równoległymi do osi?', 'Rozbiega je tak, jakby wychodziły z ogniska po stronie padania', ['Skupia je w ognisku rzeczywistym', 'Zatrzymuje je', 'Zmienia w dźwięk'], 'Soczewka rozpraszająca jest cieńsza w środku.'],
  [1, 'Jak wygląda (w przekroju) soczewka skupiająca?', 'Grubsza w środku niż na brzegach', ['Cieńsza w środku niż na brzegach', 'Płaska z obu stron', 'Kulka z otworem'], 'Np. lupa jest wypukła.'],
  [1, 'Gdzie wykorzystuje się soczewkę skupiającą?', 'W lupie', ['W kompasie', 'W zwierciadle samochodowym wypukłym', 'W bezpieczniku'], 'Lupa to soczewka skupiająca.'],
  [2, 'Co to jest ognisko soczewki skupiającej?', 'Punkt, w którym przecinają się promienie równoległe do osi po przejściu przez soczewkę', ['Środek soczewki', 'Najgrubszy brzeg szkła', 'Miejsce, gdzie stoi obserwator'], 'Leży na osi optycznej.'],
  [2, 'Jak doświadczalnie znaleźć ognisko lupy?', 'Skupić nią światło odległego źródła na kartce i zmierzyć odległość od lupy', ['Zmierzyć średnicę lupy', 'Zważyć lupę', 'Włożyć lupę do wody'], 'Odległe źródło daje praktycznie równoległe promienie.'],
  [3, 'Promienie biegną równolegle do osi i po przejściu przez soczewkę rozbiegają się. Przedłużenia przecinają się po stronie padania. Jaka to soczewka?', 'Rozpraszająca', ['Skupiająca', 'Zwierciadło płaskie', 'Pryzmat'], 'Ognisko pozorne to cecha soczewki rozpraszającej.'],
  [3, 'Jakie obrazy może dawać soczewka skupiająca, gdy przedmiot jest dostatecznie daleko?', 'Rzeczywiste, odwrócone, które można rzucić na ekran', ['Wyłącznie pozorne proste', 'Żadnych obrazów', 'Zawsze tylko pozorne i pomniejszone'], 'Tak działa aparat i rzutnik.'],
  [2, 'Między świecą a ekranem stawiasz soczewkę skupiającą (świeca dalej niż ogniskowa). Jak uzyskać ostry obraz płomienia?', 'Przesuwać ekran, aż obraz płomienia stanie się wyraźny', ['Przesunąć świecę tuż przy soczewce, bliżej niż ognisko', 'Zastąpić ekran drugą świecą', 'Zakryć całą soczewkę kartonem'], 'Ostry, odwrócony obraz rzeczywisty powstaje tam, gdzie przecinają się promienie z jednego punktu płomienia.'],
]);

const wady = bank('fiz8.wady-wzroku.pojecia', [
  [1, 'Osoba krótkowzroczna widzi niewyraźnie:', 'przedmioty dalekie', ['przedmioty bliskie', 'wyłącznie kolory', 'nic w ciemnym pokoju'], 'Obraz dalekich przedmiotów powstaje przed siatkówką.'],
  [1, 'Osoba dalekowzroczna ma głównie trudność z widzeniem:', 'przedmiotów bliskich', ['przedmiotów dalekich przy normalnym wzroku', 'barw podstawowych', 'ruchu samochodów w dzień'], 'Obraz bliskich przedmiotów „wypada” za siatkówką.'],
  [1, 'Jakimi soczewkami koryguje się krótkowzroczność?', 'Rozpraszającymi', ['Skupiającymi', 'Płaskimi', 'Pryzmatami wyłącznie'], 'Rozpraszają promienie, aby obraz powstał na siatkówce.'],
  [1, 'Jakimi soczewkami koryguje się dalekowzroczność?', 'Skupiającymi', ['Rozpraszającymi', 'Płaskimi', 'Zwierciadłami wypukłymi'], 'Skupiają promienie przed wejściem do oka.'],
  [2, 'Gdzie powstaje obraz dalekiego przedmiotu w oku krótkowzrocznym bez okularów?', 'Przed siatkówką', ['Za siatkówką', 'Dokładnie na siatkówce', 'Poza głową'], 'Układ skupia zbyt silnie (lub oko jest za długie).'],
  [2, 'Gdzie (w uproszczeniu) powstałby obraz bliskiego przedmiotu w oku dalekowzrocznym bez okularów?', 'Za siatkówką', ['Przed siatkówką', 'Na rogówce', 'Na powierzchni okularów'], 'Układ skupia zbyt słabo (lub oko za krótkie).'],
  [3, 'Kto z nich potrzebuje szkieł rozpraszających?', 'Ten, kto dobrze widzi książkę z bliska, a tablicę z daleka niewyraźnie', ['Ten, kto widzi daleko dobrze, a z bliska źle', 'Ten, kto widzi wszystko ostro', 'Ten, kto ma kłopot z rozpoznawaniem kolorów'], 'To opis krótkowzroczności.'],
  [3, 'Lupa używana jako szkło korekcyjne pomogłaby raczej:', 'dalekowidzowi czytać z bliska', ['krótkowidzowi czytać tablicę z daleka', 'każdemu bez różnicy', 'osobie z daltonizmem rozpoznać barwy'], 'Lupa to soczewka skupiająca.'],
  [2, 'Które stwierdzenie jest prawdziwe?', 'Soczewka okularów zmienia bieg promieni, aby obraz powstał na siatkówce', ['Okulary zmieniają wielkość oka', 'Okulary wytwarzają własne światło', 'Soczewka rozpraszająca skupia promienie w punkt przed okiem'], 'Korekcja polega na zmianie zbieżności promieni.'],
  [1, 'Która wada polega na tym, że obraz dalekich przedmiotów jest nieostry?', 'Krótkowzroczność', ['Dalekowzroczność', 'Daltonizm', 'Ślepota nocna'], 'W krótkowzroczności dalekie przedmioty są rozmazane.'],
]);

const barwy = bank('fiz8.barwy-i-laser.pojecia', [
  [1, 'Światło białe jest:', 'mieszaniną wielu barw', ['jedną barwą o jednej długości fali', 'brakiem światła', 'falą dźwiękową'], 'Pryzmat rozdziela je na barwy tęczy.'],
  [1, 'Co robi pryzmat ze światłem białym?', 'Rozszczepia je na barwy', ['Pochłania całkowicie', 'Zmienia w ciepło bez światła', 'Odbija tylko czerwone'], 'Różne barwy załamują się różnie.'],
  [2, 'Dlaczego pryzmat rozszczepia światło?', 'Różne barwy załamują się pod różnymi kątami', ['Pryzmat dodaje nowe barwy z siebie', 'Światło się podgrzewa i zmienia kolor', 'Barwy mają różną masę'], 'Światło różnych barw ma w szkle różne prędkości.'],
  [1, 'Światło lasera jest:', 'jednobarwne', ['białe', 'mieszaniną wszystkich barw tęczy', 'falą dźwiękową'], 'Laser daje światło o jednej barwie.'],
  [2, 'Co zaobserwujesz, gdy wiązka lasera przejdzie przez pryzmat?', 'Załamie się, ale nie rozszczepi na barwy', ['Rozszczepi się na tęczę', 'Zniknie', 'Zmieni kolor na biały'], 'Jedna barwa nie ma czego rozdzielić.'],
  [3, 'Która obserwacja pokazuje, że światło żarówki nie jest jednobarwne?', 'Po przejściu przez pryzmat widać pas wielu barw', ['Żarówka się nagrzewa', 'Żarówka pobiera prąd', 'Światło biegnie po prostej'], 'Widmo ciągłe dowodzi mieszaniny barw.'],
  [3, 'Jak bezpiecznie zademonstrować rozszczepienie?', 'Skierować światło latarki (nie lasera w oczy) na pryzmat i ekran w zaciemnionym pokoju', ['Patrzeć przez pryzmat prosto w Słońce', 'Świecić laserem w oczy kolegi przez pryzmat', 'Włożyć pryzmat do ognia'], 'Nie wolno patrzeć w Słońce ani w wiązkę lasera.'],
  [2, 'Tęcza powstaje, gdy:', 'światło słoneczne rozszczepia się w kroplach wody', ['chmury świecą własnym światłem', 'dźwięk odbija się od chmur', 'pole magnetyczne barwi niebo'], 'Krople działają jak małe pryzmaty.'],
  [1, 'Która barwa jest częścią widma światła białego?', 'fioletowa', ['ultradźwiękowa', 'infradźwiękowa', 'radiowa'], 'Widmo widzialne to od czerwieni do fioletu.'],
  [3, 'Czym różni się laser od żarówki pod względem barw?', 'Laser emituje jedną barwę, żarówka wiele', ['Laser emituje wszystkie barwy, żarówka jedną', 'Oba emitują wyłącznie biel', 'Żarówka nie emituje światła widzialnego'], 'To dlatego światło lasera się nie rozszczepia.'],
]);

const widmo = bank('fiz8.fale-elektromagnetyczne.pojecia', [
  [1, 'Które fale służą do przesyłania audycji radiowych?', 'Fale radiowe', ['Promieniowanie gamma', 'Ultradźwięki', 'Promieniowanie rentgenowskie'], 'Radio korzysta z fal radiowych.'],
  [1, 'Które fale wykorzystuje kuchenka mikrofalowa?', 'Mikrofale', ['Promieniowanie nadfioletowe', 'Promieniowanie gamma', 'Fale dźwiękowe'], 'Mikrofale ogrzewają potrawy.'],
  [1, 'Które promieniowanie służy do prześwietleń kości?', 'Rentgenowskie', ['Podczerwone', 'Radiowe', 'Nadfioletowe'], 'Promienie X przenikają tkanki różnie.'],
  [1, 'Które promieniowanie wywołuje opaleniznę?', 'Nadfioletowe', ['Radiowe', 'Mikrofalowe', 'Podczerwone'], 'UV działa na skórę.'],
  [2, 'Pilot do telewizora wysyła zwykle:', 'promieniowanie podczerwone', ['promieniowanie gamma', 'promieniowanie rentgenowskie', 'ultradźwięki o niskiej częstotliwości'], 'Podczerwień przenosi sygnał do odbiornika.'],
  [2, 'Które promieniowanie o bardzo dużej energii stosuje się m.in. w medycynie do niszczenia komórek nowotworowych?', 'Gamma', ['Radiowe', 'Podczerwone', 'Mikrofalowe'], 'Wymaga ścisłych zabezpieczeń.'],
  [3, 'Która kolejność jest prawidłowa od fal o najmniejszej częstotliwości do największej?', 'radiowe, mikrofale, podczerwień, światło widzialne, nadfiolet, rentgenowskie, gamma', ['gamma, rentgenowskie, nadfiolet, światło, podczerwień, mikrofale, radiowe', 'światło, radiowe, gamma, mikrofale, podczerwień, nadfiolet, rentgenowskie', 'radiowe, podczerwień, mikrofale, światło, nadfiolet, rentgenowskie, gamma'], 'Częstotliwość rośnie od fal radiowych do gamma.'],
  [2, 'Które z fal widzimy okiem?', 'Światło widzialne', ['Mikrofale', 'Fale radiowe', 'Promieniowanie gamma'], 'Ludzkie oko reaguje na wąski zakres fal.'],
  [3, 'Co łączy wszystkie fale elektromagnetyczne w próżni?', 'Rozchodzą się z tą samą prędkością', ['Mają tę samą częstotliwość', 'Mają tę samą długość fali', 'Potrzebują ośrodka, np. powietrza'], 'W próżni wszystkie mają prędkość światła.'],
  [2, 'Które fale stosuje się w telefonii komórkowej i Wi-Fi?', 'Mikrofale i fale radiowe', ['Promieniowanie gamma', 'Ultradźwięki', 'Promieniowanie rentgenowskie'], 'Sygnały bezprzewodowe to fale o małych częstotliwościach.'],
]);

export default [cien, odbicie, odbicieOblicz, plaskie, plaskieOblicz, kuliste, zalamanie, soczewki, wady, barwy, widmo];
