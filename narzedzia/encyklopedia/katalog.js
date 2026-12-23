// Katalog planowanych haseł Encyklopedii (Q12d): walidacja planu względem program.json i schematu Q12a,
// wyliczenie klas/wymagań/rodzajów materiału, kolejności tworzenia i raportu pokrycia. Funkcje czyste i deterministyczne.

import { KLASY, TEMATY, TYPY, RE_ID, WERSJA_SCHEMATU } from './schemat.js';
import { zagadnieniaProgramu, przypisaniaProgramu, kodyWymagan } from './program.js';
import { znajdzCykle } from './walidator.js';
import { porownaj, normalizuj } from './tekst.js';
import { KATALOG, SEKCJE_DOMYSLNE } from './katalog-zrodlo.js';

const STATUSY = ['do-napisania', 'gotowe'];
const RODZAJE = ['obowiązkowe', 'utrwalające', 'rozszerzenie'];
const KLUCZ_RODZAJU = { 'obowiązkowe': 'obowiazkowe', 'utrwalające': 'utrwalajace', 'rozszerzenie': 'rozszerzajace' };
const unik = (l) => [...new Set(l)].sort(porownaj);
const rozdziel = (przyp, pole) => ({
  pp2026: unik(przyp.filter((p) => p.podstawa === 'pp2026').flatMap((p) => p[pole])),
  pp2017: unik(przyp.filter((p) => p.podstawa === 'pp2017').flatMap((p) => p[pole])),
});
const kolumna = (lista) => Object.fromEntries(KLASY.map((k) => [k, lista(k)]));

