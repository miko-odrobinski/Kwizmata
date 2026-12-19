// Niezależna kontrola generatorów klasy VI: odpowiedź wyliczana wyłącznie z treści
// pytania, własną arytmetyką (bez Ulamek i funkcji z generatorów).

import test from 'node:test';
import assert from 'node:assert/strict';
import { utworzLosowanie } from '../public/js/rdzen/losowanie.js';
import { utworzPytanie } from '../public/js/rdzen/silnik.js';
import { GENERATORY } from '../public/js/generatory/rejestr.js';

// Arytmetyka i procenty; pozostałe działy sprawdza klasa6-geometria.test.js.
const NOWE = GENERATORY.filter((g) => /^kl6\.(liczby|ulamki|procenty)\./.test(g.id));
const SEEDY = 1500;

// --- Liczby wymierne [licznik, mianownik] na BigInt ---
const nwd = (a, b) => (b ? nwd(b, a % b) : a < 0n ? -a : a);
const q = (l, m = 1) => {
  let [a, b] = [BigInt(l), BigInt(m)];
  if (b < 0n) [a, b] = [-a, -b];
  const d = nwd(a, b);
  return [a / d, b / d];
};
const add = (x, y) => q(x[0] * y[1] + y[0] * x[1], x[1] * y[1]);
const sub = (x, y) => add(x, [-y[0], y[1]]);
const mul = (x, y) => q(x[0] * y[0], x[1] * y[1]);
const div = (x, y) => q(x[0] * y[1], x[1] * y[0]);
const cmp = (x, y) => (x[0] * y[1] < y[0] * x[1] ? -1 : x[0] * y[1] > y[0] * x[1] ? 1 : 0);
const eq = (x, y) => cmp(x, y) === 0;

// --- Wyrażenia: + − · : ² ³ nawiasy, ułamki, liczby mieszane, przecinki, % ---
function oblicz(napis) {
  const tokeny = napis.match(/\d+ \d+\/\d+|\d+\/\d+|\d{1,3}(?: \d{3})+(?:,\d+)?|\d+(?:,\d+)?%?|[()+−·:²³]/g);
  assert.equal(tokeny.join('').replace(/ /g, ''), napis.replace(/ /g, ''), `nierozpoznane: ${napis}`);
  let i = 0;
  const liczba = (t) => {
    const m = /^(?:(\d+) )?(\d+)\/(\d+)$/.exec(t);
    if (m) return q(BigInt(m[1] ?? 0) * BigInt(m[3]) + BigInt(m[2]), m[3]);
    const [c, r = ''] = t.replace(/[ %]/g, '').split(',');
    return q(BigInt(c + r), 10n ** BigInt(r.length) * (t.endsWith('%') ? 100n : 1n));
  };
  const czynnik = () => {
    let v;
    if (tokeny[i] === '(') { i++; v = suma(); assert.equal(tokeny[i++], ')', napis); } else v = liczba(tokeny[i++]);
    while (tokeny[i] === '²' || tokeny[i] === '³') { const k = tokeny[i++] === '²' ? 2 : 3; const p = v; for (let n = 1; n < k; n++) v = mul(v, p); }
    return v;
  };
  const iloczyn = () => {
    let v = czynnik();
    while (tokeny[i] === '·' || tokeny[i] === ':') v = tokeny[i++] === '·' ? mul(v, czynnik()) : div(v, czynnik());
    return v;
  };
  const suma = () => {
    let v = iloczyn();
    while (tokeny[i] === '+' || tokeny[i] === '−') v = tokeny[i++] === '+' ? add(v, iloczyn()) : sub(v, iloczyn());
    return v;
  };
  const wynik = suma();
  assert.equal(i, tokeny.length, napis);
  return wynik;
}

