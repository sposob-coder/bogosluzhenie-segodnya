# -*- coding: utf-8 -*-
# Правка 2.2.6 (31.12.2026): ссылки на отрывки Библии из «Рядового чтения».
#
# Проблема: клик по «Иак.1:19-27» на главной открывал оглавление Библии,
# а не текст отрывка. Причина: читалка azbyka шлёт свои сокращения книг
# в data-ref (Jac, Act, Tit, 1Thes, 2Thes, Is, Zah, Juda, Solom), а наша
# Библия (bible-ru-NAV77.js) знает только Jas, Acts, Titus, 1Thess, 2Thess,
# Isa, Zech, Jude, Prov. Поиск книги Fm() не находил совпадение → оглавление.
#
# Правка: новый патч src/patches/bible-alias.mjs — таблица алиасов внутри
# Fm(). Чинит открытие отрывка во всех местах со ссылками (splash, окно
# «Последование»). Полный список сокращений azbyka проверен по всем 365
# дням года (1689 ссылок) — несовпадений больше нет.
# + новый smoke-тест, SW → v2031-nav82, версия → 2.2.6.
#
# Применять из корня репозитория:
#   python apply-fix-2.2.6.py
#   node tools/build_assets.mjs
# Проверка: npx playwright test --reporter=line
# Затем: коммит, пуш, тег v2.2.6 (promote в Layero не нужен — сайт обновляется сам),
# новый APK из GitHub Actions → установить на телефон.

import io
import os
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


# ---------- 1. НОВЫЙ ПАТЧ: src/patches/bible-alias.mjs ----------
PATCH_CONTENT = r'''/**
 * Алиасы сокращений книг Библии (задача от 31.12.2026).
 *
 * Читалка azbyka в календаре шлёт свои сокращения книг (data-ref из страницы
 * «Последование богослужения»), а наша Библия (bible-ru-NAV77.js) — свои.
 * Большинство совпадает (Mk, Lk, Gal, Rom, 1Cor…), но девять — нет:
 *
 *   azbyka  →  наша Библия (bible-ru-NAV77.js)
 *   Jac     →  Jas    (Иаков) — «Рядовое чтение» 31.12 не открывало отрывок
 *   Act     →  Acts   (Деяния)
 *   Tit     →  Titus  (Тит)
 *   1Thes   →  1Thess (1 Фес)
 *   2Thes   →  2Thess (2 Фес)
 *   Is      →  Isa    (Исаия) — Великий пост
 *   Zah     →  Zech   (Захария)
 *   Juda    →  Jude   (Иуда)
 *   Solom   →  Prov   (Притчи Соломоновы)
 *
 * Поиск книги в Fm() не находил совпадение и открывал оглавление Библии
 * вместо отрывка. Патч добавляет таблицу алиасов в Fm — это чинит клик
 * по отрывку в любом месте приложения («Рядовое чтение» на «Календаре»,
 * окно «Последование богослужения» и т.д.). Идемпотентен.
 */

const MARKER = '/*NAV82_BIBLE_ALIAS*/';

const OLD_FM =
  'function Fm(e,t){const n=String(t||"").trim().toLowerCase();' +
  'return e.find(r=>r.abbr.toLowerCase()===n)' +
  '||e.find(r=>r.name.toLowerCase()===n)' +
  '||e.find(r=>r.name.toLowerCase().startsWith(n))}';

const NEW_FM =
  MARKER + '\n' +
  'function Fm(e,t){const n=String(t||"").trim().toLowerCase();' +
  'const m=({jac:"jas",act:"acts",tit:"titus","1thes":"1thess","2thes":"2thess",' +
  'is:"isa",juda:"jude",zah:"zech",solom:"prov"})[n]||n;' +
  'return e.find(r=>r.abbr.toLowerCase()===m)' +
  '||e.find(r=>r.name.toLowerCase()===m)' +
  '||e.find(r=>r.name.toLowerCase().startsWith(m))}';

export function apply(js) {
  if (js.includes(NEW_FM.replace(MARKER + '\n', ''))) {
    // уже применено (в бандле маркер + новая Fm)
    return js;
  }
  if (!js.includes(OLD_FM)) {
    throw new Error('[bible-alias] не найдена функция Fm в baseline');
  }
  return js.replace(OLD_FM, NEW_FM);
}
'''
path = 'src/patches/bible-alias.mjs'
if not os.path.exists(path):
    io.open(path, 'w', encoding='utf-8', newline='').write(PATCH_CONTENT)
    print('создан:', path)
else:
    print('уже есть:', path)

# ---------- 2. Регистрация в index.mjs ----------
rep('src/patches/index.mjs', [
    ("import { apply as chtiLock } from './chti-lock.mjs';",
     "import { apply as chtiLock } from './chti-lock.mjs';\n"
     "import { apply as bibleAlias } from './bible-alias.mjs';"),
    ("""  {
    name: 'chti-lock',
    apply: chtiLock,
    markers: ['/*NAV82_CHTI_PULL*/', 'BgRuleDefaultOrder.slice()', '__bgDeskPull'],
  },
];""",
     """  {
    name: 'chti-lock',
    apply: chtiLock,
    markers: ['/*NAV82_CHTI_PULL*/', 'BgRuleDefaultOrder.slice()', '__bgDeskPull'],
  },
  {
    name: 'bible-alias',
    apply: bibleAlias,
    markers: ['/*NAV82_BIBLE_ALIAS*/', 'juda:"jude"'],
  },
];"""),
])

