// Klasa IV – miary: jednostki, czas, skala, pieniądze.

import { generator, lb, u, dz, formy, trzy, trzyWymierne, zJednostka } from './pomoc.js';

const g = (nazwa, generuj) => generator(`kl4.miary.${nazwa}`, 'miary', `kl4.${nazwa}`, generuj);

// Pary [większa, mniejsza, przelicznik] według poziomu:
// 1 – na mniejszą jednostkę, 2 – w obie strony, 3 – wyrażenia dwumianowane.
const DLUGOSC = [
  [['cm', 'mm', 10], ['dm', 'cm', 10], ['m', 'cm', 100]],
  [['m', 'cm', 100], ['km', 'm', 1000], ['m', 'mm', 1000]],
  [['km', 'm', 1000], ['m', 'cm', 100], ['m', 'mm', 1000]],
];
const MASA = [
  [['dag', 'g', 10], ['kg', 'dag', 100], ['kg', 'g', 1000]],
  [['kg', 'dag', 100], ['t', 'kg', 1000], ['kg', 'g', 1000]],
  [['kg', 'g', 1000], ['kg', 'dag', 100], ['t', 'kg', 1000]],
];
// Dopełniacz liczby mnogiej: "Ile ... to 3 m?"
const ILE = { mm: 'milimetrów', cm: 'centymetrów', dm: 'decymetrów', m: 'metrów', km: 'kilometrów', g: 'gramów', dag: 'dekagramów', kg: 'kilogramów', t: 'ton' };

function przeliczanie(nazwa, tabela) {
  return g(nazwa, (los, poziom) => {
    const [duza, mala, p] = los.wybierz(tabela[poziom - 1]);
    const n = los.calkowita(2, poziom === 1 ? 20 : 60);
    if (poziom < 3) {
      const naMniejsza = poziom === 1 || los.liczba() < 0.5;
      const [z, na, dane, w] = naMniejsza ? [duza, mala, n, n * p] : [mala, duza, n * p, n];
      // Pomylony przelicznik: 10, 100 lub 1000 zamiast właściwego.
      const bledy = [10, 100, 1000].map((f) => (naMniejsza ? dane * f : dane % f ? 0 : dane / f));
      // Także dodanie lub odjęcie przelicznika zamiast mnożenia lub dzielenia.
      bledy.push(naMniejsza ? dane + p : dane - p);
      return {
        klucz: `kl4.${nazwa}:${z}:${na}:${dane}`,
        tresc: `Ile ${ILE[na]} to ${lb(dane)} ${z}?`,
        poprawna: zJednostka(w, na),
        dystraktory: trzy(los, w, [...los.tasuj(bledy.filter((x) => x !== w && x > 0)), w * 10], (x) => zJednostka(x, na)),
        omowienie: naMniejsza
          ? `1 ${duza} = ${lb(p)} ${mala}. Mnożymy: ${n} · ${lb(p)} = ${lb(w)}. Odpowiedź: ${lb(w)} ${na}.`
          : `1 ${duza} = ${lb(p)} ${mala}. Dzielimy: ${lb(dane)} : ${lb(p)} = ${w}. Odpowiedź: ${w} ${na}.`,
      };
    }
    // Często mała reszta, aby sprawdzić rozumienie zer.
    const reszta = los.calkowita(1, los.liczba() < 0.5 && p > 10 ? p / 10 - 1 : p - 1);
    const w = n * p + reszta;
    return {
      klucz: `kl4.${nazwa}:${duza}${mala}:${n}:${reszta}`,
      tresc: `Ile ${ILE[mala]} to ${n} ${duza} ${reszta} ${mala}?`,
      poprawna: zJednostka(w, mala),
      dystraktory: trzy(los, w, [Number(`${n}${reszta}`), n + reszta, n * (p / 10) + reszta, n * p * 10 + reszta], (x) => zJednostka(x, mala)),
      omowienie: `1 ${duza} = ${lb(p)} ${mala}. Najpierw: ${n} · ${lb(p)} = ${lb(n * p)}. Potem: ${lb(n * p)} + ${reszta} = ${lb(w)}. Odpowiedź: ${lb(w)} ${mala}.`,
    };
  });
}

