const MARKER = 'NAV82_PANIKHIDA_VIEW';

const OLD =
  'return s(!0),fm(e.url).then(v=>{c||l(v)}).catch(v=>{c||u(v.message||"Не удалось загрузить текст")}).finally(()=>{c||s(!1)})';

const NEW =
  `/* ${MARKER} */` +
  'return s(!0),fm(e.url).then(v=>{' +
  'if(c)return;' +
  'const pan=typeof e.url==="string"&&e.url.indexOf("#panikhida")>=0;' +
  'if(pan){const doc=new DOMParser().parseFromString(v,"text/html");' +
  'const found=Array.from(doc.querySelectorAll("details")).find(d=>/Панихида/i.test((d.querySelector("summary")||{}).textContent||"")),' +
  'wrap=doc.createElement("div");' +
  'if(found){found.open=true;wrap.appendChild(found.cloneNode(true));l(wrap.innerHTML);return}' +
  '}' +
  'l(v)' +
  '}).catch(v=>{c||u(v.message||"Не удалось загрузить текст")}).finally(()=>{c||s(!1)})';

/**
 * Иконка «Панихида» открывает отдельный текст Панихиды из раздела
 * «Молебны/Требы» Азбуки, а не всю страницу со свёрнутыми требами.
 */
export function apply(js) {
  if (js.includes(MARKER)) return js;
  if (!js.includes(OLD)) {
    throw new Error('[panikhida-view] не найден загрузчик Cm в baseline');
  }
  return js.replace(OLD, NEW);
}
