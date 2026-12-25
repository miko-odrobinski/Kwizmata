// Substancje i ich właściwości (I.1–I.10).

import { bank, zadania, liczbowe, slowne, razy, l, jm, inne } from './pomoc.js';
import { PIERWIASTKI, SYMBOLE_PODSTAWY, GESTOSCI } from './dane.js';

const wlasciwosci = bank('chem7.wlasciwosci-substancji.pojecia', [
  [1, 'Która substancja to biały, krystaliczny, rozpuszczalny w wodzie składnik żywności o słonym smaku?', 'Chlorek sodu (sól kuchenna)', ['Cukier (sacharoza)', 'Skrobia (mąka)', 'Węgiel'], 'Sól kuchenna to głównie chlorek sodu. Smaku substancji w pracowni nie wolno jednak sprawdzać.', 'I.1'],
  [1, 'Który metal ma czerwonobrązową (różową) barwę?', 'Miedź', ['Glin', 'Cynk', 'Żelazo'], 'Miedź wyróżnia się czerwonobrązową barwą; glin, cynk i żelazo są srebrzystoszare.', 'I.1'],
  [1, 'Który z metali przyciągany jest przez magnes?', 'Żelazo', ['Miedź', 'Glin', 'Cynk'], 'Żelazo jest ferromagnetykiem; miedź, glin i cynk nie są przyciągane przez zwykły magnes.', 'I.1'],
  [1, 'Która substancja jest czarnym ciałem stałym, nierozpuszczalnym w wodzie i palnym?', 'Węgiel', ['Cukier', 'Sól kuchenna', 'Mąka'], 'Węgiel (np. drzewny) jest czarny, nie rozpuszcza się w wodzie i pali się.', 'I.1'],
  [1, 'Która substancja nie rozpuszcza się w zimnej wodzie i tworzy z nią białą zawiesinę?', 'Mąka', ['Cukier', 'Sól kuchenna', 'Kwasek cytrynowy'], 'Mąka (głównie skrobia) nie rozpuszcza się w zimnej wodzie, tylko tworzy zawiesinę.', 'I.1'],
  [2, 'Dlaczego z glinu produkuje się elementy samolotów?', 'Ma małą gęstość i jest odporny na korozję', ['Ma bardzo dużą gęstość', 'Nie przewodzi prądu', 'Jest cieczą w temperaturze pokojowej'], 'Glin jest lekki, a warstwa tlenku chroni go przed dalszą korozją.', 'I.1'],
  [2, 'Która właściwość miedzi decyduje o jej użyciu w przewodach elektrycznych?', 'Bardzo dobre przewodnictwo elektryczne', ['Przyciąganie przez magnes', 'Rozpuszczalność w wodzie', 'Kruchość'], 'Miedź bardzo dobrze przewodzi prąd i łatwo daje się formować w druty.', 'I.1'],
  [2, 'Którą właściwość cynku wykorzystuje się, gdy pokrywa się nim blachę stalową?', 'Chroni żelazo przed rdzewieniem', ['Zwiększa przyciąganie przez magnes', 'Sprawia, że blacha rozpuszcza się w wodzie', 'Czyni blachę izolatorem'], 'Powłoka cynkowa oddziela stal od powietrza i wody, a cynk koroduje zamiast żelaza.', 'I.1'],
  [2, 'Uczeń porównuje w pracowni, czy dwa białe proszki rozpuszczają się w wodzie. Jak powinien przeprowadzić doświadczenie, aby wynik był rzetelny?', 'Użyć takich samych ilości proszków i wody o tej samej temperaturze', ['Jeden proszek wsypać do wrzątku, a drugi do zimnej wody', 'Spróbować obu proszków', 'Użyć dowolnych ilości i porównać tylko barwę probówek'], 'W doświadczeniu porównawczym zmienia się tylko badany czynnik (rodzaj substancji).', 'I.1'],
  [2, 'W probówce z wodą po wstrząśnięciu jeden biały proszek zniknął i powstała klarowna ciecz. Jaki to wniosek?', 'Proszek rozpuszcza się w wodzie', ['Proszek przestał istnieć', 'Proszek jest mąką', 'Woda wyparowała'], 'Klarowna ciecz oznacza, że powstał roztwór; substancja nadal w nim jest.', 'I.1'],
  [3, 'Jak odróżnić cukier od soli kuchennej w pracowni bez próbowania smaku?', 'Ostrożnie ogrzać próbki: cukier brązowieje i zwęgla się, sól się nie zwęgla', ['Porównać, która próbka jest biała', 'Sprawdzić magnesem', 'Włożyć do wody: tylko sól się rozpuści'], 'Obie substancje są białe i rozpuszczalne, ale cukier rozkłada się po ogrzaniu (ogrzewanie pod opieką nauczyciela).', 'I.1'],
  [3, 'Które zestawienie właściwości pasuje do żelaza?', 'Srebrzystoszare, przyciągane przez magnes, przewodzi prąd', ['Czarne, palne, rozpuszcza się w wodzie', 'Czerwonobrązowe, niemagnetyczne, przewodzi prąd', 'Białe, kruche, nie przewodzi prądu'], 'To typowe właściwości fizyczne żelaza.', 'I.1'],
]);

