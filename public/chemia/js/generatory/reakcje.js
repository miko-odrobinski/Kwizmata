// Reakcje chemiczne (III.1–III.4).

import { bank, zadania, liczbowe, slowne } from './pomoc.js';
import { ROWNANIA, czytajRownanie, piszRownanie, czyZbilansowane } from './dane.js';

const zjawiska = bank('chem7.zjawiska-i-reakcje.pojecia', [
  [1, 'Które zjawisko jest reakcją chemiczną?', 'Rdzewienie żelaza', ['Topnienie lodu', 'Parowanie wody', 'Rozdrabnianie cukru'], 'Powstaje nowa substancja – rdza.', 'III.1'],
  [1, 'Które zjawisko jest fizyczne?', 'Rozpuszczanie soli w wodzie', ['Spalanie drewna', 'Kwaśnienie mleka', 'Rdzewienie gwoździa'], 'Sól można odzyskać; nie powstaje nowa substancja.', 'III.1'],
  [1, 'Co odróżnia reakcję chemiczną od zjawiska fizycznego?', 'Powstają nowe substancje o innych właściwościach', ['Zmienia się tylko kształt', 'Zmienia się tylko stan skupienia', 'Zawsze wydziela się światło'], 'W reakcji substraty zamieniają się w produkty.', 'III.1'],
  [1, 'Który przykład z kuchni jest reakcją chemiczną?', 'Zwęglenie przypalonego tosta', ['Zamrażanie wody', 'Krojenie chleba', 'Mieszanie herbaty z cukrem'], 'Zwęglony chleb to nowe substancje.', 'III.1'],
  [2, 'Świeca się pali. Które zdanie jest prawdziwe?', 'Topnienie parafiny to zjawisko fizyczne, a jej spalanie to reakcja chemiczna', ['Oba procesy są fizyczne', 'Oba procesy są reakcjami chemicznymi', 'Spalanie to parowanie'], 'W jednym układzie mogą zachodzić obie przemiany.', 'III.1'],
  [2, 'Uczeń obserwuje: po dodaniu octu do sody pojawiają się pęcherzyki gazu. Jaki wniosek?', 'Zaszła reakcja chemiczna i powstał gaz', ['Soda tylko się stopiła', 'Ocet zaczął wrzeć', 'To zjawisko fizyczne – rozpuszczanie powietrza'], 'Wydzielanie gazu bez ogrzewania świadczy o nowej substancji (CO₂).', 'III.1'],
  [3, 'Który opis jest obserwacją, a nie wnioskiem?', 'Pojawił się niebieski osad', ['Powstał wodorotlenek miedzi(II)', 'Zaszła reakcja strąceniowa', 'Jony połączyły się'], 'Obserwacja to to, co widać; wniosek wyjaśnia przyczynę.', 'III.1'],
  [3, 'Która obserwacja sama nie wystarcza, by stwierdzić reakcję chemiczną?', 'Pojawienie się pęcherzyków w ogrzewanej wodzie', ['Trwała zmiana barwy i zapachu przypalonego cukru', 'Czerwonobrunatny nalot na żelazie', 'Powstanie osadu po zmieszaniu dwóch klarownych roztworów'], 'Pęcherzyki przy ogrzewaniu wody to para i rozpuszczone gazy – zjawisko fizyczne.', 'III.1'],
]);

const masa = zadania('chem7.rownania.masa', ['III.2'], (los, poziom, klucz) => {
  // [substraty, produkt, stosunek mas jako liczby całkowite]
  const [opis, wzor, a, b] = los.wybierz([
    ['magnezu i tlenu', 'tlenek magnezu', 3, 2], ['miedzi i siarki', 'siarczek miedzi(II)', 2, 1],
    ['węgla i tlenu', 'tlenek węgla(IV)', 3, 8], ['wodoru i tlenu', 'woda', 1, 8], ['wapnia i tlenu', 'tlenek wapnia', 5, 2],
  ]);
  const k = los.calkowita(1, poziom === 1 ? 6 : 15);
  const [ma, mb] = [a * k, b * k];
  const [pierwszy, drugi] = opis.split(' i ');
  if (poziom === 1 || los.calkowita(0, 1)) {
    return liczbowe({ klucz: klucz('suma', ma, mb), tresc: `Z ${ma} g ${pierwszy} i ${mb} g ${drugi} powstał tylko ${wzor}; substraty przereagowały w całości. Jaka jest masa produktu?`, wynik: ma + mb, jednostka: 'g', bledy: [Math.abs(ma - mb), ma, mb], omowienie: `Prawo zachowania masy: ${ma} g + ${mb} g = ${ma + mb} g.` });
  }
  return liczbowe({ klucz: klucz('roznica', ma + mb, ma), tresc: `Powstało ${ma + mb} g produktu (${wzor}), a do reakcji zużyto ${ma} g ${pierwszy}. Ile gramów ${drugi} przereagowało?`, wynik: mb, jednostka: 'g', bledy: [ma + mb, ma, 2 * ma + mb], omowienie: `Masa substratów = masa produktów, więc ${ma + mb} g − ${ma} g = ${mb} g.` });
});

