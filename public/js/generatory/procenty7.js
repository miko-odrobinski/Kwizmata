// Klasa VII – procenty: także niecałkowite i większe od 100%, „jaki to procent”
// oraz kolejne i wieloetapowe zmiany.

import { generator, u, dz as dziesietnie, lb, formy } from './pomoc.js';
import { zTalii } from './talia5.js';
import { odpQ, trzyRozne } from './pomoc7.js';
import { Ulamek } from '../rdzen/ulamek.js';

const g = (nazwa, zagadnienie, typy, zbuduj) => generator(`kl7.procenty.${nazwa}`, 'procenty', zagadnienie, zTalii(typy, zbuduj));

// Odstępy co trzy cyfry także w liczbach z częścią ułamkową.
const dz = (x) => dziesietnie(x).replace(/\d{5,}(?=,)/, (c) => lb(c));
const q = (x) => Ulamek.z(x);
// Procent z liczby: p% z n.
const zProc = (p, n) => q(p).pomnoz(n).podziel(100);
// Kwoty z dwoma miejscami po przecinku.
const zl = (x) => dz(x).replace(/,(\d)$/, ',$10');
// Liczebnik z odmienionym rzeczownikiem: 1104 osoby, 552 sztuki, 500 osób.
const ODMIANY = { osób: ['osoba', 'osoby', 'osób'], sztuk: ['sztuka', 'sztuki', 'sztuk'] };
const miano = (x, jedn) => {
  if (jedn === 'zł') return `${zl(x)} zł`;
  const w = q(x);
  return `${dz(w)} ${ODMIANY[jedn] && w.mianownik === 1n ? formy(Number(w.licznik), ...ODMIANY[jedn]) : jedn}`;
};
const jaka = (jedn) => (x) => (jedn === '%' ? `${dz(x)}%` : jedn ? miano(x, jedn) : dz(x));

// Trzy dodatnie dystraktory; zapas co dziesiątą część wyniku.
function dodatnie(los, w, kandydaci, jedn = '') {
  const dobra = odpQ(q(w), jaka(jedn));
  const poprawne = kandydaci.filter(Boolean).map(q).filter((k) => k.porownaj(0) > 0);
  const krok = q(w).podziel(10);
  return {
    poprawna: dobra,
    dystraktory: trzyRozne(los, dobra, poprawne.map((k) => odpQ(k, jaka(jedn))),
      (i) => odpQ(q(w).dodaj(krok.pomnoz(i % 2 ? (i + 1) / 2 : -i / 2)), jaka(jedn))),
  };
}

// Skończone rozwinięcie dziesiętne (tylko takie wyniki pokazujemy).
const skonczony = (x) => {
  let m = x.mianownik;
  for (const d of [2n, 5n]) while (m % d === 0n) m /= d;
  return m === 1n;
};

const pol = (licznik) => u(licznik, 2);
const PROCENTY = [[5, 15, 30, 45, 120, 150], [pol(5), pol(25), pol(15), 140, 175, 250], [pol(7), pol(1), pol(75), 108, 135, 225]];

// --- Procent liczby i liczba z jej procentu ---

