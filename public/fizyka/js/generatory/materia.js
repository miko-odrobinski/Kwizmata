// Właściwości materii i ciśnienie (V.1–V.9e).

import { bank, obliczeniowy, liczbowe, razy, przez, minus, l, jm, Q } from './pomoc.js';

const gestoscPojecia = bank('fiz7.gestosc.pojecia', [
  [1, 'Co nazywamy gęstością substancji?', 'Iloraz masy i objętości ciała z tej substancji', ['Iloczyn masy i objętości', 'Iloraz objętości i temperatury', 'Ciężar dowolnego ciała'], 'ρ = m : V.'],
  [1, 'Która jednostka jest jednostką gęstości?', 'kg/m³', ['kg/m²', 'N/m', 'm³/kg'], 'Gęstość to masa w jednostce objętości.'],
  [2, 'Ta sama masa gazu i cieczy tej samej substancji zajmują różne objętości. Dlaczego gęstość gazu jest zwykle dużo mniejsza?', 'Cząsteczki gazu są daleko od siebie', ['Cząsteczki gazu są dużo większe', 'Cząsteczki gazu nie mają masy', 'Cząsteczki w cieczy leżą znacznie dalej niż w gazie'], 'Duże odległości między cząsteczkami gazu dają małą masę w jednostce objętości.'],
  [2, 'Czym różni się budowa cieczy od budowy ciała stałego?', 'Cząsteczki cieczy mogą się przemieszczać względem siebie, a w ciele stałym drgają wokół stałych położeń', ['Cząsteczki cieczy się nie poruszają', 'Cząsteczki ciała stałego swobodnie przelatują', 'Nie ma żadnej różnicy'], 'Dlatego ciecz przyjmuje kształt naczynia, a ciało stałe zachowuje swój.'],
  [3, 'Dwie kulki z tego samego materiału, jedna o 2 razy większej objętości. Które zdanie jest prawdziwe?', 'Gęstość mają taką samą, a większa ma 2 razy większą masę', ['Większa ma 2 razy większą gęstość', 'Większa ma 2 razy mniejszą gęstość', 'Mają taką samą masę'], 'Gęstość jest cechą substancji, nie rozmiaru ciała.'],
  [2, 'Jak wyznaczyć objętość kamyka o nieregularnym kształcie?', 'Zanurzyć go w cylindrze miarowym z wodą i odczytać wzrost poziomu', ['Zmierzyć linijką jego długość i podnieść do sześcianu', 'Zważyć go i podzielić przez 2', 'Zmierzyć siłomierzem jego obwód'], 'Objętość kamyka to przyrost odczytu po zanurzeniu (kamyk musi być cały pod wodą).'],
  [1, 'Które przyrządy wystarczą do wyznaczenia gęstości prostopadłościennego klocka?', 'Waga i przymiar (linijka)', ['Termometr i stoper', 'Siłomierz i kompas', 'Barometr i linijka'], 'Masa z wagi, objętość z wymiarów.'],
]);

