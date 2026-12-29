/**
 * Меню «Молитвослов» (задача от 28.12.2026): подменю из 27 молитв собрано
 * по тематическим группам с заголовками-разделителями, а не одним списком:
 *   Обычные молитвы · Причащение · Каноны · Пасха · Великий пост · Октоих.
 * Пункты внутри групп идут в том же порядке, что и раньше; их подписи берутся
 * из прежнего массива jm, поэтому переименования не дублируются.
 * Идемпотентен: повторный запуск ничего не меняет.
 */

const MARKER = '/*NAV82_PRAYERS_GROUPS*/';

const FROM =
  'children:jm.map(([x,k])=>o.jsxs("button",{className:"menu-item menu-subitem",onClick:()=>{i(k,null,am[x]),t()},children:[o.jsx("span",{children:k}),o.jsx(Nn,{width:16,height:16})]},x))';

const TO =
  'children:(()=>{/*NAV82_PRAYERS_GROUPS*/const __g=[["Обычные молитвы",["morning","evening","seraphim"]],' +
  '["Причащение",["communion","thanksgiving"]],' +
  '["Каноны",["kanon-pokayannyj","kanon-bogorodice","kanon-angelu","kanony-all"]],' +
  '["Пасха",["pa-tropar","pa-chasy","pa-kanon","pa-pesnopeniya"]],' +
  '["Великий пост",["vp-efrem","vp-k1","vp-k2","vp-k3","vp-k4","vp-k5"]],' +
  '["Октоих",["ok-g1","ok-g2","ok-g3","ok-g4","ok-g5","ok-g6","ok-g7","ok-g8"]]];' +
  'return __g.flatMap(g=>[o.jsx("p",{className:"menu-group-title",children:g[0]},"t"+g[0]),' +
  '...jm.filter(x=>g[1].includes(x[0])).map(([x,k])=>o.jsxs("button",{className:"menu-item menu-subitem",' +
  'onClick:()=>{i(k,null,am[x]),t()},children:[o.jsx("span",{children:k}),o.jsx(Nn,{width:16,height:16})]},x))])})()';

export function apply(js) {
  if (js.includes(MARKER)) return js;
  if (!js.includes(FROM)) {
    if (js.includes('menu-group-title')) return js;
    throw new Error('[menu-prayers-groups] не найден рендер подменю «Молитвослов»');
  }
  return js.replace(FROM, TO);
}
