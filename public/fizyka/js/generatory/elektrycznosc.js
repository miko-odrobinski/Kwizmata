// Elektrostatyka i prąd (VI.1–VI.15e).

import { bank, obliczeniowy, liczbowe, razy, przez, l, jm, Q } from './pomoc.js';


const elektryzowanie = bank('fiz8.elektryzowanie.pojecia', [
  [1, 'Co się przemieszcza, gdy elektryzujemy ciała przez potarcie?', 'Elektrony', ['Protony z jądra', 'Całe jądra atomowe', 'Neutrony'], 'Elektrony mogą przejść z jednego ciała na drugie, protony zostają w jądrach.'],
  [1, 'Plastikowa pałeczka potarta o wełnę naładowała się ujemnie. Co się z nią stało?', 'Zyskała elektrony', ['Straciła elektrony', 'Zyskała protony', 'Straciła neutrony'], 'Nadmiar elektronów daje ładunek ujemny.'],
  [2, 'Jaki ładunek ma wełna po potarciu o pałeczkę, która stała się ujemna?', 'Dodatni, bo oddała elektrony', ['Ujemny, bo zyskała elektrony', 'Zerowy, bo tarcie nie zmienia wełny', 'Zawsze taki sam jak pałeczka'], 'Zachowanie ładunku: ile elektronów zyskała pałeczka, tyle straciła wełna.'],
  [2, 'Metalową kulkę na izolowanym uchwycie dotknięto naładowaną ujemnie pałeczką. Kulka:', 'Naładuje się ujemnie, bo przejdą na nią elektrony', ['Naładuje się dodatnio', 'Pozostanie obojętna', 'Zmieni masę tysiąc razy'], 'Elektryzowanie przez dotyk: część elektronów przechodzi na kulkę.'],
  [1, 'Na czym polega elektryzowanie przez dotyk?', 'Na przepływie elektronów przy zetknięciu ciał', ['Na mieszaniu atomów w ciele', 'Na ogrzewaniu do wysokiej temperatury', 'Na obracaniu ciała w polu grawitacyjnym'], 'Ładunek przenosi się wraz z elektronami.'],
  [3, 'Jak sprawdzić doświadczalnie, czy pałeczka po potarciu jest naelektryzowana?', 'Zbliżyć ją do drobnych skrawków papieru lub elektroskopu', ['Zmierzyć ją linijką', 'Położyć ją na wadze kuchennej i porównać masy', 'Zanurzyć w oleju'], 'Naelektryzowane ciało przyciąga lekkie przedmioty i wychyla listki elektroskopu.'],
  [3, 'Dlaczego trudno naelektryzować przez potarcie metalowy pręt trzymany w ręku?', 'Ładunek przez metal i ciało odpływa do ziemi', ['Metal nie ma elektronów', 'Metal ma za mało protonów', 'Tarcie nie dotyczy metali'], 'Przewodnik w kontakcie z dłonią od razu się rozładowuje; pręt musi być odizolowany.'],
]);

const oddzialywanie = bank('fiz8.oddzialywanie-ladunkow.pojecia', [
  [1, 'Jak oddziałują dwa ładunki jednoimienne (np. oba dodatnie)?', 'Odpychają się', ['Przyciągają się', 'Nie oddziałują', 'Najpierw się przyciągają, potem znikają'], 'Jednoimienne się odpychają.'],
  [1, 'Jak oddziałują ładunki różnoimienne?', 'Przyciągają się', ['Odpychają się', 'Nie oddziałują', 'Zawsze się neutralizują na odległość bez ruchu'], 'Przeciwne znaki to przyciąganie.'],
  [2, 'Dwa balony zawieszone obok siebie pocieramy o ten sam sweter. Jak się zachowają?', 'Odepchną się, bo mają ładunki tego samego znaku', ['Przyciągną się', 'Nie zmienią położenia', 'Jeden przyciągnie drugi, drugi odepchnie pierwszy'], 'Oba dostały ten sam rodzaj ładunku.'],
  [2, 'Balon A odpycha się od balonu B, a B przyciąga balon C. Które zdanie jest prawdziwe?', 'A i B mają ładunki tego samego znaku, a C przeciwnego lub jest obojętny', ['A, B i C mają ten sam znak', 'C musi mieć znak taki jak B', 'Balony nie mogą być naładowane'], 'Ciało naładowane przyciąga też ciała obojętne, więc nie można wykluczyć, że C nie jest naładowany.'],
  [3, 'Jak w doświadczeniu odróżnić ładunki jednoimienne od różnoimiennych?', 'Zawiesić jedno naelektryzowane ciało i zbliżyć drugie, obserwując przyciąganie lub odpychanie', ['Ważyć oba ciała na tej samej wadze', 'Zmierzyć temperaturę ciał', 'Policzyć liczbę kolorów ciała'], 'Kierunek odchylenia pokazuje rodzaj oddziaływania.'],
  [1, 'Naelektryzowany balon przywiera do ściany. Co to pokazuje?', 'Naładowane ciało może przyciągać ciało obojętne', ['Ściana jest naładowana tym samym znakiem', 'Ściana przyciąga wszystko grawitacyjnie mocniej', 'Balon jest magnesem'], 'W ścianie rozsuwają się ładunki, co daje przyciąganie.'],
  [3, 'Jeśli odległość między dwoma ładunkami maleje, siła ich oddziaływania:', 'Rośnie', ['Maleje', 'Nie zmienia się', 'Znika'], 'Im bliżej, tym silniejsze oddziaływanie (jakościowo).'],
]);