const gestoscOblicz = obliczeniowy('fiz7.gestosc.oblicz', (los, poziom, klucz) => {
  const typ = los.wybierz(poziom === 1 ? ['rho', 'm'] : poziom === 2 ? ['rho', 'm', 'V', 'klocek'] : ['klocek', 'kamien', 'jednostki', 'V']);
  const [nazwa, rho] = los.wybierz([['żelaza', '7.8'], ['aluminium', '2.7'], ['drewna sosnowego', '0.5'], ['miedzi', '8.9'], ['lodu', '0.9'], ['szkła', '2.5'], ['ołowiu', '11.3']]);
  const V = los.calkowita(2, 30) * 10;
  const m = razy(rho, V);
  if (typ === 'rho') return liczbowe({ klucz: klucz('rho', String(m), V), tresc: `Ciało o masie ${jm(m, 'g')} ma objętość ${jm(V, 'cm³')}. Oblicz gęstość substancji, z której je wykonano.`, wynik: rho, jednostka: 'g/cm³', bledy: [razy(m, V), przez(V, m).mianownik <= 1000n ? przez(V, m) : minus(m, V), razy(rho, 1000)], omowienie: `ρ = m : V = ${l(m)} g : ${V} cm³ = ${l(rho)} g/cm³.` });
  if (typ === 'm') return liczbowe({ klucz: klucz('m', String(rho), V), tresc: `Gęstość ${nazwa} wynosi ${jm(rho, 'g/cm³')}. Jaką masę ma ciało z ${nazwa} o objętości ${jm(V, 'cm³')}?`, wynik: m, jednostka: 'g', bledy: [przez(V, rho).mianownik <= 10n ? przez(V, rho) : razy(m, 10), przez(rho, V).mianownik <= 10000n ? przez(rho, V) : razy(m, 100), razy(m, 1000)], omowienie: `m = ρ · V = ${l(rho)} g/cm³ · ${V} cm³ = ${l(m)} g.` });
  if (typ === 'V') return liczbowe({ klucz: klucz('V', String(rho), String(m)), tresc: `Gęstość ${nazwa} wynosi ${jm(rho, 'g/cm³')}. Jaką objętość ma ciało z ${nazwa} o masie ${jm(m, 'g')}?`, wynik: V, jednostka: 'cm³', bledy: [razy(m, rho), minus(m, rho), razy(V, 2)], omowienie: `V = m : ρ = ${l(m)} g : ${l(rho)} g/cm³ = ${V} cm³.` });
  if (typ === 'klocek') {
    const [a, b, c] = [los.calkowita(2, 6), los.calkowita(2, 6), los.calkowita(2, 6)];
    const obj = a * b * c;
    const masa = razy(rho, obj);
    return liczbowe({ klucz: klucz('kl', a, b, c, String(masa)), tresc: `Klocek w kształcie prostopadłościanu ma wymiary ${a} cm × ${b} cm × ${c} cm i masę ${jm(masa, 'g')}. Wyznacz gęstość jego materiału.`, wynik: rho, jednostka: 'g/cm³', bledy: [przez(masa, a + b + c).mianownik <= 100n ? przez(masa, a + b + c) : razy(rho, 2), razy(masa, obj), przez(masa, a * b).mianownik <= 100n ? przez(masa, a * b) : razy(rho, 3)], omowienie: `V = ${a}·${b}·${c} = ${obj} cm³, ρ = m : V = ${l(masa)} : ${obj} = ${l(rho)} g/cm³.` });
  }
  if (typ === 'kamien') {
    const V0 = los.calkowita(4, 12) * 10;
    const dV = los.calkowita(2, 8) * 5;
    const gest = los.wybierz(['2.4', '2.6', '3', '5']);
    const masa = razy(gest, dV);
    return liczbowe({ klucz: klucz('cyl', V0, V0 + dV, String(masa)), tresc: `W cylindrze miarowym było ${jm(V0, 'cm³')} wody. Po zanurzeniu kamienia o masie ${jm(masa, 'g')} poziom wody wskazuje ${jm(V0 + dV, 'cm³')}. Wyznacz gęstość kamienia.`, wynik: gest, jednostka: 'g/cm³', bledy: [przez(masa, V0 + dV).mianownik <= 100n ? przez(masa, V0 + dV) : razy(gest, 2), przez(masa, V0).mianownik <= 100n ? przez(masa, V0) : razy(gest, 3), dV], omowienie: `Objętość kamienia: ${V0 + dV} − ${V0} = ${dV} cm³; ρ = ${l(masa)} : ${dV} = ${l(gest)} g/cm³.` });
  }
  const gcm = razy(rho, 1000);
  return liczbowe({ klucz: klucz('jed', String(rho)), tresc: `Gęstość pewnej substancji wynosi ${jm(rho, 'g/cm³')}. Ile to kg/m³?`, wynik: gcm, jednostka: 'kg/m³', bledy: [razy(rho, 100), razy(rho, '0.001'), razy(rho, 1000000)], omowienie: `1 g/cm³ = 1000 kg/m³, więc ${l(rho)} g/cm³ = ${l(gcm)} kg/m³.` });
});

