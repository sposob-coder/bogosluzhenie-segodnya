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
 * Подпись «О приложении» под QR-кодом — ссылка на ту же страницу: в вебе открывается
 * в новой вкладке, в APK (Capacitor) — системным браузером (window.open("_system")).
 *
 * Патч идемпотентен: заменяет блок qr-grid (две карточки) на одну карточку с новым QR.
 */

export const INFO_QR_URL = 'https://bogosluzhenie.layero.app/landing.html';

const INFO_QR = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAJQAAACUAQAAAABdRz15AAABQklEQVR4nM2WMWoFMQxEn0L60Q32/sfaG4xOMClMUiSk+GghcWGQQA97JFuq8H3N2w8X/J2vqhqgiznGjqeEKcaqCyW7871DicsNrrsprXnACNPWa7G/+9RU+Ro/wYthiOe+jrHhVQr0ZQ7o3vHO3jCc2l7VMxEosewQULzTbyzTQDdgdvVMgrCBSJbYnY+AnTgojkBrHiKSDBjveO+4DcPNZdR+IfaX/CrgoCCUvX6yHYgsr+uFJJZOUoSVdT4UGyQgWFtekAiOHFv7+8pGSgx+QD9AjhycmGx5UmwZRURZ6ldpwCOo0Dedbf8d7unqdsH1YuzPFQUIwUfK3X3fMIkw0FHoJ+YDF4UoGvzAfFBpaHwSs+0fEtb5X9jW35kPBKYzqOhVv/z0mYtClaV+RIl8HlqsZ96vFDtBxDte/fN59wMEG+bUm/8YTAAAAABJRU5ErkJggg==';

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
    'o.jsx("a",{className:"qr-cap",href:"' + INFO_QR_URL + '",target:"_blank",rel:"noopener",onClick:function(ev){try{if(window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform()){ev.preventDefault();window.open("' + INFO_QR_URL + '","_system")}}catch(e){}},children:"О приложении"}),' +
    'o.jsx("div",{className:"qr-hint",children:"Возможности и установка"})]})]}),' +
    'o.jsx("p",{className:"settings-note",children:"' +
    NEW_NOTE +
    '"})]}),';
  return js.slice(0, gridStart) + fresh + js.slice(end);
}
