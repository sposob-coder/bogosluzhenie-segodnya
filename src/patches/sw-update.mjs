/**
 * Патч обновления service worker.
 *
 * Проблема: браузер кэширует sw.js по HTTP (на GitHub Pages — 10 минут), а
 * ассеты в SW-кэше лежат cache-first под неизменными именами. Из-за этого
 * после деплоя новой версии пользователь может навсегда остаться на старом
 * бандле.
 *
 * Что делает патч:
 *   1. register(..., { updateViaCache: 'none' }) — sw.js всегда проверяется
 *      по сети, без HTTP-кэша.
 *   2. При смене активного SW (controllerchange) страница один раз
 *      перезагружается, чтобы сразу подхватить новый код.
 * Идемпотентен.
 */
export function apply(js) {
  let out = js;

  const from = 'navigator.serviceWorker.register("/sw.js")';
  const to = 'navigator.serviceWorker.register("/sw.js",{updateViaCache:"none"})';
  if (out.includes(from)) out = out.replace(from, to);

  const marker = 'NAV82_SW_UPDATE';
  if (!out.includes(marker)) {
    const anchor = '"serviceWorker"in navigator&&window.addEventListener("load"';
    const replacement =
      '"serviceWorker"in navigator&&(function(){/*' +
      marker +
      '*/var had=!!navigator.serviceWorker.controller,done=false;' +
      'navigator.serviceWorker.addEventListener("controllerchange",function(){' +
      'if(!had||done)return;done=true;location.reload()})})(),window.addEventListener("load"';
    if (out.includes(anchor)) {
      out = out.replace(anchor, replacement);
    } else {
      console.warn('[sw-update] точка регистрации service worker не найдена');
    }
  }

  return out;
}