const przewodniki = bank('fiz8.przewodniki-i-izolatory.pojecia', [
  [1, 'Który materiał jest przewodnikiem prądu?', 'Miedź', ['Guma', 'Szkło', 'Sucha drewniana listwa'], 'Metale mają elektrony swobodne.'],
  [1, 'Który materiał jest izolatorem?', 'Guma', ['Aluminium', 'Żelazo', 'Grafit'], 'W gumie prawie nie ma swobodnych nośników ładunku.'],
  [1, 'Dlaczego przewody elektryczne mają otoczkę z plastiku?', 'Plastik jest izolatorem i chroni przed porażeniem i zwarciem', ['Plastik zwiększa przewodność', 'Plastik dodaje prąd', 'Aby przewód lepiej się nagrzewał'], 'Izolacja nie pozwala prądowi płynąć poza drut.'],
  [2, 'Które z ciał jest przewodnikiem?', 'Woda z rozpuszczoną solą', ['Olej jadalny', 'Sucha kreda', 'Porcelanowy talerz'], 'Sól w wodzie daje jony, które przenoszą ładunek.'],
  [2, 'Jak w doświadczeniu sprawdzić, czy przedmiot przewodzi prąd?', 'Włączyć go w obwód ze źródłem i żarówką i zobaczyć, czy świeci', ['Zmierzyć jego masę', 'Potrzeć go o włosy i powąchać', 'Położyć na lodzie'], 'Świecąca żarówka oznacza, że prąd płynie przez przedmiot.'],
  [3, 'Po włączeniu w obwód suchego patyka żarówka nie świeci. Który wniosek jest ostrożny i poprawny?', 'Przez ten patyk nie płynie wystarczający prąd, by zaświecić żarówkę', ['Patyk ma nieskończoną masę', 'Patyk jest źródłem prądu', 'Każde drewno jest zawsze idealnym izolatorem, również mokre'], 'Wynik dotyczy badanego patyka w warunkach doświadczenia.'],
]);

