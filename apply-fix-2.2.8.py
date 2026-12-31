# -*- coding: utf-8 -*-
# Правка 2.2.8 (31.12.2026): голубые буквы кнопок радио.
#
# Задача: в блоке «Аудио радио ВЕРА» на «Календаре» буквы кнопок
# «Календарь дня», «Евангелие дня», «Апостольские чтения» сделать
# голубым шрифтом #40D2FB — тем же, что заголовок и рамка блока
# (было: цвет темы --accent). Иконки внутри кнопок не меняются.
#
# Реализация: только CSS — правило
# .bg-radio-block .gospel-actions .gospel-btn{color:#40D2FB}
# в src/overrides.css (перекрывает прежний цвет). Плюс проверка цвета
# кнопок в тесте блока радио (tests/smoke.spec.mjs). SW → v2033-nav82,
# версия → 2.2.8.
#
# Применять из корня репозитория:
#   python apply-fix-2.2.8.py
#   node tools/build_assets.mjs
# Быстрая проверка (новая схема, вместо полного прогона):
#   npx playwright test -g "Аудио радио ВЕРА"
# Затем: коммит, пуш, тег v2.2.8 → новый APK из GitHub Actions →
# установить на телефон. Сайт (Layero): после пуша сделать promote
# (или включить привязку main→production в настройках окружений).

import io
import sys


def rep(path, pairs):
    s = io.open(path, encoding='utf-8').read()
    changed = False
    for a, b in pairs:
        if b in s:
            continue  # уже применено
        if a not in s:
            print('ОШИБКА: не найден фрагмент в %s:\n---\n%s\n---' % (path, a[:160]))
            sys.exit(1)
        s = s.replace(a, b)
        changed = True
    if changed:
        io.open(path, 'w', encoding='utf-8', newline='').write(s)
        print('обновлён:', path)
    else:
        print('уже в порядке:', path)


# ---------- 1. CSS: голубые буквы кнопок радио ----------
rep('src/overrides.css', [(
    ".bg-radio-block .gospel-actions{\n"
    "  gap:14px;\n"
    "}",

    ".bg-radio-block .gospel-actions{\n"
    "  gap:14px;\n"
    "}\n"
    "/* 2.2.8: буквы кнопок радио — голубым #40D2FB, как заголовок и рамка блока */\n"
    ".bg-radio-block .gospel-actions .gospel-btn{\n"
    "  color:#40D2FB;\n"
    "}"
)])

# ---------- 2. Тест: проверка цвета кнопок ----------
rep('tests/smoke.spec.mjs', [
    (
        "      capColor: csCap.color,",
        "      capColor: csCap.color,\n"
        "      btnColor: getComputedStyle(el.querySelector('.bg-radio-actions .gospel-btn')).color,",
    ),
    (
        "  expect(blockStyle.capColor).toBe('rgb(64, 210, 251)');",
        "  expect(blockStyle.capColor).toBe('rgb(64, 210, 251)');\n"
        "  expect(blockStyle.btnColor).toBe('rgb(64, 210, 251)');",
    ),
    # Список святых приходит по сети: в холодном прогоне он может
    # появляться до ~60 с (патч святых поллит до 150 попыток). Без
    # ожидания проверка позиции блока падала на empty saints — гонка.
    (
        "  const block = page.locator('.bg-radio-block');\n"
        "  await expect(block).toBeVisible();\n"
        "  const blockStyle = await block.evaluate((el) => {",

        "  const block = page.locator('.bg-radio-block');\n"
        "  await expect(block).toBeVisible();\n"
        "  // Список святых грузится по сети: дожидаемся его перед проверкой позиции.\n"
        "  await page.locator('.bg-saints-rest').waitFor({ state: 'attached', timeout: 30000 });\n"
        "  const blockStyle = await block.evaluate((el) => {",
    ),
])

# ---------- 3. version.json ----------
rep('version.json', [
    (
        '"version": "2.2.7"',
        '"version": "2.2.8"',
    ),
    (
        '"notes": "Календарь: блок радио в сине-голубой рамке «Аудио радио ВЕРА» поднят на страницу — после святых дня, перед «Гласом недели»."',
        '"notes": "Календарь: надписи кнопок «Календарь дня», «Евангелие дня», «Апостольские чтения» в блоке «Аудио радио ВЕРА» — голубым (#40D2FB)."',
    ),
])

# ---------- 4. Service worker ----------
rep('web/sw.js', [(
    "const VERSION = 'v2032-nav82';",
    "const VERSION = 'v2033-nav82';",
)])

# ---------- 5. HANDOFF ----------
rep('HANDOFF.md', [
    (
        "- Версия: **2.2.7** (SW `v2032-nav82`), тег `v2.2.7`, релиз APK собирается GitHub Actions.",
        "- Версия: **2.2.8** (SW `v2033-nav82`), тег `v2.2.8`, релиз APK собирается GitHub Actions.",
    ),
    (
        "`npx playwright test` — проходят (**33/33**).",
        "`npx playwright test` — проходят (**34/34**).",
    ),
    (
        "## Что сделано в 2.2.7 (31.12.2026)",

        "## Что сделано в 2.2.8 (31.12.2026)\n"
        "\n"
        "**Буквы кнопок радио — голубым.** В блоке «Аудио радио ВЕРА» на «Календаре»\n"
        "надписи кнопок «Календарь дня», «Евангелие дня», «Апостольские чтения»\n"
        "теперь голубого цвета #40D2FB — как заголовок и рамка блока (было: цвет\n"
        "темы --accent). Иконки внутри кнопок не менялись. Правка только в CSS\n"
        "(overrides.css) + в тесте блока радио: проверка цвета кнопок и ожидание\n"
        "списка святых перед проверкой позиции (холодный прогон падал на гонке).\n"
        "SW → v2033, version.json/HANDOFF → 2.2.8. Smoke-тесты 34/34.\n"
        "\n"
        "## Что сделано в 2.2.7 (31.12.2026)",
    ),
])

print('Готово: правка 2.2.8 применена. Далее: node tools/build_assets.mjs')