export function zbudujKatalog(program, zrodlo = KATALOG) {
  const bledy = [];
  const blad = (kod, id, komunikat) => bledy.push({ kod, id, komunikat });
  const zag = zagadnieniaProgramu(program);
  const kody = kodyWymagan(program);
  const przypisania = przypisaniaProgramu(program);
  const poId = new Map();
  for (const p of przypisania) (poId.get(p.id) ?? poId.set(p.id, []).get(p.id)).push(p);

  // ---- walidacja źródła ----
  const wpisy = new Map();
  for (const [id, tytul, typ, zagadnienia, opcje = {}] of zrodlo) {
    if (wpisy.has(id)) { blad('duplikat-id', id, 'powtórzone id hasła'); continue; }
    if (!RE_ID.test(id) || !TEMATY.includes(id.split('.')[0])) blad('id', id, 'id musi mieć postać <temat>.<nazwa> z tematu Q12a');
    if (!TYPY.includes(typ)) blad('typ', id, `typ spoza listy: ${typ}`);
    if (!tytul || /[$<>]/.test(tytul)) blad('tytul', id, 'tytuł pusty lub ze znacznikami');
    if (!zagadnienia.length) blad('zagadnienia', id, 'hasło bez zagadnień');
    if (new Set(zagadnienia).size !== zagadnienia.length) blad('zagadnienia', id, 'powtórzone zagadnienie w haśle');
    for (const z of zagadnienia) if (!zag.has(z)) blad('osierocone', id, `zagadnienie „${z}” nie istnieje w program.json`);
    if (opcje.status !== undefined && !STATUSY.includes(opcje.status)) blad('status', id, `status spoza listy: ${opcje.status}`);
    wpisy.set(id, { id, tytul, typ, temat: id.split('.')[0], zagadnienia: unik(zagadnienia), opcje });
  }
  const tytuly = new Map();
  for (const w of wpisy.values()) {
    const k = normalizuj(w.tytul);
    if (tytuly.has(k)) blad('duplikat-tytulu', w.id, `tytuł jak w „${tytuly.get(k)}”`); else tytuly.set(k, w.id);
  }
  const wlasciciele = new Map();
  for (const w of wpisy.values()) for (const z of w.zagadnienia) (wlasciciele.get(z) ?? wlasciciele.set(z, []).get(z)).push(w.id);
  const zagadnieniaWWielu = [...wlasciciele].filter(([, l]) => l.length > 1).map(([z, l]) => ({ zagadnienie: z, hasla: unik(l) }));
  for (const d of zagadnieniaWWielu) blad('duplikat-zagadnienia', d.zagadnienie, `zagadnienie w wielu hasłach: ${d.hasla.join(', ')}`);
  const bezHasla = [...zag.keys()].filter((z) => !wlasciciele.has(z));
  for (const z of bezHasla) blad('luka', z, 'zagadnienie bez hasła');
  const pre = new Map();
  const pow = new Map([...wpisy.keys()].map((id) => [id, new Set()]));
  for (const w of wpisy.values()) {
    const p = w.opcje.pre ?? [];
    for (const [nazwa, lista] of [['pre', p], ['pow', w.opcje.pow ?? []]]) {
      for (const r of lista) {
        if (!wpisy.has(r)) blad('osierocone', w.id, `${nazwa}: hasło „${r}” nie istnieje`);
        else if (r === w.id) blad('osierocone', w.id, `${nazwa}: odwołanie do samego siebie`);
        else if (nazwa === 'pow') { pow.get(w.id).add(r); pow.get(r).add(w.id); }
      }
    }
    pre.set(w.id, { prerekwizyty: unik(p.filter((r) => wpisy.has(r) && r !== w.id)) });
  }
  for (const c of znajdzCykle(pre)) blad('cykl', c[0], `cykl prerekwizytów: ${c.join(' → ')}`);

  // ---- wyliczenia z program.json ----
  const hasla = [...wpisy.values()].map((w) => {
    const przyp = w.zagadnienia.filter((z) => zag.has(z)).flatMap((z) => poId.get(z));
    const klasy = unik(przyp.map((p) => p.klasa)).sort((a, b) => a - b);
    const wym = rozdziel(przyp, 'wymagania');
    const planowane = rozdziel(przyp, 'wymaganiaPlanowane');
    for (const r of [...wym.pp2026, ...wym.pp2017, ...planowane.pp2026, ...planowane.pp2017]) if (!kody.has(r)) blad('osierocone', w.id, `wymaganie „${r}” nie istnieje`);
    const planZag = new Map();
    for (const p of przyp.filter((x) => x.wymaganiaPlanowane.length)) {
      const k = `${p.id}|${p.wymaganiaPlanowane.join(',')}`;
      const e = planZag.get(k) ?? { zagadnienie: p.id, klasy: [], wymagania: p.wymaganiaPlanowane };
      e.klasy.push(p.klasa); planZag.set(k, e);
    }
    const zakres = Object.fromEntries(RODZAJE.map((r) => [KLUCZ_RODZAJU[r], przyp.filter((p) => p.rodzaj === r).length]));
    const sekcje = [...SEKCJE_DOMYSLNE[w.typ] ?? []];
    if (w.opcje.wzory && !sekcje.includes('wzory')) sekcje.splice(sekcje.includes('metody') ? sekcje.indexOf('metody') : 1, 0, 'wzory');
    return {
      id: w.id, tytul: w.tytul, temat: w.temat, typ: w.typ, status: w.opcje.status ?? 'do-napisania',
      klasy, etap: klasy[0], przypisania: przyp.length, zagadnienia: w.zagadnienia,
      rodzajePoKlasach: kolumna((k) => unik(przyp.filter((p) => p.klasa === k).map((p) => p.rodzaj))),
      zakres,
      wymagania: wym, wymaganiaPlanowane: planowane,
      wymaganiaPodstawy: unik([...wym.pp2026, ...wym.pp2017, ...planowane.pp2026, ...planowane.pp2017]),
      planowane: [...planZag.values()].sort((a, b) => porownaj(a.zagadnienie, b.zagadnienie)),
      sekcje, grafika: w.opcje.grafika ?? null,
      prerekwizyty: pre.get(w.id).prerekwizyty, powiazane: unik([...pow.get(w.id)]),
    };
  }).filter((h) => h.klasy.length);
  for (const h of hasla) {
    h.klasyZLukami = h.klasy.some((k, i) => i && k - h.klasy[i - 1] > 1);
  }

  // ---- kolejność tworzenia: etap (najniższa klasa) → temat → id, z poszanowaniem prerekwizytów ----
  const poHasle = new Map(hasla.map((h) => [h.id, h]));
  const prio = (h) => [h.etap, TEMATY.indexOf(h.temat), h.id];
  const mniejszy = (a, b) => { const x = prio(a), y = prio(b); return x[0] - y[0] || x[1] - y[1] || porownaj(x[2], y[2]); };
  const gotowe = new Set();
  const kolejnosc = [];
  const pozostale = [...hasla].sort(mniejszy);
  while (pozostale.length) {
    let i = pozostale.findIndex((h) => h.prerekwizyty.every((r) => gotowe.has(r) || !poHasle.has(r)));
    if (i < 0) i = 0; // cykl – zgłoszony wyżej
    const [h] = pozostale.splice(i, 1);
    gotowe.add(h.id); kolejnosc.push(h.id);
  }
  kolejnosc.forEach((id, i) => { poHasle.get(id).kolejnosc = i + 1; });
  const hasla2 = [...hasla].sort((a, b) => porownaj(a.id, b.id));

  // ---- raport ----
  const nazwyZag = new Map();
  for (const z of zag.values()) (nazwyZag.get(normalizuj(z.nazwa)) ?? nazwyZag.set(normalizuj(z.nazwa), []).get(normalizuj(z.nazwa))).push(z.id);
  const uzyte = new Set([...zag.values()].flatMap((z) => [...z.wymagania]));
  const wszystkieWym = { ...program.wymagania, ...program.podstawy?.pp2017?.wymagania, ...program.podstawy?.pp2017?.wymaganiaVII_VIII };
  const stanClass = (k) => hasla2.filter((h) => h.klasy.includes(k));
  const inne = (lista) => lista.sort(porownaj);
  const niezgodnosci = {
    rodzajPierwszegoWystapieniaInnyNizObowiazkowy: [],
    obowiazkowePoUtrwalajacym: [],
    prefiksIdInnyNizPierwszaKlasa: [],
    haslaZLukamiKlas: hasla2.filter((h) => h.klasyZLukami).map((h) => ({ id: h.id, klasy: h.klasy })),
    prerekwizytPozniejszegoEtapu: [],
  };
  for (const [id, lista] of poId) {
    const sort = [...lista].sort((a, b) => a.klasa - b.klasa);
    if (sort[0].rodzaj !== 'obowiązkowe') niezgodnosci.rodzajPierwszegoWystapieniaInnyNizObowiazkowy.push({ zagadnienie: id, klasa: sort[0].klasa, rodzaj: sort[0].rodzaj });
    const k = sort.findIndex((p, i) => i && p.rodzaj === 'obowiązkowe' && sort.slice(0, i).some((q) => q.rodzaj === 'utrwalające'));
    if (k > 0) niezgodnosci.obowiazkowePoUtrwalajacym.push({ zagadnienie: id, rodzaje: Object.fromEntries(sort.map((p) => [p.klasa, p.rodzaj])) });
    const pref = Number(/^kl(\d)\./.exec(id)?.[1]);
    if (pref !== sort[0].klasa) niezgodnosci.prefiksIdInnyNizPierwszaKlasa.push({ zagadnienie: id, prefiks: pref, pierwszaKlasa: sort[0].klasa });
  }
  for (const h of hasla2) for (const r of h.prerekwizyty) if (poHasle.get(r) && poHasle.get(r).etap > h.etap) niezgodnosci.prerekwizytPozniejszegoEtapu.push({ haslo: h.id, prerekwizyt: r });
  for (const l of Object.values(niezgodnosci)) if (Array.isArray(l)) l.sort((a, b) => porownaj(JSON.stringify(a), JSON.stringify(b)));

  const raport = {
    wersja: WERSJA_SCHEMATU,
    podsumowanie: {
      hasla: hasla2.length, przypisania: przypisania.length, unikalneZagadnienia: poId.size,
      zagadnieniaZHaslem: poId.size - bezHasla.length, przypisaniaPokryte: hasla2.reduce((s, h) => s + h.przypisania, 0),
      haslaWspolneDlaWielu: hasla2.filter((h) => h.klasy.length > 1).length,
      haslaJednoklasowe: hasla2.filter((h) => h.klasy.length === 1).length,
      haslaZPlanowanymiWymaganiami: hasla2.filter((h) => h.planowane.length).length,
      haslaWymagajaceGrafiki: hasla2.filter((h) => h.grafika).length,
    },
    haslaNaKlase: kolumna((k) => ({
      razem: stanClass(k).length,
      etap: hasla2.filter((h) => h.etap === k).length,
      jednoklasowe: stanClass(k).filter((h) => h.klasy.length === 1).length,
      wspolne: stanClass(k).filter((h) => h.klasy.length > 1).length,
      przypisania: przypisania.filter((p) => p.klasa === k).length,
      wedlugRodzaju: Object.fromEntries(RODZAJE.map((r) => [KLUCZ_RODZAJU[r], przypisania.filter((p) => p.klasa === k && p.rodzaj === r).length])),
      planowane: przypisania.filter((p) => p.klasa === k && p.wymaganiaPlanowane.length).length,
    })),
    wspolne: hasla2.filter((h) => h.klasy.length > 1).map((h) => ({ id: h.id, klasy: h.klasy })),
    planowane: hasla2.filter((h) => h.planowane.length).map((h) => ({ id: h.id, planowane: h.planowane })),
    wymagajaceGrafiki: hasla2.filter((h) => h.grafika).map((h) => ({ id: h.id, grafika: h.grafika })),
    brakujace: {
      zagadnieniaBezHasla: bezHasla,
      wymaganiaBezZagadnien: inne(Object.keys(wszystkieWym).filter((k) => !uzyte.has(k) && !przypisania.some((p) => p.wymaganiaPlanowane.includes(k)))),
      wymaganiaTylkoPlanowane: inne(unik(przypisania.flatMap((p) => p.wymaganiaPlanowane)).filter((k) => !uzyte.has(k))),
      wymaganiaBezPokrycia: inne(Object.entries(wszystkieWym).filter(([, v]) => v.pokrycie === 'brak').map(([k]) => k)),
    },
    duplikaty: {
      nazwyZagadnienWProgramie: [...nazwyZag.values()].filter((l) => l.length > 1).map((l) => unik(l)).sort((a, b) => porownaj(a[0], b[0])),
      zagadnieniaWWieluHaslach: zagadnieniaWWielu,
      bledyKatalogu: bledy.filter((b) => b.kod.startsWith('duplikat')),
    },
    osierocone: bledy.filter((b) => b.kod === 'osierocone' || b.kod === 'cykl'),
    niezgodnosci,
    kolejnoscTworzenia: KLASY.map((k) => ({ etap: k, hasla: kolejnosc.filter((id) => poHasle.get(id).etap === k) })),
  };
  const katalog = {
    wersja: WERSJA_SCHEMATU,
    program: { wersjaPodstawy: program.wersjaPodstawy, przypisania: przypisania.length, unikalneZagadnienia: poId.size },
    hasla: hasla2,
  };
  bledy.sort((a, b) => porownaj(a.kod, b.kod) || porownaj(a.id, b.id) || porownaj(a.komunikat, b.komunikat));
  return { bledy, katalog, raport };
}

