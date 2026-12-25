// Praca, moc, energia (III.1–III.5).

import { bank, obliczeniowy, liczbowe, razy, przez, l, jm, Q } from './pomoc.js';

const pracaPojecia = bank('fiz7.praca.pojecia', [
  [1, 'Jaka jest jednostka pracy w układzie SI?', 'dżul (J)', ['wat (W)', 'niuton (N)', 'paskal (Pa)'], '1 J = 1 N · 1 m.'],
  [1, 'Kiedy siła wykonuje pracę mechaniczną?', 'Gdy ciało przemieszcza się w kierunku działania siły', ['Gdy ktoś tylko mocno ściska ścianę', 'Zawsze, gdy działa siła', 'Gdy ciało stoi w miejscu'], 'Bez przemieszczenia w kierunku siły praca nie jest wykonana.'],
  [2, 'Uczeń przez minutę trzyma nieruchomo ciężką torbę. Jaką pracę mechaniczną wykonuje siła na torbie?', 'Zerową', ['Równą ciężarowi torby', 'Równą iloczynowi ciężaru i czasu', 'Bardzo dużą, bo jest zmęczony'], 'Torba się nie przemieszcza, więc praca mechaniczna na niej wynosi zero.'],
  [3, 'Walizkę niesie się po poziomej podłodze ze stałą prędkością, trzymając ją za rączkę. Jaką pracę wykonuje siła pionowa podtrzymująca walizkę?', 'Zerową, bo siła jest prostopadła do przemieszczenia', ['Równą ciężarowi razy drogę', 'Równą masie razy drogę', 'Ujemną, równą ciężarowi razy wysokość'], 'Siła prostopadła do ruchu nie wykonuje pracy.'],
  [2, 'Co się stanie z wykonaną pracą, gdy przy tej samej sile droga będzie 3 razy dłuższa (w kierunku siły)?', 'Wzrośnie 3 razy', ['Zmaleje 3 razy', 'Nie zmieni się', 'Wzrośnie 9 razy'], 'W = F · s, praca jest proporcjonalna do drogi.'],
]);

const pracaOblicz = obliczeniowy('fiz7.praca.oblicz', (los, poziom, klucz) => {
  const typ = los.wybierz(poziom === 1 ? ['W'] : ['W', 'F', 's', 'podnoszenie']);
  const F = los.calkowita(2, 30) * 5;
  const s = los.calkowita(2, 20);
  if (typ === 'W') return liczbowe({ klucz: klucz('W', F, s), tresc: `Siła ${jm(F, 'N')} przesuwa ciało o ${jm(s, 'm')} w kierunku jej działania. Oblicz wykonaną pracę.`, wynik: F * s, jednostka: 'J', bledy: [przez(F, s), F + s, F * s * 10], omowienie: `W = F · s = ${F} N · ${s} m = ${F * s} J.` });
  if (typ === 'F') return liczbowe({ klucz: klucz('F', F * s, s), tresc: `Przy przesunięciu ciała o ${jm(s, 'm')} wykonano pracę ${jm(F * s, 'J')}. Jaką siłą działano w kierunku ruchu?`, wynik: F, jednostka: 'N', bledy: [F * s * s, F * s, F * s - s], omowienie: `F = W : s = ${F * s} J : ${s} m = ${F} N.` });
  if (typ === 's') return liczbowe({ klucz: klucz('s', F * s, F), tresc: `Siła ${jm(F, 'N')} wykonała pracę ${jm(F * s, 'J')}. O ile przesunęło się ciało w kierunku tej siły?`, wynik: s, jednostka: 'm', bledy: [F * s * F, F * s - F, s * 10], omowienie: `s = W : F = ${F * s} J : ${F} N = ${s} m.` });
  const m = los.calkowita(2, 30);
  return liczbowe({ klucz: klucz('h', m, s), tresc: `Skrzynię o masie ${jm(m, 'kg')} podniesiono ruchem jednostajnym na wysokość ${jm(s, 'm')}. Jaką pracę wykonała siła podnosząca? Przyjmij g = 10 N/kg.`, wynik: m * 10 * s, jednostka: 'J', bledy: [m * s, m * 10, przez(m * 10, s)], omowienie: `Siła równa ciężarowi: ${m} · 10 = ${m * 10} N; W = ${m * 10} N · ${s} m = ${m * 10 * s} J.` });
});

