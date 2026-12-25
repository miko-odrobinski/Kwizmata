// Węglowodory (VIII), pochodne węglowodorów (IX) i substancje o znaczeniu biologicznym (X).

import { bank, zadania, liczbowe, slowne, inne } from './pomoc.js';
import { dolny } from './dane.js';

const C = (n) => (n > 1 ? `C${dolny(n)}` : 'C');
const H = (n) => (n > 1 ? `H${dolny(n)}` : 'H');
export const wzorWeglowodoru = (n, typ) => C(n) + H({ an: 2 * n + 2, en: 2 * n, yn: 2 * n - 2 }[typ]);
const RDZENIE = ['', 'met', 'et', 'prop', 'but', 'pent', 'heks', 'hept', 'okt', 'non', 'dek'];
export const nazwaWeglowodoru = (n, typ) => `${RDZENIE[n]}${typ}`;

// Wzory półstrukturalne C2–C4 (wiązanie wielokrotne przy pierwszym atomie węgla).
const POLSTRUKTURALNE = {
  en: { 2: ['eten', 'CH₂=CH₂'], 3: ['propen', 'CH₂=CH–CH₃'], 4: ['but-1-en', 'CH₂=CH–CH₂–CH₃'] },
  yn: { 2: ['etyn', 'HC≡CH'], 3: ['propyn', 'HC≡C–CH₃'], 4: ['but-1-yn', 'HC≡C–CH₂–CH₃'] },
};

function szereg(id, wymagania, typy, maks) {
  return zadania(id, wymagania, (los, poziom, klucz) => {
    const typ = los.wybierz(typy);
    const min = typ === 'an' ? 1 : 2;
    const n = los.calkowita(min, poziom === 1 ? 4 : maks);
    const wzor = wzorWeglowodoru(n, typ);
    const nazwa = nazwaWeglowodoru(n, typ);
    const grupa = { an: 'alkanów', en: 'alkenów', yn: 'alkinów' }[typ];
    const ogolny = { an: 'CₙH₂ₙ₊₂', en: 'CₙH₂ₙ', yn: 'CₙH₂ₙ₋₂' }[typ];
    const inneWzory = [...['an', 'en', 'yn'].filter((t) => t !== typ).map((t) => wzorWeglowodoru(n, t)), wzorWeglowodoru(n + 1, typ), C(n) + H(n), C(n + 1) + H(2 * n)];
    const q = los.wybierz(['wzor', 'nazwa', 'wodor', ...(typ !== 'an' && poziom > 1 ? ['polstr', 'struktura'] : [])]);
    if (q === 'polstr' || q === 'struktura') {
      const m = los.calkowita(2, 4);
      const [pelna, polstr] = POLSTRUKTURALNE[typ][m];
      const wszystkie = Object.values(POLSTRUKTURALNE).flatMap((s) => Object.values(s));
      const omow = `${pelna}: ${polstr}.`;
      if (q === 'polstr') return slowne(klucz('polstr', typ, m), `Który wzór półstrukturalny ma ${pelna}?`, polstr, inne(los, polstr, [...wszystkie.map((w) => w[1]), 'CH₃–CH₃', 'CH₃–CH₂–CH₃']), omow);
      return slowne(klucz('struktura', typ, m), 'Jak nazywa się węglowodór o wzorze strukturalnym pokazanym na rysunku?', pelna, inne(los, pelna, [...wszystkie.map((w) => w[0]), 'etan', 'propan', 'butan']), omow);
    }
    if (q === 'wodor') return liczbowe({ klucz: klucz('wodor', typ, n), tresc: `Ile atomów wodoru ma cząsteczka ${grupa.replace(/ów$/, 'u')}, w której liczba atomów węgla wynosi ${n}?`, wynik: { an: 2 * n + 2, en: 2 * n, yn: 2 * n - 2 }[typ], bledy: [2 * n + 2, 2 * n, 2 * n - 2, n], omowienie: `Wzór ogólny ${grupa}: ${ogolny}.` });
    if (q === 'nazwa') {
      const inneSzeregi = ['an', 'en', 'yn'].filter((t) => t !== typ && (t === 'an' || n > 1)).map((t) => nazwaWeglowodoru(n, t));
      const sasiedzi = [n - 2, n - 1, n + 1, n + 2, n + 3].filter((m) => m >= min && m < RDZENIE.length).map((m) => nazwaWeglowodoru(m, typ));
      return slowne(klucz('nazwa', typ, n), `Jaka jest nazwa węglowodoru ${wzor} o łańcuchu prostym, należącego do szeregu ${grupa}?`, nazwa, [...inne(los, nazwa, inneSzeregi, 2), ...inne(los, nazwa, sasiedzi, 3)].slice(0, 3),
        `${wzor}: liczba atomów węgla ${n}, szereg ${grupa} – to ${nazwa}.`);
    }
    return slowne(klucz('wzor', typ, n), `Jaki wzór sumaryczny ma ${nazwa}?`, wzor, inne(los, wzor, inneWzory), `${nazwa}: ${n} C, wzór ogólny ${ogolny}, czyli ${wzor}.`);
  });
}
const alkanySzereg = szereg('chem8.alkany.szereg', ['VIII.2'], ['an'], 10);
const nienasyconeSzereg = szereg('chem8.alkeny-i-alkiny.szereg', ['VIII.5'], ['en', 'yn'], 8);

