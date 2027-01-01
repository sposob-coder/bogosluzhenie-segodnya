/**
 * Патч «Триодь цветная (церковнославянский)» — одна папка в «Пасхальном периоде»:
 *   «Триодь цветная (церковнослав.)» — 8 седмиц по Пасхе, 56 служб.
 * Структура как у постной Триоди: плитка → списки седмиц → службы текстом;
 * в конце службы — стрелка «следующая служба» с названием из оглавления.
 * Тексты служб грузятся по требованию с azbyka.ru (веб — через /azbyka/ прокси,
 * APK — напрямую через CapacitorHttp) и показываются только текстом.
 * Идемпотентен: повторный запуск ничего не меняет.
 */

// Светлая седмица (sluzhby-svetloj-sedmitsy)
const TRIOD_C_T1 = [
  "Понедельник",
  "Вторник",
  "Среда",
  "Четверг",
  "Пятница",
  "Суббота",
];

// 2-я седмица по Пасхе (sluzhby-vtoroj-sedmitsy-po-pashe)
const TRIOD_C_T2 = [
  "Неде́ля Антипа́схи",
  "Понедельник",
  "Вторник",
  "Среда",
  "Четверг",
  "Пятница",
  "Суббота",
];

// 3-я седмица по Пасхе (sluzhby-tretej-sedmitsy-po-pashe)
const TRIOD_C_T3 = [
  "Воскресенье",
  "Понедельник",
  "Вторник",
  "Среда",
  "Четверг",
  "Пятница",
  "Суббота",
];

// 4-я седмица по Пасхе (sluzhby-chetvertoj-sedmitsy-po-pashe)
const TRIOD_C_T4 = [
  "Воскресенье (Неделя четвертая)",
  "Понедельник",
  "Вторник",
  "Среда",
  "Четверг",
  "Пятница",
  "Суббота",
];

// 5-я седмица по Пасхе (sluzhby-pjatoj-sedmitsy-po-pashe)
const TRIOD_C_T5 = [
  "Воскресенье (Неделя пятая)",
  "Понедельник",
  "Вторник",
  "Среда",
  "Четверг",
  "Пятница",
  "Суббота",
];

// 6-я седмица по Пасхе (sluzhby-shestoj-sedmitsy-po-pashe)
const TRIOD_C_T6 = [
  "Воскресенье (Неделя шестая), о слепо́м",
  "Понедельник",
  "Вторник",
  "Среда",
  "Четверг. Вознесе́ние Госпо́дне",
  "Пятница",
  "Суббота",
];

// 7-я седмица по Пасхе (sluzhby-sedmoj-sedmitsy-po-pashe)
const TRIOD_C_T7 = [
  "Воскресенье (Неделя седьмая, святы́х, богоно́сных оте́ц, и́же в Нике́и)",
  "Понедельник",
  "Вторник",
  "Среда",
  "Четверг",
  "Пятница",
  "Суббота",
];

// 8-я седмица по Пасхе (sluzhby-vosmoj-sedmitsy-po-pashe)
const TRIOD_C_T8 = [
  "Воскресенье (Неделя восьмая Святы́я Пентико́стии)",
  "Понедельник",
  "Вторник",
  "Среда",
  "Четверг",
  "Пятница",
  "Суббота",
  "Воскресенье (Неделя всех святых)",
];

const TRIOD_C_G = [
  "Светлая седмица",
  "2-я седмица по Пасхе",
  "3-я седмица по Пасхе",
  "4-я седмица по Пасхе",
  "5-я седмица по Пасхе",
  "6-я седмица по Пасхе",
  "7-я седмица по Пасхе",
  "8-я седмица по Пасхе",
];

const TRIOD_C_SLUGS = [
  "sluzhby-svetloj-sedmitsy",
  "sluzhby-vtoroj-sedmitsy-po-pashe",
  "sluzhby-tretej-sedmitsy-po-pashe",
  "sluzhby-chetvertoj-sedmitsy-po-pashe",
  "sluzhby-pjatoj-sedmitsy-po-pashe",
  "sluzhby-shestoj-sedmitsy-po-pashe",
  "sluzhby-sedmoj-sedmitsy-po-pashe",
  "sluzhby-vosmoj-sedmitsy-po-pashe",
];