// Dobieranie współczynników: błędne odpowiedzi to równania niezbilansowane.
function zleRownania(los, rownanie) {
  const { l, p } = czytajRownanie(rownanie);
  const n = l.length;
  const wszystkie = [...l, ...p];
  const wynik = new Set();
  const dodaj = (wsp) => {
    const r = { l: wsp.slice(0, n).map((k, i) => [k, l[i][1]]), p: wsp.slice(n).map((k, i) => [k, p[i][1]]) };
    if (!czyZbilansowane(r)) wynik.add(piszRownanie(r));
  };
  dodaj(wszystkie.map(() => 1));
  wszystkie.forEach(([k], i) => {
    for (const nowy of [k + 1, k - 1, 2 * k]) {
      if (nowy > 0) dodaj(wszystkie.map((x, j) => (i === j ? nowy : x[0])));
    }
  });
  return los.tasuj([...wynik]).slice(0, 6);
}
const bilans = zadania('chem7.rownania.bilans', ['III.2'], (los, poziom, klucz) => {
  const dostepne = ROWNANIA.map((r, i) => i).filter((i) => (poziom === 1 ? ROWNANIA[i][0] === 1 : poziom === 2 ? ROWNANIA[i][0] <= 2 : ROWNANIA[i][0] >= 2));
  const i = los.wybierz(dostepne);
  const rownanie = ROWNANIA[i][1];
  const { l, p } = czytajRownanie(rownanie);
  const szkielet = piszRownanie({ l: l.map(([, w]) => [1, w]), p: p.map(([, w]) => [1, w]) });
  return slowne(klucz('r', i), `Wybierz poprawnie zbilansowane równanie dla schematu: ${szkielet}`, rownanie, zleRownania(los, rownanie),
    `Po obu stronach musi być tyle samo atomów każdego pierwiastka: ${rownanie}. Zmieniamy tylko współczynniki, nigdy indeksy we wzorach.`);
});

const rownania = bank('chem7.rownania.pojecia', [
  [1, 'Jak nazywają się substancje, które wchodzą w reakcję?', 'Substraty', ['Produkty', 'Katalizatory', 'Osady'], 'Substraty zapisujemy po lewej stronie strzałki.', 'III.2'],
  [1, 'W równaniu 2Mg + O₂ → 2MgO produktem jest:', 'MgO', ['Mg', 'O₂', 'Mg i O₂'], 'Produkty stoją po prawej stronie strzałki.', 'III.2'],
  [1, 'Co wolno zmieniać, dobierając współczynniki w równaniu?', 'Tylko liczby przed wzorami', ['Indeksy we wzorach', 'Symbole pierwiastków', 'Kierunek strzałki'], 'Zmiana indeksu zmieniłaby substancję.', 'III.2'],
  [2, 'Które równanie przedstawia reakcję magnezu z siarką?', 'Mg + S → MgS', ['Mg + S → MgS₂', '2Mg + S → Mg₂S', 'Mg + S₂ → MgS'], 'Magnez i siarka są tu dwuwartościowe, więc łączą się w stosunku 1 : 1.', 'III.2'],
  [3, 'Które równanie ma po obu stronach tyle samo atomów każdego pierwiastka?', '2Al + 3Cl₂ → 2AlCl₃', ['Al + Cl₂ → AlCl₃', '2Al + 2Cl₂ → 2AlCl₃', 'Al + 3Cl₂ → AlCl₃'], 'Po obu stronach są 2 atomy glinu i 6 atomów chloru.', 'III.2'],
  [3, 'Masa zamkniętej kolby z reagentami wynosiła przed reakcją i po niej 152 g. W otwartej zlewce z octem i sodą masa zmalała ze 152 g do 150 g. Jak to wyjaśnić?', 'Z otwartej zlewki uleciał gaz, a masa wszystkich produktów nie zmalała', ['W otwartym naczyniu prawo zachowania masy nie działa', 'Część atomów zniknęła', 'Ocet zamienił się w energię'], 'Trzeba uwzględnić także masę gazu, który opuścił naczynie.', 'III.2'],
]);