const mocPojecia = bank('fiz7.moc.pojecia', [
  [1, 'Jaka jest jednostka mocy w układzie SI?', 'wat (W)', ['dżul (J)', 'niuton (N)', 'kilogram (kg)'], '1 W = 1 J : 1 s.'],
  [1, 'Co określa moc urządzenia?', 'Jak dużą pracę wykonuje w jednostce czasu', ['Jak dużo waży', 'Jak długo może pracować', 'Jaką ma objętość'], 'Moc to szybkość wykonywania pracy.'],
  [2, 'Dwie osoby wniosły takie same worki na to samo piętro, A w 20 s, B w 40 s. Które zdanie jest prawdziwe?', 'Wykonały taką samą pracę, a A miała większą moc', ['A wykonała większą pracę', 'B miała większą moc', 'Wykonały taką samą pracę i miały taką samą moc'], 'Praca ta sama, ale krótszy czas oznacza większą moc.'],
  [3, 'Silnik o mocy 2 kW w porównaniu z silnikiem o mocy 1 kW wykonuje w tym samym czasie:', 'Dwa razy większą pracę', ['Tę samą pracę', 'Dwa razy mniejszą pracę', 'Cztery razy większą pracę'], 'W = P · t.'],
  [2, 'Który zapis oznacza moc?', '750 W', ['750 J', '750 N', '750 Pa'], 'Waty (W) to jednostka mocy.'],
]);

const mocOblicz = obliczeniowy('fiz7.moc.oblicz', (los, poziom, klucz) => {
  const typ = los.wybierz(poziom === 1 ? ['P'] : ['P', 'W', 't', 'kW']);
  const P = los.calkowita(2, 40) * 25;
  const t = los.calkowita(2, 30);
  const W = P * t;
  if (typ === 'P') return liczbowe({ klucz: klucz('P', W, t), tresc: `Urządzenie wykonało pracę ${jm(W, 'J')} w czasie ${jm(t, 's')}. Oblicz jego moc.`, wynik: P, jednostka: 'W', bledy: [W * t, W, W - t], omowienie: `P = W : t = ${W} J : ${t} s = ${P} W.` });
  if (typ === 'W') return liczbowe({ klucz: klucz('W', P, t), tresc: `Silnik o mocy ${jm(P, 'W')} pracuje przez ${jm(t, 's')}. Jaką pracę wykona?`, wynik: W, jednostka: 'J', bledy: [przez(P, t), P + t, W * 60], omowienie: `W = P · t = ${P} W · ${t} s = ${W} J.` });
  if (typ === 't') return liczbowe({ klucz: klucz('t', W, P), tresc: `W jakim czasie urządzenie o mocy ${jm(P, 'W')} wykona pracę ${jm(W, 'J')}?`, wynik: t, jednostka: 's', bledy: [W * P, W - P, t * 60], omowienie: `t = W : P = ${W} J : ${P} W = ${t} s.` });
  const kW = przez(los.calkowita(5, 80), 10);
  const min = los.calkowita(1, 10);
  const wynik = razy(kW, 1000, min, 60);
  return liczbowe({ klucz: klucz('kW', String(kW), min), tresc: `Silnik o mocy ${jm(kW, 'kW')} pracuje ${jm(min, 'min')}. Ile dżuli pracy wykona?`, wynik, jednostka: 'J', bledy: [razy(kW, min), razy(kW, 1000, min), razy(kW, min, 60)], omowienie: `P = ${l(razy(kW, 1000))} W, t = ${min * 60} s, W = P · t = ${l(wynik)} J.` });
});

const rodzajePojecia = bank('fiz7.rodzaje-energii.pojecia', [
  [1, 'Która energia jest związana z ruchem ciała?', 'Kinetyczna', ['Potencjalna grawitacji', 'Potencjalna sprężystości', 'Żadna – ruch nie ma energii'], 'Energia kinetyczna to energia ruchu.'],
  [1, 'Która energia rośnie, gdy podnosisz książkę na wyższą półkę?', 'Potencjalna grawitacji', ['Kinetyczna książki stojącej na półce', 'Potencjalna sprężystości', 'Żadna'], 'Wyżej położone ciało ma większą energię potencjalną grawitacji.'],
  [1, 'Która energia zgromadzona jest w napiętym łuku?', 'Potencjalna sprężystości', ['Potencjalna grawitacji', 'Kinetyczna strzały przed puszczeniem', 'Cieplna wyłącznie'], 'Odkształcone sprężyście ciało gromadzi energię.'],
  [2, 'Jak praca wiąże się z energią?', 'Wykonana nad ciałem praca może zwiększyć jego energię', ['Praca nigdy nie zmienia energii', 'Energia rośnie tylko bez wykonywania pracy', 'Praca i energia mają różne jednostki'], 'Praca wykonana nad ciałem to sposób przekazywania energii; obie mierzymy w dżulach.'],
  [3, 'Prędkość wózka rośnie 2 razy (masa bez zmian). Jak zmienia się energia kinetyczna?', 'Rośnie 4 razy', ['Rośnie 2 razy', 'Nie zmienia się', 'Maleje 2 razy'], 'Ek = m · v² : 2 zależy od kwadratu prędkości.'],
]);

