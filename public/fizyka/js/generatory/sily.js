// Siły i zasady dynamiki (II.10–II.18a, II.18c).

import { bank, obliczeniowy, liczbowe, razy, przez, l, jm, Q } from './pomoc.js';

export const G = 10; // N/kg – zawsze podawane w treści zadania

const wektor = bank('fiz7.sila-jako-wektor.pojecia', [
  [1, 'Która jednostka jest jednostką siły?', 'niuton (N)', ['kilogram (kg)', 'dżul (J)', 'paskal (Pa)'], 'Siłę mierzymy w niutonach.'],
  [1, 'Siła jest wielkością wektorową. Które cechy trzeba podać, aby ją opisać?', 'Wartość, kierunek, zwrot i punkt przyłożenia', ['Tylko wartość', 'Masę i objętość', 'Czas i temperaturę'], 'Wektor siły ma wartość, kierunek, zwrot i jest przyłożony do konkretnego ciała.'],
  [1, 'Uczeń ciągnie sanki za sznurek w prawo siłą 30 N. Do którego ciała przyłożona jest ta siła?', 'Do sanek', ['Do ucznia', 'Do Ziemi', 'Do śniegu'], 'Siła ciągnięcia sanek działa na sanki (przez sznurek).'],
  [2, 'Czym różni się kierunek od zwrotu wektora siły?', 'Kierunek to prosta, wzdłuż której działa siła; zwrot wskazuje, w którą stronę tej prostej', ['To dwa określenia tego samego', 'Zwrot to wartość siły, a kierunek to masa', 'Kierunek to punkt przyłożenia'], 'Np. kierunek poziomy ma dwa zwroty: w lewo i w prawo.'],
  [1, 'Jak nazywa się siła, którą Ziemia przyciąga jabłko?', 'Siła ciężkości', ['Siła sprężystości', 'Siła nacisku na stół', 'Siła oporu ruchu'], 'Grawitacja Ziemi działa na każde ciało siłą ciężkości skierowaną w dół.'],
  [2, 'Książka leży na stole. Która siła działa na stół ze strony książki?', 'Siła nacisku', ['Siła ciężkości stołu', 'Siła sprężystości w gumie', 'Siła magnetyczna'], 'Książka naciska na stół; siła nacisku działa na stół i jest skierowana w dół.'],
  [2, 'Rozciągnięta gumka recepturka działa na palce siłą:', 'Sprężystości, skierowaną tak, by gumka wróciła do kształtu', ['Ciężkości, skierowaną w górę', 'Oporu powietrza', 'Żadną siłą, bo się nie porusza'], 'Siła sprężystości przeciwdziała odkształceniu.'],
  [2, 'Który przykład dotyczy siły oporu ruchu?', 'Tarcie hamujące toczącą się po dywanie piłkę', ['Ciężar plecaka', 'Siła mięśni ciągnących wózek', 'Napięcie rozciągniętej sprężyny'], 'Tarcie i opory powietrza przeciwdziałają ruchowi.'],
  [3, 'Jak zwrot siły oporu ruchu ma się do zwrotu prędkości poruszającego się ciała?', 'Jest przeciwny do zwrotu prędkości', ['Jest taki sam jak zwrot prędkości', 'Jest zawsze pionowy w górę', 'Jest dowolny'], 'Opory ruchu hamują ciało, więc działają przeciwnie do ruchu.'],
  [3, 'Na rysunku siły strzałka ma długość 3 cm, a skala to 1 cm ↔ 20 N. Jaką wartość ma siła?', '60 N', ['23 N', '6,7 N', '17 N'], '3 cm · 20 N/cm = 60 N.'],
]);

