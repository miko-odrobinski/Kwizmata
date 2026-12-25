// Wodorotlenki i kwasy (VI.1–VI.8).

import { bank, zadania, slowne, inne } from './pomoc.js';

export const KWASY = Object.freeze([
  ['HCl', 'kwas chlorowodorowy (solny)', 'HCl → H⁺ + Cl⁻'],
  ['H₂S', 'kwas siarkowodorowy', 'H₂S → 2H⁺ + S²⁻'],
  ['HNO₃', 'kwas azotowy(V)', 'HNO₃ → H⁺ + NO₃⁻'],
  ['H₂SO₃', 'kwas siarkowy(IV)', 'H₂SO₃ → 2H⁺ + SO₃²⁻'],
  ['H₂SO₄', 'kwas siarkowy(VI)', 'H₂SO₄ → 2H⁺ + SO₄²⁻'],
  ['H₂CO₃', 'kwas węglowy', 'H₂CO₃ → 2H⁺ + CO₃²⁻'],
  ['H₃PO₄', 'kwas fosforowy(V)', 'H₃PO₄ → 3H⁺ + PO₄³⁻'],
]);
export const WODOROTLENKI = Object.freeze([
  ['NaOH', 'wodorotlenek sodu'], ['KOH', 'wodorotlenek potasu'], ['Ca(OH)₂', 'wodorotlenek wapnia'],
  ['Al(OH)₃', 'wodorotlenek glinu'], ['Cu(OH)₂', 'wodorotlenek miedzi(II)'],
]);

const wzory = zadania('chem8.wzory-kwasow-i-zasad.wzory', ['VI.1'], (los, poziom, klucz) => {
  const lista = los.calkowita(0, 1) ? KWASY : WODOROTLENKI;
  const [w, nazwa] = los.wybierz(lista);
  const kwas = lista === KWASY;
  if (los.calkowita(0, 1)) return slowne(klucz('nazwa', w), `Jaka jest nazwa związku o wzorze ${w}?`, nazwa, inne(los, nazwa, lista.map((x) => x[1])), `${w} to ${nazwa}.`);
  const zle = kwas ? [...lista.map((x) => x[0]), 'HSO₄', 'H₂NO₃', 'H₃SO₄'] : [...lista.map((x) => x[0]), 'NaOH₂', 'CaOH', 'AlOH', 'CuOH₃'];
  return slowne(klucz('wzor', w), `Jaki wzór ma ${nazwa}?`, w, inne(los, w, zle), `${nazwa} ma wzór ${w}.`);
});

const budowa = bank('chem8.wzory-kwasow-i-zasad.budowa', [
  [1, 'Z czego zbudowana jest cząsteczka kwasu?', 'Z atomów wodoru i reszty kwasowej', ['Z metalu i grupy OH', 'Z dwóch metali', 'Wyłącznie z tlenu'], 'Liczba atomów wodoru odpowiada wartościowości reszty kwasowej.', 'VI.1'],
  [1, 'Co zawiera każdy wodorotlenek?', 'Grupy wodorotlenowe OH i atom metalu', ['Resztę kwasową', 'Tylko niemetale', 'Grupę COOH'], 'Liczba grup OH równa się wartościowości metalu.', 'VI.1'],
  [2, 'Które zdanie dzieli poprawnie kwasy?', 'HCl jest kwasem beztlenowym, a H₂SO₄ tlenowym', ['HCl jest tlenowy, a H₂S tlenowy', 'H₂SO₄ jest beztlenowy', 'Wszystkie kwasy są tlenowe'], 'Kwasy beztlenowe nie mają tlenu w reszcie kwasowej.', 'VI.1'],
  [2, 'Jaka jest wartościowość reszty kwasowej SO₄?', 'II', ['I', 'III', 'IV'], 'Reszta łączy się z dwoma atomami wodoru w H₂SO₄.', 'VI.1'],
  [3, 'Jaką wartościowość ma siarka w H₂SO₄?', 'VI', ['II', 'IV', 'VIII'], '2·I + x = 4·II, więc x = VI.', 'VI.1'],
]);

