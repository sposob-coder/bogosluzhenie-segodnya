/**
 * Патч «От Пасхи до Пятидесятницы»: папка `pascha` на странице «Чти».
 *   - календарь Пасха → Пятидесятница на 2027–2030 (свёрнут по годам);
 *   - тропарь и кондак Пасхи (офлайн-текст), Часы Пасхи, Пасхальный канон,
 *     Пасхальные песнопения, Огласительное слово свт. Иоанна Златоуста (am/jm);
 *   - пояснения: молитвенное правило в пасхальные дни, о Светлой седмице
 *     и Пятидесятнице (офлайн, без ссылок).
 * Идемпотентен: повторный запуск ничего не меняет.
 */

import { PA_CALENDAR, PA_PRAVILO, PA_ZNACHENIE, PA_TROPAR } from './pascha-data.mjs';

const SVG = {
  folder: '<svg viewBox="0 0 32 32" width="44" height="44" aria-hidden="true"><circle cx="16" cy="16" r="11" fill="#fdf6e3" stroke="#c9a227" stroke-width="1.5"/><path d="M16 8.5v14M12 12.5h8" stroke="#c47b2a" stroke-width="2" stroke-linecap="round"/><path d="M16 3.4v2.2M16 26.4v2.2M3.4 16h2.2M26.4 16h2.2M7.1 7.1l1.6 1.6M23.3 23.3l1.6 1.6M24.9 7.1l-1.6 1.6M8.7 23.3l-1.6 1.6" stroke="#f0b429" stroke-width="1.4" stroke-linecap="round"/></svg>',
  calendar: '<svg viewBox="0 0 32 32" width="44" height="44" aria-hidden="true"><rect x="6" y="8" width="20" height="18" rx="2" fill="#fdf6e3" stroke="#c9a227" stroke-width="1.6"/><path d="M6 13h20" stroke="#c9a227" stroke-width="1.6"/><path d="M11 6.4v4M21 6.4v4" stroke="#c47b2a" stroke-width="1.8" stroke-linecap="round"/><path d="M16 16v7M13.5 19h5" stroke="#5a6aa8" stroke-width="1.6" stroke-linecap="round"/></svg>',
  tropar: '<svg viewBox="0 0 32 32" width="44" height="44" aria-hidden="true"><rect x="8" y="6" width="16" height="20" rx="2" fill="#fdf6e3" stroke="#c9a227" stroke-width="1.5"/><path d="M16 9.5v9M13.2 12.2h5.6" stroke="#c47b2a" stroke-width="1.8" stroke-linecap="round"/><path d="M11.5 21.5h9M11.5 24h6" stroke="#b98f3a" stroke-width="1.2" stroke-linecap="round"/></svg>',
  chasy: '<svg viewBox="0 0 32 32" width="44" height="44" aria-hidden="true"><circle cx="16" cy="16" r="10" fill="#fdf6e3" stroke="#c9a227" stroke-width="1.6"/><path d="M16 9.5v13M12.5 13.5h7" stroke="#c47b2a" stroke-width="1.8" stroke-linecap="round"/><circle cx="16" cy="16" r="1.4" fill="#f0b429"/></svg>',
  kanon: '<svg viewBox="0 0 32 32" width="44" height="44" aria-hidden="true"><path d="M5.5 9.5c3.6-1.4 7-1.4 10.5 1.2 3.5-2.6 6.9-2.6 10.5-1.2v15c-3.6-1.4-7-1.4-10.5 1.2-3.5-2.6-6.9-2.6-10.5-1.2z" fill="#fdf6e3" stroke="#c9a227" stroke-width="1.5" stroke-linejoin="round"/><path d="M16 10.7v15" stroke="#c47b2a" stroke-width="1.2"/><path d="M9 14h4M9 17h4M19 14h4M19 17h4" stroke="#f0b429" stroke-width="1.2" stroke-linecap="round"/></svg>',
  pesnopeniya: '<svg viewBox="0 0 32 32" width="44" height="44" aria-hidden="true"><path d="M13 23V9.5l11-2.5v13" fill="none" stroke="#c9a227" stroke-width="1.7" stroke-linejoin="round"/><ellipse cx="10.5" cy="23.2" rx="2.8" ry="2" fill="#f0b429" stroke="#c47b2a" stroke-width="1.2"/><ellipse cx="21.5" cy="20.2" rx="2.8" ry="2" fill="#f0b429" stroke="#c47b2a" stroke-width="1.2"/><path d="M13 12.5l11-2.5" stroke="#c47b2a" stroke-width="1.2"/></svg>',
  pravilo: '<svg viewBox="0 0 32 32" width="44" height="44" aria-hidden="true"><rect x="12.5" y="15" width="7" height="11" rx="1.4" fill="#fdf6e3" stroke="#c9a227" stroke-width="1.5"/><path d="M16 8.8c1.8 1.9 2.6 3.3 2.6 4.7a2.6 2.6 0 0 1-5.2 0c0-1.4.8-2.8 2.6-4.7z" fill="#f0b429"/><path d="M9.5 27.4h13" stroke="#c47b2a" stroke-width="2" stroke-linecap="round"/></svg>',
  znachenie: '<svg viewBox="0 0 32 32" width="44" height="44" aria-hidden="true"><path d="M16 4.5c1.6 3.2 1.6 5.4 0 7.5-1.6-2.1-1.6-4.3 0-7.5z" fill="#f0b429"/><path d="M6.5 15.5c2.5-3 5.8-3.2 9.5-1 3.7-2.2 7-2 9.5 1-1.8 5.8-5.3 9.5-9.5 11.5-4.2-2-7.7-5.7-9.5-11.5z" fill="#fdf6e3" stroke="#c9a227" stroke-width="1.5" stroke-linejoin="round"/><path d="M16 14.5v10M12.5 18.5h7" stroke="#c47b2a" stroke-width="1.5" stroke-linecap="round"/></svg>',
  zlatoust: '<svg viewBox="0 0 32 32" width="44" height="44" aria-hidden="true"><path d="M6 8.5h8.5c1 0 1.5.6 1.5 1.5v15c0-.9-.5-1.5-1.5-1.5H6z" fill="#fdf6e3" stroke="#c9a227" stroke-width="1.5"/><path d="M26 8.5h-8.5c-1 0-1.5.6-1.5 1.5v15c0-.9.5-1.5 1.5-1.5H26z" fill="#fdf6e3" stroke="#c9a227" stroke-width="1.5"/><path d="M16 6v3.5" stroke="#f0b429" stroke-width="1.6" stroke-linecap="round"/><path d="M9 13h4M9 16h4M19 13h4M19 16h4" stroke="#c47b2a" stroke-width="1.1" stroke-linecap="round"/></svg>'
};

