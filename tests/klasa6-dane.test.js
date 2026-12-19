// Niezależna kontrola danych i zadań wieloetapowych klasy VI: odpowiedź wyliczana
// wyłącznie z treści pytania, własną arytmetyką (bez funkcji z generatorów).

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { utworzLosowanie } from '../public/js/rdzen/losowanie.js';
import { utworzPytanie, dobierzPytania } from '../public/js/rdzen/silnik.js';
import { GENERATORY, generatoryZProgramu } from '../public/js/generatory/rejestr.js';

const program = JSON.parse(readFileSync(new URL('../public/data/program.json', import.meta.url), 'utf8'));
const IDS = ['kl6.dane.zbieranie-danych', 'kl6.dane.wykresy', 'kl6.praktyczne.zadania-wieloetapowe'];
const NOWE = IDS.map((id) => GENERATORY.find((g) => g.id === id));
const SEEDY = 2500;

const N = (s) => Number(String(s).replace(/ /g, '').replace('−', '-'));
const liczby = (t) => (t.match(/−?\d+/g) ?? []).map(N);
const suma = (t) => t.reduce((s, x) => s + x, 0);
const rosnaco = (t) => [...t].sort((a, b) => a - b);
const ileRazy = (t, x) => t.filter((y) => y === x).length;
const czestosci = (t) => rosnaco([...new Set(t)]).map((x) => `${x} → ${ileRazy(t, x)}`).join('; ');
const liczba = (w, jednostka = '') => (o) => {
  const m = /^(−?\d[\d ]*)(.*)$/.exec(o);
  return !!m && N(m[1]) === w && (jednostka instanceof RegExp ? jednostka.test(m[2].trim()) : m[2].trim() === jednostka);
};
const rowne = (w) => (o) => o === w;
const godzina = (min) => rowne(`${Math.floor(min / 60)}:${String(min % 60).padStart(2, '0')}`);
const PORZADKOWE = ['pierwsza', 'druga', 'trzecia', 'czwarta', 'piąta', 'szósta', 'siódma', 'ósma', 'dziewiąta', 'dziesiąta', 'jedenasta', 'dwunasta'];
const nr = (slowo) => PORZADKOWE.indexOf(slowo) + 1;
const SRODKI = { pieszo: 0, autobusem: 1, rowerem: 2, samochodem: 3 };
const wartoscWyrazenia = (w) => Function(`return ${w.replace(/−/g, '-').replace(/·/g, '*').replace(/:/g, '/')};`)();