const wypadkowaPojecia = bank('fiz7.sila-wypadkowa.pojecia', [
  [1, 'Co to jest siła wypadkowa?', 'Siła, która zastępuje działanie kilku sił na to samo ciało', ['Największa z działających sił', 'Siła, która działa tylko w pionie', 'Siła równa masie ciała'], 'Wypadkowa daje ten sam skutek co wszystkie siły razem.'],
  [1, 'Dwie siły o jednakowym kierunku i przeciwnych zwrotach równoważą się, gdy:', 'Mają równe wartości i działają na to samo ciało', ['Działają na dwa różne ciała', 'Jedna jest dwa razy większa od drugiej', 'Mają ten sam zwrot'], 'Równoważące się siły działają na to samo ciało, mają ten sam kierunek, równe wartości i przeciwne zwroty.'],
  [2, 'Dlaczego siły w parze akcja–reakcja się nie równoważą?', 'Bo działają na dwa różne ciała', ['Bo mają różne wartości', 'Bo mają taki sam zwrot', 'Bo jedna z nich jest zawsze zerowa'], 'Równoważyć się mogą tylko siły działające na to samo ciało.'],
  [3, 'Na ciało działają siły równoważące się. Co z tego wynika?', 'Siła wypadkowa jest równa zeru', ['Ciało na pewno spoczywa', 'Ciało na pewno przyspiesza', 'Na ciało nie działa żadna siła'], 'Wypadkowa jest zerowa, ale ciało może poruszać się ruchem jednostajnym prostoliniowym.'],
]);

const wypadkowaOblicz = obliczeniowy('fiz7.sila-wypadkowa.oblicz', (los, poziom, klucz) => {
  const liczba = poziom === 1 ? 2 : poziom === 2 ? 2 : 3;
  const sily = Array.from({ length: liczba }, () => los.calkowita(1, 12) * 5);
  const zwroty = sily.map((_, i) => (i === 0 ? 'w prawo' : los.wybierz(['w prawo', 'w lewo'])));
  const suma = sily.reduce((s, f, i) => s + (zwroty[i] === 'w prawo' ? f : -f), 0);
  const opis = sily.map((f, i) => `${jm(f, 'N')} ${zwroty[i]}`).join(', ');
  const bez = sily.reduce((a, b) => a + b, 0);
  if (suma === 0) {
    return { klucz: klucz('F', ...sily.map((f, i) => `${f}${zwroty[i][2]}`)), tresc: `Na skrzynię działają wzdłuż jednej prostej siły: ${opis}. Jaka jest ich wypadkowa?`, poprawna: '0 N – siły się równoważą', dystraktory: [`${jm(bez, 'N')} w prawo`, `${jm(sily[0], 'N')} w prawo`, `${jm(sily[0], 'N')} w lewo`], omowienie: 'Siły w prawo i w lewo dają w sumie tyle samo, więc wypadkowa jest zerowa.' };
  }
  const zwrot = suma > 0 ? 'w prawo' : 'w lewo';
  const przeciwny = suma > 0 ? 'w lewo' : 'w prawo';
  const w = Math.abs(suma);
  const zle = [...new Set([`${jm(w, 'N')} ${przeciwny}`, `${jm(bez === w ? w + 10 : bez, 'N')} ${zwrot}`, `${jm(sily[0] === w ? w + 5 : sily[0], 'N')} ${zwrot}`, '0 N – siły się równoważą'])];
  return { klucz: klucz('F', ...sily.map((f, i) => `${f}${zwroty[i][2]}`)), tresc: `Na skrzynię działają wzdłuż jednej prostej siły: ${opis}. Jaka jest ich wypadkowa (wartość i zwrot)?`, poprawna: `${jm(w, 'N')} ${zwrot}`, dystraktory: zle, omowienie: `Dodajemy siły o tym samym zwrocie i odejmujemy przeciwne: wypadkowa ma wartość ${w} N i zwrot ${zwrot}.` };
});

