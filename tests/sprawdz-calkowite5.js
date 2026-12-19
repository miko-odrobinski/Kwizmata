// Niezależne weryfikatory Q8d. Każdy czyta wyłącznie treść zadania i zwraca
// predykat "czy ta odpowiedź jest poprawna".

import assert from 'node:assert/strict';

// Zwykłe liczby JS: "−" na "-", bez spacji w tysiącach.
const js = (t) => t.replace(/−/g, '-').replace(/(\d) (?=\d{3}(?!\d))/g, '$1');
const liczby = (t) => (js(t).match(/-?\d+/g) ?? []).map(Number);
// Wartość działania z |x|, "·" i ":".
const wartosc = (w) => {
  const kod = js(w).replace(/\|(-?\d+)\|/g, 'Math.abs($1)').replace(/·/g, '*').replace(/:/g, '/').replace(/-(?=-)/g, '- ');
  return Function(`return ${kod}`)();
};
// Sam zapis liczby, opcjonalnie z dokładnie tą jednostką.
const rowna = (w, j = '') => {
  assert.ok(Number.isInteger(w), `wynik ${w}`);
  const zapis = `${w < 0 ? '−' : ''}${Math.abs(w)}`;
  return (o) => o === (j ? `${zapis} ${j}` : zapis);
};
const lista = (t) => liczby(t.slice(t.lastIndexOf(': ') + 2));