const otrzymywanie = bank('chem8.otrzymywanie-wodorotlenkow-i-kwasow.pojecia', [
  [1, 'Które równanie opisuje otrzymywanie wodorotlenku sodu z metalu (pokaz nauczyciela)?', '2Na + 2H₂O → 2NaOH + H₂', ['Na + H₂O → NaO + H₂', '2Na + O₂ → Na₂O₂', 'NaCl + H₂O → NaOH + HCl'], 'Sód gwałtownie reaguje z wodą; uczeń nie wykonuje tego doświadczenia.', 'VI.2'],
  [1, 'Które równanie opisuje otrzymywanie wodorotlenku wapnia z tlenku?', 'CaO + H₂O → Ca(OH)₂', ['CaO + H₂ → Ca(OH)₂', 'CaO + 2H₂O → Ca(OH)₃ + H', 'CaO + CO₂ → CaCO₃'], 'To tzw. gaszenie wapna; reakcja mocno egzotermiczna.', 'VI.2'],
  [2, 'Jak otrzymać trudno rozpuszczalny wodorotlenek miedzi(II)?', 'Dodać roztwór NaOH do roztworu soli miedzi(II)', ['Wrzucić miedź do wody', 'Ogrzać CuO w powietrzu', 'Rozpuścić CuO w wodzie'], 'CuSO₄ + 2NaOH → Cu(OH)₂ + Na₂SO₄; powstaje niebieski osad.', 'VI.2'],
  [2, 'Która reakcja prowadzi do otrzymania Cu(OH)₂?', 'CuSO₄ + 2NaOH → Cu(OH)₂ + Na₂SO₄', ['Cu + 2H₂O → Cu(OH)₂ + H₂', 'CuO + H₂O → Cu(OH)₂', 'Cu + 2NaOH → Cu(OH)₂ + 2Na'], 'Miedź i jej tlenek nie reagują z wodą, dlatego stosuje się reakcję strąceniową.', 'VI.2'],
  [2, 'Jak otrzymuje się kwas chlorowodorowy?', 'Rozpuszczając chlorowodór w wodzie', ['Rozpuszczając sól kuchenną w wodzie', 'Gotując wodę z chlorkiem wapnia', 'Dodając sodu do wody'], 'HCl to kwas beztlenowy: roztwór gazowego chlorowodoru.', 'VI.2'],
  [2, 'Które równanie opisuje otrzymywanie kwasu fosforowego(V)?', 'P₂O₅ + 3H₂O → 2H₃PO₄', ['P + 3H₂O → H₃PO₃ + H₃', 'P₂O₅ + H₂O → 2HPO', 'P₂O₅ + 2H₂O → 2H₂PO₃'], 'Kwasy tlenowe często powstają z tlenku niemetalu i wody.', 'VI.2'],
  [3, 'Który schemat ogólny opisuje otrzymywanie kwasu tlenowego?', 'tlenek niemetalu + woda → kwas', ['metal + woda → kwas', 'tlenek metalu + woda → kwas', 'sól + tlen → kwas'], 'Tlenki metali z wodą dają zasady, a niemetali – kwasy.', 'VI.2'],
  [3, 'W doświadczeniu do wody z oranżem metylowym wprowadzono produkty spalania siarki. Barwa zmieniła się na czerwoną. Jaki wniosek?', 'Powstał roztwór o odczynie kwasowym', ['Powstała zasada', 'Odczyn się nie zmienił', 'Powstała czysta woda'], 'SO₂ + H₂O → H₂SO₃ (doświadczenie pod wyciągiem, wykonuje nauczyciel).', 'VI.2'],
  [1, 'Które wodorotlenki dobrze rozpuszczają się w wodzie?', 'NaOH i KOH', ['Cu(OH)₂ i Al(OH)₃', 'Fe(OH)₃ i Cu(OH)₂', 'Mg(OH)₂ i Al(OH)₃'], 'Wodorotlenki metali 1. grupy są dobrze rozpuszczalne.', 'VI.2'],
]);