const pierwsza = bank('fiz7.pierwsza-zasada.pojecia', [
  [1, 'Co mówi pierwsza zasada dynamiki?', 'Gdy siły działające na ciało się równoważą, ciało spoczywa lub porusza się ruchem jednostajnym prostoliniowym', ['Każde ciało w ruchu musi być napędzane siłą w kierunku ruchu', 'Akcji towarzyszy reakcja o tej samej wartości', 'Siła wypadkowa jest równa masie ciała'], 'Przy zerowej wypadkowej stan ruchu się nie zmienia.'],
  [1, 'Hokejowy krążek sunie po lodzie prawie bez tarcia. Jak się porusza, gdy nikt go nie popycha?', 'Ruchem jednostajnym prostoliniowym (w przybliżeniu)', ['Natychmiast się zatrzymuje', 'Przyspiesza coraz bardziej', 'Porusza się po okręgu'], 'Gdy siły poziome są prawie zerowe, prędkość prawie się nie zmienia.'],
  [2, 'Gdy autobus gwałtownie hamuje, pasażerowie pochylają się do przodu. Dlaczego?', 'Ich ciała mają bezwładność i dążą do zachowania ruchu', ['Autobus popycha ich do przodu nową siłą', 'Siła ciężkości zmienia kierunek', 'Masa pasażerów wzrasta'], 'Bezwładność: ciało zachowuje prędkość, dopóki siła jej nie zmieni.'],
  [2, 'Spadochroniarz opada ze stałą prędkością. Co można powiedzieć o siłach działających na niego?', 'Siła ciężkości i siła oporu powietrza się równoważą', ['Działa tylko siła ciężkości', 'Siła oporu jest większa niż siła ciężkości', 'Nie działa żadna siła'], 'Stała prędkość to zerowa wypadkowa.'],
  [3, 'Wózek porusza się ruchem jednostajnym prostoliniowym po torze, na którym działają tarcie 4 N i siła pchająca F. Ile wynosi F?', '4 N', ['0 N', '8 N', 'Więcej niż 4 N, bo wózek się porusza'], 'Ruch jednostajny oznacza zerową wypadkową, więc siła pchająca równoważy tarcie.'],
  [2, 'Które doświadczenie ilustruje pierwszą zasadę dynamiki?', 'Szybko wyszarpnięta kartka spod monety, która zostaje prawie na miejscu', ['Dwa wózki odpychające się sprężyną', 'Wózek przyspieszający pod działaniem większej siły', 'Zważenie ciała siłomierzem'], 'Moneta przez bezwładność zachowuje spoczynek.'],
]);

const druga = bank('fiz7.druga-zasada.pojecia', [
  [1, 'Co mówi druga zasada dynamiki?', 'Przyspieszenie jest wprost proporcjonalne do siły wypadkowej i odwrotnie proporcjonalne do masy', ['Przyspieszenie nie zależy od siły', 'Siła akcji równa się sile reakcji', 'Przy zerowej sile ciało przyspiesza'], 'a = F : m.'],
  [1, 'Masa ciała jest miarą jego:', 'Bezwładności', ['Objętości', 'Temperatury', 'Prędkości'], 'Im większa masa, tym trudniej zmienić prędkość ciała.'],
  [2, 'Tę samą siłę przyłożono do wózka pustego i obciążonego. Który ma większe przyspieszenie?', 'Pusty', ['Obciążony', 'Oba takie samo', 'Żaden się nie ruszy'], 'Przy tej samej sile mniejsza masa daje większe przyspieszenie.'],
  [2, 'Masę ciała zwiększono 2 razy, a siłę wypadkową też 2 razy. Jak zmieni się przyspieszenie?', 'Nie zmieni się', ['Wzrośnie 2 razy', 'Zmaleje 2 razy', 'Wzrośnie 4 razy'], 'a = F : m, więc oba czynniki się skracają.'],
  [3, 'W doświadczeniu z wózkiem sprawdzasz, jak przyspieszenie zależy od siły. Co trzeba utrzymać stałe?', 'Masę wózka wraz z obciążeniem', ['Siłę ciągnącą', 'Czas trwania doświadczenia', 'Długość toru w cm'], 'Badany czynnik (siła) się zmienia, masa musi pozostać taka sama.'],
]);

