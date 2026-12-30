# -*- coding: utf-8 -*-
# Задача 1 пакета 2.2.0: иконка гласа на «Календаре» -> кнопка «Глас недели N».
#
# Как применить (из корня репозитория, там где package.json):
#   python apply-task1.py
#   node tools/build_assets.mjs
# Проверка вида: start_web.cmd (или npm start) -> http://localhost:3000
# Проверка тестов (по желанию): npx playwright test -g "Глас"
#
# Скрипт идемпотентный: повторный запуск ничего не портит.

import io
import sys

def apply(path, pairs):
    s = io.open(path, encoding='utf-8').read()
    changed = False
    for a, b in pairs:
        if b in s:
            continue  # уже применено
        if a not in s:
            print('ОШИБКА: не найден фрагмент в %s:\n---\n%s\n---' % (path, a[:120]))
            sys.exit(1)
        s = s.replace(a, b)
        changed = True
    if changed:
        io.open(path, 'w', encoding='utf-8', newline='').write(s)
        print('обновлён:', path)
    else:
        print('уже в порядке:', path)

# ---------- 1. src/patches/calendar-icon.mjs ----------
CAL = 'src/patches/calendar-icon.mjs'
apply(CAL, [
    # шапка комментария
    (""" * 2) над строкой «Глас N, …» показываем значок этого гласа (1–8) из «Октоиха».
 *    По клику значок раскрывает прямо на странице содержимое гласа: сначала
 *    три аудионапева (тропарный, стихирный, на Господи воззвах), затем тексты
 *    тропаря, стихиры и кондака — как в окне гласа в разделе «Октоих».""",
     """ * 2) кнопка «Глас недели N» (1–8) в стиле кнопок-секций («Тропари дня»,
 *    «Рядовое чтение») после списка святых дня, перед блоком «Тропари дня»
 *    (задача от 30.12.2026, раньше была иконка). По клику раскрывается прямо
 *    на странице содержимое гласа: сначала три аудионапева (тропарный,
 *    стихирный, на Господи воззвах), затем тексты тропаря, стихиры и
 *    кондака — как в окне гласа в разделе «Октоих»."""),
    # убираем неактуальные импорт и словарь svg-иконок гласов
    ("import { glasIcon } from './oktoih.mjs';\n", ""),
    ("const BgGlasIcons=${JSON.stringify(Array.from({length:9},(_,i)=>i?glasIcon(i):''))};\n", ""),
    # вместо div-иконки — настоящая кнопка в стиле .splash-section-btn
    ("""    const box=document.createElement("div");
    box.className="bg-glas-icon";
    box.innerHTML=BgGlasIcons[n];
    box.setAttribute("role","button");
    box.setAttribute("tabindex","0");
    box.setAttribute("aria-expanded","false");""",
     """    const box=document.createElement("button");
    box.type="button";
    box.className="splash-section-btn bg-glas-btn";
    box.textContent="Глас недели "+n;
    box.setAttribute("aria-expanded","false");"""),
])

# ---------- 2. src/overrides.css ----------
CSS = 'src/overrides.css'
apply(CSS, [
    ("""/* Значок гласа (1–8) из «Октоиха» над строкой «Глас …» на календаре:
 * клик раскрывает встроенную карточку с тремя аудио и текстами гласа */
.bg-glas-icon{display:flex;justify-content:center;margin:2px 0 6px;cursor:pointer;border-radius:10px;transition:background .15s ease}
.bg-glas-icon:hover,.bg-glas-icon[aria-expanded="true"]{background:color-mix(in srgb,var(--accent) 10%,transparent)}
.bg-glas-icon:focus-visible{outline:2px solid var(--accent);outline-offset:2px}""",
     """/* Кнопка «Глас недели N» на календаре — в стиле кнопок-секций
 * (.splash-section-btn, задача 30.12.2026). Дополнительно — только стиль
 * раскрытого состояния; hover/focus дают общие правила .splash-section-btn. */
.bg-glas-btn[aria-expanded="true"]{background:color-mix(in srgb,var(--accent) 10%,transparent);border-color:var(--accent)}"""),
])

# ---------- 3. tests/smoke.spec.mjs ----------
T = 'tests/smoke.spec.mjs'
apply(T, [
    ("test('значок гласа стоит после списка святых дня, перед «Тропарями дня»',",
     "test('кнопка «Глас недели» стоит после списка святых дня, перед «Тропарями дня»',"),
    ("""  const icon = page.locator('.splash-calendar-body .bg-glas-icon');
  await expect(icon).toHaveCount(1);
  await expect(icon.locator('svg')).toHaveCount(1);
  await expect(icon.locator('svg text')).toHaveText(n);""",
     """  const icon = page.locator('.splash-calendar-body .bg-glas-btn');
  await expect(icon).toHaveCount(1);
  await expect(icon).toHaveText('Глас недели ' + n);"""),
    ("test('значок гласа на главной странице раскрывает 3 аудио и тексты этого гласа',",
     "test('кнопка «Глас недели» на главной странице раскрывает 3 аудио и тексты этого гласа',"),
])

# оставшиеся упоминания bg-glas-icon в тестах -> bg-glas-btn
s = io.open(T, encoding='utf-8').read()
if 'bg-glas-icon' in s:
    io.open(T, 'w', encoding='utf-8', newline='').write(s.replace('bg-glas-icon', 'bg-glas-btn'))
    print('обновлён:', T, '(замена bg-glas-icon -> bg-glas-btn)')

print('Готово. Дальше: node tools/build_assets.mjs')
