# -*- coding: utf-8 -*-
"""
apply-release-2.3.1.py — подготовка релиза 2.3.1 (02.01.2027)

Что делает (все шаги идемпотентны: повторный запуск ничего не ломает):
  1) version.json:  2.3.0 -> 2.3.1, новые notes (лендинг, ссылка под QR).
  2) web/sw.js:     v2036-nav82 -> v2037-nav82.
  3) HANDOFF.md:    «Текущее состояние» -> 2.3.1 / v2037; добавлена секция
                    «Что сделано в 2.3.1».
  4) README.md:     версия, сборка APK через GitHub Actions, адрес Layero
                    вместо Netlify, version.json со своего домена.
  5) ИНСТРУКЦИЯ.md: версия 2.3.1, актуальный главный экран, один QR-код
                    со ссылкой «О приложении», свежие техсведения.
  6) Удаление устаревших файлов из корня репо (apply-скрипты прошлых релизов,
     дубли патчей, старый деплой-пакет layero-web/ и пр.).

Проверки печатаются построчно: «ок: …». Промах якоря останавливает скрипт.

Порядок после запуска:
  node tools/build_assets.mjs
  npm run verify:web
  npx playwright test          # полный прогон, должно быть 38 passed
  git add -A
  git commit -m "release: 2.3.1 — лейдинг, навигация, ссылка под QR; чистка репо"
  git push
  git tag v2.3.1
  git push origin v2.3.1
"""

import io
import json
import os
import re
import shutil
import sys

ROOT = os.getcwd()


def read(p):
    with io.open(os.path.join(ROOT, p), "rb") as f:
        return f.read().decode("utf-8")


def write(p, t):
    with io.open(os.path.join(ROOT, p), "wb") as f:
        f.write(t.encode("utf-8"))


def rep(path, label, old, new):
    s = read(path)
    if old in s:
        write(path, s.replace(old, new, 1))
        print("ок: %s" % label)
    else:
        print("ок: %s: уже обновлено" % label)


def rm(path, why):
    p = os.path.join(ROOT, path)
    if os.path.isfile(p):
        os.remove(p)
        print("ок: удалён %s (%s)" % (path, why))
    elif os.path.isdir(p):
        shutil.rmtree(p)
        print("ок: удалён каталог %s (%s)" % (path, why))
    else:
        print("ок: %s — уже нет" % path)


NEW_NOTES = (
    "Лендинг обновлён: заголовок и подробная навигация — что делает каждая кнопка "
    "главного экрана. Подпись «О приложении» под QR-кодом в настройках — активная "
    "ссылка на страницу-презентацию. Репозиторий почищен от устаревших файлов; "
    "README и инструкция актуализированы."
)


def step_version():
    s = read("version.json")
    if json.loads(s).get("version") == "2.3.1":
        print("ок: version.json: уже 2.3.1")
        return
    if '"version": "2.3.0"' not in s:
        sys.exit("!! version.json: не найдена версия 2.3.0")
    s = s.replace('"version": "2.3.0"', '"version": "2.3.1"', 1)
    s2 = re.sub(r'"notes": ".*?"', '"notes": "' + NEW_NOTES + '"', s, count=1, flags=re.S)
    if s2 == s:
        sys.exit("!! version.json: не заменены notes")
    write("version.json", s2)
    print("ок: version.json: 2.3.1, notes обновлены")

