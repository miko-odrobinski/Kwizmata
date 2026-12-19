// Klasa VII – liczby wymierne dowolnego znaku i zbiory liczb na osi.

import { generator, u, rozne, trzyZPuli } from './pomoc.js';
import { nieskracalny, nwd } from './ulamki.js';
import { zTalii } from './talia5.js';
import { zw, dzs, naw, odp, odpQ, trzyRozne, trzyLiczby } from './pomoc7.js';

const g = (nazwa, typy, zbuduj) => generator(`kl7.wymierne.${nazwa}`, 'wymierne', `kl7.${nazwa}`, zTalii(typy, zbuduj));

const znak = (los) => (los.liczba() < 0.5 ? -1 : 1);
const modul = (q) => (q.porownaj(0) < 0 ? q.przeciwny() : q);
const rosnacoQ = (t) => [...t].sort((a, b) => a.porownaj(b));
const ulamek = (los, max = 9) => u(...nieskracalny(los, 2, max));
// Połówki, czwarte, piąte i dziesiąte: zapis dziesiętny skończony.
const dziesietna = (los, max = 6) => u(los.calkowita(1, max * 10), 10);
const zeZnakiem = (los, q) => (znak(los) < 0 ? q.przeciwny() : q);

// Rozwinięcie okresowe 0,(c) = c/9 oraz 0,(cd) = cd/99.
function okresowa(los) {
  const n = los.calkowita(1, 8);
  return los.liczba() < 0.5 ? [u(n, 9), `0,(${n})`] : [u(10 * n + 9 - n, 99), `0,(${n}${9 - n})`];
}

// --- Działania, porównywanie, liczby przeciwne i odwrotne ---

