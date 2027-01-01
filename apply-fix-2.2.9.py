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
  7) правильный порядок возврата в тесте Триоди (панели заменяют друг друга)
  8) src/overrides.css: славянский шрифт Hirmos Ponomar (как на azbyka) и
     красные рубрики служб Триоди; шрифт извлекается из CSS azbyka и
     встраивается data-URI (офлайн, без внешних запросов)
  9) src/overrides.css: оглавление Триоди списком ссылок (как на azbyka):
     без иконок, славянским шрифтом, красный заголовок панели
 10) тест Триоди: переход без групп-седмиц (Часть -> список -> служба)
 11) тест Триоди: стрелка «следующая служба» в конце и переход по ней
     (заголовок окна должен смениться на заголовок следующей главы)
 12) копия патча «Триодь цветная» в src/patches/
 13) src/patches/index.mjs: подключение патча «Триодь цветная»
 14) src/overrides.css: оглавление цветной Триоди списком (как на azbyka)
 15) тест «Триодь цветная»: 8 седмиц, Вознесение, стрелка на следующую службу
 16) тест «Пасхальный период»: в панели Пасхи стало 8 пунктов (+плитка цветной)
 17) тест Триоди: точные заголовки в nextTitle (без запятой у jm; юс малый)
 18) тест Триоди: ждать контент именно служебной модалки, а не панели оглавления
 19) копия патча «Плеер в голубом блоке» в src/patches/
 20) src/patches/index.mjs: подключение патча «Плеер в голубом блоке»
 21) src/overrides.css: плеер радио ВЕРА — inline-стили в голубом блоке
 22) тест «плеер радио ВЕРА открывается в голубом блоке…» в tests/smoke.spec.mjs
 23) src/overrides.css: полные церковнославянские шрифты Ponomar и Triodion
     (SIL OFL, github.com/slavonic) вместо старого Hirmos-woff с azbyka,
     который на Chrome/Windows даёт разрывы после букв с ударением;
     порядок: Ponomar -> Triodion -> Hirmos Ponomar (резерв)
 24) src/overrides.css: ровные зазоры секций стартового экрана — кнопка
     «Глас недели» приклеивается к концу календаря, а нижний паддинг
     календаря на десктопе (32px) давал неровный зазор до «Тропарей дня»;
     после правки все секции разделены единым flex-gap (14px)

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


