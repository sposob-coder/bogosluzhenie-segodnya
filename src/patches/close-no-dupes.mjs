/**
 * Не добавлять win-close-x в панели, где уже есть modal-fab-close
 * (например, в «Оглавлении» и выезжающем меню): иначе появляются два кружка
 * разных стилей. Идемпотентен.
 */

const FROM =
  'if(!x||x.querySelector(".win-foot")||/(^|\\s)folder-panel(\\s|$)/.test(x.className))return;';
const TO =
  'if(!x||x.querySelector(".win-foot")||x.querySelector(".modal-fab-close")||/(^|\\s)folder-panel(\\s|$)/.test(x.className))return;';

export function apply(js) {
  if (js.includes('x.querySelector(".modal-fab-close")||')) return js;
  if (!js.includes(FROM)) {
    throw new Error('[close-no-dupes] не найден автоинжектор win-close-x');
  }
  return js.replace(FROM, TO);
}
