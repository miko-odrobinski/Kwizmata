// Wewnętrzna budowa materii (II.1–II.13).

import { bank, zadania, liczbowe, slowne, inne } from './pomoc.js';
import { PIERWIASTKI, TLENKI, RZYMSKIE, KATIONY, powloki, wzorTlenku, nazwaTlenku, dolny, jon, rozbierz } from './dane.js';

const LEKKIE = PIERWIASTKI.filter((p) => p[0] <= 20);
const GLOWNE = LEKKIE.filter((p) => p[5] <= 2 || p[5] >= 13);
const walencyjne = (p) => powloki(p[0]).at(-1);

const atom = bank('chem7.atom-i-uklad.pojecia', [
  [1, 'Co łączy wszystkie atomy jednego pierwiastka?', 'Ta sama liczba atomowa Z (liczba protonów)', ['Ta sama liczba neutronów', 'Ta sama liczba masowa', 'Ten sam stan skupienia'], 'O tym, jaki to pierwiastek, decyduje liczba protonów.', 'II.1'],
  [2, 'Atom ma 11 protonów. Który to pierwiastek?', 'Sód', ['Magnez', 'Neon', 'Bor'], 'Liczba atomowa 11 odpowiada sodowi.', 'II.1'],
  [2, 'Czym jest pierwiastek chemiczny?', 'Zbiorem atomów o tej samej liczbie atomowej', ['Zbiorem atomów o tej samej liczbie neutronów', 'Dowolną czystą substancją', 'Mieszaniną różnych atomów'], 'Izotopy jednego pierwiastka mają to samo Z, choć różne liczby masowe.', 'II.1'],
  [1, 'Co w układzie okresowym wskazuje liczbę powłok elektronowych atomu?', 'Numer okresu', ['Numer grupy', 'Liczba masowa', 'Masa atomowa'], 'Pierwiastki z jednego okresu mają tyle samo powłok.', 'II.2'],
  [2, 'Pierwiastek leży w 3. okresie i 2. grupie. Który to pierwiastek?', 'Magnez', ['Wapń', 'Sód', 'Beryl'], 'Magnez ma 3 powłoki i 2 elektrony walencyjne.', 'II.2'],
  [2, 'Ile elektronów zewnętrznej powłoki mają atomy pierwiastków grupy 17?', '7', ['1', '17', '8'], 'Dla grup 13–18 liczba elektronów walencyjnych to numer grupy minus 10.', 'II.2'],
  [1, 'Która informacja jest w układzie okresowym przy symbolu pierwiastka?', 'Liczba atomowa i masa atomowa', ['Temperatura w klasie', 'Cena pierwiastka', 'Data ważności'], 'Z układu odczytasz symbol, nazwę, liczbę atomową i masę atomową.', 'II.5'],
  [2, 'Gdzie w układzie okresowym leży większość metali?', 'Po lewej stronie i w środku', ['Tylko w prawym górnym rogu', 'Tylko w grupie 18', 'Tylko w 1. okresie'], 'Niemetale (poza wodorem) znajdują się po prawej stronie.', 'II.5'],
]);