export const SPRAWDZ_CALKOWITE = {
  'liczby-ujemne': (t) => {
    // Kolejne liczby z treści; znak zmiany wynika ze słów.
    const n = liczby(t);
    if (t.includes('poniżej zera')) return rowna(-n[0], '°C');
    if (t.includes('powyżej zera')) return rowna(n[0], '°C');
    if (t.includes('poniżej poziomu morza')) return rowna(-n[0], 'm');
    if (t.includes('nad poziomem morza')) return rowna(n[0], 'm');
    if (t.includes('jest dług')) return rowna(-n[0], 'zł');
    if (t.startsWith('Winda')) return rowna(n[0] - n[1]);
    if (t.startsWith('W południe termometr')) return rowna(n[0] - n[1], '°C');
    if (t.startsWith('Rano termometr')) return rowna(t.includes('wzrosła') ? n[0] + n[1] : n[0] - n[1], '°C');
    if (t.startsWith('Nurek jest na wysokości')) return rowna(n[1] - n[0], 'm');
    if (t.startsWith('W nocy')) {
      const w = n[1] - n[0];
      const [d, j] = [w % 10, w % 100];
      return rowna(w, w === 1 ? 'stopień' : d >= 2 && d <= 4 && (j < 12 || j > 14) ? 'stopnie' : 'stopni');
    }
    if (t.startsWith('Po wzroście')) return rowna(n[1] - n[0], '°C');
    if (t.startsWith('Po spadku')) return rowna(n[1] + n[0], '°C');
    if (t.startsWith('O północy')) return rowna(n[0] - n[1] + n[2], '°C');
    assert.ok(t.startsWith('Stan konta'), t);
    return rowna(n[0] + n[1] - n[2], 'zł');
  },
  'os-calkowite': (t) => {
    const n = liczby(t);
    if (t.includes('rosną w prawo')) return rowna(n[1] + (t.includes('na prawo od') ? n[0] : -n[0]));
    if (t.startsWith('Która liczba jest')) {
      const w = t.includes('najmniejsza') ? Math.min(...lista(t)) : Math.max(...lista(t));
      return rowna(w);
    }
    if (t.startsWith('Który zapis')) {
      const zbior = liczby(t.slice(0, t.indexOf(' od ')));
      const rosnie = t.includes('od najmniejszej');
      const w = [...zbior].sort((a, b) => (rosnie ? a - b : b - a));
      return (o) => liczby(o).join() === w.join() && o.split(rosnie ? ' < ' : ' > ').length === zbior.length;
    }
    if (t.startsWith('Ile liczb całkowitych')) {
      return rowna([...Array(n[1] - n[0] + 1).keys()].filter((i) => i > 0 && i < n[1] - n[0]).length);
    }
    if (t.startsWith('Odcinek osi')) return rowna(n[0] + ((n[1] - n[0]) / n[2]) * n[3]);
    if (t.includes('w połowie między')) return rowna((n[0] + n[1]) / 2);
    assert.ok(t.startsWith('Które porównanie'), t);
    return (o) => {
      const [a, b] = liczby(o);
      return o.includes('<') ? a < b : a > b;
    };
  },
  'wartosc-bezwzgledna': (t) => {
    const n = liczby(t);
    if (t.startsWith('Oblicz: ')) return rowna(wartosc(t.slice(8, -1)));
    if (t.startsWith('Ile wynosi') || t.startsWith('Jaka jest odległość')) return rowna(Math.abs(n[0]));
    if (t.startsWith('Która liczba ujemna')) return (o) => liczby(o)[0] < 0 && Math.abs(liczby(o)[0]) === n[0];
    if (t.startsWith('Które dwie')) {
      return (o) => {
        const p = liczby(o);
        return p[0] !== p[1] && p.every((x) => Math.abs(x) === n[0]);
      };
    }
    if (t.startsWith('Która z liczb')) {
      const wart = lista(t).map(Math.abs);
      const cel = t.includes('największą') ? Math.max(...wart) : Math.min(...wart);
      return (o) => Math.abs(liczby(o)[0]) === cel;
    }
    const pasuje = (x) => (t.includes('nie większą niż') ? Math.abs(x) <= n[0] : Math.abs(x) < n[0]);
    return rowna([...Array(201).keys()].filter((i) => pasuje(i - 100)).length);
  },
  'dzialania-calkowite': (t) => {
    let m;
    if (t.startsWith('Oblicz: ')) return rowna(wartosc(t.slice(8, -1)));
    if ((m = /w miejsce □: (.+) = (.+)\?$/.exec(t))) {
      const prawa = wartosc(m[2]);
      return (o) => wartosc(m[1].replace('□', `(${o})`)) === prawa;
    }
    const ujemny = t.includes('wynik ujemny');
    return (o) => wartosc(o) !== 0 && (wartosc(o) < 0) === ujemny;
  },
  diagramy: (t) => {
    const skala = Number(/■\s=\s(\d+)/.exec(t)[1]);
    // Linie: nagłówek, legenda, rzędy (po jednym w linii), pytanie.
    const linie = t.split('\n');
    assert.match(linie[0], /^Diagram: /);
    assert.match(linie[1], /^\(■\u00a0=\u00a0\d+\)$/);
    const rzedy = linie.slice(2, -1).map((r) => {
      assert.match(r, /^(pon\.|wt\.|śr\.|czw\.|pt\.|5[a-e])\u00a0(■+|\?)$/, t);
      return r.replace('.', '').split('\u00a0');
    });
    assert.ok(rzedy.length === 4 || rzedy.length === 5, t);
    const v = rzedy.map(([, s]) => (s === '?' ? null : s.length * skala));
    const skroty = ['pon', 'wt', 'śr', 'czw', 'pt'];
    const pelne = ['poniedziałek', 'wtorek', 'środa', 'czwartek', 'piątek'];
    const nazwy = rzedy.map(([n]) => (skroty.includes(n) ? pelne[skroty.indexOf(n)] : n));
    const pyt = linie.at(-1);
    // Pozycje wymienione w pytaniu, w kolejności wystąpienia.
    const wzorce = nazwy.map((n) => (/^\d/.test(n) ? n : ['poniedział', 'wtor', 'śro|środ', 'czwart', 'piąt'][pelne.indexOf(n)]));
    const wymienione = wzorce.flatMap((w, i) => {
      const m = new RegExp(w).exec(pyt);
      return m ? [{ i, gdzie: m.index }] : [];
    }).sort((a, b) => a.gdzie - b.gdzie).map((x) => x.i);
    const suma = (x) => x.reduce((s, y) => s + y, 0);
    const n = liczby(pyt.replace(/\d[a-e]\b/g, ''));
    const jest = (w) => rowna(w);
    const pozycja = (i) => (o) => o === nazwy[i];

    if (pyt.startsWith('Które zdanie')) {
      // Rzędy wymienione w zdaniu (klasa albo dzień), w kolejności wystąpienia.
      const rzedyZdania = (o) => wzorce.flatMap((w, i) => {
        const m = new RegExp(w, 'i').exec(o);
        return m ? [{ i, gdzie: m.index }] : [];
      }).sort((a, b) => a.gdzie - b.gdzie).map((x) => x.i);
      return (o) => {
        const [i, j] = rzedyZdania(o);
        const ile = Number(liczby(o.replace(/\d[a-e]\b/g, ''))[0]);
        if (o.includes('więcej niż')) return v[i] - v[j] === ile;
        if (o.includes('razem')) return suma(v) === ile;
        return v[i] === (/^Najwięcej/.test(o) ? Math.max(...v) : Math.min(...v));
      };
    }
    if (pyt.startsWith('Razem było')) return jest((n[0] - suma(v.filter((x) => x !== null))) / skala);
    if (pyt.startsWith('Celem')) return jest(n[0] - suma(v));
    if (pyt.includes(' najwięcej ')) return pozycja(v.indexOf(Math.max(...v)));
    if (pyt.includes(' najmniej ')) return pozycja(v.indexOf(Math.min(...v)));
    if (pyt.includes('dokładnie')) return pozycja(v.indexOf(n[0]));
    if (/^(W który|Która klasa).* o \d+/.test(pyt)) return pozycja(v.indexOf(v[wymienione[0]] + n[0]));
    if (/^(W ile|Ile klas)/.test(pyt)) return jest(v.filter((x) => (pyt.includes('więcej niż') ? x > n[0] : x < n[0])).length);
    if (pyt.startsWith('O ile')) {
      // Po "niż" stoją pozycje odejmowane.
      const granica = pyt.indexOf(' niż ');
      const po = wymienione.filter((i) => new RegExp(wzorce[i]).exec(pyt).index > granica);
      return jest(suma(wymienione.filter((i) => !po.includes(i)).map((i) => v[i])) - suma(po.map((i) => v[i])));
    }
    if (/od poniedziałku|wszystkie klasy/.test(pyt)) return jest(suma(v));
    assert.ok(/łącznie/.test(pyt), t);
    return jest(suma(wymienione.map((i) => v[i])));
  },
};