const napiecie = bank('fiz7.napiecie-powierzchniowe.pojecia', [
  [1, 'Krople wody na woskowanym liściu przyjmują kształt kulisty. Które zjawisko za to odpowiada?', 'Napięcie powierzchniowe', ['Ciśnienie atmosferyczne', 'Siła wyporu', 'Przewodnictwo cieplne'], 'Siły międzycząsteczkowe powodują, że powierzchnia cieczy „dąży” do jak najmniejszej.'],
  [1, 'Z czego wynika napięcie powierzchniowe cieczy?', 'Z sił przyciągania między cząsteczkami', ['Z temperatury powietrza', 'Z masy naczynia', 'Z siły magnetycznej Ziemi'], 'To skutek oddziaływań międzycząsteczkowych.'],
  [2, 'Mała igła położona ostrożnie na wodzie może na niej leżeć, choć jest gęstsza od wody. Dlaczego?', 'Utrzymuje ją napięta powierzchnia wody', ['Ma mniejszą gęstość niż powietrze', 'Woda nie działa na nią siłą', 'Grawitacja wtedy nie działa'], 'Przy ostrożnym położeniu powierzchnia ugina się, ale nie zostaje przerwana.'],
  [2, 'Co się stanie z taką igłą, gdy do wody doda się kroplę płynu do naczyń obok niej?', 'Zatonie lub odsunie się, bo napięcie powierzchniowe maleje', ['Uniesie się w powietrze', 'Stanie się lżejsza od wody', 'Nic, bo płyn nie zmienia wody'], 'Detergent zmniejsza napięcie powierzchniowe.'],
  [2, 'Który przykład to przejaw sił międzycząsteczkowych?', 'Sklejenie dwóch mokrych szybek, które trudno rozsunąć', ['Spadanie kamienia', 'Wychylanie się igły kompasu', 'Przyciąganie opiłków przez magnes'], 'Cienka warstwa wody trzyma szybki dzięki siłom międzycząsteczkowym.'],
  [3, 'Jak przeprowadzić pokaz istnienia napięcia powierzchniowego?', 'Położyć ostrożnie spinacz na powierzchni wody w misce', ['Ogrzać miskę na palniku', 'Zmierzyć masę miski', 'Włożyć do wody magnes'], 'Spinacz leżący na powierzchni pokazuje jej sprężystość.'],
  [2, 'Dlaczego kapiąca z kranu woda tworzy krople?', 'Siły międzycząsteczkowe łączą cząsteczki w kroplę, która odrywa się pod własnym ciężarem', ['Kran wytwarza ładunek elektryczny', 'Woda w kranie zmienia się w gaz', 'Powietrze dzieli wodę na równe porcje o stałej masie'], 'Kropla rośnie, aż jej ciężar pokona siły utrzymujące ją przy kranie.'],
  [1, 'Które doświadczenie pokazuje konwekcję w cieczy?', 'Wrzucenie kryształków barwnika do ogrzewanej od dołu wody i obserwacja ruchu', ['Położenie spinacza na wodzie', 'Zanurzenie linijki w wodzie', 'Zważenie szklanki z wodą'], 'Barwnik pokazuje prądy unoszącej się i opadającej wody.'],
  [2, 'W pokazie konwekcji w powietrzu papierowy wiatraczek nad świecą zaczyna się obracać. Dlaczego?', 'Ogrzane powietrze unosi się i porusza łopatki', ['Papier przewodzi ciepło i kurczy się', 'Świeca wytwarza pole magnetyczne', 'Zimne powietrze leci w górę'], 'Cieplejsze, lżejsze powietrze płynie do góry.'],
]);

