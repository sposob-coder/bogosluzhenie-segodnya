/**
 * Убрать из настроек строку «Язык Библии» с выбором
 * «Церковнославянский / Русский»: Библия в приложении только на русском,
 * выбор не работает. Идемпотентен.
 */

const BIBLE_LANGUAGE_ROW =
  'o.jsxs("div",{className:"settings-row",children:[o.jsx("span",{className:"settings-caption",children:"Язык Библии"}),o.jsxs("select",{className:"mini-select",value:g.bibleLanguage,onChange:P=>E({bibleLanguage:P.target.value}),children:[o.jsx("option",{value:"slavonic",children:"Церковнославянский"}),o.jsx("option",{value:"russian",children:"Русский"})]})]}),';

export function apply(js) {
  if (js.includes('/*NAV82_NO_BIBLE_LANG*/')) return js;
  if (!js.includes(BIBLE_LANGUAGE_ROW)) {
    throw new Error('[settings-remove-bible-language] строка «Язык Библии» не найдена');
  }
  return js.replace(BIBLE_LANGUAGE_ROW, '/*NAV82_NO_BIBLE_LANG*/');
}