const alkany = bank('chem8.alkany.pojecia', [
  [1, 'Które węglowodory są nasycone?', 'Alkany', ['Alkeny', 'Alkiny', 'Alkeny i alkiny'], 'W alkanach między atomami węgla są tylko wiązania pojedyncze.', 'VIII.1'],
  [1, 'Które węglowodory mają wiązanie potrójne między atomami węgla?', 'Alkiny', ['Alkany', 'Alkeny', 'Alkohole'], 'Przykład: etyn HC≡CH.', 'VIII.1'],
  [1, 'Które węglowodory mają wiązanie podwójne C=C?', 'Alkeny', ['Alkany', 'Alkiny', 'Estry'], 'Przykład: eten CH₂=CH₂.', 'VIII.1'],
  [2, 'Dlaczego alkeny i alkiny nazywa się nienasyconymi?', 'Mają wiązanie wielokrotne i mogą przyłączać kolejne atomy', ['Nie rozpuszczają się w wodzie', 'Nie zawierają wodoru', 'Są mieszaninami'], 'Podczas przyłączania wiązanie wielokrotne pęka częściowo.', 'VIII.1'],
  [2, 'Który wzór półstrukturalny ma propan?', 'CH₃–CH₂–CH₃', ['CH₃–CH=CH₂', 'CH₃–CH₃', 'CH₂=C=CH₂'], 'Propan ma trzy atomy węgla i same wiązania pojedyncze.', 'VIII.2'],
  [2, 'Który wzór półstrukturalny ma butan o łańcuchu prostym?', 'CH₃–CH₂–CH₂–CH₃', ['CH₃–CH₂–CH₃', 'CH₃–CH=CH–CH₃', 'CH₂–CH₄–CH₂–CH₃'], 'Cztery atomy węgla w łańcuchu i 10 atomów wodoru.', 'VIII.2'],
  [3, 'O ile różnią się kolejne alkany w szeregu homologicznym?', 'O grupę CH₂', ['O grupę CH₃', 'O atom węgla', 'O dwie grupy CH₄'], 'CH₄, C₂H₆, C₃H₈ … – każdy kolejny ma o CH₂ więcej.', 'VIII.2'],
  [1, 'W jakim stanie skupienia w temperaturze pokojowej są alkany od metanu do butanu?', 'Gazowym', ['Ciekłym', 'Stałym', 'Ciekłym i stałym'], 'Krótkie łańcuchy przyciągają się słabo.', 'VIII.3'],
  [2, 'Jak zmienia się temperatura wrzenia alkanów wraz z wydłużaniem łańcucha?', 'Rośnie', ['Maleje', 'Nie zmienia się', 'Spada do zera'], 'Większe cząsteczki silniej się przyciągają.', 'VIII.3'],
  [2, 'Co stanie się po wlaniu ciekłego alkanu (np. heksanu) do wody? (pokaz nauczyciela)', 'Utworzy osobną warstwę na powierzchni wody', ['Całkowicie się rozpuści', 'Opadnie na dno', 'Zamieni wodę w gaz'], 'Alkany nie rozpuszczają się w wodzie i mają mniejszą gęstość.', 'VIII.3'],
  [3, 'Który alkan ma najwyższą temperaturę wrzenia?', 'C₈H₁₈', ['CH₄', 'C₂H₆', 'C₄H₁₀'], 'Najdłuższy łańcuch to najwyższa temperatura wrzenia.', 'VIII.3'],
  [2, 'Temperatury wrzenia: pentan 36 °C, heksan 69 °C, heptan 98 °C. Który wniosek wynika z tych danych?', 'Im dłuższy łańcuch alkanu, tym wyższa temperatura wrzenia', ['Im dłuższy łańcuch, tym niższa temperatura wrzenia', 'Wszystkie te alkany są gazami w 20 °C', 'Heptan wrze w niższej temperaturze niż woda zamarza'], 'Z każdym atomem węgla temperatura wrzenia rośnie.', 'VIII.3'],
  [2, 'Nad płomieniem metanu (pokaz) trzymano zimną, suchą zlewkę: pojawiły się krople. Potem dolana do niej woda wapienna zmętniała. Jaki wniosek?', 'Produktami spalania są woda i tlenek węgla(IV)', ['Produktami są wodór i tlen', 'Powstała tylko sadza', 'Metan skroplił się bez spalania'], 'Krople to skroplona para wodna, a zmętnienie wykrywa CO₂.', 'VIII.4'],
  [1, 'Co powstaje przy całkowitym spalaniu alkanów?', 'Tlenek węgla(IV) i woda', ['Wodór i tlen', 'Tylko sadza', 'Sól i woda'], 'Potrzebny jest duży dostęp tlenu.', 'VIII.4'],
  [2, 'Które produkty świadczą o niecałkowitym spalaniu przy małym dostępie tlenu?', 'Tlenek węgla(II) lub sadza i woda', ['Tylko CO₂ i woda', 'Azot i woda', 'Wodór i hel'], 'Czad i sadza powstają, gdy brakuje tlenu.', 'VIII.4'],
  [2, 'Które równanie opisuje spalanie metanu przy ograniczonym dostępie tlenu do tlenku węgla(II)?', '2CH₄ + 3O₂ → 2CO + 4H₂O', ['CH₄ + 2O₂ → CO₂ + 2H₂O', 'CH₄ + O₂ → CO + H₄O', '2CH₄ + 2O₂ → 2CO + 4H₂'], 'Bilans: 2 C, 8 H, 6 O po obu stronach.', 'VIII.4'],
  [3, 'Które równanie opisuje spalanie metanu z wydzieleniem sadzy?', 'CH₄ + O₂ → C + 2H₂O', ['CH₄ + 2O₂ → CO₂ + 2H₂O', 'CH₄ → C + H₄', 'CH₄ + O₂ → C₂ + H₂O'], 'Przy bardzo małym dostępie tlenu powstaje węgiel.', 'VIII.4'],
  [1, 'Gdzie wykorzystuje się propan i butan?', 'Jako gaz w butlach i autogaz LPG', ['Jako gaz do oddychania', 'Jako nawóz', 'Jako środek gaśniczy'], 'Są łatwopalnymi paliwami.', 'VIII.4'],
]);