def rep_opt(path, old, new, what):
    """Как rep, но если старый текст уже не найти (шаг перекрыт более новой
    правкой), это не ошибка — шаг пропускается с пометкой."""
    with open(path, encoding='utf-8') as f:
        s = f.read()
    if new in s:
        print('  уже сделано:', what)
        return
    if old not in s:
        print('  пропуск (шаг перекрыт более новой правкой):', what)
        return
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
rep_opt(
    idx,
    "import { apply as splashRadioBlock } from './splash-radio-block.mjs';",
    "import { apply as splashRadioBlock } from './splash-radio-block.mjs';\n"
    "import { apply as triodPost } from './triod-postnaya.mjs';",
    'импорт патча в index.mjs',
)
rep_opt(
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
# Шаг перекрывается более новой правкой 18) — потому rep_opt.
rep_opt(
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
rep_opt(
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

# --- 8) src/overrides.css: славянский шрифт Hirmos Ponomar и красные рубрики ---
# Службы Триоди приходят с azbyka с классами .ponomar/.h6cc/.color-red, но эти
# классы в приложении не оформлены. Добавляем: шрифт Hirmos Ponomar (SIL OFL,
# свободный), встроенный data-URI (офлайн), правила для обёртки .bg-triod-slav
# (её добавляет обновлённый triod-postnaya.mjs в BgTriodClean).
ovr = os.path.join(REPO, 'src', 'overrides.css')
with open(ovr, encoding='utf-8') as f:
    ovr_text = f.read()
MARK8 = '=== 2.2.9: Триодь постная (церковнослав.)'
if MARK8 in ovr_text:
    print('  уже сделано: CSS славянского шрифта в src/overrides.css')
else:
    import re as _re
    import urllib.request
    page_url = ('https://azbyka.ru/otechnik/Pravoslavnoe_Bogosluzhenie/'
                'triod-postnaja-na-tserkovnoslavjanskom-jazyke-chast-1/25')
    try:
        html = urllib.request.urlopen(page_url, timeout=30).read().decode('utf-8')
        m = _re.search(r'href="(/otechnik/assets/styles/book/book-content-[^"]+\.css)"', html)
        if not m:
            sys.exit('ОШИБКА: на странице azbyka не найден book-content CSS')
        css_url = 'https://azbyka.ru' + m.group(1)
        css = urllib.request.urlopen(css_url, timeout=60).read().decode('utf-8')
        b = _re.search(
            r'@font-face\{font-family:hirmosponomar;src:url\(data:application/x-font-woff;'
            r'charset=utf-8;base64,([A-Za-z0-9+/=]+)\)', css)
        if not b:
            sys.exit('ОШИБКА: в CSS azbyka не найден шрифт hirmosponomar')
        block = (
            '\n/* === 2.2.9: Триодь постная (церковнослав.) — славянское начертание и красные рубрики === */\n'
            '/* Шрифт Hirmos Ponomar (SIL OFL), как на azbyka.ru; встроен data-URI, чтобы работать офлайн. */\n'
            "@font-face{font-family:'Hirmos Ponomar';src:url(data:application/x-font-woff;charset=utf-8;base64,"
            + b.group(1) + ") format('woff');font-weight:400;font-style:normal;font-display:swap}\n"
            ".bg-triod-slav{font-family:'Hirmos Ponomar','Times New Roman',serif}\n"
            ".bg-triod-slav p{font-family:'Hirmos Ponomar','Times New Roman',serif!important;line-height:1.62}\n"
            ".bg-triod-slav p.h6cc{text-align:center;margin:9px 3em 12px}\n"
            ".bg-triod-slav .color-red{color:#d00}\n"
            ".modal-panel:has(.bg-triod-slav) .modal-head h2{font-family:'Hirmos Ponomar','Times New Roman',serif}\n"
        )
        with open(ovr, 'a', encoding='utf-8') as f:
            f.write(block)
        print('  ок: CSS славянского шрифта и рубрик добавлен в src/overrides.css')
    except OSError as exc:
        sys.exit('ОШИБКА: не удалось получить шрифт с azbyka.ru (%s).\n'
                 'Проверьте сеть и запустите скрипт ещё раз.' % exc)

# --- 9) src/overrides.css: оглавление Триоди списком (как на azbyka) ---
# Панель части Триоди рендерится теми же плитками, что и другие папки «Чти».
# Скоупим правила через :has() по data-rule-id служб (vp-t1-… / vp-t2-…),
# чтобы не задеть другие панели: плитки превращаются в строки-ссылки
# славянским шрифтом, иконки скрываются, заголовок панели — красный.
with open(ovr, encoding='utf-8') as f:
    ovr_text = f.read()
MARK9 = '=== 2.2.9: Триодь постная — оглавление'
if MARK9 in ovr_text:
    print('  уже сделано: CSS оглавления Триоди в src/overrides.css')
else:
    toc_css = '\n'.join([
        '',
        '/* === 2.2.9: Триодь постная — оглавление списком, как на azbyka === */',
        '.folder-panel:has([data-rule-id^="vp-t1-"]) .rule-desk-grid,',
        '.folder-panel:has([data-rule-id^="vp-t2-"]) .rule-desk-grid'
        '{display:block;grid-template-columns:none;gap:0;padding:6px 2px}',
        '.folder-panel:has([data-rule-id^="vp-t1-"]) .rule-icon,',
        '.folder-panel:has([data-rule-id^="vp-t2-"]) .rule-icon'
        '{display:block;width:100%;background:none;border:none;box-shadow:none;border-radius:0;padding:7px 2px;gap:0}',
        '.folder-panel:has([data-rule-id^="vp-t1-"]) .rule-ic,',
        '.folder-panel:has([data-rule-id^="vp-t2-"]) .rule-ic{display:none!important}',
        '.folder-panel:has([data-rule-id^="vp-t1-"]) .rule-lbl,',
        '.folder-panel:has([data-rule-id^="vp-t2-"]) .rule-lbl'
        "{display:block;min-height:0;font-family:'Hirmos Ponomar','Times New Roman',serif;"
        "font-weight:700;font-size:1.02em;line-height:1.55;color:#6b4a24;text-align:left;"
        "hyphens:none;text-decoration:underline;text-decoration-thickness:1px;"
        'text-decoration-color:rgba(0,0,0,.18)}',
        '.folder-panel:has([data-rule-id^="vp-t1-"]) .modal-head h2,',
        '.folder-panel:has([data-rule-id^="vp-t2-"]) .modal-head h2'
        "{font-family:'Hirmos Ponomar','Times New Roman',serif;color:#d00}",
        '',
    ])
    with open(ovr, 'a', encoding='utf-8') as f:
        f.write(toc_css)
    print('  ок: CSS оглавления Триоди добавлен в src/overrides.css')

# --- 9b) src/overrides.css: стрелка «следующая служба» внизу службы ---
with open(ovr, encoding='utf-8') as f:
    ovr_text = f.read()
MARK10 = '=== 2.2.9: Триодь постная — переход к следующей службе'
if MARK10 in ovr_text:
    print('  уже сделано: CSS стрелки Триоди в src/overrides.css')
else:
    nav_css = '\n'.join([
        '',
        '/* === 2.2.9: Триодь постная — переход к следующей службе === */',
        ".bg-triod-nav{margin:1.8em auto .6em;text-align:center;"
        "font-family:'Hirmos Ponomar','Times New Roman',serif;font-weight:700;"
        'font-size:1.05em;line-height:1.5;cursor:pointer;color:#6b4a24;'
        'text-decoration:underline;text-decoration-thickness:1px;'
        'text-decoration-color:rgba(0,0,0,.18)}',
        '.bg-triod-nav .bg-triod-arrow{color:#d00;text-decoration:none;margin-right:.4em}',
        '',
    ])
    with open(ovr, 'a', encoding='utf-8') as f:
        f.write(nav_css)
    print('  ок: CSS стрелки Триоди добавлен в src/overrides.css')

# --- 10) тест Триоди: переход без групп-седмиц (Часть -> список -> служба) ---
spec = os.path.join(REPO, 'tests', 'smoke.spec.mjs')
with open(spec, encoding='utf-8') as f:
    spec_text = f.read()
if 'vp-t1g-6' not in spec_text:
    print('  уже сделано: тест Триоди без групп-седмиц')
else:
    old_loop = '\n'.join([
        "  for (const [part, folder, tile, expectText] of [",
        "    ['vp-t1', 'vp-t1g-6', 'vp-t1-25', 'Въ понедѣ́льникъ'],",
        "    ['vp-t2', 'vp-t2g-6', 'vp-t2-26', 'Во ст҃ꙋ́ю'],",
        "  ]) {",
        '    await panel.locator(`[data-rule-id="${part}"]`).click();',
        '    await expect(panel.locator(`[data-rule-id="${folder}"]`)).toBeVisible();',
        '    await panel.locator(`[data-rule-id="${folder}"]`).click();',
        '    await panel.locator(`[data-rule-id="${tile}"]`).click();',
        '',
    ])
    new_loop = '\n'.join([
        "  for (const [part, tile, expectText] of [",
        "    ['vp-t1', 'vp-t1-25', 'Въ понедѣ́льникъ'],",
        "    ['vp-t2', 'vp-t2-26', 'Во ст҃ꙋ́ю'],",
        "  ]) {",
        '    await panel.locator(`[data-rule-id="${part}"]`).click();',
        '    await panel.locator(`[data-rule-id="${tile}"]`).click();',
        '',
    ])
    old_back = '\n'.join([
        '    await expect(panel.locator(`[data-rule-id="${tile}"]`)).toBeVisible();',
        "    await panel.locator('.popup-close').click();",
        '    await expect(panel.locator(`[data-rule-id="${folder}"]`)).toBeVisible();',
        "    await panel.locator('.popup-close').click();",
        '    await expect(panel.locator(`[data-rule-id="${part}"]`)).toBeVisible();',
        '',
    ])
    new_back = '\n'.join([
        '    await expect(panel.locator(`[data-rule-id="${tile}"]`)).toBeVisible();',
        "    await panel.locator('.popup-close').click();",
        '    await expect(panel.locator(`[data-rule-id="${part}"]`)).toBeVisible();',
        '',
    ])
    if old_loop not in spec_text or old_back not in spec_text:
        sys.exit('ОШИБКА: в тесте не найдены ожидаемые блоки Триоди (vp-t1g-…).')
    cmt_old = ('    // возврат: службы группы -> группа -> Часть (панели заменяют друг друга,\n'
               '    // молитвенная модалка панель не меняет)')
    cmt_new = ('    // возврат: список служб -> Часть (панели заменяют друг друга,\n'
               '    // молитвенная модалка панель не меняет)')
    spec_text = spec_text.replace(old_loop, new_loop).replace(old_back, new_back)
    if cmt_old in spec_text:
        spec_text = spec_text.replace(cmt_old, cmt_new)
    with open(spec, 'w', encoding='utf-8') as f:
        f.write(spec_text)
    print('  ок: тест Триоди переписан (без групп-седмиц)')

# --- 11) тест Триоди: стрелка «следующая служба» в конце ---
with open(spec, encoding='utf-8') as f:
    spec_text = f.read()
if 'nextTitle' in spec_text:
    print('  уже сделано: тест стрелки Триоди')
else:
    old_arr = '\n'.join([
        "  for (const [part, tile, expectText] of [",
        "    ['vp-t1', 'vp-t1-25', 'Въ понедѣ́льникъ'],",
        "    ['vp-t2', 'vp-t2-26', 'Во ст҃ꙋ́ю'],",
        "  ]) {",
        '',
    ])
    new_arr = '\n'.join([
        "  for (const [part, tile, expectText, nextTitle] of [",
        "    ['vp-t1', 'vp-t1-25', 'Въ понедѣ́льникъ', 'Ѡ҆ часѣ̀ девѧ́томъ'],",
        "    ['vp-t2', 'vp-t2-26', 'Во ст҃ꙋ́ю', 'Статїѧ̀ втора́ѧ'],",
        "  ]) {",
        '',
    ])
    old_check = """    await expect(modal.locator('a[href]')).toHaveCount(0);
    await modal.locator('.popup-close, .win-close-x, .modal-fab-close').last().click();"""
    new_check = """    await expect(modal.locator('a[href]')).toHaveCount(0);
    // стрелка «следующая служба» и переход по ней
    await expect(modal.locator('.bg-triod-nav')).toHaveCount(1);
    await modal.locator('.bg-triod-nav').click();
    await expect(modal.locator('.modal-head h2')).toHaveText(nextTitle);

    await modal.locator('.popup-close, .win-close-x, .modal-fab-close').last().click();"""
    if old_arr not in spec_text or old_check not in spec_text:
        sys.exit('ОШИБКА: в тесте Триоди не найдены блоки для проверки стрелки.')
    spec_text = spec_text.replace(old_arr, new_arr).replace(old_check, new_check)
    with open(spec, 'w', encoding='utf-8') as f:
        f.write(spec_text)
    print('  ок: тест стрелки Триоди добавлен')

# --- 12) копия патча «Триодь цветная» в src/patches/ ---
dst2 = os.path.join(REPO, 'src', 'patches', 'triod-tsvetnaya.mjs')
src2 = os.path.join(HERE, 'triod-tsvetnaya.mjs')
if not os.path.exists(src2):
    sys.exit('ОШИБКА: рядом со скриптом нет triod-tsvetnaya.mjs')
if os.path.exists(dst2):
    with open(src2, encoding='utf-8') as a, open(dst2, encoding='utf-8') as b:
        if a.read() != b.read():
            shutil.copyfile(src2, dst2)
            print('  ок: обновлён src/patches/triod-tsvetnaya.mjs')
        else:
            print('  уже сделано: src/patches/triod-tsvetnaya.mjs')
else:
    shutil.copyfile(src2, dst2)
    print('  ок: скопирован src/patches/triod-tsvetnaya.mjs')

# --- 13) src/patches/index.mjs: подключение патча «Триодь цветная» ---
idx = os.path.join(REPO, 'src', 'patches', 'index.mjs')
with open(idx, encoding='utf-8') as f:
    idx_s = f.read()
if "from './triod-tsvetnaya.mjs'" in idx_s and "name: 'triod-tsvetnaya'" in idx_s:
    print('  уже сделано: src/patches/index.mjs (Триодь цветная)')
else:
    imp_old = "import { apply as triodPost } from './triod-postnaya.mjs';"
    entry_old = """  {
    name: 'triod-postnaya',
    apply: triodPost,
    markers: ['TRIOD_SVC_IC=', '"id":"vp-t1"', '"id":"vp-t2"', 'BgTriodClean'],
  },
"""
    entry_new = entry_old + """  {
    name: 'triod-tsvetnaya',
    apply: triodTsvet,
    markers: ['"id":"pc-t1"', '"id":"pc-g1"', '"id":"pc-g8"', 'BgTriodNextC', 'triod-c/'],
  },
"""
    for frag, what in ((imp_old, 'импорт triodPost'), (entry_old, 'запись triod-postnaya')):
        if frag not in idx_s:
            sys.exit('ОШИБКА: в src/patches/index.mjs не найдено: ' + what)
    idx_s = idx_s.replace(imp_old, imp_old + "\nimport { apply as triodTsvet } from './triod-tsvetnaya.mjs';")
    idx_s = idx_s.replace(entry_old, entry_new)
    with open(idx, 'w', encoding='utf-8') as f:
        f.write(idx_s)
    print('  ок: src/patches/index.mjs — Триодь цветная подключена')

# --- 14) src/overrides.css: оглавление цветной Триоди списком ---
with open(ovr, encoding='utf-8') as f:
    ovr_text = f.read()
MARK11 = '=== 2.2.9: Триодь цветная — оглавление списком'
if MARK11 in ovr_text:
    print('  уже сделано: CSS оглавления цветной Триоди в src/overrides.css')
else:
    tsv_css = '\n'.join([
        '',
        '/* === 2.2.9: Триодь цветная — оглавление списком === */',
        '.folder-panel:has([data-rule-id^="pc-t1-"]) .rule-desk-grid,',
        '.folder-panel:has([data-rule-id^="pc-g"]) .rule-desk-grid'
        '{display:block;grid-template-columns:none;gap:0;padding:6px 2px}',
        '.folder-panel:has([data-rule-id^="pc-t1-"]) .rule-icon,',
        '.folder-panel:has([data-rule-id^="pc-g"]) .rule-icon'
        '{display:block;width:100%;background:none;border:none;box-shadow:none;'
        'border-radius:0;padding:7px 2px;gap:0}',
        '.folder-panel:has([data-rule-id^="pc-t1-"]) .rule-ic,',
        '.folder-panel:has([data-rule-id^="pc-g"]) .rule-ic{display:none!important}',
        '.folder-panel:has([data-rule-id^="pc-t1-"]) .rule-lbl,',
        '.folder-panel:has([data-rule-id^="pc-g"]) .rule-lbl'
        "{display:block;min-height:0;font-family:'Hirmos Ponomar','Times New Roman',serif;"
        'font-weight:700;font-size:1.02em;line-height:1.55;color:#6b4a24;text-align:left;'
        'hyphens:none;text-decoration:underline;text-decoration-thickness:1px;'
        'text-decoration-color:rgba(0,0,0,.18)}',
        '.folder-panel:has([data-rule-id^="pc-t1-"]) .modal-head h2,',
        '.folder-panel:has([data-rule-id^="pc-g"]) .modal-head h2'
        "{font-family:'Hirmos Ponomar','Times New Roman',serif;color:#d00}",
        '',
    ])
    with open(ovr, 'a', encoding='utf-8') as f:
        f.write(tsv_css)
    print('  ок: CSS оглавления цветной Триоди добавлен в src/overrides.css')

# --- 15) тест «Триодь цветная»: 8 седмиц, Вознесение, стрелка ---
with open(spec, encoding='utf-8') as f:
    spec_text = f.read()
MARK36 = 'Триодь цветная (церковнослав.): седмицы и Вознесение открываются'
if MARK36 in spec_text:
    print('  уже сделано: тест Триоди цветной')
else:
    test36 = '''

test('Триодь цветная (церковнослав.): седмицы и Вознесение открываются, стрелка на следующую службу', async ({ page }) => {
  test.setTimeout(180000);
  await gotoChita(page);
  await page.locator('[data-rule-id="pascha"]').click();
  const panel = page.locator('.folder-panel');
  await expect(panel.locator('[data-rule-id="pc-t1"]')).toBeVisible();
  await panel.locator('[data-rule-id="pc-t1"]').click();
  await expect(panel.locator('[data-rule-id="pc-g1"]')).toBeVisible();
  await expect(panel.locator('[data-rule-id="pc-g8"]')).toBeVisible();
  await panel.locator('[data-rule-id="pc-g6"]').click();
  await expect(panel.locator('[data-rule-id="pc-t1-6-5"]')).toBeVisible();
  await panel.locator('[data-rule-id="pc-t1-6-5"]').click();
  const modal = page.locator('.modal-panel').last();
  await expect(modal).toBeVisible({ timeout: 60000 });
  await expect(modal.locator('.modal-head h2')).toHaveText('Четверг. Вознесе́ние Госпо́дне');
  await page.waitForFunction(
    () => [...document.querySelectorAll('.modal-panel')]
      .some((el) => (el.textContent || '').length > 2000),
    undefined,
    { timeout: 90000 }
  );
  const text = (await modal.textContent()) || '';
  expect(text.length).toBeGreaterThan(2000);
  await expect(modal.locator('a[href]')).toHaveCount(0);
  await expect(modal.locator('.bg-triod-nav')).toHaveCount(1);
  await modal.locator('.bg-triod-nav').click();
  await expect(modal.locator('.modal-head h2')).toHaveText('Пятница');
  await modal.locator('.popup-close, .win-close-x, .modal-fab-close').last().click();
  await expect(panel.locator('[data-rule-id="pc-t1-6-5"]')).toBeVisible();
  await panel.locator('.popup-close').click();
  await expect(panel.locator('[data-rule-id="pc-g6"]')).toBeVisible();
  await panel.locator('.popup-close').click();
  await expect(panel.locator('[data-rule-id="pc-t1"]')).toBeVisible();
  await panel.locator('.popup-close').click();
  await expect(page.locator('.folder-panel')).toHaveCount(0);
});
'''
    with open(spec, 'a', encoding='utf-8') as f:
        f.write(test36)
    print('  ок: тест Триоди цветной добавлен')

# --- 16) тест «Пасхальный период»: в панели Пасхи стало 8 пунктов ---
with open(spec, encoding='utf-8') as f:
    spec_text = f.read()
if "'pc-t1']" in spec_text and 'toHaveCount(8)' in spec_text:
    print('  уже сделано: тест Пасхального периода (8 пунктов)')
else:
    old_p = """  await expect(panel.locator('[data-rule-id]')).toHaveCount(7);
  for (const id of ['pa-calendar', 'pa-tropar', 'pa-chasy', 'pa-kanon', 'pa-pesnopeniya', 'pa-pravilo', 'pa-znachenie']) {"""
    new_p = """  await expect(panel.locator('[data-rule-id]')).toHaveCount(8);
  for (const id of ['pa-calendar', 'pa-tropar', 'pa-chasy', 'pa-kanon', 'pa-pesnopeniya', 'pa-pravilo', 'pa-znachenie', 'pc-t1']) {"""
    if old_p not in spec_text:
        sys.exit('ОШИБКА: в тесте Пасхального периода не найден блок со счётом пунктов.')
    spec_text = spec_text.replace(old_p, new_p)
    with open(spec, 'w', encoding='utf-8') as f:
        f.write(spec_text)
    print('  ок: тест Пасхального периода — 8 пунктов')

# --- 17) тест Триоди: точные заголовки в nextTitle (запятая у jm — БЕЗ неё; юс малый) ---
with open(spec, encoding='utf-8') as f:
    spec_text = f.read()
fixes = [
    ("    ['vp-t1', 'vp-t1-25', 'Въ понедѣ́льникъ', 'Ѡ҆ часѣ̀ девѧ́томъ,'],",
     "    ['vp-t1', 'vp-t1-25', 'Въ понедѣ́льникъ', 'Ѡ҆ часѣ̀ девѧ́томъ'],"),
    ("    ['vp-t2', 'vp-t2-26', 'Во ст҃ꙋ́ю', 'Статїѧ̀ втора́я'],",
     "    ['vp-t2', 'vp-t2-26', 'Во ст҃ꙋ́ю', 'Статїѧ̀ втора́ѧ'],"),
]
changed = 0
for a, b in fixes:
    if a in spec_text:
        spec_text = spec_text.replace(a, b)
        changed += 1
if changed:
    with open(spec, 'w', encoding='utf-8') as f:
        f.write(spec_text)
    print('  ок: заголовки nextTitle в тесте уточнены')
else:
    print('  уже сделано: заголовки nextTitle в тесте')

# --- 18) тест Триоди: ждать контент именно служебной модалки, а не панели оглавления ---
with open(spec, encoding='utf-8') as f:
    spec_text = f.read()
weak_wait = """    await page.waitForFunction(
      () => [...document.querySelectorAll('.modal-panel')]
        .some((el) => (el.textContent || '').length > 2000),
      undefined,
      { timeout: 90000 }
    );"""
strong_wait = """    await page.waitForFunction(
      () => {
        const ps = [...document.querySelectorAll('.modal-panel')];
        const p = ps[ps.length - 1];
        return !!(p && p.classList.contains('content-panel') &&
          (p.textContent || '').length > 2000);
      },
      undefined,
      { timeout: 90000 }
    );"""
if strong_wait in spec_text:
    print('  уже сделано: строгое ожидание контента в тесте Триоди')
elif weak_wait in spec_text:
    spec_text = spec_text.replace(weak_wait, strong_wait)
    with open(spec, 'w', encoding='utf-8') as f:
        f.write(spec_text)
    print('  ок: строгое ожидание контента в тесте Триоди')
else:
    sys.exit('ОШИБКА: в тесте Триоди не найден блок ожидания контента.')

# --- 19) копия патча «Плеер в голубом блоке» в src/patches/ ---
dst3 = os.path.join(REPO, 'src', 'patches', 'splash-player-inline.mjs')
src3 = os.path.join(HERE, 'splash-player-inline.mjs')
if not os.path.exists(src3):
    sys.exit('ОШИБКА: рядом со скриптом нет splash-player-inline.mjs')
if os.path.exists(dst3):
    with open(src3, encoding='utf-8') as a, open(dst3, encoding='utf-8') as b:
        if a.read() != b.read():
            shutil.copyfile(src3, dst3)
            print('  ок: обновлён src/patches/splash-player-inline.mjs')
        else:
            print('  уже сделано: src/patches/splash-player-inline.mjs')
else:
    shutil.copyfile(src3, dst3)
    print('  ок: скопирован src/patches/splash-player-inline.mjs')

# --- 20) src/patches/index.mjs: подключение патча «Плеер в голубом блоке» ---
with open(idx, encoding='utf-8') as f:
    idx_s = f.read()
if "from './splash-player-inline.mjs'" in idx_s and "name: 'splash-player-inline'" in idx_s:
    print('  уже сделано: src/patches/index.mjs (Плеер в голубом блоке)')
else:
    imp2 = "import { apply as triodTsvet } from './triod-tsvetnaya.mjs';"
    if imp2 not in idx_s:
        sys.exit('ОШИБКА: в src/patches/index.mjs не найден импорт triodTsvet (шаг 13).')
    entry_tail = "    markers: ['\"id\":\"pc-t1\"', '\"id\":\"pc-g1\"', '\"id\":\"pc-g8\"', 'BgTriodNextC', 'triod-c/'],\n  },\n];"
    if entry_tail not in idx_s:
        sys.exit('ОШИБКА: в src/patches/index.mjs не найдена запись triod-tsvetnaya (шаг 13).')
    idx_s = idx_s.replace(imp2, imp2 + "\nimport { apply as splashPlayerInline } from './splash-player-inline.mjs';")
    idx_s = idx_s.replace(entry_tail, "    markers: ['\"id\":\"pc-t1\"', '\"id\":\"pc-g1\"', '\"id\":\"pc-g8\"', 'BgTriodNextC', 'triod-c/'],\n  },\n  {\n    name: 'splash-player-inline',\n    apply: splashPlayerInline,\n    markers: ['/*NAV82_PLAYER_INLINE*/', 'BgGospelPortal', 'bg-radio-player-slot'],\n  },\n];")
    with open(idx, 'w', encoding='utf-8') as f:
        f.write(idx_s)
    print('  ок: src/patches/index.mjs — Плеер в голубом блоке подключен')

# --- 21) src/overrides.css: плеер радио ВЕРА — inline-стили в голубом блоке ---
with open(ovr, encoding='utf-8') as f:
    ovr_text = f.read()
MARK21 = '=== 2.2.10: плеер радио ВЕРА открывается в голубом блоке (inline) ==='
if MARK21 in ovr_text:
    print('  уже сделано: CSS inline-плеера в src/overrides.css')
else:
    inline_css = '\n'.join([
        '',
        '/* === 2.2.10: плеер радио ВЕРА открывается в голубом блоке (inline) === */',
        '.bg-radio-player-slot{display:block}',
        '.bg-radio-block .gospel-player{width:100%;margin:10px 0 2px;box-shadow:none;animation:none}',
        '.bg-radio-block .gospel-head{justify-content:flex-end;padding:4px 10px 0;border-bottom:none;background:transparent}',
        '',
    ])
    with open(ovr, 'a', encoding='utf-8') as f:
        f.write(inline_css)
    print('  ок: CSS inline-плеера добавлен в src/overrides.css')

# --- 22) тест «плеер радио ВЕРА открывается в голубом блоке…» ---
with open(spec, encoding='utf-8') as f:
    spec_text = f.read()
MARK22 = 'плеер радио ВЕРА открывается в голубом блоке под кнопкой, без шапки и стрелок'
if MARK22 in spec_text:
    print('  уже сделано: тест плеера в голубом блоке')
else:
    test_player = '''

test('плеер радио ВЕРА открывается в голубом блоке под кнопкой, без шапки и стрелок', async ({ page }) => {
  test.setTimeout(120000);
  await page.goto('http://localhost:3100');
  const btn = page.locator('.bg-radio-block .gospel-actions .gospel-btn').first();
  await expect(btn).toBeVisible({ timeout: 30000 });
  await expect(btn).toHaveText(/Календарь дня/);
  await btn.click();
  const player = page.locator('.bg-radio-block .gospel-player');
  await expect(player).toBeVisible({ timeout: 15000 });
  await expect(btn.locator('+ .bg-radio-player-slot .gospel-player')).toHaveCount(1);
  await expect(player.locator('h2')).toHaveCount(0);
  await expect(player.locator('.gospel-reading')).toHaveCount(0);
  await expect(player.locator('.gospel-title')).toHaveCount(0);
  // ждём загрузку трека: прогресс и кнопка управления появляются
  await page.waitForFunction(
    () => !!document.querySelector('.bg-radio-block .gospel-controls'),
    undefined,
    { timeout: 60000 }
  );
  const controls = player.locator('.gospel-controls');
  await expect(controls.locator('.gospel-skip')).toHaveCount(0);
  await expect(controls.locator('.gospel-count')).toHaveCount(0);
  await expect(controls.locator('.gospel-play')).toHaveCount(1);
  await expect(player.locator('.gospel-progress')).toHaveCount(1);
  // повторный клик по той же кнопке закрывает плеер
  await btn.click();
  await expect(page.locator('.bg-radio-block .gospel-player')).toHaveCount(0);
});
'''
    with open(spec, 'a', encoding='utf-8') as f:
        f.write(test_player)
    print('  ок: тест плеера в голубом блоке добавлен')

# --- 23) src/overrides.css: полные ЦС-шрифты Ponomar и Triodion (SIL OFL) ---
with open(ovr, encoding='utf-8') as f:
    ovr_text = f.read()
MARK23 = '=== 2.2.10: церковнославянские шрифты Ponomar и Triodion ==='
if MARK23 in ovr_text:
    print('  уже сделано: ЦС-шрифты Ponomar/Triodion в src/overrides.css')
else:
    import base64
    import urllib.request

    FONTS = [
        ('Ponomar',
         'https://raw.githubusercontent.com/slavonic/Ponomar/master/fonts/ttf/Ponomar-Regular.ttf'),
        ('Triodion',
         'https://raw.githubusercontent.com/slavonic/Triodion/master/fonts/ttf/Triodion-Regular.ttf'),
    ]
    faces = []
    for name, url in FONTS:
        try:
            with urllib.request.urlopen(url, timeout=60) as r:
                data = r.read()
        except Exception as e:
            sys.exit('ОШИБКА: не удалось скачать шрифт %s (%s). Проверьте интернет и запустите скрипт ещё раз.' % (name, e))
        if len(data) < 100000:
            sys.exit('ОШИБКА: скачанный файл %s подозрительно мал (%d байт).' % (name, len(data)))
        b64 = base64.b64encode(data).decode('ascii')
        faces.append("@font-face{font-family:'%s';src:url(data:font/ttf;charset=utf-8;base64,%s) format('truetype')}" % (name, b64))
        print('  ок: шрифт %s загружен (%d байт)' % (name, len(data)))
    block = '\n'.join([
        '',
        '/* === 2.2.10: церковнославянские шрифты Ponomar и Triodion === */',
        '/* Полные версии шрифтов slavonic (SIL OFL, github.com/slavonic).',
        '   Устраняют разрывы после букв с ударением, которые даёт старый',
        '   Hirmos-woff с azbyka на Chrome/Windows.',
        '   Порядок: Ponomar -> Triodion -> Hirmos Ponomar (резерв).',
        '   Чтобы попробовать Triodion, переставьте его первым ниже. */',
    ] + faces + [
        '',
    ])
    old_ff = "'Hirmos Ponomar','Times New Roman',serif"
    n_ff = ovr_text.count(old_ff)
    if n_ff:
        ovr_text = ovr_text.replace(old_ff, "'Ponomar','Triodion','Hirmos Ponomar','Times New Roman',serif")
    with open(ovr, 'w', encoding='utf-8') as f:
        f.write(ovr_text + block)
    print('  ок: ЦС-шрифты Ponomar/Triodion добавлены в src/overrides.css')
    if n_ff:
        print('  ок: font-family обновлён в %d правилах (Ponomar первым)' % n_ff)
    else:
        print('  ВНИМАНИЕ: не найдено ни одного правила font-family с Hirmos Ponomar — шаг 8 ещё не применён?')

# --- 24) src/overrides.css: ровные зазоры секций стартового экрана ---
with open(ovr, encoding='utf-8') as f:
    ovr_text = f.read()
MARK24 = '=== 2.2.10: ровные зазоры секций стартового экрана ==='
if MARK24 in ovr_text:
    print('  уже сделано: ровные зазоры секций стартового экрана')
else:
    block = '\n'.join([
        '',
        '/* === 2.2.10: ровные зазоры секций стартового экрана === */',
        '/* Кнопка «Глас недели» приклеивается к концу блока календаря, а',
        '   нижний паддинг календаря на десктопе (32px) давал неровный зазор',
        '   до «Тропарей дня» (46px вместо 14px). Убираем его и на десктопе —',
        '   секции выравниваются по единому flex-gap (14px). */',
        '.splash-calendar{padding-bottom:0}',
        '',
    ])
    with open(ovr, 'a', encoding='utf-8') as f:
        f.write(block)
    print('  ок: ровные зазоры секций стартового экрана (CSS)')

print('\nГотово. Дальше по чеклисту: node tools/build_assets.mjs -> npx playwright test -> git add/commit/push -> тег v2.2.9 -> APK -> promote в Layero.')