const indukcja = bank('fiz8.indukcja-i-elektroskop.pojecia', [
  [1, 'Do czego służy elektroskop?', 'Do wykrywania, czy ciało jest naelektryzowane', ['Do pomiaru temperatury', 'Do wykrywania promieniowania rentgenowskiego', 'Do pomiaru objętości'], 'Listki elektroskopu rozchylają się, gdy mają ładunek.'],
  [1, 'Dlaczego listki elektroskopu się rozchylają po dotknięciu naładowanym ciałem?', 'Oba listki dostają ładunek tego samego znaku i się odpychają', ['Listki stają się cięższe', 'Listki przyciągają powietrze', 'Listki przewodzą ciepło'], 'Jednoimienne ładunki się odpychają.'],
  [2, 'Zbliżasz (bez dotykania) ujemną pałeczkę do kulki obojętnego elektroskopu. Co dzieje się z elektronami w metalu?', 'Uciekają w stronę listków, dalej od pałeczki', ['Gromadzą się przy pałeczce', 'Znikają z metalu', 'Przechodzą na pałeczkę bez dotyku'], 'To indukcja elektrostatyczna: ładunek się przemieszcza, ale elektroskop pozostaje w sumie obojętny.'],
  [2, 'Obok jednego końca obojętnego metalowego pręta trzymamy dodatnią pałeczkę. Jaki ładunek zbierze się na bliższym końcu?', 'Ujemny', ['Dodatni', 'Żaden – pręt się nie zmienia', 'Raz dodatni, raz ujemny zależnie od masy'], 'Elektrony są przyciągane w stronę dodatniego ładunku.'],
  [3, 'Po zbliżeniu naładowanej pałeczki listki się rozchyliły, a po jej odsunięciu (bez dotyku) opadły. Dlaczego?', 'Ładunek w metalu był tylko przemieszczony i po odsunięciu wrócił na miejsce', ['Pałeczka przekazała ładunek na stałe', 'Listki straciły masę', 'Elektroskop się zepsuł'], 'Bez dotyku ładunek całkowity się nie zmienia.'],
  [2, 'Które z elementów elektroskopu muszą być przewodnikami?', 'Kulka, pręt i listki', ['Obudowa izolująca pręt', 'Korek izolujący pręt od obudowy', 'Szklane okienko'], 'Ładunek musi swobodnie przepływać od kulki do listków, a korek go izoluje od obudowy.'],
  [3, 'Indukcja elektrostatyczna polega na:', 'Rozsunięciu ładunków w przewodniku pod wpływem ładunku z zewnątrz', ['Tworzeniu nowych elektronów z niczego', 'Zamianie elektronów w protony', 'Zniknięciu ładunku pod wpływem ciepła'], 'Ładunki się przemieszczają, nie powstają.'],
]);

const ladunekPojecia = bank('fiz8.ladunek-elementarny.pojecia', [
  [1, 'Jaka jednostka służy do mierzenia ładunku elektrycznego?', 'kulomb (C)', ['amper (A)', 'wolt (V)', 'om (Ω)'], 'Ładunek mierzymy w kulombach.'],
  [1, 'Ładunek elementarny to:', 'Najmniejsza porcja ładunku równa ładunkowi elektronu (co do wartości)', ['Masa elektronu', 'Ładunek całej Ziemi', 'Dowolna wartość ładunku'], 'Wynosi około 1,6·10⁻¹⁹ C.'],
  [2, 'Czy ciało może mieć ładunek równy 2,5 ładunku elementarnego?', 'Nie, ładunek jest całkowitą wielokrotnością ładunku elementarnego', ['Tak, zawsze', 'Tylko jeśli ma masę 2,5 kg', 'Tylko przy elektryzowaniu przez potarcie'], 'Elektrony przechodzą w całości.'],
  [2, 'Ciało ma nadmiar 3 elektronów. Jaki to ładunek (e = ładunek elementarny)?', '−3e', ['+3e', '+e/3', '3 A'], 'Elektrony mają ładunek ujemny −e każdy.'],
]);

const ladunekOblicz = obliczeniowy('fiz8.ladunek-elementarny.oblicz', (los, poziom, klucz) => {
  const n = los.calkowita(2, 9) * 10 ** (poziom === 1 ? 0 : poziom === 2 ? 1 : 2);
  const nazwa = `${n}`;
  const qe = razy('1.6', n);
  const k = String(Math.floor(Number(qe.licznik) / Number(qe.mianownik))).length - 1; // qe · 10⁻¹⁹ = mantysa · 10^(k − 19)
  const mantysa = (x) => przez(x, 10 ** k);
  const potega = `10⁻${[...String(19 - k)].map((c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]).join('')}`;
  if (poziom < 3 || los.calkowita(0, 1)) {
    return liczbowe({ klucz: klucz('Q', n), tresc: `Ciało zyskało ${nazwa} elektronów. Ładunek elementarny e = 1,6·10⁻¹⁹ C. Ile wynosi wartość zgromadzonego ładunku?`, wynik: mantysa(qe), jednostka: `× ${potega} C`, bledy: [mantysa(n), mantysa(przez(n * 10, 16).mianownik <= 1000n ? przez(n * 10, 16) : n + 1), mantysa(razy(qe, 10))], omowienie: `Q = n · e = ${n} · 1,6·10⁻¹⁹ C = ${l(mantysa(qe))} · ${potega} C.` });
  }
  return liczbowe({ klucz: klucz('n', String(qe)), tresc: `Ciało ma ładunek o wartości ${l(mantysa(qe))} × ${potega} C. Ile elementarnych ładunków (e = 1,6·10⁻¹⁹ C) to stanowi?`, wynik: n, jednostka: '', bledy: [razy(qe, '1.6'), qe, n * 16], omowienie: `n = Q : e = (${l(mantysa(qe))} · ${potega}) : (1,6 · 10⁻¹⁹) = ${n}.` });
});

