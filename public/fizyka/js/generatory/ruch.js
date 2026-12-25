// Ruch (II.1–II.9, II.18b).

import { bank, obliczeniowy, liczbowe, razy, przez, plus, minus, l, jm, Q } from './pomoc.js';

const wzglednosc = bank('fiz7.wzglednosc-tor-droga.pojecia', [
  [1, 'Pasażer siedzi w jadącym pociągu. Względem czego spoczywa?', 'Względem wagonu', ['Względem peronu', 'Względem drzew za oknem', 'Względem słupów przy torach'], 'Położenie pasażera nie zmienia się względem wagonu, więc względem niego spoczywa.'],
  [1, 'Pasażer siedzi w jadącym autobusie. Względem którego ciała się porusza?', 'Względem przystanku', ['Względem swojego fotela', 'Względem kierowcy siedzącego na miejscu', 'Względem podłogi autobusu'], 'Względem przystanku położenie pasażera się zmienia.'],
  [2, 'Dlaczego mówimy, że ruch jest względny?', 'Bo to, czy ciało się porusza, zależy od wybranego układu odniesienia', ['Bo żadne ciało naprawdę się nie porusza', 'Bo prędkość zawsze jest taka sama dla każdego', 'Bo zależy od koloru ciała'], 'To samo ciało może spoczywać względem jednego ciała i poruszać się względem innego.'],
  [2, 'Dwa samochody jadą obok siebie w tę samą stronę z taką samą prędkością. Jak porusza się jeden względem drugiego?', 'Spoczywa względem niego', ['Porusza się z prędkością dwukrotnie większą', 'Porusza się do tyłu', 'Porusza się po okręgu'], 'Odległość i położenie względem siebie nie zmieniają się.'],
  [1, 'Co nazywamy torem ruchu?', 'Linię, po której porusza się ciało', ['Czas trwania ruchu', 'Długość drogi podzieloną przez czas', 'Masę ciała'], 'Tor to kształt linii ruchu; droga to długość tej linii przebyta przez ciało.'],
  [1, 'Czym jest droga w ruchu ciała?', 'Długością odcinka toru przebytego przez ciało', ['Zawsze odległością w linii prostej między początkiem a końcem', 'Kształtem linii ruchu', 'Czasem ruchu'], 'Droga to długość toru, więc może być większa niż odległość w linii prostej.'],
  [3, 'Biegaczka obiega całe okrążenie bieżni o długości 400 m i wraca na start. Jaką drogę przebyła?', '400 m', ['0 m', '200 m', '800 m'], 'Droga to długość przebytego toru, nawet gdy punkt końcowy pokrywa się ze startem.'],
  [2, 'Który tor jest krzywoliniowy?', 'Tor kamienia uwiązanego na sznurku i obracanego po okręgu', ['Tor windy jadącej pionowo w szybie', 'Tor kulki spadającej swobodnie z balkonu', 'Tor pociągu na prostym odcinku'], 'Okrąg jest linią krzywą; pozostałe tory są odcinkami prostych.'],
  [3, 'Turysta idzie z A do B ścieżką z zakrętami, a w linii prostej z A do B jest 3 km. Co można powiedzieć o przebytej drodze?', 'Jest nie mniejsza niż 3 km', ['Jest równa dokładnie 3 km', 'Jest mniejsza niż 3 km', 'Wynosi 0 km'], 'Ścieżka z zakrętami nie może być krótsza niż odcinek łączący jej końce.'],
]);