const zastosowania = bank('chem8.wlasciwosci-kwasow-i-zasad.pojecia', [
  [1, 'Który wodorotlenek jest składnikiem środków do udrażniania rur?', 'NaOH', ['Al(OH)₃', 'Cu(OH)₂', 'Mg(OH)₂'], 'NaOH jest silnie żrący, rozkłada tłuszcze i włosy.', 'VI.3'],
  [1, 'Do czego stosuje się wodorotlenek wapnia?', 'W budownictwie jako składnik zaprawy wapiennej', ['Jako paliwo', 'Jako napój', 'Do wypełniania balonów'], 'Zaprawa twardnieje, reagując z CO₂ z powietrza.', 'VI.3'],
  [2, 'Który kwas występuje w soku żołądkowym?', 'Kwas solny HCl', ['Kwas siarkowy(VI)', 'Kwas azotowy(V)', 'Kwas fosforowy(V)'], 'HCl pomaga w trawieniu i niszczy drobnoustroje.', 'VI.3'],
  [2, 'Stężony H₂SO₄ zwęgla cukier. Jaka właściwość kwasu tu działa?', 'Silne właściwości higroskopijne i odwadniające', ['Właściwości zasadowe', 'Właściwość gaszenia', 'Brak reaktywności'], 'Kwas odbiera wodór i tlen w stosunku jak w wodzie (pokaz wyłącznie nauczyciela).', 'VI.3'],
  [2, 'Który kwas stosuje się w akumulatorach samochodowych?', 'Kwas siarkowy(VI)', ['Kwas węglowy', 'Kwas siarkowodorowy', 'Kwas octowy'], 'Roztwór H₂SO₄ jest elektrolitem.', 'VI.3'],
  [1, 'Jak powinno się traktować stężone zasady i kwasy?', 'Jako substancje żrące: okulary, rękawice i praca pod opieką', ['Jako obojętne ciecze', 'Można je dotykać palcami', 'Można je przelewać do butelek po napojach'], 'Uszkadzają skórę i oczy.', 'VI.3'],
  [3, 'Który kwas jest nietrwały i łatwo rozkłada się na tlenek węgla(IV) i wodę?', 'H₂CO₃', ['H₂SO₄', 'HCl', 'H₃PO₄'], 'Dlatego z napojów gazowanych uchodzi CO₂.', 'VI.3'],
]);

// Błędne prawe strony dla tego samego związku (złe ładunki lub rozpad na niewłaściwe cząstki).
const BLEDNE_DYSOCJACJE = {
  HCl: ['H⁻ + Cl⁺', '2H⁺ + Cl²⁻', 'H + Cl'],
  'H₂S': ['H₂²⁺ + S²⁻', '2H⁺ + S⁻', 'H⁺ + S²⁻'],
  'HNO₃': ['H⁺ + N⁻ + O₃', 'H⁺ + NO₃²⁻', 'H⁻ + NO₃⁺'],
  'H₂SO₃': ['H⁺ + SO₃⁻', '2H⁺ + SO₃⁻', 'H₂²⁺ + SO₃²⁻'],
  'H₂SO₄': ['H⁺ + SO₄⁻', 'H₂²⁺ + SO₄²⁻', '2H⁺ + SO₄⁻'],
  'H₂CO₃': ['2H⁺ + CO₃⁻', 'H⁺ + CO₃²⁻', 'H₂²⁺ + CO₃²⁻'],
  'H₃PO₄': ['H⁺ + PO₄⁻', '3H⁺ + PO₄⁻', 'H₃³⁺ + PO₄³⁻'],
  NaOH: ['Na⁻ + OH⁺', 'Na⁺ + O²⁻ + H⁺', 'NaO⁻ + H⁺'],
  KOH: ['K⁻ + OH⁺', 'K⁺ + O²⁻ + H⁺', 'KO⁻ + H⁺'],
  'Ca(OH)₂': ['Ca⁺ + OH⁻', 'Ca²⁺ + OH⁻', 'Ca²⁺ + O₂²⁻ + H₂'],
};