const parciePojecia = bank('fiz7.cisnienie-i-parcie.pojecia', [
  [1, 'Co to jest ciśnienie?', 'Iloraz siły parcia i pola powierzchni, na którą ta siła działa prostopadle', ['Iloczyn siły i pola powierzchni', 'Siła działająca wzdłuż powierzchni', 'Masa podzielona przez czas'], 'p = F : S.'],
  [1, 'Która jednostka jest jednostką ciśnienia?', 'paskal (Pa)', ['niuton (N)', 'wat (W)', 'dżul (J)'], '1 Pa = 1 N/m².'],
  [2, 'Dlaczego ostrym nożem kroi się łatwiej niż tępym przy tej samej sile?', 'Mniejsze pole styku daje większe ciśnienie', ['Ostry nóż ma większą masę', 'Tępy nóż wytwarza mniejszą siłę grawitacji', 'Ostry nóż zmniejsza ciśnienie'], 'p = F : S, więc mniejsze S to większe p.'],
  [2, 'Dlaczego narty chronią przed zapadaniem się w śniegu?', 'Zwiększają pole powierzchni, więc zmniejszają ciśnienie na śnieg', ['Zmniejszają masę narciarza', 'Zwiększają ciśnienie', 'Sprawiają, że śnieg staje się lodem'], 'Ta sama siła rozłożona na większej powierzchni daje mniejsze ciśnienie.'],
  [3, 'Klocek o wymiarach 2 × 4 × 10 cm stawia się kolejno na trzech różnych ścianach. Na której jego ciśnienie na stół jest największe?', 'Na najmniejszej (2 × 4 cm)', ['Na największej (4 × 10 cm)', 'Na średniej (2 × 10 cm)', 'Wszędzie takie samo'], 'Siła nacisku ta sama, więc ciśnienie jest największe przy najmniejszym polu.'],
]);

const parcieOblicz = obliczeniowy('fiz7.cisnienie-i-parcie.oblicz', (los, poziom, klucz) => {
  const typ = los.wybierz(poziom === 1 ? ['p'] : ['p', 'F', 'S', 'cm']);
  const F = los.calkowita(2, 60) * 10;
  const S = los.wybierz(poziom === 3 ? ['0.02', '0.05', '0.2', '0.4', '0.5'] : ['0.5', '1', '2', '4', '5']);
  const p = przez(F, S);
  if (typ === 'p') return liczbowe({ klucz: klucz('p', F, S), tresc: `Siła parcia ${jm(F, 'N')} działa prostopadle na powierzchnię o polu ${jm(S, 'm²')}. Oblicz ciśnienie.`, wynik: p, jednostka: 'Pa', bledy: [razy(F, S), przez(S, F).mianownik <= 100000n ? przez(S, F) : razy(p, 10), F], omowienie: `p = F : S = ${F} N : ${l(S)} m² = ${l(p)} Pa.` });
  if (typ === 'F') return liczbowe({ klucz: klucz('F', String(p), S), tresc: `Ciśnienie ${jm(p, 'Pa')} działa na powierzchnię o polu ${jm(S, 'm²')}. Jaka jest siła parcia?`, wynik: F, jednostka: 'N', bledy: [przez(p, S), p, razy(F, 100)], omowienie: `F = p · S = ${l(p)} Pa · ${l(S)} m² = ${F} N.` });
  if (typ === 'S') return liczbowe({ klucz: klucz('S', F, String(p)), tresc: `Siła ${jm(F, 'N')} wywiera ciśnienie ${jm(p, 'Pa')}. Na jaką powierzchnię działa?`, wynik: S, jednostka: 'm²', bledy: [przez(p, F), razy(p, F), razy(S, 100)], omowienie: `S = F : p = ${F} N : ${l(p)} Pa = ${l(S)} m².` });
  const Scm = los.wybierz([10, 20, 25, 50, 100]);
  const p2 = przez(F * 10000, Scm);
  return liczbowe({ klucz: klucz('cm', F, Scm), tresc: `Ciało naciska na stół siłą ${jm(F, 'N')} na powierzchni ${jm(Scm, 'cm²')}. Oblicz ciśnienie w paskalach.`, wynik: p2, jednostka: 'Pa', bledy: [przez(F, Scm), przez(F * 100, Scm), F * Scm], omowienie: `${Scm} cm² = ${l(przez(Scm, 10000))} m², więc p = ${F} : ${l(przez(Scm, 10000))} = ${l(p2)} Pa.` });
});