const atomOblicz = zadania('chem7.atom-i-uklad.oblicz', ['II.2', 'II.5'], (los, poziom, klucz) => {
  const p = los.wybierz(poziom === 1 ? GLOWNE.filter((x) => x[0] <= 18) : GLOWNE.filter((x) => x[1] !== 'He'));
  const [z, s, nazwa, , rodzaj, grupa, okres] = p;
  const typ = los.wybierz(rodzaj && s !== 'H' ? ['powloki', 'wal', 'grupa', 'okres', 'rodzaj'] : ['powloki', 'wal', 'grupa', 'okres']);
  const dane = `${nazwa} (${s}, liczba atomowa ${z})`;
  const rozpis = `Konfiguracja powłokowa: ${powloki(z).join(', ')}.`;
  if (typ === 'powloki') return liczbowe({ klucz: klucz('powloki', z), tresc: `Ile powłok elektronowych ma atom: ${dane}?`, wynik: okres, bledy: [okres + 1, okres - 1, walencyjne(p)], omowienie: `${rozpis} Liczba powłok = numer okresu = ${okres}.` });
  if (typ === 'wal') return liczbowe({ klucz: klucz('wal', z), tresc: `Ile elektronów zewnętrznej powłoki ma atom: ${dane}?`, wynik: walencyjne(p), bledy: [okres, z, walencyjne(p) + 1], omowienie: `${rozpis} Na ostatniej powłoce: ${walencyjne(p)}.` });
  if (typ === 'grupa') return liczbowe({ klucz: klucz('grupa', z), tresc: `W której grupie układu okresowego leży ${dane}?`, wynik: grupa, bledy: [walencyjne(p), okres, grupa + 1, grupa - 1], omowienie: `${s} leży w grupie ${grupa}, okresie ${okres}.` });
  if (typ === 'okres') return liczbowe({ klucz: klucz('okres', z), tresc: `W którym okresie układu okresowego leży ${dane}?`, wynik: okres, bledy: [walencyjne(p), okres + 1, okres - 1], omowienie: `${rozpis} Liczba powłok to numer okresu: ${okres}.` });
  return slowne(klucz('rodzaj', z), `Czy ${dane} to metal, czy niemetal?`, rodzaj === 'm' ? 'metal' : 'niemetal', [rodzaj === 'm' ? 'niemetal' : 'metal', 'gaz szlachetny będący metalem', 'związek chemiczny'], `${nazwa} to ${rodzaj === 'm' ? 'metal' : 'niemetal'}.`);
});

const czastki = zadania('chem7.skladniki-atomu.oblicz', ['II.3'], (los, poziom, klucz) => {
  const p = los.wybierz(LEKKIE);
  const [z, s, nazwa, a] = p;
  const n = a - z;
  const typ = los.wybierz(poziom === 1 ? ['p', 'e', 'n'] : ['p', 'e', 'n', 'A', 'zapisAZ']);
  if (typ === 'zapisAZ') {
    const co = los.wybierz(['n', 'p']);
    const wynikZapisu = co === 'n' ? n : z;
    return liczbowe({ klucz: klucz('zapisAZ', z, a, co), tresc: `Ile ${co === 'n' ? 'neutronów' : 'protonów'} ma atom, którego zapis z liczbą masową i atomową pokazuje rysunek?`, wynik: wynikZapisu, bledy: [a, co === 'n' ? z : n, a + z], ujemne: true, omowienie: `Na dole Z = ${z} (protony), u góry A = ${a}; neutrony = A − Z = ${n}.` });
  }
  const zapis = `atomu ${nazwa} (${s}) o liczbie atomowej Z = ${z} i liczbie masowej A = ${a}`;
  if (typ === 'A') return liczbowe({ klucz: klucz('A', z, n), tresc: `Atom ma ${z} protonów, ${n} neutronów i ${z} elektronów. Jaka jest jego liczba masowa?`, wynik: a, bledy: [z, n, a + z], omowienie: `A = liczba protonów + liczba neutronów = ${z} + ${n} = ${a}.` });
  const nazwy = { p: 'protonów', e: 'elektronów', n: 'neutronów' };
  const wynik = typ === 'n' ? n : z;
  return liczbowe({ klucz: klucz(typ, z, a), tresc: `Ile ${nazwy[typ]} ma obojętny atom izotopu: ${zapis.replace('atomu ', '')}?`, wynik: wynik || 0, bledy: [a, typ === 'n' ? z : n, a + z], ujemne: true, omowienie: `Protony = elektrony = Z = ${z}; neutrony = A − Z = ${a} − ${z} = ${n}.` });
});

