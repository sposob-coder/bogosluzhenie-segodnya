/**
 * Патч правок страницы «Чти» (задача от 25.12.2026).
 *
 * 1. Правило «Чти» (см. PROJECT_RULES.md): нижний ряд прижат к нижнему краю
 *    экрана телефона (удобно нажимать большим пальцем) и ЗАКРЕПЛЁН за тремя
 *    значками в порядке: Настройки → Помянник → Молитвенное правило.
 *    Все остальные (в том числе новые) значки размещаются в сетке выше
 *    нижнего ряда и не могут его сдвинуть или изменить.
 *    Ключ localStorage переименован, чтобы старый сохранённый порядок не
 *    перебивал новую раскладку.
 * 2. Свайпы: со страницы «Чти» свайп на «Календарь» остаётся, но не срабатывает
 *    при открытых окнах и раскрытых группах. Свайп больше не закрывает открытые
 *    тексты — только крестик. Клик по затемнению тоже не срабатывает после
 *    свайпа.
 * 3. Возврат в родительскую папку: стек открытых папок вместо одной переменной.
 *    Закрытие вложенной группы возвращает в родительскую, а не на «Чти».
 *
 * Идемпотентен: повторный запуск ничего не меняет.
 */

const MARKER = '/*NAV82_CHTI_FIXES*/';

// --- 1. Порядок иконок -----------------------------------------------------
const ORDER_FROM =
  'const BgRuleDefaultOrder=["svc-group","reading","prayer","velikiy-post","tropary","pomian","settings"];';
const ORDER_TO =
  'const BgRuleDefaultOrder=["velikiy-post","pascha","oktoih","tropary","reading","svc-group","settings","pomian","prayer"];';

const LS_KEY_FROM = 'bogosluzheniya_rule_order';
const LS_KEY_TO = 'bogosluzheniya_rule_order_v2';

// --- 1b. Закреплённый нижний ряд из трёх значков ---------------------------
const DESK_RENDER_FROM =
  'return o.jsxs(o.Fragment,{children:[o.jsxs("div",{className:"rule-desk",children:[o.jsxs("div",{className:"rule-desk-grid",children:[m.map(b=>o.jsx(BgRuleIcon,{item:b,dragging:k===b.id,onDown:w},b.id))]})]})';

const DESK_RENDER_TO =
  'const __bgBottom=["settings","pomian","prayer"],__bgRest=m.filter(b=>!__bgBottom.includes(b.id)),__bgFoot=__bgBottom.map(A=>m.find(b=>b.id===A)).filter(Boolean);' +
  'return o.jsxs(o.Fragment,{children:[o.jsxs("div",{className:"rule-desk",children:[' +
  'o.jsxs("div",{className:"rule-desk-grid rule-desk-rest",children:[__bgRest.map(b=>o.jsx(BgRuleIcon,{item:b,dragging:k===b.id,onDown:w},b.id))]}),' +
  'o.jsxs("div",{className:"rule-desk-grid rule-desk-bottom",children:[__bgFoot.map(b=>o.jsx(BgRuleIcon,{item:b,onDown:(A,F,G)=>{G&&I(F)}},b.id))]})' +
  ']})';

// --- 2. Свайпы -------------------------------------------------------------
const SWIPE_RESET_FROM = 'K=_>=window.innerWidth/2?"right":"left",V=!1}';
const SWIPE_RESET_TO = 'K=_>=window.innerWidth/2?"right":"left",V=!1,window.__bgSwipe=!1}';

const SWIPE_END_FROM =
  'y0=F;_=null,F=null;let X=null;';
const SWIPE_END_TO =
  'y0=F;_=null,F=null;let X=null;if(Math.abs(ae)>40||Math.abs(ef)>40){window.__bgSwipe=!0;setTimeout(()=>{window.__bgSwipe=!1},500)}if(document.querySelector(".modal-panel,.popup"))return;';

// Клик по затемнению папки после свайпа не должен закрывать её.
// onMouseDown убираем: он срабатывает раньше свайпа и закрывал группу.
const BACKDROP_FROM =
  'onMouseDown:b=>{b.target===b.currentTarget&&u(null)},onClick:b=>{b.target===b.currentTarget&&u(null)}';
const BACKDROP_TO =
  'onClick:b=>{b.target===b.currentTarget&&!window.__bgSwipe&&u(null)}';

// Свайп внутри окна больше не нажимает крестик
const SWIPE_MODAL_LISTENERS =
  'x.addEventListener("touchstart",st,{passive:!0}),x.addEventListener("touchend",en,{passive:!0}),x.addEventListener("pointerdown",st),x.addEventListener("pointerup",en)';
const SWIPE_MODAL_REMOVED = '/*NAV82_CHTI_NOSWIPE*/';

// --- 3. Стек папок ---------------------------------------------------------
const STATE_FROM =
  'function BgRulePage({data:e,date:dt,onBible:t,onPsalter:n,onContent:r,onPomian:l,onSettings:i,onService:onSvc,fontSizePx:s}){const[a,u]=S.useState(null),';