const atmosfera = bank('fiz7.cisnienie-atmosferyczne.pojecia', [
  [1, 'Co to jest ciśnienie atmosferyczne?', 'Ciśnienie wywierane przez powietrze otaczające Ziemię', ['Ciśnienie wody w oceanie', 'Ciśnienie w oponie samochodu', 'Ciśnienie wytwarzane przez słońce'], 'Atmosfera ma ciężar i naciska na wszystkie ciała.'],
  [1, 'Jaka jest przybliżona wartość ciśnienia atmosferycznego przy powierzchni Ziemi?', 'Około 1000 hPa', ['Około 1 Pa', 'Około 10 hPa', 'Około 1 000 000 hPa'], 'Normalne ciśnienie to około 1013 hPa.'],
  [1, 'Jaki przyrząd mierzy ciśnienie atmosferyczne?', 'Barometr', ['Termometr', 'Siłomierz', 'Amperomierz'], 'Barometr służy do pomiaru ciśnienia powietrza.'],
  [2, 'Jak zmienia się ciśnienie atmosferyczne, gdy wchodzimy na wysoką górę?', 'Maleje', ['Rośnie', 'Nie zmienia się', 'Staje się równe zeru'], 'Im wyżej, tym mniej powietrza nad nami.'],
  [2, 'Kartkę przykłada się do szklanki pełnej wody i szklankę odwraca. Dlaczego woda nie wylewa się od razu?', 'Ciśnienie atmosferyczne działa na kartkę od dołu', ['Kartka przyciąga wodę magnetycznie', 'Woda nie ma ciężaru', 'Ciśnienie atmosferyczne działa tylko z góry'], 'Parcie powietrza od dołu równoważy ciężar wody.'],
  [2, 'Z puszki po napoju wypompowano powietrze i puszka się zgniotła. Co ją zgniotło?', 'Ciśnienie atmosferyczne na zewnątrz', ['Ciężar próżni', 'Siła magnetyczna', 'Ciśnienie wewnątrz, które wzrosło'], 'Na zewnątrz ciśnienie jest większe niż w puszce, więc ją zgniata.'],
  [3, 'Jak działa picie przez słomkę?', 'Zmniejszamy ciśnienie w słomce, a ciśnienie atmosferyczne wtłacza napój', ['Wytwarzamy siłę, która ciągnie ciecz bez udziału powietrza', 'Zwiększamy ciśnienie w słomce', 'Napój wpływa sam dzięki temperaturze'], 'Różnica ciśnień przesuwa ciecz do góry.'],
]);

const pascalPojecia = bank('fiz7.prawo-pascala.pojecia', [
  [1, 'Co mówi prawo Pascala?', 'Zwiększenie ciśnienia zewnętrznego powoduje jednakowy przyrost ciśnienia w całej cieczy lub gazie', ['Ciśnienie w cieczy zależy tylko od kształtu naczynia', 'Ciecz przekazuje nacisk tylko w dół', 'Gaz nie przekazuje ciśnienia'], 'Przyrost ciśnienia jest przekazywany we wszystkie strony.'],
  [1, 'Które urządzenie wykorzystuje prawo Pascala?', 'Prasa hydrauliczna i hamulce hydrauliczne', ['Termometr rtęciowy', 'Kompas', 'Waga sprężynowa'], 'Płyn przenosi przyrost ciśnienia na tłoki.'],
  [2, 'Ściskając tubkę pasty do zębów w dowolnym miejscu, wypychasz pastę otworem. Które prawo to tłumaczy?', 'Prawo Pascala', ['Prawo Archimedesa', 'Pierwsza zasada dynamiki', 'Zasada zachowania energii wyłącznie'], 'Przyrost ciśnienia przenosi się w całej paście.'],
  [2, 'Balonik z wodą ma dziurki w różnych miejscach. Po ściśnięciu woda tryska:', 'We wszystkie strony, z jednakowym przyrostem ciśnienia', ['Tylko w dół', 'Tylko w stronę ściskania', 'Nie tryska wcale'], 'To typowa demonstracja prawa Pascala.'],
  [3, 'W prasie hydraulicznej nacisk na mały tłok zwiększa ciśnienie o 20 kPa. O ile wzrośnie ciśnienie pod dużym tłokiem?', 'O 20 kPa', ['O więcej niż 20 kPa, bo tłok jest większy', 'O mniej niż 20 kPa', 'Nie zmieni się'], 'Przyrost ciśnienia jest taki sam w całym płynie; różna jest siła na tłokach.'],
]);

