/**
 * NAV82_QR_LINKS — QR-код в настройках (один, ведёт на страницу о приложении).
 *
 * Было: два QR-кода — «Android: APK с GitHub» и «iPhone: веб-версия» (оба на GitHub,
 * который из России капризничает), а о возможностях приложения нигде не рассказывалось.
 *
 * Стало: один QR-код ведёт на страницу-презентацию
 * https://bogosluzhenie.layero.app/landing.html — там о возможностях и две кнопки:
 * «Пользоваться в браузере» и «Скачать APK». Страница живёт на российском хостинге,
 * открывается из РФ без проблем (дублируется на GitHub Pages — запасной адрес).
 *
 * Патч идемпотентен: заменяет блок qr-grid (две карточки) на одну карточку с новым QR.
 */

export const INFO_QR_URL = 'https://bogosluzhenie.layero.app/landing.html';

const INFO_QR = 'data:image/png;base64,__QR_B64__';

// Маркер для build_assets: начало base64 новой картинки. Если замена не прошла,
// этих строк в бандле не будет и сборка упадёт.
export const INFO_QR_MARKER = INFO_QR.slice(0, 96);

const NEW_NOTE =
  'Наведите камеру телефона на QR-код — откроется страница о приложении: ' +
  'возможности, веб-версия и APK.';

export function apply(js) {
  // Уже заменено (идемпотентность)
  if (js.indexOf(INFO_QR) >= 0) return js;
  const gridStart = js.indexOf('o.jsxs("div",{className:"qr-grid",children:[');
  if (gridStart < 0) return js;
  const noteKey =
    'QR-код: Android скачает APK, iPhone откроет веб-версию в Safari."})]}),';
  const noteEnd = js.indexOf(noteKey, gridStart);
  if (noteEnd < 0) return js;
  const end = noteEnd + noteKey.length;
  const fresh =
    'o.jsxs("div",{className:"qr-grid",children:' +
    '[o.jsxs("div",{className:"qr-card",children:' +
    '[o.jsx("img",{className:"qr-img",alt:"QR-код: страница о приложении",src:"' +
    INFO_QR +
    '"}),' +
    'o.jsx("div",{className:"qr-cap",children:"О приложении"}),' +
    'o.jsx("div",{className:"qr-hint",children:"Возможности и установка"})]})]}),' +
    'o.jsx("p",{className:"settings-note",children:"' +
    NEW_NOTE +
    '"})]}),';
  return js.slice(0, gridStart) + fresh + js.slice(end);
}
