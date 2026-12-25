// Wszystkie generatory fizyki. Mapowanie program.json → generatory robi wspólne generatoryZProgramu.

import pomiary from './pomiary.js';
import ruch from './ruch.js';
import sily from './sily.js';
import energia from './energia.js';
import cieplo from './cieplo.js';
import materia from './materia.js';
import elektrycznosc from './elektrycznosc.js';
import magnetyzm from './magnetyzm.js';
import fale from './fale.js';
import optyka from './optyka.js';

export const GENERATORY_FIZYKI = Object.freeze([...pomiary, ...ruch, ...sily, ...energia, ...cieplo, ...materia,
  ...elektrycznosc, ...magnetyzm, ...fale, ...optyka]);