const godzina = (minuty) => {
  const m = ((minuty % 1440) + 1440) % 1440;
  return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
};
const czas = (minuty) => {
  const h = Math.floor(minuty / 60);
  const m = minuty % 60;
  return !h ? `${m} min` : m ? `${h} h ${m} min` : `${h} h`;
};

const zegar = g('zegar', (los, poziom) => {
  const start = los.calkowita(6, 18) * 60 + (poziom === 1 ? 5 * los.calkowita(0, 11) : los.calkowita(0, 59));
  const trwa = poziom === 1 ? 5 * los.calkowita(2, 11) : los.calkowita(31, 235);
  const koniec = start + trwa;
  const h = Math.floor(trwa / 60);
  const m = trwa % 60;
  if (poziom < 3) {
    const kroki = [
      h ? `Najpierw godziny: ${godzina(start)} i jeszcze ${h} h to ${godzina(start + 60 * h)}.` : '',
      m ? `${h ? 'Potem minuty' : 'Dodajemy minuty'}: ${godzina(start + 60 * h)} i jeszcze ${m} min to ${godzina(koniec)}.` : '',
    ];
    return {
      klucz: `kl4.zegar:koniec:${start}:${trwa}`,
      tresc: `Zajęcia zaczynają się o ${godzina(start)} i trwają ${czas(trwa)}. O której godzinie się skończą?`,
      poprawna: godzina(koniec),
      dystraktory: trzy(los, koniec, [koniec - 60, koniec + 60, koniec + 10, koniec - 10, koniec + 40], godzina),
      omowienie: `${kroki.filter(Boolean).join(' ')} Zajęcia skończą się o ${godzina(koniec)}.`,
    };
  }
  const jako = (x) => ({ tekst: czas(x), wartosc: x });
  return {
    klucz: `kl4.zegar:czas:${start}:${trwa}`,
    tresc: `Film zaczął się o ${godzina(start)} i skończył o ${godzina(koniec)}. Jak długo trwał?`,
    poprawna: jako(trwa),
    // Pierwszy błąd: godzina liczona jak 100 minut.
    dystraktory: trzy(los, trwa, [trwa + 40, trwa + 60, trwa - 60, trwa - 40, trwa + 10], jako),
    omowienie: `${h ? `Od ${godzina(start)} do ${godzina(start + 60 * h)} mija ${h} h. ` : ''}${m ? `Od ${godzina(start + 60 * h)} do ${godzina(koniec)} mija ${m} min. ` : ''}Film trwał ${czas(trwa)}.`,
  };
});

// Bez lutego, którego długość zależy od roku.
const MIESIACE = [
  ['marca', 31], ['kwietnia', 30], ['maja', 31], ['czerwca', 30], ['lipca', 31],
  ['sierpnia', 31], ['września', 30], ['października', 31], ['listopada', 30], ['grudnia', 31],
];

const dniSlownie = (n) => `${n} ${formy(n, 'dzień', 'dni', 'dni')}`;

const kalendarz = g('kalendarz', (los, poziom) => {
  if (poziom < 3) {
    const tygodnie = poziom === 1;
    const p = tygodnie ? 7 : 12;
    const n = los.calkowita(2, tygodnie ? 10 : 20);
    const r = tygodnie ? los.calkowita(0, 6) : los.calkowita(1, 11);
    const w = n * p + r;
    const duze = tygodnie ? formy(n, 'tydzień', 'tygodnie', 'tygodni') : formy(n, 'rok', 'lata', 'lat');
    const male = tygodnie ? formy(r, 'dzień', 'dni', 'dni') : formy(r, 'miesiąc', 'miesiące', 'miesięcy');
    return {
      klucz: `kl4.kalendarz:${p}:${n}:${r}`,
      tresc: `Ile ${tygodnie ? 'dni' : 'miesięcy'} to ${n} ${duze}${r ? ` i ${r} ${male}` : ''}?`,
      poprawna: w,
      dystraktory: trzy(los, w, [tygodnie ? n * 5 + r : n * 10 + r, n + r, r ? n * p : n * p - p, w + p, w - p]),
      omowienie: `${tygodnie ? '1 tydzień to 7 dni' : '1 rok to 12 miesięcy'}. Mnożymy: ${n} · ${p} = ${n * p}.${r ? ` Dodajemy: ${n * p} + ${r} = ${w}.` : ''} Odpowiedź: ${w}.`,
    };
  }
  const i = los.calkowita(0, MIESIACE.length - 2);
  const [miesiac, dni] = MIESIACE[i];
  const d = los.calkowita(15, dni);
  const ile = los.calkowita(dni - d + 1, 30);
  const nastepny = MIESIACE[i + 1][0];
  const data = (dzien) => `${dzien} ${nastepny}`;
  const w = d + ile - dni;
  const zostaje = dni - d;
  return {
    klucz: `kl4.kalendarz:data:${i}:${d}:${ile}`,
    tresc: `Dziś jest ${d} ${miesiac}. Jaka data będzie za ${dniSlownie(ile)}?`,
    poprawna: data(w),
    // Pierwszy błąd: przyjęta zła długość miesiąca.
    dystraktory: trzy(los, w, [dni === 31 ? w + 1 : w - 1, w + 2, w - 2, w + 7], data, { dobre: (x) => x <= 30 }),
    omowienie: `${zostaje ? `Do ${dni} ${miesiac} mamy jeszcze ${dniSlownie(zostaje)}. Zostaje: ${ile} − ${zostaje} = ${w}.` : `${d} ${miesiac} to ostatni dzień miesiąca.`} Będzie ${data(w)}.`,
  };
});