const liczbyWymierne = g('liczby-wymierne', [
  ['porownaj', 'przeciwna', 'odleglosc', 'suma'],
  ['porownaj', 'odwrotna', 'odleglosc', 'iloczyn', 'punkt'],
  ['okresowe', 'wyrazenie', 'para', 'przeciwna-odwrotna'],
], (los, poziom, typ) => {
  if (typ === 'porownaj' || typ === 'okresowe') {
    const opisy = new Map();
    const dodaj = (q, tekst) => opisy.set(String(q), { q, tekst });
    if (typ === 'okresowe') {
      const [x, zapis] = okresowa(los);
      const minus = znak(los) < 0;
      const s = minus ? x.przeciwny() : x;
      dodaj(s, `${minus ? '−' : ''}${zapis}`);
      // Liczby bliskie okresowej: porównanie wymaga porównania kolejnych cyfr.
      const dziesiate = (x.licznik * 10n) / x.mianownik;
      for (const k of los.tasuj([u(dziesiate, 10), u(dziesiate + 1n, 10), u((x.licznik * 100n) / x.mianownik, 100)])) {
        const y = minus ? k.przeciwny() : k;
        dodaj(y, dzs(y));
      }
    } else {
      const ujemne = znak(los) < 0;
      while (opisy.size < 4) {
        const dziesietnie = poziom === 2 && opisy.size % 2 === 1;
        let q = dziesietnie ? dziesietna(los, 2) : ulamek(los, poziom === 1 ? 6 : 12);
        // Na poziomie 1 wszystkie liczby ujemne albo dwie ujemne i dwie dodatnie.
        if (poziom === 2 || ujemne || opisy.size < 2) q = q.przeciwny();
        dodaj(q, dziesietnie ? dzs(q) : zw(q));
      }
    }
    if (opisy.size < 4) return null;
    const lista = [...opisy.values()];
    const najwieksza = los.liczba() < 0.5;
    const t = rosnacoQ(lista.map((o) => o.q));
    const w = najwieksza ? t[3] : t[0];
    const dobra = opisy.get(String(w)).tekst;
    return {
      klucz: `kl7.liczby-wymierne:${typ}:${najwieksza}:${t.map(String)}`,
      tresc: `Która z liczb: ${los.tasuj(lista.map((o) => o.tekst)).join('; ')} jest ${najwieksza ? 'największa' : 'najmniejsza'}?`,
      poprawna: odp(dobra, w),
      dystraktory: lista.filter((o) => !o.q.rowny(w)).map((o) => odp(o.tekst, o.q)),
      omowienie: `Na osi liczbowej większa liczba leży dalej w prawo, a spośród dwóch liczb ujemnych większa jest ta o mniejszej wartości bezwzględnej.${typ === 'okresowe' ? ' Zapis w nawiasie oznacza cyfry powtarzające się bez końca, więc porównujemy kolejne cyfry po przecinku.' : ''} Od najmniejszej: ${t.map((q) => opisy.get(String(q)).tekst).join('; ')}. Odpowiedź: ${dobra}.`,
    };
  }
  if (typ === 'przeciwna') {
    const q = zeZnakiem(los, ulamek(los, 12).dodaj(los.calkowita(0, 3)));
    const w = q.przeciwny();
    return {
      klucz: `kl7.liczby-wymierne:przeciwna:${q}`,
      tresc: `Jaka liczba jest przeciwna do liczby ${zw(q)}?`,
      poprawna: odpQ(w),
      // Błąd: liczba odwrotna zamiast przeciwnej.
      dystraktory: trzyLiczby(los, w, [q.odwrotnosc(), q, q.odwrotnosc().przeciwny()]),
      omowienie: `Liczby przeciwne leżą po dwóch stronach zera w tej samej odległości od niego, więc różnią się tylko znakiem. Odpowiedź: ${zw(w)}.`,
    };
  }
  if (typ === 'odwrotna') {
    const dziesietnie = los.liczba() < 0.5;
    const q = zeZnakiem(los, dziesietnie ? u(los.calkowita(2, 35), 10) : ulamek(los, 9).dodaj(los.calkowita(1, 3)));
    if (modul(q).rowny(1)) return null;
    const w = q.odwrotnosc();
    const napis = dziesietnie ? dzs(q) : zw(q);
    const niewlasciwa = `${q.porownaj(0) < 0 ? '−' : ''}${modul(q)}`;
    return {
      klucz: `kl7.liczby-wymierne:odwrotna:${q}`,
      tresc: `Jaka liczba jest odwrotna do liczby ${napis}?`,
      poprawna: odpQ(w),
      dystraktory: trzyLiczby(los, w, [q.przeciwny(), w.przeciwny(), modul(q).odejmij(Math.trunc(Number(modul(q).licznik) / Number(modul(q).mianownik))).dodaj(1).pomnoz(q.porownaj(0))], u(1, 10)),
      omowienie: `${napis === niewlasciwa ? '' : `Zapisujemy liczbę jako ułamek: ${napis} = ${niewlasciwa}. `}Liczba odwrotna ma zamienione licznik z mianownikiem i ten sam znak, bo iloczyn liczb odwrotnych wynosi 1. Odpowiedź: ${zw(w)}.`,
    };
  }
  if (typ === 'przeciwna-odwrotna') {
    const a = zeZnakiem(los, ulamek(los, 9));
    const b = zeZnakiem(los, ulamek(los, 9));
    const w = a.przeciwny().dodaj(b.odwrotnosc());
    return {
      klucz: `kl7.liczby-wymierne:przeciwna-odwrotna:${a}:${b}`,
      tresc: `Oblicz sumę liczby przeciwnej do ${zw(a)} i liczby odwrotnej do ${zw(b)}.`,
      poprawna: odpQ(w),
      dystraktory: trzyLiczby(los, w, [a.odwrotnosc().dodaj(b.przeciwny()), a.dodaj(b.odwrotnosc()), a.przeciwny().dodaj(b), w.przeciwny()], u(1, Number(w.mianownik))),
      omowienie: `Liczba przeciwna do ${zw(a)} to ${zw(a.przeciwny())}. Liczba odwrotna do ${zw(b)} to ${zw(b.odwrotnosc())}. Suma: ${zw(a.przeciwny())} + ${naw(zw(b.odwrotnosc()))} = ${zw(w)}.`,
    };
  }
  if (typ === 'odleglosc') {
    const liczba = () => (poziom === 1 ? u(los.calkowita(1, 12), 2) : ulamek(los, 9).dodaj(los.calkowita(0, 2)));
    const a = liczba().przeciwny();
    const b = zeZnakiem(los, liczba());
    if (a.rowny(b)) return null;
    const zapis = poziom === 1 ? dzs : zw;
    const [m, d] = rosnacoQ([a, b]);
    const w = d.odejmij(m);
    return {
      klucz: `kl7.liczby-wymierne:odleglosc:${m}:${d}`,
      tresc: `Jaka jest odległość na osi liczbowej między liczbami ${zapis(a)} i ${zapis(b)}?`,
      poprawna: odpQ(w, zapis),
      // Błąd: odjęte same wartości bezwzględne. Odległość jest zawsze dodatnia.
      dystraktory: trzyRozne(los, odpQ(w, zapis),
        [modul(modul(a).odejmij(modul(b))), modul(a.dodaj(b)), modul(a).dodaj(modul(b)), w.dodaj(1)]
          .filter((x) => x.porownaj(0) > 0).map((x) => odpQ(x, zapis)),
        (i) => odpQ(w.dodaj(u(i, poziom === 1 ? 2 : Number(w.mianownik))), zapis)),
      omowienie: `Odległość to różnica: większa liczba minus mniejsza. ${naw(zapis(d))} − ${naw(zapis(m))} = ${zapis(w)}.`,
    };
  }
  if (typ === 'punkt') {
    const a = zeZnakiem(los, dziesietna(los, 5));
    const d = dziesietna(los, 6);
    const prawo = los.liczba() < 0.5;
    const w = prawo ? a.dodaj(d) : a.odejmij(d);
    return {
      klucz: `kl7.liczby-wymierne:punkt:${a}:${d}:${prawo}`,
      tresc: `Punkt na osi liczbowej odpowiada liczbie ${dzs(a)}. Jaka liczba leży w odległości ${dzs(d)} na ${prawo ? 'prawo' : 'lewo'} od niego?`,
      poprawna: odpQ(w, dzs),
      dystraktory: trzyLiczby(los, w, [prawo ? a.odejmij(d) : a.dodaj(d), w.przeciwny(), d.odejmij(a)], u(1, 10), dzs),
      omowienie: `Ruch w ${prawo ? 'prawo to dodawanie' : 'lewo to odejmowanie'}: ${naw(dzs(a))} ${prawo ? '+' : '−'} ${dzs(d)} = ${dzs(w)}.`,
    };
  }
  if (typ === 'para') {
    const a = zeZnakiem(los, dziesietna(los, 5));
    const d = dziesietna(los, 6);
    const [m, p] = [a.odejmij(d), a.dodaj(d)];
    const para = (x, y) => odp(`${dzs(x)} oraz ${dzs(y)}`, `${x};${y}`);
    const dobra = para(m, p);
    return {
      klucz: `kl7.liczby-wymierne:para:${a}:${d}`,
      tresc: `Które dwie liczby leżą na osi liczbowej w odległości ${dzs(d)} od liczby ${dzs(a)}?`,
      poprawna: dobra,
      dystraktory: trzyRozne(los, dobra, [para(d.przeciwny(), d), para(m.przeciwny(), p), para(m, p.przeciwny()), para(a, p)],
        (i) => para(m.odejmij(i), p.dodaj(i))),
      omowienie: `Od liczby ${dzs(a)} idziemy o ${dzs(d)} w lewo i w prawo: ${naw(dzs(a))} − ${dzs(d)} = ${dzs(m)} oraz ${naw(dzs(a))} + ${dzs(d)} = ${dzs(p)}.`,
    };
  }
  if (typ === 'suma') {
    const a = ulamek(los, 9).przeciwny();
    const b = zeZnakiem(los, ulamek(los, 9));
    const plus = los.liczba() < 0.5;
    const w = plus ? a.dodaj(b) : a.odejmij(b);
    if (w.rowny(0)) return null;
    const M = (a.mianownik * b.mianownik) / BigInt(nwd(Number(a.mianownik), Number(b.mianownik)));
    const naM = (x) => `${x.licznik < 0n ? '−' : ''}${(x.licznik < 0n ? -x.licznik : x.licznik) * (M / x.mianownik)}/${M}`;
    return {
      klucz: `kl7.liczby-wymierne:suma:${a}:${b}:${plus}`,
      tresc: `Oblicz: ${zw(a)} ${plus ? '+' : '−'} ${naw(zw(b))}.`,
      poprawna: odpQ(w),
      dystraktory: trzyLiczby(los, w, [plus ? a.odejmij(b) : a.dodaj(b), w.przeciwny(), modul(a).dodaj(modul(b))], u(1, Number(w.mianownik))),
      omowienie: `Sprowadzamy ułamki do wspólnego mianownika ${M}: ${zw(a)} = ${naM(a)} oraz ${zw(b)} = ${naM(b)}. ${plus ? 'Dodajemy' : 'Odejmujemy'} liczniki: ${naM(a)} ${plus ? '+' : '−'} ${naw(naM(b))} = ${zw(w)}.`,
    };
  }
  if (typ === 'iloczyn') {
    const a = zeZnakiem(los, ulamek(los, 9));
    const b = zeZnakiem(los, u(los.calkowita(2, 25), 10));
    const dzielenie = los.liczba() < 0.5;
    if (modul(b).rowny(1)) return null;
    const w = dzielenie ? a.podziel(b) : a.pomnoz(b);
    const ulamkiem = (x) => `${x.porownaj(0) < 0 ? '−' : ''}${modul(x)}`;
    const czynnik = dzielenie ? b.odwrotnosc() : b;
    return {
      klucz: `kl7.liczby-wymierne:iloczyn:${a}:${b}:${dzielenie}`,
      tresc: `Oblicz: ${naw(zw(a))} ${dzielenie ? ':' : '·'} ${naw(dzs(b))}.`,
      poprawna: odpQ(w),
      dystraktory: trzyLiczby(los, w, [w.przeciwny(), dzielenie ? a.pomnoz(b) : a.podziel(b), a.dodaj(b)], u(1, Number(w.mianownik))),
      omowienie: `${b.mianownik === 1n ? '' : `Zapisujemy ${dzs(b)} jako ułamek ${ulamkiem(b)}. `}${dzielenie ? 'Dzielenie zastępujemy mnożeniem przez odwrotność' : 'Mnożymy'}: ${naw(zw(a))} · ${naw(ulamkiem(czynnik))} = ${zw(w)}. Znaki ${w.porownaj(0) < 0 ? 'są różne, więc wynik jest ujemny' : 'są takie same, więc wynik jest dodatni'}.`,
    };
  }
  // Wyrażenie wieloetapowe: (a + b) · c − d : e.
  const [a, b] = [zeZnakiem(los, ulamek(los, 6)), zeZnakiem(los, ulamek(los, 6))];
  const c = zeZnakiem(los, u(los.calkowita(2, 6)));
  const d = zeZnakiem(los, u(los.calkowita(1, 9), 2));
  const e = zeZnakiem(los, u(1, los.calkowita(2, 4)));
  const nawias = a.dodaj(b);
  const [il, iloraz] = [nawias.pomnoz(c), d.podziel(e)];
  const w = il.odejmij(iloraz);
  return {
    klucz: `kl7.liczby-wymierne:wyrazenie:${a}:${b}:${c}:${d}:${e}`,
    tresc: `Oblicz: (${zw(a)} + ${naw(zw(b))}) · ${naw(zw(c))} − ${naw(dzs(d))} : ${naw(zw(e))}.`,
    poprawna: odpQ(w),
    dystraktory: trzyLiczby(los, w, [il.dodaj(iloraz), il.odejmij(d.pomnoz(e)), a.dodaj(b.pomnoz(c)).odejmij(iloraz), w.przeciwny()], u(1, Number(w.mianownik))),
    omowienie: `Najpierw nawias: ${zw(a)} + ${naw(zw(b))} = ${zw(nawias)}. Potem mnożenie i dzielenie: ${naw(zw(nawias))} · ${naw(zw(c))} = ${zw(il)} oraz ${naw(dzs(d))} : ${naw(zw(e))} = ${zw(iloraz)}. Na końcu odejmowanie: ${naw(zw(il))} − ${naw(zw(iloraz))} = ${zw(w)}.`,
  };
});