const izotopy = bank('chem7.skladniki-atomu.izotopy', [
  [1, 'Czym różnią się izotopy tego samego pierwiastka?', 'Liczbą neutronów', ['Liczbą protonów', 'Liczbą atomową', 'Symbolem'], 'Izotopy mają to samo Z, a różne A.', 'II.4'],
  [1, 'Jak nazywa się izotop wodoru z jednym neutronem?', 'Deuter', ['Tryt', 'Prot', 'Hel'], 'Prot nie ma neutronów, deuter ma 1, tryt 2.', 'II.4'],
  [2, 'Ile neutronów ma tryt, czyli izotop wodoru o A = 3?', '2', ['3', '1', '0'], 'N = A − Z = 3 − 1 = 2.', 'II.4'],
  [2, 'Który izotop wykorzystuje się do określania wieku szczątków organicznych?', 'Węgiel-14', ['Tlen-16', 'Hel-4', 'Wapń-40'], 'Promieniotwórczy węgiel-14 rozpada się w znanym tempie.', 'II.4'],
  [2, 'Który z izotopów jest paliwem w elektrowniach jądrowych?', 'Uran-235', ['Węgiel-12', 'Tlen-16', 'Azot-14'], 'Jądra uranu-235 ulegają rozszczepieniu.', 'II.4'],
  [3, 'Które dwa atomy są izotopami tego samego pierwiastka?', 'Atom o Z = 17, A = 35 i atom o Z = 17, A = 37', ['Atom o Z = 18, A = 40 i atom o Z = 19, A = 40', 'Atom o Z = 6, A = 14 i atom o Z = 7, A = 14', 'Atom o Z = 1, A = 1 i atom o Z = 2, A = 3'], 'O tożsamości pierwiastka decyduje Z.', 'II.4'],
  [3, 'Do czego w medycynie stosuje się niektóre izotopy promieniotwórcze?', 'Do diagnostyki i leczenia chorób nowotworowych', ['Do słodzenia leków', 'Do szycia opatrunków', 'Do mierzenia wzrostu'], 'Np. promieniotwórczy jod stosuje się w badaniach i terapii tarczycy.', 'II.4'],
]);

const okresowosc = bank('chem7.okresowosc.pojecia', [
  [1, 'Dlaczego pierwiastki jednej grupy mają podobne właściwości?', 'Mają tyle samo elektronów na zewnętrznej powłoce', ['Mają tyle samo powłok', 'Mają jednakową masę atomową', 'Mają tyle samo neutronów'], 'O właściwościach chemicznych decydują głównie elektrony walencyjne.', 'II.6'],
  [1, 'Który pierwiastek ma właściwości najbardziej podobne do sodu?', 'Potas', ['Magnez', 'Chlor', 'Argon'], 'Sód i potas leżą w 1. grupie.', 'II.6'],
  [1, 'Który pierwiastek ma właściwości najbardziej podobne do chloru?', 'Brom', ['Siarka', 'Argon', 'Potas'], 'Chlor i brom to sąsiedzi w grupie 17.', 'II.6'],
  [2, 'Jak zmienia się charakter pierwiastków w okresie od lewej do prawej?', 'Od metali do niemetali (z gazem szlachetnym na końcu)', ['Od niemetali do metali', 'Wszystkie są metalami', 'Nie zmienia się'], 'Rośnie liczba elektronów walencyjnych.', 'II.6'],
  [2, 'W 3. okresie najbardziej metaliczne właściwości ma:', 'sód', ['glin', 'fosfor', 'chlor'], 'Metaliczność maleje w okresie od lewej do prawej.', 'II.6'],
  [2, 'Co wzrasta o jeden przy przejściu do następnego pierwiastka w okresie?', 'Liczba protonów i liczba elektronów', ['Liczba powłok', 'Numer okresu', 'Tylko liczba neutronów'], 'Kolejny pierwiastek ma Z większe o 1.', 'II.6'],
  [3, 'Dlaczego gazy szlachetne są mało reaktywne?', 'Mają trwałą zapełnioną zewnętrzną powłokę (hel 2, pozostałe 8 elektronów)', ['Nie mają elektronów', 'Nie mają protonów', 'Są metalami'], 'Taki układ elektronów jest bardzo trwały.', 'II.6'],
  [3, 'Które dwa pierwiastki mają taką samą liczbę elektronów walencyjnych?', 'Tlen i siarka', ['Tlen i fluor', 'Sód i magnez', 'Azot i węgiel'], 'Oba leżą w grupie 16 i mają 6 elektronów walencyjnych.', 'II.6'],
]);