// Nazwy jednostek w miejscowniku: "Zapisz ... w metrach".
const W_JAKICH = { zł: 'złotych', cm: 'centymetrach', m: 'metrach', km: 'kilometrach', kg: 'kilogramach' };

const dwumianowane = g('dwumianowane', (los, poziom) => {
  const [duza, mala, p] = los.wybierz(
    [[['zł', 'gr', 100], ['cm', 'mm', 10]], [['m', 'cm', 100], ['zł', 'gr', 100]], [['km', 'm', 1000], ['kg', 'g', 1000]]][poziom - 1],
  );
  const calosci = los.calkowita(1, 30);
  // Małe liczby jednostek mniejszych sprawdzają zera po przecinku.
  const r = p === 10 ? los.calkowita(1, 9) : los.liczba() < 0.4 ? los.calkowita(1, p / 10 - 1) : los.calkowita(1, p - 1);
  const w = u(calosci * p + r, p);
  const jako = (x) => ({ tekst: `${dz(x)} ${duza}`, wartosc: x });
  // Błędy w położeniu przecinka i w liczbie zer.
  const bledne = [
    u(calosci * 10 ** String(r).length + r, 10 ** String(r).length),
    u(calosci * p * 10 + r, p * 10),
    u(calosci * p + r, p * 10),
    u(calosci * p + r, p / 10),
    u(r * p + calosci, p),
  ];
  return {
    klucz: `kl4.dwumianowane:${duza}:${calosci}:${r}`,
    tresc: `Zapisz ${calosci} ${duza} ${r} ${mala} w ${W_JAKICH[duza]}, używając ułamka dziesiętnego.`,
    poprawna: jako(w),
    // Na poziomach 1–2 bez tysięcznych.
    dystraktory: trzyWymierne(los, w, bledne.map((x) => (poziom < 3 && 100n % x.mianownik ? null : x)), u(1, p), jako),
    omowienie: `1 ${duza} = ${p} ${mala}, więc ${r} ${mala} to ${dz(u(r, p))} ${duza}. Dodajemy: ${calosci} + ${dz(u(r, p))} = ${dz(w)}. Odpowiedź: ${dz(w)} ${duza}.`,
  };
});

