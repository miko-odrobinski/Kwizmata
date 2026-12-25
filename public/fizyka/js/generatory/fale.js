// Ruch drgający i fale (VIII.1–VIII.8b).

import { bank, obliczeniowy, liczbowe, razy, przez, l, jm, Q } from './pomoc.js';

const drgania = bank('fiz8.drgania.pojecia', [
  [1, 'Co to jest okres drgań?', 'Czas jednego pełnego drgania', ['Liczba drgań w sekundzie', 'Największe wychylenie', 'Długość nitki wahadła'], 'T to czas, po którym ruch zaczyna się powtarzać.'],
  [1, 'Jaka jest jednostka częstotliwości?', 'herc (Hz)', ['sekunda (s)', 'metr (m)', 'wat (W)'], '1 Hz = 1/s.'],
  [1, 'Co to jest amplituda drgań?', 'Największe wychylenie z położenia równowagi', ['Czas jednego drgania', 'Liczba wahnięć', 'Droga w jednym okresie'], 'Amplituda to maksymalne odchylenie od równowagi.'],
  [2, 'W którym położeniu wahadło ma największą prędkość?', 'Przechodząc przez położenie równowagi', ['W skrajnych położeniach', 'Zawsze jest stała', 'Tuż przed zatrzymaniem w skrajnym punkcie'], 'W najniższym punkcie energia kinetyczna jest największa.'],
  [2, 'Jedno pełne drganie wahadła to ruch:', 'z jednego skrajnego położenia do drugiego i z powrotem', ['tylko od skrajnego do równowagi', 'od równowagi do skrajnego', 'po pełnym okręgu'], 'Po pełnym okresie wahadło wraca do stanu początkowego.'],
  [3, 'Jak doświadczalnie wyznaczyć częstotliwość wahadła?', 'Zmierzyć czas kilkunastu pełnych drgań i podzielić liczbę drgań przez czas', ['Zmierzyć masę i podzielić przez czas', 'Zmierzyć jedną amplitudę linijką i pomnożyć przez 2', 'Odczytać długość nitki'], 'f = liczba drgań : czas.'],
  [3, 'Położenie równowagi wahadła to miejsce, gdzie:', 'ciało spoczywałoby bez drgań', ['wahadło ma zerową prędkość w trakcie drgań', 'jest największe wychylenie', 'ciało ma największą energię potencjalną'], 'W położeniu równowagi siły się równoważą.'],
]);

const drganiaOblicz = obliczeniowy('fiz8.drgania.oblicz', (los, poziom, klucz) => {
  const typ = los.wybierz(poziom === 1 ? ['T', 'f'] : ['T', 'f', 'n', 'fT']);
  const n = los.wybierz([5, 10, 20, 25, 40, 50]);
  const T = przez(los.calkowita(2, 30), 10);
  const t = razy(T, n);
  const f = przez(n, t);
  const skonczone = (() => { try { l(f); return true; } catch { return false; } })();
  if (typ === 'T') return liczbowe({ klucz: klucz('T', n, String(t)), tresc: `Wahadło wykonało ${n} pełnych drgań w czasie ${jm(t, 's')}. Jaki jest okres drgań?`, wynik: T, jednostka: 's', bledy: [t, razy(t, n), przez(n, t).mianownik <= 100n ? przez(n, t) : razy(T, 2)], omowienie: `T = t : n = ${l(t)} s : ${n} = ${l(T)} s.` });
  if (typ === 'f' && skonczone) return liczbowe({ klucz: klucz('f', n, String(t)), tresc: `Ciało wykonało ${n} pełnych drgań w czasie ${jm(t, 's')}. Jaka jest częstotliwość?`, wynik: f, jednostka: 'Hz', bledy: [T, razy(n, t), t], omowienie: `f = n : t = ${n} : ${l(t)} = ${l(f)} Hz.` });
  if (typ === 'n') {
    const fc = los.calkowita(2, 50);
    const czas = los.calkowita(2, 20);
    return liczbowe({ klucz: klucz('n', fc, czas), tresc: `Ile pełnych drgań wykona ciało drgające z częstotliwością ${jm(fc, 'Hz')} w czasie ${jm(czas, 's')}?`, wynik: fc * czas, jednostka: '', bledy: [fc + czas, przez(czas, fc).mianownik <= 100n ? przez(czas, fc) : fc * czas + 10, fc], omowienie: `n = f · t = ${fc} · ${czas} = ${fc * czas}.` });
  }
  const okres = los.wybierz(['0.1', '0.2', '0.25', '0.5', '2', '4', '5']);
  return liczbowe({ klucz: klucz('fT', okres), tresc: `Okres drgań wynosi ${jm(okres, 's')}. Jaka jest częstotliwość?`, wynik: przez(1, okres), jednostka: 'Hz', bledy: [okres, razy(okres, 10), przez(10, okres)], omowienie: `f = 1 : T = 1 : ${l(okres)} = ${l(przez(1, okres))} Hz.` });
});