const pradPojecia = bank('fiz8.prad-i-natezenie.pojecia', [
  [1, 'Czym jest prąd elektryczny w metalowym przewodniku?', 'Uporządkowanym ruchem elektronów swobodnych', ['Ruchem protonów w jądrach', 'Ruchem atomów jako całości', 'Przenoszeniem neutronów'], 'W metalach ładunek niosą elektrony swobodne.'],
  [2, 'Jakie nośniki przenoszą prąd w wodnym roztworze soli kuchennej?', 'Jony dodatnie i ujemne', ['Tylko elektrony swobodne jak w metalu', 'Neutrony', 'Protony w jądrach'], 'Sól rozpada się w wodzie na jony.'],
  [1, 'Jaka jest jednostka natężenia prądu?', 'amper (A)', ['wolt (V)', 'om (Ω)', 'kulomb (C)'], '1 A = 1 C/s.'],
  [1, 'Którym miernikiem mierzy się natężenie prądu?', 'Amperomierzem', ['Woltomierzem', 'Siłomierzem', 'Barometrem'], 'Amperomierz włącza się szeregowo.'],
  [2, 'Co oznacza natężenie prądu 2 A?', 'Przez przekrój przewodnika w każdej sekundzie przepływa ładunek 2 C', ['W każdej sekundzie płynie 2 V', 'Przewód ma opór 2 Ω', 'Prąd płynie z prędkością 2 m/s'], 'I = q : t.'],
  [3, 'Umowny kierunek prądu w przewodniku przyjęto:', 'Od bieguna dodatniego do ujemnego źródła (przeciwnie do ruchu elektronów)', ['Zawsze zgodnie z ruchem elektronów', 'Od ujemnego do dodatniego w części zewnętrznej i nigdy inaczej', 'Losowo'], 'Konwencja wynika z historii; elektrony poruszają się w przeciwną stronę.'],
]);

const natezenieOblicz = obliczeniowy('fiz8.prad-i-natezenie.oblicz', (los, poziom, klucz) => {
  const typ = los.wybierz(poziom === 1 ? ['I'] : ['I', 'q', 't', 'min']);
  const I = poziom === 3 ? przez(los.calkowita(2, 40), 10) : Q(los.calkowita(1, 8));
  const t = los.calkowita(2, 60);
  const q = razy(I, t);
  if (typ === 'I') return liczbowe({ klucz: klucz('I', String(q), t), tresc: `Przez przekrój przewodnika w czasie ${jm(t, 's')} przepłynął ładunek ${jm(q, 'C')}. Oblicz natężenie prądu.`, wynik: I, jednostka: 'A', bledy: [razy(q, t), przez(t, q), q], omowienie: `I = q : t = ${l(q)} C : ${t} s = ${l(I)} A.` });
  if (typ === 'q') return liczbowe({ klucz: klucz('q', String(I), t), tresc: `Przez przewodnik płynie prąd o natężeniu ${jm(I, 'A')} przez ${jm(t, 's')}. Jaki ładunek przepłynął?`, wynik: q, jednostka: 'C', bledy: [przez(I, t), przez(t, I), razy(q, 60)], omowienie: `q = I · t = ${l(I)} A · ${t} s = ${l(q)} C.` });
  if (typ === 't') return liczbowe({ klucz: klucz('t', String(q), String(I)), tresc: `W jakim czasie przy natężeniu ${jm(I, 'A')} przepłynie ładunek ${jm(q, 'C')}?`, wynik: t, jednostka: 's', bledy: [razy(q, I), q, t * 60], omowienie: `t = q : I = ${l(q)} C : ${l(I)} A = ${t} s.` });
  const min = los.calkowita(2, 10);
  const q2 = razy(I, min * 60);
  return liczbowe({ klucz: klucz('min', String(I), min), tresc: `Przez ${jm(min, 'min')} płynie prąd o natężeniu ${jm(I, 'A')}. Jaki ładunek przepłynął?`, wynik: q2, jednostka: 'C', bledy: [razy(I, min), razy(I, min * 3600), przez(min * 60, I)], omowienie: `t = ${min * 60} s, q = I · t = ${l(I)} · ${min * 60} = ${l(q2)} C.` });
});

