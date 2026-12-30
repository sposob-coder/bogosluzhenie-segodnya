/**
 * Значки «Чти» закреплены (задачи 5+6 пакета 2.2.0, 30.12.2026; правка 2.2.1).
 *
 * 1. Перестановка значков отключена полностью: проп onPointerDown убран из
 *    BgRuleIcon, активация остаётся на клик. Порядок всегда заданный
 *    (верхний ряд velikiy-post → pascha → oktoih, нижний settings → pomian →
 *    → prayer, остальное в .rule-desk-rest). Сохранённый в localStorage
 *    порядок больше не читается.
 * 2. Свайп по значку больше не перехватывается: страница «Чти» прокручивается
 *    и над значками (CSS touch-action:auto).
 * 3. Подтяжка (2.2.1): при появлении страницы «Чти» страница один раз
 *    дотягивается ровно на недостающую высоту, чтобы нижний ряд был полностью
 *    виден над адресной панелью браузера (с повторной коррекцией через 350 мс
 *    на случай догрузки шрифтов/иконок). Если нижний ряд и так виден
 *    (в APK панели нет, высота совпадает), сдвиг равен нулю и страница
 *    не прокручивается.
 *
 * Идемпотентен: повторный запуск ничего не меняет.
 */

const PULL_MARKER = '/*NAV82_CHTI_PULL*/';

const ORDER_FROM =
  '[g,x]=S.useState(()=>{try{const b=JSON.parse(localStorage.getItem("bogosluzheniya_rule_order_v2")||"null");if(Array.isArray(b)&&b.length){const o=[];return b.forEach(W=>{W==="refs"?(o.push("bu"),o.push("tropary")):o.push(W)}),o}}catch{}return BgRuleDefaultOrder.slice()})';

const ORDER_TO = '[g,x]=S.useState(()=>BgRuleDefaultOrder.slice())';

const POINTER_FROM =
  'onPointerDown:i=>n(i,e.id,!1),onClick:i=>{window.__bgDragMoved||n(i,e.id,!0)}';

const POINTER_TO = 'onClick:i=>{window.__bgDragMoved||n(i,e.id,!0)}';

const PULL = `${PULL_MARKER}
(function(){
  if(window.__bgDeskPull)return;
  window.__bgDeskPull=1;
  var last=null;
  function measure(){
    var d=document.querySelector(".rule-desk");
    if(!d)return null;
    var row=d.querySelector(".rule-desk-bottom");
    if(!row)return null;
    var r=row.getBoundingClientRect();
    var y=window.pageYOffset||0;
    return Math.max(0,Math.round(y+r.bottom-window.innerHeight+10));
  }
  function pull(){
    var d=document.querySelector(".rule-desk");
    if(!d){last=null;return}
    if(d===last)return;
    last=d;
    var s=measure();
    if(s===null)return;
    window.scrollTo(0,s);
    // раскладка может догрузиться (шрифты/иконки): через миг пересчитываем точно
    setTimeout(function(){
      if(document.querySelector(".rule-desk")!==last)return;
      var s2=measure();
      if(s2!==null)window.scrollTo(0,s2);
    },350);
  }
  new MutationObserver(function(){requestAnimationFrame(pull)}).observe(document.body,{childList:!0,subtree:!0});
})();`;

export function apply(js) {
  // Замены в теле бандла (идемпотентно).
  if (js.includes(ORDER_FROM)) {
    js = js.replace(ORDER_FROM, ORDER_TO);
  } else if (!js.includes(ORDER_TO)) {
    throw new Error('[chti-lock] не найден инициализатор порядка значков');
  }

  if (js.includes(POINTER_FROM)) {
    js = js.replace(POINTER_FROM, POINTER_TO);
  } else if (!js.includes(POINTER_TO)) {
    throw new Error('[chti-lock] не найден onPointerDown у BgRuleIcon');
  }

  // Скрипт подтяжки: убираем прежнюю копию и добавляем в конец (как tropary-top).
  const i = js.indexOf(PULL_MARKER);
  if (i >= 0) js = js.slice(0, i);
  return js + PULL;
}
