import { apply as header } from './header.mjs';
import { apply as ruleGroup } from './rule-group.mjs';
import { apply as swUpdate } from './sw-update.mjs';

/** Порядок важен. Каждый патч идемпотентен. */
export const patches = [
  { name: 'header', apply: header },
  { name: 'rule-group', apply: ruleGroup },
  { name: 'sw-update', apply: swUpdate },
];
