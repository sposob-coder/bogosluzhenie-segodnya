#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Правка репозитория для 2.2.9 «Триодь постная (церковнослав.)».

Запуск из корня репозитория (рядом со скриптом должен лежать triod-postnaya.mjs):

    python apply-fix-2.2.9.py

Что делает:
  1) копирует triod-postnaya.mjs в src/patches/
  2) подключает патч в src/patches/index.mjs (импорт + запись в конце списка patches)
  3) поднимает версию: version.json 2.2.8 -> 2.2.9 (новые notes),
     web/sw.js: v2033-nav82 -> v2034-nav82
  4) добавляет запись в HANDOFF.md (после строки про закреплённый нижний ряд «Чти»)
  5) добавляет Playwright-тест в tests/smoke.spec.mjs
  6) делает тест Триоди устойчивым к сетевой загрузке: ожидание текста
     в модалке (до 90 с) вместо мгновенного чтения после открытия окна

Идемпотентен: повторный запуск ничего не меняет.
"""
import os
import shutil
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = HERE


def rep(path, old, new, what):
    with open(path, encoding='utf-8') as f:
        s = f.read()
    if new in s:
        print('  уже сделано:', what)
        return
    n = s.count(old)
    if n != 1:
        sys.exit('ОШИБКА (%s): найдено %d вхождений вместо 1:\n%r' % (what, n, old[:120]))
    with open(path, 'w', encoding='utf-8') as f:
        f.write(s.replace(old, new))
    print('  ок:', what)


# --- 1) копия патча в src/patches/ ---
dst = os.path.join(REPO, 'src', 'patches', 'triod-postnaya.mjs')
src = os.path.join(HERE, 'triod-postnaya.mjs')
if not os.path.exists(src):
    sys.exit('ОШИБКА: рядом со скриптом нет triod-postnaya.mjs')
if os.path.exists(dst):
    with open(src, encoding='utf-8') as a, open(dst, encoding='utf-8') as b:
        if a.read() != b.read():
            shutil.copyfile(src, dst)
            print('  ок: обновлён src/patches/triod-postnaya.mjs')
        else:
            print('  уже сделано: src/patches/triod-postnaya.mjs')
else:
    shutil.copyfile(src, dst)
    print('  ок: скопирован src/patches/triod-postnaya.mjs')

# --- 2) src/patches/index.mjs: импорт + запись в конец списка patches ---
idx = os.path.join(REPO, 'src', 'patches', 'index.mjs')
rep(
    idx,
    "import { apply as splashRadioBlock } from './splash-radio-block.mjs';",
    "import { apply as splashRadioBlock } from './splash-radio-block.mjs';\n"
    "import { apply as triodPost } from './triod-postnaya.mjs';",
    'импорт патча в index.mjs',
)
rep(
    idx,
    "  {\n"
    "    name: 'splash-radio-block',\n"
    "    apply: splashRadioBlock,\n"
    "    markers: ['/*NAV82_RADIO_BLOCK*/', 'bgRadioFix', 'Аудио радио ВЕРА'],\n"
    "  },\n"
    "];",
    "  {\n"
    "    name: 'splash-radio-block',\n"
    "    apply: splashRadioBlock,\n"
    "    markers: ['/*NAV82_RADIO_BLOCK*/', 'bgRadioFix', 'Аудио радио ВЕРА'],\n"
    "  },\n"
    "  {\n"
    "    name: 'triod-postnaya',\n"
    "    apply: triodPost,\n"
    "    markers: ['TRIOD_SVC_IC=', '\"id\":\"vp-t1\"', '\"id\":\"vp-t2\"', 'BgTriodClean'],\n"
    "  },\n"
    "];",
    'запись в списке patches (конец массива)',
)

# --- 3) version.json и web/sw.js ---
ver = os.path.join(REPO, 'version.json')
rep(
    ver,
    '  "version": "2.2.8",\n'
    '  "released": "2026-12-31",\n'
    '  "notes": "Календарь: надписи кнопок «Календарь дня», «Евангелие дня», «Апостольские чтения» в блоке «Аудио радио ВЕРА» — голубым (#40D2FB).",',
    '  "version": "2.2.9",\n'
    '  "released": "2026-12-31",\n'
    '  "notes": "Чти: в «Великом посте» появились плитки «Триодь постная (церковнослав.) — Часть 1» и «Часть 2» — 139 служб Постной триоди (глава «Последование страстей» на azbyka пустая, пункт пропущен). Службы открываются только текстом: без навигации, переводов и пояснений.",',
    'version.json 2.2.9',
)
rep(
    os.path.join(REPO, 'web', 'sw.js'),
    "const VERSION = 'v2033-nav82';",
    "const VERSION = 'v2034-nav82';",
    'web/sw.js VERSION',
)

# --- 4) HANDOFF.md: запись ---
hand = os.path.join(REPO, 'HANDOFF.md')
rep(
    hand,
    '- Нижний ряд «Чти» закреплён: `Настройки → Помянник → Молитвенное правило`.\n',
    '- Нижний ряд «Чти» закреплён: `Настройки → Помянник → Молитвенное правило`.\n'
    '- 31.12.2026: 2.2.9 — «Триодь постная (церковнослав.)»: в папке «Великий пост» две плитки.\n'
    '  Часть 1 — 111 глав (от Недели о мытаре и фарисее до седмицы ваий), Часть 2 — 28 глав\n'
    '  (от Лазаревой субботы до Великой Субботы; глава 19 «Последование страстей» на azbyka\n'
    '  пустая — пункт пропущен). Внутри — группы седмиц. Службы грузятся с azbyka по требованию\n'
    '  (веб — через /azbyka/, APK — напрямую через CapacitorHttp) и показываются только текстом:\n'
    '  без навигации, переводов и пояснений. Патч: `src/patches/triod-postnaya.mjs` (последний\n'
    '  в списке `patches`); поиск «Чти» учитывает третий уровень вложенности.\n',
    'HANDOFF.md запись 2.2.9',
)

# --- 5) tests/smoke.spec.mjs: новый тест ---
spec = os.path.join(REPO, 'tests', 'smoke.spec.mjs')
with open(spec, encoding='utf-8') as f:
    spec_text = f.read()
TEST_MARK = "test('Триодь постная (церковнослав.): обе части открываются"
if TEST_MARK in spec_text:
    print('  уже сделано: тест в tests/smoke.spec.mjs')
else:
    new_test = """