const drugaOblicz = obliczeniowy('fiz7.druga-zasada.oblicz', (los, poziom, klucz) => {
  const typ = los.wybierz(poziom === 1 ? ['F', 'a'] : ['F', 'a', 'm', 'opory']);
  const m = poziom === 3 ? przez(los.calkowita(5, 80), 10) : Q(los.calkowita(2, 40));
  const a = los.calkowita(1, 8);
  const F = razy(m, a);
  if (typ === 'F') return liczbowe({ klucz: klucz('F', String(m), a), tresc: `Jaka siła wypadkowa nada ciału o masie ${jm(m, 'kg')} przyspieszenie ${jm(a, 'm/s²')}?`, wynik: F, jednostka: 'N', bledy: [przez(m, a), przez(a, m), razy(F, 10)], omowienie: `F = m · a = ${l(m)} kg · ${a} m/s² = ${l(F)} N.` });
  if (typ === 'a') return liczbowe({ klucz: klucz('a', String(F), String(m)), tresc: `Na ciało o masie ${jm(m, 'kg')} działa siła wypadkowa ${jm(F, 'N')}. Oblicz przyspieszenie.`, wynik: a, jednostka: 'm/s²', bledy: [razy(F, m), przez(m, F), F], omowienie: `a = F : m = ${l(F)} N : ${l(m)} kg = ${a} m/s².` });
  if (typ === 'm') return liczbowe({ klucz: klucz('m', String(F), a), tresc: `Siła wypadkowa ${jm(F, 'N')} nadaje ciału przyspieszenie ${jm(a, 'm/s²')}. Jaka jest masa ciała?`, wynik: m, jednostka: 'kg', bledy: [razy(F, a), przez(a, F), F], omowienie: `m = F : a = ${l(F)} N : ${a} m/s² = ${l(m)} kg.` });
  const T = los.calkowita(1, 10) * 2;
  const ciag = F.dodaj(Q(T));
  return liczbowe({ klucz: klucz('opory', String(ciag), T, String(m)), tresc: `Wózek o masie ${jm(m, 'kg')} ciągnięty jest poziomo siłą ${jm(ciag, 'N')}, a opory ruchu wynoszą ${jm(T, 'N')}. Oblicz przyspieszenie wózka.`, wynik: a, jednostka: 'm/s²', bledy: [przez(ciag, m), przez(ciag.dodaj(Q(T)), m), F], omowienie: `Wypadkowa: ${l(ciag)} − ${T} = ${l(F)} N, więc a = ${l(F)} : ${l(m)} = ${a} m/s².` });
});

const trzecia = bank('fiz7.trzecia-zasada.pojecia', [
  [1, 'Co mówi trzecia zasada dynamiki?', 'Gdy ciało A działa na B siłą, to B działa na A siłą o tej samej wartości i kierunku, lecz przeciwnym zwrocie', ['Siła wypadkowa jest równa masie razy przyspieszenie', 'Ciało spoczywa, gdy nie ma sił', 'Cięższe ciało zawsze działa większą siłą niż lżejsze'], 'Oddziaływania są wzajemne.'],
  [1, 'Rakieta wyrzuca gazy w dół. Dlaczego unosi się w górę?', 'Gazy działają na rakietę siłą skierowaną w górę', ['Gazy odpychają się od Ziemi', 'Siła ciężkości zmienia zwrot', 'Rakieta nic nie waży w powietrzu'], 'Rakieta popycha gazy w dół, a gazy popychają rakietę w górę.'],
  [2, 'Samochód uderza w komara. Jakie są wartości sił, którymi działają na siebie?', 'Jednakowe', ['Samochód działa dużo większą siłą', 'Komar działa większą siłą', 'Komar nie działa żadną siłą'], 'Siły wzajemne są równe; skutki są różne, bo masy są bardzo różne.'],
  [2, 'Dwoje łyżwiarzy stoi twarzą w twarz i odpycha się od siebie. Co się stanie?', 'Oboje odjadą w przeciwne strony', ['Ruszy tylko ten, który pchał', 'Żadne z nich się nie ruszy, bo siły się znoszą', 'Oboje pojadą w tę samą stronę'], 'Siły działają na różne ciała, więc nie równoważą się.'],
  [3, 'Książka leży na stole. Która para sił to akcja i reakcja?', 'Nacisk książki na stół i siła, którą stół działa na książkę', ['Ciężar książki i siła stołu na książkę', 'Ciężar stołu i ciężar książki', 'Siła stołu na książkę i tarcie powietrza'], 'Para akcja–reakcja dotyczy tego samego oddziaływania dwóch ciał (książka–stół).'],
  [2, 'W doświadczeniu dwa połączone siłomierze ciągną się nawzajem. Co pokazują?', 'Jednakowe wartości', ['Większą wartość u silniejszej osoby', 'Zero na jednym z nich', 'Sumę obu sił na każdym'], 'Siły wzajemnego oddziaływania mają równe wartości.'],
]);