const predkoscPojecia = bank('fiz7.predkosc.pojecia', [
  [1, 'Która jednostka jest jednostką prędkości w układzie SI?', 'm/s', ['m', 's/m', 'm/s²'], 'Prędkość to droga (m) podzielona przez czas (s).'],
  [2, 'Samochód ma prędkość 72 km/h. Co to oznacza?', 'W każdej godzinie takiego ruchu przebywa 72 km', ['Przez 72 godziny pokonuje 1 km', 'Ma przyspieszenie 72 km/h', 'Przebywa 72 m w każdej sekundzie'], '72 km/h to 72 km na godzinę, czyli 20 m na sekundę.'],
  [2, 'Które porównanie jest poprawne?', '36 km/h to tyle samo co 10 m/s', ['36 km/h to mniej niż 5 m/s', '10 km/h to tyle samo co 36 m/s', '36 km/h to 360 m/s'], 'Aby zamienić km/h na m/s, dzielimy przez 3,6.'],
  [3, 'Rowerzysta przejechał pierwszą połowę drogi z prędkością 10 km/h, a drugą z 20 km/h. Co można powiedzieć o prędkości średniej na całej drodze?', 'Jest mniejsza niż 15 km/h, bo wolniejsza część trwała dłużej', ['Jest równa 15 km/h', 'Jest większa niż 15 km/h', 'Jest równa 30 km/h'], 'Dla równych dróg czas przy 10 km/h jest dwa razy dłuższy niż przy 20 km/h, więc średnia jest bliższa 10 km/h.'],
]);

const predkoscOblicz = obliczeniowy('fiz7.predkosc.oblicz', (los, poziom, klucz) => {
  const typ = los.wybierz(poziom === 1 ? ['v', 's', 'min'] : poziom === 2 ? ['v', 't', 'kmh', 'ms', 'min'] : ['srednia', 'kmh', 't', 'mieszane']);
  if (typ === 'v') {
    const v = los.calkowita(2, 25);
    const t = los.calkowita(4, 40);
    return liczbowe({ klucz: klucz('v', v * t, t), tresc: `Ciało przebyło ${jm(v * t, 'm')} w czasie ${jm(t, 's')}. Oblicz wartość jego prędkości.`, wynik: v, jednostka: 'm/s', bledy: [v * t * t, v * t, przez(1, 2).pomnoz(v)], omowienie: `v = s : t = ${v * t} m : ${t} s = ${v} m/s.` });
  }
  if (typ === 's') {
    const v = los.calkowita(2, 20);
    const t = los.calkowita(5, 60);
    return liczbowe({ klucz: klucz('s', v, t), tresc: `Kolarz porusza się ruchem jednostajnym z prędkością ${jm(v, 'm/s')}. Jaką drogę przebędzie w czasie ${jm(t, 's')}?`, wynik: v * t, jednostka: 'm', bledy: [przez(t, v), v + t, v * t * 2], omowienie: `s = v · t = ${v} m/s · ${t} s = ${v * t} m.` });
  }
  if (typ === 't') {
    const v = los.calkowita(2, 30);
    const t = los.calkowita(4, 60);
    return liczbowe({ klucz: klucz('t', v * t, v), tresc: `Ile czasu potrzebuje ciało poruszające się z prędkością ${jm(v, 'm/s')}, aby przebyć ${jm(v * t, 'm')}?`, wynik: t, jednostka: 's', bledy: [v * t * v, v * t - v, t * 60], omowienie: `t = s : v = ${v * t} m : ${v} m/s = ${t} s.` });
  }
  if (typ === 'kmh') {
    const ms = los.calkowita(2, 40);
    const kmh = razy(ms, '3.6');
    return liczbowe({ klucz: klucz('kmh', String(ms)), tresc: `Zamień prędkość ${jm(ms, 'm/s')} na km/h.`, wynik: kmh, jednostka: 'km/h', bledy: [przez(ms * 10, 36).mianownik === 1n ? przez(ms * 10, 36) : ms * 36, ms * 60, ms * 100], omowienie: `1 m/s = 3,6 km/h, więc ${ms} m/s = ${l(kmh)} km/h.` });
  }
  if (typ === 'ms') {
    const kmh = los.calkowita(1, 25) * 18;
    const ms = przez(kmh * 10, 36);
    return liczbowe({ klucz: klucz('ms', kmh), tresc: `Zamień prędkość ${jm(kmh, 'km/h')} na m/s.`, wynik: ms, jednostka: 'm/s', bledy: [razy(kmh, '3.6'), przez(kmh, 60), przez(kmh * 1000, 60)], omowienie: `1 km/h = 1000 m : 3600 s, więc dzielimy przez 3,6: ${kmh} : 3,6 = ${l(ms)} m/s.` });
  }
  if (typ === 'min') {
    const [jed, ile, na] = los.wybierz([['min', 60, 's'], ['h', 60, 'min']]);
    const x = los.calkowita(2, 12);
    const pol = los.wybierz([0, ile / 2]);
    const wynik = x * ile + pol;
    const opis = pol ? `${x} ${jed} ${pol} ${na}` : `${x} ${jed}`;
    return liczbowe({ klucz: klucz('czas', x, pol, jed), tresc: `Ile to ${na === 's' ? 'sekund' : 'minut'}? Zamień ${opis} na ${na}.`, wynik, jednostka: na, bledy: [x * 100 + pol, x + pol, x * ile * 60], omowienie: `1 ${jed} = ${ile} ${na}, więc ${opis} = ${x} · ${ile}${pol ? ` + ${pol}` : ''} = ${wynik} ${na}.` });
  }
  if (typ === 'srednia') {
    const t1 = los.calkowita(2, 6);
    const t2 = los.calkowita(2, 6);
    const v = los.calkowita(3, 12);
    const d = (t1 + t2) * los.calkowita(1, 3);
    const s1 = v * t1 + d;
    const s2 = v * t2 - d;
    if (s2 <= 0) return predkoscOblicz.generuj(los, poziom);
    return liczbowe({ klucz: klucz('sr', s1, t1, s2, t2), tresc: `Ciało przebyło najpierw ${jm(s1, 'm')} w ${jm(t1, 's')}, a potem ${jm(s2, 'm')} w ${jm(t2, 's')}. Oblicz prędkość średnią na całej drodze.`, wynik: v, jednostka: 'm/s', bledy: [plus(przez(s1, t1), przez(s2, t2)).pomnoz(przez(1, 2)), s1 + s2, przez(s1 + s2, t1 * t2)], omowienie: `Prędkość średnia to cała droga przez cały czas: (${s1} + ${s2}) m : (${t1} + ${t2}) s = ${v} m/s.` });
  }
  // mieszane jednostki: droga w km, czas w minutach, wynik w km/h
  const min = los.wybierz([10, 12, 15, 20, 30, 40]);
  const v = los.calkowita(2, 20) * 6;
  const s = przez(v * min, 60);
  return liczbowe({ klucz: klucz('mix', String(s), min), tresc: `Pojazd przejechał ${jm(s, 'km')} w czasie ${jm(min, 'min')}. Oblicz jego prędkość w km/h.`, wynik: v, jednostka: 'km/h', bledy: [przez(s, min), razy(s, min), przez(s, 60)], omowienie: `${min} min to ${min}/60 godziny. W ciągu godziny: ${jm(s, 'km')} · 60 : ${min} = ${v} km/h.` });
});

