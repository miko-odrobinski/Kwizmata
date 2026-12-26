import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { utworzSesje } from '../public/js/aplikacja/logika.js';
import { utworzWyjscie, utworzStraznika } from '../public/js/aplikacja/wyjscie.js';

function scena({ bezSesji = false } = {}) {
  const stan = { teraz: 0, cele: [], wyjscia: 0, poCzasie: 0, sesja: bezSesji ? null : utworzSesje(1, 0) };
  const okno = {
    open: false,
    showModal() { this.open = true; },
    close() { this.open = false; },
  };
  const wyjscie = utworzWyjscie({
    sesja: () => stan.sesja,
    teraz: () => stan.teraz,
    okno,
    opusc: (cel) => { stan.wyjscia++; stan.cele.push(cel); },
    zakonczPoCzasie: () => {
      stan.poCzasie++;
      stan.sesja.zakoncz(stan.teraz);
      okno.close();
    },
  });
  return { stan, okno, wyjscie };
}

test('wyjście w trakcie quizu otwiera okno i nie opuszcza strony', () => {
  const { stan, okno, wyjscie } = scena();
  wyjscie.popros();
  wyjscie.popros();
  assert.equal(okno.open, true);
  assert.equal(stan.wyjscia, 0);
});

test('„Zostań w quizie” zamyka okno, a sesja i czas biegną dalej', () => {
  const { stan, okno, wyjscie } = scena();
  wyjscie.popros();
  stan.teraz = 30_000;
  wyjscie.zostan();
  assert.equal(okno.open, false);
  assert.equal(stan.wyjscia, 0);
  assert.equal(stan.sesja.czyZakonczona(), false);
  assert.equal(stan.sesja.pozostalo(stan.teraz), 90_000);
});

test('„Opuść quiz” wychodzi dokładnie raz', () => {
  const { stan, okno, wyjscie } = scena();
  wyjscie.popros();
  wyjscie.potwierdz();
  wyjscie.potwierdz();
  assert.equal(okno.open, false);
  assert.equal(stan.wyjscia, 1);
});

test('Q20 cel wyjścia: przycisk menu przekazuje swój adres, systemowe Wstecz zostawia domyślny', () => {
  const { stan, wyjscie } = scena();
  wyjscie.popros('../index.html');
  wyjscie.popros(); // Wstecz przy otwartym oknie nie zmienia celu
  wyjscie.potwierdz();
  assert.deepEqual(stan.cele, ['../index.html']);
  const drugi = scena();
  drugi.wyjscie.popros('index.html');
  drugi.wyjscie.zostan();
  drugi.wyjscie.popros();
  drugi.wyjscie.potwierdz();
  assert.deepEqual(drugi.stan.cele, [undefined]);
});

test('czas upływa przy otwartym oknie: quiz się kończy, bez wyjścia', () => {
  const { stan, okno, wyjscie } = scena();
  wyjscie.popros();
  stan.teraz = 120_000;
  wyjscie.potwierdz();
  assert.equal(stan.poCzasie, 1);
  assert.equal(okno.open, false);
  assert.equal(stan.wyjscia, 0);
});

test('kliknięcie menu po upływie czasu najpierw kończy quiz', () => {
  const { stan, okno, wyjscie } = scena();
  stan.teraz = 120_000;
  wyjscie.popros();
  assert.equal(stan.poCzasie, 1);
  assert.equal(okno.open, false);
  assert.equal(stan.wyjscia, 0);
});

test('po zakończeniu i przed rozpoczęciem wyjście nie wymaga potwierdzenia', () => {
  for (const s of [scena(), scena({ bezSesji: true })]) {
    s.stan.sesja?.zakoncz(1000);
    s.wyjscie.popros();
    assert.equal(s.okno.open, false);
    assert.equal(s.stan.wyjscia, 1);
  }
});