// Панель «Триодь цветная»: 8 папок-седмиц со списками служб.
function triodCGroups() {
  const arrs = [TRIOD_C_T1, TRIOD_C_T2, TRIOD_C_T3, TRIOD_C_T4, TRIOD_C_T5, TRIOD_C_T6, TRIOD_C_T7, TRIOD_C_T8];
  return TRIOD_C_G.map((g, k) => {
    const items = [];
    for (let n = 0; n < arrs[k].length; n++) {
      if (!arrs[k][n]) continue;
      items.push({ id: 'pc-t1-' + (k + 1) + '-' + (n + 1), kind: 'action', ic: '@@TRIOD_IC@@', lbl: arrs[k][n] });
    }
    return { id: 'pc-g' + (k + 1), kind: 'folder', ic: '', lbl: g, items: items };
  });
}

const TRIOD_C_TILE = {
  id: 'pc-t1',
  kind: 'folder',
  ic: '@@TRIOD_IC@@',
  lbl: 'Триодь цветная (церковнослав.)',
  items: triodCGroups(),
};

// Пути служб в am — маркеры «triod-c/<slug>/<номер главы>»:
// fm() соберёт полный путь azbyka сам (см. шаг 7).
const TRIOD_C_AM =
  '"pc-t1-1-1":"triod-c/sluzhby-svetloj-sedmitsy/1","pc-t1-1-2":"triod-c/sluzhby-svetloj-sedmitsy/2","pc-t1-1-3":"triod-c/sluzhby-svetloj-sedmitsy/3","pc-t1-1-4":"triod-c/sluzhby-svetloj-sedmitsy/4","pc-t1-1-5":"triod-c/sluzhby-svetloj-sedmitsy/5","pc-t1-1-6":"triod-c/sluzhby-svetloj-sedmitsy/6",' +
  '"pc-t1-2-1":"triod-c/sluzhby-vtoroj-sedmitsy-po-pashe/1","pc-t1-2-2":"triod-c/sluzhby-vtoroj-sedmitsy-po-pashe/2","pc-t1-2-3":"triod-c/sluzhby-vtoroj-sedmitsy-po-pashe/3","pc-t1-2-4":"triod-c/sluzhby-vtoroj-sedmitsy-po-pashe/4","pc-t1-2-5":"triod-c/sluzhby-vtoroj-sedmitsy-po-pashe/5","pc-t1-2-6":"triod-c/sluzhby-vtoroj-sedmitsy-po-pashe/6",' +
  '"pc-t1-2-7":"triod-c/sluzhby-vtoroj-sedmitsy-po-pashe/7","pc-t1-3-1":"triod-c/sluzhby-tretej-sedmitsy-po-pashe/1","pc-t1-3-2":"triod-c/sluzhby-tretej-sedmitsy-po-pashe/2","pc-t1-3-3":"triod-c/sluzhby-tretej-sedmitsy-po-pashe/3","pc-t1-3-4":"triod-c/sluzhby-tretej-sedmitsy-po-pashe/4","pc-t1-3-5":"triod-c/sluzhby-tretej-sedmitsy-po-pashe/5",' +
  '"pc-t1-3-6":"triod-c/sluzhby-tretej-sedmitsy-po-pashe/6","pc-t1-3-7":"triod-c/sluzhby-tretej-sedmitsy-po-pashe/7","pc-t1-4-1":"triod-c/sluzhby-chetvertoj-sedmitsy-po-pashe/1","pc-t1-4-2":"triod-c/sluzhby-chetvertoj-sedmitsy-po-pashe/2","pc-t1-4-3":"triod-c/sluzhby-chetvertoj-sedmitsy-po-pashe/3","pc-t1-4-4":"triod-c/sluzhby-chetvertoj-sedmitsy-po-pashe/4",' +
  '"pc-t1-4-5":"triod-c/sluzhby-chetvertoj-sedmitsy-po-pashe/5","pc-t1-4-6":"triod-c/sluzhby-chetvertoj-sedmitsy-po-pashe/6","pc-t1-4-7":"triod-c/sluzhby-chetvertoj-sedmitsy-po-pashe/7","pc-t1-5-1":"triod-c/sluzhby-pjatoj-sedmitsy-po-pashe/1","pc-t1-5-2":"triod-c/sluzhby-pjatoj-sedmitsy-po-pashe/2","pc-t1-5-3":"triod-c/sluzhby-pjatoj-sedmitsy-po-pashe/3",' +
  '"pc-t1-5-4":"triod-c/sluzhby-pjatoj-sedmitsy-po-pashe/4","pc-t1-5-5":"triod-c/sluzhby-pjatoj-sedmitsy-po-pashe/5","pc-t1-5-6":"triod-c/sluzhby-pjatoj-sedmitsy-po-pashe/6","pc-t1-5-7":"triod-c/sluzhby-pjatoj-sedmitsy-po-pashe/7","pc-t1-6-1":"triod-c/sluzhby-shestoj-sedmitsy-po-pashe/1","pc-t1-6-2":"triod-c/sluzhby-shestoj-sedmitsy-po-pashe/2",' +
  '"pc-t1-6-3":"triod-c/sluzhby-shestoj-sedmitsy-po-pashe/3","pc-t1-6-4":"triod-c/sluzhby-shestoj-sedmitsy-po-pashe/4","pc-t1-6-5":"triod-c/sluzhby-shestoj-sedmitsy-po-pashe/5","pc-t1-6-6":"triod-c/sluzhby-shestoj-sedmitsy-po-pashe/6","pc-t1-6-7":"triod-c/sluzhby-shestoj-sedmitsy-po-pashe/7","pc-t1-7-1":"triod-c/sluzhby-sedmoj-sedmitsy-po-pashe/1",' +
  '"pc-t1-7-2":"triod-c/sluzhby-sedmoj-sedmitsy-po-pashe/2","pc-t1-7-3":"triod-c/sluzhby-sedmoj-sedmitsy-po-pashe/3","pc-t1-7-4":"triod-c/sluzhby-sedmoj-sedmitsy-po-pashe/4","pc-t1-7-5":"triod-c/sluzhby-sedmoj-sedmitsy-po-pashe/5","pc-t1-7-6":"triod-c/sluzhby-sedmoj-sedmitsy-po-pashe/6","pc-t1-7-7":"triod-c/sluzhby-sedmoj-sedmitsy-po-pashe/7",' +
  '"pc-t1-8-1":"triod-c/sluzhby-vosmoj-sedmitsy-po-pashe/1","pc-t1-8-2":"triod-c/sluzhby-vosmoj-sedmitsy-po-pashe/2","pc-t1-8-3":"triod-c/sluzhby-vosmoj-sedmitsy-po-pashe/3","pc-t1-8-4":"triod-c/sluzhby-vosmoj-sedmitsy-po-pashe/4","pc-t1-8-5":"triod-c/sluzhby-vosmoj-sedmitsy-po-pashe/5","pc-t1-8-6":"triod-c/sluzhby-vosmoj-sedmitsy-po-pashe/6",' +
  '"pc-t1-8-7":"triod-c/sluzhby-vosmoj-sedmitsy-po-pashe/7","pc-t1-8-8":"triod-c/sluzhby-vosmoj-sedmitsy-po-pashe/8"';