const ciezarPojecia = bank('fiz7.ciezar-i-spadek.pojecia', [
  [1, 'Od czego zależy wartość siły ciężkości działającej na ciało?', 'Od masy ciała i przyspieszenia grawitacyjnego', ['Tylko od kształtu ciała', 'Od prędkości ciała', 'Od barwy ciała'], 'F = m · g.'],
  [1, 'Spadek swobodny to ruch:', 'Jednostajnie przyspieszony pod wpływem siły grawitacji, gdy pomijamy opory', ['Jednostajny ze stałą prędkością', 'Opóźniony przez grawitację', 'Po okręgu'], 'Prędkość rośnie jednostajnie, bo działa stała siła ciężkości.'],
  [2, 'Kamień i lżejszą kulkę upuszczono jednocześnie z tej samej wysokości w próżni. Które ciało spadnie pierwsze?', 'Spadną jednocześnie', ['Cięższy kamień', 'Lżejsza kulka', 'Żadne nie spadnie'], 'Przy spadku swobodnym przyspieszenie nie zależy od masy.'],
  [2, 'Dlaczego w powietrzu piórko spada wolniej niż moneta?', 'Opory powietrza silnie hamują piórko w stosunku do jego ciężaru', ['Piórko nie ma masy', 'Na piórko nie działa grawitacja', 'Przyspieszenie grawitacyjne piórka jest mniejsze niż monety'], 'Różnicę powodują opory ruchu, a nie inne g.'],
  [3, 'Na Księżycu na astronautę działa inna siła ciężkości niż na Ziemi. Co się nie zmienia?', 'Masa astronauty', ['Siła ciężkości', 'Przyspieszenie grawitacyjne', 'Siła nacisku na podłoże'], 'Masa to własność ciała; siła ciężkości zależy od przyspieszenia grawitacyjnego miejsca.'],
  [3, 'Ciało spada swobodnie. Jak zmienia się jego prędkość co sekundę, gdy g ≈ 10 m/s²?', 'Rośnie o około 10 m/s', ['Jest stała i wynosi 10 m/s', 'Rośnie o około 10 km/h', 'Maleje o 10 m/s'], 'Przyspieszenie 10 m/s² oznacza wzrost prędkości o 10 m/s w każdej sekundzie.'],
]);

const ciezarOblicz = obliczeniowy('fiz7.ciezar-i-spadek.oblicz', (los, poziom, klucz) => {
  const typ = los.wybierz(poziom === 1 ? ['F'] : poziom === 2 ? ['F', 'm', 'v'] : ['m', 'v', 'gram']);
  if (typ === 'F') {
    const m = poziom === 1 ? Q(los.calkowita(1, 60)) : przez(los.calkowita(5, 250), 10);
    return liczbowe({ klucz: klucz('F', String(m)), tresc: `Jaka siła ciężkości działa na ciało o masie ${jm(m, 'kg')}? Przyjmij g = 10 N/kg.`, wynik: razy(m, G), jednostka: 'N', bledy: [m, przez(m, G), razy(m, 100)], omowienie: `F = m · g = ${l(m)} kg · 10 N/kg = ${l(razy(m, G))} N.` });
  }
  if (typ === 'm') {
    const F = los.calkowita(2, 90) * 5;
    return liczbowe({ klucz: klucz('m', F), tresc: `Siłomierz pokazuje, że na ciało działa siła ciężkości ${jm(F, 'N')}. Jaka jest masa ciała? Przyjmij g = 10 N/kg.`, wynik: przez(F, G), jednostka: 'kg', bledy: [F, razy(F, G), przez(F, 100)], omowienie: `m = F : g = ${F} N : 10 N/kg = ${l(przez(F, G))} kg.` });
  }
  if (typ === 'v') {
    const t = los.calkowita(2, 8);
    return liczbowe({ klucz: klucz('v', t), tresc: `Kamień spada swobodnie (bez oporów powietrza) z prędkością początkową 0. Jaką prędkość ma po ${jm(t, 's')}? Przyjmij g = 10 m/s².`, wynik: G * t, jednostka: 'm/s', bledy: [G, t, G * t * t], omowienie: `Prędkość rośnie o 10 m/s w każdej sekundzie, więc v = 10 · ${t} = ${G * t} m/s.` });
  }
  const gram = los.calkowita(1, 19) * 50;
  return liczbowe({ klucz: klucz('g', gram), tresc: `Jaka siła ciężkości działa na przedmiot o masie ${jm(gram, 'g')}? Przyjmij g = 10 N/kg.`, wynik: przez(gram, 100), jednostka: 'N', bledy: [gram * 10, gram, przez(gram, 1000)], omowienie: `${gram} g = ${l(przez(gram, 1000))} kg, więc F = ${l(przez(gram, 1000))} · 10 = ${l(przez(gram, 100))} N.` });
});