const pascalOblicz = obliczeniowy('fiz7.prawo-pascala.oblicz', (los, poziom, klucz) => {
  const F1 = los.calkowita(2, 20) * 10;
  const S1 = los.wybierz([2, 4, 5, 10]);
  const k = los.calkowita(2, 10 + poziom * 2);
  const S2 = S1 * k;
  const F2 = F1 * k;
  return liczbowe({ klucz: klucz('prasa', F1, S1, S2), tresc: `W prasie hydraulicznej na tłok o polu ${jm(S1, 'cm²')} działa siła ${jm(F1, 'N')}. Jaką siłę może wywrzeć drugi tłok o polu ${jm(S2, 'cm²')}? Pomiń tarcie.`, wynik: F2, jednostka: 'N', bledy: [F1, przez(F1, k).mianownik <= 10n ? przez(F1, k) : F1 + k, F1 + S2], omowienie: `Ciśnienie p = F1 : S1 jest przenoszone, więc F2 = F1 · S2 : S1 = ${F1} · ${S2} : ${S1} = ${F2} N.` });
});

const hydroPojecia = bank('fiz7.cisnienie-hydrostatyczne.pojecia', [
  [1, 'Od czego zależy ciśnienie hydrostatyczne w cieczy na danej głębokości?', 'Od głębokości, gęstości cieczy i przyspieszenia grawitacyjnego', ['Od kształtu i szerokości naczynia', 'Tylko od masy całej cieczy w naczyniu', 'Od koloru cieczy'], 'p = ρ · g · h.'],
  [1, 'Jak zmienia się ciśnienie w wodzie, gdy nurkujemy głębiej?', 'Rośnie', ['Maleje', 'Nie zmienia się', 'Spada do zera'], 'Nad nurkiem jest wyższy słup wody.'],
  [2, 'Trzy naczynia o różnych kształtach napełniono wodą do tej samej wysokości. Gdzie ciśnienie na dnie jest największe?', 'We wszystkich jest takie samo', ['W najszerszym', 'W najwęższym', 'W naczyniu z największą objętością wody'], 'Ciśnienie hydrostatyczne zależy od wysokości słupa, nie od kształtu naczynia.'],
  [2, 'W ściance butelki z wodą są trzy otwory na różnych wysokościach. Z którego otworu woda wypływa z największą prędkością?', 'Z najniższego', ['Z najwyższego', 'Ze środkowego', 'Ze wszystkich z taką samą'], 'Najniżej jest największe ciśnienie, więc woda wypływa najszybciej. Zasięg strumienia zależy też od wysokości otworu nad podłożem.'],
  [3, 'Dlaczego dno zapory wodnej jest grubsze niż jej góra?', 'Bo na większej głębokości ciśnienie wody jest większe', ['Bo woda przy dnie ma wielokrotnie większą gęstość', 'Bo przy powierzchni ciśnienie wody jest największe', 'Bo ciśnienie zależy od szerokości zbiornika'], 'Parcie rośnie z głębokością.'],
]);

