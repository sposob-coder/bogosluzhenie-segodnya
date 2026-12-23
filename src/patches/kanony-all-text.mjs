/**
 * «Три канона совмещённые» — собственный текст «Трёхканонника»
 * (https://prav-molitva.ru/molitvoslov/pravilo/004.html, тот же текст, что в
 * 004pdfrus.pdf), а не страница Азбуки.
 *
 * Текст встраивается в бандл константой BgKanonyText: раздел перестаёт зависеть
 * от сети и от вёрстки чужой страницы. Очиститель, который вырезает абзацы без
 * церковнославянских ударений, для этого текста ослаблен — иначе он снёс бы
 * припевы, ирмосы и примечания.
 *
 * Идемпотентен и самоисцеляет уже собранный бандл.
 */

import { KANONY_ALL_HTML } from './kanony-all-data.mjs';

const MARKER = '/*NAV82_KANONY_TEXT*/';
const END = '/*NAV82_KANONY_TEXT_END*/';
const CONST =
  MARKER +
  'const BgKanonyText=' +
  JSON.stringify(KANONY_ALL_HTML) +
  ';' +
  END;

// было (после kanony-all-full)
const OLD_LOAD =
  'const t=Ot.isNativePlatform()?`${Vl}${e}`:`${Rd}${e}`,n=BgPrayersLocal[e]||await Dd(t),' +
  '__isAll=e===am["kanony-all"],';
// стало: для kanony-all текст берём встроенный
const NEW_LOAD =
  'const __isAll=e===am["kanony-all"],' +
  't=Ot.isNativePlatform()?`${Vl}${e}`:`${Rd}${e}`,' +
  'n=__isAll?BgKanonyText:BgPrayersLocal[e]||await Dd(t),';

// было: очиститель сносит абзацы без ударений
const OLD_CLEAN = 'i.querySelectorAll("p, li").forEach(s=>{const a=s.textContent.trim();';
// стало: классы служебной разметки канонов не трогаем
const NEW_CLEAN =
  'i.querySelectorAll("p:not(.irmos):not(.refrain):not(.note-p):not(.foot), li").forEach(s=>{const a=s.textContent.trim();';

// Константу ставим перед Dd(), а не перед fm(): патч web-proxy-fallback
// пересобирает Dd() и вырезает всё от Dd() до fm(), поэтому вставка перед fm()
// была бы потеряна.
const FM_START = 'async function Dd(e){';

export function apply(js) {
  let out = js;

  // Снимаем прежнее предисловие canons-preface (Псалом 50 из Последования
  // ко Причащению): в новом тексте уже есть своё «Начало», дублировать нельзя.
  const PREF_START = '/*NAV82_CANONS_PREFACE*/__isAll?"';
  const PREF_END = '"+i.innerHTML:i.innerHTML';
  if (out.includes(PREF_START)) {
    const a = out.indexOf(PREF_START);
    const b = out.indexOf(PREF_END, a);
    if (b < 0) throw new Error('[kanony-all-text] не найден конец прежнего предисловия');
    out = out.slice(0, a) + 'i.innerHTML' + out.slice(b + PREF_END.length);
  }

  if (out.includes(MARKER)) {
    const i = out.indexOf(MARKER);
    const j = out.indexOf(END, i);
    if (i < 0 || j < 0) throw new Error('[kanony-all-text] повреждён вставленный блок');
    return out.slice(0, i) + CONST + out.slice(j + END.length);
  }

  const i = out.indexOf(FM_START);
  if (i < 0) throw new Error('[kanony-all-text] не найдена fm()');
  out = out.slice(0, i) + MARKER + CONST + out.slice(i);

  if (!out.includes(OLD_LOAD)) {
    throw new Error('[kanony-all-text] не найдена загрузка текста kanony-all');
  }
  out = out.replace(OLD_LOAD, NEW_LOAD);

  if (out.includes(OLD_CLEAN)) out = out.replace(OLD_CLEAN, NEW_CLEAN);

  return out;
}