// Publiczny plan haseł (public/data/encyklopedia/plan.json): tylko to, czego potrzebuje interfejs, by uczciwie oznaczać
// hasła jeszcze niegotowe, wymagające grafiki lub z planowanymi wymaganiami. Powstaje z katalogu, więc nie rozjeżdża się z planem.
const NAJWYZSZA_KLASA_Z_TRESCIA = 8;
export function planPubliczny(katalog) {
  const hasla = {};
  for (const h of katalog.hasla) {
    hasla[h.id] = {
      tytul: h.tytul, klasy: h.klasy, zagadnienia: h.zagadnienia, grafika: h.grafika ?? null,
      // Klasy IV–VI mają pełną treść (Q12h): gotowe hasło nie jest już „planowane” dla tych klas, oznaczenie dotyczy klas VII–VIII.
      planowane: h.planowane
        .map((p) => ({ zagadnienie: p.zagadnienie, klasy: h.status === 'gotowe' ? p.klasy.filter((k) => k > NAJWYZSZA_KLASA_Z_TRESCIA) : p.klasy }))
        .filter((p) => p.klasy.length),
    };
  }
  return { wersja: katalog.wersja, hasla };
}

export function raportMarkdown(r) {
  const s = r.podsumowanie;
  const w = [];
  w.push('# Katalog haseł Encyklopedii – raport pokrycia (Q12d)', '', '_Plik generowany: `npm run encyklopedia:katalog`. Nie edytować ręcznie._', '');
  w.push(`- Haseł w katalogu: **${s.hasla}** (wspólne dla kilku klas: ${s.haslaWspolneDlaWielu}, jednoklasowe: ${s.haslaJednoklasowe})`);
  w.push(`- Przypisań zagadnień: ${s.przypisania}, pokrytych: ${s.przypisaniaPokryte}; unikalnych zagadnień: ${s.unikalneZagadnienia}, z hasłem: ${s.zagadnieniaZHaslem}`);
  w.push(`- Haseł z planowanymi wymaganiami: ${s.haslaZPlanowanymiWymaganiami}; wymagających grafiki: ${s.haslaWymagajaceGrafiki}`, '');
  w.push('## Hasła na klasę', '', '| Klasa | Haseł | Pierwsze (etap) | Jednoklasowe | Wspólne | Przypisań | obow. | utrw. | rozszerz. | planow. |', '|---|---|---|---|---|---|---|---|---|---|');
  for (const [k, v] of Object.entries(r.haslaNaKlase)) w.push(`| ${k} | ${v.razem} | ${v.etap} | ${v.jednoklasowe} | ${v.wspolne} | ${v.przypisania} | ${v.wedlugRodzaju.obowiazkowe} | ${v.wedlugRodzaju.utrwalajace} | ${v.wedlugRodzaju.rozszerzajace} | ${v.planowane} |`);
  const lista = (t, l, f = (x) => `\`${x}\``) => { w.push('', `## ${t} (${l.length})`, ''); if (!l.length) w.push('Brak.'); for (const x of l) w.push(`- ${f(x)}`); };
  lista('Luki: zagadnienia bez hasła', r.brakujace.zagadnieniaBezHasla);
  lista('Luki: wymagania bez zagadnienia', r.brakujace.wymaganiaBezZagadnien);
  lista('Wymagania tylko planowane (bez aktywnego zagadnienia)', r.brakujace.wymaganiaTylkoPlanowane);
  lista('Wymagania bez pokrycia w quizie (pokrycie: brak)', r.brakujace.wymaganiaBezPokrycia);
  lista('Duplikaty: te same nazwy zagadnień w programie', r.duplikaty.nazwyZagadnienWProgramie, (l) => l.map((x) => `\`${x}\``).join(', '));
  lista('Duplikaty: zagadnienie w wielu hasłach', r.duplikaty.zagadnieniaWWieluHaslach, (d) => `\`${d.zagadnienie}\`: ${d.hasla.join(', ')}`);
  lista('Osierocone odwołania i cykle', r.osierocone, (b) => `${b.id}: ${b.komunikat}`);
  lista('Niezgodność: pierwsze wystąpienie nie jest obowiązkowe', r.niezgodnosci.rodzajPierwszegoWystapieniaInnyNizObowiazkowy, (d) => `\`${d.zagadnienie}\` (klasa ${d.klasa}: ${d.rodzaj})`);
  lista('Niezgodność: obowiązkowe po utrwalającym', r.niezgodnosci.obowiazkowePoUtrwalajacym, (d) => `\`${d.zagadnienie}\`: ${Object.entries(d.rodzaje).map(([k, v]) => `${k}=${v}`).join(', ')}`);
  lista('Niezgodność: prefiks id inny niż pierwsza klasa', r.niezgodnosci.prefiksIdInnyNizPierwszaKlasa, (d) => `\`${d.zagadnienie}\` (prefiks ${d.prefiks}, pierwsza klasa ${d.pierwszaKlasa})`);
  lista('Hasła z lukami w klasach', r.niezgodnosci.haslaZLukamiKlas, (d) => `\`${d.id}\`: ${d.klasy.join(', ')}`);
  lista('Prerekwizyt z późniejszego etapu', r.niezgodnosci.prerekwizytPozniejszegoEtapu, (d) => `\`${d.haslo}\` ← \`${d.prerekwizyt}\``);
  lista('Hasła z planowanymi wymaganiami', r.planowane, (d) => `\`${d.id}\`: ${d.planowane.map((p) => `${p.zagadnienie} (kl. ${p.klasy.join(',')}): ${p.wymagania.join(', ')}`).join('; ')}`);
  lista('Hasła wymagające grafiki', r.wymagajaceGrafiki, (d) => `\`${d.id}\`: ${d.grafika}`);
  w.push('', '## Kolejność tworzenia (IV → V → VI → VII → VIII)');
  for (const e of r.kolejnoscTworzenia) { w.push('', `### Klasa ${e.etap} (${e.hasla.length})`, ''); e.hasla.forEach((id, i) => w.push(`${i + 1}. \`${id}\``)); }
  return `${w.join('\n')}\n`;
}
