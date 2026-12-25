// Zjawiska cieplne (IV.1–IV.8c).

import { bank, obliczeniowy, liczbowe, przez, plus, minus, l, jm } from './pomoc.js';

const temperatura = bank('fiz7.temperatura.pojecia', [
  [1, 'Co oznacza, że dwa stykające się ciała są w równowadze termicznej?', 'Mają taką samą temperaturę i ciepło netto między nimi nie przepływa', ['Mają taką samą masę', 'Mają taką samą objętość', 'Jedno stale ogrzewa drugie'], 'Przy równych temperaturach nie ma przekazu ciepła netto.'],
  [1, 'Która jest temperatura wrzenia wody przy ciśnieniu atmosferycznym w skali Celsjusza?', '100 °C', ['0 °C', '50 °C', '273 °C'], 'Woda wrze w około 100 °C przy normalnym ciśnieniu.'],
  [2, 'Gorącą łyżkę włożono do zimnej wody. W którą stronę płynie ciepło?', 'Od łyżki do wody', ['Od wody do łyżki', 'Nie płynie wcale, bo to różne materiały', 'W obie strony w równych ilościach bez zmiany temperatur'], 'Ciepło samorzutnie przepływa od ciała cieplejszego do chłodniejszego.'],
  [2, 'Która temperatura w skali Kelvina jest najniższa możliwa?', '0 K', ['−273 K', '273 K', '100 K'], 'Zero kelwinów to zero bezwzględne.'],
  [3, 'Temperatura ciała wzrosła o 5 °C. O ile wzrosła w kelwinach?', 'O 5 K', ['O 278 K', 'O 268 K', 'O 41 K'], 'Skale Celsjusza i Kelvina mają ten sam rozmiar działki, różnią się zerem.'],
]);

const temperaturaOblicz = obliczeniowy('fiz7.temperatura.oblicz', (los, poziom, klucz) => {
  const c = poziom === 3 ? los.calkowita(-200, 500) : los.calkowita(-30, 120);
  const K = plus(c, '273.15');
  const calk = poziom < 3;
  const przes = calk ? 273 : '273.15';
  const nota = calk ? ' Przyjmij T = t + 273.' : ' Przyjmij T = t + 273,15.';
  if (los.calkowita(0, 1)) {
    const wynik = plus(c, przes);
    return liczbowe({ klucz: klucz('CK', c, String(przes)), tresc: `Zamień temperaturę ${jm(c, '°C')} na kelwiny.${nota}`, wynik, jednostka: 'K', bledy: [minus(c, przes), c, minus(przes, c)], omowienie: `T = ${l(c)} + ${l(przes)} = ${l(wynik)} K.`, ujemne: false });
  }
  const tk = plus(c, przes);
  return liczbowe({ klucz: klucz('KC', String(tk), String(przes)), tresc: `Zamień temperaturę ${jm(tk, 'K')} na stopnie Celsjusza.${nota}`, wynik: c, jednostka: '°C', bledy: [plus(tk, przes), tk, minus(przes, tk)], omowienie: `t = T − ${l(przes)} = ${l(tk)} − ${l(przes)} = ${l(c)} °C.`, ujemne: true });
});

const wewnetrzna = bank('fiz7.energia-wewnetrzna.pojecia', [
  [1, 'Jak można zwiększyć energię wewnętrzną gwoździa?', 'Uderzać go młotkiem lub ogrzać', ['Wyłącznie pomalować go', 'Położyć go na wadze', 'Zmierzyć jego długość'], 'Energię wewnętrzną zmienia praca nad ciałem lub przekaz ciepła.'],
  [1, 'Co dzieje się z cząsteczkami ciała, gdy rośnie jego temperatura?', 'Poruszają się średnio szybciej, rośnie ich średnia energia kinetyczna', ['Przestają się poruszać', 'Zmniejszają swoją masę', 'Stają się większe tysiąc razy'], 'Temperatura jest związana ze średnią energią kinetyczną ruchu chaotycznego cząsteczek.'],
  [2, 'Pocierasz o siebie dłonie i robi się ciepło. Który sposób zmiany energii wewnętrznej tu działa?', 'Wykonanie pracy przeciw tarciu', ['Przekaz ciepła od zimnego powietrza', 'Konwekcja wewnątrz dłoni bez ruchu', 'Zmiana masy dłoni'], 'Praca sił tarcia zwiększa energię wewnętrzną powierzchni.'],
  [2, 'Herbata w kubku stygnie na stole. Jak zmienia się energia wewnętrzna herbaty?', 'Maleje, bo herbata oddaje ciepło otoczeniu', ['Rośnie, bo dotyka kubka', 'Nie zmienia się', 'Zamienia się w masę'], 'Przekaz ciepła od herbaty zmniejsza jej energię wewnętrzną.'],
  [2, 'Pompka rowerowa nagrzewa się przy pompowaniu. Dlaczego?', 'Nad sprężanym gazem wykonywana jest praca', ['Pompka pobiera ciepło z opony bez wykonywania pracy', 'Gaz traci energię, więc pompka się grzeje', 'Rośnie masa pompki'], 'Praca sprężania zwiększa energię wewnętrzną powietrza, a potem pompki.'],
  [3, 'W dwóch zlewkach jest woda o tej samej temperaturze: 100 g i 1 kg. Które zdanie jest prawdziwe?', 'Średnia energia kinetyczna cząsteczek jest taka sama, a energia wewnętrzna w 1 kg większa', ['Energia wewnętrzna jest taka sama', 'Cząsteczki w 1 kg poruszają się 10 razy szybciej', 'Temperatura 1 kg jest wyższa'], 'Temperatura mówi o średniej energii jednej cząsteczki; całość zależy też od ich liczby.'],
  [3, 'Które doświadczenie pokazuje wzrost temperatury wskutek pracy?', 'Wielokrotne zginanie drutu w tym samym miejscu', ['Włożenie drutu do ciepłej wody', 'Postawienie drutu w słońcu', 'Położenie drutu na lodzie'], 'Zginanie to praca mechaniczna zamieniana w energię wewnętrzną; pozostałe to przekaz ciepła.'],
  [1, 'Które doświadczenie pokazuje wzrost temperatury wskutek przekazania ciepła?', 'Ogrzewanie wody w zlewce na palniku', ['Pocieranie dłoni', 'Sprężanie powietrza pompką', 'Uderzanie ołowianej kulki młotkiem'], 'Palnik przekazuje wodzie energię w postaci ciepła.'],
]);