// Zwraca warunek, który musi spełniać dokładnie poprawna odpowiedź.
function rozwiaz(tresc) {
  const w = tresc.split('\n');
  const pyt = w.at(-1);
  const t = liczby(tresc);
  let m;

  // --- Surowe dane ---
  if (/^(Oceny ze|Liczba książek przeczytanych|Liczba osób w domach|Liczba goli).*[^–]:$/.test(w[0]) && /^[\d, ]+$/.test(w[1])) {
    const d = liczby(w[1]);
    const s = rosnaco(d);
    if ((m = /występuje liczba (\d+)\?$/.exec(pyt))) return liczba(ileRazy(d, +m[1]));
    if (/najczęściej/.test(pyt)) {
      const max = Math.max(...d.map((x) => ileRazy(d, x)));
      const naj = [...new Set(d)].filter((x) => ileRazy(d, x) === max);
      assert.equal(naj.length, 1, tresc);
      return liczba(naj[0]);
    }
    if ((m = /(rosnąco|malejąco) która liczba będzie (\S+) w/.exec(pyt))) return liczba((m[1] === 'rosnąco' ? s : [...s].reverse())[nr(m[2]) - 1]);
    if ((m = /nie mniejszych niż (\d+)/.exec(pyt))) return liczba(d.filter((x) => x >= +m[1]).length);
    if (/tabela częstości/.test(pyt)) return rowne(czestosci(d));
    if ((m = /O ile (\S+) liczba jest większa od (\S+)\?/.exec(pyt))) return liczba(s[nr(m[1]) - 1] - s[nr(m[2] === 'drugiej' ? 'druga' : m[2].replace(/ej$/, 'a')) - 1]);
    if (pyt === 'W którym?') {
      const wiersze = w.slice(3, -1).map((l) => /^(.*) (\d+):\u00a0(\d+) raz/.exec(l));
      const zle = wiersze.filter((r) => ileRazy(d, +r[2]) !== +r[3]);
      assert.equal(zle.length, 1, tresc);
      return rowne(`${zle[0][1]} ${zle[0][2]}`);
    }
  }
  if ((m = /zebrano (\d+) liczb/.exec(w[0]))) {
    return liczba(+m[1] - suma(w.slice(1, -1).map((l) => Number(/:\u00a0(\d+) raz/.exec(l)?.[1] ?? 0))));
  }
  if (/^Czas dojazdu/.test(w[0])) {
    const [od, doo] = liczby(pyt.split('przedziału ').at(-1));
    return liczba(liczby(w[1]).filter((x) => x >= od && x <= doo).length);
  }
  if (/^Ankieta: ile/.test(w[0])) return liczba(suma(w.slice(1, -1).map((l) => { const [a, b] = liczby(l); return a * b; })));
  if (/dwie grupy/.test(w[0])) {
    const [[x, p, y, q], [, r, , v]] = [liczby(w[1]), liczby(w[2])];
    assert.ok(x < y);
    return liczba(p + r - q - v);
  }

  // --- Tabela dwuwymiarowa ---
  if (/^\(kolumny:/.test(w[1])) {
    const wiersze = w.slice(2, -1).map((l) => { const [nazwa, reszta] = l.split(': '); return { nazwa, k: reszta.split(' | ').map((x) => (x === '?' ? null : +x)) }; });
    const wiersz = (n) => wiersze.find((r) => r.nazwa === n).k;
    if ((m = /^Ile (?:biletów \((.+)\) sprzedano|kilogramów makulatury zebrała klasa (\S+) w|książek z kategorii „(.+)” wypożyczono)/.exec(pyt))) return liczba(suma(wiersz(m[1] ?? m[2] ?? m[3])));
    if (/wzrosła najbardziej/.test(pyt)) return liczba(Math.max(...wiersze.map((r) => r.k[2] - r.k[0])));
    m = /W wierszu „(.+)” .* razem (\d+)\./.exec(pyt);
    return liczba(+m[2] - suma(wiersz(m[1]).filter((x) => x !== null)));
  }

  // --- Diagram słupkowy ---
  if (/^Diagram słupkowy/.test(w[0])) {
    const skala = liczby(w[0])[0];
    const d = Object.fromEntries(w.slice(1, -1).map((l) => { const [k, n] = l.split('\u00a0'); return [n, k.length * skala]; }));
    const wszystkie = suma(Object.values(d));
    if ((m = /na zajęcia „(.+)” niż na „(.+)”/.exec(pyt))) return liczba(d[m[1]] - d[m[2]]);
    if ((m = /zebrać (\d+) zapisów/.exec(pyt))) return liczba(+m[1] - wszystkie);
    assert.equal(pyt, 'Które zdanie jest prawdziwe?');
    return (o) => {
      let z;
      if ((z = /^Na „(.+)” zapisało się o (\d+) uczniów więcej niż na „(.+)”\.$/.exec(o))) return d[z[1]] - d[z[3]] === +z[2];
      if ((z = /^Na „(.+)” zapisało się więcej uczniów niż na „(.+)”\.$/.exec(o))) return d[z[1]] > d[z[2]];
      if ((z = /^Na „(.+)” i „(.+)” zapisało się razem (\d+)/.exec(o))) return d[z[1]] + d[z[2]] === +z[3];
      return wszystkie === +/razem (\d+)/.exec(o)[1];
    };
  }

  // --- Udziały procentowe ---
  if (/^Diagram kołowy/.test(w[0])) {
    const p = w.slice(1, 5).map((l) => liczby(l)[0]);
    assert.equal(suma(p), 100);
    if ((m = /szkoły (\S+) lub (\S+)\?/.exec(pyt))) return rowne(`${p[SRODKI[m[1]]] + p[SRODKI[m[2]]]}%`);
    const n = Number(/udział (\d+) uczniów/.exec(pyt)?.[1] ?? 0);
    if ((m = /Ilu z nich dociera do szkoły (\S+)\?/.exec(pyt))) return liczba((n * p[SRODKI[m[1]]]) / 100);
    if ((m = /więcej dociera do szkoły (\S+) niż (\S+)\?/.exec(pyt))) return liczba((n * (p[SRODKI[m[1]]] - p[SRODKI[m[2]]])) / 100);
    m = /^(\S+) dociera (\d+) uczniów/.exec(pyt);
    return liczba((+m[2] * 100) / p[SRODKI[m[1].toLowerCase()]]);
  }

  // --- Pomiary temperatury ---
  if (/^Temperatura/.test(w[0])) {
    const pom = w.slice(1, -1).map((l) => { const z = /godz\. (\S+) → (−?\d+)°C/.exec(l); return [z[1], N(z[2])]; });
    const temp = pom.map((x) => x[1]);
    const zmiany = temp.slice(1).map((x, i) => x - temp[i]);
    if (/najwyższa temperatura/.test(pyt)) return liczba(Math.max(...temp) - Math.min(...temp), '°C');
    if (/łącznie wzrosła/.test(pyt)) return liczba(suma(zmiany.filter((x) => x > 0)), '°C');
    const max = Math.max(...zmiany.map(Math.abs));
    const i = zmiany.findIndex((x) => Math.abs(x) === max);
    assert.equal(zmiany.filter((x) => Math.abs(x) === max).length, 1);
    return rowne(`od ${pom[i][0]} do ${pom[i + 1][0]}`);
  }

  // --- Zadania wieloetapowe ---
  if (/^Na piknik/.test(tresc)) { const [na, osoby, po] = t; return liczba(Math.ceil((na * osoby) / po), /wytłaczanek/.test(tresc) ? /^wytłaczan(ka|ki|ek)$/ : /toreb/.test(tresc) ? /^(torba|torby|toreb)$/ : /^zgrzew(ka|ki|ek)$/); }
  if (/^Seans/.test(tresc)) {
    const [h, min, zapas, dojscie, jazda] = t;
    return godzina(h * 60 + min - zapas - dojscie - jazda);
  }
  if (/^Tata ma/.test(tresc)) {
    const [kwota, n, kolejka, wieza] = t;
    return (o) => wartoscWyrazenia(o) === kwota - n * (kolejka + wieza);
  }
  if (/Której informacji brakuje/.test(tresc)) {
    if (/basen/.test(tresc)) return rowne('kwota, którą zapłacono');
    if (/ogrodzenie/.test(tresc)) return rowne('szerokość działki');
    if (/Autokar/.test(tresc)) return rowne('czas jazdy');
    return rowne('liczba uczniów, którzy wpłacili');
  }
  if (/^Staś/.test(tresc)) { const [, tydzien, mam, cena] = t; return liczba(Math.ceil((cena - mam) / tydzien), /^(tydzień|tygodnie|tygodni)$/); }
  if (/^Samochód spala/.test(tresc)) { const [spalanie, , cena, km] = t; return liczba((2 * km * spalanie * cena) / 100, 'zł'); }
  if (/^Pokój/.test(tresc)) {
    m = /ma (\d+) m długości, (\d+) m szerokości i (\d+) m wysokości.*razem (\d+) m².*malujemy (\d+) razy.*na (\d+) m²/.exec(tresc);
    const [a, b, h, otwory, warstwy, wyd] = m.slice(1).map(Number);
    return liczba(Math.ceil(((2 * a * h + 2 * b * h - otwory) * warstwy) / wyd), 'l');
  }
  if (/^Na wycieczkę/.test(tresc)) { const [uczniowie, , autokar, bilet] = t; return liczba(autokar / uczniowie + bilet, 'zł'); }
  if (/co trzeci zeszyt gratis/.test(tresc)) {
    const [n, cena, rabat] = t;
    const a = (n - Math.floor(n / 3)) * cena;
    const b = n * (cena - rabat);
    assert.notEqual(a, b);
    return rowne(`w sklepie ${a < b ? 'A' : 'B'}, o ${Math.abs(a - b)} zł`);
  }
  if (/Zosia liczy resztę/.test(tresc)) {
    const [n, cena, mm, drobne, banknot] = liczby(w[0]);
    const k = w.slice(1, 4).map((l) => liczby(l.split(' = ')[1])[0]);
    assert.ok(k.every((x) => x > 0), tresc);
    if (k[0] !== n * cena) return rowne('w kroku 1');
    if (k[1] !== mm * drobne) return rowne('w kroku 2');
    return rowne(k[2] === banknot - k[0] - k[1] ? 'we wszystkich krokach jest dobrze' : 'w kroku 3');
  }
  if (/^Trzeba przewieźć/.test(tresc)) {
    const [osoby, maly, cm, duzy, cd] = t;
    let naj = Infinity;
    for (let a = 0; a <= 10; a++) for (let b = 0; b <= 10; b++) if (a * maly + b * duzy >= osoby) naj = Math.min(naj, a * cm + b * cd);
    return liczba(naj, 'zł');
  }
  if (/^Podłogę/.test(tresc)) {
    m = /Podłogę (\d+) m × (\d+) m .*boku (\d+) cm.*rozpoczęte (\d+) płytek. Paczka ma (\d+) płytek i kosztuje (\d+) zł/.exec(tresc);
    const [a, b, bok, co, po, cena] = m.slice(1).map(Number);
    const n = (a * b * 10000) / (bok * bok);
    return liczba(Math.ceil((n + Math.ceil(n / co)) / po) * cena, 'zł');
  }
  if (/^Hania/.test(tresc)) {
    const [bilet, zostalo] = t;
    return (o) => liczba((2 * zostalo + bilet) / 3 * 4, 'zł')(o);
  }
  if ((m = /^Do którego zadania pasuje obliczenie (.+)\?$/.exec(tresc))) {
    const [k, c, n, dwa] = liczby(m[1]);
    assert.equal(dwa, 2);
    assert.ok(k >= 2 * n * c && Number.isInteger((k - n * c) / 2), tresc);
    return (o) => new RegExp(`^Ania miała ${k} zł, kupiła ${n} \\S+ po ${c} zł, a resztę podzieliła po równo z bratem`).test(o);
  }
  if (/^W schronisku/.test(tresc)) {
    const [psy, porcja, worek, cena, dni] = t;
    return liczba(Math.ceil((psy * porcja * dni) / (worek * 1000)) * cena, 'zł');
  }
  throw new Error(`nieznane zadanie: ${tresc}`);
}

test('klasa VI dane i praktyczne: niezależna kontrola odpowiedzi, omówień i dystraktorów', () => {
  for (const g of NOWE) {
    for (const poziom of [1, 2, 3]) {
      const typy = new Set();
      for (let seed = 0; seed < SEEDY; seed++) {
        const wynik = utworzPytanie(g, { los: utworzLosowanie(seed), poziom });
        assert.ok(wynik.ok, `${g.id} p${poziom} s${seed}: ${wynik.powod}`);
        const { tresc, odpowiedzi, indeksPoprawnej, omowienie, klucz } = wynik.pytanie;
        typy.add(klucz.split(':')[1]);
        const pasuje = odpowiedzi.map(rozwiaz(tresc));
        const opis = `${g.id} p${poziom} s${seed}\n${tresc}\n${odpowiedzi.join(' / ')}`;
        assert.equal(odpowiedzi.length, 4, opis);
        assert.deepEqual(pasuje.map(Boolean), odpowiedzi.map((_, i) => i === indeksPoprawnej), opis);
        assert.ok(omowienie.includes(odpowiedzi[indeksPoprawnej]), `${opis}\n${omowienie}`);
        assert.doesNotMatch(`${tresc} ${omowienie} ${odpowiedzi}`, /undefined|NaN|Infinity|\[object|średni|\.\.|(^|\s)-\d/, opis);
      }
      assert.ok(typy.size >= 4, `${g.id} p${poziom}: ${[...typy]}`);
    }
  }
});

test('klasa VI dane i praktyczne: determinizm i jeden klucz dla jednej treści', () => {
  for (const g of NOWE) {
    for (const poziom of [1, 2, 3]) {
      const klucze = new Map();
      for (let seed = 0; seed < 600; seed++) {
        const a = utworzPytanie(g, { los: utworzLosowanie(seed), poziom }).pytanie;
        assert.deepEqual(a, utworzPytanie(g, { los: utworzLosowanie(seed), poziom }).pytanie);
        if (klucze.has(a.tresc)) assert.equal(klucze.get(a.tresc), a.klucz, a.tresc);
        klucze.set(a.tresc, a.klucz);
      }
    }
  }
});

test('klasa VI dane i praktyczne: mapowanie programu i komplet quizów 20/25/30', () => {
  const VI = program.klasy.find((k) => k.klasa === 6);
  const zagadnienia = VI.dzialy.flatMap((d) => d.zagadnienia);
  assert.deepEqual(zagadnienia.filter((z) => z.status === 'planowane').map((z) => z.id), ['kl6.rysowanie-okregu', 'kl6.siatki']);
  for (const g of NOWE) assert.deepEqual(zagadnienia.find((z) => z.id === g.zagadnienie).generatory, [g.id]);
  const pula = generatoryZProgramu(program, { klasa: 6, wersja: 'pp2017' });
  assert.ok(pula.generatory.every((g) => g.dostepny !== false));
  for (const liczbaPytan of [20, 25, 30]) {
    for (const poziom of [1, 2, 3]) {
      for (let seed = 0; seed < 40; seed++) {
        for (const dzialy of [pula.dzialy, ['dane', 'praktyczne']]) {
          const q = dobierzPytania({ generatory: pula.generatory, dzialy, liczba: liczbaPytan, poziom, los: utworzLosowanie(seed) });
          assert.ok(q.kompletny, `${liczbaPytan} p${poziom} s${seed} ${dzialy}`);
          assert.equal(new Set(q.pytania.map((p) => p.tresc)).size, liczbaPytan);
        }
      }
    }
  }
});

test('klasa VI: metadane XIV.5 częściowe, XIV.7 odłożone (brak)', () => {
  const { wymagania } = program.podstawy.pp2017;
  const z = program.klasy.find((k) => k.klasa === 6).dzialy.flatMap((d) => d.zagadnienia).find((x) => x.id === 'kl6.zadania-wieloetapowe');
  assert.deepEqual(z.wymagania, [1, 2, 3, 4, 5, 6].map((n) => `M.IV-VI.XIV.${n}`));
  assert.deepEqual(z.wymaganiaPlanowane, ['M.IV-VI.XIV.7']);
  assert.equal(wymagania['M.IV-VI.XIV.5'].pokrycie, 'częściowe');
  assert.match(wymagania['M.IV-VI.XIV.5'].pomija, /klasa V: .*klasa VI: /);
  assert.equal(wymagania['M.IV-VI.XIV.7'].pokrycie, 'brak');
  assert.doesNotMatch(wymagania['M.IV-VI.XIV.5'].pomija, /tylko krótkie zadania zakupowe/);
});