const jednostajnyPojecia = bank('fiz7.ruch-jednostajny.pojecia', [
  [1, 'Który ruch nazywamy jednostajnym?', 'Ruch, w którym w jednakowych odstępach czasu ciało przebywa jednakowe drogi', ['Ruch, w którym prędkość rośnie w równych odstępach czasu o tę samą wartość', 'Ruch zawsze po okręgu', 'Ruch, w którym ciało się nie przemieszcza'], 'W ruchu jednostajnym droga przebyta w każdym jednostkowym przedziale czasu jest stała.'],
  [1, 'W ruchu jednostajnym prostoliniowym prędkość:', 'Ma stałą wartość', ['Stale rośnie', 'Stale maleje', 'Jest zawsze równa zeru'], 'Stała droga w jednostce czasu oznacza stałą prędkość.'],
  [2, 'Ciało porusza się jednostajnie. W ciągu 2 s przebyło 6 m. Ile przebędzie w ciągu 6 s?', '18 m', ['6 m', '12 m', '36 m'], 'W 6 s mieszczą się 3 przedziały po 2 s, czyli 3 · 6 m = 18 m.'],
  [2, 'Co się dzieje z drogą w ruchu jednostajnym, gdy czas ruchu rośnie dwukrotnie?', 'Rośnie dwukrotnie', ['Nie zmienia się', 'Rośnie czterokrotnie', 'Maleje dwukrotnie'], 'Droga jest wprost proporcjonalna do czasu, bo s = v · t przy stałym v.'],
  [3, 'Zapis drogi przebytej w kolejnych sekundach: 4 m, 4 m, 4 m, 4 m. Który wniosek jest poprawny?', 'Ruch może być jednostajny z prędkością 4 m/s', ['Ruch jest jednostajnie przyspieszony', 'Ciało spoczywa', 'Prędkość rośnie o 4 m/s w każdej sekundzie'], 'Równe drogi w kolejnych sekundach to cecha ruchu jednostajnego.'],
  [3, 'Zapis drogi przebytej w kolejnych sekundach: 1 m, 3 m, 5 m, 7 m. Czy to ruch jednostajny?', 'Nie, bo drogi w kolejnych sekundach są różne', ['Tak, bo każda droga jest liczbą nieparzystą', 'Tak, bo czas płynie równo', 'Nie można tego stwierdzić'], 'Ruch jednostajny wymaga równych dróg w równych czasach.'],
]);

