/**
 * Алиасы сокращений книг Библии (задача от 31.12.2026).
 *
 * Читалка azbyka в календаре шлёт свои сокращения книг (data-ref из страницы
 * «Последование богослужения»), а наша Библия (bible-ru-NAV77.js) — свои.
 * Большинство совпадает (Mk, Lk, Gal, Rom, 1Cor…), но девять — нет:
 *
 *   azbyka  →  наша Библия (bible-ru-NAV77.js)
 *   Jac     →  Jas    (Иаков) — «Рядовое чтение» 31.12 не открывало отрывок
 *   Act     →  Acts   (Деяния)
 *   Tit     →  Titus  (Тит)
 *   1Thes   →  1Thess (1 Фес)
 *   2Thes   →  2Thess (2 Фес)
 *   Is      →  Isa    (Исаия) — Великий пост
 *   Zah     →  Zech   (Захария)
 *   Juda    →  Jude   (Иуда)
 *   Solom   →  Prov   (Притчи Соломоновы)
 *
 * Поиск книги в Fm() не находил совпадение и открывал оглавление Библии
 * вместо отрывка. Патч добавляет таблицу алиасов в Fm — это чинит клик
 * по отрывку в любом месте приложения («Рядовое чтение» на «Календаре»,
 * окно «Последование богослужения» и т.д.). Идемпотентен.
 */

const MARKER = '/*NAV82_BIBLE_ALIAS*/';

const OLD_FM =
  'function Fm(e,t){const n=String(t||"").trim().toLowerCase();' +
  'return e.find(r=>r.abbr.toLowerCase()===n)' +
  '||e.find(r=>r.name.toLowerCase()===n)' +
  '||e.find(r=>r.name.toLowerCase().startsWith(n))}';

const NEW_FM =
  MARKER + '\n' +
  'function Fm(e,t){const n=String(t||"").trim().toLowerCase();' +
  'const m=({jac:"jas",act:"acts",tit:"titus","1thes":"1thess","2thes":"2thess",' +
  'is:"isa",juda:"jude",zah:"zech",solom:"prov"})[n]||n;' +
  'return e.find(r=>r.abbr.toLowerCase()===m)' +
  '||e.find(r=>r.name.toLowerCase()===m)' +
  '||e.find(r=>r.name.toLowerCase().startsWith(m))}';

export function apply(js) {
  if (js.includes(NEW_FM.replace(MARKER + '\n', ''))) {
    // уже применено (в бандле маркер + новая Fm)
    return js;
  }
  if (!js.includes(OLD_FM)) {
    throw new Error('[bible-alias] не найдена функция Fm в baseline');
  }
  return js.replace(OLD_FM, NEW_FM);
}
