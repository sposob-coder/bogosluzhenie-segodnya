import { apply as header } from './header.mjs';
import { apply as ruleGroup } from './rule-group.mjs';

/** Порядок важен. Каждый патч идемпотентен. */
export const patches = [
  { name: 'header', apply: header },
  { name: 'rule-group', apply: ruleGroup },
];
