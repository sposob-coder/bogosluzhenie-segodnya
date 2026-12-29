/**
 * «Три канона совмещенные» открываются страницей Азбуки как есть.
 *
 * Раньше здесь склеивались три отдельные страницы канонов подряд —
 * «Покаянный», «Богородице», «Ангелу», из-за чего структура была неверной.
 * Нужна страница https://azbyka.ru/molitvoslov/tri-kanona-pokajannyj-ko-gospodu-
 * nashemu-iisusu-hristu-molebnyj-ko-presvjatej-bogorodice-i-angelu-hranitelju.html,
 * где каноны чередуются внутри песней с общими припевами.
 *
 * На этой странице тексты помечены классом gprayer, который общий очиститель
 * удаляет, — для неё класс переименовываем.
 * Идемпотентен и самоисцеляет уже собранный бандл.
 */

const OLD_START = 'async function fm(e){/*KANONY_ALL_FULL*/const __isAll=';
const PLAIN_TAIL =
  'const t=Ot.isNativePlatform()?`${Vl}${e}`:`${Rd}${e}`,n=BgPrayersLocal[e]';
const MARKER = 'async function fm(e){/*KANONY_ALL_FULL*//*KANONY_ALL_DIRECT*/';

const DECL_START = 'const t=Ot.isNativePlatform()?`${Vl}${e}`:`${Rd}${e}`,n=BgPrayersLocal[e]';
const DECL_END = ',l=r.querySelector(".article-single-content")';
const GOOD_DECL =
  'const t=Ot.isNativePlatform()?`${Vl}${e}`:`${Rd}${e}`,' +
  'n=BgPrayersLocal[e]||await Dd(t),__isAll=e===am["kanony-all"],' +
  '__html=__isAll&&typeof n==="string"?n.replace(/class="gprayer"/g,\'class="bg-kanon-text"\')' +
  ':n,r=new DOMParser().parseFromString(__html,"text/html")';

// Финальная форма (baseline уже собран с этим патчем): объявления загрузки
// нет вовсе — функции просто склеены. Ничего не делаем.
const GOOD_HEAD =
  'async function fm(e){/*KANONY_ALL_FULL*//*KANONY_ALL_DIRECT*/if(e===am["pa-chasy"]';

export function apply(js) {
  if (js.includes(GOOD_HEAD) && !js.includes(DECL_START)) return js;
  if (js.includes(OLD_START)) {
    const i = js.indexOf(OLD_START);
    const j = js.indexOf(PLAIN_TAIL, i);
    if (j < 0) throw new Error('[kanony-all-full] не найден конец старого блока склейки');
    js = js.slice(0, i) + MARKER + js.slice(j);
  } else if (!js.includes('KANONY_ALL_DIRECT')) {
    const needle = 'async function fm(e){const t=';
    if (!js.includes(needle)) throw new Error('[kanony-all-full] fm() anchor not found');
    js = js.replace(needle, MARKER);
  }

  const i = js.indexOf(DECL_START);
  if (i < 0) throw new Error('[kanony-all-full] не найдено объявление загрузки страницы');
  const j = js.indexOf(DECL_END, i);
  if (j < 0) throw new Error('[kanony-all-full] не найден конец объявления');
  return js.slice(0, i) + GOOD_DECL + js.slice(j);
}