const przewodnictwo = bank('fiz7.przewodnictwo-i-konwekcja.pojecia', [
  [1, 'Który materiał jest dobrym przewodnikiem ciepła?', 'Miedź', ['Styropian', 'Drewno', 'Wełna'], 'Metale dobrze przewodzą ciepło.'],
  [1, 'Który materiał jest dobrym izolatorem cieplnym?', 'Styropian', ['Aluminium', 'Stal', 'Miedź'], 'Styropian zawiera uwięzione powietrze i słabo przewodzi ciepło.'],
  [1, 'Na czym polega przewodnictwo cieplne?', 'Energia przekazywana jest między cząsteczkami bez przenoszenia materii na duże odległości', ['Ciepła ciecz płynie w górę, a zimna w dół', 'Ciepło przenoszone jest tylko przez próżnię', 'Cząsteczki się nie poruszają'], 'Cząsteczki przekazują energię sąsiadom, nie przemieszczając się w całym ciele.'],
  [1, 'Na czym polega konwekcja?', 'Na przenoszeniu energii przez przepływ cieczy lub gazu', ['Na przekazywaniu energii wyłącznie w ciałach stałych', 'Na zmianie stanu skupienia', 'Na odbijaniu światła'], 'Cieplejsze, mniej gęste części płynu unoszą się, chłodniejsze opadają.'],
  [2, 'Dlaczego grzejnik w pokoju zwykle montuje się nisko, pod oknem?', 'Ogrzane przy nim powietrze unosi się i powstaje prąd konwekcyjny w pokoju', ['Ciepło płynie tylko w dół', 'Metal przy oknie nie przewodzi', 'Aby powietrze w ogóle się nie ruszało'], 'Ciepłe powietrze unosi się, a chłodne napływa do grzejnika.'],
  [2, 'Dlaczego dwuwarstwowe okno lepiej chroni przed stratami ciepła niż jedna szyba?', 'Warstwa gazu między szybami słabo przewodzi ciepło', ['Dwie szyby przewodzą ciepło szybciej', 'Szkło zamienia ciepło w światło', 'Gaz między szybami jest dobrym przewodnikiem'], 'Cienka warstwa gazu jest izolatorem i ogranicza też konwekcję.'],
  [3, 'Uczniowie włożyli do gorącej wody łyżki: metalową, drewnianą i plastikową, i przykleili do ich końców po kawałku masła. Na której masło stopi się najszybciej?', 'Na metalowej', ['Na drewnianej', 'Na plastikowej', 'Na wszystkich jednocześnie'], 'Metal jest najlepszym przewodnikiem ciepła z podanych materiałów.'],
  [2, 'Którego doświadczenia użyjesz, by zbadać, który materiał lepiej przewodzi ciepło?', 'Ogrzewanie jednakowych prętów z różnych materiałów i obserwacja, który koniec nagrzeje się pierwszy', ['Ważenie prętów', 'Pomiar długości prętów zimnych', 'Porównanie barwy prętów'], 'Warunki muszą być takie same, a różnić się ma tylko materiał.'],
  [3, 'Czy konwekcja może zachodzić w ciele stałym?', 'Nie, bo cząsteczki ciała stałego nie mogą swobodnie przemieszczać się w całym ciele', ['Tak, i to szybciej niż w gazie', 'Tak, ale tylko w metalach', 'Tak, w lodzie bez topnienia'], 'Konwekcja wymaga przepływu materii, więc zachodzi w cieczach i gazach.'],
  [3, 'W której sytuacji działa przede wszystkim konwekcja?', 'Cyrkulacja wody w garnku ogrzewanym od dołu', ['Nagrzewanie się metalowej rączki patelni', 'Ciepło dłoni przechodzące przez metalową szklankę', 'Izolacja ścian domu wełną'], 'W cieczy ogrzewanej od dołu powstają prądy konwekcyjne.'],
]);