// Wykres położenia od czasu: klucz niesie amplitudę, okres i liczbę okresów; rysunek w rysunki.js.
const wykresDrgan = obliczeniowy('fiz8.wykres-drgan.wykres', (los, poziom, klucz) => {
  const A = los.calkowita(2, 8);
  const T = los.wybierz(poziom === 1 ? [2, 4] : [2, 4, 8]);
  const okresy = poziom === 3 ? 3 : 2;
  const typ = los.wybierz(poziom === 1 ? ['A', 'T'] : ['A', 'T', 'f', 'droga']);
  const dane = `${A},${T},${okresy}`;
  const wstep = `Wykres przedstawia położenie drgającego ciała w zależności od czasu (${okresy * T} s zapisu).`;
  if (typ === 'A') return liczbowe({ klucz: klucz('xt', dane, 'A'), tresc: `${wstep} Jaka jest amplituda drgań?`, wynik: A, jednostka: 'cm', bledy: [2 * A, T, okresy * T], omowienie: `Amplituda to największe wychylenie od równowagi, odczytujemy ${A} cm.` });
  if (typ === 'T') return liczbowe({ klucz: klucz('xt', dane, 'T'), tresc: `${wstep} Jaki jest okres drgań?`, wynik: T, jednostka: 's', bledy: [przez(T, 2), okresy * T, przez(T, 4)], omowienie: `Okres to czas jednego pełnego drgania (od grzbietu do grzbietu): ${T} s.` });
  if (typ === 'f') return liczbowe({ klucz: klucz('xt', dane, 'f'), tresc: `${wstep} Jaka jest częstotliwość drgań?`, wynik: przez(1, T), jednostka: 'Hz', bledy: [T, przez(2, T), przez(1, 2 * T)], omowienie: `Okres z wykresu to ${T} s, więc f = 1 : ${T} = ${l(przez(1, T))} Hz.` });
  return liczbowe({ klucz: klucz('xt', dane, 'droga'), tresc: `${wstep} Jaką drogę przebywa ciało w czasie jednego okresu?`, wynik: 4 * A, jednostka: 'cm', bledy: [A, 2 * A, 3 * A], omowienie: `W jednym okresie ciało przebywa drogę równą czterem amplitudom: 4 · ${A} = ${4 * A} cm.` });
});

const falePojecia = bank('fiz8.fale-mechaniczne.pojecia', [
  [1, 'Co przenosi fala mechaniczna?', 'Energię (bez przenoszenia materii na duże odległości)', ['Materię na duże odległości', 'Tylko ładunek elektryczny', 'Masę ośrodka od źródła do odbiorcy'], 'Cząstki ośrodka drgają wokół swoich położeń.'],
  [1, 'Długość fali to:', 'Odległość między kolejnymi punktami w tej samej fazie, np. dwoma grzbietami', ['Czas jednego drgania', 'Największe wychylenie', 'Liczba fal w sekundzie'], 'λ to odległość między sąsiednimi grzbietami.'],
  [2, 'Spławik na wodzie unosi się i opada, gdy przechodzą fale. Co można powiedzieć o jego ruchu w kierunku brzegu?', 'Prawie nie przesuwa się z falą, tylko drga', ['Płynie razem z grzbietem fali z jej prędkością', 'Tonie, bo fala przenosi wodę', 'Pozostaje zawsze nieruchomy'], 'Fala przenosi energię, nie wodę na duże odległości.'],
  [2, 'Czy fala mechaniczna rozchodzi się w próżni?', 'Nie, potrzebuje ośrodka materialnego', ['Tak, tak samo jak w powietrzu', 'Tak, tylko szybciej', 'Tak, ale tylko dźwięk wysoki'], 'Drgania przenoszą się od cząsteczki do cząsteczki.'],
  [3, 'Jak zmienia się długość fali przy stałej prędkości, gdy częstotliwość rośnie 2 razy?', 'Maleje 2 razy', ['Rośnie 2 razy', 'Nie zmienia się', 'Rośnie 4 razy'], 'v = λ · f, więc λ = v : f.'],
  [2, 'Która zależność łączy prędkość fali, długość fali i częstotliwość?', 'v = λ · f', ['v = λ : f', 'v = f : λ', 'v = λ + f'], 'W ciągu jednego okresu fala przebywa jedną długość.'],
]);