const CZASTECZKI = ['H₂', 'O₂', 'N₂', 'Cl₂', 'H₂O', 'CO₂', 'HCl', 'NH₃', 'CH₄'];
const zapisy = zadania('chem7.czasteczki.zapisy', ['II.7'], (los, poziom, klucz) => {
  const w = los.wybierz(poziom === 1 ? CZASTECZKI.slice(0, 5) : CZASTECZKI);
  const k = los.calkowita(2, poziom === 3 ? 7 : 4);
  const atomow = Object.values(rozbierz(w).atomy).reduce((a, b) => a + b, 0);
  if (poziom > 1 && los.calkowita(0, 1)) {
    return liczbowe({ klucz: klucz('atomy', k, w), tresc: `Ile atomów łącznie przedstawia zapis ${k}${w}?`, wynik: k * atomow, bledy: [atomow, k, k + atomow], omowienie: `Liczba atomów w jednej cząsteczce ${w}: ${atomow}. Razem: ${k} · ${atomow} = ${k * atomow}.` });
  }
  const czasteczek = `${k} ${k < 5 ? 'cząsteczki' : 'cząsteczek'} ${w}`;
  return slowne(klucz('sens', k, w), `Co oznacza zapis ${k}${w}?`, czasteczek,
    [`Jedną cząsteczkę złożoną z ${k} atomów`, `Atomy jednego pierwiastka w liczbie ${k}`, `Mieszaninę ${k} pierwiastków`, `Jon o ładunku ${k}`],
    'Liczba przed wzorem (współczynnik) mówi, ile jest cząsteczek; indeks dolny – ile atomów w jednej cząsteczce.');
});

const wiazania = bank('chem7.czasteczki.wiazania', [
  [1, 'Czym różni się cząsteczka od atomu?', 'Cząsteczka składa się z co najmniej dwóch połączonych atomów', ['Atom składa się z cząsteczek', 'Cząsteczka nie ma masy', 'Niczym'], 'Np. O₂ to cząsteczka z dwóch atomów tlenu.', 'II.7'],
  [2, 'Co oznacza zapis 2H, a co H₂?', '2H to dwa osobne atomy, H₂ to jedna cząsteczka z dwóch atomów', ['2H to jedna cząsteczka, H₂ to dwa atomy', 'Oba oznaczają to samo', '2H to dwie cząsteczki, H₂ to jeden atom'], 'Współczynnik liczy drobiny, indeks atomy w drobinie.', 'II.7'],
  [1, 'Które elektrony biorą udział w tworzeniu wiązań chemicznych?', 'Elektrony zewnętrznej powłoki', ['Elektrony najbliższe jądra', 'Protony', 'Neutrony'], 'Są to elektrony walencyjne.', 'II.8'],
  [1, 'Na czym polega wiązanie kowalencyjne?', 'Na uwspólnieniu par elektronowych', ['Na przyciąganiu jonów', 'Na wymianie protonów', 'Na łączeniu jąder'], 'Atomy niemetali współdzielą elektrony.', 'II.8'],
  [1, 'W którym związku występuje wiązanie jonowe?', 'NaCl', ['H₂', 'CH₄', 'Cl₂'], 'Metal i niemetal o dużej różnicy elektroujemności tworzą jony.', 'II.8'],
  [2, 'Co decyduje o rodzaju wiązania między atomami?', 'Różnica elektroujemności', ['Kolor pierwiastków', 'Liczba neutronów', 'Stan skupienia'], 'Duża różnica elektroujemności sprzyja wiązaniu jonowemu.', 'II.8'],
  [3, 'Dlaczego atomy łączą się w cząsteczki lub jony?', 'Dążą do trwałego układu elektronów, jaki mają gazy szlachetne', ['Aby zwiększyć liczbę protonów', 'Aby stracić jądro', 'Aby zmienić się w neutrony'], 'Reguła dubletu i oktetu.', 'II.8'],
  [1, 'Ile wspólnych par elektronowych łączy atomy w cząsteczce H₂?', '1', ['2', '3', '0'], 'Wzór strukturalny H–H.', 'II.9'],
  [2, 'Jaki wzór strukturalny ma dwutlenek węgla CO₂?', 'O=C=O', ['O–C–O', 'C=O=O', 'C≡O–O'], 'Węgiel jest czterowartościowy, tlen dwuwartościowy.', 'II.9'],
  [2, 'Ile wspólnych par elektronowych łączy atomy w cząsteczce N₂?', '3', ['1', '2', '6'], 'Azot tworzy wiązanie potrójne N≡N.', 'II.9'],
  [2, 'Który wzór sumaryczny ma metan?', 'CH₄', ['C₄H', 'CH₃', 'C₂H₄'], 'Węgiel tworzy cztery wiązania z atomami wodoru.', 'II.9'],
  [3, 'Ile wiązań N–H jest w cząsteczce amoniaku NH₃?', '3', ['1', '4', '5'], 'Azot tworzy trzy pojedyncze wiązania i ma jedną wolną parę elektronową.', 'II.9'],
]);