const jednostajnyOblicz = obliczeniowy('fiz7.ruch-jednostajny.oblicz', (los, poziom, klucz) => {
  const t1 = los.calkowita(2, 5 + poziom);
  const v = los.calkowita(2, 9 * poziom);
  const k = los.calkowita(2, 3 + poziom);
  const t2 = poziom === 3 ? k * t1 + los.calkowita(1, t1 - 1 || 1) : k * t1;
  const s1 = v * t1;
  return liczbowe({
    klucz: klucz('s2', s1, t1, t2),
    tresc: `Ciało porusza się ruchem jednostajnym. W czasie ${jm(t1, 's')} przebywa ${jm(s1, 'm')}. Jaką drogę przebędzie w czasie ${jm(t2, 's')}?`,
    wynik: v * t2,
    jednostka: 'm',
    bledy: [s1 + (t2 - t1), s1, przez(s1, t2)],
    omowienie: `Prędkość: ${s1} m : ${t1} s = ${v} m/s. Droga: ${v} m/s · ${t2} s = ${v * t2} m.`,
  });
});

// ----- wykresy ruchu: klucz niesie punkty wykresu, rysunek powstaje w rysunki.js -----

const zapisPunktow = (p) => p.map(([a, b]) => `${a},${b}`).join(';');