const PA_ITEMS = [
  { id: 'pa-calendar', ic: SVG.calendar, lbl: 'Календарь: Пасха → Пятидесятница' },
  { id: 'pa-tropar', ic: SVG.tropar, lbl: 'Тропарь и кондак Пасхи' },
  { id: 'pa-chasy', ic: SVG.chasy, lbl: 'Часы Святой Пасхи' },
  { id: 'pa-kanon', ic: SVG.kanon, lbl: 'Пасхальный канон Дамаскина' },
  { id: 'pa-pesnopeniya', ic: SVG.pesnopeniya, lbl: 'Пасхальные песнопения' },
  { id: 'pa-pravilo', ic: SVG.pravilo, lbl: 'Правило в пасхальные дни' },
  { id: 'pa-znachenie', ic: SVG.znachenie, lbl: 'О Светлой седмице и Троице' },
  { id: 'pa-zlatoust', ic: SVG.zlatoust, lbl: 'Огласительное слово на Пасху' }
];

const PA_AM = {
  'pa-tropar': '/molitvoslov/tropari-i-kondaki-gospodskie.html#pascha',
  'pa-chasy': '/chasy-pasxalnye',
  'pa-kanon': '/molitvoslov/pasxalnyj-kanon-tvorenie-ioanna-damaskina.html',
  'pa-pesnopeniya': '/pashalnye-pesnopeniya',
  'pa-zlatoust': '/slovo-oglasitelnoe-na-svyatuyu-pashu'
};

const PA_TITLES = [
  ['pa-tropar', 'Пасха · тропарь и кондак'],
  ['pa-chasy', 'Часы Святой Пасхи'],
  ['pa-kanon', 'Пасхальный канон, творение Иоанна Дамаскина'],
  ['pa-pesnopeniya', 'Пасхальные песнопения'],
  ['pa-zlatoust', 'Огласительное слово на Святую Пасху (свт. Иоанн Златоуст)']
];