const energia = bank('chem7.energia-i-katalizator.pojecia', [
  [1, 'Jaką reakcję nazywamy egzotermiczną?', 'Taką, w której energia wydziela się do otoczenia', ['Taką, która pobiera energię', 'Taką bez produktów', 'Tylko rozpuszczanie'], '„Egzo” – na zewnątrz.', 'III.3'],
  [1, 'Który proces jest egzotermiczny?', 'Spalanie węgla', ['Rozkład węglanu wapnia', 'Elektrolityczny rozkład wody', 'Fotosynteza'], 'Spalanie oddaje ciepło i światło.', 'III.3'],
  [1, 'Który proces jest endotermiczny?', 'Termiczny rozkład węglanu wapnia', ['Spalanie magnezu', 'Spalanie gazu w kuchence', 'Spalanie wodoru'], 'Rozkład wymaga ciągłego ogrzewania.', 'III.3'],
  [2, 'Probówka z reagującymi substancjami wyraźnie się ogrzała bez użycia palnika. Jaka to reakcja?', 'Egzotermiczna', ['Endotermiczna', 'To nie jest reakcja', 'Rozkład wymagający prądu'], 'Ciepło przekazane do otoczenia ogrzewa naczynie.', 'III.3'],
  [2, 'Fotosynteza zachodzi tylko przy świetle. Jak ją klasyfikujemy pod względem energii?', 'Jako endotermiczną', ['Jako egzotermiczną', 'Jako zjawisko fizyczne', 'Jako obojętną energetycznie'], 'Roślina pobiera energię świetlną.', 'III.3'],
  [3, 'Mieszaninę trzeba było zapalić, ale potem reaguje sama i silnie świeci. Co to oznacza?', 'Reakcja jest egzotermiczna, choć wymagała zapoczątkowania', ['Reakcja jest endotermiczna, bo potrzebowała zapałki', 'To zjawisko fizyczne', 'Zapałka jest katalizatorem'], 'Liczy się bilans: więcej energii się wydziela, niż zużyto na zapoczątkowanie.', 'III.3'],
  [1, 'Co robi katalizator?', 'Przyspiesza reakcję i nie zużywa się w niej ostatecznie', ['Jest zawsze substratem', 'Zatrzymuje każdą reakcję', 'Zwiększa masę produktów'], 'Po reakcji katalizator można odzyskać.', 'III.4'],
  [1, 'Który związek przyspiesza rozkład nadtlenku wodoru?', 'Tlenek manganu(IV) MnO₂', ['Chlorek sodu w roli substratu', 'Piasek', 'Azot'], 'MnO₂ jest katalizatorem rozkładu H₂O₂.', 'III.4'],
  [2, 'Jak nazywają się katalizatory działające w organizmach?', 'Enzymy', ['Hormony wzrostu roślin', 'Sole mineralne', 'Cukry proste'], 'Enzymy przyspieszają reakcje w komórkach.', 'III.4'],
  [2, 'Po rozkładzie nadtlenku wodoru z MnO₂ odsączono i wysuszono czarny proszek. Jaka jest jego masa w porównaniu z początkową (bez strat)?', 'Taka sama', ['Równa zeru', 'Dwa razy mniejsza', 'Większa o masę tlenu'], 'Katalizator nie zużywa się.', 'III.4'],
  [3, 'Czy katalizator zmienia ilość produktu, jaką można otrzymać z danej porcji substratów?', 'Nie, zmienia tylko szybkość reakcji', ['Tak, zawsze ją podwaja', 'Tak, produkt powstaje z katalizatora', 'Nie ma wpływu ani na szybkość, ani na ilość'], 'O ilości produktu decydują substraty.', 'III.4'],
]);

export default [zjawiska, masa, bilans, rownania, energia];