// Piktogramy rysuje rysunki.js na podstawie kodu z klucza.
export const PIKTOGRAMY = Object.freeze({
  GHS01: 'Substancja wybuchowa', GHS02: 'Substancja łatwopalna', GHS03: 'Substancja utleniająca', GHS04: 'Gaz pod ciśnieniem',
  GHS05: 'Substancja żrąca', GHS06: 'Substancja toksyczna (ostro trująca)', GHS07: 'Substancja drażniąca lub szkodliwa',
  GHS08: 'Poważne zagrożenie dla zdrowia (np. uszkodzenie narządów)', GHS09: 'Substancja niebezpieczna dla środowiska',
});
const piktogramy = zadania('chem7.bezpieczenstwo.piktogramy', ['I.2'], (los, poziom, klucz) => {
  const kod = los.wybierz(Object.keys(PIKTOGRAMY));
  return slowne(klucz('pikt', kod), 'Co oznacza piktogram pokazany na rysunku?', PIKTOGRAMY[kod], inne(los, PIKTOGRAMY[kod], Object.values(PIKTOGRAMY)),
    `Ten znak ostrzegawczy (${kod}) oznacza: ${PIKTOGRAMY[kod].toLowerCase()}.`);
});

const bezpieczenstwo = bank('chem7.bezpieczenstwo.zasady', [
  [1, 'Co należy zrobić przed użyciem odczynnika w pracowni?', 'Przeczytać etykietę i znaki ostrzegawcze', ['Powąchać go prosto z butelki', 'Spróbować kroplę', 'Przelać do butelki po napoju'], 'Etykieta mówi, co jest w naczyniu i jakie są zagrożenia.', 'I.2'],
  [1, 'Jak prawidłowo sprawdza się zapach substancji, gdy nauczyciel na to pozwala?', 'Dłonią naganiając pary w stronę nosa', ['Wdychając mocno znad naczynia', 'Wkładając nos do probówki', 'Ogrzewając i wdychając dym'], 'Wachlowanie dłonią ogranicza ilość wdychanej substancji.', 'I.2'],
  [1, 'Czy w pracowni chemicznej można jeść i pić?', 'Nie, nigdy', ['Tak, jeśli naczynia są czyste', 'Tak, tylko wodę z kolby', 'Tak, po doświadczeniu przy stole z odczynnikami'], 'Odczynniki mogłyby dostać się do organizmu.', 'I.2'],
  [1, 'Co zrobić, gdy kwas pryśnie na skórę?', 'Natychmiast spłukać dużą ilością wody i powiedzieć nauczycielowi', ['Wytrzeć o ubranie i pracować dalej', 'Czekać, aż wyschnie', 'Polać innym odczynnikiem bez wiedzy nauczyciela'], 'Szybkie, długie płukanie wodą zmniejsza uszkodzenie; dorosły musi o tym wiedzieć.', 'I.2'],
  [2, 'W którym kierunku kieruje się wylot probówki podczas ogrzewania (pod opieką nauczyciela)?', 'Od siebie i od innych osób', ['W stronę twarzy, żeby widzieć ciecz', 'W stronę sąsiada', 'Dowolnie'], 'Ciecz może gwałtownie wyprysnąć.', 'I.2'],
  [2, 'Jak bezpiecznie rozcieńcza się stężony kwas siarkowy(VI)? (czynność wykonuje nauczyciel)', 'Wlewając powoli kwas do wody i mieszając', ['Wlewając wodę do kwasu', 'Wlewając oba płyny naraz do zamkniętej butelki', 'Ogrzewając kwas przed dodaniem wody'], 'Mieszanie wydziela dużo ciepła; dodanie wody do kwasu grozi rozpryskiem.', 'I.2'],
  [2, 'Który zestaw chroni ucznia podczas doświadczeń?', 'Okulary ochronne, fartuch i rękawice', ['Słuchawki i czapka', 'Krótki rękaw i klapki', 'Rozpuszczone włosy i szalik'], 'Środki ochrony osłaniają oczy, skórę i ubranie.', 'I.2'],
  [3, 'Na butelce są piktogramy płomienia i wykrzyknika. Jak należy się z nią obchodzić?', 'Z dala od ognia, unikając kontaktu ze skórą i wdychania par', ['Można ogrzewać nad otwartym płomieniem', 'Jest całkowicie bezpieczna', 'Należy ją przechowywać przy grzejniku'], 'Płomień oznacza łatwopalność, wykrzyknik działanie drażniące lub szkodliwe.', 'I.2'],
  [3, 'Co zrobić z resztkami odczynników po doświadczeniu?', 'Oddać do pojemników wskazanych przez nauczyciela', ['Wlać z powrotem do butelki z czystym odczynnikiem', 'Zawsze wylać do zlewu', 'Zabrać do domu'], 'Zwrot do butelki zanieczyszcza zapas, a nie wszystko wolno wylewać do kanalizacji.', 'I.2'],
  [3, 'Karta odczynnika: „ciecz łatwopalna, toksyczna, powoduje uszkodzenie narządów”. Który wniosek jest poprawny?', 'Nie wolno go używać przy ogniu ani samodzielnie; pracuje z nim tylko nauczyciel', ['Można go ogrzewać nad palnikiem', 'Jest bezpieczny, jeśli nie ma barwy', 'Zagrożenie dotyczy wyłącznie środowiska'], 'Informacje o zagrożeniach decydują o tym, kto i jak może pracować z substancją.', 'I.2'],
]);