const napieciePojecia = bank('fiz8.napiecie.pojecia', [
  [1, 'Czym jest napięcie elektryczne?', 'Ilością energii potrzebną do przeniesienia jednostkowego ładunku', ['Ilością ładunku przepływającego w sekundzie', 'Oporem przewodnika', 'Liczbą elektronów w przewodzie'], 'U = W : q.'],
  [1, 'Jaka jest jednostka napięcia?', 'wolt (V)', ['amper (A)', 'om (Ω)', 'dżul (J)'], '1 V = 1 J/C.'],
  [1, 'Którym miernikiem mierzy się napięcie?', 'Woltomierzem', ['Amperomierzem', 'Termometrem', 'Stoperem'], 'Woltomierz włącza się równolegle do elementu.'],
  [2, 'Co oznacza napięcie 9 V na baterii?', 'Przeniesienie ładunku 1 C wiąże się z energią 9 J', ['Przez baterię płynie 9 A', 'Bateria ma opór 9 Ω', 'W każdej sekundzie płynie 9 C'], 'To energia na jednostkę ładunku.'],
  [3, 'Jak włączyć woltomierz, by zmierzyć napięcie na żarówce?', 'Równolegle do żarówki', ['Szeregowo przed żarówką', 'Zamiast żarówki', 'Do jednego przewodu w dowolnym miejscu jednym zaciskiem'], 'Woltomierz porównuje oba końce elementu.'],
]);

const napiecieOblicz = obliczeniowy('fiz8.napiecie.oblicz', (los, poziom, klucz) => {
  const typ = los.wybierz(poziom === 1 ? ['W', 'U'] : ['W', 'U', 'q']);
  const U = los.wybierz([2, 3, 4, 5, 6, 9, 12, 24, 230]);
  const q = los.calkowita(2, 40);
  if (typ === 'W') return liczbowe({ klucz: klucz('W', U, q), tresc: `Napięcie wynosi ${jm(U, 'V')}. Jaką energię trzeba na przeniesienie ładunku ${jm(q, 'C')}?`, wynik: U * q, jednostka: 'J', bledy: [przez(U, q), przez(q, U), U + q], omowienie: `W = U · q = ${U} V · ${q} C = ${U * q} J.` });
  if (typ === 'U') return liczbowe({ klucz: klucz('U', U * q, q), tresc: `Na przeniesienie ładunku ${jm(q, 'C')} potrzeba ${jm(U * q, 'J')} energii. Jakie jest napięcie?`, wynik: U, jednostka: 'V', bledy: [U * q * q, q, U * q - q], omowienie: `U = W : q = ${U * q} J : ${q} C = ${U} V.` });
  return liczbowe({ klucz: klucz('q', U * q, U), tresc: `Przy napięciu ${jm(U, 'V')} przeniesiono ładunek, zużywając ${jm(U * q, 'J')} energii. Jaki to ładunek?`, wynik: q, jednostka: 'C', bledy: [U * q * U, U, U * q - U], omowienie: `q = W : U = ${U * q} : ${U} = ${q} C.` });
});

const oporPojecia = bank('fiz8.opor.pojecia', [
  [1, 'Jaka jest jednostka oporu elektrycznego?', 'om (Ω)', ['wolt (V)', 'amper (A)', 'wat (W)'], '1 Ω = 1 V/A.'],
  [1, 'Opór elektryczny to własność przewodnika, która:', 'Utrudnia przepływ prądu', ['Wytwarza prąd', 'Zwiększa napięcie źródła', 'Jest równa masie przewodu'], 'Im większy opór, tym mniejsze natężenie przy tym samym napięciu.'],
  [2, 'Przy stałym oporze napięcie zwiększono 3 razy. Natężenie prądu:', 'Wzrośnie 3 razy', ['Zmaleje 3 razy', 'Nie zmieni się', 'Wzrośnie 9 razy'], 'I = U : R.'],
  [2, 'Jakie przyrządy potrzebne są do wyznaczenia oporu opornika?', 'Woltomierz i amperomierz (lub miernik uniwersalny) oraz źródło napięcia', ['Termometr i stoper', 'Waga i linijka', 'Barometr i siłomierz'], 'R = U : I.'],
  [3, 'Jak włączyć amperomierz i woltomierz, by wyznaczyć opór opornika?', 'Amperomierz szeregowo z opornikiem, woltomierz równolegle do niego', ['Oba szeregowo', 'Oba równolegle do źródła bez opornika', 'Amperomierz równolegle, woltomierz szeregowo'], 'Amperomierz mierzy prąd płynący przez opornik, woltomierz napięcie na nim.'],
]);