const pomiarPojecia = bank('fiz7.pomiar-sily.pojecia', [
  [1, 'Do czego służy siłomierz?', 'Do pomiaru siły', ['Do pomiaru temperatury', 'Do pomiaru ciśnienia atmosferycznego', 'Do pomiaru objętości'], 'Siłomierz mierzy siłę dzięki odkształceniu sprężyny.'],
  [1, 'Dlaczego sprężyna w siłomierzu się wydłuża?', 'Pod działaniem siły odkształca się, a wydłużenie zależy od wartości siły', ['Zmienia się jej masa', 'Zmienia się temperatura', 'Sprężyna traci sprężystość'], 'Im większa siła, tym większe wydłużenie w zakresie przyrządu.'],
  [2, 'Jak prawidłowo przygotować siłomierz przed pomiarem?', 'Sprawdzić, czy nieobciążony wskazuje zero', ['Obciążyć go maksymalnie na długo', 'Trzymać go poziomo przy pomiarze ciężaru', 'Odczytać wynik przed zawieszeniem ciała'], 'Wskazanie zerowe to warunek poprawnego odczytu.'],
  [2, 'Waga kuchenna pokazuje masę 1,5 kg. Jaką siłę ciężkości ma to ciało? (g = 10 N/kg)', '15 N', ['1,5 N', '150 N', '0,15 N'], 'F = m · g = 1,5 · 10 = 15 N.'],
  [3, 'Siłomierz o zakresie 5 N. Którego przedmiotu nie wolno na nim zawieszać?', 'Ciała o ciężarze 12 N', ['Ciała o ciężarze 1 N', 'Ciała o ciężarze 2 N', 'Ciała o ciężarze 4,5 N'], 'Przekroczenie zakresu może trwale uszkodzić sprężynę.'],
]);

const pomiarOblicz = obliczeniowy('fiz7.pomiar-sily.oblicz', (los, poziom, klucz) => {
  const dzialka = los.wybierz(poziom === 1 ? ['1', '2'] : ['0.2', '0.5', '1', '2']);
  const n = los.calkowita(3, 10);
  const F = razy(dzialka, n);
  if (poziom < 3 || los.calkowita(0, 1)) {
    return liczbowe({ klucz: klucz('dz', dzialka, n), tresc: `Sąsiednie kreski na skali siłomierza różnią się o ${jm(dzialka, 'N')}. Po zawieszeniu ciała wskaźnik zatrzymał się na ${n}. kresce od zera. Jaką siłę pokazuje siłomierz?`, wynik: F, jednostka: 'N', bledy: [n, razy(F, G), przez(n, dzialka).mianownik <= 10n ? przez(n, dzialka) : razy(F, 2)], omowienie: `Siła = liczba działek · wartość działki = ${n} · ${l(dzialka)} N = ${l(F)} N.` });
  }
  return liczbowe({ klucz: klucz('masa', String(F)), tresc: `Ciało zawieszone na siłomierzu daje wskazanie ${jm(F, 'N')}. Jaką masę pokazałaby waga dla tego ciała? Przyjmij g = 10 N/kg.`, wynik: przez(F, G), jednostka: 'kg', bledy: [F, razy(F, G), przez(F, 100)], omowienie: `m = F : g = ${l(F)} : 10 = ${l(przez(F, G))} kg.` });
});

export default [wektor, wypadkowaPojecia, wypadkowaOblicz, pierwsza, druga, drugaOblicz, trzecia, ciezarPojecia, ciezarOblicz, pomiarPojecia, pomiarOblicz];
