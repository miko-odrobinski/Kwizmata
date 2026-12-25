// Tlen, wodór i ich związki, powietrze (IV.1–IV.7).

import { bank, zadania, liczbowe, razy, l } from './pomoc.js';

const tlen = bank('chem7.tlen.pojecia', [
  [1, 'Jak sprawdza się, że w probówce zebrał się tlen?', 'Tlące się łuczywo rozpala się jasnym płomieniem', ['Łuczywo gaśnie', 'Słychać charakterystyczne szczeknięcie', 'Woda wapienna mętnieje'], 'Tlen podtrzymuje spalanie.', 'IV.1'],
  [1, 'Które właściwości fizyczne ma tlen?', 'Bezbarwny, bezwonny gaz, słabo rozpuszczalny w wodzie', ['Żółty gaz o ostrym zapachu', 'Brunatna ciecz', 'Biały proszek'], 'Tlen rozpuszcza się w wodzie tylko w niewielkiej ilości.', 'IV.1'],
  [1, 'Do czego wykorzystuje się tlen?', 'Do oddychania w medycynie i w palnikach spawalniczych', ['Do gaszenia pożarów', 'Do napełniania żarówek', 'Do konserwacji żywności w atmosferze beztlenowej'], 'Tlen podtrzymuje oddychanie i spalanie.', 'IV.1'],
  [2, 'Które równanie opisuje otrzymywanie tlenu przez rozkład manganianu(VII) potasu (pokaz nauczyciela)?', '2KMnO₄ → K₂MnO₄ + MnO₂ + O₂', ['KMnO₄ → K + Mn + 2O₂', '2KMnO₄ → 2KMnO₂ + O₂', 'KMnO₄ + H₂ → KOH + MnO₂'], 'Po ogrzaniu powstają manganian(VI) potasu, tlenek manganu(IV) i tlen.', 'IV.1'],
  [2, 'Które równanie opisuje spalanie magnezu w tlenie?', '2Mg + O₂ → 2MgO', ['Mg + O₂ → MgO₂', 'Mg + O → MgO₂', '4Mg + O₂ → 2Mg₂O'], 'Magnez jest dwuwartościowy, więc powstaje MgO.', 'IV.1'],
  [2, 'Które równanie opisuje spalanie siarki w tlenie?', 'S + O₂ → SO₂', ['2S + O₂ → 2SO', 'S + 2O₂ → SO₄', 'S₂ + O → S₂O'], 'Przy spalaniu siarki powstaje przede wszystkim tlenek siarki(IV).', 'IV.1'],
  [2, 'Dlaczego tlen można zbierać nad wodą?', 'Bo słabo rozpuszcza się w wodzie', ['Bo reaguje z wodą gwałtownie', 'Bo jest dużo cięższy od wody', 'Bo jest cieczą'], 'Gaz wypiera wodę z naczynia.', 'IV.1'],
  [3, 'Do probówki z wodą utlenioną dodano szczyptę MnO₂, a tlące się łuczywo się rozpaliło. Jaki wniosek?', 'Z nadtlenku wodoru wydzielił się tlen', ['Wydzielił się dwutlenek węgla', 'Wydzielił się azot', 'Woda zaczęła wrzeć'], '2H₂O₂ → 2H₂O + O₂ (MnO₂ jako katalizator).', 'IV.1'],
]);