const stany = bank('chem7.stany-i-zjawiska.pojecia', [
  [1, 'W którym stanie skupienia substancja ma własny kształt i własną objętość?', 'W stałym', ['W ciekłym', 'W gazowym', 'W żadnym'], 'Drobiny ciała stałego drgają wokół stałych położeń.', 'I.3'],
  [1, 'Który stan skupienia łatwo daje się ściskać?', 'Gazowy', ['Stały', 'Ciekły', 'Stały i ciekły jednakowo'], 'W gazie odległości między drobinami są duże.', 'I.3'],
  [1, 'Co można powiedzieć o cieczy?', 'Ma własną objętość, a przyjmuje kształt naczynia', ['Ma własny kształt i objętość', 'Nie ma objętości', 'Wypełnia zawsze całe zamknięte naczynie'], 'Drobiny cieczy mogą się przemieszczać, ale są blisko siebie.', 'I.3'],
  [2, 'Jak poruszają się drobiny w gazie?', 'Szybko i chaotycznie w całej dostępnej przestrzeni', ['Wcale się nie poruszają', 'Tylko drgają w jednym miejscu', 'Poruszają się wyłącznie w dół'], 'Dlatego gaz wypełnia całe naczynie.', 'I.3'],
  [1, 'Zapach perfum po chwili czuć w całym pokoju. Jakie to zjawisko?', 'Dyfuzja', ['Sączenie', 'Krystalizacja', 'Sedymentacja'], 'Dyfuzja to samorzutne mieszanie się substancji dzięki ruchowi drobin.', 'I.4'],
  [2, 'Kryształek barwnika w nieruchomej wodzie powoli zabarwia całą ciecz. Jaki jest wniosek?', 'Drobiny są w ciągłym ruchu i przemieszczają się między drobinami wody', ['Woda wcale nie składa się z drobin', 'Barwnik zamienił się w wodę', 'Kryształek zniknął bez śladu'], 'To dyfuzja towarzysząca rozpuszczaniu.', 'I.4'],
  [2, 'Na czym polega rozpuszczanie cukru w wodzie?', 'Drobiny cukru oddzielają się od siebie i rozchodzą między drobinami wody', ['Cukier zamienia się w wodę', 'Cukier znika i nie ma już masy', 'Powstaje nowy pierwiastek'], 'To zjawisko fizyczne: cukier można odzyskać przez odparowanie wody.', 'I.4'],
  [1, 'Jak nazywa się przejście ze stanu ciekłego w gazowy?', 'Parowanie', ['Skraplanie', 'Topnienie', 'Krzepnięcie'], 'Ciecz zamienia się w parę.', 'I.4'],
  [2, 'Jod po łagodnym ogrzaniu przechodzi od razu z ciała stałego w fioletowe pary. Jak nazywa się ta przemiana?', 'Sublimacja', ['Topnienie', 'Skraplanie', 'Resublimacja'], 'Sublimacja to przejście stałe → gaz (pary jodu są szkodliwe, pokaz wykonuje nauczyciel pod wyciągiem).', 'I.4'],
  [3, 'Dlaczego w gorącej wodzie barwnik rozchodzi się szybciej niż w zimnej?', 'Drobiny w wyższej temperaturze poruszają się szybciej', ['Gorąca woda nie ma drobin', 'Barwnik w cieple jest cięższy', 'W zimnej wodzie drobiny stoją w miejscu'], 'Wzrost temperatury przyspiesza ruch drobin i dyfuzję.', 'I.4'],
  [3, 'Które zdanie o zmianie stanu skupienia jest prawdziwe?', 'Rodzaj substancji się nie zmienia, zmienia się ułożenie i ruch drobin', ['Powstaje nowa substancja', 'Drobiny rosną przy parowaniu', 'Masa substancji w zamkniętym naczyniu maleje'], 'Zmiany stanu skupienia to zjawiska fizyczne.', 'I.4'],
]);