const procentILiczba = g('procent-i-liczba', 'kl6.inne-procenty', [['procent', 'liczba', 'plan'], ['procent', 'liczba', 'plan', 'sklad'], ['liczba', 'sklad', 'procent-procentu', 'porownaj']], (los, poziom, typ) => {
  const p = q(los.wybierz(PROCENTY[poziom - 1]));
  const n = 40 * los.calkowita(2, [15, 30, 60][poziom - 1]);
  const w = zProc(p, n);
  const P = dz(p);
  const jeden = q(n).podziel(100);
  const rachunek = `1% to ${n} : 100 = ${dz(jeden)}, więc ${P}% to ${P} · ${dz(jeden)} = ${dz(w)}`;
  const id = (...d) => `kl7.procent-i-liczba:${typ}:${d.join(':')}`;
  if (typ === 'procent') {
    return {
      klucz: id(p, n),
      tresc: `Ile to jest ${P}% liczby ${n}?`,
      ...dodatnie(los, w, [w.pomnoz(10), w.podziel(10), q(n).dodaj(p), q(n).odejmij(p), q(n).dodaj(w)]),
      omowienie: `${rachunek}.${p.porownaj(100) > 0 ? ' Procent większy od 100% daje wynik większy od wyjściowej liczby.' : ''} Odpowiedź: ${dz(w)}.`,
    };
  }
  if (typ === 'liczba') {
    return {
      klucz: id(p, n),
      tresc: `${P}% pewnej liczby to ${dz(w)}. Jaka to liczba?`,
      ...dodatnie(los, n, [zProc(p, w), w.pomnoz(p), w.dodaj(p), n * 10, q(n).podziel(10)]),
      omowienie: `1% szukanej liczby to ${dz(w)} : ${P} = ${dz(jeden)}. Cała liczba to 100%, czyli 100 · ${dz(jeden)} = ${n}. Odpowiedź: ${n}.`,
    };
  }
  if (typ === 'plan') {
    const [kto, co] = los.wybierz([['Piekarnia', 'bochenków chleba'], ['Stolarnia', 'krzeseł'], ['Szwalnia', 'koszul'], ['Drukarnia', 'plakatów']]);
    return {
      klucz: id(co, p, n),
      tresc: `${kto} zaplanowała na ten miesiąc ${n} ${co}, a wykonała ${P}% planu. Ile ${co} wykonano?`,
      ...dodatnie(los, w, [q(n).dodaj(w), q(n).dodaj(p), q(n).odejmij(w), w.pomnoz(10), w.podziel(10)]),
      omowienie: `Plan to 100%. ${rachunek}. Odpowiedź: ${dz(w)}.`,
    };
  }
  if (typ === 'sklad') {
    // Zawartość składnika nie może przekraczać 100% porcji.
    const p = q(los.wybierz([[5, 15, 30, 45], [pol(5), pol(25), pol(15), 35], [pol(7), pol(1), pol(75), 65]][poziom - 1]));
    const [w, P] = [zProc(p, n), dz(p)];
    const [co, skladnik] = los.wybierz([['Napój', 'soku'], ['Mieszanka', 'orzechów'], ['Stop metali', 'cyny'], ['Zaprawa', 'cementu']]);
    return {
      klucz: id(co, p, n),
      tresc: `${co} zawiera ${P}% ${skladnik}. Porcja zawiera ${dz(w)} g ${skladnik}. Ile gramów waży cała porcja?`,
      ...dodatnie(los, n, [zProc(p, w), w.dodaj(p), w.pomnoz(p), n * 2, q(n).podziel(2)], 'g'),
      omowienie: `1% porcji to ${dz(w)} : ${P} = ${dz(jeden)} g. Cała porcja to 100%, więc 100 · ${dz(jeden)} = ${n} g. Odpowiedź: ${n} g.`,
    };
  }
  const r = q(los.wybierz([10, 20, 25, 40, 50, 75]));
  if (typ === 'procent-procentu') {
    const a = zProc(r, n);
    const wynik = zProc(p, a);
    return {
      klucz: id(p, r, n),
      tresc: `Ile to jest ${P}% z ${dz(r)}% liczby ${n}?`,
      ...dodatnie(los, wynik, [zProc(p.dodaj(r), n), zProc(p, n), a, wynik.pomnoz(10)]),
      omowienie: `Najpierw ${dz(r)}% liczby ${n}: ${n} · ${dz(r)} : 100 = ${dz(a)}. Potem ${P}% tego wyniku: ${dz(a)} · ${P} : 100 = ${dz(wynik)}. Odpowiedź: ${dz(wynik)}.`,
    };
  }
  const m = 40 * los.calkowita(2, 60);
  const v = zProc(r, m);
  const roznica = w.porownaj(v) > 0 ? w.odejmij(v) : v.odejmij(w);
  if (roznica.rowny(0)) return null;
  return {
    klucz: id(...[`${p}z${n}`, `${r}z${m}`].sort()),
    tresc: `O ile różnią się liczby: ${P}% liczby ${n} oraz ${dz(r)}% liczby ${m}?`,
    ...dodatnie(los, roznica, [w.dodaj(v), Math.abs(n - m), roznica.dodaj(10), w]),
    omowienie: `Pierwsza liczba: ${n} · ${P} : 100 = ${dz(w)}. Druga: ${m} · ${dz(r)} : 100 = ${dz(v)}. Różnica: ${dz(w.porownaj(v) > 0 ? w : v)} − ${dz(w.porownaj(v) > 0 ? v : w)} = ${dz(roznica)}. Odpowiedź: ${dz(roznica)}.`,
  };
});

// --- Jaki to procent ---

const UDZIALY = [[5, 10, 20, 30, 40, 60, 70], [pol(5), pol(25), 35, 45, 65, 120, 150], [pol(15), pol(75), 8, 115, 175, 225]];

