/**
 * NAV82_QR_LINKS — QR-код в настройках (один, ведёт на страницу о приложении).
 *
 * Один QR-код ведёт на страницу-презентацию https://bogosluzhenie.layero.app/landing.html —
 * там о возможностях и две кнопки: «Пользоваться в браузере» и «Скачать APK».
 *
 * Подпись «О приложении» под QR-кодом — ссылка:
 *  - в вебе работает как обычная ссылка (target="_blank");
 *  - в APK клик по внешней ссылке перехватывает глобальный обработчик приложения
 *    (capture-обработчик на document) и уводит URL в окно чтения — отсюда HTTP 404.
 *    Поэтому в бандл вживляется NAV82_QR_CAP_HOOK: capture-обработчик, зарегистрированный
 *    раньше глобального, перехватывает клик по a.qr-cap в APK, гасит событие
 *    (stopImmediatePropagation — stopPropagation не останавливает другие обработчики
 *    на том же document) и открывает адрес системным браузером window.open(url, "_system")
 *    — тем же способом, каким работает кнопка «Обновить» баннера обновления.
 *
 * Патч идемпотентен.
 */

export const INFO_QR_URL = 'https://bogosluzhenie.layero.app/landing.html';

const INFO_QR = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAJQAAACUAQAAAABdRz15AAABQklEQVR4nM2WMWoFMQxEn0L60Q32/sfaG4xOMClMUiSk+GghcWGQQA97JFuq8H3N2w8X/J2vqhqgiznGjqeEKcaqCyW7871DicsNrrsprXnACNPWa7G/+9RU+Ro/wYthiOe+jrHhVQr0ZQ7o3vHO3jCc2l7VMxEosewQULzTbyzTQDdgdvVMgrCBSJbYnY+AnTgojkBrHiKSDBjveO+4DcPNZdR+IfaX/CrgoCCUvX6yHYgsr+uFJJZOUoSVdT4UGyQgWFtekAiOHFv7+8pGSgx+QD9AjhycmGx5UmwZRURZ6ldpwCOo0Dedbf8d7unqdsH1YuzPFQUIwUfK3X3fMIkw0FHoJ+YDF4UoGvzAfFBpaHwSs+0fEtb5X9jW35kPBKYzqOhVv/z0mYtClaV+RIl8HlqsZ96vFDtBxDte/fN59wMEG+bUm/8YTAAAAABJRU5ErkJggg==';

// Маркер для build_assets: начало base64 новой картинки. Если замена не прошла,
// этих строк в бандле не будет и сборка упадёт.
export const INFO_QR_MARKER = INFO_QR.slice(0, 96);

const NEW_NOTE =
  'Наведите камеру телефона на QR-код — откроется страница о приложении: ' +
  'возможности, веб-версия и APK.';

const HOOK = "/* NAV82_QR_CAP_HOOK: \u00ab\u041e \u043f\u0440\u0438\u043b\u043e\u0436\u0435\u043d\u0438\u0438\u00bb \u0432 APK \u043e\u0442\u043a\u0440\u044b\u0432\u0430\u0435\u0442 \u0441\u0438\u0441\u0442\u0435\u043c\u043d\u044b\u0439 \u0431\u0440\u0430\u0443\u0437\u0435\u0440, \u0430 \u043d\u0435 \u043e\u043a\u043d\u043e \u0447\u0442\u0435\u043d\u0438\u044f */\n(function(){\n  try{\n    if(window.__QR_CAP_HOOK)return;\n    window.__QR_CAP_HOOK=1;\n    document.addEventListener(\"click\",function(ev){\n      try{\n        var t=ev.target&&ev.target.closest?ev.target.closest(\"a.qr-cap\"):null;\n        if(!t)return;\n        var C=window.Capacitor;\n        if(C&&C.isNativePlatform&&C.isNativePlatform()){\n          ev.preventDefault();\n          ev.stopImmediatePropagation();\n          window.open(t.getAttribute(\"href\"),\"_system\");\n        }\n      }catch(e){}\n    },true);\n  }catch(e){}\n})();";

export function apply(js) {
  let out = js;
  // 1. Вживляем capture-обработчик (идемпотентно, в конец бандла — раньше app-перехватчика).
  if (out.indexOf('__QR_CAP_HOOK') < 0) {
    out = out + '\n' + HOOK + '\n';
  }
  // 2. Заменяем блок qr-grid (идемпотентно по INFO_QR).
  if (out.indexOf(INFO_QR) >= 0) return out;
  const gridStart = out.indexOf('o.jsxs("div",{className:"qr-grid",children:[');
  if (gridStart < 0) return out;
  const noteKey =
    'QR-код: Android скачает APK, iPhone откроет веб-версию в Safari."})]}),';
  const noteEnd = out.indexOf(noteKey, gridStart);
  if (noteEnd < 0) return out;
  const end = noteEnd + noteKey.length;
  const fresh =
    'o.jsxs("div",{className:"qr-grid",children:' +
    '[o.jsxs("div",{className:"qr-card",children:' +
    '[o.jsx("img",{className:"qr-img",alt:"QR-код: страница о приложении",src:"' +
    INFO_QR +
    '"}),' +
    'o.jsx("a",{className:"qr-cap",href:"' + INFO_QR_URL + '",target:"_blank",rel:"noopener",children:"О приложении"}),' +
    'o.jsx("div",{className:"qr-hint",children:"Возможности и установка"})]})]}),' +
    'o.jsx("p",{className:"settings-note",children:"' +
    NEW_NOTE +
    '"})]}),';
  return out.slice(0, gridStart) + fresh + out.slice(end);
}