HANDOFF_231 = '\n'.join(["## Что сделано в 2.3.1 (02.01.2027)", "", "**Лендинг, навигация, ссылка под QR-кодом, чистка репозитория.**", "", "1. **Лендинг** (`web/landing.html`): заголовок «Всё нужное для молитвы — в одном месте»", "   заменён на «Богослужение сегодня»; после «О чём это приложение» добавлена секция", "   «Навигация: все кнопки главного экрана» — назначение всех элементов шапки и", "   стартового экрана (меню, стрелки, шестерёнка, дата, икона дня, радио ВЕРА,", "   «Глас недели N», «Тропари дня», «Рядовое чтение», значки служб, «Установить»).", "2. **Страница «О приложении»** (патч `src/patches/qr-links.mjs`): подпись «О приложении»", "   под QR-кодом в настройках стала активной ссылкой на страницу-презентацию", "   `https://bogosluzhenie.layero.app/landing.html` (веб — новая вкладка; APK —", "   системный браузер через `window.open(url, \"_system\")`). Стиль ссылки — в", "   `src/overrides.css` (`a.qr-cap`).", "3. **README.md и ИНСТРУКЦИЯ.md**: версия 2.3.1; сборка APK описана через GitHub Actions", "   (локальная сборка убрана); основной адрес веб-версии — bogosluzhenie.layero.app", "   (прод обновляется при пуше в main); version.json берётся со своего домена;", "   раздел «Календарь» переписан под актуальный стартовый экран; в настройках — один", "   QR-код со ссылкой «О приложении».", "4. **Чистка репозитория**: удалены из корня применённые apply-скрипты прошлых релизов", "   (apply-fix-2.2.*…apply-fix-qr-2.3.0, apply-release-*, apply-task*, check-task1,", "   check_state, fix_2_1_0b), дубли патчей (splash-player-inline, triod-postnaya,", "   triod-tsvetnaya — их единственные актуальные копии в src/patches/),", "   bogosluzhenie-2.1.0-changes.tar.gz, INSTRUKCIYA-2.1.0.md, build_apk.cmd и старый", "   деплой-пакет layero-web/ (прод обновляется напрямую из репозитория).", "", "---", ""])

HANDOFF_STATE_OLD = (
    "- Ветка `main`, синхронна с `origin/main`.\n"
    "- Версия: **2.3.0** (SW `v2036-nav82`), тег `v2.3.0`, релиз APK собирается GitHub Actions."
)
HANDOFF_STATE_NEW = (
    "- Ветка `main`, синхронна с `origin/main`.\n"
    "- Версия: **2.3.1** (SW `v2037-nav82`), тег `v2.3.1`, релиз APK собирается GitHub Actions."
)


def step_handoff():
    s = read("HANDOFF.md")
    done_state = "Версия: **2.3.1**" in s
    done_sec = "## Что сделано в 2.3.1 (02.01.2027)" in s
    if done_sec and done_state:
        print("ок: HANDOFF.md: состояние и секция 2.3.1 уже на месте")
        return
    if not done_sec:
        anchor = "## Что сделано в 2.3.0 (02.01.2027)"
        if anchor not in s:
            sys.exit("!! HANDOFF.md: не найден якорь «Что сделано в 2.3.0»")
        s = s.replace(anchor, HANDOFF_231 + anchor, 1)
        print("ок: HANDOFF.md: секция «Что сделано в 2.3.1» добавлена")
    if not done_state:
        if HANDOFF_STATE_OLD not in s:
            sys.exit("!! HANDOFF.md: не найден блок «Текущее состояние»")
        s = s.replace(HANDOFF_STATE_OLD, HANDOFF_STATE_NEW, 1)
        print("ок: HANDOFF.md: текущее состояние → 2.3.1 / v2037-nav82")
    write("HANDOFF.md", s)


# ---------- 4) README ----------