const nienasycone = bank('chem8.eten-i-etyn.pojecia', [
  [1, 'Jaki wzór ma eten?', 'C₂H₄', ['C₂H₆', 'C₂H₂', 'CH₄'], 'Eten to najprostszy alken.', 'VIII.6'],
  [1, 'Do czego stosuje się etyn (acetylen)?', 'Do spawania i cięcia metali', ['Do gaszenia pożarów', 'Do słodzenia', 'Do napełniania balonów dla dzieci'], 'Płomień acetylenowo-tlenowy ma bardzo wysoką temperaturę.', 'VIII.6'],
  [2, 'Co dzieje się z wodą bromową po przepuszczeniu etenu? (pokaz nauczyciela pod wyciągiem)', 'Odbarwia się', ['Robi się niebieska', 'Mętnieje od CaCO₃', 'Nie zmienia się'], 'Eten przyłącza brom do wiązania podwójnego.', 'VIII.6'],
  [2, 'Które równanie opisuje przyłączenie bromu do etenu?', 'C₂H₄ + Br₂ → C₂H₄Br₂', ['C₂H₄ + Br₂ → C₂H₃Br + HBr₂', 'C₂H₄ + 2Br → C₂Br₂ + H₄', 'C₂H₆ + Br₂ → C₂H₆Br₂'], 'Powstaje 1,2-dibromoetan.', 'VIII.6'],
  [3, 'Które równanie opisuje całkowite przyłączenie bromu do etynu?', 'C₂H₂ + 2Br₂ → C₂H₂Br₄', ['C₂H₂ + Br₂ → C₂Br₂ + H₂', 'C₂H₂ + 4Br₂ → C₂Br₈ + H₂', 'C₂H₄ + 2Br₂ → C₂H₄Br₄'], 'Wiązanie potrójne przyłącza dwie cząsteczki bromu.', 'VIII.6'],
  [3, 'Które równanie opisuje całkowite spalanie etenu?', 'C₂H₄ + 3O₂ → 2CO₂ + 2H₂O', ['C₂H₄ + 2O₂ → 2CO₂ + 2H₂', 'C₂H₄ + O₂ → 2CO + 2H₂O', 'C₂H₄ + 3O₂ → CO₂ + 4H₂O'], 'Bilans: 2 C, 4 H, 6 O.', 'VIII.6'],
  [1, 'Jaki polimer powstaje z etenu?', 'Polietylen', ['Celuloza', 'Skrobia', 'Białko'], 'Wiele cząsteczek etenu łączy się w długi łańcuch.', 'VIII.7'],
  [2, 'Który zapis przedstawia polimeryzację etenu?', 'n CH₂=CH₂ → (–CH₂–CH₂–)ₙ', ['n CH₄ → (CH₄)ₙ', 'CH₂=CH₂ + H₂O → polietylen', 'n CH₂=CH₂ → n CH₃–CH₃'], 'Wiązanie podwójne „otwiera się” i łączy cząsteczki.', 'VIII.7'],
  [2, 'Do czego używa się polietylenu?', 'Do produkcji folii, butelek i pojemników', ['Jako paliwa płynnego w samochodach', 'Jako przyprawy', 'Do odkwaszania gleby'], 'Jest lekki, odporny chemicznie i łatwy w formowaniu.', 'VIII.7'],
  [3, 'Dlaczego polietylen należy segregować?', 'Rozkłada się w środowisku bardzo długo i można go przetworzyć', ['Rozpuszcza się w deszczu w ciągu dnia', 'Jest pierwiastkiem promieniotwórczym', 'Zamienia się sam w tlen'], 'Recykling ogranicza ilość odpadów.', 'VIII.7'],
  [1, 'Jak odróżnić alkan od alkenu w doświadczeniu?', 'Alken odbarwia wodę bromową, alkan w tych warunkach nie', ['Alkan odbarwia wodę bromową, a alken nie', 'Tylko alken się pali', 'Alken zawsze jest ciałem stałym'], 'To reakcja charakterystyczna dla wiązań wielokrotnych (wykonuje nauczyciel).', 'VIII.8'],
  [2, 'Do dwóch probówek z wodą bromową wprowadzono gazy X i Y. Tylko X odbarwił roztwór. Co można o nim powiedzieć?', 'X jest węglowodorem nienasyconym', ['X jest alkanem', 'X to azot', 'Y jest nienasycony'], 'Przyłączanie bromu usuwa brunatne zabarwienie.', 'VIII.8'],
  [2, 'W pokazie eten palił się świecącym płomieniem, a etyn płomieniem mocno kopcącym. Co najlepiej wyjaśnia więcej sadzy u etynu?', 'Etyn ma większy udział węgla w cząsteczce', ['Etyn nie zawiera węgla', 'Eten jest niepalny', 'Sadza to skroplona woda'], 'C₂H₂ ma na 2 atomy węgla tylko 2 atomy wodoru, więc przy spalaniu w powietrzu łatwiej zostaje węgiel.', 'VIII.6'],
  [3, 'Który odczynnik, obok wody bromowej, pozwala wykryć wiązania wielokrotne (w szkolnym doświadczeniu)?', 'Rozcieńczony roztwór manganianu(VII) potasu (odbarwia się lub zmienia barwę)', ['Woda wapienna', 'Roztwór jodu dla skrobi', 'Fenoloftaleina'], 'Związki nienasycone reagują z KMnO₄, a fioletowa barwa zanika.', 'VIII.8'],
]);

const zrodla = bank('chem8.zrodla-weglowodorow.pojecia', [
  [1, 'Które surowce są naturalnym źródłem węglowodorów?', 'Ropa naftowa i gaz ziemny', ['Piasek i sól', 'Woda morska i powietrze', 'Ruda żelaza'], 'To paliwa kopalne.', 'VIII.9'],
  [1, 'Który gaz jest głównym składnikiem gazu ziemnego?', 'Metan', ['Butan', 'Tlen', 'Dwutlenek węgla'], 'Gaz ziemny to w przeważającej części CH₄.', 'VIII.9'],
  [1, 'Jak rozdziela się ropę naftową na frakcje?', 'Przez destylację frakcyjną', ['Przez sączenie', 'Magnesem', 'Przez krystalizację soli'], 'Frakcje różnią się temperaturami wrzenia.', 'VIII.9'],
  [2, 'Który produkt destylacji ropy naftowej jest paliwem lotniczym?', 'Nafta', ['Asfalt', 'Parafina w świecach', 'Smar'], 'Kerozyna (nafta lotnicza) napędza silniki odrzutowe.', 'VIII.9'],
  [2, 'Który produkt przeróbki ropy stosuje się do budowy dróg?', 'Asfalt', ['Benzyna', 'Nafta', 'Gaz płynny'], 'Asfalt to najcięższa pozostałość.', 'VIII.9'],
  [2, 'Jaki wpływ na klimat ma spalanie paliw kopalnych?', 'Wprowadza do atmosfery CO₂ i nasila ocieplenie', ['Usuwa CO₂ z atmosfery', 'Nie wytwarza żadnych gazów', 'Odbudowuje warstwę ozonową'], 'Spalanie węglowodorów daje CO₂, gaz cieplarniany.', 'VIII.9'],
  [3, 'Które rozwiązanie zmniejsza emisję CO₂ z paliw kopalnych?', 'Energia ze słońca i wiatru oraz oszczędzanie energii', ['Spalanie większej ilości węgla', 'Wycinanie lasów', 'Dłuższa praca silnika na postoju'], 'Mniej spalonych paliw to mniej CO₂.', 'VIII.9'],
  [3, 'Dlaczego ropa i węgiel są zasobami nieodnawialnymi?', 'Powstawały przez miliony lat i zużywamy je dużo szybciej', ['Nie da się ich spalić', 'Powstają w ciągu jednego roku', 'Są produkowane z powietrza w fabrykach bez energii'], 'Ich zasoby w skali życia człowieka się nie odnawiają.', 'VIII.9'],
]);

