# -*- coding: utf-8 -*-
# Стабилизация теста «раскрытый Глас №… подтягивается к верху страницы» (CI).
# Причина падения на GitHub-раннере: подтяжка делает smooth-скролл, а тест ждал
# фиксированные 900 мс — на медленном раннере анимация не успевала завершиться.
# Правка: вместо сна — ожидание фактического достижения цели (top <= off+40),
# с таймаутом 12 с. Само поведение приложения не меняется.
# Применять в корне репо:
#   python apply-fix-ci-2.2.10.py
#   npx playwright test tests/smoke.spec.mjs:1124   (затронутый тест)
# Затем коммит и пуш в main (без тега — APK уже собран).

import io
import sys

REPL_1_OLD = """  await inline.locator('.bg-glas-card').waitFor({ state: 'visible' });
  await page.waitForTimeout(900);
"""
REPL_1_NEW = """  await inline.locator('.bg-glas-card').waitFor({ state: 'visible' });
  // Ждём реального завершения smooth-подтяжки (на CI-раннере она дольше 900 мс)
  await page.waitForFunction(() => {
    const bar = document.querySelector('.topbar');
    const off = bar ? Math.round(bar.getBoundingClientRect().height) : 0;
    const el = document.querySelector('.bg-glas-btn');
    return el && Math.round(el.getBoundingClientRect().top) <= off + 40;
  }, undefined, { timeout: 12000 });
"""

REPL_2_OLD = """  await glasLine.click();
  await expect(inline).toBeVisible();
  await page.waitForTimeout(900);
"""
REPL_2_NEW = """  await glasLine.click();
  await expect(inline).toBeVisible();
  await page.waitForFunction(() => {
    const bar = document.querySelector('.topbar');
    const off = bar ? Math.round(bar.getBoundingClientRect().height) : 0;
    const el = document.querySelector('.bg-glas-btn');
    return el && Math.round(el.getBoundingClientRect().top) <= off + 40;
  }, undefined, { timeout: 12000 });
"""

path = 'tests/smoke.spec.mjs'
s = io.open(path, encoding='utf-8').read()
changed = False
for old, new in [(REPL_1_OLD, REPL_1_NEW), (REPL_2_OLD, REPL_2_NEW)]:
    if new in s:
        continue  # уже применено
    if s.count(old) != 1:
        print('ОШИБКА: фрагмент найден %d раз(а), ожидался 1:\n---\n%s\n---' % (s.count(old), old[:120]))
        sys.exit(1)
    s = s.replace(old, new, 1)
    changed = True

if changed:
    io.open(path, 'w', encoding='utf-8', newline='').write(s)
    print('обновлён:', path)
else:
    print('уже в порядке:', path)

print('Дальше:')
print('  npx playwright test tests/smoke.spec.mjs:1124')
print('  git add -A && git commit -m "CI: ожидать завершения подтяжки Гласа вместо 900 мс"')
print('  git push origin main')