const JONY = [...KATIONY.filter((k) => ['Na', 'K', 'Mg', 'Ca', 'Al'].includes(k[0])).map(([s, q]) => [s, q]), ['O', -2], ['S', -2], ['Cl', -1]];
const jonyOblicz = zadania('chem7.jony.oblicz', ['II.10'], (los, poziom, klucz) => {
  const [s, q] = los.wybierz(JONY);
  const [z, , nazwa] = PIERWIASTKI.find((p) => p[1] === s);
  const typ = los.wybierz(['zapis', 'e', ...(poziom > 1 ? ['p', 'typ'] : [])]);
  const zapis = jon(s, q);
  if (typ === 'zapis') {
    return slowne(klucz('zapis', s), `Jaki trwały jon tworzy ${nazwa} (${s})?`, zapis, [jon(s, -q), jon(s, q > 0 ? (q === 1 ? 2 : q - 1) : q - 1), jon(s, q > 0 ? q + 1 : (q === -1 ? -2 : -1)), `${s}⁰`],
      `${nazwa} ${q > 0 ? `oddaje elektrony: ${q}, powstaje kation` : `przyjmuje elektrony: ${-q}, powstaje anion`} ${zapis}.`);
  }
  if (typ === 'typ') {
    return slowne(klucz('typ', s), `Czym jest drobina ${zapis}?`, q > 0 ? 'Kationem' : 'Anionem', [q > 0 ? 'Anionem' : 'Kationem', 'Obojętnym atomem', 'Cząsteczką'], 'Jon dodatni to kation, ujemny to anion.');
  }
  const wynik = typ === 'e' ? z - q : z;
  return liczbowe({ klucz: klucz(typ, z, q), tresc: `Ile ${typ === 'e' ? 'elektronów' : 'protonów'} ma jon ${zapis} (Z = ${z})?`, wynik, bledy: [z + q, typ === 'e' ? z : z - q, Math.abs(q)], omowienie: typ === 'e' ? `Liczba elektronów = Z − ładunek jonu = ${z} − (${q}) = ${wynik}.` : `Ładunek nie zmienia liczby protonów: jest ich ${z}.` });
});

const zwiazki = bank('chem7.jony.zwiazki', [
  [1, 'Które jony tworzą chlorek sodu NaCl?', 'Na⁺ i Cl⁻', ['Na⁻ i Cl⁺', 'Na²⁺ i Cl²⁻', 'Na⁺ i Cl⁺'], 'Sód oddaje jeden elektron chlorowi.', 'II.10'],
  [2, 'Które jony występują w tlenku magnezu MgO?', 'Mg²⁺ i O²⁻', ['Mg⁺ i O⁻', 'Mg²⁻ i O²⁺', 'Mg³⁺ i O³⁻'], 'Magnez oddaje dwa elektrony tlenowi.', 'II.10'],
  [2, 'Które jony występują w wodorotlenku sodu NaOH?', 'Na⁺ i OH⁻', ['Na⁻ i OH⁺', 'NaO⁻ i H⁺', 'Na⁺ i H⁻'], 'Grupa wodorotlenowa tworzy anion OH⁻.', 'II.10'],
  [1, 'Która właściwość jest typowa dla związków jonowych, np. NaCl?', 'Wysoka temperatura topnienia', ['Bardzo niska temperatura wrzenia', 'Stan gazowy w temperaturze pokojowej', 'Brak przewodnictwa po stopieniu'], 'Jony silnie się przyciągają.', 'II.11'],
  [2, 'Kiedy sól kuchenna przewodzi prąd elektryczny?', 'Po rozpuszczeniu w wodzie lub stopieniu', ['Tylko w kryształach', 'Nigdy', 'Tylko po schłodzeniu'], 'Prąd przewodzą ruchliwe jony.', 'II.11'],
  [2, 'W tabeli: substancja X topi się w 801 °C i jej roztwór przewodzi prąd, substancja Y topi się w 0 °C, a w czystej postaci przewodzi bardzo słabo. Jaki rodzaj wiązań ma X?', 'Jonowe', ['Kowalencyjne', 'Żadne', 'Nie można mieć wiązań w ciele stałym'], 'Wysoka temperatura topnienia i przewodzący roztwór wskazują na budowę jonową.', 'II.11'],
  [3, 'Który zestaw cech częściej opisuje związek kowalencyjny?', 'Niska temperatura topnienia i słabe przewodzenie prądu', ['Bardzo wysoka temperatura topnienia i przewodzenie po stopieniu', 'Budowa z kationów i anionów', 'Zawsze dobra rozpuszczalność w wodzie'], 'Siły między cząsteczkami są na ogół słabsze niż między jonami.', 'II.11'],
  [1, 'Który z tych związków ma budowę jonową?', 'MgO', ['CO₂', 'H₂O', 'CH₄'], 'MgO powstaje z metalu i niemetalu.', 'II.11'],
]);