const mieszaniny = bank('chem7.mieszaniny.pojecia', [
  [1, 'Która mieszanina jest jednorodna?', 'Woda z rozpuszczoną solą', ['Woda z piaskiem', 'Woda z olejem', 'Piasek z opiłkami żelaza'], 'W mieszaninie jednorodnej składników nie widać nawet przez lupę.', 'I.5'],
  [1, 'Która mieszanina jest niejednorodna?', 'Woda z piaskiem', ['Woda z cukrem', 'Powietrze', 'Mosiądz (stop miedzi i cynku)'], 'Ziarna piasku widać gołym okiem.', 'I.5'],
  [2, 'Czym charakteryzuje się mieszanina jednorodna?', 'Ma w całej objętości taki sam wygląd i skład', ['Składa się zawsze z jednej substancji', 'Zawsze ma dwie widoczne warstwy', 'Można ją rozdzielić tylko reakcją chemiczną'], 'Składniki są równomiernie wymieszane i nie widać granic między nimi.', 'I.5'],
  [1, 'Jaką metodą oddzielisz piasek od wody?', 'Sączeniem', ['Destylacją dwóch cieczy', 'Magnesem', 'Rozdzielaczem z olejem'], 'Ziarna piasku zatrzymują się na sączku.', 'I.6'],
  [1, 'Którą metodą rozdzielisz olej i wodę?', 'Za pomocą rozdzielacza', ['Sączeniem przez sito', 'Magnesem', 'Krystalizacją'], 'Ciecze nie mieszają się i tworzą warstwy o różnej gęstości.', 'I.6'],
  [2, 'Jak odzyskać sól z roztworu soli w wodzie?', 'Przez odparowanie wody i krystalizację', ['Przez sączenie', 'Za pomocą magnesu', 'W rozdzielaczu'], 'Rozpuszczona sól przechodzi przez sączek, ale pozostaje po odparowaniu wody.', 'I.6'],
  [2, 'Jak otrzymać czystą wodę z roztworu soli?', 'Przez destylację', ['Przez sączenie', 'Przez dekantację', 'W rozdzielaczu'], 'Woda wrze i paruje, potem skrapla się w chłodnicy, a sól zostaje w kolbie.', 'I.6'],
  [2, 'Jaka różnica właściwości pozwala oddzielić opiłki żelaza od siarki?', 'Przyciąganie przez magnes', ['Smak', 'Rozpuszczalność siarki w wodzie', 'Temperatura krzepnięcia wody'], 'Żelazo jest przyciągane przez magnes, siarka nie.', 'I.6'],
  [3, 'Jaka właściwość składników pozwala rozdzielić je w rozdzielaczu?', 'Różna gęstość niemieszających się cieczy', ['Różna barwa', 'Jednakowa gęstość', 'Przyciąganie przez magnes'], 'Ciecz o większej gęstości spływa na dół.', 'I.6'],
  [3, 'Mieszaninę soli, piasku i opiłków żelaza rozdzielono. Która kolejność jest poprawna?', 'Magnes, dodanie wody, sączenie, odparowanie', ['Odparowanie, magnes, destylacja oleju', 'Sączenie suchej mieszaniny, magnes', 'Dodanie wody, odparowanie, sączenie, magnes'], 'Magnes usuwa żelazo, woda rozpuszcza sól, sączek zatrzymuje piasek, a odparowanie daje sól.', 'I.6'],
  [1, 'Co odróżnia związek chemiczny od mieszaniny?', 'Ma stały skład i inne właściwości niż pierwiastki, z których powstał', ['Ma dowolny skład', 'Można go rozdzielić przez sączenie', 'Składa się tylko z jednego pierwiastka'], 'W związku chemicznym atomy są połączone w określonym stosunku.', 'I.7'],
  [2, 'Która substancja jest związkiem chemicznym?', 'Woda', ['Powietrze', 'Tlen', 'Woda mineralna'], 'Woda składa się z wodoru i tlenu połączonych chemicznie.', 'I.7'],
  [2, 'Która substancja jest pierwiastkiem chemicznym?', 'Żelazo', ['Rdza', 'Sól kuchenna', 'Cukier'], 'Pierwiastek zawiera atomy o tej samej liczbie atomowej.', 'I.7'],
  [3, 'Po ogrzaniu mieszaniny żelaza i siarki (pokaz nauczyciela) powstała substancja, której magnes nie przyciąga jak żelaza. Co to oznacza?', 'Powstał związek chemiczny o nowych właściwościach', ['Magnes przestał działać', 'Żelazo wyparowało', 'Nadal jest to ta sama mieszanina'], 'Reakcja dała siarczek żelaza, substancję o innych właściwościach.', 'I.7'],
]);