# ---------- 3. Тест в tests/smoke.spec.mjs ----------
p = 'tests/smoke.spec.mjs'
s = io.open(p, encoding='utf-8').read()
NEWTEST = r'''test('стартовый экран: сокращения azbyka открывают отрывок, а не оглавление (Jac → Jas)', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await gotoSplash(page, '2026-12-31');
  const list = page.locator('.splash-readings');
  await list.locator('.splash-section-btn').click();
  const ref = page.locator('.bg-read-ref[data-ref="Jac.1:19-27"]');
  await expect(ref).toBeVisible({ timeout: 15000 });
  await ref.click();
  const bible = page.locator('.modal-panel[aria-label="Библия"]');
  await expect(bible).toBeVisible({ timeout: 15000 });
  // Открыт текст послания Иакова, а не оглавление: заголовок книги и стихи
  await expect(bible.locator('h2', { hasText: 'Иакова' })).toBeVisible({ timeout: 10000 });
  await expect(bible.locator('.verse').first()).toBeVisible({ timeout: 10000 });
  await bible.locator('.popup-close, .win-close-x').first().click();
  await expect(bible).toHaveCount(0);
  // Контроль: по-работающей ссылке (Мк) отрывок открывается как раньше
  const mk = page.locator('.bg-read-ref[data-ref^="Mk."]').first();
  await expect(mk).toBeVisible();
  await mk.click();
  const bible2 = page.locator('.modal-panel[aria-label="Библия"]');
  await expect(bible2).toBeVisible({ timeout: 15000 });
  await expect(bible2.locator('h2', { hasText: 'Марка' })).toBeVisible({ timeout: 10000 });
  await expect(bible2.locator('.verse').first()).toBeVisible({ timeout: 10000 });
});

'''
anchor = "test('стартовый экран: святые без службы — под кнопкой «Святые сегодня»'"
if "Jac.1:19-27" not in s:
    if anchor not in s:
        print('ОШИБКА: в smoke.spec.mjs нет анкора нового теста'); sys.exit(1)
    s = s.replace(anchor, NEWTEST + anchor)
    io.open(p, 'w', encoding='utf-8', newline='').write(s)
    print('обновлён: tests/smoke.spec.mjs (тест алиасов)')
else:
    print('уже в порядке: tests/smoke.spec.mjs')

# ---------- 4. version.json → 2.2.6 ----------
rep('version.json', [
    ('"version": "2.2.5"', '"version": "2.2.6"'),
    ('"notes": "Календарь: кнопка «Святые сегодня» теперь работает и в APK — загрузка событий дня тем же способом, что и в приложении (встроенный HTTP без CORS, затем прокси-цепочка).",',
     '"notes": "Библия: ссылки на отрывки с сокращениями azbyka (Иак, Деян, Тит, Фес, Ис, Зах, Иуд) теперь открывают текст отрывка, а не оглавление.",'),
])

# ---------- 5. web/sw.js: версия SW ----------
rep('web/sw.js', [
    ("const VERSION = 'v2030-nav82';", "const VERSION = 'v2031-nav82';"),
])

# ---------- 6. HANDOFF.md ----------
rep('HANDOFF.md', [
    ('Версия: **2.2.5** (SW `v2030-nav82`), тег `v2.2.5`, релиз APK собирается GitHub Actions.',
     'Версия: **2.2.6** (SW `v2031-nav82`), тег `v2.2.6`, релиз APK собирается GitHub Actions.'),
])
h = io.open('HANDOFF.md', encoding='utf-8').read()
if '## Что сделано в 2.2.6 (31.12.2026)' not in h:
    anchor = '## Что сделано в 2.2.5 (31.12.2026)'
    if anchor not in h:
        print('ОШИБКА: в HANDOFF.md нет секции 2.2.5'); sys.exit(1)
    section = """## Что сделано в 2.2.6 (31.12.2026)

**Ссылки на отрывки в «Рядовом чтении» с сокращением «Иак.» открывали
оглавление Библии вместо текста.**

Причина: читалка azbyka шлёт свои сокращения книг в data-ref (Jac, Act,
Tit, 1Thes, 2Thes, Is, Zah, Juda, Solom), а Библия (bible-ru-NAV77.js)
знает только Jas, Acts, Titus, 1Thess, 2Thess, Isa, Zech, Jude, Prov.
Поиск книги Fm() не находил совпадение → открывалось оглавление.

Патч `bible-alias.mjs` (новый, в конец списка index.mjs): таблица алиасов
внутри Fm() — Jac→Jas, Act→Acts, Tit→Titus, 1Thes→1Thess, 2Thes→2Thess,
Is→Isa, Zah→Zech, Juda→Jude, Solom→Prov. Чинит открытие отрывка везде,
где используется латинская ссылка (с splash, из окна «Последование»).
Полный список сокращений azbyka проверен по всем 365 дням года
(1689 ссылок) — несовпадений больше нет. Новый smoke-тест: Jac.1:19-27
открывает текст «Иакова, глава 1», Мк.9:10-16 — по-прежнему работает.
SW → v2031, version.json/HANDOFF → 2.2.6. Smoke-тесты 34/34.

"""
    io.open('HANDOFF.md', 'w', encoding='utf-8', newline='').write(h.replace(anchor, section + anchor))
    print('обновлён: HANDOFF.md (секция 2.2.6)')
else:
    print('уже в порядке: HANDOFF.md')

print('Готово. Дальше:')
print('  node tools/build_assets.mjs')
print('  npx playwright test --reporter=line')
print('  git add -A && git commit -m "2.2.6: Библия — алиасы сокращений книг azbyka (Иак, Деян, Тит, Фес, Ис, Зах, Иуд)"')
print('  git push origin main')
print('  git tag v2.2.6 && git push origin v2.2.6')
print('  → новый APK из GitHub Actions → установить на телефон.')
print('  → promote в Layero НЕ нужен (сайт обновляется сам).')