// Wartościowość z układu okresowego: grupa → [względem wodoru, maksymalna względem tlenu].
const WARTOSCIOWOSCI = { 1: [1, 1], 2: [2, 2], 13: [3, 3], 14: [4, 4], 15: [3, 5], 16: [2, 6], 17: [1, 7] };
const zGrupy = zadania('chem7.wartosciowosc.uklad', ['II.12'], (los, poziom, klucz) => {
  const p = los.wybierz(GLOWNE.filter((x) => WARTOSCIOWOSCI[x[5]] && !['H', 'O', 'F'].includes(x[1])));
  const tlen = poziom === 1 ? 1 : los.calkowita(0, 1);
  const w = WARTOSCIOWOSCI[p[5]][tlen];
  const co = tlen ? 'maksymalną wartościowość względem tlenu' : 'wartościowość względem wodoru';
  return slowne(klucz(tlen ? 'tlen' : 'wodor', p[1]), `Pierwiastek ${p[2]} (${p[1]}) leży w grupie ${p[5]}. Podaj ${co}.`, RZYMSKIE[w],
    inne(los, RZYMSKIE[w], RZYMSKIE.slice(1, 8)), `Dla grupy ${p[5]}: względem wodoru ${RZYMSKIE[WARTOSCIOWOSCI[p[5]][0]]}, maksymalnie względem tlenu ${RZYMSKIE[WARTOSCIOWOSCI[p[5]][1]]}.`);
});

const tlenki = zadania('chem7.tlenki.wzory', ['II.13'], (los, poziom, klucz) => {
  const t = los.wybierz(poziom === 1 ? TLENKI.filter((x) => !x[3]).concat(TLENKI.filter((x) => ['C', 'S'].includes(x[0]))) : TLENKI);
  const [s, , w] = t;
  const wzor = wzorTlenku(s, w);
  const nazwa = nazwaTlenku(t);
  const typ = los.wybierz(['nazwa', 'wzor', 'wart', ...(poziom > 1 ? ['zwart'] : [])]);
  const inneW = [1, 2, 3, 4, 5, 6].filter((x) => x !== w);
  const omow = `W ${nazwa.replace('tlenek', 'tlenku')} (${wzor}) wartościowość ${s} to ${RZYMSKIE[w]}, a tlenu II.`;
  if (typ === 'nazwa') {
    const zle = t[3] ? inneW.slice(0, 3).map((x) => nazwaTlenku([s, t[1], x, true])) : inne(los, nazwa, TLENKI.filter((x) => !x[3]).map(nazwaTlenku), 3);
    return slowne(klucz('nazwa', s, w), `Jaką nazwę ma tlenek o wzorze ${wzor}?`, nazwa, zle, omow);
  }
  if (typ === 'wart') {
    return slowne(klucz('wart', s, w), `Jaką wartościowość ma pierwiastek ${s} w związku ${wzor}?`, RZYMSKIE[w], inneW.map((x) => RZYMSKIE[x]), omow);
  }
  const zle = [...new Set([`${s}O`, `${s}O₂`, `${s}O₃`, `${s}₂O`, `${s}₂O₃`, `${s}₂O₅`, `${s}O${dolny(4)}`])].filter((x) => x !== wzor);
  const pytanie = typ === 'wzor' ? `Jaki wzór ma ${nazwa}?` : `Pierwiastek ${s} ma w tlenku wartościowość ${RZYMSKIE[w]}. Jaki jest wzór tego tlenku?`;
  return slowne(klucz(typ, s, w), pytanie, wzor, inne(los, wzor, zle), omow);
});

export default [atom, atomOblicz, czastki, izotopy, okresowosc, zapisy, wiazania, jonyOblicz, zwiazki, zGrupy, tlenki];
