// Sole (VII.1–VII.6).

import { bank, zadania, slowne, inne } from './pomoc.js';
import { SOLE, KATIONY, RESZTY, STRACENIA, wzorSoli, nazwaSoli, jon, czyZbilansowane, piszRownanie, czytajRownanie, dolny } from './dane.js';

const zobojetnianie = bank('chem8.zobojetnianie.pojecia', [
  [1, 'Jakie są produkty reakcji HCl z NaOH?', 'Chlorek sodu i woda', ['Chlor i wodór', 'Tlenek sodu i kwas', 'Wodorek sodu i tlen'], 'HCl + NaOH → NaCl + H₂O.', 'VII.1'],
  [1, 'Które równanie jonowe (skrócone) opisuje zobojętnianie?', 'H⁺ + OH⁻ → H₂O', ['Na⁺ + Cl⁻ → NaCl', 'H₂ + O → H₂O', 'H⁺ + Cl⁻ → HCl'], 'Jony Na⁺ i Cl⁻ pozostają w roztworze.', 'VII.1'],
  [2, 'Do NaOH z fenoloftaleiną wkraplano kwas solny, aż malinowa barwa zniknęła. Co się stało?', 'Zasada została zobojętniona', ['Fenoloftaleina wyparowała', 'Powstała zasada silniejsza', 'Nie zaszła żadna reakcja'], 'Zniknięcie barwy oznacza, że roztwór przestał być zasadowy.', 'VII.1'],
  [2, 'Które równanie przedstawia zapis jonowy pełny reakcji HCl z NaOH?', 'H⁺ + Cl⁻ + Na⁺ + OH⁻ → Na⁺ + Cl⁻ + H₂O', ['H⁺ + Cl⁻ + Na⁺ + OH⁻ → NaCl + H + OH', 'HCl + Na⁺ + OH⁻ → Na + Cl + H₂O', 'H⁺ + Na⁺ → NaH²⁺'], 'Kwas, zasada i sól są zdysocjowane, woda nie.', 'VII.1'],
  [3, 'Po zobojętnieniu HCl zasadą NaOH odparowano wodę. Co zostało na szkiełku?', 'Kryształy chlorku sodu', ['Czysty sód', 'Kryształy wodorotlenku sodu', 'Nic, bo sól to gaz'], 'Sól krystalizuje po odparowaniu wody (ogrzewanie pod opieką nauczyciela).', 'VII.1'],
  [3, 'Czy przy zobojętnianiu temperatura roztworu rośnie, maleje czy się nie zmienia?', 'Rośnie, bo reakcja jest egzotermiczna', ['Maleje, bo reakcja jest endotermiczna', 'Nie zmienia się nigdy', 'Spada do zera'], 'Łączenie H⁺ z OH⁻ wydziela ciepło.', 'VII.1'],
]);