const hydroOblicz = obliczeniowy('fiz7.cisnienie-hydrostatyczne.oblicz', (los, poziom, klucz) => {
  const typ = los.wybierz(poziom === 1 ? ['p'] : ['p', 'h', 'rho']);
  const [ciecz, rho] = los.wybierz([['wodzie', 1000], ['nafcie', 800], ['glicerynie', 1260], ['wodzie morskiej', 1030]]);
  const h = poziom === 1 ? Q(los.calkowita(1, 30)) : przez(los.calkowita(2, 200), 10);
  const p = razy(rho, 10, h);
  if (typ === 'p') return liczbowe({ klucz: klucz('p', rho, String(h)), tresc: `Jakie ciśnienie hydrostatyczne panuje w ${ciecz} (gęstość ${jm(rho, 'kg/m³')}) na głębokości ${jm(h, 'm')}? Przyjmij g = 10 N/kg.`, wynik: p, jednostka: 'Pa', bledy: [razy(rho, h), razy(10, h), razy(rho, 10)], omowienie: `p = ρ · g · h = ${rho} · 10 · ${l(h)} = ${l(p)} Pa.` });
  if (typ === 'h') return liczbowe({ klucz: klucz('h', rho, String(p)), tresc: `Na jakiej głębokości w ${ciecz} (gęstość ${jm(rho, 'kg/m³')}) ciśnienie hydrostatyczne wynosi ${jm(p, 'Pa')}? Przyjmij g = 10 N/kg.`, wynik: h, jednostka: 'm', bledy: [przez(p, rho), przez(p, 10), razy(h, 10)], omowienie: `h = p : (ρ · g) = ${l(p)} : (${rho} · 10) = ${l(h)} m.` });
  return liczbowe({ klucz: klucz('rho', String(p), String(h)), tresc: `Na głębokości ${jm(h, 'm')} ciśnienie hydrostatyczne cieczy wynosi ${jm(p, 'Pa')}. Jaka jest gęstość tej cieczy? Przyjmij g = 10 N/kg.`, wynik: rho, jednostka: 'kg/m³', bledy: [przez(p, h), przez(p, 10), razy(rho, 10)], omowienie: `ρ = p : (g · h) = ${l(p)} : (10 · ${l(h)}) = ${rho} kg/m³.` });
});

const wyporPojecia = bank('fiz7.wypor-i-plywanie.pojecia', [
  [1, 'Jak brzmi prawo Archimedesa?', 'Na ciało zanurzone w płynie działa siła wyporu skierowana w górę, równa ciężarowi wypartego płynu', ['Na ciało w płynie działa siła w dół równa jego masie', 'Siła wyporu równa jest zawsze ciężarowi ciała', 'Płyn nie działa na zanurzone ciała'], 'Fw = ρ płynu · g · V zanurzonej części.'],
  [1, 'Kiedy ciało pływa całkowicie zanurzone, nie opadając ani nie unosząc się?', 'Gdy siła wyporu jest równa sile ciężkości', ['Gdy siła wyporu jest zerowa', 'Gdy ciężar jest większy od wyporu', 'Gdy nie ma grawitacji'], 'Siły równoważą się.'],
  [2, 'Gęstość ciała jest mniejsza niż gęstość wody. Co zrobi puszczone pod wodą?', 'Wypłynie na powierzchnię i będzie pływać częściowo zanurzone', ['Zatonie na dno', 'Będzie zawieszone w środku', 'Rozpuści się'], 'Wypór jest większy od ciężaru, więc ciało się unosi.'],
  [2, 'Stalowy statek pływa, a stalowa kulka tonie. Dlaczego?', 'Kadłub statku z powietrzem ma małą średnią gęstość i wypiera dużo wody', ['Stal statku jest lżejsza od stali kulki', 'Woda nie działa na kulkę', 'Statek ma mniejszy ciężar niż kulka'], 'Liczy się średnia gęstość i wielkość wypartej objętości.'],
  [2, 'To samo ciało zanurzone w wodzie i w słonej wodzie (gęstszej). Jak różni się siła wyporu przy pełnym zanurzeniu?', 'Jest większa w wodzie słonej', ['Jest większa w wodzie słodkiej', 'Jest taka sama', 'W słonej wodzie wynosi zero'], 'Fw rośnie z gęstością cieczy.'],
  [3, 'Ciało zawieszone na siłomierzu w powietrzu wskazuje 8 N, a po zanurzeniu w wodzie 5 N. Jaka jest siła wyporu?', '3 N', ['8 N', '5 N', '13 N'], 'Fw = 8 N − 5 N = 3 N.'],
  [3, 'Jak doświadczalnie zademonstrować prawo Archimedesa?', 'Porównać ubytek wskazania siłomierza z ciężarem wypartej wody zebranej z naczynia przelewowego', ['Ogrzać wodę i ważyć ją', 'Zmierzyć temperaturę ciała przed i po', 'Sprawdzić, czy magnes przyciąga ciało'], 'Równość ubytku ciężaru ciała i ciężaru wypartej cieczy to treść prawa.'],
]);