const tlenkiKorozja = bank('chem7.tlenki-i-korozja.pojecia', [
  [1, 'Który tlenek nazywa się potocznie wapnem palonym i stosuje w budownictwie?', 'Tlenek wapnia CaO', ['Tlenek węgla(II) CO', 'Tlenek siarki(IV) SO₂', 'Tlenek żelaza(III) Fe₂O₃'], 'Z CaO otrzymuje się wapno gaszone.', 'IV.2a'],
  [1, 'Który tlenek jest głównym składnikiem piasku kwarcowego, surowca do produkcji szkła?', 'Tlenek krzemu(IV) SiO₂', ['Tlenek glinu Al₂O₃', 'Tlenek wapnia CaO', 'Tlenek węgla(IV) CO₂'], 'SiO₂ jest twardy i trudno topliwy.', 'IV.2a'],
  [2, 'Twardy tlenek glinu (korund) stosuje się jako:', 'materiał ścierny', ['paliwo', 'gaz do napojów', 'nawóz azotowy'], 'Al₂O₃ jest bardzo twardy i trudno topliwy.', 'IV.2a'],
  [2, 'Który tlenek żelaza wykorzystuje się jako czerwony pigment?', 'Fe₂O₃', ['FeO₂', 'Fe₂S₃', 'FeCl₃'], 'Tlenek żelaza(III) ma czerwonobrunatną barwę.', 'IV.2a'],
  [2, 'Który tlenek węgla jest silnie trującym, bezwonnym gazem?', 'CO', ['CO₂', 'SiO₂', 'CaO'], 'Czad (CO) łączy się z hemoglobiną i utrudnia transport tlenu; w domu chroni czujnik czadu.', 'IV.2a'],
  [3, 'Który gazowy tlenek o ostrym, duszącym zapachu używany jest m.in. do konserwowania żywności?', 'SO₂', ['CO', 'SiO₂', 'Al₂O₃'], 'Tlenek siarki(IV) działa bakteriobójczo.', 'IV.2a'],
  [1, 'Do powstawania rdzy potrzebne są:', 'tlen i woda (wilgoć)', ['azot i światło', 'tylko suchy azot', 'argon i ciepło'], 'Korozja żelaza wymaga jednoczesnego działania tlenu i wody.', 'IV.2c'],
  [1, 'Który sposób chroni żelazny płot przed rdzewieniem?', 'Pomalowanie farbą antykorozyjną', ['Polewanie słoną wodą', 'Zdrapanie farby', 'Zostawienie w wilgoci'], 'Powłoka odcina dostęp tlenu i wody.', 'IV.2c'],
  [2, 'W której probówce gwóźdź zardzewieje najszybciej?', 'W słonej wodzie z dostępem powietrza', ['W suchym powietrzu z osuszaczem', 'W oleju', 'W przegotowanej wodzie pod warstwą oleju'], 'Sól przyspiesza korozję, a w trzech pozostałych probówkach brakuje wody lub tlenu.', 'IV.2c'],
  [3, 'Gwóźdź w przegotowanej wodzie przykrytej olejem nie rdzewieje. Jaki to wniosek?', 'Sama woda bez tlenu nie wystarcza do rdzewienia', ['Olej rozpuszcza żelazo', 'Woda nie jest potrzebna do korozji', 'Żelazo nigdy nie koroduje w wodzie'], 'Gotowanie usuwa rozpuszczony tlen, a olej utrudnia jego powrót.', 'IV.2c'],
]);

const ozonZanieczyszczenia = bank('chem7.ozon-i-zanieczyszczenia.pojecia', [
  [1, 'Przed czym chroni warstwa ozonowa w stratosferze?', 'Przed szkodliwym promieniowaniem ultrafioletowym', ['Przed deszczem', 'Przed hałasem', 'Przed polem magnetycznym'], 'Ozon (O₃) pochłania znaczną część UV.', 'IV.2b'],
  [1, 'Które substancje były główną przyczyną ubytku ozonu?', 'Freony', ['Azot', 'Argon', 'Para wodna z czajnika'], 'Freony uwalniają w stratosferze chlor niszczący ozon.', 'IV.2b'],
  [2, 'Jakie działanie pomogło ograniczyć „dziurę ozonową”?', 'Międzynarodowy zakaz stosowania freonów (protokół montrealski)', ['Zwiększenie spalania węgla', 'Wycinanie lasów', 'Produkcja większej ilości freonów'], 'Ograniczenie emisji pozwala warstwie ozonowej powoli się odbudowywać.', 'IV.2b'],
  [2, 'Jaki jest możliwy skutek ubytku ozonu dla ludzi?', 'Częstsze nowotwory skóry i choroby oczu', ['Lepsza ochrona skóry', 'Brak opadów', 'Spadek promieniowania UV'], 'Do powierzchni dociera więcej UV.', 'IV.2b'],
  [1, 'Czym jest smog?', 'Mgłą połączoną z dużym stężeniem zanieczyszczeń powietrza', ['Czystym powietrzem po burzy', 'Warstwą ozonu w stratosferze', 'Parą z gotującej się wody'], 'Smog szkodzi układowi oddechowemu.', 'IV.7'],
  [1, 'Które źródło zanieczyszczeń jest naturalne?', 'Wybuch wulkanu', ['Komin fabryki', 'Rura wydechowa', 'Domowy piec na węgiel'], 'Pozostałe to źródła związane z działalnością człowieka.', 'IV.7'],
  [1, 'Które działanie pomaga chronić powietrze?', 'Korzystanie z transportu publicznego i roweru', ['Palenie śmieci w piecu', 'Wypalanie traw', 'Częstsze jazdy samochodem na krótkich trasach'], 'Mniej spalin to czystsze powietrze.', 'IV.7'],
  [2, 'Czym są pyły zawieszone PM10 i PM2,5?', 'Bardzo drobnymi cząstkami unoszącymi się w powietrzu', ['Gazami szlachetnymi', 'Kroplami czystej wody', 'Cząsteczkami ozonu w stratosferze'], 'Liczba oznacza górną średnicę cząstek w mikrometrach.', 'IV.7'],
  [2, 'Tabela: stężenie pyłu w mieście wynosiło latem 15 µg/m³, a zimą 60 µg/m³. Która przyczyna wzrostu jest najbardziej prawdopodobna?', 'Ogrzewanie domów paliwami stałymi', ['Więcej wulkanów zimą', 'Mniej ozonu w stratosferze', 'Krótsze dni same tworzą pył'], 'Sezon grzewczy zwiększa emisję pyłów; zimą 60 : 15 = 4 razy więcej.', 'IV.7'],
  [3, 'Które gazy z zanieczyszczeń prowadzą przede wszystkim do kwaśnych opadów?', 'Tlenki siarki i tlenki azotu', ['Azot i argon', 'Hel i neon', 'Tlen i wodór'], 'Z wodą tworzą kwasy.', 'IV.7'],
]);

