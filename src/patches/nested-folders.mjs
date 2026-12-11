/**
 * Патч «вложенные группы»: папка внутри папки.
 *
 * В вендорском бандле содержимое папки принудительно превращалось в
 * kind:"action", поэтому вложенная группа «Три канона» внутри «Молитвенного
 * правила» отрисовалась бы, но по нажатию ничего не открывала. Здесь:
 *   - поиск открытой папки ищет id и среди вложенных элементов;
 *   - вложенная папка сохраняет kind:"folder" и открывается вместо текущей.
 * Идемпотентен.
 */

const LOOKUP_FROM = 'y=a&&BgRuleTop.find(b=>b.id===a);';
const LOOKUP_TO =
  'y=a&&(BgRuleTop.find(b=>b.id===a)||BgRuleTop.reduce((acc,b)=>acc.concat(b.items||[]),[]).find(b=>b.id===a));';

const BODY_FROM =
  '(y.items||[]).map(b=>o.jsx(BgRuleIcon,{item:Object.assign({},b,{kind:"action"}),onDown:(A,F,G)=>{A&&A.stopPropagation&&A.stopPropagation(),u(null),I(F)}},b.id))';
const BODY_TO =
  '(y.items||[]).map(b=>o.jsx(BgRuleIcon,{item:b.kind==="folder"?b:Object.assign({},b,{kind:"action"}),onDown:(A,F,G)=>{A&&A.stopPropagation&&A.stopPropagation(),b.kind==="folder"?u(F):(u(null),I(F))}},b.id))';

export function apply(js) {
  if (js.includes(LOOKUP_TO)) return js; // уже применено
  if (!js.includes(LOOKUP_FROM)) {
    throw new Error('[nested-folders] не найдена строка поиска открытой папки');
  }
  if (!js.includes(BODY_FROM)) {
    throw new Error('[nested-folders] не найдена строка отрисовки содержимого папки');
  }
  js = js.replace(LOOKUP_FROM, LOOKUP_TO);
  js = js.replace(BODY_FROM, BODY_TO);
  return js;
}