const wzory = zadania('chem8.sole-wzory-i-nazwy.zadania', ['VII.2'], (los, poziom, klucz) => {
  const pula = SOLE.filter(([k, r]) => poziom > 1 || (k[1] <= 2 && !k[3] && r[0] !== 'SO₃' && r[0] !== 'PO₄'));
  const [kat, res] = los.wybierz(pula);
  const wzor = wzorSoli(kat, res);
  const nazwa = nazwaSoli(kat, res);
  if (los.calkowita(0, 1)) {
    const zle = [...RESZTY.filter((r) => r !== res).map((r) => nazwaSoli(kat, r)), ...KATIONY.filter((k) => k[0] !== kat[0]).map((k) => nazwaSoli(k, res))];
    // Metal o kilku wartościowościach: ta sama sól z inną wartościowością zawsze jest wśród odpowiedzi.
    const inna = { Fe: { 2: 3, 3: 2 }, Cu: { 2: 1 }, Pb: { 2: 4 } }[kat[0]]?.[kat[1]];
    const bledne = inna ? [nazwaSoli([kat[0], inna, kat[2], true], res), ...inne(los, nazwa, zle, 2)] : inne(los, nazwa, zle);
    return slowne(klucz('nazwa', kat[0], kat[1], res[0]), `Jaką nazwę ma sól o wzorze ${wzor}?`, nazwa, bledne, `${wzor} to ${nazwa}.`);
  }
  const reszta = /[₀-₉]/.test(res[0]) ? `(${res[0]})` : res[0];
  const zle = [`${kat[0]}${res[0]}`, `${kat[0]}${dolny(2)}${res[0]}`, `${kat[0]}${reszta}${dolny(2)}`, `${kat[0]}${dolny(3)}${res[0]}`, `${kat[0]}${reszta}${dolny(3)}`, `${kat[0]}${dolny(2)}${reszta}${dolny(3)}`, `${kat[0]}${dolny(3)}${reszta}${dolny(2)}`];
  return slowne(klucz('wzor', kat[0], kat[1], res[0]), `Jaki wzór ma sól: ${nazwa}?`, wzor, inne(los, wzor, zle.filter((z) => z !== wzor)),
    `Ładunki jonów muszą się znosić: ${jon(kat[0], kat[1])} i ${jon(res[0], -res[1])} dają ${wzor}.`);
});

// Metody otrzymywania soli wymagane w VII.3.
export const OTRZYMYWANIE = Object.freeze([
  ['kwas + wodorotlenek', 'HCl + NaOH → NaCl + H₂O'], ['kwas + wodorotlenek', 'H₂SO₄ + 2KOH → K₂SO₄ + 2H₂O'],
  ['kwas + wodorotlenek', '2HNO₃ + Ca(OH)₂ → Ca(NO₃)₂ + 2H₂O'], ['kwas + wodorotlenek', 'H₃PO₄ + 3NaOH → Na₃PO₄ + 3H₂O'],
  ['kwas + tlenek metalu', '2HCl + MgO → MgCl₂ + H₂O'], ['kwas + tlenek metalu', 'H₂SO₄ + CuO → CuSO₄ + H₂O'],
  ['kwas + tlenek metalu', '6HNO₃ + Al₂O₃ → 2Al(NO₃)₃ + 3H₂O'], ['kwas + tlenek metalu', '2HCl + CaO → CaCl₂ + H₂O'],
  ['kwas + metal', '2HCl + Mg → MgCl₂ + H₂'], ['kwas + metal', 'H₂SO₄ + Ca → CaSO₄ + H₂'], ['kwas + metal', '2HCl + Ca → CaCl₂ + H₂'],
  ['wodorotlenek + tlenek niemetalu', '2NaOH + CO₂ → Na₂CO₃ + H₂O'], ['wodorotlenek + tlenek niemetalu', 'Ca(OH)₂ + SO₂ → CaSO₃ + H₂O'],
  ['wodorotlenek + tlenek niemetalu', '2KOH + SO₃ → K₂SO₄ + H₂O'], ['wodorotlenek + tlenek niemetalu', 'Ca(OH)₂ + CO₂ → CaCO₃ + H₂O'],
  // sód i potas: tylko zapis równania (dopisane na końcu, by nie zmieniać kluczy pozostałych)
  ['kwas + metal', '2HCl + 2Na → 2NaCl + H₂'], ['kwas + metal', 'H₂SO₄ + 2K → K₂SO₄ + H₂'],
]);
const otrzymywanie = zadania('chem8.otrzymywanie-soli.rownania', ['VII.3'], (los, poziom, klucz) => {
  const i = los.calkowita(0, OTRZYMYWANIE.length - 1);
  const [typ, rownanie] = OTRZYMYWANIE[i];
  const { l, p } = czytajRownanie(rownanie);
  const zakaz = / (Na|K) →/.test(rownanie) ? ' To tylko zapis: reakcji sodu i potasu z kwasami nie wolno wykonywać.' : '';
  if (poziom === 1 || los.calkowita(0, 1)) {
    return slowne(klucz('typ', i), `Jakim sposobem powstaje sól w reakcji: ${rownanie}?`, typ, inne(los, typ, ['kwas + wodorotlenek', 'kwas + tlenek metalu', 'kwas + metal', 'wodorotlenek + tlenek niemetalu', 'metal + woda']), `Substraty to: ${typ}.${zakaz}`);
  }
  const zle = new Set([piszRownanie({ l: l.map(([, w]) => [1, w]), p: p.map(([, w]) => [1, w]) })]);
  const wsz = [...l, ...p];
  wsz.forEach(([k], j) => {
    for (const nowy of [k + 1, k - 1, k * 2]) {
      if (nowy < 1) continue;
      const wsp = wsz.map((x, n) => (n === j ? nowy : x[0]));
      zle.add(piszRownanie({ l: l.map(([, w], n) => [wsp[n], w]), p: p.map(([, w], n) => [wsp[l.length + n], w]) }));
    }
  });
  const szkielet = piszRownanie({ l: l.map(([, w]) => [1, w]), p: p.map(([, w]) => [1, w]) });
  return slowne(klucz('rown', i), `Które równanie reakcji otrzymywania soli jest poprawnie zbilansowane (schemat: ${szkielet})?`, rownanie,
    los.tasuj([...zle].filter((z) => !czyZbilansowane(z))).slice(0, 6), `${rownanie} – metoda: ${typ}.${zakaz}`);
});

