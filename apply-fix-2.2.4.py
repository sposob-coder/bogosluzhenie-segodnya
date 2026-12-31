# -*- coding: utf-8 -*-
# Правка 2.2.4 (31.12.2026): доводим до ума пакет правок 30.12.
#
# 1. «Рядовое чтение»: секция остаётся раскрытой после открытия и закрытия
#    Библии (правка 2.2.3 сохраняется; здесь — только проверка).
# 2. Икона дня на «Календаре»: по умолчанию — ПО ШИРИНЕ ЭКРАНА (как раньше
#    получалось тапом; не во весь экран), тап — уменьшить, ещё тап — вернуть.
#    В 2.2.2/2.2.3 смысл был перепутан: «умеренная» стояла по умолчанию.
# 3. Святые: кнопка снова называется «Святые сегодня» (в 2.2.3 её переименовали
#    в «Святые дня»). Критерий сохранён: на виду — святые со службой в
#    Последовании, остальные — под кнопкой (раскрывается прямо на странице).
#    Ожидание догрузки календаря продлено с ~12 с до ~60 с.
# + SW-версия → v2029-nav82 (чтобы обновление дошло до уже открытых страниц).
#
# Применять из корня репозитория:
#   python apply-fix-2.2.4.py
#   node tools/build_assets.mjs
# Проверка: npx playwright test --reporter=line
# Затем: коммит, пуш, тег v2.2.4, APK в GH Actions и ОБЯЗАТЕЛЬНО promote в Layero.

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


# ---------- 1. overrides.css: икона дня — по ширине экрана по умолчанию ----------
rep('src/overrides.css', [
    ("""/* Стартовый экран: икона дня по умолчанию умеренно увеличена (не во весь
 * экран); тап раскрывает её на всю ширину, повторный тап возвращает обратно. */
.splash-calendar-body .icon img{
  cursor:zoom-in;
  width:auto!important;height:auto!important;
  max-width:min(80%,480px)!important;
  max-height:min(70vh,480px)!important;
  object-fit:contain;
  transition:width .18s ease,height .18s ease;
}
.splash-calendar-body .icon img.zoomed{
  width:100%!important;height:auto!important;
  max-width:none!important;max-height:none!important;
  cursor:zoom-out;
}""",
     """/* Стартовый экран: икона дня по умолчанию по ширине экрана (увеличенная,
 * как при прежнем тапе); тап уменьшает её до умеренного размера, повторный
 * тап возвращает на всю ширину. */
.splash-calendar-body .icon img{
  cursor:zoom-out;
  width:100%!important;height:auto!important;
  max-width:min(100%,720px)!important;
  object-fit:contain;
  transition:width .18s ease,height .18s ease;
}
.splash-calendar-body .icon img.zoomed{
  width:auto!important;height:auto!important;
  max-width:min(80%,480px)!important;
  max-height:min(70vh,480px)!important;
  cursor:zoom-in;
}"""),
])

# ---------- 2. splash-saints.mjs: название «Святые сегодня», дольше ждать календарь ----------
rep('src/patches/splash-saints.mjs', [
    (' * «Календарь»: святые дня без службы — под кнопкой «Святые дня»',
     ' * «Календарь»: святые дня без службы — под кнопкой «Святые сегодня»'),
    ('btn.textContent="Святые дня";', 'btn.textContent="Святые сегодня";'),
    ('btn.setAttribute("aria-label","Показать святых дня без службы");',
     'btn.setAttribute("aria-label","Показать святых дня без службы в Последовании");'),
    ('if(document.querySelector(".bg-saints-rest")||tries>30){clearInterval(iv);return}',
     'if(document.querySelector(".bg-saints-rest")||tries>150){clearInterval(iv);return}'),
])

# ---------- 3. index.mjs: маркер патча ----------
rep('src/patches/index.mjs', [
    ("markers: ['/*NAV82_SPLASH_SAINTS*/', 'Святые дня', 'bg-saints-rest'],",
     "markers: ['/*NAV82_SPLASH_SAINTS*/', 'Святые сегодня', 'bg-saints-rest'],"),
])

# ---------- 4. Тесты: имя кнопки и семантика иконы ----------
rep('tests/smoke.spec.mjs', [
    ("test('стартовый экран: святые без службы — под кнопкой «Святые дня»', async ({ page }) => {",
     "test('стартовый экран: святые без службы — под кнопкой «Святые сегодня»', async ({ page }) => {"),
    ("  await expect(btn).toHaveText('Святые дня', { timeout: 20000 });",
     "  await expect(btn).toHaveText('Святые сегодня', { timeout: 20000 });"),
    ("""  // Задача 2 (30.12.2026): по умолчанию икона уже «чуть крупнее обычного»,
  // но не во весь экран; тап раскрывает её на всю ширину, второй тап возвращает.
  const before = await icon.boundingBox();
  expect(before.height).toBeGreaterThan(260);
  expect(before.height).toBeLessThanOrEqual(481);
  await icon.click();
  await expect(icon).toHaveClass(/zoomed/);
  await page.waitForTimeout(250);
  const after = await icon.boundingBox();
  expect(after.width).toBeGreaterThan(before.width + 50);
  await icon.click();
  await expect(icon).not.toHaveClass(/zoomed/);
  await page.waitForTimeout(250);
  expect(Math.round((await icon.boundingBox()).width)).toBe(Math.round(before.width));""",
     """  // Задача 2 (уточнение 30.12.2026): по умолчанию икона — по ширине экрана
  // (та самая «увеличенная», что раньше получалась тапом); тап уменьшает её,
  // второй тап возвращает на всю ширину.
  const before = await icon.boundingBox();
  expect(before.width).toBeGreaterThan(300); // по ширине экрана на 390px
  await icon.click();
  await expect(icon).toHaveClass(/zoomed/);
  await page.waitForTimeout(250);
  const after = await icon.boundingBox();
  expect(after.width).toBeLessThan(before.width - 50);
  await icon.click();
  await expect(icon).not.toHaveClass(/zoomed/);
  await page.waitForTimeout(250);
  expect(Math.round((await icon.boundingBox()).width)).toBe(Math.round(before.width));"""),
])

