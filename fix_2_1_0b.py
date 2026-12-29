# -*- coding: utf-8 -*-
"""
Правки 2.1.0b для проекта «Богослужение сегодня».
Запуск из корня проекта:  python fix_2_1_0b.py
Скрипт идемпотентный: повторный запуск ничего не портит.
"""
import io
import os
import sys


def patch(path, old, new, label):
    if not os.path.exists(path):
        print("[!] {}: файл не найден ({})".format(label, path))
        sys.exit(1)
    with io.open(path, encoding="utf-8") as f:
        s = f.read()
    if new in s:
        print("[OK] {}: уже исправлено".format(label))
        return
    if old not in s:
        print("[!] {}: не нашёл ожидаемый фрагмент в {}".format(label, path))
        print("     Скопируй этот файл и пришли его Алисе в чат.")
        sys.exit(1)
    with io.open(path, "w", encoding="utf-8") as f:
        f.write(s.replace(old, new, 1))
    print("[OK] {}: исправлено".format(label))


def handoff_note():
    path = "HANDOFF.md"
    note = (
        "\n- Устойчивость значка гласа (29.12): на некоторых вариантах страниц azbyka строки "
        "«Глас N» и списка святых лежат вне блока .calendar — из-за этого значок вставлялся "
        "после заголовка, а не в конец календаря. Патч calendar-icon теперь вставляет значок "
        "и карточку строго в конец календарного тела (.splash-calendar-body / .calendar-body) "
        "независимо от структуры страницы. Тесты 13 и 26 сделаны устойчивыми к таймингам и "
        "обеим структурам.\n"
    )
    if not os.path.exists(path):
        print("[skip] HANDOFF.md не найден — заметка не добавлена")
        return
    with io.open(path, encoding="utf-8") as f:
        s = f.read()
    if "Устойчивость значка гласа (29.12)" in s:
        print("[OK] HANDOFF.md: заметка уже есть")
        return
    with io.open(path, "w", encoding="utf-8") as f:
        f.write(s.rstrip() + note)
    print("[OK] HANDOFF.md: заметка добавлена")


def main():
    if not os.path.exists(os.path.join("tools", "build_assets.mjs")):
        print("Запусти скрипт из корня проекта (там, где папка tools и файл package.json).")
        sys.exit(1)

    # 1) Патч calendar-icon: значок гласа всегда в конец календарного тела,
    #    а не в конец блока .calendar (на части страниц azbyka строки «Глас N»
    #    и святых лежат вне .calendar — значок оказывался после заголовка).
    patch(
        "src/patches/calendar-icon.mjs",
        '    const host=root.querySelector(".calendar")||root;\n',
        "    const host=root;\n",
        "calendar-icon: вставка значка в конец всего календарного блока",
    )

    # 2) Тест «Рядовое чтение» (строка ~342): ждать готовности стартового экрана,
    #    а не проверять кнопку с дефолтным 8-секундным таймаутом (флейк на холодном прогоне).
    patch(
        "tests/smoke.spec.mjs",
        r"""  await page.goto('/');
  const btn = page.locator('.splash-readings > .splash-section-btn');
  await expect(btn).toHaveText('Рядовое чтение');""",
        r"""  await page.goto('/');
  // Стартовый экран рендерится после загрузки календаря; в медленных сетях
  // нужно ждать готовности, а не проверять кнопки с дефолтным 8-секундным таймаутом.
  await expect(page.locator('.splash-calendar-body p', { hasText: /^Глас\s+[1-8]/ })).toHaveCount(1, { timeout: 30000 });
  const btn = page.locator('.splash-readings > .splash-section-btn');
  await expect(btn).toHaveText('Рядовое чтение', { timeout: 15000 });""",
        "тест 13 «Рядовое чтение»: ожидание готовности стартового экрана",
    )

    # 3) Тест «значок гласа…» (строка ~844): значок ищем во всём календарном теле,
    #    а не только внутри .calendar — так тест не зависит от структуры страницы azbyka.
    patch(
        "tests/smoke.spec.mjs",
        r"""    const icon = cal.querySelector('.bg-glas-icon');
    const panel = cal.querySelector('.bg-glas-inline');""",
        r"""    const icon = body.querySelector('.bg-glas-icon');
    const panel = body.querySelector('.bg-glas-inline');""",
        "тест 26 «значок гласа»: поиск во всём календарном теле",
    )

    handoff_note()

    print()
    print("Готово. Дальше по порядку:")
    print("  node tools/build_assets.mjs      (сборка; должна показать «применён» у calendar-icon)")
    print("  npm run verify:web               (APP_VERSION 2.1.0)")
    print("  npx playwright test              (ожидается 29 passed)")
    print("  git add -A")
    print("  git commit -m \"2.1.0: автопредзагрузка одного дня, настройки, молитвенное правило и меню-группы, чтение на странице\"")
    print("  git push origin main")
    print("  git tag v2.1.0")
    print("  git push origin v2.1.0")


if __name__ == "__main__":
    main()