function findArray(js, marker) {
  const i = js.indexOf(marker);
  if (i < 0) throw new Error('[pascha] не найден маркер ' + marker);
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
  throw new Error('[pascha] не удалось разобрать массив');
}

function replaceOnce(js, from, to, tag) {
  if (js.includes(to)) return js;
  const i = js.indexOf(from);
  if (i < 0) throw new Error('[pascha] не найдено: ' + tag);
  if (js.indexOf(from, i + 1) >= 0) throw new Error('[pascha] неоднозначно: ' + tag);
  return js.slice(0, i) + to + js.slice(i + from.length);
}

export function apply(js) {
  if (js.includes('"id":"pascha"')) return js;

  // 1. Папка «От Пасхи до Пятидесятницы» в BgRuleTop — после «Великого поста»
  const arr = findArray(js, 'const BgRuleTop=');
  const list = JSON.parse(js.slice(arr.start, arr.end));
  const vpIdx = list.findIndex((x) => x.id === 'velikiy-post');
  if (vpIdx < 0) throw new Error('[pascha] не найдена папка «velikiy-post»');
  list.splice(vpIdx + 1, 0, {
    id: 'pascha',
    kind: 'folder',
    ic: SVG.folder,
    lbl: 'От Пасхи до Пятидесятницы',
    items: PA_ITEMS.map(({ id, ic, lbl }) => ({ id, kind: 'action', ic, lbl }))
  });
  js = js.slice(0, arr.start) + JSON.stringify(list) + js.slice(arr.end);

  // 2. HTML-константы (календарь и пояснения) — перед BgRuleIcon
  const htmlConsts =
    'const PA_CALENDAR=' + JSON.stringify(PA_CALENDAR) + ';' +
    'const PA_PRAVILO=' + JSON.stringify(PA_PRAVILO) + ';' +
    'const PA_ZNACHENIE=' + JSON.stringify(PA_ZNACHENIE) + ';';
  js = replaceOnce(js, 'function BgRuleIcon({', htmlConsts + 'function BgRuleIcon({', 'BgRuleIcon');

  // 3. Офлайн-текст тропаря и кондака Пасхи в BgPrayersLocal.
  // fm() ищет текст по пути из am (а не по ID), поэтому ключ — путь с якорем.
  js = replaceOnce(
    js,
    'BgPrayersLocal={',
    'BgPrayersLocal={' + JSON.stringify(PA_AM['pa-tropar']) + ':' + JSON.stringify(PA_TROPAR) + ',',
    'BgPrayersLocal'
  );

  // 4. Ветки обработчика кликов BgRulePage
  const branchAnchor = 'b==="vp-liturgii"?r("Литургии Великого поста",VP_LITURGII,null):';
  js = replaceOnce(
    js,
    branchAnchor,
    branchAnchor +
      'b==="pascha"?u(b):' +
      'b==="pa-calendar"?r("От Пасхи до Пятидесятницы · календарь 2027–2030",PA_CALENDAR,null):' +
      'b==="pa-pravilo"?r("Молитвенное правило в пасхальные дни",PA_PRAVILO,null):' +
      'b==="pa-znachenie"?r("О Светлой седмице и Пятидесятнице",PA_ZNACHENIE,null):',
    'onContent branches'
  );
  const prayerAnchor =
    'b==="vp-k5"?v(b):null}';
  js = replaceOnce(
    js,
    prayerAnchor,
    'b==="vp-k5"||' +
      Object.keys(PA_AM).map((k) => 'b===' + JSON.stringify(k)).join('||') +
      '?v(b):null}',
    'prayer modal branch'
  );

  // 5. Пути на азбуке (am)
  const amAnchor = 'seraphim:"/molitvoslov/molitvennoe-pravilo-prp-serafima-sarovskogo.html",';
  js = replaceOnce(
    js,
    amAnchor,
    amAnchor + Object.entries(PA_AM).map(([k, v]) => JSON.stringify(k) + ':' + JSON.stringify(v)).join(',') + ',',
    'am'
  );

  // 6. Заголовки окон (jm)
  const jmAnchor = '["seraphim","Серафима Саровского"],';
  js = replaceOnce(
    js,
    jmAnchor,
    jmAnchor + PA_TITLES.map(([k, v]) => JSON.stringify([k, v])).join(',') + ',',
    'jm'
  );

  return js;
}