# ---------- 5. version.json → 2.2.4 ----------
rep('version.json', [
    ('"version": "2.2.3"', '"version": "2.2.4"'),
    ('"notes": "Кнопка «Святые дня» работает для всех дней: скрываются только святые без текста службы в Последовании богослужения.",',
     '"notes": "Календарь: святые дня без службы — под кнопкой «Святые сегодня» (на виду остаются только святые со службой в Последовании); икона дня по умолчанию по ширине экрана, тап уменьшает и возвращает; «Рядовое чтение» остаётся раскрытым после закрытия Библии.",'),
])

# ---------- 6. web/sw.js: версия SW ----------
rep('web/sw.js', [
    ("const VERSION = 'v2028-nav82';", "const VERSION = 'v2029-nav82';"),
])

# ---------- 7. HANDOFF.md ----------
rep('HANDOFF.md', [
    ('Версия: **2.2.3** (SW `v2028-nav82`), тег `v2.2.3`, релиз APK собирается GitHub Actions.',
     'Версия: **2.2.4** (SW `v2029-nav82`), тег `v2.2.4`, релиз APK собирается GitHub Actions.'),
])
h = io.open('HANDOFF.md', encoding='utf-8').read()
if '## Что сделано в 2.2.4 (31.12.2026)' not in h:
    anchor = '## Что сделано в 2.2.3 (31.12.2026)'
    if anchor not in h:
        print('ОШИБКА: в HANDOFF.md нет секции 2.2.3'); sys.exit(1)
    section = """## Что сделано в 2.2.4 (31.12.2026)

**Правки пакета 30.12, доведённые до ума (исправление результата 2.2.2/2.2.3).**

1. **Кнопка «Святые сегодня»** (`splash-saints.mjs`): подпись снова «Святые сегодня»
   (в 2.2.3 была переименована в «Святые дня» — вернули название, которое видел
   пользователь). Логика 2.2.3 сохранена: «есть служба» = событие есть в select'ах
   mainEvent/secondEvent страницы azbyka (все option, не только selected);
   на виду остаются только святые со службой, остальные — под кнопкой,
   раскрываются прямо на странице. Ожидание догрузки календаря продлено
   с ~12 с до ~60 с (медленная сеть больше не приводит к пропуску кнопки).
2. **Икона дня на «Календаре»**: по умолчанию — по ширине экрана (не во весь экран,
   той же ширины, что раньше получалась тапом; на широких окнах — не шире 720px);
   тап уменьшает до умеренного размера, второй тап возвращает на всю ширину.
   В 2.2.2/2.2.3 смысл был перепутан: «умеренная» была по умолчанию.
3. **«Рядовое чтение»** (`splash-enhance.mjs`): секция остаётся раскрытой после
   открытия Библии и после закрытия Библии (проверено живьём: после закрытия
   модалки секция раскрыта). Правка 2.2.3 сохранена.
4. Smoke-тесты 33/33 (обновлён тест иконы под новую семантику, тест кнопки —
   под название «Святые сегодня»).
5. **Почему «кнопка исчезла»:** продакшн Layero оставался на 2.2.1 — после пушей
   2.2.2/2.2.3 promote не выполнялся, сайт старую правку не показывал. Для
   обновления сайта после каждого пуша нужен promote (или включить привязку
   ветки main к окружению продакшна в настройках Layero — тогда вручную больше
   не требуется).

"""
    io.open('HANDOFF.md', 'w', encoding='utf-8', newline='').write(h.replace(anchor, section + anchor))
    print('обновлён: HANDOFF.md (секция 2.2.4)')
else:
    print('уже в порядке: HANDOFF.md (секция 2.2.4)')

print('Готово. Дальше:')
print('  node tools/build_assets.mjs')
print('  npx playwright test --reporter=line')
print('  git add -A && git commit -m "2.2.4: «Святые сегодня», икона по ширине экрана, чтение раскрыто"')
print('  git push origin main')
print('  git tag v2.2.4 && git push origin v2.2.4')
print('  → APK в GitHub Actions; и ОБЯЗАТЕЛЬНО promote нового билда в Layero (иначе сайт не обновится).')