const rodzajeOblicz = obliczeniowy('fiz7.rodzaje-energii.oblicz', (los, poziom, klucz) => {
  const typ = los.wybierz(poziom === 1 ? ['Ep'] : poziom === 2 ? ['Ep', 'Ek', 'dEp'] : ['Ek', 'dEk', 'h']);
  const m = los.calkowita(1, 15) * 2;
  const h = los.calkowita(2, 20);
  const v = los.calkowita(2, 10);
  if (typ === 'Ep') return liczbowe({ klucz: klucz('Ep', m, h), tresc: `Ciało o masie ${jm(m, 'kg')} znajduje się ${jm(h, 'm')} nad podłogą. O ile jego energia potencjalna grawitacji jest większa niż na podłodze? Przyjmij g = 10 N/kg.`, wynik: m * 10 * h, jednostka: 'J', bledy: [m * h, m * 10, m * h * h], omowienie: `ΔEp = m · g · h = ${m} · 10 · ${h} = ${m * 10 * h} J.` });
  if (typ === 'dEp') {
    const h1 = los.calkowita(1, 5);
    const h2 = h1 + los.calkowita(2, 12);
    return liczbowe({ klucz: klucz('dEp', m, h1, h2), tresc: `Winda podnosi ładunek o masie ${jm(m, 'kg')} z wysokości ${jm(h1, 'm')} na ${jm(h2, 'm')}. O ile rośnie energia potencjalna ładunku? Przyjmij g = 10 N/kg.`, wynik: m * 10 * (h2 - h1), jednostka: 'J', bledy: [m * 10 * h2, m * (h2 - h1), m * 10 * (h1 + h2)], omowienie: `Liczy się zmiana wysokości: ${h2} − ${h1} = ${h2 - h1} m; ΔEp = ${m} · 10 · ${h2 - h1} = ${m * 10 * (h2 - h1)} J.` });
  }
  if (typ === 'Ek') return liczbowe({ klucz: klucz('Ek', m, v), tresc: `Ciało o masie ${jm(m, 'kg')} porusza się z prędkością ${jm(v, 'm/s')}. Oblicz jego energię kinetyczną.`, wynik: przez(m * v * v, 2), jednostka: 'J', bledy: [m * v * v, przez(m * v, 2), m * v], omowienie: `Ek = m · v² : 2 = ${m} · ${v}² : 2 = ${l(przez(m * v * v, 2))} J.` });
  if (typ === 'dEk') {
    const v2 = v + los.calkowita(1, 6);
    return liczbowe({ klucz: klucz('dEk', m, v, v2), tresc: `Prędkość ciała o masie ${jm(m, 'kg')} wzrosła z ${jm(v, 'm/s')} do ${jm(v2, 'm/s')}. O ile wzrosła energia kinetyczna?`, wynik: przez(m * (v2 * v2 - v * v), 2), jednostka: 'J', bledy: [przez(m * (v2 - v) * (v2 - v), 2), m * (v2 - v), przez(m * v2 * v2, 2)], omowienie: `ΔEk = m(v₂² − v₁²) : 2 = ${m} · (${v2 * v2} − ${v * v}) : 2 = ${l(przez(m * (v2 * v2 - v * v), 2))} J. Nie wolno podstawiać różnicy prędkości.` });
  }
  return liczbowe({ klucz: klucz('h', m, h), tresc: `Energia potencjalna grawitacji ciała o masie ${jm(m, 'kg')} wzrosła o ${jm(m * 10 * h, 'J')}. O ile wyżej się ono znalazło? Przyjmij g = 10 N/kg.`, wynik: h, jednostka: 'm', bledy: [h * 10, m * 10 * h, h * m], omowienie: `h = ΔEp : (m · g) = ${m * 10 * h} : (${m} · 10) = ${h} m.` });
});