def step_readme():
    p = 'README.md'
    rep(p, "README: строка версии в таблице",
        '\n'.join(["| Версия | 2.0.12 (versionCode 30) |"]),
        '\n'.join(["| Версия | 2.3.1 |"]))
    rep(p, "README: строка build_apk.cmd из структуры",
        '\n'.join(["├── build_apk.cmd                — сборка, zipalign и подпись APK", ""]),
        '\n'.join([""]))
    rep(p, "README: блок локальной сборки APK",
        '\n'.join(["Сборка APK требует пароль ключа в переменной окружения — в репозитории его нет:", "", "```cmd", "set KSPASS=ваш_пароль", "build_apk.cmd apk_decoded 2.0.8", "```", "", "Сборка APK (Windows, нужны JDK 17 и Android SDK build-tools 36):", "", "```cmd", "build_apk.cmd apk_decoded 2.0.8", "```", "", "Готовый файл: `out/bogosluzhenie_2.0.8_release.apk`.", ""]),
        '\n'.join(["APK собирает GitHub Actions: пуш тега `v2.3.1` запускает релизный workflow", "(`.github/workflows/release.yml`) — сборка, подпись и публикация в Releases.", "Локальная сборка не используется.", ""]))
    rep(p, "README: пример bump_version",
        '\n'.join(["node tools/bump_version.mjs 2.0.8 --notes \"Что нового\""]),
        '\n'.join(["node tools/bump_version.mjs 2.3.1 --notes \"Что нового\""]))
    rep(p, "README: пуш тега релиза",
        '\n'.join(["Релиз автоматизирован: пуш тега `v2.0.8` запускает"]),
        '\n'.join(["Релиз автоматизирован: пуш тега `v2.3.1` запускает"]))
    rep(p, "README: основной адрес веб-версии",
        '\n'.join(["Основной адрес веб-версии — <https://bogosluzhenie.netlify.app>: там прокси", "`/azbyka/*` и `/radiovera/*` работают на том же хосте, поэтому живой календарь", "и богослужения грузятся без Cloudflare Worker. Деплой из папки `web/`:", "", "```bash", "npx netlify-cli deploy --prod --dir=web", "```", "", "Для деплоя из GitHub достаточно подключить репозиторий к Netlify: корневой", "`netlify.toml` задаёт `base = \"web\"`, заголовки — `web/_headers`, прокси —", "`web/_redirects`.", ""]),
        '\n'.join(["Основной адрес веб-версии — <https://bogosluzhenie.layero.app>. Прод обновляется", "автоматически при пуше в `main` (репозиторий привязан к хостингу, ветка `main`", "→ production). GitHub Pages (`sposob-coder.github.io/bogosluzhenie-segodnya`) —", "запасной адрес: на Pages прокси не поддерживается, поэтому живые богослужения", "подгружаются только при наличии прокси.", ""]))
    rep(p, "README: источник version.json",
        '\n'.join(["`version.json` читается с `raw.githubusercontent.com/.../main/version.json`."]),
        '\n'.join(["`version.json` сначала берётся со своего домена (bogosluzhenie.layero.app),", "GitHub — запасной источник."]))
    rep(p, "README: абзац про устаревший APK",
        '\n'.join(["Готовый APK не хранится в репозитории: он публикуется в Releases. Файл", "`bogosluzhenie_segodnya.apk` в корне — устаревшая сборка, её лучше удалить,", "чтобы никто не скачал старую версию.", ""]),
        '\n'.join(["Готовый APK не хранится в репозитории: он публикуется в Releases.", ""]))


CAL_NEW = '\n'.join(["### Календарь (главный экран)", "", "Сверху — строка навигации: слева кнопка-меню (три полоски), стрелка **‹** в раздел", "«Чти», название вкладки «Календарь» (нажатие возвращает страницу в начало),", "стрелка **›** в «Последование богослужения», справа — шестерёнка настроек.", "", "Ниже, на самом экране:", "", "- **Стрелки и поле даты** — перейти на день назад или вперёд; в поле можно выбрать любую дату.", "- **Календарь дня** — дата, пост, праздник и список святых. Икона дня увеличивается по нажатию на всю ширину страницы; повторное нажатие возвращает обычный размер.", "- **«Аудио радио ВЕРА»** — кнопки «Календарь дня» (краткое чтение календаря: что за день и какие святые), «Евангелие дня» и «Апостольские чтения» включают аудио; плеер раскрывается прямо под кнопкой.", "- **«Глас недели N»** — раскрывает карточку текущего гласа Октоиха: воскресные тропарь, стихира и кондак со звуком.", "- **«Тропари дня»** — раскрывающаяся секция с тропарями и кондаками дня.", "- **«Рядовое чтение»** — раскрывающаяся секция с чтениями Евангелия и Апостола на день; нажатие на ссылку открывает Библию на нужном месте.", "- **«Вечерня», «Утреня», «Часы, литургия»** — быстрый переход к последованию богослужения сразу на выбранной службе.", "", "Аудио «Радио „Вера“» запускается только нажатием кнопки и не включается само.", "", ""])