test('Триодь постная (церковнослав.): обе части открываются, текст без ссылок и переводов', async ({ page }) => {
  test.setTimeout(180000);
  await gotoChita(page);
  await page.locator('[data-rule-id="velikiy-post"]').click();
  const panel = page.locator('.folder-panel');
  await expect(panel.locator('[data-rule-id="vp-t1"]')).toBeVisible();
  await expect(panel.locator('[data-rule-id="vp-t2"]')).toBeVisible();

  for (const [part, folder, tile, expectText] of [
    ['vp-t1', 'vp-t1g-6', 'vp-t1-25', 'Въ понедѣ́льникъ'],
    ['vp-t2', 'vp-t2g-6', 'vp-t2-26', 'Во ст҃ꙋ́ю'],
  ]) {
    await panel.locator(`[data-rule-id="${part}"]`).click();
    await expect(panel.locator(`[data-rule-id="${folder}"]`)).toBeVisible();
    await panel.locator(`[data-rule-id="${folder}"]`).click();
    await panel.locator(`[data-rule-id="${tile}"]`).click();
    const modal = page.locator('.modal-panel').last();
    await expect(modal).toBeVisible({ timeout: 60000 });
    const text = (await modal.textContent()) || '';
    expect(text.length).toBeGreaterThan(2000);
    await expect(modal).toContainText(expectText);
    await expect(modal.locator('a[href]')).toHaveCount(0);
    await modal.locator('.popup-close, .win-close-x, .modal-fab-close').last().click();
    // возврат: группа -> Часть -> «Великий пост»
    await expect(panel.locator(`[data-rule-id="${folder}"]`)).toBeVisible();
    await panel.locator('.popup-close').click();
    await expect(panel.locator(`[data-rule-id="${part}"]`)).toBeVisible();
    await panel.locator('.popup-close').click();
  }
  await panel.locator('.popup-close').click();
  await expect(page.locator('.folder-panel')).toHaveCount(0);
});
"""
    with open(spec, 'w', encoding='utf-8') as f:
        f.write(spec_text + new_test)
    print('  ок: тест добавлен в tests/smoke.spec.mjs')

# --- 6) tests/smoke.spec.mjs: тест Триоди дожидается загрузки контента ---
# Тексты служб грузятся по сети (локальный прокси /azbyka/, затем запасные
# источники). Раньше тест читал текст модалки сразу после открытия окна —
# при живой, но не мгновенной сети контент ещё не успевал появиться.
rep(
    spec,
    """    const modal = page.locator('.modal-panel').last();
    await expect(modal).toBeVisible({ timeout: 60000 });
    const text = (await modal.textContent()) || '';
    expect(text.length).toBeGreaterThan(2000);
    await expect(modal).toContainText(expectText);
