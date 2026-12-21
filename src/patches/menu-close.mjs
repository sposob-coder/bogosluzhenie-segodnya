/**
 * Патч закрытия меню.
 *
 * 1. Бургер-меню: убираем первую строку «Меню» и последнюю строку «Закрыть».
 *    Закрывает только плавающий красный крест в круге.
 * 2. Шторка «Последование богослужения» (folder-panel): добавляем такой же
 *    плавающий красный крест в круге.
 *
 * Идемпотентен: если крест уже вставлен, ничего не меняет.
 */

const NM_START = 'function Nm({open:e,onClose:t';
const NM_END = 'function Cm({item:e';

const BRAND = 'o.jsx("span",{className:"menu-brand",children:"Меню"})';
const HEAD_CLOSE =
  'o.jsx("button",{className:"popup-close",onClick:t,"aria-label":"Закрыть",children:o.jsx(Je,{})})';
const CLOSE_ITEM =
  'o.jsxs("button",{className:"menu-item menu-close-item",onClick:()=>t(),children:[o.jsx("span",{children:"Закрыть"}),o.jsx(Je,{width:16,height:16})]})';

const HEAD_EMPTY =
  'o.jsxs("div",{className:"menu-head",children:[v==="readings"?o.jsxs("button",{className:"menu-back",onClick:()=>f(null),children:[o.jsx(Or,{width:16,height:16})," Назад"]}):o.jsx("span",{}),o.jsx("span",{})]})';
const HEAD_READINGS =
  'v==="readings"?o.jsxs("div",{className:"menu-head",children:[o.jsxs("button",{className:"menu-back",onClick:()=>f(null),children:[o.jsx(Or,{width:16,height:16})," Назад"]}),o.jsx("span",{})]}):null';

const FAB_MENU =
  'o.jsx("button",{className:"modal-fab-close",onClick:t,"aria-label":"Закрыть",children:o.jsx(Je,{})})';
const FAB_FOLDER =
  'o.jsx("button",{className:"modal-fab-close",onClick:()=>u(null),"aria-label":"Закрыть",children:o.jsx(Je,{})})';

const FOLDER_PREFIX =
  'o.jsx("div",{className:"modal-body folder-body",children:';
const FOLDER_GRID =
  'o.jsx("div",{className:"rule-desk-grid",children:(y.items||[]).map(b=>o.jsx(BgRuleIcon,{item:b.kind==="folder"?b:Object.assign({},b,{kind:"action"}),onDown:(A,F,G)=>{A&&A.stopPropagation&&A.stopPropagation(),b.kind==="folder"?u(F):(u(null),I(F))}},b.id))})';
const FOLDER_BODY_FROM = FOLDER_PREFIX + FOLDER_GRID + '})';
const FOLDER_BODY_TO = FOLDER_PREFIX + '[' + FOLDER_GRID + ',' + FAB_FOLDER + ']})';

/** Найти конец массива, начало которого идёт сразу после marker. */
function findArrayEnd(js, marker) {
  const i = js.indexOf(marker);
  if (i < 0) throw new Error('[menu-close] не найден маркер ' + marker);
  const start = js.indexOf('[', i);
  let depth = 0;
  let quote = null;
  let escape = false;
  for (let k = start; k < js.length; k++) {
    const c = js[k];
    if (quote) {
      if (escape) { escape = false; continue; }
      if (c === '\\') { escape = true; continue; }
      if (c === quote) quote = null;
      continue;
    }
    if (c === '"' || c === "'" || c === '`') { quote = c; continue; }
    if (c === '[') depth++;
    else if (c === ']') {
      depth--;
      if (depth === 0) return { start, end: k + 1 };
    }
  }
  throw new Error('[menu-close] не найден конец массива');
}

export function apply(js) {
  if (js.includes('className:"modal-fab-close",onClick:t')) return js; // уже применено

  // --- 1. Бургер-меню ---
  const from = js.indexOf(NM_START);
  const to = js.indexOf(NM_END);
  if (from < 0 || to < 0 || to <= from) {
    throw new Error('[menu-close] не найден компонент меню Nm');
  }
  let menu = js.slice(from, to);

  if (!menu.includes(BRAND) || !menu.includes(HEAD_CLOSE) || !menu.includes(CLOSE_ITEM)) {
    throw new Error('[menu-close] изменилась разметка бургер-меню');
  }
  menu = menu.replace(BRAND, 'o.jsx("span",{})');
  menu = menu.replace(HEAD_CLOSE, 'o.jsx("span",{})');
  if (!menu.includes(HEAD_EMPTY)) {
    throw new Error('[menu-close] не удалось очистить шапку меню');
  }
  menu = menu.replace(HEAD_EMPTY, HEAD_READINGS);
  menu = menu.split(CLOSE_ITEM).join('');

  const arr = findArrayEnd(menu, 'className:"menu-body",children:');
  // В массиве уже может быть завершающая запятая — не добавляем вторую.
  const comma = menu[arr.end - 2] === ',' ? '' : ',';
  menu = menu.slice(0, arr.end - 1) + comma + FAB_MENU + menu.slice(arr.end - 1);
  js = js.slice(0, from) + menu + js.slice(to);

  // --- 2. Шторка «Последование богослужения» ---
  if (!js.includes(FOLDER_BODY_FROM)) {
    throw new Error('[menu-close] не найдена шторка folder-panel');
  }
  js = js.replace(FOLDER_BODY_FROM, FOLDER_BODY_TO);

  return js;
}