const wykresyRuchu = obliczeniowy('fiz7.wykresy-ruchu.wykres', (los, poziom, klucz) => {
  const rodzaj = los.wybierz(['st', 'vt']);
  const odcinki = poziom === 1 ? 2 : 3;
  const dt = Array.from({ length: odcinki }, () => los.calkowita(2, 4));
  if (rodzaj === 'st') {
    const v = Array.from({ length: odcinki }, () => los.calkowita(0, 5));
    if (v.every((x) => x === 0)) v[0] = 3;
    const punkty = [[0, 0]];
    dt.forEach((d, i) => punkty.push([punkty[i][0] + d, punkty[i][1] + v[i] * d]));
    const dane = zapisPunktow(punkty);
    const i = los.calkowita(0, odcinki - 1);
    const [a, b] = [punkty[i], punkty[i + 1]];
    if (poziom > 1 && los.calkowita(0, 2) === 0) {
      const koniec = punkty[odcinki];
      return liczbowe({ klucz: klucz('st', dane, 'droga', koniec[0]), tresc: `Wykres przedstawia zależność drogi od czasu. Jaką drogę ciało przebyło w czasie pierwszych ${jm(koniec[0], 's')}?`, wynik: koniec[1], jednostka: 'm', bledy: [koniec[0], punkty[1][1], koniec[1] + koniec[0]], omowienie: `Na osi pionowej przy t = ${koniec[0]} s odczytujemy drogę ${koniec[1]} m.` });
    }
    return liczbowe({ klucz: klucz('st', dane, 'v', i), tresc: `Wykres przedstawia zależność drogi od czasu. Jaka jest wartość prędkości ciała w przedziale czasu od ${jm(a[0], 's')} do ${jm(b[0], 's')}?`, wynik: v[i], jednostka: 'm/s', bledy: [przez(b[1], b[0]), b[1] - a[1], v[i] + 2, v[i] + 1], omowienie: `v = Δs : Δt = (${b[1]} − ${a[1]}) m : (${b[0]} − ${a[0]}) s = ${v[i]} m/s.${v[i] === 0 ? ' Pozioma część wykresu s(t) oznacza postój.' : ''}` });
  }
  const v = Array.from({ length: odcinki }, () => los.calkowita(1, 8));
  const punkty = [];
  let t = 0;
  dt.forEach((d, i) => { punkty.push([t, v[i]], [t + d, v[i]]); t += d; });
  const dane = zapisPunktow(punkty);
  const suma = dt.reduce((s, d, i) => s + d * v[i], 0);
  if (los.calkowita(0, 1)) {
    const i = los.calkowita(0, odcinki - 1);
    const od = punkty[2 * i][0];
    return liczbowe({ klucz: klucz('vt', dane, 'droga', i), tresc: `Wykres przedstawia zależność prędkości od czasu (prędkość zmienia się skokowo między odcinkami). Jaką drogę przebyło ciało od ${jm(od, 's')} do ${jm(od + dt[i], 's')}?`, wynik: v[i] * dt[i], jednostka: 'm', bledy: [v[i], v[i] + dt[i], v[i] * (od + dt[i])], omowienie: `Droga w ruchu jednostajnym: s = v · Δt = ${v[i]} m/s · ${dt[i]} s = ${v[i] * dt[i]} m (pole prostokąta pod wykresem).` });
  }
  return liczbowe({ klucz: klucz('vt', dane, 'cala'), tresc: `Wykres przedstawia zależność prędkości od czasu (prędkość zmienia się skokowo między odcinkami). Jaką drogę przebyło ciało w ciągu całych ${jm(t, 's')}?`, wynik: suma, jednostka: 'm', bledy: [v.reduce((a, b) => a + b, 0), v[odcinki - 1] * t, suma + v[0]], omowienie: `Sumujemy drogi z odcinków: ${dt.map((d, i) => `${v[i]} · ${d}`).join(' + ')} = ${suma} m.` });
});

const wykresyPojecia = bank('fiz7.wykresy-ruchu.pojecia', [
  [1, 'Na wykresie drogi od czasu fragment jest poziomy. Co robi w tym czasie ciało?', 'Stoi – droga się nie zmienia', ['Porusza się ruchem jednostajnym', 'Przyspiesza', 'Cofa się'], 'Pozioma linia s(t) oznacza, że przebyta droga nie rośnie.'],
  [1, 'Na wykresie prędkości od czasu fragment jest poziomy powyżej zera. Jak porusza się ciało?', 'Ruchem jednostajnym', ['Spoczywa', 'Ruchem jednostajnie przyspieszonym', 'Ruchem jednostajnie opóźnionym'], 'Stała, niezerowa prędkość to ruch jednostajny.'],
  [2, 'Dwa ciała mają wykresy s(t) będące prostymi przez początek układu; prosta ciała A jest bardziej stroma niż B. Które ma większą prędkość?', 'Ciało A', ['Ciało B', 'Mają taką samą prędkość', 'Nie da się tego stwierdzić z wykresów'], 'Stromsza prosta oznacza większą drogę w tym samym czasie.'],
  [2, 'Który wykres drogi od czasu odpowiada ruchowi jednostajnemu?', 'Ukośna linia prosta', ['Łuk coraz bardziej stromy', 'Łuk coraz bardziej płaski', 'Linia pionowa'], 'W ruchu jednostajnym droga rośnie proporcjonalnie do czasu.'],
  [3, 'Aby narysować wykres s(t) pieszego, który szedł 10 s z prędkością 1 m/s, a potem stał 5 s, należy:', 'Poprowadzić odcinek od (0 s, 0 m) do (10 s, 10 m), a potem poziomy do (15 s, 10 m)', ['Poprowadzić jedną prostą od (0, 0) do (15 s, 15 m)', 'Poprowadzić od (10 s, 10 m) odcinek do (15 s, 0 m)', 'Narysować tylko punkt (15 s, 10 m)'], 'Podczas postoju droga się nie zmienia, więc wykres jest poziomy.'],
]);