const otrzymywaniePojecia = bank('chem8.otrzymywanie-soli.pojecia', [
  [1, 'Który metal reaguje z rozcieńczonym kwasem solnym z wydzieleniem wodoru?', 'Magnez', ['Miedź', 'Srebro', 'Złoto'], 'Miedź i srebro nie wypierają wodoru z kwasu solnego.', 'VII.3'],
  [2, 'Jaki produkt oprócz soli powstaje w reakcji kwasu z tlenkiem metalu?', 'Woda', ['Wodór', 'Tlen', 'Dwutlenek węgla'], 'Tlen z tlenku łączy się z wodorem z kwasu.', 'VII.3'],
  [2, 'Dlaczego sodu i potasu nie używa się w szkole do otrzymywania soli z kwasem?', 'Reakcja jest bardzo gwałtowna i niebezpieczna', ['Sód i potas nie reagują z kwasami', 'Sole sodu nie istnieją', 'Kwas nie zawiera wodoru'], 'Takich reakcji nie wolno wykonywać; znamy je tylko z równań.', 'VII.3'],
]);

const dysocjacja = zadania('chem8.dysocjacja-soli.rownania', ['VII.4'], (los, poziom, klucz) => {
  // sole dobrze rozpuszczalne w wodzie
  const pula = SOLE.filter(([k, r]) => (['Na', 'K'].includes(k[0]) || r[0] === 'NO₃' || (r[0] === 'Cl' && !['Ag', 'Pb'].includes(k[0])) || (r[0] === 'SO₄' && ['Mg', 'Zn', 'Cu', 'Al'].includes(k[0]))));
  const [kat, res] = los.wybierz(poziom === 1 ? pula.filter(([k]) => k[1] === 1) : pula);
  const wzor = wzorSoli(kat, res);
  const nk = res[1] / gcd(kat[1], res[1]);
  const na = kat[1] / gcd(kat[1], res[1]);
  const zapis = (a, b, q, r) => `${wzor} → ${a > 1 ? a : ''}${jon(kat[0], q)} + ${b > 1 ? b : ''}${jon(res[0], -r)}`;
  const dobra = zapis(nk, na, kat[1], res[1]);
  const zle = [zapis(na, nk, kat[1], res[1]), zapis(1, 1, kat[1], res[1]), zapis(nk, na, res[1], kat[1]), zapis(nk, na, kat[1] === 1 ? 2 : 1, res[1]),
    zapis(nk, na, kat[1], res[1] === 1 ? 2 : 1), zapis(nk + 1, na, kat[1], res[1]), zapis(nk, na + 1, kat[1], res[1])].filter((z) => z !== dobra);
  return slowne(klucz('dys', kat[0], kat[1], res[0]), `Które równanie dysocjacji elektrolitycznej soli ${wzor} (${nazwaSoli(kat, res)}) jest poprawne?`, dobra, zle,
    `${dobra}. Sumaryczny ładunek po prawej stronie wynosi zero.`);
});
function gcd(a, b) { return b ? gcd(b, a % b) : a; }

