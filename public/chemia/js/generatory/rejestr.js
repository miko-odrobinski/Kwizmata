// Wszystkie generatory chemii. Mapowanie program.json → generatory robi wspólne generatoryZProgramu.

import substancje from './substancje.js';
import budowa from './budowa.js';
import reakcje from './reakcje.js';
import gazy from './gazy.js';
import roztwory from './roztwory.js';
import kwasy from './kwasy.js';
import sole from './sole.js';
import { WEGLOWODORY, POCHODNE, BIOLOGICZNE } from './organiczne.js';

export const GENERATORY_CHEMII = Object.freeze([...substancje, ...budowa, ...reakcje, ...gazy, ...roztwory,
  ...kwasy, ...sole, ...WEGLOWODORY, ...POCHODNE, ...BIOLOGICZNE]);