// --- Zbiory liczb na osi ---

const RELACJE = {
  '>': (c) => c > 0, '≥': (c) => c >= 0, '<': (c) => c < 0, '≤': (c) => c <= 0,
};
const nalezy = (x, r, a) => RELACJE[r](x.porownaj(a));
const SLOWNIE = { '>': 'większe od', '≥': 'nie mniejsze niż', '<': 'mniejsze od', '≤': 'nie większe niż' };

// Granica zbioru: poziom 1 – połówki i całości, 2 – ułamki dziesiętne, 3 – zwykłe.
function granica(los, poziom) {
  if (poziom === 3) return zeZnakiem(los, ulamek(los, 9).dodaj(los.calkowita(0, 3)));
  return zeZnakiem(los, poziom === 1 ? u(los.calkowita(1, 16), 2) : dziesietna(los, 9));
}

const zbiory = g('zbiory-na-osi', [
  ['nalezy', 'opis', 'slowa'],
  ['nalezy', 'opis', 'calkowita', 'nie-nalezy'],
  ['nalezy', 'opis', 'ile', 'calkowita'],
], (los, poziom, typ) => {
  const a = granica(los, poziom);
  const zapis = poziom === 3 ? zw : dzs;
  const r = los.wybierz(Object.keys(RELACJE));
  const warunek = `x ${r} ${zapis(a)}`;
  const domkniety = r === '≥' || r === '≤';
  const wPrawo = r[0] === '>' || r === '≥';
  const krok = poziom === 3 ? u(1, Number(a.mianownik) * 2) : poziom === 2 ? u(1, 10) : u(1, 2);
  const brzeg = domkniety ? `Liczba ${zapis(a)} należy do zbioru` : `Liczba ${zapis(a)} nie należy do zbioru`;

  if (typ === 'nalezy' || typ === 'nie-nalezy') {
    const chceNalezy = typ === 'nalezy';
    const punkty = [-3, -2, -1, 0, 1, 2, 3].map((k) => a.dodaj(krok.pomnoz(k)));
    const tak = los.tasuj(punkty.filter((x) => nalezy(x, r, a)));
    const nie = los.tasuj(punkty.filter((x) => !nalezy(x, r, a)));
    // Na brzegu przedziału najłatwiej o błąd, więc jest on zawsze wśród odpowiedzi.
    const [dobre, zle] = chceNalezy ? [tak, nie] : [nie, tak];
    const w = chceNalezy === domkniety ? a : dobre.find((x) => !x.rowny(a));
    const inne = zle.filter((x) => !x.rowny(a)).slice(0, 3);
    if (chceNalezy !== domkniety) inne.splice(0, 1, a);
    return {
      klucz: `kl7.zbiory-na-osi:${typ}:${r}:${a}:${[w, ...inne].map(String).sort()}`,
      tresc: `Która liczba ${chceNalezy ? 'spełnia warunek' : 'nie spełnia warunku'} ${warunek}?`,
      poprawna: odpQ(w, zapis),
      dystraktory: inne.map((x) => odpQ(x, zapis)),
      omowienie: `Warunek ${warunek} oznacza liczby ${SLOWNIE[r]} ${zapis(a)}. ${brzeg}. Na osi liczbowej szukamy liczby ${wPrawo === chceNalezy ? 'na prawo' : 'na lewo'} od ${zapis(a)}${domkniety === chceNalezy ? ' lub w tym punkcie' : ''}. Odpowiedź: ${zapis(w)}.`,
    };
  }
  if (typ === 'opis' || typ === 'slowa') {
    const opcje = Object.keys(RELACJE).map((s) => `x ${s} ${zapis(a)}`);
    const tresc = typ === 'opis'
      ? `Na osi liczbowej w punkcie ${zapis(a)} narysowano kółko ${domkniety ? 'zamalowane' : 'niezamalowane'} i zaznaczono wszystko na ${wPrawo ? 'prawo' : 'lewo'} od niego. Który warunek opisuje ten zbiór?`
      : `Który warunek opisuje wszystkie liczby ${SLOWNIE[r]} ${zapis(a)}?`;
    return {
      klucz: `kl7.zbiory-na-osi:${typ}:${r}:${a}`,
      tresc,
      poprawna: warunek,
      dystraktory: trzyZPuli(los, warunek, opcje),
      omowienie: `Liczby ${wPrawo ? 'na prawo od' : 'na lewo od'} ${zapis(a)} są od niej ${wPrawo ? 'większe' : 'mniejsze'}. ${brzeg}, dlatego znak ${domkniety ? 'dopuszcza równość' : 'nie dopuszcza równości'}. Odpowiedź: ${warunek}.`,
    };
  }
  if (typ === 'calkowita') {
    const rownaCalkowitej = a.mianownik === 1n;
    let w = Math.floor(Number(a.licznik) / Number(a.mianownik));
    while (wPrawo ? !nalezy(u(w), r, a) : nalezy(u(w + 1), r, a)) w++;
    while (wPrawo ? nalezy(u(w - 1), r, a) : !nalezy(u(w), r, a)) w--;
    return {
      klucz: `kl7.zbiory-na-osi:calkowita:${r}:${a}`,
      tresc: `Jaka jest ${wPrawo ? 'najmniejsza' : 'największa'} liczba całkowita spełniająca warunek ${warunek}?`,
      poprawna: odpQ(u(w)),
      dystraktory: trzyLiczby(los, u(w), [u(wPrawo ? w - 1 : w + 1), u(-w), u(wPrawo ? w + 1 : w - 1)]),
      omowienie: `Na osi szukamy pierwszej liczby całkowitej ${wPrawo ? 'na prawo' : 'na lewo'} od ${zapis(a)}${domkniety && rownaCalkowitej ? ', przy czym sam koniec też się liczy' : ''}. ${brzeg}. Odpowiedź: ${zw(u(w))}.`,
    };
  }
  // Część wspólna dwóch warunków: liczenie liczb całkowitych.
  const b = a.dodaj(los.calkowita(2, 8)).dodaj(u(los.calkowita(0, 3), 4));
  const [lewy, prawy] = rozne(2, () => los.wybierz([0, 1])).map(() => los.liczba() < 0.5);
  const [r1, r2] = [lewy ? '≥' : '>', prawy ? '≤' : '<'];
  const calkowite = [];
  for (let k = -20; k <= 30; k++) if (nalezy(u(k), r1, a) && nalezy(u(k), r2, b)) calkowite.push(k);
  const n = calkowite.length;
  if (n < 2) return null;
  return {
    klucz: `kl7.zbiory-na-osi:ile:${r1}:${a}:${r2}:${b}`,
    tresc: `Ile liczb całkowitych spełnia jednocześnie warunki x ${r1} ${zw(a)} oraz x ${r2} ${zw(b)}?`,
    poprawna: odpQ(u(n)),
    dystraktory: trzyLiczby(los, u(n), [u(n + 1), u(n - 1), u(n + 2)]),
    omowienie: `Na osi oba warunki spełniają liczby leżące między ${zw(a)} a ${zw(b)}, z uwzględnieniem tego, czy końce należą do zbioru. Liczby całkowite: ${calkowite.map((k) => zw(u(k))).join('; ')}. Jest ich ${n}.`,
  };
});

export default [liczbyWymierne, zbiory];