// --- Liczebniki słowne → liczba ---
const SLOWA = { jeden: 1, dwa: 2, trzy: 3, cztery: 4, pięć: 5, sześć: 6, siedem: 7, osiem: 8, dziewięć: 9, dziesięć: 10, jedenaście: 11, dwanaście: 12, trzynaście: 13, czternaście: 14, piętnaście: 15, szesnaście: 16, siedemnaście: 17, osiemnaście: 18, dziewiętnaście: 19, dwadzieścia: 20, trzydzieści: 30, czterdzieści: 40, pięćdziesiąt: 50, sześćdziesiąt: 60, siedemdziesiąt: 70, osiemdziesiąt: 80, dziewięćdziesiąt: 90, sto: 100, dwieście: 200, trzysta: 300, czterysta: 400, pięćset: 500, sześćset: 600, siedemset: 700, osiemset: 800, dziewięćset: 900 };
const SKALE = [[/^tysi/, 1000], [/^milion/, 1e6], [/^miliard/, 1e9]];
function zeSlow(napis) {
  let razem = 0;
  let grupa = 0;
  for (const s of napis.split(' ')) {
    const skala = SKALE.find(([w]) => w.test(s));
    if (skala) { razem += (grupa || 1) * skala[1]; grupa = 0; } else { assert.ok(SLOWA[s], s); grupa += SLOWA[s]; }
  }
  return razem + grupa;
}

const N = (s) => Number(s.replace(/ /g, ''));
const liczby = (t) => (t.match(/\d{1,3}(?: \d{3})+|\d+/g) ?? []).map(N);
const ulamki = (t) => [...t.matchAll(/(\d+)\/(\d+)/g)].map((m) => q(m[1], m[2]));
const bezPolecenia = (t) => t.replace(/ Wynik (podaj|zapisz).*$/, '');
const zakres = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const ile = (a, b, f) => zakres(a, b).filter(f).length;

// Odpowiedź liczbowa (z jednostką lub bez) równa oczekiwanej, w dozwolonej postaci.
const jest = (v, jedn = '') => (o) => {
  const m = /^(\d+ \d+\/\d+|\d+\/\d+|\d{1,3}(?: \d{3})+(?:,\d+)?|\d+(?:,\d+)?)(.*)$/.exec(o);
  return !!m && (jedn instanceof RegExp ? jedn.test(m[2]) : m[2] === jedn) && eq(oblicz(m[1]), Array.isArray(v) ? v : q(v));
};
const proc = (v) => jest(v, '%');

// Początek rozwinięcia dziesiętnego (długie dzielenie).
function cyfry(l, m, n) {
  let r = l % m;
  let s = '';
  for (let i = 0; i < n; i++) { r *= 10; s += Math.floor(r / m); r %= m; }
  return s;
}
const skonczony = (m) => { while (m % 2 === 0) m /= 2; while (m % 5 === 0) m /= 5; return m === 1; };
// Zapis "0,8333…" opisuje l/m: okres to najkrótszy powtarzający się koniec.
const tenSamZapis = (o, l, m) => {
  const s = /^0,(\d+)…$/.exec(o)?.[1];
  if (!s || skonczony(m / Number(nwd(BigInt(l), BigInt(m))))) return false;
  const min = [1, 2, 3].find((p) => new RegExp(`(\\d{${p}})\\1${p === 1 ? '\\1' : ''}$`).test(s));
  if (!min) return false;
  const okres = s.slice(-min);
  return (s + okres.repeat(30)).slice(0, 30) === cyfry(l, m, 30);
};