// ---------- pochodne węglowodorów ----------
export const ALKOHOLE = Object.freeze([
  ['metanol', 'CH₃OH'], ['etanol', 'C₂H₅OH'], ['propan-1-ol', 'C₃H₇OH'], ['butan-1-ol', 'C₄H₉OH'],
]);
export const KWASY_KARBOKSYLOWE = Object.freeze([
  ['kwas metanowy', 'kwas mrówkowy', 'HCOOH'], ['kwas etanowy', 'kwas octowy', 'CH₃COOH'],
  ['kwas propanowy', 'kwas propionowy', 'C₂H₅COOH'], ['kwas butanowy', 'kwas masłowy', 'C₃H₇COOH'],
]);
// [kwas, alkohol, ester systematycznie, ester zwyczajowo, wzór]
export const ESTRY = Object.freeze([
  ['HCOOH', 'CH₃OH', 'metanian metylu', 'mrówczan metylu', 'HCOOCH₃'], ['HCOOH', 'C₂H₅OH', 'metanian etylu', 'mrówczan etylu', 'HCOOC₂H₅'],
  ['CH₃COOH', 'CH₃OH', 'etanian metylu', 'octan metylu', 'CH₃COOCH₃'], ['CH₃COOH', 'C₂H₅OH', 'etanian etylu', 'octan etylu', 'CH₃COOC₂H₅'],
]);

const alkoholeZad = zadania('chem8.alkohole.wzory', ['IX.1'], (los, poziom, klucz) => {
  const i = los.calkowita(0, 3);
  const [nazwa, wzor] = ALKOHOLE[i];
  const q = los.wybierz(['nazwa', 'wzor', ...(poziom > 1 ? ['polstr', 'struktura'] : [])]);
  const omow = `${nazwa}: ${wzor}. Grupa funkcyjna alkoholi to –OH.`;
  if (q === 'nazwa') return slowne(klucz('nazwa', i), `Jaka jest nazwa systematyczna alkoholu ${wzor} o łańcuchu prostym (grupa OH na końcu)?`, nazwa, inne(los, nazwa, ALKOHOLE.map((a) => a[0])), omow);
  const polstr = ['CH₃–OH', 'CH₃–CH₂–OH', 'CH₃–CH₂–CH₂–OH', 'CH₃–CH₂–CH₂–CH₂–OH'];
  if (q === 'struktura') return slowne(klucz('struktura', 'ol', i + 1), 'Jak nazywa się alkohol o wzorze strukturalnym pokazanym na rysunku?', nazwa, inne(los, nazwa, ALKOHOLE.map((a) => a[0])), omow);
  if (q === 'polstr') return slowne(klucz('polstr', i), `Który wzór półstrukturalny ma ${nazwa}?`, polstr[i], inne(los, polstr[i], [...polstr, 'CH₃–COOH']), omow);
  return slowne(klucz('wzor', i), `Jaki wzór sumaryczny (grupowy) ma ${nazwa}?`, wzor, inne(los, wzor, [...ALKOHOLE.map((a) => a[1]), 'CH₃COOH', 'C₂H₆', 'C₃H₅(OH)₃']), omow);
});

const alkohole = bank('chem8.alkohole.pojecia', [
  [1, 'Która grupa funkcyjna występuje w alkoholach?', '–OH (hydroksylowa)', ['–COOH (karboksylowa)', '–NH₂ (aminowa)', '–COO– (estrowa)'], 'Alkohole to pochodne węglowodorów z grupą –OH.', 'IX.1'],
  [2, 'Który alkohol jest polihydroksylowy?', 'Glicerol', ['Metanol', 'Etanol', 'Butan-1-ol'], 'Glicerol ma trzy grupy –OH.', 'IX.1'],
  [1, 'Który alkohol jest silnie trujący i może powodować ślepotę oraz śmierć?', 'Metanol', ['Glicerol', 'Woda', 'Skrobia'], 'Metanol jest groźny nawet w małej ilości; nie wolno go pić.', 'IX.2'],
  [1, 'Jaki wpływ na organizm ma etanol?', 'Działa na układ nerwowy, uszkadza wątrobę i uzależnia', ['Poprawia refleks', 'Jest witaminą', 'Nie ma żadnego wpływu'], 'Alkohol etylowy jest substancją szkodliwą, szczególnie dla młodych ludzi.', 'IX.2'],
  [2, 'Które właściwości ma etanol?', 'Bezbarwna ciecz o charakterystycznym zapachu, mieszająca się z wodą, łatwopalna', ['Biały osad nierozpuszczalny w wodzie', 'Niepalny gaz', 'Ciecz o odczynie silnie kwasowym'], 'Roztwór etanolu ma odczyn obojętny.', 'IX.2'],
  [2, 'Które równanie opisuje całkowite spalanie etanolu?', 'C₂H₅OH + 3O₂ → 2CO₂ + 3H₂O', ['C₂H₅OH + O₂ → 2CO₂ + H₂', 'C₂H₅OH + 2O₂ → 2CO₂ + 3H₂O', 'C₂H₅OH + 3O₂ → CO₂ + 6H₂O'], 'Bilans: 2 C, 6 H, 7 O.', 'IX.2'],
  [2, 'Które równanie opisuje całkowite spalanie metanolu?', '2CH₃OH + 3O₂ → 2CO₂ + 4H₂O', ['CH₃OH + O₂ → CO₂ + H₂O', '2CH₃OH + O₂ → 2CO₂ + 4H₂', 'CH₃OH + 3O₂ → CO₂ + 2H₂O'], 'Bilans: 2 C, 8 H, 8 O.', 'IX.2'],
  [3, 'Do czego stosuje się etanol?', 'Jako rozpuszczalnik, środek dezynfekujący i dodatek do paliw', ['Jako nawóz wapniowy', 'Jako materiał budowlany', 'Do produkcji szkła'], 'Etanol rozpuszcza wiele związków i niszczy drobnoustroje.', 'IX.2'],
  [1, 'Jaki wzór półstrukturalny ma glicerol (propano-1,2,3-triol)?', 'CH₂OH–CHOH–CH₂OH', ['CH₃–CH₂–CH₂OH', 'CH₂OH–CH₂OH', 'CH₃–CHOH–CH₃'], 'Sumarycznie C₃H₅(OH)₃.', 'IX.3'],
  [2, 'Które właściwości fizyczne ma glicerol?', 'Gęsta, bezbarwna ciecz mieszająca się z wodą, higroskopijna', ['Lekki gaz', 'Czarny proszek', 'Ciecz niemieszająca się z wodą'], 'Glicerol pochłania wilgoć.', 'IX.3'],
  [2, 'Otwartą zlewkę z glicerolem zostawiono na tydzień: masa wzrosła z 50 g do 53 g. Jaką właściwość to pokazuje?', 'Higroskopijność – pochłanianie pary wodnej z powietrza', ['Lotność – szybkie parowanie', 'Palność', 'Brak mieszania z wodą'], 'Przyrost masy to woda pobrana z powietrza.', 'IX.3'],
  [2, 'Do czego używa się glicerolu?', 'Do kosmetyków nawilżających i leków', ['Jako paliwa lotniczego', 'Do wypełniania gaśnic', 'Jako nawozu azotowego'], 'Higroskopijność sprawia, że nawilża skórę.', 'IX.3'],
]);