const skala = g('skala', (los, poziom) => {
  const k = los.wybierz([[2, 5, 10], [20, 50, 100], [200, 500, 1000]][poziom - 1]);
  const plan = los.calkowita(2, 30);
  const cm = plan * k;
  const odwrotnie = los.liczba() < 0.5;
  // Na poziomie 3 rzeczywista długość jest w metrach (cm jest wielokrotnością 100).
  const metry = poziom === 3;
  const rzeczywista = metry ? cm / 100 : cm;
  const jednostka = metry ? 'm' : 'cm';
  const w = odwrotnie ? plan : rzeczywista;
  const jako = (x) => zJednostka(x, odwrotnie ? 'cm' : jednostka);
  const bledy = odwrotnie
    ? [w * 10, w % 10 ? 0 : w / 10, w * 2, rzeczywista - k, w + 10]
    : [plan + k, w * 10, w % 10 ? 0 : w / 10, w * 2, w + 10];
  const wRzeczywistosci = `1 cm na planie to ${lb(k)} cm w rzeczywistości.`;
  return {
    klucz: `kl4.skala:${odwrotnie ? 'plan' : 'teren'}:${k}:${plan}`,
    tresc: odwrotnie
      ? `W rzeczywistości odcinek ma długość ${lb(rzeczywista)} ${jednostka}. Ile centymetrów będzie miał ten odcinek na planie w skali 1 : ${k}?`
      : `Na planie w skali 1 : ${k} odcinek ma długość ${plan} cm. Ile ${metry ? 'metrów' : 'centymetrów'} ma ten odcinek w rzeczywistości?`,
    poprawna: jako(w),
    dystraktory: trzy(los, w, bledy, jako),
    omowienie: odwrotnie
      ? `${wRzeczywistosci} ${metry ? `Zamieniamy: ${rzeczywista} m to ${lb(cm)} cm. ` : ''}Dzielimy: ${lb(cm)} : ${k} = ${plan}. Na planie: ${plan} cm.`
      : `${wRzeczywistosci} Mnożymy: ${plan} · ${k} = ${lb(cm)}. ${metry ? `${lb(cm)} cm to ${rzeczywista} m.` : `Odpowiedź: ${lb(cm)} cm.`}`,
  };
});

const zl = (x) => zJednostka(x, 'zł');

const oszczedzanie = g('oszczedzanie', (los, poziom) => {
  const tydzien = los.calkowita(...[[2, 10], [5, 20], [12, 35]][poziom - 1]);
  const tygodnie = los.calkowita(3, poziom === 1 ? 10 : 15);
  const start = poziom === 1 ? 0 : los.calkowita(10, 100);
  const cel = start + tydzien * tygodnie;
  const dolozone = tydzien * tygodnie;
  if (poziom < 3) {
    return {
      klucz: `kl4.oszczedzanie:suma:${start}:${tydzien}:${tygodnie}`,
      tresc: poziom === 1
        ? `Skarbonka jest pusta. Co tydzień wrzucasz do niej ${tydzien} zł. Ile złotych będzie w skarbonce po ${tygodnie} tygodniach?`
        : `W skarbonce jest ${start} zł. Co tydzień dokładasz ${tydzien} zł. Ile złotych będzie w skarbonce po ${tygodnie} tygodniach?`,
      poprawna: zl(cel),
      dystraktory: trzy(los, cel, [poziom === 1 ? tydzien + tygodnie : dolozone, cel + tydzien, cel - tydzien, start + tydzien + tygodnie], zl),
      omowienie: poziom === 1
        ? `Mnożymy: ${tygodnie} · ${tydzien} = ${cel}. W skarbonce będzie ${cel} zł.`
        : `Dołożone pieniądze: ${tygodnie} · ${tydzien} = ${dolozone}. Razem z tym, co już było: ${start} + ${dolozone} = ${cel}. W skarbonce będzie ${cel} zł.`,
    };
  }
  return {
    klucz: `kl4.oszczedzanie:tygodnie:${start}:${tydzien}:${cel}`,
    tresc: `Chcesz zebrać ${cel} zł. Masz już ${start} zł i co tydzień odkładasz ${tydzien} zł. Po ilu tygodniach uzbierasz potrzebną kwotę?`,
    poprawna: tygodnie,
    // Pierwszy błąd: nieuwzględnione pieniądze, które już są.
    dystraktory: trzy(los, tygodnie, [Math.ceil(cel / tydzien), tygodnie + 1, tygodnie - 1, tygodnie + 2]),
    omowienie: `Brakuje: ${cel} − ${start} = ${dolozone} zł. Dzielimy przez kwotę z jednego tygodnia: ${dolozone} : ${tydzien} = ${tygodnie}. Odpowiedź: ${tygodnie}.`,
  };
});

export default [
  przeliczanie('dlugosc', DLUGOSC),
  przeliczanie('masa', MASA),
  zegar,
  kalendarz,
  dwumianowane,
  skala,
  oszczedzanie,
];