const przyspieszeniePojecia = bank('fiz7.przyspieszenie.pojecia', [
  [1, 'Który ruch jest jednostajnie przyspieszony?', 'Prędkość rośnie w każdej sekundzie o tę samą wartość', ['Prędkość jest stała', 'Droga w każdej sekundzie jest taka sama', 'Prędkość maleje w każdej sekundzie o tę samą wartość'], 'W ruchu jednostajnie przyspieszonym przyrosty prędkości w jednostkowych czasach są równe.'],
  [1, 'Który ruch jest jednostajnie opóźniony?', 'Prędkość maleje w każdej sekundzie o tę samą wartość', ['Prędkość rośnie o tę samą wartość', 'Prędkość jest stała', 'Ciało spoczywa'], 'Ruch jednostajnie opóźniony to równy spadek prędkości w równych odstępach czasu.'],
  [1, 'Jaka jest jednostka przyspieszenia w układzie SI?', 'm/s²', ['m/s', 'm', 's²/m'], 'Przyspieszenie to zmiana prędkości (m/s) w jednostce czasu (s).'],
  [2, 'Przyspieszenie 3 m/s² oznacza, że:', 'W każdej sekundzie prędkość rośnie o 3 m/s', ['W każdej sekundzie ciało przebywa 3 m', 'Prędkość ciała wynosi 3 m/s', 'Prędkość rośnie o 3 m/s w ciągu 3 s'], 'To tempo zmiany prędkości: 3 m/s w każdej sekundzie.'],
  [3, 'Zapis prędkości co sekundę: 20, 17, 14, 11 (w m/s). Jaki to ruch?', 'Jednostajnie opóźniony', ['Jednostajnie przyspieszony', 'Jednostajny', 'Spoczynek'], 'Prędkość maleje co sekundę o 3 m/s – o tę samą wartość.'],
]);