const stany = bank('fiz7.stany-skupienia.pojecia', [
  [1, 'Jak nazywa się przejście ze stanu ciekłego w stały?', 'Krzepnięcie', ['Topnienie', 'Parowanie', 'Skraplanie'], 'Ciecz zamienia się w ciało stałe podczas krzepnięcia.'],
  [1, 'Jak nazywa się przejście ze stanu ciekłego w gazowy?', 'Parowanie', ['Skraplanie', 'Topnienie', 'Resublimacja'], 'Ciecz staje się parą przez parowanie (także wrzenie).'],
  [1, 'Jak nazywa się przejście z gazu w ciecz?', 'Skraplanie', ['Parowanie', 'Sublimacja', 'Krzepnięcie'], 'Para wodna na zimnej szybie się skrapla.'],
  [2, 'Jak nazywa się przejście bezpośrednio ze stanu stałego w gazowy?', 'Sublimacja', ['Resublimacja', 'Topnienie', 'Skraplanie'], 'Np. suchy lód przechodzi od razu w gaz.'],
  [2, 'Szron na szybie powstaje z pary wodnej. Jak nazywa się to zjawisko?', 'Resublimacja', ['Sublimacja', 'Topnienie', 'Parowanie'], 'Para przechodzi od razu w kryształki lodu.'],
  [2, 'Lód topi się w temperaturze 0 °C. Co dzieje się z temperaturą mieszaniny lodu i wody, gdy dostarczamy ciepło, a lód jeszcze nie stopił się do końca?', 'Pozostaje stała', ['Szybko rośnie', 'Maleje poniżej 0 °C', 'Rośnie do 100 °C'], 'Dostarczana energia idzie na zmianę stanu skupienia, a nie na wzrost temperatury.'],
  [3, 'Woda wrze w garnku, a palnik nadal grzeje. Jak zmienia się temperatura wrzącej wody przy stałym ciśnieniu?', 'Pozostaje stała', ['Rośnie bez ograniczeń', 'Maleje', 'Zależy tylko od czasu gotowania'], 'Ciepło służy do parowania w całej objętości.'],
  [3, 'Czym wrzenie różni się od parowania powierzchniowego?', 'Wrzenie zachodzi w całej objętości cieczy w określonej temperaturze, a parowanie na powierzchni w różnych temperaturach', ['Niczym', 'Parowanie zachodzi tylko w 100 °C', 'Wrzenie nie wymaga ciepła'], 'Ciecz paruje w każdej temperaturze, a wrze w temperaturze wrzenia.'],
  [1, 'Które doświadczenie pokazuje skraplanie?', 'Trzymanie zimnego talerzyka nad parującą wodą i obserwacja kropel', ['Stopienie kostki lodu', 'Podgrzewanie wody do wrzenia', 'Zamrażanie wody w zamrażarce'], 'Para styka się z zimną powierzchnią i skrapla się.'],
  [2, 'Masło na ciepłej patelni topi się. Co można powiedzieć o przekazie energii?', 'Masło pobiera ciepło', ['Masło oddaje ciepło patelni', 'Nie ma przekazu energii', 'Energia znika'], 'Topnienie wymaga dostarczenia energii.'],
]);

const stanyWykres = obliczeniowy('fiz7.stany-skupienia.wykres', (los, poziom, klucz) => {
  const tt = los.wybierz([0, 30, 60, 80]);
  const czas = los.calkowita(2, 4);
  const start = los.calkowita(2, 4);
  const punkty = [[0, tt - 20], [start, tt], [start + czas, tt], [start + czas + 3, tt + 30]];
  return liczbowe({
    klucz: klucz('topn', punkty.map((p) => p.join(',')).join(';'), poziom),
    tresc: `Wykres przedstawia temperaturę substancji ogrzewanej przez ${punkty[3][0]} min (początkowo ciała stałego). Ile wynosi temperatura topnienia tej substancji?`,
    wynik: tt,
    jednostka: '°C',
    bledy: [tt - 20, tt + 30, tt + 15],
    omowienie: `Pozioma część wykresu pokazuje topnienie: temperatura nie zmienia się i wynosi ${l(tt)} °C.`,
    ujemne: true,
  });
});

export default [temperatura, temperaturaOblicz, wewnetrzna, przewodnictwo, stany, stanyWykres];