const stracenia = zadania('chem8.stracanie.zadania', ['VII.5'], (los, poziom, klucz) => {
  const i = los.calkowita(0, STRACENIA.length - 1);
  const [czast, jonowo, osad, barwa] = STRACENIA[i];
  const typ = poziom === 1 ? los.wybierz(['osad', 'barwa']) : los.wybierz(['osad', 'jonowo', 'czast', 'barwa']);
  const substraty = czytajRownanie(czast).l.map(([, w]) => w).join(' i ');
  const omow = `${czast}; zapis jonowy: ${jonowo}.`;
  if (typ === 'osad') {
    const produkty = czytajRownanie(czast).p.map(([, w]) => w);
    return slowne(klucz('osad', i), `Po zmieszaniu roztworów ${substraty} wytrąca się osad. Jaki to związek?`, osad, [...produkty.filter((w) => w !== osad), ...inne(los, osad, STRACENIA.map((s) => s[2]), 3)], omow);
  }
  if (typ === 'barwa') {
    return slowne(klucz('barwa', i), `Jaką barwę ma osad ${osad} powstający po zmieszaniu roztworów ${substraty}?`, barwa, inne(los, barwa, ['biała', 'niebieska', 'brunatna', 'żółta', 'czarna', 'zielona']), omow);
  }
  if (typ === 'jonowo') {
    return slowne(klucz('jonowo', i), `Który skrócony zapis jonowy odpowiada reakcji: ${czast}?`, jonowo, inne(los, jonowo, [...STRACENIA.map((s) => s[1]), 'Na⁺ + Cl⁻ → NaCl', 'K⁺ + NO₃⁻ → KNO₃']), omow);
  }
  return slowne(klucz('czast', i), `Które równanie cząsteczkowe odpowiada zapisowi jonowemu ${jonowo}?`, czast, inne(los, czast, STRACENIA.map((s) => s[0])), omow);
});

const rozpuszczalnosc = bank('chem8.stracanie.tablica', [
  [1, 'Która grupa soli jest (w szkolnej tablicy) zawsze dobrze rozpuszczalna w wodzie?', 'Azotany(V)', ['Węglany', 'Fosforany(V)', 'Siarczki'], 'Wszystkie azotany(V) dobrze się rozpuszczają.', 'VII.5'],
  [1, 'Czym jest reakcja strąceniowa?', 'Reakcją w roztworze, w której powstaje trudno rozpuszczalny osad', ['Parowaniem roztworu', 'Rozpuszczaniem soli w wodzie', 'Spalaniem soli'], 'Jony łączą się w substancję trudno rozpuszczalną.', 'VII.5'],
  [2, 'Która para roztworów NIE da osadu?', 'NaCl i KNO₃', ['AgNO₃ i NaCl', 'BaCl₂ i Na₂SO₄', 'CuSO₄ i NaOH'], 'Wszystkie możliwe produkty (KCl, NaNO₃) są rozpuszczalne.', 'VII.5'],
  [2, 'Z tablicy: AgCl jest trudno rozpuszczalny, a AgNO₃ i NaNO₃ rozpuszczalne. Co zaobserwujesz po zmieszaniu roztworów AgNO₃ i NaCl?', 'Biały osad', ['Wydzielanie gazu', 'Brak zmian, bo wszystko się rozpuszcza', 'Niebieską barwę roztworu'], 'Strąca się chlorek srebra.', 'VII.5'],
  [3, 'Które roztwory pozwolą otrzymać osad BaSO₄?', 'Ba(NO₃)₂ i K₂SO₄', ['BaCl₂ i KNO₃', 'Na₂SO₄ i KCl', 'Ba(NO₃)₂ i NaCl'], 'Potrzebne są jony Ba²⁺ i SO₄²⁻.', 'VII.5'],
  [3, 'Jak otrzymać osad węglanu wapnia w doświadczeniu?', 'Zmieszać roztwory chlorku wapnia i węglanu sodu', ['Rozpuścić sól kuchenną w wodzie wapiennej', 'Ogrzać roztwór chlorku wapnia', 'Zmieszać roztwory KNO₃ i NaCl'], 'CaCl₂ + Na₂CO₃ → CaCO₃ + 2NaCl.', 'VII.5'],
]);