const metale = bank('chem7.pierwiastki.metale', [
  [1, 'Która cecha jest typowa dla metali?', 'Dobre przewodnictwo ciepła i prądu', ['Kruchość i brak połysku', 'Wszystkie są gazami', 'Nie przewodzą prądu'], 'Metale mają połysk, są kowalne i przewodzą.', 'I.8'],
  [1, 'Który pierwiastek jest niemetalem?', 'Siarka', ['Miedź', 'Glin', 'Cynk'], 'Siarka jest żółtym, kruchym niemetalem.', 'I.8'],
  [1, 'Który metal w temperaturze pokojowej jest cieczą?', 'Rtęć', ['Żelazo', 'Magnez', 'Srebro'], 'Rtęć jest wyjątkiem; jej pary są trujące.', 'I.8'],
  [2, 'Bryłka substancji kruszy się pod młotkiem i nie przewodzi prądu. Czym najpewniej jest?', 'Niemetalem', ['Metalem', 'Stopem żelaza', 'Miedzią'], 'Kruchość i brak przewodnictwa to typowe cechy niemetali w stanie stałym.', 'I.8'],
  [3, 'Który niemetal przewodzi prąd elektryczny?', 'Węgiel w postaci grafitu', ['Siarka', 'Fosfor', 'Tlen'], 'Grafit jest wyjątkiem wśród niemetali.', 'I.8'],
  [2, 'Jak sprawdzić, czy próbka przewodzi prąd?', 'Włączyć ją w obwód z baterią i żarówką', ['Włożyć ją do gniazdka', 'Zważyć ją', 'Zbadać ją magnesem'], 'Świecenie żarówki świadczy o przewodzeniu; do doświadczeń nie używa się napięcia z sieci.', 'I.8'],
]);

