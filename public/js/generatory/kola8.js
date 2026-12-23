// Klasa VIII – koła i okręgi: długość okręgu, pole koła, promień i średnica z danych
// oraz rozszerzenia (łuk, wycinek, pierścień, styczna). Zadania opisane słownie.

import { u, dz, formy } from './pomoc.js';
import { liczba } from './zadania7.js';
import { rodzina, wPi, skonczony, czesc, TROJKI } from './pomocgeo8.js';

const g = rodzina('kola', 'kola');
const PI = u(314, 100);
const PRZYBLIZENIE = 'Przyjmij π ≈ 3,14.';
const r2 = (r) => r * r;
const pi = (k) => (k === 1 ? 'π' : `${dz(u(k))}π`);
// Wynik 3,14 · x zapisany dziesiętnie.
const przyb = (x) => dz(PI.pomnoz(x));

// --- Długość okręgu ---

const dlugosc = g('dlugosc-okregu', 'kl8.dlugosc-okregu', [
  ['z-promienia', 'ze-srednicy', 'przyblizenie'],
  ['rower', 'okrag-w-kwadracie', 'roznica', 'polokrag'],
  ['obroty', 'zwoje', 'bieznia', 'roznica'],
], (los, poziom, typ, id) => {
  const max = [12, 25, 40][poziom - 1];
  if (typ === 'z-promienia') {
    const r = los.calkowita(2, max);
    return wPi(los, id(r), `Okrąg ma promień ${r} cm. Ile wynosi jego długość?`, 2 * r, 'cm', [r, r2(r), 4 * r],
      `Długość okręgu obliczamy ze wzoru L = 2πr. Dla r = ${r} cm: L = 2 · π · ${r} = ${2 * r}π.`);
  }
  if (typ === 'ze-srednicy') {
    const d = los.calkowita(3, 2 * max);
    return wPi(los, id(d), `Okrąg ma średnicę ${d} cm. Ile wynosi jego długość?`, d, 'cm', [2 * d, u(d, 2), r2(d)],
      `Długość okręgu to L = πd, bo średnica jest dwa razy dłuższa od promienia. Dla d = ${d} cm: L = ${d}π.`);
  }
  if (typ === 'przyblizenie') {
    const r = los.calkowita(2, max);
    return liczba(los, id(r), `Okrąg ma promień ${r} cm. Ile wynosi jego długość? ${PRZYBLIZENIE}`, PI.pomnoz(2 * r), 'cm',
      [PI.pomnoz(r), PI.pomnoz(r2(r)), PI.pomnoz(4 * r), 6 * r],
      `L = 2πr ≈ 2 · 3,14 · ${r} = ${przyb(2 * r)}.`);
  }
  if (typ === 'rower') {
    const d = 5 * los.calkowita(8, 16);
    const n = 10 * los.calkowita(poziom === 2 ? 3 : 5, 40);
    const jeden = PI.pomnoz(d);
    const w = jeden.pomnoz(n).podziel(100);
    return liczba(los, id(d, n), `Koło roweru ma średnicę ${d} cm. Jaką drogę (w metrach) przebędzie rower, gdy koło wykona ${n} pełnych obrotów? ${PRZYBLIZENIE}`, w, 'm',
      [jeden.pomnoz(n).podziel(1000), w.podziel(2), w.pomnoz(2), jeden.pomnoz(n).podziel(10)],
      `Jeden obrót to długość okręgu: πd ≈ 3,14 · ${d} = ${dz(jeden)} cm. Po ${n} obrotach: ${dz(jeden)} · ${n} = ${dz(jeden.pomnoz(n))} cm, czyli ${dz(w)} m.`);
  }
  if (typ === 'okrag-w-kwadracie') {
    const a = los.calkowita(4, 30);
    return wPi(los, id(a), `Okrąg jest wpisany w kwadrat o boku ${a} cm. Ile wynosi długość tego okręgu?`, a, 'cm', [2 * a, u(a, 2), u(r2(a), 4)],
      `Okrąg wpisany w kwadrat ma średnicę równą bokowi kwadratu, więc d = ${a} cm. Długość okręgu: L = πd = ${a}π.`);
  }
  if (typ === 'roznica') {
    if (poziom === 2) {
      const [r1, r] = [los.calkowita(4, 25), los.calkowita(1, 3)];
      const duzy = r1 + r;
      return wPi(los, id(r1, duzy), `Promienie dwóch okręgów mają ${duzy} cm i ${r1} cm. O ile centymetrów długość większego okręgu jest większa od długości mniejszego?`, 2 * r, 'cm',
        [r, 2 * (r2(duzy) - r2(r1)), 2 * (duzy + r1)],
        `Długości okręgów: 2π · ${duzy} = ${2 * duzy}π oraz 2π · ${r1} = ${2 * r1}π. Różnica: ${2 * duzy}π − ${2 * r1}π = ${2 * r}π.`);
    }
    const [r1, r] = [los.calkowita(4, 30), los.calkowita(1, 9)];
    const duzy = r1 + r;
    const w = PI.pomnoz(2 * r);
    return liczba(los, id(r1, duzy, 'p'), `Promienie dwóch okręgów mają ${duzy} cm i ${r1} cm. O ile centymetrów długość większego okręgu jest większa od długości mniejszego? ${PRZYBLIZENIE}`, w, 'cm',
      [PI.pomnoz(r), PI.pomnoz(2 * (r2(duzy) - r2(r1))), PI.pomnoz(2 * (duzy + r1))],
      `Różnica długości to 2π · (${duzy} − ${r1}) = 2π · ${r} ≈ 2 · 3,14 · ${r} = ${dz(w)}.`);
  }
  if (typ === 'polokrag') {
    const d = 2 * los.calkowita(3, 12);
    const w = PI.pomnoz(d).podziel(2).dodaj(d);
    return liczba(los, id(d), `Rabatka ma kształt półkola o średnicy ${d} m. Ile metrów obrzeża potrzeba, aby otoczyć całą rabatkę (łuk i średnicę)? ${PRZYBLIZENIE}`, w, 'm',
      [PI.pomnoz(d), PI.pomnoz(d).podziel(2), PI.pomnoz(d).dodaj(d), PI.pomnoz(d).podziel(2).dodaj(u(d, 2))],
      `Łuk to połowa okręgu: 3,14 · ${d} : 2 = ${dz(PI.pomnoz(d).podziel(2))} m. Do tego dochodzi odcinek średnicy ${d} m: ${dz(PI.pomnoz(d).podziel(2))} + ${d} = ${dz(w)} m.`);
  }
  if (typ === 'obroty') {
    const r = 5 * los.calkowita(4, 14);
    const n = 10 * los.calkowita(2, 30);
    const s = PI.pomnoz(2 * r * n).podziel(100);
    return liczba(los, id(r, n), `Koło o promieniu ${r} cm toczy się bez poślizgu po prostej. Ile pełnych obrotów wykona na drodze ${dz(s)} m? ${PRZYBLIZENIE}`, n, '',
      [u(n, 2), 2 * n, 100 * n, u(n, 100)],
      `Jeden obrót to 2πr ≈ 2 · 3,14 · ${r} = ${przyb(2 * r)} cm. Droga ${dz(s)} m to ${dz(s.pomnoz(100))} cm. Liczba obrotów: ${dz(s.pomnoz(100))} : ${przyb(2 * r)} = ${n}.`);
  }
  if (typ === 'zwoje') {
    const d = los.calkowita(4, 20);
    const n = los.calkowita(3, 12);
    const z = 5 * los.calkowita(1, 6);
    const w = PI.pomnoz(d * n).dodaj(z);
    return liczba(los, id(d, n, z), `Wokół walca o średnicy ${d} cm owinięto sznurek ${n} razy, a na zawiązanie zostawiono jeszcze ${z} cm. Ile centymetrów sznurka zużyto? ${PRZYBLIZENIE}`, w, 'cm',
      [PI.pomnoz(d * n), PI.pomnoz(d).dodaj(z), PI.pomnoz(d * n).podziel(2).dodaj(z), PI.pomnoz(2 * d * n).dodaj(z)],
      `Jeden zwój ma długość okręgu πd ≈ 3,14 · ${d} = ${przyb(d)} cm. ${n} ${formy(n, 'zwój', 'zwoje', 'zwojów')}: ${dz(PI.pomnoz(d))} · ${n} = ${dz(PI.pomnoz(d * n))} cm. Razem z zapasem: ${dz(PI.pomnoz(d * n))} + ${z} = ${dz(w)} cm.`);
  }
  // bieznia: dwa odcinki proste i dwa półokręgi
  const r = los.calkowita(10, 40);
  const s = 5 * los.calkowita(8, 30);
  const w = PI.pomnoz(2 * r).dodaj(2 * s);
  return liczba(los, id(r, s), `Pętla bieżni składa się z dwóch prostych odcinków po ${s} m oraz dwóch półokręgów o promieniu ${r} m. Ile metrów ma jedna pętla? ${PRZYBLIZENIE}`, w, 'm',
    [PI.pomnoz(r).dodaj(2 * s), PI.pomnoz(2 * r).dodaj(s), PI.pomnoz(r2(r)).dodaj(2 * s), PI.pomnoz(4 * r).dodaj(2 * s)],
    `Dwa półokręgi tworzą razem cały okrąg: 2πr ≈ 2 · 3,14 · ${r} = ${przyb(2 * r)} m. Dwa proste odcinki: 2 · ${s} = ${2 * s} m. Pętla: ${przyb(2 * r)} + ${2 * s} = ${dz(w)} m.`);
});