const oporOblicz = obliczeniowy('fiz8.opor.oblicz', (los, poziom, klucz) => {
  const typ = los.wybierz(poziom === 1 ? ['R', 'I'] : ['R', 'I', 'U', 'mA']);
  // Napięcie na oporniku nie przekracza 24 V: najpierw prąd, potem opór dobrany do tej granicy.
  const dziesiate = poziom === 1 ? los.calkowita(1, 4) * 10 : los.calkowita(poziom === 2 ? 1 : 2, poziom === 2 ? 20 : 30);
  const I = przez(dziesiate, 10);
  const R = los.calkowita(1, Math.min(200, Math.floor(240 / dziesiate)));
  const U = razy(R, I);
  if (typ === 'R') return liczbowe({ klucz: klucz('R', String(U), String(I)), tresc: `Woltomierz na oporniku pokazuje ${jm(U, 'V')}, a amperomierz ${jm(I, 'A')}. Wyznacz opór opornika.`, wynik: R, jednostka: 'Ω', bledy: [razy(U, I), przez(I, U), U], omowienie: `R = U : I = ${l(U)} V : ${l(I)} A = ${R} Ω.` });
  if (typ === 'I') return liczbowe({ klucz: klucz('I', String(U), R), tresc: `Do opornika o oporze ${jm(R, 'Ω')} przyłożono napięcie ${jm(U, 'V')}. Jakie płynie natężenie prądu?`, wynik: I, jednostka: 'A', bledy: [razy(U, R), przez(R, U), U], omowienie: `I = U : R = ${l(U)} : ${R} = ${l(I)} A.` });
  if (typ === 'U') return liczbowe({ klucz: klucz('U', R, String(I)), tresc: `Przez opornik o oporze ${jm(R, 'Ω')} płynie prąd ${jm(I, 'A')}. Jakie jest na nim napięcie?`, wynik: U, jednostka: 'V', bledy: [przez(R, I), przez(I, R), R], omowienie: `U = R · I = ${R} Ω · ${l(I)} A = ${l(U)} V.` });
  const mA = los.calkowita(2, 19) * 50;
  const Rm = los.calkowita(2, Math.min(200, Math.floor(24000 / mA)));
  const nap = razy(Rm, przez(mA, 1000));
  return liczbowe({ klucz: klucz('mA', Rm, mA), tresc: `Przez opornik ${jm(Rm, 'Ω')} płynie prąd ${jm(mA, 'mA')}. Jakie jest napięcie na oporniku?`, wynik: nap, jednostka: 'V', bledy: [Rm * mA, razy(Rm, przez(mA, 100)), przez(mA, Rm)], omowienie: `${mA} mA = ${l(przez(mA, 1000))} A, więc U = R · I = ${l(nap)} V.` });
});