const przyspieszenieOblicz = obliczeniowy('fiz7.przyspieszenie.oblicz', (los, poziom, klucz) => {
  const typ = los.wybierz(poziom === 1 ? ['a', 'dv'] : ['a', 'dv', 'vk', 't', 'ham']);
  // Granice realizmu: rowerzysta hamuje z najwyżej 12 m/s, pojazd nie przekracza 40 m/s (144 km/h), a ≤ 6 m/s².
  let a;
  if (typ === 'ham') a = przez(los.calkowita(2, poziom === 3 ? 8 : 6), 2);
  else a = poziom === 3 ? przez(los.calkowita(3, 12), 2) : Q(los.calkowita(1, 6));
  const v0 = los.calkowita(0, 12);
  const zapas = typ === 'ham' ? 12 : typ === 'vk' ? 38 - v0 : typ === 'a' ? 40 - v0 : 40;
  const t = los.calkowita(2, Math.max(2, Math.min(10, Math.floor(zapas / (Number(a.licznik) / Number(a.mianownik))))));
  const dv = razy(a, t);
  if (typ === 'a') {
    return liczbowe({ klucz: klucz('a', v0, String(plus(v0, dv)), t), tresc: `Prędkość ciała rosła jednostajnie od ${jm(v0, 'm/s')} do ${jm(plus(v0, dv), 'm/s')} w czasie ${jm(t, 's')}. Oblicz przyspieszenie.`, wynik: a, jednostka: 'm/s²', bledy: [przez(plus(v0, dv), t), dv, razy(dv, t)], omowienie: `a = Δv : Δt = (${l(plus(v0, dv))} − ${v0}) m/s : ${t} s = ${l(a)} m/s².` });
  }
  if (typ === 'dv') {
    return liczbowe({ klucz: klucz('dv', String(a), t), tresc: `Ciało porusza się z przyspieszeniem ${jm(a, 'm/s²')}. O ile wzrośnie jego prędkość w czasie ${jm(t, 's')}?`, wynik: dv, jednostka: 'm/s', bledy: [przez(t, a), plus(a, t), przez(a, t)], omowienie: `Δv = a · Δt = ${l(a)} m/s² · ${t} s = ${l(dv)} m/s.` });
  }
  if (typ === 'vk') {
    const vk = plus(v0 + 2, dv);
    return liczbowe({ klucz: klucz('vk', v0 + 2, String(a), t), tresc: `Pojazd jedzie z prędkością ${jm(v0 + 2, 'm/s')} i przez ${jm(t, 's')} przyspiesza z przyspieszeniem ${jm(a, 'm/s²')}. Jaką prędkość osiągnie?`, wynik: vk, jednostka: 'm/s', bledy: [dv, plus(v0 + 2, a), razy(v0 + 2, t)], omowienie: `Przyrost prędkości to ${l(a)} · ${t} = ${l(dv)} m/s, więc v = ${v0 + 2} + ${l(dv)} = ${l(vk)} m/s.` });
  }
  if (typ === 't') {
    return liczbowe({ klucz: klucz('t', String(dv), String(a)), tresc: `W jakim czasie ciało o przyspieszeniu ${jm(a, 'm/s²')} zwiększy prędkość o ${jm(dv, 'm/s')}?`, wynik: t, jednostka: 's', bledy: [razy(dv, a), minus(dv, a), przez(a, dv)], omowienie: `Δt = Δv : a = ${l(dv)} m/s : ${l(a)} m/s² = ${t} s.` });
  }
  return liczbowe({ klucz: klucz('ham', String(dv), t), tresc: `Rowerzysta jadący z prędkością ${jm(dv, 'm/s')} zahamował jednostajnie i zatrzymał się po ${jm(t, 's')}. Jaka jest wartość jego opóźnienia (przyspieszenia)?`, wynik: a, jednostka: 'm/s²', bledy: [razy(dv, t), przez(t, dv), dv], omowienie: `Zmiana prędkości ma wartość ${l(dv)} m/s, więc a = ${l(dv)} : ${t} = ${l(a)} m/s². Zwrot przyspieszenia jest przeciwny do zwrotu prędkości.` });
});

const wykresyPredkosci = obliczeniowy('fiz7.wykresy-predkosci.wykres', (los, poziom, klucz) => {
  const t = los.calkowita(2, 4) * (poziom === 1 ? 1 : 2);
  const a = los.calkowita(1, 4);
  const rosnie = los.calkowita(0, 1) === 1;
  const v0 = rosnie ? los.calkowita(0, 4) : a * t + los.calkowita(0, 4);
  const vk = rosnie ? v0 + a * t : v0 - a * t;
  const postoj = poziom === 1 ? 0 : los.calkowita(2, 4);
  const punkty = [[0, v0], [t, vk]];
  if (postoj) punkty.push([t + postoj, vk]);
  const dane = zapisPunktow(punkty);
  if (los.calkowita(0, 1)) {
    return liczbowe({ klucz: klucz('vt', dane, 'dv'), tresc: `Na wykresie pokazano prędkość ciała od czasu. O ile ${rosnie ? 'wzrosła' : 'zmalała'} prędkość w ciągu pierwszych ${jm(t, 's')}?`, wynik: a * t, jednostka: 'm/s', bledy: [vk, v0, a], omowienie: `Odczytujemy v(0 s) = ${v0} m/s i v(${t} s) = ${vk} m/s. Zmiana ma wartość ${a * t} m/s.` });
  }
  return liczbowe({ klucz: klucz('vt', dane, 'a'), tresc: `Na wykresie pokazano prędkość ciała od czasu. Jaka jest wartość ${rosnie ? 'przyspieszenia' : 'opóźnienia'} w ciągu pierwszych ${jm(t, 's')}?`, wynik: a, jednostka: 'm/s²', bledy: [a * t, przez(Math.max(v0, vk), t), a + 1], omowienie: `a = Δv : Δt = ${a * t} m/s : ${t} s = ${a} m/s².` });
});