const kwasyZad = zadania('chem8.kwasy-karboksylowe.wzory', ['IX.4'], (los, poziom, klucz) => {
  const i = los.calkowita(0, 3);
  const [sys, zw, wzor] = KWASY_KARBOKSYLOWE[i];
  const q = los.wybierz(['sys', 'zw', 'wzor', 'wzorzw', ...(poziom > 1 ? ['polstr', 'struktura'] : [])]);
  const omow = `${wzor} to ${sys} (${zw}).`;
  const lista = (k) => KWASY_KARBOKSYLOWE.map((x) => x[k]);
  const polstr = ['HCOOH', 'CH₃–COOH', 'CH₃–CH₂–COOH', 'CH₃–CH₂–CH₂–COOH'];
  if (q === 'polstr') return slowne(klucz('polstr', i), `Który wzór półstrukturalny ma ${sys}?`, polstr[i], inne(los, polstr[i], [...polstr, 'CH₃–CH₂–OH']), `${omow} Wzór półstrukturalny: ${polstr[i]}.`);
  if (q === 'struktura') return slowne(klucz('struktura', 'kwas', i + 1), 'Jak nazywa się kwas o wzorze strukturalnym pokazanym na rysunku?', sys, inne(los, sys, lista(0)), omow);
  if (q === 'sys') return slowne(klucz('sys', i), `Jaka jest nazwa systematyczna kwasu ${wzor}?`, sys, inne(los, sys, lista(0)), omow);
  if (q === 'zw') return slowne(klucz('zw', i), `Jaka jest nazwa zwyczajowa związku ${sys}?`, zw, inne(los, zw, [...lista(1), 'kwas solny']), omow);
  if (q === 'wzor') return slowne(klucz('wzor', i), `Jaki wzór ma ${sys}?`, wzor, inne(los, wzor, [...lista(2), 'C₂H₅OH', 'H₂CO₃']), omow);
  return slowne(klucz('wzorzw', i), `Jaki wzór ma ${zw}?`, wzor, inne(los, wzor, [...lista(2), 'CH₃OH', 'H₂CO₃']), omow);
});

const kwasyKarb = bank('chem8.kwasy-karboksylowe.pojecia', [
  [1, 'Która grupa funkcyjna występuje w kwasach karboksylowych?', '–COOH', ['–CHO (aldehydowa)', '–NH₂', '–CHOH–'], 'Grupa karboksylowa to –COOH.', 'IX.4'],
  [1, 'Który kwas występuje w soku z cytryny?', 'Cytrynowy', ['Mrówkowy', 'Masłowy', 'Siarkowy(VI)'], 'Kwas cytrynowy nadaje cytrynom kwaśny smak.', 'IX.4'],
  [2, 'Który kwas występuje w jadzie mrówek i parzydełkach pokrzywy (włoskach)?', 'Mrówkowy', ['Cytrynowy', 'Szczawiowy', 'Octowy'], 'Kwas metanowy nazywa się mrówkowym.', 'IX.4'],
  [2, 'Który kwas występuje w szczawiu i rabarbarze?', 'Szczawiowy', ['Masłowy', 'Solny', 'Mrówkowy'], 'Kwas szczawiowy wiąże wapń, więc nie należy jeść dużych ilości.', 'IX.4'],
  [1, 'Jakie są właściwości kwasu octowego?', 'Ciecz o ostrym zapachu, mieszająca się z wodą', ['Czarny gaz', 'Ciało stałe nierozpuszczalne w wodzie', 'Bezwonny gaz szlachetny'], 'Ocet to kilkuprocentowy roztwór kwasu octowego.', 'IX.5'],
  [1, 'Jaki odczyn ma wodny roztwór kwasu octowego?', 'Kwasowy', ['Zasadowy', 'Obojętny', 'Nie ma odczynu'], 'Kwas częściowo dysocjuje.', 'IX.5'],
  [2, 'Które równanie opisuje dysocjację kwasu octowego?', 'CH₃COOH → CH₃COO⁻ + H⁺', ['CH₃COOH → CH₃⁺ + COOH⁻', 'CH₃COOH → CH₃CO⁺ + OH⁻', 'CH₃COOH → C₂O₂⁴⁻ + 4H⁺'], 'Odszczepia się atom wodoru z grupy –COOH jako H⁺.', 'IX.5'],
  [2, 'Które równanie opisuje reakcję kwasu octowego z wodorotlenkiem sodu?', 'CH₃COOH + NaOH → CH₃COONa + H₂O', ['CH₃COOH + NaOH → CH₃Na + H₂CO₃', 'CH₃COOH + 2NaOH → CH₃COONa₂ + H₂O', 'CH₃COOH + NaOH → CH₃COOH₂Na + O'], 'To zobojętnianie; powstaje octan sodu.', 'IX.5'],
  [3, 'Które równanie opisuje reakcję kwasu octowego z magnezem?', '2CH₃COOH + Mg → (CH₃COO)₂Mg + H₂', ['CH₃COOH + Mg → CH₃COOMg + H', '2CH₃COOH + Mg → (CH₃COO)₂Mg + H₂O', 'CH₃COOH + Mg → CH₃Mg + CO₂ + H'], 'Magnez jest dwuwartościowy, więc łączy się z dwiema resztami.', 'IX.5'],
  [3, 'Które równanie opisuje reakcję kwasu octowego z tlenkiem miedzi(II)?', '2CH₃COOH + CuO → (CH₃COO)₂Cu + H₂O', ['CH₃COOH + CuO → CH₃COOCu + OH', '2CH₃COOH + CuO → (CH₃COO)₂Cu + H₂', 'CH₃COOH + CuO → CuCH₄ + CO₃'], 'Z tlenkiem metalu kwas daje sól i wodę.', 'IX.5'],
]);