const jakiProcent = g('jaki-procent', 'kl6.procent-jako-czesc', [['liczby', 'grupa', 'reszta'], ['liczby', 'grupa', 'roztwor', 'o-ile'], ['roztwor', 'o-ile', 'jednostki', 'zmiana']], (los, poziom, typ) => {
  const id = (...d) => `kl7.jaki-procent:${typ}:${d.join(':')}`;
  const p = q(los.wybierz(UDZIALY[poziom - 1]));
  const b = 40 * los.calkowita(1, [10, 20, 30][poziom - 1]);
  const a = zProc(p, b);
  const P = dz(p);
  const iloraz = (x, y) => `${dz(x)} : ${dz(y)} · 100 = ${dz(q(x).podziel(y).pomnoz(100))}`;
  const odwrotny = q(b).podziel(a).pomnoz(100);
  if (typ === 'liczby') {
    return {
      klucz: id(a, b),
      tresc: `Jakim procentem liczby ${b} jest liczba ${dz(a)}?`,
      ...dodatnie(los, p, [skonczony(odwrotny) && odwrotny, a, p.dodaj(10), q(100).odejmij(p), p.pomnoz(10)], '%'),
      omowienie: `Dzielimy liczbę przez tę, z którą ją porównujemy, i mnożymy przez 100: ${iloraz(a, b)}. Odpowiedź: ${P}%.`,
    };
  }
  if (typ === 'grupa' || typ === 'reszta') {
    const udzial = q(los.wybierz([5, 10, 15, 20, 25, 30, 35, 40, 45, 60, 65, 70, 75, 80]));
    const n = 20 * los.calkowita(1, [6, 15, 30][poziom - 1]);
    const k = zProc(udzial, n);
    const reszta = typ === 'reszta';
    const w = reszta ? q(100).odejmij(udzial) : udzial;
    const [miejsce, co, cecha] = los.wybierz([['W szkole', 'uczniów', 'liczba członków klubu sportowego'], ['W sadzie', 'drzew', 'liczba śliw'], ['W bibliotece', 'książek', 'liczba słowników'], ['Na parkingu', 'aut', 'liczba aut elektrycznych']]);
    return {
      klucz: id(co, k, n),
      tresc: `${miejsce} liczba wszystkich ${co} to ${n}, a ${cecha} to ${dz(k)}. Jaki procent ${co} ${reszta ? 'nie należy do tej grupy' : 'należy do tej grupy'}?`,
      ...dodatnie(los, w, [reszta ? udzial : q(100).odejmij(udzial), k, q(n).odejmij(k), w.dodaj(5), w.odejmij(5)], '%'),
      omowienie: `Grupa stanowi ${iloraz(k, n)} procent całości. ${reszta ? `Reszta to 100 − ${dz(udzial)} = ${dz(w)} procent. ` : ''}Odpowiedź: ${dz(w)}%.`,
    };
  }
  if (typ === 'roztwor') {
    const stezenie = q(los.wybierz([4, 5, 8, 10, 12, pol(25), 15, 16, 20, 25]));
    const masa = 200 * los.calkowita(1, [2, 4, 6][poziom - 1]);
    const sol = zProc(stezenie, masa);
    const woda = q(masa).odejmij(sol);
    const bledny = sol.podziel(woda).pomnoz(100);
    return {
      klucz: id(sol, woda),
      tresc: `Rozpuszczono ${dz(sol)} g soli w ${dz(woda)} g wody. Jakie jest stężenie procentowe otrzymanego roztworu?`,
      // Błąd: sól porównana z samą wodą.
      ...dodatnie(los, stezenie, [skonczony(bledny) && bledny, sol, q(100).odejmij(stezenie), stezenie.pomnoz(2), stezenie.dodaj(5)], '%'),
      omowienie: `Masa roztworu to sól i woda razem: ${dz(sol)} + ${dz(woda)} = ${masa} g. Stężenie: ${iloraz(sol, masa)}. Odpowiedź: ${dz(stezenie)}%.`,
    };
  }
  if (typ === 'o-ile') {
    const d = q(los.wybierz([5, 10, 20, 25, 30, 40, 50, 60, pol(25)]));
    const wieksza = los.liczba() < 0.5;
    const x = wieksza ? q(b).dodaj(zProc(d, b)) : q(b).odejmij(zProc(d, b));
    const odWyniku = zProc(d, b).podziel(x).pomnoz(100);
    return {
      klucz: id(x, b),
      tresc: `O ile procent liczba ${dz(x)} jest ${wieksza ? 'większa' : 'mniejsza'} od liczby ${b}?`,
      ...dodatnie(los, d, [skonczony(odWyniku) && odWyniku, zProc(d, b), x.podziel(b).pomnoz(100), q(100).odejmij(d), d.dodaj(10)], '%'),
      omowienie: `Różnica to ${wieksza ? `${dz(x)} − ${b}` : `${b} − ${dz(x)}`} = ${dz(zProc(d, b))}. Porównujemy ją z liczbą po słowie „od”: ${iloraz(zProc(d, b), b)}. Odpowiedź: ${dz(d)}%.`,
    };
  }
  if (typ === 'jednostki') {
    const [mala, duza, ile] = los.wybierz([['cm', 'm', 100], ['dag', 'kg', 100], ['min', 'h', 60], ['gr', 'zł', 100]]);
    const udzial = q(los.wybierz([5, 10, 15, 20, 25, 30, 40, 50, 60, 75]));
    const duze = los.calkowita(1, 6);
    const male = zProc(udzial, duze * ile);
    return {
      klucz: id(mala, male, duze),
      tresc: `Jaki procent wielkości ${duze} ${duza} stanowi wielkość ${dz(male)} ${mala}?`,
      // Błąd: porównanie liczb bez zamiany jednostek.
      ...dodatnie(los, udzial, [male.podziel(duze), male, udzial.podziel(10), udzial.dodaj(5), q(100).odejmij(udzial)].map((x) => x && skonczony(q(x)) && x), '%'),
      omowienie: `Obie wielkości zapisujemy w tej samej jednostce: ${duze} ${duza} = ${duze * ile} ${mala}. Potem ${iloraz(male, duze * ile)}. Odpowiedź: ${dz(udzial)}%.`,
    };
  }
  const zmiana = q(los.wybierz([4, 5, 8, 10, 12, 15, 20, 25, 30, 40]));
  const stara = 100 * los.calkowita(2, 30);
  const wzrost = los.liczba() < 0.5;
  const nowa = wzrost ? q(stara).dodaj(zProc(zmiana, stara)) : q(stara).odejmij(zProc(zmiana, stara));
  const [co, jedn] = los.wybierz([['Liczba mieszkańców wsi', 'osób'], ['Miesięczna produkcja zakładu', 'sztuk'], ['Liczba widzów w teatrze', 'osób']]);
  const odNowej = zProc(zmiana, stara).podziel(nowa).pomnoz(100);
  return {
    klucz: id(co, stara, nowa),
    tresc: `${co} zmieniła się z ${stara} na ${dz(nowa)} ${formy(Number(nowa.licznik), ...(jedn === 'osób' ? ['osobę', 'osoby', 'osób'] : ['sztukę', 'sztuki', 'sztuk']))}. O ile procent ${wzrost ? 'wzrosła' : 'zmalała'}?`,
    ...dodatnie(los, zmiana, [skonczony(odNowej) && odNowej, zProc(zmiana, stara), nowa.podziel(stara).pomnoz(100), zmiana.dodaj(5), q(100).odejmij(zmiana)], '%'),
    omowienie: `Zmiana to ${wzrost ? `${dz(nowa)} − ${stara}` : `${stara} − ${dz(nowa)}`} = ${dz(zProc(zmiana, stara))}. Porównujemy ją z wartością początkową: ${iloraz(zProc(zmiana, stara), stara)}. Odpowiedź: ${dz(zmiana)}%.`,
  };
});