const symbole = zadania('chem7.pierwiastki.symbole', ['I.9'], (los, poziom, klucz) => {
  const s = los.wybierz(SYMBOLE_PODSTAWY);
  const p = PIERWIASTKI.find((x) => x[1] === s);
  const wstecz = los.calkowita(0, 1) === 1;
  const pula = SYMBOLE_PODSTAWY.map((x) => PIERWIASTKI.find((y) => y[1] === x));
  return wstecz
    ? slowne(klucz('nazwa', s), `Jaki pierwiastek ma symbol ${s}?`, p[2], inne(los, p[2], pula.map((x) => x[2])), `Symbol ${s} oznacza pierwiastek: ${p[2]}.`)
    : slowne(klucz('symbol', s), `Jaki symbol chemiczny ma ${p[2]}?`, s, inne(los, s, SYMBOLE_PODSTAWY), `${p[2]} to ${s}. Symbol zaczyna się wielką literą, druga litera jest mała.`);
});

const gestoscOblicz = zadania('chem7.gestosc.oblicz', ['I.10'], (los, poziom, klucz) => {
  const [nazwa, rho] = los.wybierz(GESTOSCI);
  const V = los.calkowita(2, poziom === 1 ? 20 : 200);
  const m = razy(rho, V);
  const typ = poziom === 1 ? los.wybierz(['m', 'rho']) : los.wybierz(['m', 'rho', 'V']);
  if (typ === 'm') {
    return liczbowe({ klucz: klucz('m', rho, V), tresc: `Gęstość ${nazwa} wynosi ${jm(rho, 'g/cm³')}. Oblicz masę ${jm(V, 'cm³')} tej substancji.`, wynik: m, jednostka: 'g', omowienie: `m = d · V = ${l(rho)} · ${V} = ${l(m)} g.` });
  }
  if (typ === 'rho') {
    return liczbowe({ klucz: klucz('rho', String(m), V), tresc: `Próbka ${nazwa} o objętości ${jm(V, 'cm³')} ma masę ${jm(m, 'g')}. Oblicz gęstość.`, wynik: rho, jednostka: 'g/cm³', omowienie: `d = m : V = ${l(m)} : ${V} = ${l(rho)} g/cm³.` });
  }
  return liczbowe({ klucz: klucz('V', String(m), rho), tresc: `Jaką objętość ma ${jm(m, 'g')} ${nazwa} o gęstości ${jm(rho, 'g/cm³')}?`, wynik: V, jednostka: 'cm³', omowienie: `V = m : d = ${l(m)} : ${l(rho)} = ${V} cm³.` });
});

export default [wlasciwosci, piktogramy, bezpieczenstwo, stany, mieszaniny, metale, symbole, gestoscOblicz];
