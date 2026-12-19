const MARKER = 'NAV82_WEB_PROXY_FALLBACK';
const WORKER = 'https://bogosluzhenie-app.sposob.workers.dev';

const OLD_PROXY = 'function BgProxyUrl(e){try{if(Ot.isNativePlatform())return e;return String(e).replace(/^https:\\/\\/radiovera\\.ru\\//,"/radiovera/")}catch(_){return e}}';
const NEW_PROXY =
  `/* ${MARKER}: на GitHub Pages нет /azbyka и /radiovera — используем worker */\n` +
  OLD_PROXY +
  `\nfunction BgWorkerUrl(e){try{if(Ot.isNativePlatform())return "";const s=String(e||"");if(s.startsWith("/azbyka/")||s.startsWith("/radiovera/"))return "${WORKER}"+s;return ""}catch(_){return ""}}`;

const OLD_FETCH = 'const t=await fetch(BgProxyUrl(e),{headers:{Accept:"text/html"}});if(!t.ok)throw new Error(`Ошибка загрузки (HTTP ${t.status})`);return t.text()';
const NEW_FETCH =
  'const u0=BgProxyUrl(e);const u=location.hostname.endsWith("github.io")?(BgWorkerUrl(u0)||u0):u0;' +
  'let t=await fetch(u,{headers:{Accept:"text/html"}});' +
  'if(!t.ok){const w=BgWorkerUrl(u0);if(w&&w!==u){try{t=await fetch(w,{headers:{Accept:"text/html"}})}catch(_){}}}' +
  'if(!t.ok)throw new Error(`Ошибка загрузки (HTTP ${t.status})`);return t.text()';

/**
 * GitHub Pages — статический хостинг: у него нет rewrites /azbyka/* и
 * /radiovera/*, поэтому все такие запросы заканчиваются 404. Нативный APK
 * ходит напрямую (Capacitor HTTP), Cloudflare Pages использует свой worker.
 * Здесь добавляем запасной путь через уже существующий Cloudflare Worker,
 * который отдаёт ответы с CORS-заголовками.
 */
export function apply(js) {
  if (js.includes(MARKER)) return js;
  if (!js.includes(OLD_PROXY)) {
    throw new Error('[web-proxy-fallback] не найден BgProxyUrl в baseline');
  }
  if (!js.includes(OLD_FETCH)) {
    throw new Error('[web-proxy-fallback] не найден запрос Dd в baseline');
  }
  return js.replace(OLD_PROXY, NEW_PROXY).replace(OLD_FETCH, NEW_FETCH);
}