const dysocjacja = zadania('chem8.dysocjacja.rownania', ['VI.4'], (los, poziom, klucz) => {
  const zasady = [['NaOH', 'NaOH → Na⁺ + OH⁻'], ['KOH', 'KOH → K⁺ + OH⁻'], ['Ca(OH)₂', 'Ca(OH)₂ → Ca²⁺ + 2OH⁻']];
  const [w, , eq] = los.wybierz([...KWASY, ...zasady.map(([a, b]) => [a, '', b])]);
  const rownanie = eq;
  return slowne(klucz('dys', w), `Które równanie poprawnie opisuje dysocjację związku ${w} (zapis sumaryczny)?`, rownanie,
    BLEDNE_DYSOCJACJE[w].map((prawa) => `${w} → ${prawa}`),
    `${rownanie}. Zgadzają się atomy i ładunki, a produktami są kation i anion.`);
});

const dysocjacjaPojecia = bank('chem8.dysocjacja.pojecia', [
  [1, 'Na czym polega dysocjacja elektrolityczna?', 'Na rozpadzie substancji pod wpływem wody na swobodnie poruszające się jony', ['Na parowaniu wody', 'Na łączeniu jonów w osad', 'Na spalaniu'], 'Jony umożliwiają przewodzenie prądu.', 'VI.4'],
  [1, 'Co to jest elektrolit?', 'Substancja, której wodny roztwór przewodzi prąd', ['Każda ciecz', 'Substancja nierozpuszczalna', 'Gaz szlachetny'], 'Elektrolity to m.in. kwasy, zasady i sole.', 'VI.4'],
  [1, 'Która substancja jest nieelektrolitem?', 'Cukier', ['HCl', 'NaOH', 'NaCl'], 'Cukier rozpuszcza się w cząsteczkach, nie tworzy jonów.', 'VI.4'],
  [2, 'Który jon decyduje o właściwościach zasad?', 'OH⁻', ['H⁺', 'Cl⁻', 'Na⁺'], 'Zasady zwiększają stężenie jonów wodorotlenkowych.', 'VI.4'],
  [2, 'Który jon powoduje kwasowy odczyn roztworu?', 'H⁺', ['OH⁻', 'Na⁺', 'SO₄²⁻'], 'Kwasy zwiększają stężenie jonów wodorowych.', 'VI.4'],
  [3, 'Które zdanie o zasadzie i wodorotlenku jest prawdziwe?', 'Cu(OH)₂ jest wodorotlenkiem, ale praktycznie nie tworzy roztworu zasadowego, bo się nie rozpuszcza', ['Każdy wodorotlenek jest zasadą w roztworze', 'Zasada to inna nazwa kwasu', 'NaOH nie jest ani zasadą, ani wodorotlenkiem'], 'Zasada to pojęcie związane z roztworem zawierającym nadmiar jonów OH⁻.', 'VI.4'],
  [3, 'Które równanie opisuje pierwszy stopień dysocjacji H₂CO₃?', 'H₂CO₃ → H⁺ + HCO₃⁻', ['H₂CO₃ → 2H⁺ + CO₃²⁻', 'H₂CO₃ → H₂⁺ + CO₃⁻', 'H₂CO₃ → H⁺ + H + CO₃⁻'], 'W pierwszym etapie odszczepia się jeden jon H⁺; w drugim HCO₃⁻ → H⁺ + CO₃²⁻.', 'VI.4'],
  [3, 'Które równanie opisuje drugi stopień dysocjacji H₂S?', 'HS⁻ → H⁺ + S²⁻', ['H₂S → 2H⁺ + S²⁻', 'HS⁻ → H⁻ + S', 'HS → H⁺ + S²⁻'], 'Pierwszy stopień: H₂S → H⁺ + HS⁻.', 'VI.4'],
]);