const estryZad = zadania('chem8.estry.zadania', ['IX.6'], (los, poziom, klucz) => {
  const i = los.calkowita(0, ESTRY.length - 1);
  const [kwas, alk, sys, zw, wzor] = ESTRY[i];
  const q = los.wybierz(poziom === 1 ? ['nazwa', 'zw'] : ['nazwa', 'zw', 'wzor', 'rown', 'substraty']);
  const rownanie = `${kwas} + ${alk} → ${wzor} + H₂O`;
  const omow = `${rownanie}; powstaje ${sys} (${zw}).`;
  if (q === 'nazwa') return slowne(klucz('nazwa', i), `Jaka jest nazwa systematyczna estru z reakcji ${kwas} z ${alk}?`, sys, inne(los, sys, ESTRY.map((e) => e[2])), omow);
  if (q === 'zw') return slowne(klucz('zw', i), `Jaka jest nazwa zwyczajowa estru ${sys}?`, zw, inne(los, zw, ESTRY.map((e) => e[3])), omow);
  if (q === 'wzor') return slowne(klucz('wzor', i), `Jaki wzór ma ${sys}?`, wzor, inne(los, wzor, ESTRY.map((e) => e[4])), omow);
  if (q === 'substraty') return slowne(klucz('substraty', i), `Z jakich substratów otrzymamy ${sys}?`, `${kwas} i ${alk}`, inne(los, `${kwas} i ${alk}`, ESTRY.map((e) => `${e[0]} i ${e[1]}`)), omow);
  return slowne(klucz('rown', i), `Które równanie opisuje otrzymywanie estru: ${sys} (w obecności stężonego H₂SO₄)?`, rownanie,
    inne(los, rownanie, [...ESTRY.map((e) => `${e[0]} + ${e[1]} → ${e[4]} + H₂O`), `${kwas} + ${alk} → ${wzor} + H₂`]), omow);
});

const estry = bank('chem8.estry.pojecia', [
  [1, 'Jak nazywa się reakcja kwasu karboksylowego z alkoholem, w której powstaje ester?', 'Estryfikacja', ['Polimeryzacja', 'Zobojętnianie', 'Fermentacja'], 'Produktami są ester i woda.', 'IX.6'],
  [1, 'Jaka właściwość wielu estrów decyduje o ich użyciu w przemyśle spożywczym i kosmetycznym?', 'Przyjemny, owocowy lub kwiatowy zapach', ['Silna żrącość', 'Promieniotwórczość', 'Bardzo duża twardość'], 'Estry stosuje się jako aromaty i rozpuszczalniki.', 'IX.6'],
  [2, 'Jaką rolę pełni stężony kwas siarkowy(VI) przy estryfikacji?', 'Katalizatora i środka wiążącego wodę', ['Paliwa', 'Barwnika', 'Jedynego substratu'], 'Przyspiesza reakcję; doświadczenie z ogrzewaniem w łaźni wodnej wykonuje nauczyciel.', 'IX.6'],
  [2, 'Po reakcji alkoholu z kwasem octowym mieszaninę wlano do wody: na powierzchni pojawiła się warstwa o zapachu owocowym. Co powstało?', 'Ester', ['Sól metalu', 'Wodorotlenek', 'Alkan gazowy'], 'Wiele estrów słabo rozpuszcza się w wodzie i ma charakterystyczny zapach.', 'IX.6'],
  [3, 'Która grupa atomów jest charakterystyczna dla estrów?', '–COO–', ['–OH', '–NH₂', '–CH₂–CH₂–'], 'Powstaje po odłączeniu wody z grupy –COOH i –OH.', 'IX.6'],
]);

// ---------- substancje o znaczeniu biologicznym ----------
export const TLUSZCZOWE = Object.freeze([
  ['kwas palmitynowy', 'C₁₅H₃₁COOH', 'nasycony'], ['kwas stearynowy', 'C₁₇H₃₅COOH', 'nasycony'], ['kwas oleinowy', 'C₁₇H₃₃COOH', 'nienasycony'],
]);
const tluszczoweZad = zadania('chem8.kwasy-tluszczowe.wzory', ['X.1'], (los, poziom, klucz) => {
  const i = los.calkowita(0, 2);
  const [nazwa, wzor, typ] = TLUSZCZOWE[i];
  const q = los.wybierz(['wzor', 'nazwa', 'typ']);
  const omow = `${nazwa}: ${wzor}, kwas ${typ}.`;
  if (q === 'wzor') return slowne(klucz('wzor', i), `Jaki wzór ma ${nazwa}?`, wzor, inne(los, wzor, [...TLUSZCZOWE.map((t) => t[1]), 'CH₃COOH', 'C₁₇H₃₁COOH']), omow);
  if (q === 'nazwa') return slowne(klucz('nazwa', i), `Jaka jest nazwa kwasu ${wzor}?`, nazwa, inne(los, nazwa, [...TLUSZCZOWE.map((t) => t[0]), 'kwas octowy', 'kwas masłowy']), omow);
  return slowne(klucz('typ', i), `Czy ${nazwa} (${wzor}) jest nasycony?`, typ === 'nasycony' ? 'Tak, ma tylko pojedyncze wiązania C–C' : 'Nie, ma wiązanie podwójne C=C',
    [typ === 'nasycony' ? 'Nie, ma wiązanie podwójne C=C' : 'Tak, ma tylko pojedyncze wiązania C–C', 'Nie, ma wiązanie potrójne C≡C', 'Nie jest kwasem karboksylowym'], omow);
});

