/**
 * Патч «Октоих»: папка `oktoih` на странице «Чти» с восемью гласами.
 * Тропарь и кондак воскресные каждого гласа встроены в BgPrayersLocal,
 * поэтому раздел работает без интернета и без ссылок.
 * Идемпотентен: повторный запуск ничего не меняет.
 */

import { OK_GLASY } from './oktoih-data.mjs';

const OK_FOLDER_IC =
  '<svg viewBox="0 0 32 32" width="44" height="44" aria-hidden="true">' +
  '<circle cx="16" cy="16" r="10.5" fill="#fdf6e3" stroke="#c9a227" stroke-width="1.5"/>' +
  '<path d="M16 4.5v4M16 23.5v4M4.5 16h4M23.5 16h4M8 8l2.8 2.8M21.2 21.2L24 24M24 8l-2.8 2.8M10.8 21.2L8 24" stroke="#f0b429" stroke-width="1.5" stroke-linecap="round"/>' +
  '<path d="M16 11v10M12.5 14.5h7" stroke="#c47b2a" stroke-width="1.8" stroke-linecap="round"/></svg>';

function glasIcon(n) {
  return (
    '<svg viewBox="0 0 32 32" width="44" height="44" aria-hidden="true">' +
    '<path d="M5 9.5c3.6-1.4 7-1.4 11 1.2 4-2.6 7.4-2.6 11-1.2v15.5c-3.6-1.4-7-1.4-11 1.2-4-2.6-7.4-2.6-11-1.2z" fill="#fdf6e3" stroke="#c9a227" stroke-width="1.5" stroke-linejoin="round"/>' +
    '<path d="M16 10.7v15.5" stroke="#c47b2a" stroke-width="1.2"/>' +
    '<text x="10.5" y="20.5" text-anchor="middle" font-family="Georgia,serif" font-size="10" font-weight="700" fill="#5a6aa8">' + n + '</text>' +
    '<path d="M21.5 14h3.5M21.5 17.5h3.5M21.5 21h2.5" stroke="#f0b429" stroke-width="1.2" stroke-linecap="round"/></svg>'
  );
}

const OK_IDS = Array.from({ length: 8 }, (_, i) => 'ok-g' + (i + 1));
const OK_ITEMS = OK_IDS.map((id, i) => ({
  id,
  kind: 'action',
  ic: glasIcon(i + 1),
  lbl: (i + 1) + '-й глас'
}));

const OK_AM = Object.fromEntries(
  OK_IDS.map((id, i) => [id, '/molitvoslov/tropari-i-kondaki-voskresnye-vosmi-glasov.html#n' + (i + 1)])
);
const OK_TITLES = OK_IDS.map((id, i) => [id, 'Октоих · ' + (i + 1) + '-й глас (тропарь и кондак воскресный)']);

function findArray(js, marker) {
  const i = js.indexOf(marker);
  if (i < 0) throw new Error('[oktoih] не найден маркер ' + marker);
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
  throw new Error('[oktoih] не удалось разобрать массив');
}

function replaceOnce(js, from, to, tag) {
  if (js.includes(to)) return js;
  const i = js.indexOf(from);
  if (i < 0) throw new Error('[oktoih] не найдено: ' + tag);
  if (js.indexOf(from, i + 1) >= 0) throw new Error('[oktoih] неоднозначно: ' + tag);
  return js.slice(0, i) + to + js.slice(i + from.length);
}

export function apply(js) {
  if (js.includes('"id":"oktoih"')) return js;

  // 1. Папка «Октоих» в BgRuleTop — после «От Пасхи до Пятидесятницы»
  const arr = findArray(js, 'const BgRuleTop=');
  const list = JSON.parse(js.slice(arr.start, arr.end));
  const paIdx = list.findIndex((x) => x.id === 'pascha');
  if (paIdx < 0) throw new Error('[oktoih] не найдена папка «pascha»');
  list.splice(paIdx + 1, 0, {
    id: 'oktoih',
    kind: 'folder',
    ic: OK_FOLDER_IC,
    lbl: 'Октоих',
    items: OK_ITEMS
  });
  js = js.slice(0, arr.start) + JSON.stringify(list) + js.slice(arr.end);

  // 2. Офлайн-тексты восьми гласов в BgPrayersLocal (fm ищет по пути из am, а не по ID)
  const localEntries = OK_IDS.map((id) => JSON.stringify(OK_AM[id]) + ':' + JSON.stringify(OK_GLASY[id])).join(',');
  js = replaceOnce(js, 'BgPrayersLocal={', 'BgPrayersLocal={' + localEntries + ',', 'BgPrayersLocal');

  // 3. Открытие папки и ветки молитв в обработчике кликов BgRulePage
  js = replaceOnce(js, 'b==="pascha"?u(b):', 'b==="pascha"?u(b):b==="oktoih"?u(b):', 'folder branch');
  js = replaceOnce(
    js,
    'b==="pa-zlatoust"?v(b):null}',
    'b==="pa-zlatoust"||' + OK_IDS.map((k) => 'b===' + JSON.stringify(k)).join('||') + '?v(b):null}',
    'prayer modal branch'
  );

  // 4. Пути на азбуке (am) и заголовки окон (jm)
  const amAnchor = 'seraphim:"/molitvoslov/molitvennoe-pravilo-prp-serafima-sarovskogo.html",';
  js = replaceOnce(
    js,
    amAnchor,
    amAnchor + Object.entries(OK_AM).map(([k, v]) => JSON.stringify(k) + ':' + JSON.stringify(v)).join(',') + ',',
    'am'
  );
  const jmAnchor = '["seraphim","Серафима Саровского"],';
  js = replaceOnce(
    js,
    jmAnchor,
    jmAnchor + OK_TITLES.map(([k, v]) => JSON.stringify([k, v])).join(',') + ',',
    'jm'
  );

  return js;
}