// Kolejność wyliczenia w treści nie zmienia zadania.
const uporzadkuj = (t) => t.replace(/: ((?:\d+\/\d+; )+\d+\/\d+)/, (_, l) => `: ${l.split('; ').sort().join('; ')}`);
const SPRAWDZ = {
  'zapis-liczb': (t) => {
    let m;
    if ((m = /^Zapisz cyframi liczbę: (.+)\.$/.exec(t))) return jest(zeSlow(m[1]));
    if ((m = /^Który zapis słowny oznacza liczbę ([\d ]+)\?$/.exec(t))) return (o) => zeSlow(o) === N(m[1]);
    if ((m = /^Która liczba ma (.+)\?$/.exec(t))) {
      const RZAD = { miliardów: 10 ** 9, milionów: 10 ** 6, tysięcy: 1000, jedności: 1 };
      return jest([...m[1].matchAll(/w grupie (\S+?) (\d+)/g)].reduce((s, x) => s + RZAD[x[1]] * x[2], 0));
    }
    if ((m = /^Która cyfra stoi w rzędzie (.+) w liczbie ([\d ]+)\?$/.exec(t))) {
      const k = ['jedności', 'dziesiątek', 'setek', 'tysięcy', 'dziesiątek tysięcy', 'setek tysięcy', 'milionów', 'dziesiątek milionów', 'setek milionów', 'miliardów', 'dziesiątek miliardów'].indexOf(m[1]);
      return jest([...m[2].replace(/ /g, '')].reverse()[k]);
    }
    m = /^Jaką wartość ma cyfra (\d) w liczbie ([\d ]+)\?$/.exec(t);
    const s = m[2].replace(/ /g, '');
    assert.equal(s.split(m[1]).length, 2, t);
    return jest(Number(m[1]) * 10 ** (s.length - 1 - s.indexOf(m[1])));
  },
  'dzialania-pisemne': (t) => {
    let m;
    if ((m = /^Oblicz (?:sposobem pisemnym|wygodnym sposobem): (.+)\.$/.exec(t))) return jest(oblicz(m[1]));
    if ((m = /: (.+□.*) = ([\d ]+)\?$/.exec(t))) return (o) => /^\d$/.test(o) && eq(oblicz(m[1].replace('□', o)), oblicz(m[2]));
    if ((m = /^Które wyrażenie ma tę samą wartość co (.+?) i pozwala/.exec(t))) return (o) => eq(oblicz(o), oblicz(m[1]));
    const [n, c, k, d, wplata, raty] = liczby(t);
    const razem = n * c + k * d;
    return jest(t.includes('rat') ? q(razem - wplata, raty) : razem, ' zł');
  },
  'liczebnosc-zbiorow': (t) => {
    const n = liczby(t);
    const dwucyfrowe = zakres(10, 99);
    if (/licząc obie/.test(t)) return jest(ile(n[0], n[1], () => true));
    if (/nieparzystych|parzystych/.test(t)) return jest(ile(n[0] + 1, n[1] - 1, (x) => x % 2 === (/nieparzystych/.test(t) ? 1 : 0)));
    if (/większych od/.test(t)) return jest(ile(n[0] + 1, n[1] - 1, () => true));
    if (/suma cyfr/.test(t)) return jest(dwucyfrowe.filter((x) => Math.floor(x / 10) + (x % 10) === n[0]).length);
    if (/używając tylko cyfr/.test(t)) {
      const dl = /trzycyfrowych/.test(t) ? 3 : 2;
      const zbior = t.split('cyfr ')[1].split('?')[0].split(', ');
      return jest(ile(10 ** (dl - 1), 10 ** dl - 1, (x) => [...String(x)].every((c) => zbior.includes(c))));
    }
    if (/niepodzielnych/.test(t)) return jest(dwucyfrowe.filter((x) => x % n[0] === 0 && x % n[1] !== 0).length);
    return jest(dwucyfrowe.filter((x) => x % n[0] === 0).length);
  },
  rozwiniecia: (t) => {
    let m;
    if ((m = /^Który z ułamków ma rozwinięcie dziesiętne (skończone|nieskończone):/.exec(t))) {
      return (o) => { const [a, b] = o.split('/').map(Number); return skonczony(b / Number(nwd(BigInt(a), BigInt(b)))) === (m[1] === 'skończone'); };
    }
    if ((m = /w postaci dziesiętnej\./.exec(t))) return (o) => /^\d+,\d+$/.test(o) && jest(oblicz(/(?:ułamek|liczbę) (.+) w postaci/.exec(t)[1]))(o);
    if ((m = /^Zapisz liczbę (.+) w postaci ułamka zwykłego/.exec(t))) return (o) => /\//.test(o) && jest(oblicz(m[1]))(o) && o.split(' ').at(-1).split('/').map(BigInt).reduce(nwd) === 1n;
    if ((m = /^Który zapis jest rozwinięciem dziesiętnym ułamka (\d+)\/(\d+)\?/.exec(t))) return (o) => tenSamZapis(o, +m[1], +m[2]);
    if ((m = /na (\d+)\. miejscu.*ułamka (\d+)\/(\d+)\?/.exec(t))) return (o) => o === cyfry(+m[2], +m[3], +m[1]).at(-1);
    m = /^Który ułamek ma rozwinięcie dziesiętne (0,\d+…)\?/.exec(t);
    return (o) => { const [a, b] = o.split('/').map(Number); return tenSamZapis(m[1], a, b); };
  },
  'liczba-z-czesci': (t) => {
    const f = ulamki(t);
    const x = liczby(t.replace(/\d+\/\d+/g, ''))[0];
    if (/jabłek/.test(t)) return jest(div(div(q(x), sub(q(1), f[1])), sub(q(1), f[0])), ' kg');
    const czesc = /pewnej liczby/.test(t) || /czyli/.test(t) ? f[0] : sub(q(1), f[0]);
    return jest(div(q(x), czesc), /pewnej liczby/.test(t) ? '' : /książk/.test(t) ? /^ (strona|strony|stron)$/ : /trasy/.test(t) ? ' km' : ' zł');
  },
  'zmiana-o-czesc': (t) => {
    let m;
    const f = ulamki(t);
    const bez = liczby(t.replace(/\d+\/\d+/g, ''));
    if ((m = /^Liczbę (\d+) (powiększ|pomniejsz)/.exec(t))) return jest((m[2] === 'powiększ' ? add : sub)(q(m[1]), mul(q(m[1]), f[0])));
    if (/^Bilet/.test(t)) return jest((/podniesiono/.test(t) ? add : sub)(q(bez[0]), mul(q(bez[0]), f[0])), ' zł');
    if (/^Jaka liczba/.test(t)) return jest((/większa/.test(t) ? add : sub)(q(bez[0]), mul(q(bez[1]), f[0])));
    return jest(mul(mul(q(bez[0]), add(q(1), f[0])), sub(q(1), f[1])), ' zł');
  },
  'roznica-ulamkow': (t) => {
    let m;
    const s = bezPolecenia(t);
    if (/leży na osi/.test(t)) {
      return (o, wszystkie) => {
        const braki = wszystkie.map((x) => sub(q(1), oblicz(x)));
        const moj = sub(q(1), oblicz(o));
        return braki.filter((b) => (/najbliżej/.test(t) ? cmp(moj, b) < 0 : cmp(moj, b) > 0)).length === 3;
      };
    }
    if ((m = /^O ile liczba (\S+) jest większa od liczby (\S+)\?/.exec(s))) return jest(sub(oblicz(m[1]), oblicz(m[2])));
    const f = ulamki(s);
    if (/mniejsza od liczby/.test(s)) return jest(sub(f[1], f[0]));
    return jest(sub(f[0], f[1]));
  },
  'potegi-ulamkow': (t) => {
    let m;
    const s = bezPolecenia(t);
    if ((m = /^Oblicz: (.+)\.$/.exec(s))) return jest(oblicz(m[1]));
    if ((m = /(?:boku|krawędzi) długości (.+) m\?/.exec(s))) {
      const x = oblicz(m[1]);
      return /kwadrat/.test(s) ? jest(mul(x, x), ' m²') : jest(mul(mul(x, x), x), ' m³');
    }
    const [x] = ulamki(s);
    return jest(sub(x, mul(x, x)));
  },
  'wyrazenia-arytmetyczne': (t) => {
    let m;
    if ((m = /^Oblicz: (.+?)\.(?: Wynik.*)?$/.exec(t))) return jest(oblicz(m[1]));
    if ((m = /^Baniak zawierał (.+) l soku\. Odlano (.+) l, .* po (.+) l\./.exec(t))) return jest(div(sub(oblicz(m[1]), oblicz(m[2])), oblicz(m[3])));
    m = /^Kupiono (\S+) kg jabłek po (\d+) zł .* i (\S+) kg sera po (\d+) zł .* banknotu (\d+) zł\?/.exec(t);
    return jest(sub(q(m[5]), add(mul(oblicz(m[1]), q(m[2])), mul(oblicz(m[3]), q(m[4])))), ' zł');
  },
  'procent-jako-czesc': (t) => {
    let m;
    const n = liczby(t);
    if (/^Jaką częścią/.test(t)) return jest(q(n[0], 100));
    if (/to ile procent/.test(t)) return proc(/^Całość/.test(t) ? 100 : mul(ulamki(t)[0], q(100)));
    if ((m = /^(?:Pomalowano|Przeczytano|Skoszono|Zaorano|Odśnieżono|Pokonano) (\d+)%/.exec(t))) return proc(100 - m[1]);
    if (/^W koszu/.test(t)) return proc(q(100 * n[1], n[0]));
    if (/krat(k|ek)/.test(t)) return proc(q(100 * (/niezamalowany/.test(t) ? n[0] - n[1] : n[1]), n[0]));
    return proc(100 - n[0] - n[1]);
  },
  'procent-wielkosci': (t) => {
    const p = [...t.matchAll(/(\d+)%/g)].map((x) => +x[1]);
    p.forEach((x) => assert.ok([10, 20, 50].includes(x), t));
    const n = liczby(t.replace(/\d+%/g, ''));
    const cz = (i) => q(p[i] * n[i], 100);
    if (/^Ile to jest/.test(t)) return jest(cz(0));
    if (/^O ile/.test(t)) { const r = sub(cz(0), cz(1)); return jest(r[0] < 0n ? sub(cz(1), cz(0)) : r); }
    if (/zbiorniku/.test(t)) return jest(q(n[0] * (100 - p[0]) * (100 - p[1]), 10000), ' l');
    const jedn = / uczniów/.test(t) ? ' uczniów' : / km/.test(t) ? ' km' : / zł/.test(t) ? ' zł' : ' g';
    assert.ok(n[0] <= { ' uczniów': 900, ' km': 200, ' zł': 400, ' g': 1000 }[jedn], t);
    const reszta = /nie dojeżdża|zostało\?|reszta mieszanki|jej zostało/.test(t);
    return jest(reszta ? sub(q(n[0]), cz(0)) : cz(0), jedn);
  },
  'inne-procenty': (t) => {
    const p = [...t.matchAll(/(\d+)%/g)].map((x) => +x[1]);
    const n = liczby(t.replace(/\d+%/g, ''));
    if (/powieści|jabłonie|pod dachem/.test(t)) return jest(q(p[0] * n[0], 100));
    if (/pewnej liczby/.test(t)) return jest(q(100 * n[0], p[0]));
    if (/^Po obniżce/.test(t)) return jest(q(100 * n[0], 100 - p[0]), ' zł');
    if (/obu zmianach/.test(t)) return jest(q(n[0] * (100 + p[0]) * (100 - p[1]), 10000), ' zł');
    if (/O ile procent/.test(t)) return proc(q(100 * (n[0] - n[1]), n[0]));
    return jest(q(n[0] * (100 + (/obniżono/.test(t) ? -p[0] : p[0])), 100), ' zł');
  },
};