const wyznaczaniePojecia = bank('fiz7.wyznaczanie-predkosci.pojecia', [
  [1, 'Chcesz wyznaczyć prędkość autka toczącego się po stole. Które przyrządy są potrzebne?', 'Taśma miernicza i stoper', ['Waga i termometr', 'Siłomierz i cylinder miarowy', 'Barometr i kompas'], 'Potrzebne są droga (taśma) i czas (stoper).'],
  [2, 'W doświadczeniu nagrywasz ruch kulki kamerą obok przymiaru. Jak wyznaczysz drogę w danym czasie?', 'Odczytam położenia kulki na klatkach i ich czas z nagrania', ['Zważę kulkę przed i po ruchu', 'Zmierzę temperaturę kulki', 'Policzę liczbę kolorów na klatce'], 'Klatki nagrania dają położenie i czas, z których wynika droga i prędkość.'],
  [2, 'Po czym poznasz w doświadczeniu, że ruch autka jest w przybliżeniu jednostajny?', 'W równych odstępach czasu przebywa w przybliżeniu równe drogi', ['Ma stałą masę', 'Porusza się po linii prostej', 'Jego czas ruchu jest krótki'], 'Równość dróg w równych czasach to cecha ruchu jednostajnego; sama prosta linia nie wystarcza.'],
  [3, 'Mierzysz czas przejazdu autka na drodze 1 m stoperem w ręku. Jak zmniejszyć względny wpływ czasu reakcji?', 'Wydłużyć mierzoną drogę i powtórzyć pomiar kilka razy', ['Skrócić drogę do 10 cm', 'Mierzyć czas tylko raz', 'Uruchamiać stoper dużo przed startem'], 'Przy dłuższym czasie ten sam błąd reakcji stanowi mniejszą część wyniku.'],
]);

const wyznaczanieOblicz = obliczeniowy('fiz7.wyznaczanie-predkosci.oblicz', (los, poziom, klucz) => {
  const v = przez(los.calkowita(2, 9 + 5 * poziom), 10);
  const t = los.calkowita(4, 10);
  const s = razy(v, t);
  const czasy = poziom === 1 ? [Q(t)] : [minus(t, '0.2'), Q(t), plus(t, '0.2')];
  const opis = czasy.length === 1 ? `czas ${jm(t, 's')}` : `trzy czasy: ${czasy.map((c) => jm(c, 's')).join(', ')}. Oblicz średni czas i na jego podstawie prędkość`;
  return liczbowe({
    klucz: klucz('dosw', String(s), t, czasy.length),
    tresc: `Uczniowie zmierzyli, że autko przejechało ${jm(s, 'm')} ruchem jednostajnym, i uzyskali ${opis}.${czasy.length === 1 ? ' Oblicz prędkość autka.' : ''}`,
    wynik: v,
    jednostka: 'm/s',
    bledy: [przez(t, s).mianownik <= 100n ? przez(t, s) : razy(v, 2), razy(s, t), czasy.length > 1 ? przez(v, 3) : minus(t, s)],
    omowienie: `${czasy.length > 1 ? `Średni czas: ${t} s. ` : ''}v = s : t = ${l(s)} m : ${t} s = ${l(v)} m/s.`,
  });
});

export default [wzglednosc, predkoscPojecia, predkoscOblicz, jednostajnyPojecia, jednostajnyOblicz, wykresyRuchu, wykresyPojecia,
  przyspieszeniePojecia, przyspieszenieOblicz, wykresyPredkosci, wyznaczaniePojecia, wyznaczanieOblicz];