const obwody = bank('fiz8.obwody.pojecia', [
  [1, 'Do czego służy wyłącznik w obwodzie?', 'Do otwierania i zamykania obwodu', ['Do wytwarzania napięcia', 'Do pomiaru natężenia', 'Do zwiększania ładunku elementarnego'], 'Otwarty wyłącznik przerywa przepływ prądu.'],
  [1, 'Kiedy w obwodzie płynie prąd?', 'Gdy obwód jest zamknięty i zawiera źródło energii', ['Gdy obwód jest przerwany', 'Gdy brak źródła, ale są przewody', 'Gdy żarówka jest odłączona jednym końcem'], 'Potrzebne są źródło i zamknięta droga dla ładunku.'],
  [2, 'Który element w schemacie oznacza źródło napięcia?', 'Dwie równoległe kreski: dłuższa (+) i krótsza (−)', ['Koło z krzyżykiem w środku', 'Prostokąt', 'Koło z literą A'], 'Krzyżyk w kole to żarówka, prostokąt to opornik, A to amperomierz.'],
  [2, 'Który symbol oznacza żarówkę?', 'Koło z krzyżykiem', ['Prostokąt', 'Koło z literą V', 'Przerwa z ukośną kreską'], 'Koło z krzyżykiem to odbiornik świetlny.'],
  [2, 'Który symbol oznacza opornik?', 'Prostokąt wstawiony w przewód', ['Koło z literą A', 'Dwie kreski o różnej długości', 'Koło z krzyżykiem'], 'Prostokąt to typowy symbol opornika.'],
  [2, 'Jak włączamy amperomierz do obwodu?', 'Szeregowo z odbiornikiem', ['Równolegle do źródła', 'Równolegle do odbiornika', 'Jednym zaciskiem, bez przewodów'], 'Cały prąd odbiornika musi przepłynąć przez amperomierz.'],
  [3, 'Żarówka, wyłącznik i bateria są w jednym obwodzie. Po otwarciu wyłącznika:', 'Żarówka gaśnie, bo prąd nie płynie', ['Żarówka świeci jaśniej', 'Żarówka świeci, bo bateria ma napięcie', 'Płynie prąd tylko przez wyłącznik'], 'Przerwa w obwodzie zatrzymuje przepływ.'],
  [1, 'Które elementy są odbiornikami energii elektrycznej?', 'Żarówka, brzęczyk, silnik, grzałka', ['Bateria i zasilacz', 'Tylko przewody', 'Tylko wyłącznik'], 'Odbiorniki zamieniają energię elektryczną na inne formy.'],
  [3, 'Jak odczytać wskazanie miernika z podziałką, gdy zakres 3 A to 30 działek, a wskazówka stoi na 14. działce?', '1,4 A', ['14 A', '0,14 A', '4,2 A'], 'Jedna działka to 3 A : 30 = 0,1 A, więc 14 · 0,1 A = 1,4 A.'],
]);

const mocPojecia = bank('fiz8.praca-i-moc-pradu.pojecia', [
  [1, 'Na tabliczce czajnika napisano 2000 W. Co to oznacza?', 'Moc urządzenia: pobiera 2000 J energii w każdej sekundzie', ['Napięcie 2000 V', 'Opór 2000 Ω', 'Ładunek 2000 C'], 'Moc to energia na jednostkę czasu.'],
  [1, 'Czym jest praca prądu elektrycznego?', 'Energią elektryczną zamienioną na inne formy', ['Ładunkiem w przewodniku', 'Oporem obwodu', 'Długością przewodu'], 'Praca prądu to przekazana energia.'],
  [2, 'Na jakie formy zamienia się energia elektryczna w żarówce?', 'Światło i ciepło', ['Tylko energię potencjalną sprężystości', 'Wyłącznie w masę', 'W ładunek elementarny'], 'Żarówka świeci i się nagrzewa.'],
  [2, 'Która para to odbiornik i główna forma energii użytecznej?', 'Silnik elektryczny – energia mechaniczna', ['Grzałka – energia świetlna użyteczna', 'Głośnik – wyłącznie ciepło użyteczne', 'Żarówka – energia chemiczna'], 'Silnik wykonuje ruch.'],
  [2, 'Które z wymienionych jest źródłem energii elektrycznej?', 'Ogniwo fotowoltaiczne', ['Grzałka', 'Brzęczyk', 'Żarówka'], 'Ogniwo przetwarza światło w energię elektryczną; pozostałe to odbiorniki.'],
  [3, 'Jaka jednostka energii elektrycznej jest używana na rachunkach?', 'kilowatogodzina (kWh)', ['kilowat (kW)', 'wolt na godzinę', 'amperomierz'], '1 kWh to energia pobrana przez 1 kW w 1 godzinę.'],
]);