const faleOblicz = obliczeniowy('fiz8.fale-mechaniczne.oblicz', (los, poziom, klucz) => {
  const typ = los.wybierz(poziom === 1 ? ['v'] : ['v', 'lambda', 'f', 'T']);
  const lam = przez(los.calkowita(1, 40), poziom === 3 ? 10 : 2);
  const f = los.calkowita(2, 30);
  const v = razy(lam, f);
  if (typ === 'v') return liczbowe({ klucz: klucz('v', String(lam), f), tresc: `Fala ma długość ${jm(lam, 'm')} i częstotliwość ${jm(f, 'Hz')}. Oblicz jej prędkość.`, wynik: v, jednostka: 'm/s', bledy: [przez(f, lam), przez(lam, f).mianownik <= 1000n ? przez(lam, f) : razy(v, 2), Q(f)], omowienie: `v = λ · f = ${l(lam)} m · ${f} Hz = ${l(v)} m/s.` });
  if (typ === 'lambda') return liczbowe({ klucz: klucz('lam', String(v), f), tresc: `Fala o częstotliwości ${jm(f, 'Hz')} rozchodzi się z prędkością ${jm(v, 'm/s')}. Jaka jest jej długość?`, wynik: lam, jednostka: 'm', bledy: [razy(v, f), przez(f, v).mianownik <= 1000n ? przez(f, v) : razy(lam, 10), v], omowienie: `λ = v : f = ${l(v)} : ${f} = ${l(lam)} m.` });
  if (typ === 'f') return liczbowe({ klucz: klucz('f', String(v), String(lam)), tresc: `Prędkość fali wynosi ${jm(v, 'm/s')}, a jej długość ${jm(lam, 'm')}. Jaka jest częstotliwość?`, wynik: f, jednostka: 'Hz', bledy: [razy(v, lam), przez(lam, v).mianownik <= 1000n ? przez(lam, v) : f * 2, v], omowienie: `f = v : λ = ${l(v)} : ${l(lam)} = ${f} Hz.` });
  const T = los.wybierz(['0.1', '0.2', '0.5', '2']);
  return liczbowe({ klucz: klucz('T', String(lam), T), tresc: `Fala o długości ${jm(lam, 'm')} ma okres ${jm(T, 's')}. Z jaką prędkością się rozchodzi?`, wynik: przez(lam, T), jednostka: 'm/s', bledy: [razy(lam, T), przez(T, lam).mianownik <= 1000n ? przez(T, lam) : razy(lam, 3), lam], omowienie: `W jednym okresie fala przebywa jedną długość, więc v = λ : T = ${l(lam)} : ${l(T)} = ${l(przez(lam, T))} m/s.` });
});

const dzwiek = bank('fiz8.dzwiek.pojecia', [
  [1, 'Jak powstaje dźwięk?', 'Przez drgania ciała, które pobudzają otaczający ośrodek', ['Przez świecenie ciała', 'Przez ładowanie elektryczne bez ruchu', 'Przez ciężar ciała'], 'Drgające źródło wytwarza fale dźwiękowe.'],
  [1, 'Które ciało może być źródłem dźwięku?', 'Drgająca struna gitary', ['Nieruchomy kamień w ciszy', 'Martwy kamerton bez uderzenia', 'Pusty zeszyt leżący na półce'], 'Muszą zachodzić drgania.'],
  [2, 'Jak rozchodzi się dźwięk w powietrzu?', 'Jako kolejne zgęszczenia i rozrzedzenia powietrza', ['Jako strumień cząsteczek lecących od źródła do ucha', 'Tylko przez próżnię', 'Jako światło'], 'Cząsteczki drgają, a zmiany ciśnienia się przenoszą.'],
  [1, 'Od czego zależy wysokość dźwięku?', 'Od częstotliwości drgań', ['Od amplitudy', 'Od temperatury źródła wyłącznie', 'Od odległości słuchacza'], 'Większa częstotliwość to dźwięk wyższy.'],
  [1, 'Od czego zależy głośność dźwięku?', 'Od amplitudy drgań i energii fali', ['Od częstotliwości wyłącznie', 'Od koloru źródła', 'Od kształtu ucha'], 'Większa amplituda to większa energia i głośniejszy dźwięk.'],
  [2, 'Kiedy dźwięk struny staje się wyższy?', 'Gdy struna drga z większą częstotliwością', ['Gdy szarpniemy ją mocniej, nie zmieniając jej napięcia', 'Gdy przenosimy gitarę do ciemnego pokoju', 'Gdy struna przestaje drgać'], 'Częstotliwość decyduje o wysokości.'],
  [2, 'Uderzasz w kamerton mocniej. Co się zmieni przede wszystkim?', 'Głośność, bo rośnie amplituda', ['Wysokość, bo rośnie częstotliwość', 'Barwa na czerwoną', 'Nic'], 'Siła uderzenia wpływa na amplitudę, częstotliwość zależy od budowy kamertonu.'],
  [3, 'Dlaczego w próżni nie słychać dzwonka elektrycznego pod kloszem?', 'Bez ośrodka dźwięk się nie rozchodzi', ['Dzwonek przestaje drgać w próżni', 'Próżnia pochłania światło', 'Próżnia zwiększa częstotliwość poza słyszalność'], 'Fala dźwiękowa potrzebuje materii.'],
  [3, 'Jak doświadczalnie pokazać, że różne częstotliwości dają różne wysokości?', 'Wprawić w drgania linijkę wystającą na różną długość poza stół', ['Ogrzać linijkę', 'Zważyć linijkę', 'Pomalować linijkę na różne kolory'], 'Krótsza wystająca część drga szybciej i wydaje wyższy dźwięk.'],
  [2, 'Słyszysz dwa dźwięki o tej samej amplitudzie: 200 Hz i 800 Hz. Który jest wyższy?', '800 Hz', ['200 Hz', 'Oba tak samo wysokie', 'Nie ma związku'], 'Wyższa częstotliwość to dźwięk wyższy.'],
]);

