/**
 * NAV82_QR_LINKS — QR-коды в настройках.
 *
 * Было:
 *   Android -> https://github.com/.../releases/latest  (страница, надо ещё
 *              найти файл и нажать; в РФ GitHub периодически недоступен)
 *   iPhone  -> https://sposob-coder.github.io/bogosluzhenie-segodnya/     (старый preview-адрес)
 *
 * Стало:
 *   Android -> прямая ссылка на APK последнего релиза (стабильное имя ассета,
 *              его публикует release.yml)
 *   iPhone  -> адрес веб-версии (GitHub Pages)
 *
 * Патч идемпотентен: заменяет data-URI у картинки с конкретным alt.
 */

export const APK_QR_URL =
  'https://github.com/sposob-coder/bogosluzhenie-segodnya/releases/latest/download/bogosluzhenie_segodnya.apk';
export const WEB_QR_URL = 'https://sposob-coder.github.io/bogosluzhenie-segodnya/';

const APK_QR =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAUAAAAFAAQMAAAD3XjfpAAAABlBMVEX///8AAABVwtN+AAAACXBIWXMAAA7EAAAOxAGVKw4bAAAChUlEQVRoge2aO3LDMAxE0bHkEXgUXp1H4RFUsvAMQyxAJkpkyp5xkWKhxPaMXrWCFh9JhPFfI3dE0R9VUk1VYu9HPMa50IKdfRC8BQvULHlgIqnXNKhBShxfLTQ9Gwi+AA6ly8Az5FbVh+JLcJW8EXwdzMWxpMJHTdfDU5fgG6BmbdW8VQNA2i4LIPgS6AZQ/PZXvQenmje5cgqCl6AXJCSuHUf047JyEbwEV+RuWssAYaTI3IsgeAVmk3t8qI8iTG78bKhJjeAtiHtf63r3emRoNxvVDzUCgh8Ds10NvTaa4ICBxXllZuUiuAMVdcHRRHkj5aQ1AE0I3oHeSY1R09U28nDsT8tF8AnYwQy+AkF/b6YrAWKHZQAEN2CZB9LWbCBa3ja4aJibD4J7sK8WYHakHZpPA/ix+SD4DFwVyeYjpa0Vjb8MgOANqMXIbFQtIEFsjJrHyQAIbkFAEN0hbZBsQIou9xxJCX4ELLOT8pYUq3h0UsecogLBW/DbKpKrXm3PpLA5xVyRENyCMAv9T3CK6u2ocrazmyMAwT0IxYslLeBVurT6TwMguAcz5qPxh460isw1vNgmvsnqpAjuwHIqSCb4adKcghPcgFaOEFAbduorZFN7beII7sCpN+o6JMc7CN7aW0v6IPgSqIrn6j6KSXOmrvkAwU+DeQ33brpIc7jE96MPghtwRi46krrtHrL0/oURfAK6S6jegFxuPBwK/kTj/BCZ4CVYTG5ZZPIF8uBPghPcg1nlRhuQ+uqk+o9oBN8CrSDh3HrM3gLB90DkrXKzk5LY5uuFD4L3oKuJ7wQjtUe+3pLKxUtfBP+CdpMXf0cTBiBmAVaRdEQi+DmQ8T/jC1f5DnSruXoPAAAAAElFTkSuQmCC';
const WEB_QR =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAUAAAAFAAQMAAAD3XjfpAAAABlBMVEX///8AAABVwtN+AAAACXBIWXMAAA7EAAAOxAGVKw4bAAACPElEQVRoge2aPXbCMBCEl+fCpY/AUXw0OJqP4iO4dOHHZn9lG9Kx8ChGRYK8nygy0Wo0QITxq2NkH3e6LvFg6WVOdOW1i+IGsA6crcx3ATqt27iwFIa1e9hsAFgJDswPUmX0N90mV4gnVUYKzDPAT4CqjAkhC3RFKAPwU6D+x1/YnrP3noUAfgLM3mNzZWIryI//mxTAt8A8XRWUHq+9p9+y2R9PV4Al4GlcbIEoYlviuQqwAjRlrMWIAKoMh42RBX1KBbAQ1LmvaIadur3Z21ttAMtAGX0ok4Z94Ow9OktlAH4ZHGOv0MnZqwFqDnQmgHWgCKECWFiQzt4U0YXmPCcCWAuaIloIZ0+RzkSz0gLAMvBwldJhPchejX6lajkZwBpQhtkbO37TaNqKVKj1HoAVYIYwdwdfjOZRQoAVIKePjF4UCTtPYTTluG2XXIDvg3mI2uka/nFte0S3RBpNgFVgPHc7cwtFxMWEz8kmBbAG1AuRCbDHjRqDpZM/nK4AK0C7ecYN6b+EfW9SAL8NUgSUzBHF8+ofp56bFMAq0LeIxWNti5hEHsmLESKAtSDlFcqCYBpCGb9K6fGwASwD2xjnNu+jnscwwEJw9D+/2ZvYEhnJxzc0DoEvwAJwtsctf9RW0/sxy7FHnr4wAPBNsAXpg+WQYwsLsvc85WYAi8AM1K9W1prZmfA5AOvBhU7+UVOax75ZAFaB0XsOga9/bBqFfAGwCPQG4yGMfyEjb0iRBNPrMQzwCyDGb44/rPtCfRIpQf8AAAAASUVORK5CYII=';

// Маркеры для build_assets: начало base64 новой картинки. Если замена не
// прошла, этих строк в бандле не будет.
export const APK_QR_MARKER = APK_QR.slice(0, 96);
export const WEB_QR_MARKER = WEB_QR.slice(0, 96);

export function apply(js) {
  let out = js;
  out = out.replace(
    /(alt:"QR-код: скачать APK для Android",src:")data:image\/png;base64,[^"]+"/,
    `$1${APK_QR}"`
  );
  out = out.replace(
    /(alt:"QR-код: веб-версия для iPhone",src:")data:image\/png;base64,[^"]+"/,
    `$1${WEB_QR}"`
  );
  return out;
}
