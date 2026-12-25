// Opis przedmiotu dla wspólnego quizu (js/quiz.js, js/aplikacja/logika.js).

import { generatoryZProgramu } from '../../js/generatory/rejestr.js';
import { GENERATORY_CHEMII } from './generatory/rejestr.js';

export { czesciRysunku } from './rysunki.js';

const WEDLUG_ID = new Map(GENERATORY_CHEMII.map((g) => [g.id, g]));

export const CHEMIA = Object.freeze({
  podstawy: Object.freeze({ 7: 'pp2017', 8: 'pp2017' }),
  zaimplementowane: new Set(WEDLUG_ID.keys()),
  generatoryZProgramu: (program, opcje) => generatoryZProgramu(program, opcje, WEDLUG_ID),
});