// Заголовки окон молитвенной модалки (jm).
const TRIOD_C_JM = (() => {
  const o = [];
  const arrs = [TRIOD_C_T1, TRIOD_C_T2, TRIOD_C_T3, TRIOD_C_T4, TRIOD_C_T5, TRIOD_C_T6, TRIOD_C_T7, TRIOD_C_T8];
  for (let k = 0; k < arrs.length; k++) {
    for (let n = 0; n < arrs[k].length; n++) {
      if (!arrs[k][n]) continue;
      o.push('["pc-t1-' + (k + 1) + '-' + (n + 1) + '",' + JSON.stringify(arrs[k][n]) + ']');
    }
  }
  return o.join(',');
})();

/** Блок-стрелка «следующая служба» в конце службы цветной Триоди. */
function BgTriodNextC(e) {
  const k = TRIOD_C_SLUGS.indexOf(e.slice(8, e.lastIndexOf('/'))) + 1;
  if (k <= 0) return '';
  const m = +e.slice(e.lastIndexOf('/') + 1);
  for (let j = 1; j <= 3; j++) {
    const nid = 'pc-t1-' + k + '-' + (m + j);
    const el = document.querySelector('[data-rule-id="' + nid + '"]');
    if (el) {
      const t = el.querySelector('.rule-lbl');
      return '<div class="bg-triod-nav" data-next="' + nid + '"><span class="bg-triod-arrow">→</span>' + (t ? t.textContent : '') + '</div>';
    }
  }
  return '';
}

/** Очистка страницы главы цветной Триоди: номер главы — в конце маркера
 * «triod-c/<slug>/<N>», поэтому передаём BgTriodClean нормализованный маркер
 * «triod-x/<N>» (она берёт номер из e.slice(8)). */