// --- Kolejne i wieloetapowe zmiany ---

// "od" to setki dodawane do wylosowanej liczby, żeby wartości były realne.
const WIELKOSCI = [
  { co: 'Liczba mieszkańców miasteczka', jedn: 'osób', od: 40 },
  { co: 'Liczba członków klubu', jedn: 'osób', od: 0 },
  { co: 'Ilość wody w zbiorniku', jedn: 'l', od: 0 },
  { co: 'Miesięczna pensja pana Nowaka', jedn: 'zł', od: 35 },
  { co: 'Cena komputera', jedn: 'zł', od: 10 },
];
const zmien = (x, p) => q(x).dodaj(zProc(p, x));
const opisZmiany = (p) => `${p > 0 ? 'wzrosła' : 'zmalała'} o ${Math.abs(p)}%`;
const krokZmiany = (x, p, f = dz) => `${f(x)} ${p > 0 ? '+' : '−'} ${f(x)} · ${Math.abs(p)} : 100 = ${f(zmien(x, p))}`;

const zmianyProcentowe = g('zmiany-procentowe', 'kl6.inne-procenty', [['jedna', 'przyrost', 'przed'], ['dwie', 'lacznie', 'przed', 'lokata'], ['dwie', 'lacznie', 'wstecz', 'zakupy', 'lokata']], (los, poziom, typ) => {
  const id = (...d) => `kl7.zmiany-procentowe:${typ}:${d.join(':')}`;
  const losujZmiane = () => los.wybierz([10, 20, 30, 40, 50]) * (los.liczba() < 0.5 ? -1 : 1);
  const wielkosc = los.wybierz(WIELKOSCI);
  const { co, jedn, od } = wielkosc;
  const n = 100 * (od + los.calkowita(...[[2, 20], [5, 60], [10, 90]][poziom - 1]));
  const f = jedn === 'zł' ? zl : dz;
  const p = losujZmiane();
  if (typ === 'jedna' || typ === 'przyrost') {
    const po = zmien(n, p);
    const d = zProc(Math.abs(p), n);
    const w = typ === 'jedna' ? po : d;
    return {
      klucz: id(co, n, p),
      tresc: `${co} (początkowo ${n} ${jedn}) ${opisZmiany(p)}. ${typ === 'jedna' ? 'Ile wynosi po tej zmianie?' : 'Jak duża była ta zmiana?'}`,
      ...dodatnie(los, w, [typ === 'jedna' ? zmien(n, -p) : po, typ === 'jedna' ? d : Math.abs(p), q(n).dodaj(p), q(n).odejmij(p), w.pomnoz(2)], jedn),
      omowienie: typ === 'jedna'
        ? `Zmianę liczymy od wartości początkowej: ${krokZmiany(n, p, f)}. Odpowiedź: ${miano(w, jedn)}.`
        : `Zmiana to ${Math.abs(p)}% z ${n}, czyli ${n} · ${Math.abs(p)} : 100 = ${f(d)}. Odpowiedź: ${miano(d, jedn)}.`,
    };
  }
  if (typ === 'przed') {
    const po = zmien(n, p);
    return {
      klucz: id(co, po, p),
      tresc: `${co} ${opisZmiany(p)} i teraz wynosi ${miano(po, jedn)}. Ile wynosiła przed zmianą?`,
      ...dodatnie(los, n, [zmien(po, -p), po.dodaj(p), po.odejmij(p), q(n).dodaj(100), po], jedn),
      omowienie: `Obecna wartość to 100 ${p > 0 ? '+' : '−'} ${Math.abs(p)} = ${100 + p} procent dawnej. 1% dawnej to ${f(po)} : ${100 + p} = ${f(u(n, 100))}, więc 100% to ${miano(n, jedn)}. Odpowiedź: ${miano(n, jedn)}.`,
    };
  }
  const r = losujZmiane();
  const pierwsza = zmien(n, p);
  const druga = zmien(pierwsza, r);
  if (typ === 'dwie') {
    return {
      klucz: id(co, n, p, r),
      tresc: `${co} (początkowo ${n} ${jedn}) najpierw ${opisZmiany(p)}, a potem ${opisZmiany(r)}. Ile wynosi po obu zmianach?`,
      // Błąd: obie zmiany liczone od wartości początkowej.
      ...dodatnie(los, druga, [zmien(n, p + r), pierwsza, zmien(n, r), zmien(zmien(n, -p), r), druga.dodaj(n / 10)], jedn),
      omowienie: `Pierwsza zmiana: ${krokZmiany(n, p, f)}. Drugą liczymy od nowej wartości: ${krokZmiany(pierwsza, r, f)}. Odpowiedź: ${miano(druga, jedn)}.`,
    };
  }
  if (typ === 'lacznie') {
    const koniec = q(100 + p).pomnoz(100 + r).podziel(100);
    const d = koniec.porownaj(100) > 0 ? koniec.odejmij(100) : q(100).odejmij(koniec);
    if (d.rowny(0)) return null;
    const jak = (x, wzrost) => ({ tekst: `${wzrost ? 'wzrosła' : 'zmalała'} o ${dz(x)}%`, wartosc: wzrost ? q(x) : q(x).przeciwny() });
    const wzrost = koniec.porownaj(100) > 0;
    const dobra = jak(d, wzrost);
    const suma = p + r;
    return {
      klucz: id(co, p, r),
      tresc: `${co} najpierw ${opisZmiany(p)}, a potem ${opisZmiany(r)}. Jak zmieniła się łącznie w porównaniu z początkiem?`,
      poprawna: dobra,
      dystraktory: trzyRozne(los, dobra, [suma ? jak(Math.abs(suma), suma > 0) : null, jak(d, !wzrost), jak(d.dodaj(10), wzrost), jak(d.dodaj(5), !wzrost)],
        (i) => jak(d.dodaj(i), wzrost)),
      omowienie: `Przyjmijmy, że początkowo było 100. Po pierwszej zmianie jest 100 ${p > 0 ? '+' : '−'} ${Math.abs(p)} = ${100 + p}. Po drugiej: ${krokZmiany(q(100 + p), r)}. W porównaniu ze 100 wartość ${wzrost ? 'wzrosła' : 'zmalała'} o ${dz(d)}%. Odpowiedź: ${dobra.tekst}.`,
    };
  }
  if (typ === 'wstecz') {
    return {
      klucz: id(co, druga, p, r),
      tresc: `${co} najpierw ${opisZmiany(p)}, potem ${opisZmiany(r)} i teraz wynosi ${miano(druga, jedn)}. Ile wynosiła na początku?`,
      ...dodatnie(los, n, [zmien(zmien(druga, -r), -p), pierwsza, druga, n + 100, n * 2], jedn),
      omowienie: `Cofamy zmiany w odwrotnej kolejności. Przed drugą zmianą było ${f(druga)} : ${100 + r} · 100 = ${f(pierwsza)}. Przed pierwszą: ${f(pierwsza)} : ${100 + p} · 100 = ${n}. Odpowiedź: ${miano(n, jedn)}.`,
    };
  }
  if (typ === 'lokata') {
    const s = los.wybierz([2, 3, 4, 5, 6, 8, 10]);
    const kapital = 500 * los.calkowita(2, poziom === 2 ? 20 : 60);
    const rok1 = zmien(kapital, s);
    const rok2 = zmien(rok1, s);
    return {
      klucz: id(kapital, s),
      tresc: `Do banku wpłacono ${lb(kapital)} zł na lokatę z oprocentowaniem ${s}% w skali roku. Odsetki po każdym roku dopisuje się do kapitału (bez podatku). Ile pieniędzy będzie po 2 latach?`,
      ...dodatnie(los, rok2, [zmien(kapital, 2 * s), rok1, rok2.odejmij(kapital), q(kapital).dodaj(2 * s)], 'zł'),
      omowienie: `Po pierwszym roku: ${krokZmiany(kapital, s, zl)} zł. Po drugim odsetki liczymy od nowej kwoty: ${krokZmiany(rok1, s, zl)} zł. Odpowiedź: ${zl(rok2)} zł.`,
    };
  }
  // Zakupy wieloetapowe: kilka sztuk, rabat i reszta.
  const sztuk = los.calkowita(2, 6);
  const cena = 20 * los.calkowita(2, 30);
  const rabat = los.wybierz([5, 10, 15, 20, 25, 30]);
  const razem = sztuk * cena;
  const doZaplaty = zmien(razem, -rabat);
  const banknoty = 100 * (Math.ceil(razem / 100) + 1);
  const reszta = q(banknoty).odejmij(doZaplaty);
  return {
    klucz: id(sztuk, cena, rabat),
    tresc: `Kupiono ${sztuk} ${formy(sztuk, 'taki sam bilet', 'takie same bilety', 'takich samych biletów')} po ${cena} zł. Od całej kwoty udzielono ${rabat}% rabatu. Zapłacono, dając ${banknoty} zł. Ile wyniosła reszta?`,
    ...dodatnie(los, reszta, [doZaplaty, banknoty - razem, q(banknoty - razem).dodaj(rabat), q(banknoty).odejmij(zmien(cena, -rabat)), reszta.dodaj(10)], 'zł'),
    omowienie: `Bez rabatu: ${sztuk} · ${cena} = ${razem} zł. Po rabacie: ${krokZmiany(razem, -rabat, zl)} zł. Reszta: ${banknoty} − ${zl(doZaplaty)} = ${zl(reszta)} zł. Odpowiedź: ${zl(reszta)} zł.`,
  };
});

export default [procentILiczba, jakiProcent, zmianyProcentowe];
