const MARKER = 'NAV82_WEB_PROXY_FALLBACK';
const WORKER = 'https://bogosluzhenie-app.sposob.workers.dev';

const OLD_PROXY = 'function BgProxyUrl(e){try{if(Ot.isNativePlatform())return e;return String(e).replace(/^https:\\/\\/radiovera\\.ru\\//,"/radiovera/")}catch(_){return e}}';
const NEW_PROXY =
  `/* ${MARKER}: на GitHub Pages нет /azbyka и /radiovera — используем worker и запасные прокси */\n` +
  OLD_PROXY +
  `\nfunction BgWorkerUrl(e){try{if(Ot.isNativePlatform())return "";const s=String(e||"");if(s.startsWith("/azbyka/")||s.startsWith("/radiovera/"))return "${WORKER}"+s;return ""}catch(_){return ""}}`;

const DD_START = 'async function Dd(e){';
const DD_END = 'async function fm(e)';

const NEW_DD =
  'async function Dd(e){' +
  'if(Ot.isNativePlatform()){const n=await qh.get({url:e,responseType:"text",headers:{"Accept-Language":"ru-RU,ru;q=0.9",Accept:"text/html"}});' +
  'if(n.status<200||n.status>=300)throw new Error("Ошибка загрузки (HTTP "+n.status+")");' +
  'return typeof n.data=="string"?n.data:JSON.stringify(n.data)}' +
  'const u0=BgProxyUrl(e),w=BgWorkerUrl(u0),urls=[];' +
  'if(location.hostname.endsWith("github.io")){if(w)urls.push(w);urls.push(u0)}else{urls.push(u0);if(w)urls.push(w)}' +
  'const abs=u0.startsWith("/azbyka/")?"https://azbyka.ru"+u0.slice(7):u0.startsWith("/radiovera/")?"https://radiovera.ru"+u0.slice(10):"";' +
  'if(abs){urls.push("https://api.allorigins.win/raw?url="+encodeURIComponent(abs));urls.push("https://api.codetabs.com/v1/proxy?quest="+encodeURIComponent(abs))}' +
  'let last=null;' +
  'for(const u of urls.filter(Boolean)){' +
  'const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),12000);' +
  'try{const t=await fetch(u,{headers:{Accept:"text/html"},signal:ctl.signal});clearTimeout(timer);' +
  'if(t.ok)return await t.text();last=new Error("Ошибка загрузки (HTTP "+t.status+")")}' +
  'catch(err){clearTimeout(timer);last=err}' +
  '}' +
  'throw last||new Error("Не удалось загрузить страницу");' +
  '}';

/**
 * GitHub Pages — статический хостинг: у него нет rewrites /azbyka/* и
 * /radiovera/*. Запросы идут через Cloudflare Worker, а при его недоступности
 * — через запасные CORS-прокси. Таймаут 12 секунд не даёт «зависнуть»
 * на «Загружаем календарь…». Идемпотентен и самоисцеляет прежний вариант Dd.
 */
export function apply(js) {
  if (!js.includes(OLD_PROXY)) {
    throw new Error('[web-proxy-fallback] не найден BgProxyUrl в baseline');
  }
  let out = js;
  if (!out.includes(MARKER)) {
    out = out.replace(OLD_PROXY, NEW_PROXY);
  }
  // Если в Dd уже встроен fallback «пустой страницы» (azbyka-empty-fallback
  // вставляет свой код внутрь Dd), не пересобираем Dd заново — иначе сотрём
  // вставку (патчи применяются по порядку, этот — раньше).
  if (out.includes('if(t.ok){const __bgH=await t.text();if(!BgPageEmpty(__bgH))return __bgH;')) {
    return out;
  }
  const i = out.indexOf(DD_START);
  const j = out.indexOf(DD_END, i);
  if (i < 0 || j < 0) {
    throw new Error('[web-proxy-fallback] не найдена функция Dd');
  }
  const rebuilt = out.slice(0, i) + NEW_DD + out.slice(j);
  if (rebuilt === js) return js;
  return rebuilt;
}
