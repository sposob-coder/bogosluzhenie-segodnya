/**
 * Fallback при «пустой» странице azbyka (задача от 28.12.2026).
 *
 * Для текущего дня azbyka иногда отдаёт страницу-заготовку: пустой
 * «<p>Глас , </p>», пустую иконку «calendar/images/», пустые тропари и
 * пустой текст службы, при этом запрос с size=short для той же даты
 * заполнен. Тогда страница «Календарь» выглядит сломанной (только каркас).
 *
 * Патч: функция загрузки страниц Dd(e) после успешного ответа проверяет его
 * на «пустоту» (есть виджет календаря, но нет гласа и нет иконки дня) и
 * один раз догружает тот же адрес с size=short. Парсер pm() одинаково
 * работает для полной и короткой версии, заголовок берётся из H1.
 *
 * Идемпотентен: повторный запуск ничего не меняет.
 */

const MARKER = '/*NAV82_AZBYKA_EMPTY_FALLBACK*/';

const FROM = 'if(t.ok)return await t.text();last=new Error("Ошибка загрузки (HTTP "+t.status+")")';
const TO =
  'if(t.ok){const __bgH=await t.text();if(!BgPageEmpty(__bgH))return __bgH;' +
  'if(u0.indexOf("size=short")<0){const __bgR=BgShortUrl(u0);if(__bgR){' +
  'const __bgC=new AbortController(),__bgT=setTimeout(()=>__bgC.abort(),12000);' +
  'try{const __bgP=await fetch(__bgR,{headers:{Accept:"text/html"},signal:__bgC.signal});clearTimeout(__bgT);' +
  'if(__bgP.ok){const __bgH2=await __bgP.text();if(!BgPageEmpty(__bgH2))return __bgH2}}' +
  'catch(__bgE){clearTimeout(__bgT)}}}' +
  'return __bgH}last=new Error("Ошибка загрузки (HTTP "+t.status+")")';

const HELPERS = `${MARKER}
function BgIsSlavicStr(s){return /[\\u0301\\u0486\\u0463\\u0467\\u0471\\u0473\\u0475]/.test(s)}
function BgShortUrl(u){
  try{
    const x=new URL(u,location.origin);
    if(!x.searchParams.get("worship"))return"";
    x.searchParams.set("size","short");
    return x.pathname+x.search;
  }catch(e){return""}
}
function BgPageEmpty(h){
  try{
    const d=new DOMParser().parseFromString(h,"text/html");
    if(!d.querySelector(".bg-calendar-widget"))return false;
    for(const p of d.querySelectorAll("p")){
      const t=(p.textContent||"").replace(/\\s+/g," ").trim();
      if(/^Глас\\s+[1-8]\\b/.test(t))return false;
    }
    const ic=d.querySelector("#icon-pics img");
    if(ic&&/calendar\\/images\\/[a-z0-9-]+\\//i.test(ic.getAttribute("src")||""))return false;
    const m=d.querySelector(".main-page-content");
    if(m&&BgIsSlavicStr(m.textContent||""))return false;
    return true;
  }catch(e){return false}
}
`;

export function apply(js) {
  if (js.includes(MARKER)) return js;

  const i = js.indexOf(FROM);
  if (i < 0) throw new Error('[azbyka-empty-fallback] не найден фрагмент Dd: ok-ветка fetch');
  if (js.indexOf(FROM, i + 1) >= 0) throw new Error('[azbyka-empty-fallback] фрагмент неоднозначен');

  // Хелперы вставляем перед async function Dd( (слово async должно остаться у Dd)
  const d = js.indexOf('async function Dd(e){');
  if (d < 0) throw new Error('[azbyka-empty-fallback] не найден async function Dd(e){');

  return js.slice(0, d) + HELPERS + js.slice(d, i) + TO + js.slice(i + FROM.length);
}