// --- Promień i średnica z długości okręgu ---

const promienZDlugosci = g('promien-z-dlugosci', 'kl8.promien-z-dlugosci', [
  ['pi-promien', 'pi-srednica', 'przyblizenie'],
  ['drut', 'rower', 'stosunek'],
  ['przyrost', 'w-kwadracie', 'suma', 'razy'],
], (los, poziom, typ, id) => {
  const max = [15, 30, 50][poziom - 1];
  if (typ === 'pi-promien') {
    const r = los.calkowita(2, max);
    return liczba(los, id(r), `Długość okręgu wynosi ${2 * r}π cm. Jaki promień ma ten okrąg?`, r, 'cm', [2 * r, u(r, 2), r2(r), 4 * r],
      `Ze wzoru L = 2πr mamy 2πr = ${2 * r}π. Dzielimy obie strony przez 2π: r = ${2 * r}π : (2π) = ${r} cm.`);
  }
  if (typ === 'pi-srednica') {
    const d = los.calkowita(3, 2 * max);
    return liczba(los, id(d), `Długość okręgu wynosi ${d}π cm. Jaką średnicę ma ten okrąg?`, d, 'cm', [2 * d, u(d, 2), r2(d), 4 * d],
      `Długość okręgu to L = πd, więc πd = ${d}π. Po podzieleniu przez π: d = ${d} cm.`);
  }
  if (typ === 'przyblizenie') {
    const r = los.calkowita(2, max);
    const L = PI.pomnoz(2 * r);
    return liczba(los, id(r), `Długość okręgu wynosi ${dz(L)} cm. Jaki promień ma ten okrąg? ${PRZYBLIZENIE}`, r, 'cm', [2 * r, u(r, 2), r2(r), 4 * r],
      `Z wzoru L = 2πr: r = L : (2π) ≈ ${dz(L)} : 6,28 = ${r} cm.`);
  }
  if (typ === 'drut') {
    const d = los.calkowita(5, 40);
    const L = PI.pomnoz(d);
    return liczba(los, id(d), `Z drutu o długości ${dz(L)} cm zwinięto okrąg bez zakładek. Jaką średnicę ma ten okrąg? ${PRZYBLIZENIE}`, d, 'cm', [L, u(d, 2), 2 * d, r2(d)],
      `Długość drutu jest długością okręgu: πd = ${dz(L)}. Stąd d = ${dz(L)} : 3,14 = ${d} cm.`);
  }
  if (typ === 'rower') {
    const d = 5 * los.calkowita(8, 16);
    const n = 10 * los.calkowita(5, 40);
    const s = PI.pomnoz(d * n).podziel(100);
    return liczba(los, id(d, n), `Koło roweru wykonało ${n} pełnych obrotów na drodze ${dz(s)} m. Jaką średnicę (w centymetrach) ma to koło? ${PRZYBLIZENIE}`, d, 'cm',
      [u(d, 2), 2 * d, u(d, 100), 100 * d],
      `Droga ${dz(s)} m to ${dz(s.pomnoz(100))} cm. Jeden obrót: ${dz(s.pomnoz(100))} : ${n} = ${dz(PI.pomnoz(d))} cm, co jest długością okręgu πd. Średnica: ${dz(PI.pomnoz(d))} : 3,14 = ${d} cm.`);
  }
  if (typ === 'stosunek') {
    const [p, q] = los.wybierz([[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [1, 3]]);
    const r = p * los.calkowita(2, 8);
    return liczba(los, id(p, q, r), `Długości dwóch okręgów mają się do siebie jak ${p} : ${q}. Mniejszy okrąg ma promień ${r} cm. Jaki promień ma większy okrąg?`, u(r * q, p), 'cm',
      [u(r * p, q), r * q, r + q - p],
      `Długość okręgu jest proporcjonalna do promienia, więc promienie też mają się jak ${p} : ${q}. Jedna część to ${r} : ${p} = ${dz(u(r, p))} cm, a większy promień ma ${q} takich części: ${q} · ${dz(u(r, p))} = ${dz(u(r * q, p))} cm.`);
  }
  if (typ === 'przyrost') {
    const k = los.calkowita(2, 18);
    return liczba(los, id(k), `Promień okręgu zwiększono, przez co jego długość wzrosła o ${2 * k}π cm. O ile centymetrów zwiększono promień?`, k, 'cm', [2 * k, u(k, 2), 4 * k, r2(k)],
      `Przyrost długości to 2π · (przyrost promienia). Stąd przyrost promienia: ${2 * k}π : (2π) = ${k} cm.`);
  }
  if (typ === 'w-kwadracie') {
    const d = los.calkowita(4, 30);
    return liczba(los, id(d), `Okrąg o długości ${d}π cm jest wpisany w kwadrat. Jaki obwód ma ten kwadrat?`, 4 * d, 'cm', [2 * d, d, r2(d), 4 * d + 4],
      `Z L = πd mamy d = ${d} cm. Średnica okręgu wpisanego jest równa bokowi kwadratu, więc obwód kwadratu to 4 · ${d} = ${4 * d} cm.`);
  }
  if (typ === 'suma') {
    const s = los.calkowita(8, 30);
    const r1 = los.calkowita(2, s - 3);
    return liczba(los, id(s, r1), `Suma długości dwóch okręgów wynosi ${2 * s}π cm. Jeden z nich ma promień ${r1} cm. Jaki promień ma drugi okrąg?`, s - r1, 'cm',
      [2 * s - r1, u(s, 2).odejmij(r1), s - 2 * r1, s + r1],
      `Suma długości to 2π · (suma promieni) = ${2 * s}π, więc suma promieni wynosi ${s} cm. Drugi promień: ${s} − ${r1} = ${s - r1} cm.`);
  }
  const k = los.calkowita(2, 9);
  return liczba(los, id(k), `Pewien okrąg ma długość ${k} razy mniejszą od długości danego okręgu. Ile razy mniejszy jest jego promień od promienia danego okręgu?`, k, 'razy', [r2(k), 2 * k, k + 1, u(k, 2)],
    `Długość okręgu L = 2πr jest wprost proporcjonalna do promienia. Gdy L jest ${k} razy mniejsze, to r też jest ${k} razy mniejszy.`);
});

// --- Pole koła ---

const pole = g('pole-kola', 'kl8.pole-kola', [
  ['z-promienia', 'ze-srednicy', 'przyblizenie'],
  ['kwadrat', 'polowka', 'pizza', 'razy'],
  ['z-dlugosci', 'tarcza', 'jednostki', 'suma-pol'],
], (los, poziom, typ, id) => {
  const max = [10, 16, 24][poziom - 1];
  if (typ === 'z-promienia') {
    const r = los.calkowita(2, max);
    return wPi(los, id(r), `Koło ma promień ${r} cm. Ile wynosi jego pole?`, r2(r), 'cm²', [2 * r, 4 * r2(r), r, u(r2(r), 2)],
      `Pole koła obliczamy ze wzoru P = πr². Dla r = ${r} cm: P = π · ${r}² = ${r2(r)}π.`);
  }
  if (typ === 'ze-srednicy') {
    const d = los.calkowita(3, 2 * max);
    return wPi(los, id(d), `Koło ma średnicę ${d} cm. Ile wynosi jego pole?`, u(r2(d), 4), 'cm²', [r2(d), u(r2(d), 2), d, u(d, 2)],
      `Promień to połowa średnicy: r = ${d} : 2 = ${dz(u(d, 2))} cm. Pole: P = πr² = π · ${dz(u(d, 2))}² = ${dz(u(r2(d), 4))}π.`);
  }
  if (typ === 'przyblizenie') {
    const r = los.calkowita(2, max);
    return liczba(los, id(r), `Koło ma promień ${r} cm. Ile wynosi jego pole? ${PRZYBLIZENIE}`, PI.pomnoz(r2(r)), 'cm²',
      [PI.pomnoz(2 * r), PI.pomnoz(r), PI.pomnoz(4 * r2(r)), 3 * r2(r)],
      `P = πr² ≈ 3,14 · ${r}² = 3,14 · ${r2(r)} = ${przyb(r2(r))}.`);
  }
  if (typ === 'kwadrat') {
    const a = los.calkowita(4, 2 * max);
    return wPi(los, id(a), `Koło jest wpisane w kwadrat o boku ${a} cm. Ile wynosi pole tego koła?`, u(r2(a), 4), 'cm²', [r2(a), u(r2(a), 2), a, 2 * a],
      `Średnica koła wpisanego jest równa bokowi kwadratu, więc r = ${a} : 2 = ${dz(u(a, 2))} cm. Pole: P = π · ${dz(u(a, 2))}² = ${dz(u(r2(a), 4))}π.`);
  }
  if (typ === 'polowka') {
    const d = 2 * los.calkowita(2, max);
    return wPi(los, id(d), `Półkole ma średnicę ${d} cm. Ile wynosi jego pole?`, u(r2(d), 8), 'cm²', [u(r2(d), 4), u(r2(d), 2), u(r2(d), 16), u(d, 2)],
      `Promień: ${d} : 2 = ${d / 2} cm. Pole całego koła: π · ${d / 2}² = ${r2(d / 2)}π. Półkole ma połowę tego pola: ${r2(d / 2)}π : 2 = ${dz(u(r2(d), 8))}π.`);
  }
  if (typ === 'pizza') {
    const n = los.wybierz([4, 5, 6, 8, 10, 12]);
    const d = 2 * los.calkowita(5, 20);
    const k = u(r2(d / 2), n);
    if (!skonczony(k)) return null;
    return wPi(los, id(d, n), `Pizza o średnicy ${d} cm została podzielona na ${n} równych kawałków. Ile wynosi pole powierzchni jednego kawałka?`, k, 'cm²',
      [u(r2(d / 2)), u(r2(d), n), u(d, n), u(r2(d / 2), 2 * n)],
      `Promień: ${d} : 2 = ${d / 2} cm, pole całej pizzy: π · ${d / 2}² = ${r2(d / 2)}π. Jeden kawałek to ${r2(d / 2)}π : ${n} = ${dz(k)}π.`);
  }
  if (typ === 'razy') {
    const k = los.calkowita(2, 9);
    return liczba(los, id(k), `Pewne koło ma promień ${k} razy większy od promienia danego koła. Ile razy większe jest jego pole od pola danego koła?`, r2(k), 'razy', [k, 2 * k, k + 1, 2 * r2(k)],
      `Nowe pole to π(${k}r)² = ${k}² · πr² = ${r2(k)} · πr². Pole jest ${r2(k)} razy większe, bo promień występuje we wzorze w kwadracie.`);
  }
  if (typ === 'z-dlugosci') {
    const r = los.calkowita(3, max);
    return wPi(los, id(r), `Długość okręgu wynosi ${2 * r}π cm. Ile wynosi pole koła ograniczonego tym okręgiem?`, r2(r), 'cm²', [2 * r, 4 * r2(r), r, u(r2(r), 2)],
      `Z L = 2πr mamy 2πr = ${2 * r}π, więc r = ${r} cm. Pole: P = πr² = π · ${r}² = ${r2(r)}π.`);
  }
  if (typ === 'tarcza') {
    const a = 2 * los.calkowita(3, max);
    const w = u(r2(a)).odejmij(PI.pomnoz(r2(a / 2)));
    return liczba(los, id(a), `Z kwadratowej blachy o boku ${a} cm wycięto największe możliwe koło. Ile centymetrów kwadratowych blachy zostało? ${PRZYBLIZENIE}`, w, 'cm²',
      [PI.pomnoz(r2(a / 2)), u(r2(a)).odejmij(PI.pomnoz(a)), u(r2(a)).odejmij(PI.pomnoz(r2(a))), u(r2(a)).odejmij(PI.pomnoz(r2(a / 2)).pomnoz(2))],
      `Największe koło ma średnicę ${a} cm, więc r = ${a / 2} cm i pole koła ≈ 3,14 · ${r2(a / 2)} = ${przyb(r2(a / 2))} cm². Pole kwadratu: ${a}² = ${r2(a)} cm². Zostało: ${r2(a)} − ${przyb(r2(a / 2))} = ${dz(w)} cm².`);
  }
  if (typ === 'jednostki') {
    const r = 10 * los.calkowita(3, 20);
    const cm2 = PI.pomnoz(r2(r));
    const w = cm2.podziel(10000);
    return liczba(los, id(r), `Okrągły blat stołu ma promień ${r} cm. Ile metrów kwadratowych ma jego powierzchnia? ${PRZYBLIZENIE}`, w, 'm²',
      [cm2, cm2.podziel(100), cm2.podziel(1000), PI.pomnoz(2 * r).podziel(100)],
      `Pole w centymetrach kwadratowych: 3,14 · ${r}² = 3,14 · ${r2(r)} = ${dz(cm2)} cm². Ponieważ 1 m² = 10 000 cm², wynik w metrach kwadratowych to ${dz(cm2)} : 10 000 = ${dz(w)}.`);
  }
  const [r1, r] = [los.calkowita(2, max), los.calkowita(2, max)];
  if (r1 === r) return null;
  return wPi(los, id(r1, r), `Dwa koła mają promienie ${r1} cm i ${r} cm. Ile wynosi suma pól tych kół?`, r2(r1) + r2(r), 'cm²', [r2(r1 + r), 2 * (r1 + r), r1 + r],
    `Dodajemy pola obu kół: π · ${r1}² + π · ${r}² = ${r2(r1)}π + ${r2(r)}π = ${r2(r1) + r2(r)}π. Nie wolno dodawać promieni przed podniesieniem do kwadratu.`);
});

// --- Promień i średnica z pola koła ---

const promienZPola = g('promien-z-pola', 'kl8.promien-z-pola', [
  ['pi-promien', 'pi-srednica', 'przyblizenie'],
  ['dlugosc-z-pola', 'kwadrat-opisany', 'wzrost'],
  ['przyrost', 'stosunek', 'niewiadoma', 'dlugosc-przyblizenie'],
], (los, poziom, typ, id) => {
  const max = [12, 20, 30][poziom - 1];
  if (typ === 'pi-promien') {
    const r = los.calkowita(2, max);
    return liczba(los, id(r), `Pole koła wynosi ${r2(r)}π cm². Jaki promień ma to koło?`, r, 'cm', [r2(r), 2 * r, u(r, 2), u(r2(r), 2)],
      `Ze wzoru P = πr² mamy πr² = ${r2(r)}π, więc r² = ${r2(r)}. Promień to pierwiastek: r = √${r2(r)} = ${r} cm.`);
  }
  if (typ === 'pi-srednica') {
    const r = los.calkowita(2, max);
    return liczba(los, id(r), `Pole koła wynosi ${r2(r)}π cm². Jaką średnicę ma to koło?`, 2 * r, 'cm', [r, r2(r), 4 * r, u(r2(r), 2)],
      `Z πr² = ${r2(r)}π mamy r² = ${r2(r)}, czyli r = ${r} cm. Średnica to dwa promienie: 2 · ${r} = ${2 * r} cm.`);
  }
  if (typ === 'przyblizenie') {
    const r = los.calkowita(2, max);
    const P = PI.pomnoz(r2(r));
    return liczba(los, id(r), `Pole koła wynosi ${dz(P)} cm². Jaki promień ma to koło? ${PRZYBLIZENIE}`, r, 'cm', [r2(r), 2 * r, u(r, 2), 4 * r],
      `Z P = πr²: r² = P : π ≈ ${dz(P)} : 3,14 = ${r2(r)}, więc r = √${r2(r)} = ${r} cm.`);
  }
  if (typ === 'dlugosc-z-pola') {
    const r = los.calkowita(3, max);
    return wPi(los, id(r), `Pole koła wynosi ${r2(r)}π cm². Ile wynosi długość okręgu ograniczającego to koło?`, 2 * r, 'cm', [r, r2(r), 2 * r2(r), 4 * r],
      `Z πr² = ${r2(r)}π mamy r = ${r} cm. Długość okręgu: L = 2πr = 2 · π · ${r} = ${2 * r}π.`);
  }
  if (typ === 'kwadrat-opisany') {
    const r = los.calkowita(3, max);
    return liczba(los, id(r), `Pole koła wynosi ${r2(r)}π cm². Jaki obwód ma kwadrat opisany na tym kole?`, 8 * r, 'cm', [4 * r, 2 * r, 4 * r2(r), 16 * r],
      `Z πr² = ${r2(r)}π mamy r = ${r} cm. Bok kwadratu opisanego jest równy średnicy: 2 · ${r} = ${2 * r} cm, więc obwód: 4 · ${2 * r} = ${8 * r} cm.`);
  }
  if (typ === 'wzrost') {
    const r = los.calkowita(2, 7);
    return liczba(los, id(r), `Pewne koło ma pole ${r2(r)} razy większe od pola danego koła. Ile razy większy jest jego promień od promienia danego koła?`, r, 'razy', [r2(r), 2 * r, u(r2(r), 2), r + 1],
      `Pole jest proporcjonalne do kwadratu promienia: k² = ${r2(r)}, więc promień jest k = √${r2(r)} = ${r} razy większy.`);
  }
  if (typ === 'przyrost') {
    const [a, b] = [los.calkowita(2, 12), los.calkowita(1, 8)];
    return liczba(los, id(a, b), `Pole koła wzrosło z ${r2(a)}π cm² do ${r2(a + b)}π cm². O ile centymetrów zwiększono promień?`, b, 'cm', [r2(a + b) - r2(a), u(r2(a + b) - r2(a), 2), 2 * b, a + b],
      `Promień przed zmianą: √${r2(a)} = ${a} cm, po zmianie: √${r2(a + b)} = ${a + b} cm. Różnica: ${a + b} − ${a} = ${b} cm.`);
  }
  if (typ === 'stosunek') {
    const [p, q] = los.wybierz([[2, 3], [3, 4], [2, 5], [3, 5], [1, 3], [1, 4]]);
    const r = p * los.calkowita(2, 7);
    return liczba(los, id(p, q, r), `Pola dwóch kół mają się do siebie jak ${r2(p)} : ${r2(q)}. Mniejsze koło ma promień ${r} cm. Jaki promień ma większe koło?`, u(r * q, p), 'cm',
      [u(r * r2(q), r2(p)), u(r * r2(q), p), r * q, r + r2(q) - r2(p)],
      `Pole jest proporcjonalne do kwadratu promienia, więc promienie mają się jak √${r2(p)} : √${r2(q)} = ${p} : ${q}. Jedna część to ${r} : ${p} = ${dz(u(r, p))} cm, a większy promień: ${q} · ${dz(u(r, p))} = ${dz(u(r * q, p))} cm.`);
  }
  if (typ === 'niewiadoma') {
    const r = los.calkowita(5, max);
    const c = los.calkowita(1, r - 2);
    return liczba(los, id(r, c), `Promień koła ma długość (x + ${c}) cm, a pole tego koła wynosi ${r2(r)}π cm². Ile wynosi x?`, r - c, '', [r2(r) - c, r + c, r2(r), 2 * r - c],
      `Z πr² = ${r2(r)}π mamy r = ${r} cm. Skoro r = x + ${c}, to x = ${r} − ${c} = ${r - c}.`);
  }
  const r = los.calkowita(2, max);
  const P = PI.pomnoz(r2(r));
  return liczba(los, id(r, 'l'), `Pole koła wynosi ${dz(P)} cm². Ile wynosi długość okręgu ograniczającego to koło? ${PRZYBLIZENIE}`, PI.pomnoz(2 * r), 'cm',
    [PI.pomnoz(r), PI.pomnoz(r2(r)).pomnoz(2), PI.pomnoz(4 * r), P.podziel(2)],
    `Najpierw promień: r² = ${dz(P)} : 3,14 = ${r2(r)}, więc r = ${r} cm. Długość okręgu: 2 · 3,14 · ${r} = ${dz(PI.pomnoz(2 * r))} cm.`);
});

// --- Rozszerzenia: łuk i wycinek ---

const KATY = [30, 45, 60, 90, 120, 135, 180, 240, 270, 72, 36];

const lukWycinek = g('luk-wycinek', 'kl8.luk-wycinek', [
  ['luk', 'wycinek', 'polowa'],
  ['kat-z-luku', 'kat-z-wycinka', 'obwod-wycinka', 'zegar'],
  ['wycinek-z-luku', 'kat-i-promien', 'obwod-wycinka', 'zegar'],
], (los, poziom, typ, id) => {
  const alfa = los.wybierz(KATY);
  const r = los.calkowita(3, [12, 20, 30][poziom - 1]);
  const luk = u(alfa * r, 180);
  const wyc = u(alfa * r2(r), 360);
  if (typ === 'luk') {
    if (!skonczony(luk)) return null;
    return wPi(los, id(alfa, r), `Okrąg ma promień ${r} cm. Ile wynosi długość łuku tego okręgu wyznaczonego przez kąt środkowy ${alfa}°?`, luk, 'cm',
      [u(alfa * r, 360), u(alfa * r2(r), 360), 2 * r, u(alfa * r, 90)],
      `Długość całego okręgu to 2π · ${r} = ${2 * r}π. Kąt ${alfa}° to ${alfa}/360 kąta pełnego, więc łuk ma ${alfa}/360 · ${2 * r}π = ${dz(luk)}π.`);
  }
  if (typ === 'wycinek') {
    if (!skonczony(wyc)) return null;
    return wPi(los, id(alfa, r), `Koło ma promień ${r} cm. Ile wynosi pole wycinka koła wyznaczonego przez kąt środkowy ${alfa}°?`, wyc, 'cm²',
      [luk, u(alfa * r2(r), 180), r2(r), u(alfa * r, 360)],
      `Pole całego koła to π · ${r}² = ${r2(r)}π. Wycinek stanowi ${alfa}/360 koła: ${alfa}/360 · ${r2(r)}π = ${dz(wyc)}π.`);
  }
  if (typ === 'polowa') {
    return wPi(los, id(r), `Koło ma promień ${r} cm. Ile wynosi pole wycinka koła o kącie środkowym 180°?`, u(r2(r), 2), 'cm²', [r2(r), u(r2(r), 4), r, 2 * r],
      `Kąt 180° to połowa kąta pełnego, więc wycinek jest półkolem. Pole koła: π · ${r}² = ${r2(r)}π, połowa: ${dz(u(r2(r), 2))}π.`);
  }
  if (typ === 'kat-z-luku') {
    if (!skonczony(luk)) return null;
    return liczba(los, id(alfa, r), `Łuk okręgu o promieniu ${r} cm ma długość ${dz(luk)}π cm. Jaką miarę ma kąt środkowy oparty na tym łuku?`, alfa, '°',
      [u(alfa, 2), 360 - alfa, 2 * alfa, u(alfa, 4)],
      `Długość okręgu: 2π · ${r} = ${2 * r}π. Łuk to ${dz(luk)}π : ${2 * r}π = ${czesc(luk.podziel(2 * r))} całego okręgu, więc kąt wynosi ${czesc(luk.podziel(2 * r))} · 360° = ${alfa}°.`);
  }
  if (typ === 'kat-z-wycinka') {
    if (!skonczony(wyc)) return null;
    return liczba(los, id(alfa, r, 'p'), `Pole wycinka koła o promieniu ${r} cm wynosi ${dz(wyc)}π cm². Jaką miarę ma kąt środkowy tego wycinka?`, alfa, '°',
      [u(alfa, 2), 360 - alfa, 2 * alfa, u(alfa, 4)],
      `Pole koła: π · ${r}² = ${r2(r)}π. Wycinek to ${dz(wyc)}π : ${r2(r)}π = ${czesc(wyc.podziel(r2(r)))} koła, więc kąt wynosi ${czesc(wyc.podziel(r2(r)))} · 360° = ${alfa}°.`);
  }
  if (typ === 'obwod-wycinka') {
    if (!skonczony(luk)) return null;
    return wPi(los, id(alfa, r, 'o'), `Wycinek koła o promieniu ${r} cm ma kąt środkowy ${alfa}°. Ile wynosi obwód tego wycinka (łuk i dwa promienie)?`, luk, 'cm',
      [[luk, 0], [luk, r], [luk.pomnoz(2), 2 * r], [wyc, 2 * r]],
      `Długość łuku: ${alfa}/360 · 2π · ${r} = ${dz(luk)}π. Dwa promienie dodają 2 · ${r} = ${2 * r} cm. Obwód: ${dz(luk)}π + ${2 * r}.`, 2 * r);
  }
  if (typ === 'zegar') {
    const R = los.calkowita(5, 20) * 3;
    const m = 5 * los.calkowita(1, 11);
    const k = u(R * m, 30);
    if (!skonczony(k)) return null;
    return wPi(los, id(R, m), `Wskazówka minutowa zegara ściennego ma długość ${R} cm. Jaką drogę przebywa koniec tej wskazówki w ciągu ${m} minut?`, k, 'cm',
      [u(R * m, 60), u(R * m, 15), 2 * R],
      `W ciągu godziny koniec wskazówki robi pełny okrąg o promieniu ${R} cm, czyli ${2 * R}π cm. ${m} minut to ${m}/60 godziny: ${m}/60 · ${2 * R}π = ${dz(k)}π.`);
  }
  if (typ === 'wycinek-z-luku') {
    if (!skonczony(luk)) return null;
    const k = luk.pomnoz(r).podziel(2);
    return wPi(los, id(alfa, r, 'l'), `Łuk wycinka koła ma długość ${dz(luk)}π cm, a promień koła wynosi ${r} cm. Ile wynosi pole tego wycinka?`, k, 'cm²',
      [luk.pomnoz(r), luk.podziel(2), luk.podziel(r), luk.pomnoz(2 * r)],
      `Z długości łuku wyznaczamy kąt: łuk to ${dz(luk)}π : ${2 * r}π = ${czesc(luk.podziel(2 * r))} okręgu. Wycinek to taka sama część koła: ${czesc(luk.podziel(2 * r))} · π · ${r}² = ${dz(k)}π.`);
  }
  // kat-i-promien: ten sam kąt, dwa promienie
  const [a, b] = [los.calkowita(2, 9), los.calkowita(2, 9)];
  if (a === b) return null;
  const k = u(alfa * (a + b), 180);
  if (!skonczony(k)) return null;
  return wPi(los, id(alfa, a, b), `Dwa łuki o tym samym kącie środkowym ${alfa}° należą do okręgów o promieniach ${a} cm i ${b} cm. Ile wynosi suma długości tych łuków?`, k, 'cm',
    [u(alfa * (a + b), 360), u(alfa * (r2(a) + r2(b)), 180), k.pomnoz(2)],
    `Łuk o kącie ${alfa}° ma długość ${alfa}/360 · 2πr. Sumujemy: ${alfa}/360 · 2π · (${a} + ${b}) = ${dz(k)}π.`);
});

// --- Rozszerzenie: pierścień kołowy ---

const pierscien = g('pierscien', 'kl8.pierscien', [
  ['pole', 'przyblizenie', 'sciezka'],
  ['sciezka', 'promien-zewnetrzny', 'szerokosc', 'roznica-obwodow'],
  ['promien-zewnetrzny', 'szerokosc', 'roznica-obwodow', 'procent'],
], (los, poziom, typ, id) => {
  const max = [12, 20, 30][poziom - 1];
  const r = los.calkowita(2, max - 3);
  const w = los.calkowita(1, 6);
  const R = r + w;
  if (typ === 'pole') {
    return wPi(los, id(R, r), `Pierścień kołowy ograniczają dwa okręgi współśrodkowe o promieniach ${R} cm i ${r} cm. Ile wynosi pole tego pierścienia?`, r2(R) - r2(r), 'cm²',
      [r2(R - r), r2(R) + r2(r), 2 * (R - r), r2(R) - r],
      `Pole pierścienia to różnica pól dużego i małego koła: π · ${R}² − π · ${r}² = ${r2(R)}π − ${r2(r)}π = ${r2(R) - r2(r)}π. (Nie wolno liczyć (${R} − ${r})².)`);
  }
  if (typ === 'przyblizenie') {
    return liczba(los, id(R, r), `Pierścień kołowy ograniczają dwa okręgi współśrodkowe o promieniach ${R} cm i ${r} cm. Ile wynosi jego pole? ${PRZYBLIZENIE}`, PI.pomnoz(r2(R) - r2(r)), 'cm²',
      [PI.pomnoz(r2(R - r)), PI.pomnoz(r2(R) + r2(r)), PI.pomnoz(R - r), PI.pomnoz(r2(R))],
      `Różnica kwadratów promieni: ${R}² − ${r}² = ${r2(R)} − ${r2(r)} = ${r2(R) - r2(r)}. Pole: 3,14 · ${r2(R) - r2(r)} = ${przyb(r2(R) - r2(r))}.`);
  }
  if (typ === 'sciezka') {
    return wPi(los, id(r, w, 's'), `Wokół okrągłego basenu o promieniu ${r} m wybudowano ścieżkę o szerokości ${w} m. Ile wynosi pole tej ścieżki?`, r2(R) - r2(r), 'm²',
      [r2(w), 2 * r * w, r2(R), 2 * R * w],
      `Ścieżka razem z basenem tworzy koło o promieniu ${r} + ${w} = ${R} m. Pole ścieżki: π · ${R}² − π · ${r}² = ${r2(R)}π − ${r2(r)}π = ${r2(R) - r2(r)}π.`);
  }
  if (typ === 'promien-zewnetrzny') {
    return liczba(los, id(R, r, 'z'), `Pierścień kołowy o promieniu wewnętrznym ${r} cm ma pole ${r2(R) - r2(r)}π cm². Jaki promień ma jego okrąg zewnętrzny?`, R, 'cm',
      [r2(R) - r2(r), R - r, r2(R), R + r],
      `Pole pierścienia: π(R² − ${r}²) = ${r2(R) - r2(r)}π, więc R² − ${r2(r)} = ${r2(R) - r2(r)}, czyli R² = ${r2(R)}. Stąd R = ${R} cm.`);
  }
  if (typ === 'szerokosc') {
    return liczba(los, id(R, r, 'w'), `Pierścień kołowy ma pole ${r2(R) - r2(r)}π cm², a jego zewnętrzny okrąg ma promień ${R} cm. Jaką szerokość ma ten pierścień?`, w, 'cm',
      [r, r2(R) - r2(r) - r2(R), u(r2(R) - r2(r), R), R - r2(w)],
      `Z pola: R² − r² = ${r2(R) - r2(r)}, a R² = ${r2(R)}, więc r² = ${r2(R)} − ${r2(R) - r2(r)} = ${r2(r)} i r = ${r} cm. Szerokość pierścienia: ${R} − ${r} = ${w} cm.`);
  }
  if (typ === 'roznica-obwodow') {
    return wPi(los, id(R, r, 'o'), `Pierścień kołowy ograniczają dwa okręgi współśrodkowe o promieniach ${R} cm i ${r} cm. O ile centymetrów dłuższy jest okrąg zewnętrzny od wewnętrznego?`, 2 * w, 'cm',
      [w, 2 * (R + r), r2(R) - r2(r), 4 * w],
      `Długości okręgów: 2π · ${R} = ${2 * R}π oraz 2π · ${r} = ${2 * r}π. Różnica: ${2 * R}π − ${2 * r}π = ${2 * w}π.`);
  }
  // procent: pole pierścienia jako procent pola dużego koła
  const m = los.calkowita(1, 4);
  const s5 = los.calkowita(1, 5);
  const [D, d] = [5 * s5, m * s5];
  return liczba(los, id(D, d, 'c'), `Pierścień kołowy ograniczają okręgi współśrodkowe o promieniach ${D} cm i ${d} cm. Jaki procent pola koła o promieniu ${D} cm stanowi pole tego pierścienia?`, 100 - 4 * m * m, '%',
    [4 * m * m, 100 - 20 * m, 100 - 2 * m * m, 100 - m * m],
    `Pole koła o promieniu ${D} cm: ${r2(D)}π. Pole wyciętego koła: ${r2(d)}π. Pierścień ma ${r2(D) - r2(d)}π, czyli ${r2(D) - r2(d)}/${r2(D)} pola dużego koła: ${r2(D) - r2(d)} : ${r2(D)} = ${dz(u(r2(D) - r2(d), r2(D)))} = ${100 - 4 * m * m}%.`);
});

// --- Rozszerzenie: styczna do okręgu ---

const styczna = g('styczna', 'kl8.styczna', [
  ['dlugosc', 'kat', 'odleglosc'],
  ['odleglosc', 'dwie-styczne', 'kat-dwie', 'kat'],
  ['dwie-styczne', 'kat-dwie', 'wpisany', 'dlugosc'],
], (los, poziom, typ, id) => {
  const [a, b, c] = TROJKI[los.calkowita(0, poziom === 1 ? 7 : TROJKI.length - 1)];
  const k = los.calkowita(1, poziom === 1 ? 2 : 3);
  const [r, t, d] = [a * k, b * k, c * k];
  if (typ === 'dlugosc') {
    return liczba(los, id(r, t), `Z punktu A odległego o ${d} cm od środka okręgu o promieniu ${r} cm poprowadzono styczną do okręgu w punkcie B. Jaką długość ma odcinek AB?`, t, 'cm',
      [d - r, d + r, r2(d) - r2(r), u(d + r, 2)],
      `Promień OB jest prostopadły do stycznej AB, więc trójkąt OAB jest prostokątny z przeciwprostokątną OA = ${d} cm. AB² = ${d}² − ${r}² = ${r2(d)} − ${r2(r)} = ${r2(t)}, czyli AB = ${t} cm.`);
  }
  if (typ === 'odleglosc') {
    return liczba(los, id(r, t, 'd'), `Prosta AB jest styczna do okręgu o środku O i promieniu ${r} cm w punkcie B. Odcinek AB ma ${t} cm. Jak daleko od środka okręgu leży punkt A?`, d, 'cm',
      [r + t, t - r, Math.abs(t - r) + 1, u(r + t, 2)],
      `Promień OB jest prostopadły do stycznej, więc OA² = ${r}² + ${t}² = ${r2(r)} + ${r2(t)} = ${r2(d)}, czyli OA = ${d} cm.`);
  }
  if (typ === 'kat') {
    const al = los.calkowita(15, 75);
    return liczba(los, id(al), `Prosta AB jest styczna do okręgu o środku O w punkcie B. Kąt BAO ma ${al}°. Jaką miarę ma kąt AOB?`, 90 - al, '°',
      [180 - al, al, 90 + al, 180 - 2 * al],
      `Promień OB jest prostopadły do stycznej, więc kąt OBA ma 90°. Suma kątów trójkąta OAB to 180°: kąt AOB = 180° − 90° − ${al}° = ${90 - al}°.`);
  }
  if (typ === 'dwie-styczne') {
    return liczba(los, id(r, t, 'p'), `Z punktu A poprowadzono dwie styczne do okręgu o środku O i promieniu ${r} cm, w punktach B i C. Odcinek AB ma ${t} cm. Jaki obwód ma czworokąt ABOC?`, 2 * (r + t), 'cm',
      [2 * t + r, t + 2 * r, r + t, 2 * (r + t) + 2 * r],
      `Odcinki stycznych z jednego punktu mają równe długości: AC = AB = ${t} cm. Boki OB i OC to promienie po ${r} cm. Obwód: 2 · ${t} + 2 · ${r} = ${2 * (r + t)} cm.`);
  }
  if (typ === 'kat-dwie') {
    const be = los.calkowita(30, 140);
    return liczba(los, id(be), `Z punktu A poprowadzono dwie styczne do okręgu o środku O, w punktach B i C. Kąt BAC ma ${be}°. Jaką miarę ma kąt BOC?`, 180 - be, '°',
      [u(180 - be, 2), be, 360 - be, u(180 + be, 2)],
      `W czworokącie ABOC kąty przy B i C są proste (promień jest prostopadły do stycznej). Suma kątów czworokąta to 360°, więc kąt BOC = 360° − 90° − 90° − ${be}° = ${180 - be}°.`);
  }
  // wpisany: okrąg wpisany w trójkąt prostokątny
  return liczba(los, id(a * k, b * k), `W trójkąt prostokątny o przyprostokątnych ${a * k} cm i ${b * k} cm wpisano okrąg. Jaki promień ma ten okrąg?`, u(a * k + b * k - c * k, 2), 'cm',
    [u(c * k, 2), u(a * k + b * k, 2), u(a * k + b * k + c * k, 2), u(a * k * b * k, 2)],
    `Przeciwprostokątna: √(${a * k}² + ${b * k}²) = ${c * k} cm. Odcinki stycznych z wierzchołka kąta prostego mają długość r, więc ${a * k} − r + ${b * k} − r = ${c * k}, czyli 2r = ${a * k + b * k - c * k} i r = ${(a * k + b * k - c * k) / 2} cm.`);
});

export default [dlugosc, promienZDlugosci, pole, promienZPola, lukWycinek, pierscien, styczna];