""",
    """    const modal = page.locator('.modal-panel').last();
    await expect(modal).toBeVisible({ timeout: 60000 });
    // Контент грузится по сети (локальный прокси, затем запасные источники) —
    // ждём появления текста, а не берём его мгновенно.
    await page.waitForFunction(
      () => [...document.querySelectorAll('.modal-panel')]
        .some((el) => (el.textContent || '').length > 2000),
      undefined,
      { timeout: 90000 }
    );
    const text = (await modal.textContent()) || '';
    expect(text.length).toBeGreaterThan(2000);
    await expect(modal).toContainText(expectText);
""",
    'тест Триоди дожидается загрузки контента',
)

# --- 7) tests/smoke.spec.mjs: правильный порядок возврата в тесте Триоди ---
# Панели заменяют друг друга, молитвенная модалка НЕ меняет панель: после её
# закрытия панель остаётся на службах группы. Возврат: службы -> группа ->
# Часть -> «Великий пост» — три закрытия, а не три проверки групп.
rep(
    spec,
    """    await modal.locator('.popup-close, .win-close-x, .modal-fab-close').last().click();
    // возврат: группа -> Часть -> «Великий пост»
    await expect(panel.locator(`[data-rule-id="${folder}"]`)).toBeVisible();
    await panel.locator('.popup-close').click();
    await expect(panel.locator(`[data-rule-id="${part}"]`)).toBeVisible();
    await panel.locator('.popup-close').click();
  }
  await panel.locator('.popup-close').click();
  await expect(page.locator('.folder-panel')).toHaveCount(0);
""",
    """    await modal.locator('.popup-close, .win-close-x, .modal-fab-close').last().click();
    // возврат: службы группы -> группа -> Часть (панели заменяют друг друга,
    // молитвенная модалка панель не меняет)
    await expect(panel.locator(`[data-rule-id="${tile}"]`)).toBeVisible();
    await panel.locator('.popup-close').click();
    await expect(panel.locator(`[data-rule-id="${folder}"]`)).toBeVisible();
    await panel.locator('.popup-close').click();
    await expect(panel.locator(`[data-rule-id="${part}"]`)).toBeVisible();
  }
  await panel.locator('.popup-close').click();
  await expect(page.locator('.folder-panel')).toHaveCount(0);
""",
    'возврат в тесте Триоди: панели заменяются, модалка их не меняет',
)

print('\nГотово. Дальше по чеклисту: node tools/build_assets.mjs -> npx playwright test -> git add/commit/push -> тег v2.2.9 -> APK -> promote в Layero.')