const co2 = bank('chem7.dwutlenek-wegla.pojecia', [
  [1, 'Jak wykrywa się tlenek węgla(IV)?', 'Woda wapienna mętnieje', ['Tlące łuczywo się rozpala', 'Fenoloftaleina malinowieje', 'Słychać szczeknięcie'], 'Powstaje nierozpuszczalny CaCO₃.', 'IV.3'],
  [1, 'Które zdanie o CO₂ jest prawdziwe?', 'Jest cięższy od powietrza i nie podtrzymuje spalania', ['Jest lżejszy od wodoru', 'Podtrzymuje spalanie jak tlen', 'Ma brunatną barwę'], 'Dlatego stosuje się go w gaśnicach.', 'IV.3'],
  [1, 'Jaką rolę pełni CO₂ w przyrodzie?', 'Jest substratem fotosyntezy', ['Jest produktem fotosyntezy', 'Jest niezbędny ludziom do oddychania zamiast tlenu', 'Tworzy warstwę ozonową'], 'Rośliny pobierają CO₂ i wytwarzają tlen.', 'IV.3'],
  [2, 'Które równanie opisuje mętnienie wody wapiennej?', 'Ca(OH)₂ + CO₂ → CaCO₃ + H₂O', ['CaO + H₂O → Ca(OH)₂', 'Ca + CO₂ → CaCO₂', 'Ca(OH)₂ + O₂ → CaO₂ + H₂O'], 'Osad węglanu wapnia powoduje zmętnienie.', 'IV.3'],
  [2, 'Uczeń ostrożnie wdmuchuje przez słomkę powietrze do wody wapiennej, która mętnieje. Co z tego wynika?', 'Wydychane powietrze zawiera CO₂', ['Wydychane powietrze to czysty tlen', 'W płucach powstaje wapno', 'Woda wapienna zamarza'], 'To klasyczne wykrywanie CO₂; nie wolno zasysać cieczy, a oczy chronią okulary.', 'IV.3'],
  [2, 'Które równanie opisuje rozkład węglanu wapnia?', 'CaCO₃ → CaO + CO₂', ['CaCO₃ → Ca + CO₃', 'CaCO₃ → CaO₂ + CO', 'CaCO₃ → CaC + O₃'], 'Silne ogrzewanie wapienia daje wapno palone i CO₂.', 'IV.3'],
  [3, 'Które równanie opisuje reakcję wapienia z kwasem solnym?', 'CaCO₃ + 2HCl → CaCl₂ + H₂O + CO₂', ['CaCO₃ + HCl → CaCl + H₂CO₃', 'CaCO₃ + 2HCl → CaCl₂ + H₂ + CO₃', 'CaCO₃ + HCl → CaCl₂ + O₂'], 'Burzenie się skały po kropli kwasu świadczy o obecności węglanów.', 'IV.3'],
  [2, 'Które równanie opisuje całkowite spalanie metanu?', 'CH₄ + 2O₂ → CO₂ + 2H₂O', ['CH₄ + O₂ → C + 2H₂O', 'CH₄ + 2O₂ → CO + 2H₂O', 'CH₄ + 3O₂ → CO₂ + 2H₂O'], 'Przy dużym dostępie tlenu powstają CO₂ i woda.', 'IV.3'],
  [3, 'Jaki skutek ma nadmierna emisja CO₂?', 'Nasilenie efektu cieplarnianego i ocieplanie klimatu', ['Powstawanie dziury ozonowej przez sam CO₂', 'Spadek temperatury Ziemi do zera', 'Zanik pary wodnej'], 'CO₂ jest gazem cieplarnianym.', 'IV.3'],
  [2, 'W doświadczeniu do kredy dodano kwas solny, a wydzielający się gaz wprowadzono rurką do wody wapiennej, która zmętniała. Jaki to wniosek?', 'Otrzymano tlenek węgla(IV)', ['Otrzymano wodór', 'Otrzymano tlen', 'Woda wapienna tylko się rozcieńczyła'], 'Węglan z kwasem daje CO₂, który wytrąca w wodzie wapiennej CaCO₃.', 'IV.3'],
]);