// Barwy wskaźników: [wskaźnik, kwasowy, obojętny, zasadowy]
export const WSKAZNIKI = Object.freeze([
  ['fenoloftaleina', 'bezbarwna', 'bezbarwna', 'malinowa'],
  ['oranż metylowy', 'czerwona', 'żółta', 'żółta'],
  ['uniwersalny papierek wskaźnikowy', 'czerwona', 'żółta', 'niebieska'],
]);
const ph = zadania('chem8.wskazniki-i-ph.zadania', ['VI.5', 'VI.6', 'VI.7'], (los, poziom, klucz) => {
  const typ = poziom === 1 ? los.wybierz(['odczyn', 'barwa']) : los.wybierz(['odczyn', 'barwa', 'porownaj']);
  if (typ === 'barwa') {
    const [n, kw, ob, za] = los.wybierz(WSKAZNIKI);
    const i = los.calkowita(0, 2);
    const odczyn = ['kwasowym', 'obojętnym', 'zasadowym'][i];
    const dobra = [kw, ob, za][i];
    return slowne(klucz('barwa', n, i), `Jaka jest barwa: ${n} w roztworze o odczynie ${odczyn}?`, dobra,
      inne(los, dobra, ['bezbarwna', 'malinowa', 'czerwona', 'żółta', 'niebieska', 'czarna', 'biała', 'brunatna']), `W roztworze o odczynie ${odczyn}: ${n} – ${dobra}.`);
  }
  if (typ === 'porownaj') {
    const a = los.calkowita(1, 5);
    const b = los.calkowita(9, 13);
    const c = los.calkowita(6, 8);
    const kwas = los.calkowita(0, 1);
    return slowne(klucz('porownaj', a, c, b, kwas), `Trzy roztwory mają pH równe ${los.tasuj([a, b, c]).join(', ')}. Który jest najbardziej ${kwas ? 'kwasowy' : 'zasadowy'}?`, `Roztwór o pH = ${kwas ? a : b}`,
      [`Roztwór o pH = ${kwas ? b : a}`, `Roztwór o pH = ${c}`, 'Wszystkie tak samo'], kwas ? 'Im mniejsze pH, tym bardziej kwasowy roztwór.' : 'Im większe pH, tym bardziej zasadowy roztwór.');
  }
  const x = los.calkowita(0, 14);
  const odczyn = x < 7 ? 'kwasowy' : x > 7 ? 'zasadowy' : 'obojętny';
  return slowne(klucz('odczyn', x), `Roztwór ma pH = ${x} (w temperaturze pokojowej). Jaki ma odczyn?`, odczyn, inne(los, odczyn, ['kwasowy', 'zasadowy', 'obojętny', 'nie można go określić']), 'pH < 7 – kwasowy, pH = 7 – obojętny, pH > 7 – zasadowy.'.replace('pH < 7', 'pH poniżej 7').replace('pH > 7', 'pH powyżej 7'));
});