const tluszcze = bank('chem8.tluszcze.pojecia', [
  [1, 'Czym chemicznie są tłuszcze?', 'Estrami glicerolu i kwasów tłuszczowych', ['Solami kwasów nieorganicznych', 'Polimerami aminokwasów', 'Cukrami prostymi'], 'Cząsteczka tłuszczu powstaje z glicerolu i trzech reszt kwasowych.', 'X.3'],
  [1, 'Który tłuszcz jest zwykle ciekły w temperaturze pokojowej?', 'Olej roślinny', ['Smalec', 'Łój wołowy', 'Masło kakaowe'], 'Oleje mają więcej reszt nienasyconych.', 'X.3'],
  [1, 'Który tłuszcz jest pochodzenia zwierzęcego?', 'Smalec', ['Oliwa', 'Olej rzepakowy', 'Olej lniany'], 'Smalec otrzymuje się z tkanki tłuszczowej świń.', 'X.3'],
  [2, 'Jaką funkcję pełnią tłuszcze w organizmie?', 'Są zapasem energii i rozpuszczają witaminy A, D, E, K', ['Są głównym budulcem kości', 'Przenoszą informację genetyczną', 'Nie dostarczają energii'], 'Tłuszcze są też izolacją cieplną.', 'X.3'],
  [2, 'Jak odróżnić olej roślinny od tłuszczu nasyconego w doświadczeniu (pokaz)?', 'Olej odbarwia wodę bromową, tłuszcz nasycony praktycznie nie', ['Tłuszcz nasycony odbarwia wodę bromową natychmiast, olej nie', 'Obie próbki odbarwiają ją tak samo szybko', 'Tylko olej się topi'], 'Wiązania podwójne w oleju przyłączają brom.', 'X.3'],
  [2, 'Który kwas tłuszczowy można odróżnić od stearynowego, używając wody bromowej?', 'Oleinowy', ['Palmitynowy', 'Octowy', 'Żaden'], 'Kwas oleinowy ma wiązanie podwójne.', 'X.2'],
  [1, 'Czy kwasy tłuszczowe palmitynowy i stearynowy rozpuszczają się dobrze w wodzie?', 'Nie, są praktycznie nierozpuszczalne', ['Tak, jak cukier', 'Tak, ale tylko w zimnej', 'Tworzą z wodą gaz'], 'Długi łańcuch węglowy nie lubi wody.', 'X.2'],
  [2, 'W jakim stanie skupienia w temperaturze pokojowej jest kwas stearynowy?', 'Stałym', ['Gazowym', 'Ciekłym', 'Nie ma stanu skupienia'], 'To białe ciało stałe; oleinowy jest oleistą cieczą.', 'X.2'],
  [3, 'Do próbek kwasu stearynowego i oleinowego w rozpuszczalniku dodano wodę bromową. Który wynik jest poprawny?', 'Odbarwienie w próbce kwasu oleinowego', ['Odbarwienie w próbce kwasu stearynowego', 'Obie próbki się nie zmieniają', 'W obu powstaje niebieski osad'], 'Doświadczenie z bromem wykonuje nauczyciel pod wyciągiem.', 'X.2'],
  [3, 'Jak otrzymuje się mydło?', 'W reakcji tłuszczu z zasadą sodową lub potasową', ['Przez destylację ropy bez reagentów', 'Przez rozpuszczenie cukru w wodzie', 'Przez spalenie glicerolu'], 'Powstają sole kwasów tłuszczowych i glicerol.', 'X.3'],
]);

const bialka = bank('chem8.aminokwasy-i-bialka.pojecia', [
  [1, 'Jaki wzór ma glicyna (kwas aminooctowy)?', 'NH₂–CH₂–COOH', ['CH₃–COOH', 'NH₂–CH₃', 'CH₂OH–CH₂–OH'], 'Glicyna ma grupę aminową –NH₂ i karboksylową –COOH.', 'X.4'],
  [2, 'Jakie grupy funkcyjne ma każdy aminokwas?', '–NH₂ i –COOH', ['–OH i –CHO', '–COO– i –OH', 'tylko –CH₃'], 'Dlatego aminokwasy mogą się łączyć ze sobą.', 'X.4'],
  [2, 'Które równanie opisuje kondensację dwóch cząsteczek glicyny?', '2NH₂CH₂COOH → NH₂CH₂CONHCH₂COOH + H₂O', ['2NH₂CH₂COOH → NH₂CH₂COOCH₂COOH + NH₃', '2NH₂CH₂COOH → (NH₂CH₂COOH)₂', 'NH₂CH₂COOH + H₂O → NH₂CH₂COOH₃O'], 'Powstaje dipeptyd z wiązaniem peptydowym –CO–NH– i woda.', 'X.4'],
  [3, 'Jak nazywa się wiązanie –CO–NH– łączące reszty aminokwasów?', 'Peptydowe', ['Estrowe', 'Jonowe', 'Wodorotlenowe'], 'Łańcuchy z wieloma takimi wiązaniami tworzą białka.', 'X.4'],
  [1, 'Które pierwiastki wchodzą w skład wszystkich białek?', 'Węgiel, wodór, tlen i azot', ['Tylko węgiel i wodór', 'Sód i chlor', 'Żelazo i krzem'], 'Często także siarka, czasem fosfor.', 'X.5'],
  [1, 'Z czego zbudowane są białka?', 'Z reszt aminokwasów', ['Z cząsteczek glukozy', 'Z glicerolu i kwasów tłuszczowych', 'Z jonów soli'], 'Białka to polimery aminokwasów.', 'X.5'],
  [2, 'Który produkt jest dobrym źródłem białka?', 'Jajko', ['Cukier', 'Olej', 'Sól'], 'Jaja, mięso i rośliny strączkowe zawierają dużo białka.', 'X.5'],
  [2, 'Co dzieje się z białkiem jaja po ogrzaniu?', 'Ulega denaturacji – ścina się nieodwracalnie', ['Rozpuszcza się w wodzie jeszcze lepiej', 'Zamienia się w skrobię', 'Nic się nie dzieje'], 'Wysoka temperatura niszczy budowę białka.', 'X.6'],
  [2, 'Który czynnik powoduje koagulację białka, którą można odwrócić przez dodanie wody?', 'Roztwór chlorku sodu (w dużym stężeniu)', ['Sole metali ciężkich, np. CuSO₄', 'Stężony etanol', 'Silny kwas'], 'Wysalanie NaCl jest odwracalne; pozostałe czynniki denaturują.', 'X.6'],
  [2, 'Który czynnik powoduje nieodwracalną denaturację białka?', 'Sole metali ciężkich (np. CuSO₄)', ['Zwykła woda', 'Niewielkie stężenie NaCl', 'Powietrze w lodówce'], 'Jony metali ciężkich trwale zmieniają białko.', 'X.6'],
  [3, 'Jak wykrywa się białko w produkcie spożywczym?', 'Po naniesieniu stężonego HNO₃ pojawia się żółte zabarwienie (reakcja ksantoproteinowa)', ['Po dodaniu jodu pojawia się granatowa barwa', 'Po dodaniu wody wapiennej pojawia się gaz', 'Fenoloftaleina staje się czarna'], 'Stężony kwas azotowy(V) jest żrący – doświadczenie wykonuje nauczyciel.', 'X.6'],
  [3, 'Do czego prowadzi dodanie etanolu do roztworu białka jaja?', 'Do denaturacji i wytrącenia białka', ['Do zamiany białka w cukier', 'Do powstania tłuszczu', 'Do niczego – białko się nie zmienia'], 'Dlatego alkohol ma działanie dezynfekujące.', 'X.6'],
]);