const STATE_TO =
  'function BgRulePage({data:e,date:dt,onBible:t,onPsalter:n,onContent:r,onPomian:l,onSettings:i,onService:onSvc,fontSizePx:s}){const[__bgSt,__bgSetSt]=S.useState([]),a=__bgSt.length?__bgSt[__bgSt.length-1]:null,u=__bgN=>{__bgSetSt(__bgP=>{if(__bgN===null)return __bgP.slice(0,-1);if(__bgP[__bgP.length-1]===__bgN)return __bgP;return __bgP.concat([__bgN])})},';

// Действие внутри папки больше не закрывает её: закрытие текста вернёт в группу.
const ONDOWN_FROM = 'b.kind==="folder"?u(F):(u(null),I(F))';
const ONDOWN_TO = 'b.kind==="folder"?u(F):I(F)';

// --- 3b. Короткий тап не «проваливается» в соседнюю иконку ----------------
// Причина: onPointerDown активировал иконку до завершения тапа, папка
// раскрывалась под пальцем (анимация .bgSheetUp), и pointerup/click приходили
// уже на следующую иконку. Теперь pointerdown только отслеживает свайп/перестановку,
// а активация остаётся на click (см. onClick в BgRuleIcon).
const ICON_DOWN_FROM = 'onPointerDown:i=>n(i,e.id),onClick:i=>{window.__bgDragMoved||n(i,e.id,!0)}';
const ICON_DOWN_TO = 'onPointerDown:i=>n(i,e.id,!1),onClick:i=>{window.__bgDragMoved||n(i,e.id,!0)}';

// --- 3c. Иконки внутри папки тоже активируются по click, а не по pointerdown --
// В панели папки onDown свой и раньше сразу открывал канон/раздел на pointerdown:
// панель перестраивалась под пальцем, pointerup/click попадал уже на соседнюю
// иконку (например, вместо «Великого канона» открывался канон Андрея Критского).
const FOLDER_DOWN_FROM =
  'onDown:(A,F,G)=>{A&&A.stopPropagation&&A.stopPropagation(),b.kind==="folder"?u(F):I(F)}';
const FOLDER_DOWN_TO =
  'onDown:(A,F,G)=>{A&&A.stopPropagation&&A.stopPropagation(),G&&(b.kind==="folder"?u(F):I(F))}';

// --- 4. «Тропарь дня» свёрнут, как и остальные блоки -----------------------
const TROPARY_FROM =
  'b==="tropary"?r("Тропарь дня",BgOpenFirst((e&&e.troparyHtml)||"<p>Нет данных</p>"),null):';
const TROPARY_TO =
  'b==="tropary"?r("Тропарь дня",(e&&e.troparyHtml)||"<p>Нет данных</p>",null):';

function replaceOnce(js, from, to, tag) {
  if (js.includes(to)) return js; // уже применено
  const i = js.indexOf(from);
  if (i < 0) throw new Error('[chti-fixes] не найден фрагмент: ' + tag);
  if (js.indexOf(from, i + 1) >= 0) throw new Error('[chti-fixes] фрагмент неоднозначен: ' + tag);
  return js.slice(0, i) + to + js.slice(i + from.length);
}

export function apply(js) {
  if (js.includes(MARKER)) return js;

  // 1. Порядок и ключ localStorage
  js = replaceOnce(js, ORDER_FROM, ORDER_TO, 'BgRuleDefaultOrder');
  const lsCount = js.split(LS_KEY_FROM).length - 1;
  if (lsCount !== 2) throw new Error('[chti-fixes] ключ localStorage найден ' + lsCount + ' раз');
  js = js.split(LS_KEY_FROM).join(LS_KEY_TO);

  // 1b. Нижний ряд из трёх значков, прижатый к низу экрана
  js = replaceOnce(js, DESK_RENDER_FROM, DESK_RENDER_TO, 'рендер сетки «Чти»');

  // 2. Свайпы
  js = replaceOnce(js, SWIPE_RESET_FROM, SWIPE_RESET_TO, 'сброс свайпа');
  js = replaceOnce(js, SWIPE_END_FROM, SWIPE_END_TO, 'окончание свайпа');
  js = replaceOnce(js, BACKDROP_FROM, BACKDROP_TO, 'клик по затемнению');
  js = replaceOnce(js, SWIPE_MODAL_LISTENERS, SWIPE_MODAL_REMOVED, 'свайп в окнах');

  // 3. Стек папок
  js = replaceOnce(js, STATE_FROM, STATE_TO, 'состояние BgRulePage');
  js = replaceOnce(js, ONDOWN_FROM, ONDOWN_TO, 'onDown действия');

  // 3b. Активация иконки по click, а не по pointerdown
  js = replaceOnce(js, ICON_DOWN_FROM, ICON_DOWN_TO, 'тап по иконке');

  // 3c. Иконки внутри папки — тоже по click
  js = replaceOnce(js, FOLDER_DOWN_FROM, FOLDER_DOWN_TO, 'тап по иконке в папке');

  // 4. «Тропарь дня» открывается свёрнутым
  js = replaceOnce(js, TROPARY_FROM, TROPARY_TO, 'свёрнутый тропарь дня');

  // маркер
  js = replaceOnce(js, 'function BgRulePage({', MARKER + 'function BgRulePage({', 'маркер');

  return js;
}