const wyporOblicz = obliczeniowy('fiz7.wypor-i-plywanie.oblicz', (los, poziom, klucz) => {
  const typ = los.wybierz(poziom === 1 ? ['Fw', 'dF'] : ['Fw', 'dF', 'V', 'plywa']);
  const [ciecz, rho] = los.wybierz([['wodzie', 1000], ['nafcie', 800], ['wodzie morskiej', 1030]]);
  const dm3 = los.calkowita(1, 30);
  const Fw = razy(rho, 10, przez(dm3, 1000));
  if (typ === 'Fw') return liczbowe({ klucz: klucz('Fw', rho, dm3), tresc: `Ciało o objętości ${jm(dm3, 'dm³')} zanurzono całkowicie w ${ciecz} (gęstość ${jm(rho, 'kg/m³')}). Jaka działa na nie siła wyporu? Przyjmij g = 10 N/kg.`, wynik: Fw, jednostka: 'N', bledy: [razy(rho, 10, dm3), razy(rho, przez(dm3, 1000)), razy(10, dm3)], omowienie: `V = ${l(przez(dm3, 1000))} m³, Fw = ρ · g · V = ${l(Fw)} N.` });
  if (typ === 'dF') {
    const G1 = los.calkowita(10, 90);
    const G2 = G1 - los.calkowita(2, G1 - 2);
    return liczbowe({ klucz: klucz('dF', G1, G2), tresc: `Siłomierz pokazuje ${jm(G1, 'N')}, gdy ciało wisi w powietrzu, i ${jm(G2, 'N')}, gdy jest zanurzone w cieczy. Oblicz siłę wyporu.`, wynik: G1 - G2, jednostka: 'N', bledy: [G1 + G2, G2, G1], omowienie: `Fw = ${G1} − ${G2} = ${G1 - G2} N.` });
  }
  if (typ === 'V') return liczbowe({ klucz: klucz('V', rho, String(Fw)), tresc: `Na ciało całkowicie zanurzone w ${ciecz} (gęstość ${jm(rho, 'kg/m³')}) działa siła wyporu ${jm(Fw, 'N')}. Jaka jest jego objętość w dm³? Przyjmij g = 10 N/kg.`, wynik: dm3, jednostka: 'dm³', bledy: [przez(Fw, rho).mianownik <= 1000n ? przez(Fw, rho) : razy(dm3, 100), razy(dm3, 10), przez(dm3, 10)], omowienie: `V = Fw : (ρ · g) = ${l(Fw)} : (${rho} · 10) m³ = ${l(przez(dm3, 1000))} m³ = ${dm3} dm³.` });
  const ciezarCiala = los.calkowita(2, 30);
  const wypor = los.wybierz([ciezarCiala - 1, ciezarCiala + 1, ciezarCiala]);
  if (wypor <= 0) return wyporOblicz.generuj(los, poziom);
  const skutek = wypor > ciezarCiala ? 'Zacznie się unosić' : wypor < ciezarCiala ? 'Zacznie tonąć' : 'Pozostanie zawieszone (równowaga sił)';
  const wszystkie = ['Zacznie się unosić', 'Zacznie tonąć', 'Pozostanie zawieszone (równowaga sił)', 'Zacznie obracać się wokół osi bez ruchu pionowego'];
  return { klucz: klucz('plywa', ciezarCiala, wypor), tresc: `Na całkowicie zanurzone ciało działają: siła ciężkości ${jm(ciezarCiala, 'N')} i siła wyporu ${jm(wypor, 'N')}. Co zrobi ciało po puszczeniu (pomiń opory)?`, poprawna: skutek, dystraktory: wszystkie.filter((x) => x !== skutek), omowienie: `Wypadkowa ma wartość ${Math.abs(wypor - ciezarCiala)} N; wypór większy od ciężaru unosi ciało, mniejszy – tonie.` };
});

export default [gestoscPojecia, gestoscOblicz, napiecie, parciePojecia, parcieOblicz, atmosfera, pascalPojecia, pascalOblicz, hydroPojecia, hydroOblicz, wyporPojecia, wyporOblicz];