function BgTriodCleanC(e, __html) {
  const k = e.lastIndexOf('/');
  return BgTriodClean('triod-x/' + e.slice(k + 1), __html);
}

/** Заменить ровно одно вхождение from на to или упасть с ошибкой. */
function triodCOnce(js, from, to, tag) {
  if (js.includes(to)) return js;
  const i = js.indexOf(from);
  if (i < 0) throw new Error('[triod-tsvetnaya] не найдено: ' + tag);
  if (js.indexOf(from, i + 1) >= 0) throw new Error('[triod-tsvetnaya] неоднозначно: ' + tag);
  return js.slice(0, i) + to + js.slice(i + from.length);
}

export function apply(js) {
  if (js.includes('"id":"pc-t1"')) return js;

  // 0. Список slug'ов книг цветной Триоди — BgTriodNextC восстанавливает
  //    номер седмицы по slug из маркера «triod-c/<slug>/<N>».
  js = triodCOnce(
    js,
    'const BgRuleTop=',
    'const TRIOD_C_SLUGS=' + JSON.stringify(TRIOD_C_SLUGS) + ';const BgRuleTop=',
    'TRIOD_C_SLUGS'
  );

  // 1. Плитка «Триодь цветная (церковнослав.)» — в конец списка «Пасхального периода»
  const oi = js.indexOf(']},{"id":"oktoih"');
  if (oi < 0) throw new Error('[triod-tsvetnaya] не найдена папка «oktoih»');
  const ins = JSON.stringify(TRIOD_C_TILE).replace(/"ic":"@@TRIOD_IC@@"/g, '"ic":TRIOD_SVC_IC');
  js = js.slice(0, oi) + ',' + ins + js.slice(oi);

  // 2. Поиск по четырём уровням вложенности (ряд → Триодь цветная → седмица → служба)
  js = triodCOnce(
    js,
    '||BgRuleTop.reduce((acc,b)=>acc.concat(...(b.items||[]).map(x=>(x.items||[]).flatMap(z=>z.items||[]))),[]).find(b=>b.id===a));',
    '||BgRuleTop.reduce((acc,b)=>acc.concat(...(b.items||[]).map(x=>(x.items||[]).flatMap(z=>z.items||[]))),[]).find(b=>b.id===a)||BgRuleTop.reduce((acc,b)=>acc.concat(...(b.items||[]).map(x=>(x.items||[]).flatMap(z=>(z.items||[]).flatMap(w=>w.items||[])))),[]).find(b=>b.id===a));',
    'lookup 4 уровень'
  );

  // 3. Папки цветной Триоди открываются как вложенные папки
  js = triodCOnce(
    js,
    'b==="pascha"?u(b):',
    '(b==="pc-t1"||/^pc-g\\d$/.test(b))?u(b):b==="pascha"?u(b):',
    'folder branch color'
  );

  // 4. Службы цветной Триоди открываются молитвенной модалкой
  js = triodCOnce(js, '?v(b):null}', '||/^pc-t1-\\d+-\\d+$/.test(b)?v(b):null}', 'prayer branch color');

  // 5. Пути служб (am)
  js = triodCOnce(
    js,
    'seraphim:"/molitvoslov/molitvennoe-pravilo-prp-serafima-sarovskogo.html",',
    'seraphim:"/molitvoslov/molitvennoe-pravilo-prp-serafima-sarovskogo.html",' + TRIOD_C_AM + ',',
    'am color'
  );

  // 6. Заголовки окон (jm)
  js = triodCOnce(
    js,
    '["seraphim","Серафима Саровского"],',
    '["seraphim","Серафима Саровского"],' + TRIOD_C_JM + ',',
    'jm color'
  );

  // 7. Загрузка страниц глав: только текст, без навигации azbyka.
  const fmAnchor = 'async function fm(e){';
  js = triodCOnce(
    js,
    fmAnchor,
    BgTriodCleanC.toString() +
      ';' +
      BgTriodNextC.toString() +
      ';' +
      fmAnchor +
      'if(/^triod-c\\//.test(e)){return BgTriodCleanC(e,await Dd(Ot.isNativePlatform()?`${Vl}/otechnik/Pravoslavnoe_Bogosluzhenie/${e.slice(8)}`:`${Rd}/otechnik/Pravoslavnoe_Bogosluzhenie/${e.slice(8)}`))+BgTriodNextC(e)}',
    'fm triod-c'
  );

  return js;
}