const wskazniki = bank('chem8.wskazniki-i-ph.pojecia', [
  [1, 'Do czego służą wskaźniki kwasowo-zasadowe?', 'Do rozpoznawania odczynu roztworu po barwie', ['Do mierzenia masy', 'Do ogrzewania roztworów', 'Do rozdzielania mieszanin'], 'Wskaźnik zmienia barwę zależnie od odczynu.', 'VI.5'],
  [2, 'W trzech probówkach są: kwas, zasada i woda. Po dodaniu fenoloftaleiny malinowa stała się tylko jedna. Co w niej jest?', 'Zasada', ['Kwas', 'Woda', 'Nie można stwierdzić'], 'Fenoloftaleina jest bezbarwna w roztworze kwasowym i obojętnym.', 'VI.5'],
  [3, 'Jak odróżnić kwas od wody, mając fenoloftaleinę i oranż metylowy?', 'Użyć oranżu metylowego: w kwasie czerwienieje', ['Użyć fenoloftaleiny: w kwasie malinowieje', 'Obie ciecze zawsze wyglądają tak samo', 'Użyć fenoloftaleiny: w wodzie staje się czerwona'], 'Fenoloftaleina w obu jest bezbarwna.', 'VI.5'],
  [2, 'Wyniki prób: roztwór X – fenoloftaleina bezbarwna, oranż metylowy czerwony; roztwór Y – fenoloftaleina malinowa, oranż żółty; roztwór Z – fenoloftaleina bezbarwna, oranż żółty. Który roztwór ma odczyn kwasowy?', 'Roztwór X', ['Roztwór Y', 'Roztwór Z', 'Żaden z nich'], 'Oranż metylowy jest czerwony w roztworze kwasowym.', 'VI.5'],
  [1, 'Jaki odczyn ma czysta woda destylowana świeżo przygotowana?', 'Obojętny', ['Kwasowy', 'Zasadowy', 'Nie ma odczynu'], 'Stężenia jonów H⁺ i OH⁻ są równe.', 'VI.6'],
  [2, 'Jaki odczyn ma sok z cytryny?', 'Kwasowy', ['Zasadowy', 'Obojętny', 'Nie ma wody, więc brak odczynu'], 'Zawiera kwas cytrynowy, pH około 2–3.', 'VI.7'],
  [2, 'Jaki odczyn ma roztwór mydła lub płynu do udrażniania rur?', 'Zasadowy', ['Kwasowy', 'Obojętny', 'Zawsze taki sam jak sok z cytryny'], 'Takie środki mają pH wyższe niż 7.', 'VI.7'],
  [3, 'Jak bezpiecznie zbadać pH produktu spożywczego?', 'Nanieść kroplę jego roztworu na papierek uniwersalny i porównać barwę ze skalą', ['Spróbować produktu', 'Zmieszać go ze stężonym kwasem', 'Ogrzać do zwęglenia'], 'Papierek wskaźnikowy pozwala odczytać przybliżone pH.', 'VI.7'],
  [1, 'Skąd biorą się kwaśne opady?', 'Z reakcji tlenków siarki i azotu z wodą w atmosferze', ['Z parowania wody morskiej', 'Z samego azotu i argonu', 'Z soli w glebie'], 'Tlenki pochodzą głównie ze spalania paliw.', 'VI.8'],
  [1, 'Jaki jest skutek kwaśnych opadów?', 'Niszczenie lasów i budowli z wapienia', ['Wzrost żyzności każdej gleby', 'Odkwaszenie jezior', 'Ochrona metali przed korozją'], 'Kwasy rozpuszczają węglan wapnia i szkodzą roślinom.', 'VI.8'],
  [2, 'Jak ograniczyć powstawanie kwaśnych opadów?', 'Odsiarczać spaliny i oszczędzać energię', ['Spalać więcej zasiarczonego węgla', 'Usuwać katalizatory z samochodów', 'Budować niższe kominy bez filtrów'], 'Mniej tlenków siarki i azotu to mniej kwaśnych opadów.', 'VI.8'],
  [3, 'Które równanie opisuje powstawanie kwasu w kwaśnym deszczu z SO₂?', 'SO₂ + H₂O → H₂SO₃', ['SO₂ + H₂ → H₂SO₂', 'SO₂ + H₂O → H₂S + O₃', 'S + H₂O → H₂SO'], 'Tlenek kwasowy z wodą daje kwas siarkowy(IV).', 'VI.8'],
]);

export default [wzory, budowa, otrzymywanie, zastosowania, dysocjacja, dysocjacjaPojecia, ph, wskazniki];