test('klasa VI: 12 nowych generatorów, każdy z niezależnym weryfikatorem', () => {
  assert.equal(NOWE.length, 12);
  assert.deepEqual(NOWE.map((g) => g.id.split('.')[2]).sort(), Object.keys(SPRAWDZ).sort());
});

for (const g of NOWE) {
  const nazwa = g.id.split('.')[2];
  test(`${g.id}: ${SEEDY} seedów × poziomy 1–3`, () => {
    const odpowiedziKlucza = new Map();
    const kluczeTresci = new Map();
    const typy = [new Set(), new Set(), new Set()];
    for (const poziom of [1, 2, 3]) {
      for (let seed = 0; seed < SEEDY; seed++) {
        const surowe = g.generuj(utworzLosowanie(seed), poziom);
        assert.equal(surowe.dystraktory.length, 3, `seed ${seed} p${poziom}: ${surowe.tresc}`);
        const wynik = utworzPytanie(g, { los: utworzLosowanie(seed), poziom, limitProb: 1 });
        assert.ok(wynik.ok, `seed ${seed} p${poziom}: ${wynik.powod} ${surowe.tresc}`);
        const { tresc, odpowiedzi, indeksPoprawnej, omowienie, klucz } = wynik.pytanie;
        const kontekst = `seed ${seed} p${poziom}: ${tresc} ${JSON.stringify(odpowiedzi)}`;
        const dobra = odpowiedzi[indeksPoprawnej];
        assert.equal(new Set(odpowiedzi).size, 4, kontekst);
        const pasuje = SPRAWDZ[nazwa](tresc);
        assert.deepEqual(odpowiedzi.flatMap((o, i) => (pasuje(o, odpowiedzi) ? [i] : [])), [indeksPoprawnej], kontekst);
        assert.ok(omowienie.includes(dobra), `${kontekst} | ${omowienie}`);
        assert.doesNotMatch(tresc + odpowiedzi.join() + omowienie, /undefined|NaN|null|Infinity|(^|[\s(])[-−]\d|\.\.(?!\.)/, kontekst);
        assert.equal(odpowiedziKlucza.get(klucz) ?? dobra, dobra, `${klucz}: ${kontekst}`);
        assert.equal(kluczeTresci.get(uporzadkuj(tresc)) ?? klucz, klucz, kontekst);
        odpowiedziKlucza.set(klucz, dobra);
        kluczeTresci.set(uporzadkuj(tresc), klucz);
        typy[poziom - 1].add(klucz.split(':')[1].replace(/[·\d].*$/, 'iloczyn'));
      }
    }
    for (const t of typy) assert.ok(t.size >= 2, `${nazwa}: ${[...t]}`);
  });
}

test('klasa VI: równości w omówieniach są prawdziwe', () => {
  let sprawdzone = 0;
  for (const g of NOWE) {
    for (const poziom of [1, 2, 3]) {
      for (let seed = 0; seed < 600; seed++) {
        const { omowienie } = g.generuj(utworzLosowanie(seed), poziom);
        for (const zdanie of omowienie.replace(/\S+ = 0,\d+…/g, '').split(/\. |; |, | oraz |(?<=[^\d ]):(?= )/)) {
          for (const [rownosc] of zdanie.matchAll(/[\d(][\d ,/()+−·:²³%]*(?:= [\d(][\d ,/()+−·:²³%]*)+/g)) {
            const strony = rownosc.split('=').map((x) => oblicz(x.trim().replace(/[ ,:.(]+$/, '')));
            for (const x of strony) assert.ok(eq(x, strony[0]), `${g.id}: ${rownosc} | ${omowienie}`);
            sprawdzone++;
          }
        }
      }
    }
  }
  assert.ok(sprawdzone > 10000, `${sprawdzone}`);
});

test('klasa VI: ten sam seed daje to samo zadanie', () => {
  for (const g of NOWE) {
    for (const poziom of [1, 2, 3]) {
      for (let seed = 0; seed < 100; seed++) {
        assert.deepEqual(g.generuj(utworzLosowanie(seed), poziom), g.generuj(utworzLosowanie(seed), poziom), g.id);
      }
    }
  }
});

test('klasa VI: część obowiązkowa procentów nie wychodzi poza 100, 50, 25, 10 i 1%', () => {
  const g = NOWE.find((x) => x.id.endsWith('procent-jako-czesc'));
  for (const poziom of [1, 2, 3]) {
    for (let seed = 0; seed < 500; seed++) {
      const { tresc } = g.generuj(utworzLosowanie(seed), poziom);
      for (const [, p] of tresc.matchAll(/(\d+)%/g)) assert.ok(['100', '50', '25', '10', '1'].includes(p), tresc);
    }
  }
});

test('klasa VI K1: zapis „wygodnym sposobem” ma tylko jedną odpowiedź o poprawnej wartości', () => {
  const g = NOWE.find((x) => x.id.endsWith('dzialania-pisemne'));
  const sprawdzone = new Set();
  for (let seed = 0; seed < 20000; seed++) {
    const { tresc, poprawna, dystraktory } = g.generuj(utworzLosowanie(seed), 3);
    const m = /^Które wyrażenie ma tę samą wartość co (.+?) i pozwala/.exec(tresc);
    if (!m) continue;
    sprawdzone.add(m[1]);
    const wartosci = [poprawna, ...dystraktory].map((o) => oblicz(o.tekst ?? String(o)));
    assert.deepEqual(wartosci.map((w) => eq(w, oblicz(m[1]))), [true, false, false, false], `seed ${seed}: ${tresc}`);
  }
  assert.ok(sprawdzone.size > 500, `${sprawdzone.size}`);
});

test('klasa VI W8: omówienie odejmowania pisemnego pokazuje pożyczanie między rzędami', () => {
  const g = NOWE.find((x) => x.id.endsWith('dzialania-pisemne'));
  const RZEDY = ['jedności', 'dziesiątki', 'setki', 'tysiące', 'dziesiątki tysięcy', 'setki tysięcy'];
  let zZerem = 0;
  let zwykle = 0;
  for (let seed = 0; seed < 6000; seed++) {
    const { tresc, omowienie } = g.generuj(utworzLosowanie(seed), 1 + (seed % 3));
    const m = /^Oblicz sposobem pisemnym: ([\d ]+) − ([\d ]+)\.$/.exec(tresc);
    if (!m) continue;
    const [a, b] = [m[1], m[2]].map((x) => Number(x.replace(/ /g, '')));
    // Niezależne odejmowanie kolumnami: każda cyfra wyniku i każda pożyczka.
    let dlug = 0;
    for (let i = 0; i < String(a).length; i++) {
      const c = Math.floor(a / 10 ** i) % 10;
      const d = Math.floor(b / 10 ** i) % 10;
      const zostalo = c - dlug;
      const nowy = zostalo < d ? 1 : 0;
      const czesc = omowienie.split(`${RZEDY[i]}: `)[1]?.split(/(?:; (?=(?:jedności|dziesiątki|setki|tysiące)[ :]))|\. /)[0];
      assert.ok(czesc, `${RZEDY[i]} | ${omowienie}`);
      assert.ok(czesc.includes(`${zostalo + 10 * nowy} − ${d} = ${zostalo + 10 * nowy - d}`), `${RZEDY[i]}: ${czesc} | ${omowienie}`);
      if (dlug && zostalo >= 0) { assert.ok(czesc.includes(`${c} − 1 = ${zostalo}`), `${czesc} | ${omowienie}`); zwykle++; }
      if (zostalo < 0) { assert.ok(czesc.includes('10 − 1 = 9'), `${czesc} | ${omowienie}`); zZerem++; }
      else if (nowy) assert.ok(czesc.includes(`${zostalo} + 10 = ${zostalo + 10}`), `${czesc} | ${omowienie}`);
      dlug = nowy;
    }
  }
  assert.ok(zwykle > 100 && zZerem > 10, `${zwykle} ${zZerem}`);
});