test('quiz.html: treść okna, bezpieczny przycisk jako pierwszy, brak obejścia', () => {
  const html = readFileSync(new URL('../public/quiz.html', import.meta.url), 'utf8');
  assert.match(html, /Czy na pewno chcesz opuścić quiz\?\s+Twój postęp zostanie utracony\./);
  assert.ok(html.indexOf('Zostań w quizie') < html.indexOf('>Opuść quiz<'));
  assert.equal(html.match(/class="do-menu"/g).length, 1);
  assert.doesNotMatch(html, /onclick=/);
});

// Historia przeglądarki: popstate przychodzi dopiero po wywołaniu dostarcz().
function historiaTestowa() {
  const wpisy = [null];
  let i = 0;
  const kolejka = [];
  return {
    dodane: 0,
    scrollRestoration: 'auto',
    get state() { return wpisy[i]; },
    get dlugosc() { return wpisy.length; },
    pushState(stan) { this.dodane++; wpisy.splice(++i, Infinity, stan); },
    back() { kolejka.push(-1); },
    forward() { kolejka.push(1); },
    dostarcz(obsluga) {
      while (kolejka.length) {
        i += kolejka.shift();
        assert.ok(i >= 0, 'opuszczono stronę');
        obsluga();
      }
    },
  };
}

function scenaHistorii() {
  const historia = historiaTestowa();
  const stan = { trwa: false, pytania: 0 };
  const straznik = utworzStraznika({ historia, trwa: () => stan.trwa, naWstecz: () => { stan.pytania++; } });
  const rozpocznij = () => { stan.trwa = true; straznik.uzbroj(); };
  const zakoncz = () => { stan.trwa = false; straznik.zwolnij(); };
  const wstecz = () => { historia.back(); historia.dostarcz(straznik.popstate); };
  return { historia, stan, straznik, rozpocznij, zakoncz, wstecz };
}

test('wielokrotne „Wstecz” pyta o wyjście i nie powiększa historii', () => {
  const s = scenaHistorii();
  s.rozpocznij();
  for (let n = 0; n < 20; n++) s.wstecz();
  assert.equal(s.stan.pytania, 20);
  assert.equal(s.historia.dlugosc, 2);
  // Wpisy dodane bez gestu (w popstate) przeglądarka pomija przy "Wstecz".
  assert.equal(s.historia.dodane, 1);
  assert.equal(s.historia.state.straz, true);
  assert.equal(s.historia.scrollRestoration, 'manual');
});

test('zakończenie zdejmuje strażnika raz, bez pytania i bez pętli', () => {
  const s = scenaHistorii();
  s.rozpocznij();
  s.zakoncz();
  s.straznik.zwolnij();
  s.historia.dostarcz(s.straznik.popstate);
  assert.equal(s.historia.state, null);
  assert.equal(s.stan.pytania, 0);
  s.historia.forward();
  s.historia.dostarcz(s.straznik.popstate);
  assert.equal(s.stan.pytania, 0);
  s.rozpocznij();
  assert.equal(s.historia.dlugosc, 2);
});

test('kolejne quizy używają jednego wpisu', () => {
  const s = scenaHistorii();
  for (let n = 0; n < 10; n++) {
    s.rozpocznij();
    s.zakoncz();
    s.historia.dostarcz(s.straznik.popstate);
  }
  assert.equal(s.historia.dlugosc, 2);
});

test('nowy quiz przed końcem zdejmowania strażnika nadal jest chroniony', () => {
  const s = scenaHistorii();
  s.rozpocznij();
  s.zakoncz();
  s.rozpocznij();
  s.historia.dostarcz(s.straznik.popstate);
  assert.equal(s.historia.state.straz, true);
  s.wstecz();
  assert.equal(s.stan.pytania, 1);
});

test('czas mija, zanim powrót na strażnika dotrze: strażnik i tak znika', () => {
  const s = scenaHistorii();
  s.rozpocznij();
  s.historia.back();
  let pierwszy = true;
  s.historia.dostarcz(() => {
    s.straznik.popstate();
    if (pierwszy) s.zakoncz();
    pierwszy = false;
  });
  assert.equal(s.historia.state, null);
});
