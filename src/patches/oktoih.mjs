/**
 * Патч «Октоих»: папка `oktoih` на странице «Чти» с восемью гласами.
 * Тропарь и кондак воскресные каждого гласа встроены в BgPrayersLocal,
 * поэтому раздел работает без интернета и без ссылок.
 * Идемпотентен: повторный запуск ничего не меняет.
 */

import { OK_GLASY } from './oktoih-data.mjs';
import { OK_STIHIRY } from './oktoih-stihiry-data.mjs';

const OK_FOLDER_IC =
  '<svg viewBox="0 0 32 32" width="44" height="44" aria-hidden="true">' +
  '<circle cx="16" cy="16" r="10.5" fill="#fdf6e3" stroke="#c9a227" stroke-width="1.5"/>' +
  '<path d="M16 4.5v4M16 23.5v4M4.5 16h4M23.5 16h4M8 8l2.8 2.8M21.2 21.2L24 24M24 8l-2.8 2.8M10.8 21.2L8 24" stroke="#f0b429" stroke-width="1.5" stroke-linecap="round"/>' +
  '<path d="M16 11v10M12.5 14.5h7" stroke="#c47b2a" stroke-width="1.8" stroke-linecap="round"/></svg>';

export function glasIcon(n) {
  return (
    '<svg viewBox="0 0 32 32" width="44" height="44" aria-hidden="true">' +
    '<path d="M5 9.5c3.6-1.4 7-1.4 11 1.2 4-2.6 7.4-2.6 11-1.2v15.5c-3.6-1.4-7-1.4-11 1.2-4-2.6-7.4-2.6-11-1.2z" fill="#fdf6e3" stroke="#c9a227" stroke-width="1.5" stroke-linejoin="round"/>' +
    '<path d="M16 10.7v15.5" stroke="#c47b2a" stroke-width="1.2"/>' +
    '<text x="10.5" y="20.5" text-anchor="middle" font-family="Georgia,serif" font-size="10" font-weight="700" fill="#5a6aa8">' + n + '</text>' +
    '<path d="M21.5 14h3.5M21.5 17.5h3.5M21.5 21h2.5" stroke="#f0b429" stroke-width="1.2" stroke-linecap="round"/></svg>'
  );
}

const OK_IDS = Array.from({ length: 8 }, (_, i) => 'ok-g' + (i + 1));
const OK_TIME_ID = 'ok-time';
const OK_TIME_ICON =
  '<svg viewBox="0 0 32 32" width="44" height="44" aria-hidden="true">' +
  '<rect x="6" y="8" width="20" height="18" rx="2" fill="#fdf6e3" stroke="#c9a227" stroke-width="1.6"/>' +
  '<path d="M6 13h20" stroke="#c9a227" stroke-width="1.6"/>' +
  '<path d="M11 6.4v4M21 6.4v4" stroke="#c47b2a" stroke-width="1.8" stroke-linecap="round"/>' +
  '<path d="M16 16v7M13.5 19h5" stroke="#5a6aa8" stroke-width="1.6" stroke-linecap="round"/></svg>';
const OK_TIME_HTML =
  '<div class="lent-cal">' +
  '<p class="bg-note">Октоих поётся от Недели Фоминой (Антипасхи) до субботы перед Неделей о мытаре и фарисее, когда начинается пение Триоди постной.</p>' +
  '<details class="lent-year"><summary>2027</summary>' +
  '<div class="lent-row key"><span class="lent-date">09.05.2027 вс</span><span class="lent-ev">Неделя Фомина (Антипасха). Начало пения Октоиха</span></div>' +
  '<div class="lent-row"><span class="lent-date">05.02.2028 сб</span><span class="lent-ev">Суббота перед Неделей о мытаре и фарисее. Окончание пения Октоиха</span></div>' +
  '<p class="bg-note">Период: от Пасхи 2027 г. (Неделя Фомина) до приготовления к Великому посту 2028 г.</p>' +
  '</details>' +
  '<details class="lent-year"><summary>2028</summary>' +
  '<div class="lent-row key"><span class="lent-date">23.04.2028 вс</span><span class="lent-ev">Неделя Фомина (Антипасха). Начало пения Октоиха</span></div>' +
  '<div class="lent-row"><span class="lent-date">27.01.2029 сб</span><span class="lent-ev">Суббота перед Неделей о мытаре и фарисее. Окончание пения Октоиха</span></div>' +
  '<p class="bg-note">Период: от Пасхи 2028 г. (Неделя Фомина) до приготовления к Великому посту 2029 г.</p>' +
  '</details>' +
  '<details class="lent-year"><summary>2029</summary>' +
  '<div class="lent-row key"><span class="lent-date">15.04.2029 вс</span><span class="lent-ev">Неделя Фомина (Антипасха). Начало пения Октоиха</span></div>' +
  '<div class="lent-row"><span class="lent-date">16.02.2030 сб</span><span class="lent-ev">Суббота перед Неделей о мытаре и фарисее. Окончание пения Октоиха</span></div>' +
  '<p class="bg-note">Период: от Пасхи 2029 г. (Неделя Фомина) до приготовления к Великому посту 2030 г.</p>' +
  '</details>' +
  '<details class="lent-year"><summary>2030</summary>' +
  '<div class="lent-row key"><span class="lent-date">05.05.2030 вс</span><span class="lent-ev">Неделя Фомина (Антипасха). Начало пения Октоиха</span></div>' +
  '<div class="lent-row"><span class="lent-date">08.02.2031 сб</span><span class="lent-ev">Суббота перед Неделей о мытаре и фарисее. Окончание пения Октоиха</span></div>' +
  '<p class="bg-note">Период: от Пасхи 2030 г. (Неделя Фомина) до приготовления к Великому посту 2031 г.</p>' +
  '</details>' +
  '</div>';