const wodor = bank('chem7.wodor-i-wodorki.pojecia', [
  [1, 'Która właściwość opisuje wodór?', 'Najlżejszy, bezbarwny gaz palny', ['Ciężki, żółty gaz', 'Gaz podtrzymujący spalanie jak tlen', 'Brunatna ciecz'], 'Wodór ma bardzo małą gęstość; z powietrzem tworzy mieszaninę wybuchową.', 'IV.4'],
  [1, 'Jak wykrywa się wodór zebrany w małej probówce (robi to nauczyciel)?', 'Po zbliżeniu płomienia słychać charakterystyczne „szczeknięcie”', ['Woda wapienna mętnieje', 'Tlące łuczywo świeci jaśniej bez dźwięku', 'Pojawia się fioletowa barwa'], 'Wodór gwałtownie reaguje z tlenem.', 'IV.4'],
  [2, 'Które równanie opisuje otrzymywanie wodoru z cynku i kwasu solnego?', 'Zn + 2HCl → ZnCl₂ + H₂', ['Zn + HCl → ZnH + Cl', 'Zn + 2HCl → ZnH₂ + Cl₂', 'ZnO + 2HCl → ZnCl₂ + H₂O'], 'Metal wypiera wodór z kwasu.', 'IV.4'],
  [2, 'Do czego stosuje się wodór?', 'Do produkcji amoniaku i jako paliwo', ['Do gaszenia ognia', 'Do wypełniania gaśnic', 'Jako gaz do oddychania'], 'Wodór reaguje z azotem, tworząc NH₃; jego spalanie daje wodę.', 'IV.4'],
  [2, 'Które równanie opisuje syntezę amoniaku?', 'N₂ + 3H₂ → 2NH₃', ['N + 3H → NH₃', 'N₂ + H₂ → 2NH', '2N₂ + 3H₂ → 2N₂H₃'], 'Azot i wodór występują jako cząsteczki dwuatomowe.', 'IV.4'],
  [1, 'Który wodorek niemetalu ma ostry, duszący zapach i stosuje się do produkcji nawozów?', 'Amoniak NH₃', ['Wodór H₂', 'Metan CH₄', 'Woda H₂O'], 'Amoniak bardzo dobrze rozpuszcza się w wodzie.', 'IV.4'],
  [2, 'Który trujący gaz o zapachu zgniłych jaj ma wzór H₂S?', 'Siarkowodór', ['Chlorowodór', 'Amoniak', 'Tlenek siarki(IV)'], 'Siarkowodór jest silnie toksyczny.', 'IV.4'],
  [3, 'Roztwór wodny którego gazu nazywa się kwasem solnym?', 'Chlorowodoru HCl', ['Chloru Cl₂', 'Siarkowodoru H₂S', 'Amoniaku NH₃'], 'HCl bardzo dobrze rozpuszcza się w wodzie.', 'IV.4'],
  [3, 'Dlaczego nie wolno samodzielnie zbliżać ognia do naczynia z wodorem?', 'Mieszanina wodoru z powietrzem może wybuchnąć', ['Wodór gasi płomień na zawsze', 'Wodór jest promieniotwórczy', 'Płomień zamieni wodór w chlor'], 'Doświadczenia z wodorem wykonuje wyłącznie nauczyciel, z małymi ilościami.', 'IV.4'],
]);