const mocOblicz = obliczeniowy('fiz8.praca-i-moc-pradu.oblicz', (los, poziom, klucz) => {
  const typ = los.wybierz(poziom === 1 ? ['P', 'W'] : ['P', 'W', 'kWh', 'I']);
  const U = los.wybierz([6, 12, 24, 230]);
  const I = los.calkowita(1, 10);
  if (typ === 'P') return liczbowe({ klucz: klucz('P', U, I), tresc: `Odbiornik pracuje przy napięciu ${jm(U, 'V')}, płynie przez niego prąd ${jm(I, 'A')}. Oblicz moc.`, wynik: U * I, jednostka: 'W', bledy: [przez(U, I), U + I, U * U], omowienie: `P = U · I = ${U} V · ${I} A = ${U * I} W.` });
  if (typ === 'W') {
    const P = los.calkowita(2, 30) * 20;
    const t = los.calkowita(2, 30) * 10;
    return liczbowe({ klucz: klucz('W', P, t), tresc: `Urządzenie o mocy ${jm(P, 'W')} działa przez ${jm(t, 's')}. Jaką pracę wykona prąd?`, wynik: P * t, jednostka: 'J', bledy: [przez(P, t), P + t, przez(t, P)], omowienie: `W = P · t = ${P} W · ${t} s = ${P * t} J.` });
  }
  if (typ === 'kWh') {
    const kW = przez(los.calkowita(2, 30), 10);
    const h = los.calkowita(1, 8);
    const e = razy(kW, h);
    return liczbowe({ klucz: klucz('kWh', String(kW), h), tresc: `Grzejnik o mocy ${jm(kW, 'kW')} pracuje ${jm(h, 'h')}. Ile energii zużyje w kilowatogodzinach?`, wynik: e, jednostka: 'kWh', bledy: [razy(e, 3600), przez(kW, h).mianownik <= 1000n ? przez(kW, h) : razy(e, 10), razy(e, 1000)], omowienie: `E = P · t = ${l(kW)} kW · ${h} h = ${l(e)} kWh.` });
  }
  const P = U * I;
  return liczbowe({ klucz: klucz('I', P, U), tresc: `Odbiornik o mocy ${jm(P, 'W')} jest zasilany napięciem ${jm(U, 'V')}. Jaki prąd pobiera?`, wynik: I, jednostka: 'A', bledy: [P * U, przez(U, P), P], omowienie: `I = P : U = ${P} W : ${U} V = ${I} A.` });
});

const bezpieczenstwo = bank('fiz8.bezpieczenstwo-elektryczne.pojecia', [
  [1, 'Do czego służy bezpiecznik przeciążeniowy w instalacji domowej?', 'Przerywa obwód, gdy natężenie prądu jest zbyt duże', ['Zwiększa napięcie w gniazdku', 'Magazynuje energię elektryczną', 'Mierzy zużytą energię'], 'Chroni przewody przed przegrzaniem i pożarem.'],
  [1, 'Które zachowanie jest niebezpieczne?', 'Dotykanie urządzeń elektrycznych mokrymi rękami', ['Wyłączanie urządzenia przed czyszczeniem', 'Wymiana uszkodzonego kabla przez fachowca', 'Sprawdzanie, czy przewód jest cały'], 'Wilgoć zmniejsza opór skóry i zwiększa ryzyko porażenia.'],
  [2, 'Po włączeniu jednocześnie czajnika, piekarnika i grzejnika wyłączył się bezpiecznik. Dlaczego?', 'Łączne natężenie prądu przekroczyło dopuszczalną wartość', ['Napięcie w sieci wzrosło dwukrotnie', 'Zabrakło ładunków w przewodach', 'Urządzenia nie są odbiornikami'], 'Odbiorniki równolegle pobierają razem większy prąd.'],
  [2, 'Co należy zrobić, gdy przewód ma przetartą izolację?', 'Nie używać go i oddać do naprawy lub wymienić', ['Owinąć papierem i korzystać dalej', 'Zmoczyć, żeby prąd płynął łagodniej', 'Używać tylko w nocy'], 'Odsłonięty przewód może porazić lub spowodować zwarcie.'],
  [3, 'Do czego służy izolacja przewodów?', 'Zapobiega porażeniu i zwarciom', ['Zwiększa natężenie prądu', 'Zmniejsza ładunek elektronów', 'Obniża napięcie do zera'], 'Izolator nie przewodzi prądu poza drut.'],
  [3, 'Co zrobisz, gdy ktoś jest porażony prądem i nadal dotyka przewodu?', 'Najpierw odłączysz zasilanie (nie dotykając poszkodowanego) i wezwiesz pomoc', ['Odciągniesz go gołymi rękami', 'Polejesz wodą', 'Poczekasz, aż sam puści'], 'Ratujący nie może stać się częścią obwodu.'],
]);

export default [elektryzowanie, oddzialywanie, przewodniki, indukcja, ladunekPojecia, ladunekOblicz, pradPojecia, natezenieOblicz, napieciePojecia, napiecieOblicz, oporPojecia, oporOblicz, obwody, mocPojecia, mocOblicz, bezpieczenstwo];