export const CUKRY = Object.freeze([
  ['glukoza', 'C₆H₁₂O₆', 'cukier prosty (monosacharyd)'], ['fruktoza', 'C₆H₁₂O₆', 'cukier prosty (monosacharyd)'],
  ['sacharoza', 'C₁₂H₂₂O₁₁', 'dwucukier (disacharyd)'], ['skrobia', '(C₆H₁₀O₅)ₙ', 'cukier złożony (polisacharyd)'],
  ['celuloza', '(C₆H₁₀O₅)ₙ', 'cukier złożony (polisacharyd)'],
]);
const cukryZad = zadania('chem8.cukry.klasyfikacja', ['X.7'], (los, poziom, klucz) => {
  const i = los.calkowita(0, CUKRY.length - 1);
  const [nazwa, wzor, klasa] = CUKRY[i];
  const q = los.wybierz(['klasa', 'wzor']);
  const omow = `${nazwa}: ${wzor}, ${klasa}.`;
  if (q === 'klasa') return slowne(klucz('klasa', i), `Do jakiej grupy cukrów należy ${nazwa}?`, klasa, inne(los, klasa, [...CUKRY.map((c) => c[2]), 'nie jest cukrem']), omow);
  return slowne(klucz('wzor', i), `Jaki wzór (sumaryczny) ma ${nazwa}?`, wzor, inne(los, wzor, [...CUKRY.map((c) => c[1]), 'C₂H₅OH', 'C₁₇H₃₅COOH', 'C₆H₆']), omow);
});

const cukry = bank('chem8.cukry.pojecia', [
  [1, 'Które pierwiastki tworzą cząsteczki cukrów?', 'Węgiel, wodór i tlen', ['Węgiel, azot i siarka', 'Sód, chlor i tlen', 'Tylko węgiel i wodór'], 'Węglowodany zawierają C, H i O.', 'X.7'],
  [1, 'Który cukier jest podstawowym źródłem energii komórek i występuje m.in. w winogronach?', 'Glukoza', ['Celuloza', 'Skrobia', 'Sacharoza'], 'Glukoza jest cukrem prostym.', 'X.7'],
  [1, 'Który cukier znajduje się w cukiernicy?', 'Sacharoza', ['Fruktoza', 'Celuloza', 'Skrobia'], 'Sacharozę otrzymuje się z buraków cukrowych lub trzciny.', 'X.7'],
  [2, 'Który cukier buduje ściany komórkowe roślin i jest włóknem pokarmowym?', 'Celuloza', ['Glukoza', 'Sacharoza', 'Fruktoza'], 'Człowiek nie trawi celulozy, ale potrzebuje błonnika.', 'X.7'],
  [2, 'Który cukier jest materiałem zapasowym w ziemniakach i zbożach?', 'Skrobia', ['Celuloza', 'Glukoza', 'Sacharoza'], 'Skrobia to polisacharyd zapasowy roślin.', 'X.7'],
  [2, 'Jakie właściwości ma glukoza?', 'Białe ciało stałe, dobrze rozpuszczalne w wodzie, o słodkim smaku', ['Bezbarwny gaz', 'Czarna ciecz', 'Ciało stałe nierozpuszczalne w wodzie'], 'To typowe właściwości cukrów prostych.', 'X.7'],
  [1, 'Jaką barwę przyjmuje roztwór jodu (w KI) po dodaniu do skrobi?', 'Granatową (ciemnoniebieską)', ['Żółtą bez zmian', 'Malinową', 'Białą'], 'To reakcja charakterystyczna na skrobię.', 'X.8'],
  [1, 'W którym produkcie roztwór jodu da granatową barwę?', 'W kromce chleba', ['W oleju', 'W soli kuchennej', 'W czystej wodzie'], 'Pieczywo zawiera dużo skrobi.', 'X.8'],
  [2, 'Na plasterek jabłka i plasterek ziemniaka naniesiono jodynę. Ziemniak zsiniał mocno, a dojrzałe jabłko prawie nie. Jaki wniosek?', 'W ziemniaku jest dużo skrobi', ['W ziemniaku nie ma skrobi', 'Jabłko nie zawiera wody', 'Ziemniak to białko'], 'Granatowa barwa świadczy o skrobi; jabłko dojrzewając przekształca ją w cukry proste.', 'X.8'],
  [3, 'Jak przeprowadzić próbę na skrobię, aby miała wartość porównawczą?', 'Do jednakowych próbek dodać tyle samo roztworu jodu i porównać barwy, a dla kontroli sprawdzić wodę', ['Do każdej próbki dodać inną ilość odczynnika', 'Spróbować próbek po dodaniu jodu', 'Ogrzać próbki do spalenia i powąchać'], 'Kontrola z wodą pokazuje barwę samego odczynnika.', 'X.8'],
]);

export const WEGLOWODORY = [alkanySzereg, nienasyconeSzereg, alkany, nienasycone, zrodla];
export const POCHODNE = [alkoholeZad, alkohole, kwasyZad, kwasyKarb, estryZad, estry];
export const BIOLOGICZNE = [tluszczoweZad, tluszcze, bialka, cukryZad, cukry];