const OK_ITEMS = [
  { id: OK_TIME_ID, kind: 'action', ic: OK_TIME_ICON, lbl: 'Время пения Октоиха' },
  ...OK_IDS.map((id, i) => ({
    id,
    kind: 'action',
    ic: glasIcon(i + 1),
    lbl: (i + 1) + '-й глас'
  }))
];

const OK_AM = Object.fromEntries(
  OK_IDS.map((id, i) => [id, '/molitvoslov/tropari-i-kondaki-voskresnye-vosmi-glasov.html#n' + (i + 1)])
);
const OK_TITLES = OK_IDS.map((id, i) => [id, 'Октоих · ' + (i + 1) + '-й глас (стихира, тропарь и кондак воскресные)']);

/** Три напева осмогласия на каждый глас (тропарный, стихирный, на Господи воззвах).
 *  После всех трёх аудио показывается текст соответствующей стихиры воскресной. */
const OK_CHANTS = [
  ['tropar', 'Тропарный напев'],
  ['stihir', 'Стихирный напев'],
  ['vozvah', 'На Господи воззвах'],
];
const OK_AUDIO = Object.fromEntries(
  OK_IDS.map((id, i) => [
    id,
    OK_CHANTS.map(([kind, caption]) => ({
      src: '/assets/audio/' + id + '-' + kind + '.mp3',
      caption,
      ...(kind === 'stihir' ? { title: 'Стихира воскресная, глас ' + (i + 1), text: OK_STIHIRY[i] } : {}),
    })),
  ])
);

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

  // 1. Папка «Октоих» в BgRuleTop — после «Пасхального периода»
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

  // 2b. Константы календаря «Время пения Октоиха» и аудио трёх напевов
  js = replaceOnce(
    js,
    'function BgRuleIcon({',
    'const OK_TIME_HTML=' + JSON.stringify(OK_TIME_HTML) +
      ';const BgOkAudio=' + JSON.stringify(OK_AUDIO) + ';function BgRuleIcon({',
    'OK_TIME_HTML const'
  );

  // 2c. Показывать в окне гласа сначала три аудионапева, затем текст стихиры
  //     воскресной, а ниже — текст тропаря и кондака
  js = replaceOnce(
    js,
    'BgAudioMeta[e]||BgSingleAudio[e]?o.jsx(BgAudioPlayer,{kind:e}):null',
    'BgOkAudio[e]?o.jsxs("div",{className:"rule-audio ok-audio",children:[BgOkAudio[e].map(t=>o.jsxs("div",{className:"ok-audio-track",children:[o.jsx("p",{className:"ok-audio-title",children:t.caption}),o.jsx("audio",{src:t.src,controls:!0,preload:"metadata",playsInline:!0})]})),BgOkAudio[e].filter(t=>t.text).map(t=>o.jsxs("div",{className:"ok-stihira",children:[o.jsx("p",{className:"ok-stihira-title",children:t.title}),o.jsx("p",{className:"ok-stihira-text",children:t.text})]}))]}):BgAudioMeta[e]||BgSingleAudio[e]?o.jsx(BgAudioPlayer,{kind:e}):null',
    'oktoih audio player'
  );

  // 3. Открытие папки, календаря и ветки молитв в обработчике кликов BgRulePage
  js = replaceOnce(js, 'b==="pascha"?u(b):', 'b==="pascha"?u(b):b==="oktoih"?u(b):', 'folder branch');
  js = replaceOnce(
    js,
    'b==="pa-calendar"?r("Пасхальный период · календарь 2027–2030",PA_CALENDAR,null):',
    'b==="pa-calendar"?r("Пасхальный период · календарь 2027–2030",PA_CALENDAR,null):b==="ok-time"?r("Время пения Октоиха",OK_TIME_HTML,null):',
    'ok time branch'
  );
  js = replaceOnce(
    js,
    'b==="pa-pesnopeniya"?v(b):null}',
    'b==="pa-pesnopeniya"||' + OK_IDS.map((k) => 'b===' + JSON.stringify(k)).join('||') + '?v(b):null}',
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