const infra = bank('fiz8.infra-i-ultradzwieki.pojecia', [
  [1, 'Jaki zakres częstotliwości słyszy przeciętny człowiek (w przybliżeniu)?', 'Od około 20 Hz do około 20 000 Hz', ['Od 1 Hz do 100 Hz', 'Od 20 000 Hz do 1 000 000 Hz', 'Od 0 Hz do 20 Hz'], 'Poniżej są infradźwięki, powyżej ultradźwięki.'],
  [1, 'Jak nazywa się dźwięk o częstotliwości powyżej 20 000 Hz?', 'Ultradźwięk', ['Infradźwięk', 'Dźwięk słyszalny', 'Fala radiowa'], 'Ultradźwięki są za wysokie dla ludzkiego słuchu.'],
  [1, 'Jak nazywa się dźwięk o częstotliwości poniżej 20 Hz?', 'Infradźwięk', ['Ultradźwięk', 'Światło widzialne', 'Echo'], 'Infradźwięki są za niskie, by je usłyszeć.'],
  [2, 'Które zastosowanie wykorzystuje ultradźwięki?', 'Badanie USG', ['Zdjęcie rentgenowskie', 'Ładowanie baterii', 'Termometr rtęciowy'], 'USG korzysta z odbicia ultradźwięków.'],
  [2, 'Które zwierzęta posługują się ultradźwiękami do orientacji?', 'Nietoperze i delfiny', ['Wyłącznie ludzie', 'Kamienie', 'Rośliny doniczkowe'], 'Echolokacja to odbicie wysokich dźwięków.'],
  [3, 'Które zjawiska mogą być źródłem infradźwięków?', 'Trzęsienia ziemi i silny wiatr', ['Świecenie żarówki LED', 'Topnienie kostki lodu w szklance', 'Odbicie w lustrze'], 'Duże, wolno drgające układy wytwarzają niskie częstotliwości.'],
  [2, 'Częstotliwość 10 Hz oznacza:', 'infradźwięk', ['ultradźwięk', 'dźwięk słyszalny', 'fala świetlna'], 'To mniej niż 20 Hz.'],
  [2, 'Częstotliwość 40 kHz oznacza:', 'ultradźwięk', ['infradźwięk', 'dźwięk słyszalny', 'promieniowanie gamma'], '40 000 Hz > 20 000 Hz.'],
  [3, 'Który z dźwięków o częstotliwościach 15 Hz, 500 Hz i 30 kHz usłyszy zdrowy człowiek?', 'Tylko 500 Hz', ['Tylko 15 Hz', 'Tylko 30 kHz', 'Wszystkie trzy'], 'Zakres słyszenia to około 20 Hz – 20 kHz.'],
  [3, 'Do czego ultradźwięki służą w sonarze statku?', 'Do wyznaczania głębokości lub wykrywania przeszkód po czasie powrotu echa', ['Do ogrzewania wody', 'Do ładowania akumulatorów', 'Do przyspieszania statku'], 'Czas powrotu echa pozwala ocenić odległość.'],
]);

export default [drgania, drganiaOblicz, wykresDrgan, falePojecia, faleOblicz, dzwiek, infra];
