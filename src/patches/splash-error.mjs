/**
 * На стартовом экране показываем ошибку загрузки календаря и кнопку
 * «Повторить» вместо вечного «Загружаем календарь…». Идемпотентен.
 */

const MARKER = '/*NAV82_SPLASH_ERROR*/';
const EM_SIG =
  'function Em({data:e,loading:t,date:r,onDateChange:l,onToday:i,onPrevDay:s,onNextDay:a,onAudio:u,audioKind:c,onAudioClose:d}){';
const EM_SIG_NEW =
  'function Em({data:e,loading:t,error:er,date:r,onDateChange:l,onToday:i,onPrevDay:s,onNextDay:a,onAudio:u,audioKind:c,onAudioClose:d}){';

const LOADING =
  't&&o.jsx("p",{className:"splash-loading",children:"Загружаем календарь…"}),';
const LOADING_NEW =
  't&&o.jsx("p",{className:"splash-loading",children:"Загружаем календарь…"}),' +
  '!t&&er&&o.jsxs("div",{className:"splash-error",children:[' +
  'o.jsx("p",{children:"Не удалось загрузить календарь: "+er}),' +
  'o.jsx("button",{className:"splash-enter",onClick:()=>window.location.reload(),children:"Повторить"})' +
  ']}),';

const EM_CALL = 'o.jsx(Em,{data:$,loading:v&&!j,date:e,';
const EM_CALL_NEW = 'o.jsx(Em,{data:$,loading:v&&!j,error:h,date:e,';

export function apply(js) {
  // Самоисцеление сборки с пропущенной закрывающей скобкой массива.
  if (js.includes('children:"Повторить"}]}),(e==null')) {
    return js.replace('children:"Повторить"}]}),(e==null', 'children:"Повторить"})]}),(e==null');
  }
  if (js.includes('children:"Повторить"})}),(e==null')) {
    return js.replace('children:"Повторить"})}),(e==null', 'children:"Повторить"})]}),(e==null');
  }
  if (js.includes(MARKER)) return js;
  if (!js.includes(EM_SIG) || !js.includes(LOADING) || !js.includes(EM_CALL)) {
    throw new Error('[splash-error] не найдены участки стартового экрана');
  }
  return js
    .replace(EM_SIG, MARKER + EM_SIG_NEW)
    .replace(LOADING, LOADING_NEW)
    .replace(EM_CALL, EM_CALL_NEW);
}
