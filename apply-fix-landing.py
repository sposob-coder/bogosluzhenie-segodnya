# -*- coding: utf-8 -*-
"""
apply-fix-landing.py — правки лендинга и страницы «О приложении» (02.01.2027)

Что делает (все шаги идемпотентны: повторный запуск ничего не ломает):
  1) web/landing.html:
     - заголовок «Всё нужное для молитвы — в одном месте» меняется на
       «Богослужение сегодня»;
     - после секции «О чём это приложение» добавляется секция
       «Навигация: все кнопки главного экрана» с пояснением каждой кнопки.
  2) src/patches/qr-links.mjs:
     - подпись «О приложении» под QR-кодом становится активной ссылкой на
       страницу-презентацию https://bogosluzhenie.layero.app/landing.html
       (в вебе открывается в новой вкладке, в APK — системным браузером).
  3) src/overrides.css:
     - стиль для ссылки a.qr-cap (подчёркивание, цвет как у текста).

Проверки (печатаются построчно):
  ок: landing.html: заголовок «Богослужение сегодня»
  ок: landing.html: секция «Навигация…» добавлена
  ок: qr-links.mjs: подпись «О приложении» теперь ссылка
  ок: overrides.css: стиль a.qr-cap

Порядок после запуска:
  node tools/build_assets.mjs
  npx playwright test -g "QR"        # затронутый тест (полный прогон — перед релизом)
"""

import io, os, sys

ROOT = os.getcwd()


def read(p):
    with io.open(os.path.join(ROOT, p), "rb") as f:
        return f.read().decode("utf-8")


def write(p, t):
    with io.open(os.path.join(ROOT, p), "wb") as f:
        f.write(t.encode("utf-8"))


NAV_BLOCK = '''      <section>
        <div class="card">
          <h2>Навигация: все кнопки главного экрана</h2>
          <p>
            Приложение открывается на вкладке «Календарь» — это главный экран.
            Сверху вниз здесь идут: дата с иконой дня и святые дня, радио,
            глас недели, тропари, чтения и значки служб.
          </p>
          <ul class="check">
            <li><b>Кнопка-меню (три полоски, слева вверху)</b> — список разделов:
            Библия, Псалтирь, Рядовое чтение, Богослужебные указания, Тропарь дня,
            Помянник, Молитвослов (утренние и вечерние молитвы, каноны, Пасха,
            Великий пост, Октоих) и Настройки.</li>
            <li><b>Стрелки и название вкладки вверху</b> — «‹» ведёт в раздел «Чти»
            (молитвы и книги), «›» — в «Последование богослужения» (тексты служб).
            Нажатие на само название вкладки возвращает в начало страницы.</li>
            <li><b>Шестерёнка справа вверху</b> — настройки: размер текста (A−/A+),
            тёмная тема, закладки, QR-код со ссылкой на эту страницу.</li>
            <li><b>Стрелки и поле даты под заголовком</b> — перейти на день назад
            или вперёд; в поле можно выбрать любую дату.</li>
            <li><b>Икона дня</b> — нажатие увеличивает её на весь экран,
            повторное возвращает обычный размер.</li>
            <li><b>«Аудио радио ВЕРА»</b> — кнопки «Календарь дня» (краткое чтение
            календаря: что за день и какие святые), «Евангелие дня» и
            «Апостольские чтения» — включают аудио; плеер раскрывается прямо
            под кнопкой.</li>
            <li><b>«Глас недели N»</b> — раскрывает карточку текущего гласа Октоиха:
            воскресные тропарь, стихира и кондак со звуком.</li>
            <li><b>«Тропари дня»</b> — раскрывающаяся секция с тропарями и
            кондаками дня.</li>
            <li><b>«Рядовое чтение»</b> — раскрывающаяся секция с чтениями
            Евангелия и Апостола на день; нажатие на ссылку открывает Библию
            на нужном месте.</li>
            <li><b>«Вечерня», «Утреня», «Часы, литургия»</b> — быстрый переход
            к последованию богослужения сразу на выбранной службе.</li>
            <li><b>Кнопка «Установить»</b> (когда телефон позволяет) — поставить
            приложение отдельной иконкой, чтобы открывать его без адресной строки.</li>
          </ul>
        </div>
      </section>

'''

QRL_NEW = r'''/**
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
'''

def main():
    # 1) web/landing.html
    s = read("web/landing.html")
    h1_old = "<h1>Всё нужное для молитвы —<br />в одном месте</h1>"
    if h1_old in s:
        s = s.replace(h1_old, "<h1>Богослужение сегодня</h1>")
        print("ок: landing.html: заголовок «Богослужение сегодня»")
    elif "<h1>Богослужение сегодня</h1>" in s:
        print("ок: landing.html: заголовок уже «Богослужение сегодня»")
    else:
        sys.exit("!! landing.html: не найден заголовок, замена не выполнена")

    if "Навигация: все кнопки главного экрана" in s:
        print("ок: landing.html: секция «Навигация…» уже на месте")
    else:
        anchor = (
            "          </div>\n"
            "        </div>\n"
            "      </section>\n"
            "\n"
            "      <section>\n"
            "        <h2>Что обычно мешает читать с телефона"
        )
        if anchor not in s:
            sys.exit("!! landing.html: не найден якорь секции")
        s = s.replace(
            anchor,
            anchor.replace(
                "      <section>\n        <h2>Что обычно мешает читать с телефона",
                NAV_BLOCK + "      <section>\n        <h2>Что обычно мешает читать с телефона",
            ),
        )
        print("ок: landing.html: секция «Навигация…» добавлена")
    write("web/landing.html", s)

    # 2) src/patches/qr-links.mjs — полная замена (в файле уже реальный QR)
    new_qrl = QRL_NEW
    qrl = read("src/patches/qr-links.mjs")
    if qrl == new_qrl:
        print("ок: qr-links.mjs: уже обновлён (ссылка «О приложении»)")
    else:
        write("src/patches/qr-links.mjs", new_qrl)
        print("ок: qr-links.mjs: подпись «О приложении» теперь ссылка")

    # 3) src/overrides.css
    c = read("src/overrides.css")
    marker = "/* Подпись «О приложении» под QR-кодом — ссылка на страницу-презентацию */"
    if marker in c:
        print("ок: overrides.css: стиль a.qr-cap уже на месте")
    else:
        c = c.rstrip("\n") + "\n\n" + marker + "\na.qr-cap{color:var(--text);text-decoration:underline;text-underline-offset:2px}\n"
        write("src/overrides.css", c)
        print("ок: overrides.css: стиль a.qr-cap добавлен")

    print("Готово. Дальше: node tools/build_assets.mjs")


if __name__ == "__main__":
    main()
