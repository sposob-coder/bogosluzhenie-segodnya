# -*- coding: utf-8 -*-
# Релиз 2.2.10 (01.01.2027): поднимает версию (version.json, web/sw.js, HANDOFF.md).
# Применять ПОСЛЕ apply-fix-2.2.9.py (шаги 12-24: цветная Триоди, плеер, шрифты, зазоры)
# и ПОСЛЕ полного прогона тестов.
#   python apply-release-2.2.10.py
#   node tools/build_assets.mjs
#   npm run verify:web && npx playwright test   (полный прогон перед тегом)
# Затем (см. ниже) — коммит, пуш, тег.
#
# Скрипт идемпотентный: повторный запуск ничего не портит.

import io
import sys

NOTES = ('Триодь цветная (церковнослав.): 56 служб в 8 папках в группе Пасхи, '
         'навигация «следующая седмица». Плеер радио ВЕРА открывается прямо в блоке радио. '
         'Службы Триоди оформлены церковнославянским шрифтом с красными рубриками, как на azbyka; '
         'полные шрифты Ponomar/Triodion убрали разрывы после ударений. '
         'Стартовый экран: ровные зазоры между секциями.')

SECTION_2210 = """## Что сделано в 2.2.10 (01.01.2027)

**Цветная Триодь, inline-плеер радио, славянские шрифты, ровные зазоры.**

1. **Цветная Триодь (церковнослав.)** (`src/patches/triod-tsvetnaya.mjs`, последний
   в списке `patches`): в группе Пасхи новая плитка «Триодь цветная
   (церковнослав.)» — 8 папок (периоды от Светлой седмицы до Вознесения) и
   56 служб. Ссылки идут на azbyka (`/otechnik/Pravoslavnoe_Bogosluzhenie/…`),
   службы грузятся по требованию (веб — через /azbyka/, APK — напрямую через
   CapacitorHttp). Навигация «→ название следующей седмицы» в заголовке,
   службы в славянском оформлении (обёртка `.bg-triod-slav`).
2. **Плеер радио ВЕРА — inline** (`src/patches/splash-player-inline.mjs`):
   плеер раскрывается прямо в голубом блоке радио под нажатой кнопкой (клики
   по кнопкам открывают/закрывают плеер на месте); убраны отдельное окно
   портала, заголовок «Чтение дня» и лишние элементы старого плеера.
3. **Церковнославянские шрифты** (шаг 23 `apply-fix-2.2.9.py`): в
   `src/overrides.css` добавлены полные шрифты `Ponomar-Regular.ttf` и
   `Triodion-Regular.ttf` (SIL OFL, github.com/slavonic) как data-URI —
   устранены разрывы слов после ударений в Chrome на Windows. Порядок в
   правилах: Ponomar → Triodion → Hirmos Ponomar; `@font-face` Hirmos не тронут.
   Службы Триоди (постная и цветная) оформлены славянским шрифтом с красными
   рубриками (`.bg-triod-slav`, `.color-red` #d00, рубрики по центру).
4. **Ровные зазоры стартового экрана** (шаг 24 `apply-fix-2.2.9.py`):
   `.splash-calendar{padding-bottom:0}` — единый шаг 14px между секциями
   «Календарь дня» → «Глас недели» → «Тропари дня» → «Рядовое чтение».
5. SW → v2035, version.json/HANDOFF → 2.2.10. Smoke-тесты 36/36.

"""


def apply(path, pairs):
    s = io.open(path, encoding='utf-8').read()
    changed = False
    for a, b in pairs:
        if b in s:
            continue  # уже применено
        if a not in s:
            print('ОШИБКА: не найден фрагмент в %s:\n---\n%s\n---' % (path, a[:120]))
            sys.exit(1)
        s = s.replace(a, b, 1)
        changed = True
    if changed:
        io.open(path, 'w', encoding='utf-8', newline='').write(s)
        print('обновлён:', path)
    else:
        print('уже в порядке:', path)


apply('version.json', [
    ('"version": "2.2.9"', '"version": "2.2.10"'),
    ('"released": "2026-12-31"', '"released": "2027-01-01"'),
    ('"notes": "Чти: в «Великом посте» появились плитки «Триодь постная (церковнослав.) — Часть 1» и «Часть 2» — 139 служб Постной триоди (глава «Последование страстей» на azbyka пустая, пункт пропущен). Службы открываются только текстом: без навигации, переводов и пояснений.",',
     '"notes": "%s",' % NOTES),
])

apply('web/sw.js', [
    ("const VERSION = 'v2034-nav82';", "const VERSION = 'v2035-nav82';"),
])

apply('HANDOFF.md', [
    ('Версия: **2.2.8** (SW `v2033-nav82`), тег `v2.2.8`, релиз APK собирается GitHub Actions.',
     'Версия: **2.2.10** (SW `v2035-nav82`), тег `v2.2.10`, релиз APK собирается GitHub Actions.'),
    ('`node tools/build_assets.mjs` → `npm run verify:web` → `npx playwright test` — проходят (**34/34**).',
     '`node tools/build_assets.mjs` → `npm run verify:web` → `npx playwright test` — проходят (**36/36**).'),
    ('## Что сделано в 2.2.8 (31.12.2026)', SECTION_2210 + '## Что сделано в 2.2.8 (31.12.2026)'),
])

print('Готово. Дальше:')
print('  node tools/build_assets.mjs')
print('  npm run verify:web && npx playwright test   # полный прогон перед тегом')
print('  git add -A && git commit -m "2.2.10: Триодь цветная, inline-плеер радио, славянские шрифты, ровные зазоры"')
print('  git push origin main')
print('  git tag v2.2.10 && git push origin v2.2.10')