const powietrze = bank('chem7.powietrze-i-gazy.pojecia', [
  [1, 'Którego gazu jest w powietrzu najwięcej?', 'Azotu', ['Tlenu', 'Argonu', 'Dwutlenku węgla'], 'Suche powietrze to ok. 78% azotu, 21% tlenu i 1% pozostałych gazów (objętościowo).', 'IV.5'],
  [1, 'Ile w przybliżeniu tlenu (objętościowo) jest w powietrzu?', '21%', ['78%', '1%', '50%'], 'To około jedna piąta objętości powietrza.', 'IV.5'],
  [1, 'Dlaczego mówimy, że powietrze jest mieszaniną?', 'Składa się z różnych gazów, które zachowują swoje właściwości', ['Jest jednym pierwiastkiem', 'Ma jeden wzór chemiczny', 'Jest związkiem tlenu z azotem'], 'Skład mieszaniny może się nieco zmieniać.', 'IV.5'],
  [2, 'Świeca pod kloszem ustawionym w wodzie gaśnie, a woda podnosi się w kloszu. Co pokazuje doświadczenie (w uproszczeniu)?', 'Tylko część powietrza podtrzymuje spalanie, więc powietrze nie jest jedną substancją', ['Całe powietrze to tlen', 'Woda jest paliwem', 'Powietrze nie ma objętości'], 'Zużywa się tlen; na zmianę poziomu wody wpływa też chłodzenie gazu.', 'IV.5'],
  [3, 'Który składnik powietrza ma zmienną zawartość zależną od pogody?', 'Para wodna', ['Azot', 'Argon', 'Neon'], 'Wilgotność powietrza się zmienia.', 'IV.5'],
  [2, 'Którym sposobem można wykazać obecność pary wodnej w powietrzu?', 'Obserwując krople na bardzo zimnej szklance', ['Zbliżając tlące łuczywo', 'Przepuszczając powietrze przez sito', 'Ważąc pustą szklankę w próżni'], 'Para skrapla się na zimnej powierzchni.', 'IV.5'],
  [1, 'Które pierwiastki to gazy szlachetne?', 'Hel, neon, argon', ['Tlen, azot, wodór', 'Chlor, brom, jod', 'Sód, potas, lit'], 'To pierwiastki grupy 18.', 'IV.6'],
  [1, 'Jakie właściwości fizyczne mają gazy szlachetne?', 'Są bezbarwne, bezwonne i mało rozpuszczalne w wodzie', ['Są żółte i pachną', 'Są metalami', 'Są cieczami w temperaturze pokojowej'], 'W temperaturze pokojowej to gazy jednoatomowe.', 'IV.6'],
  [2, 'Którym gazem napełnia się balony, bo jest lekki i niepalny?', 'Helem', ['Wodorem', 'Argonem', 'Tlenem'], 'Hel jest dużo lżejszy od powietrza i bezpieczniejszy niż wodór.', 'IV.6'],
  [2, 'Którego gazu używa się w kolorowych reklamach świetlnych o czerwonopomarańczowej barwie?', 'Neonu', ['Azotu', 'Tlenu', 'Dwutlenku węgla'], 'Neon świeci pod wpływem wyładowań elektrycznych.', 'IV.6'],
  [3, 'Dlaczego argon stosuje się w spawalnictwie i żarówkach?', 'Jest bierny chemicznie i chroni gorący metal przed utlenianiem', ['Dobrze się pali', 'Silnie utlenia', 'Jest lżejszy od helu'], 'Argon tworzy obojętną atmosferę.', 'IV.6'],
]);

const tlenWPowietrzu = zadania('chem7.powietrze-i-gazy.oblicz', ['IV.5'], (los, poziom, klucz) => {
  const V = los.calkowita(1, poziom === 1 ? 20 : 120) * (poziom === 3 ? 5 : 10);
  const [gaz, ulamek] = poziom === 1 ? ['tlenu', '0.21'] : los.wybierz([['tlenu', '0.21'], ['azotu', '0.78']]);
  const wynik = razy(V, ulamek);
  return liczbowe({ klucz: klucz('pow', V, ulamek), tresc: `Przyjmij, że powietrze zawiera objętościowo ${ulamek === '0.21' ? '21% tlenu' : '78% azotu'}. Ile ${gaz} jest w ${V} dm³ powietrza?`, wynik, jednostka: 'dm³', bledy: [razy(V, ulamek === '0.21' ? '0.78' : '0.21'), V, razy(V, '0.5')], omowienie: `${l(ulamek)} · ${V} dm³ = ${l(wynik)} dm³.` });
});

export default [tlen, tlenkiKorozja, ozonZanieczyszczenia, co2, wodor, powietrze, tlenWPowietrzu];