def step_instr():
    p = "ИНСТРУКЦИЯ.md"
    s = read(p)
    cal_start = s.find("### Календарь (главный экран)")
    cal_end = s.find("### Чти")
    if cal_start < 0 or cal_end < 0 or cal_end <= cal_start:
        sys.exit("!! ИНСТРУКЦИЯ.md: не найден раздел «Календарь»")
    if "Сверху — строка навигации: слева кнопка-меню" in s:
        print("ок: ИНСТРУКЦИЯ.md: раздел «Календарь» уже актуален")
    else:
        s = s[:cal_start] + CAL_NEW + s[cal_end:]
        print("ок: ИНСТРУКЦИЯ.md: раздел «Календарь» переписан")
    write(p, s)
    rep(p, "ИНСТРУКЦИЯ: строка версии в шапке",
        "Версия: **2.0.8** (versionCode 26) · Пакет: `org.azbyka.worships` · Android 7.0 и новее",
        "Версия: **2.3.1** · Пакет: `org.azbyka.worships` · Android 7.0 и новее")
    rep(p, "ИНСТРУКЦИЯ: имя APK в установке",
        "1. Скачайте файл `bogosluzhenie_segodnya_v2.0.8.apk` по ссылке из раздела Releases.",
        "1. Скачайте файл `bogosluzhenie_segodnya.apk` по ссылке из раздела Releases.")
    rep(p, "ИНСТРУКЦИЯ: один QR-код в настройках",
        "- **Установка на телефон** — два QR-кода: слева для Android (ведёт на скачивание APK со страницы последнего релиза на GitHub), справа для iPhone (открывает веб-версию в Safari). Наведите камеру телефона на нужный код.",
        "- **Установка на телефон** — один QR-код, ведёт на страницу «О приложении»: там возможности, веб-версия и APK. Наведите камеру телефона на код; подпись «О приложении» под QR-кодом — тоже ссылка на эту страницу.")
    rep(p, "ИНСТРУКЦИЯ: раздел Библии",
        "- **Библия**: выбор книги и главы, переключение языка (церковнославянский / русский) — в настройках.",
        "- **Библия**: выбор книги и главы.")
    rep(p, "ИНСТРУКЦИЯ: версия в техсведениях",
        "| Версия | 2.0.8 (versionCode 26) |",
        "| Версия | 2.3.1 |")
    rep(p, "ИНСТРУКЦИЯ: SHA-256 убран",
        "| SHA-256 подписи | `aa3f7cf3f86cfd72a88a8fe535a6e5f8cd0cc5f3ffd277ea1669f31d1ea91898` |\n", "")
    rep(p, "ИНСТРУКЦИЯ: размер APK",
        "| Размер APK | ≈ 65 МБ |", "| Размер APK | ≈ 77 МБ |")


TRASH = [
    ("apply-fix-2.2.1.py", "применённый скрипт"),
    ("apply-fix-2.2.4.py", "применённый скрипт"),
    ("apply-fix-2.2.5.py", "применённый скрипт"),
    ("apply-fix-2.2.6.py", "применённый скрипт"),
    ("apply-fix-2.2.7.py", "применённый скрипт"),
    ("apply-fix-2.2.8.py", "применённый скрипт"),
    ("apply-fix-2.2.9.py", "применённый скрипт"),
    ("apply-fix-2.3.0.py", "применённый скрипт"),
    ("apply-fix-ci-2.2.10.py", "применённый скрипт"),
    ("apply-fix-dup-2.3.0.py", "применённый скрипт"),
    ("apply-fix-qr-2.3.0.py", "применённый скрипт"),
    ("apply-release-2.2.0.py", "применённый скрипт"),
    ("apply-release-2.2.10.py", "применённый скрипт"),
    ("apply-release-2.3.0.py", "применённый скрипт"),
    ("apply-task1.py", "одноразовая правка"),
    ("apply-task2.py", "одноразовая правка"),
    ("apply-task4.py", "одноразовая правка"),
    ("apply-task5.py", "одноразовая правка"),
    ("check-task1.mjs", "одноразовая проверка"),
    ("check_state.mjs", "одноразовая диагностика"),
    ("fix_2_1_0b.py", "одноразовая правка"),
    ("bogosluzhenie-2.1.0-changes.tar.gz", "старый пакет обновления"),
    ("INSTRUKCIYA-2.1.0.md", "устаревшая инструкция"),
    ("splash-player-inline.mjs", "дубль патча (актуальный — в src/patches/)"),
    ("triod-postnaya.mjs", "дубль патча (актуальный — в src/patches/)"),
    ("triod-tsvetnaya.mjs", "дубль патча (актуальный — в src/patches/)"),
    ("build_apk.cmd", "локальная сборка не используется"),
    ("shot.js", "временный скрипт"),
    ("shot2.js", "временный скрипт"),
    ("test-results", "трейсы тестов"),
    ("layero-web", "старый деплой-пакет (прод обновляется из репо)"),
]

def step_trash():
    for path, why in TRASH:
        rm(path, why)


def main():
    step_version()
    rep("web/sw.js", "sw.js: VERSION v2037-nav82",
        "const VERSION = 'v2036-nav82';", "const VERSION = 'v2037-nav82';")
    step_handoff()
    step_readme()
    step_instr()
    step_trash()
    print("Готово. Дальше: node tools/build_assets.mjs")


if __name__ == "__main__":
    main()