const zastosowania = bank('chem8.zastosowania-soli.pojecia', [
  [1, 'Która sól jest przyprawą i środkiem konserwującym żywność?', 'Chlorek sodu', ['Siarczan(VI) miedzi(II)', 'Węglan wapnia', 'Chlorek srebra'], 'NaCl to sól kuchenna.', 'VII.6'],
  [1, 'Która sól jest głównym składnikiem wapieni, marmuru i kredy?', 'Węglan wapnia', ['Chlorek potasu', 'Azotan(V) sodu', 'Siarczan(VI) magnezu'], 'CaCO₃ to ważny surowiec budowlany.', 'VII.6'],
  [1, 'Azotany(V) stosuje się głównie jako:', 'nawozy sztuczne', ['materiały ścierne', 'paliwo do samochodów', 'gazy do balonów'], 'Azot jest potrzebny roślinom.', 'VII.6'],
  [2, 'Która sól w postaci uwodnionej jest gipsem stosowanym do usztywniania i w budownictwie?', 'Siarczan(VI) wapnia', ['Chlorek wapnia', 'Fosforan(V) sodu', 'Azotan(V) wapnia'], 'CaSO₄ z wodą krystalizacyjną to gips.', 'VII.6'],
  [2, 'Fosforany(V) wapnia występują w:', 'kościach i zębach', ['czystym powietrzu', 'paliwie rakietowym wyłącznie', 'cukrze spożywczym'], 'Ca₃(PO₄)₂ i pokrewne związki budują szkielet.', 'VII.6'],
  [2, 'Którą sól stosuje się zimą do posypywania dróg?', 'Chlorek sodu', ['Siarczan(VI) baru', 'Węglan miedzi(II)', 'Fosforan(V) srebra'], 'Sól obniża temperaturę krzepnięcia wody, ale szkodzi roślinom i przyspiesza korozję.', 'VII.6'],
  [3, 'Dlaczego nadmiar nawozów azotanowych i fosforanowych szkodzi środowisku?', 'Spływa do wód i powoduje ich przeżyźnienie (eutrofizację)', ['Usuwa azot z wód', 'Tworzy warstwę ozonową', 'Zamienia wodę w kwas solny'], 'Glony rozrastają się i brakuje tlenu.', 'VII.6'],
  [3, 'Który związek stosuje się jako kontrast w badaniach rentgenowskich, bo jest praktycznie nierozpuszczalny?', 'BaSO₄', ['BaCl₂', 'Ba(NO₃)₂', 'AgNO₃'], 'Rozpuszczalne związki baru są trujące, a BaSO₄ się nie rozpuszcza.', 'VII.6'],
]);

export default [zobojetnianie, wzory, otrzymywanie, otrzymywaniePojecia, dysocjacja, stracenia, rozpuszczalnosc, zastosowania];