const zachowaniePojecia = bank('fiz7.zasada-zachowania-energii.pojecia', [
  [1, 'Co mówi zasada zachowania energii?', 'Energia nie powstaje z niczego i nie znika; zmienia formy lub jest przekazywana', ['Energia zawsze maleje do zera i znika', 'Energia kinetyczna zawsze jest stała', 'Energia powstaje przy każdym ruchu'], 'Całkowita energia układu izolowanego jest stała.'],
  [1, 'Wahadło wychyla się do najwyższego punktu. Co się dzieje z energią kinetyczną?', 'Zamienia się w energię potencjalną grawitacji', ['Znika bez śladu', 'Rośnie razem z wysokością', 'Zamienia się w masę'], 'W najwyższym punkcie prędkość jest najmniejsza, a energia potencjalna największa.'],
  [2, 'W którym punkcie toru spadającego swobodnie kamienia energia kinetyczna jest największa?', 'Tuż przed uderzeniem w ziemię', ['W chwili puszczenia', 'W połowie wysokości', 'Jest wszędzie taka sama'], 'Energia potencjalna zamienia się w kinetyczną, więc na dole jest jej najwięcej.'],
  [2, 'Piłka po każdym odbiciu wznosi się coraz niżej. Dlaczego?', 'Część energii mechanicznej zamienia się w energię wewnętrzną i dźwięk', ['Energia całkowicie znika', 'Zmniejsza się przyspieszenie grawitacyjne', 'Masa piłki maleje po każdym odbiciu'], 'Energia całkowita się zachowuje, ale mechaniczna częściowo się rozprasza.'],
  [3, 'Sanki zjeżdżają z górki z tarciem. Które porównanie jest prawdziwe?', 'Energia kinetyczna na dole jest mniejsza niż energia potencjalna na górze', ['Energia kinetyczna na dole jest większa niż potencjalna na górze', 'Obie są równe mimo tarcia', 'Energia kinetyczna na dole jest zerowa'], 'Tarcie zamienia część energii mechanicznej w energię wewnętrzną.'],
]);

const zachowanieOblicz = obliczeniowy('fiz7.zasada-zachowania-energii.oblicz', (los, poziom, klucz) => {
  const m = los.calkowita(1, 10) * 2;
  const v = los.calkowita(1, 4) * (poziom === 1 ? 1 : 2) * 2;
  const h = przez(v * v, 20);
  const typ = los.wybierz(poziom === 1 ? ['Ek'] : ['Ek', 'v', 'hmax']);
  if (typ === 'Ek') {
    const wys = los.calkowita(2, 15);
    return liczbowe({ klucz: klucz('Ek', m, wys), tresc: `Ciało o masie ${jm(m, 'kg')} spada swobodnie z wysokości ${jm(wys, 'm')} (bez oporów). Jaką energię kinetyczną ma tuż przed uderzeniem o ziemię? Przyjmij g = 10 N/kg.`, wynik: m * 10 * wys, jednostka: 'J', bledy: [przez(m * 10 * wys, 2), m * wys, m * 10 * wys * 2], omowienie: `Bez oporów cała energia potencjalna zamienia się w kinetyczną: Ek = m · g · h = ${m * 10 * wys} J.` });
  }
  if (typ === 'v') return liczbowe({ klucz: klucz('v', String(h)), tresc: `Kulka spada swobodnie (bez oporów) z wysokości ${jm(h, 'm')}. Z jaką prędkością uderzy o ziemię? Przyjmij g = 10 N/kg.`, wynik: v, jednostka: 'm/s', bledy: [v * v, razy(h, 10), przez(v, 2)], omowienie: `Z zachowania energii: m·g·h = m·v² : 2, więc v² = 2·g·h = ${v * v} i v = ${v} m/s.` });
  return liczbowe({ klucz: klucz('hmax', v), tresc: `Piłkę wyrzucono pionowo w górę z prędkością ${jm(v, 'm/s')}. Na jaką wysokość się wzniesie (bez oporów powietrza)? Przyjmij g = 10 N/kg.`, wynik: h, jednostka: 'm', bledy: [przez(v * v, 10), przez(v, 10), v], omowienie: `m·v² : 2 = m·g·h, więc h = v² : (2g) = ${v * v} : 20 = ${l(h)} m.` });
});

export default [pracaPojecia, pracaOblicz, mocPojecia, mocOblicz, rodzajePojecia, rodzajeOblicz, zachowaniePojecia, zachowanieOblicz];
