# -*- coding: utf-8 -*-
# Задачи 2 и 3 пакета 2.2.0:
#   2) единый вертикальный шаг 14px между кнопками «Глас недели» →
#      «Тропари дня» → «Рядовое чтение» → «Радио «Вера»»;
#   3) кнопки радио — крупнее, одинаковые (в столбик на всю ширину),
#      шрифт как у кнопок-секций (Georgia 18px).
#
# Применять ПОСЛЕ apply-task1.py (из корня репозитория):
#   python apply-task2.py
#   node tools/build_assets.mjs
# Проверка: npx playwright test -g "стартовый экран" --reporter=line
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

CSS = 'src/overrides.css'

# ---------- 1. Кнопки-секции: единый шаг ----------
apply(CSS, [
    (""".splash-section-btn{
  display:block;width:100%;max-width:720px;margin:18px auto 4px;padding:10px 16px;
  border:1px solid var(--border);border-radius:10px;background:var(--panel);
  font-family:Georgia,Times New Roman,serif;color:var(--accent);
  font-size:18px;text-align:center;cursor:pointer;
}
.splash-section-btn:hover{background:var(--accent-soft);border-color:var(--accent)}
.splash-section-btn:focus-visible{outline:2px solid var(--accent);outline-offset:2px}""",
     """.splash-section-btn{
  display:block;width:100%;max-width:720px;margin:0 auto;padding:10px 16px;
  border:1px solid var(--border);border-radius:10px;background:var(--panel);
  font-family:Georgia,Times New Roman,serif;color:var(--accent);
  font-size:18px;text-align:center;cursor:pointer;
}
.splash-section-btn:hover{background:var(--accent-soft);border-color:var(--accent)}
.splash-section-btn:focus-visible{outline:2px solid var(--accent);outline-offset:2px}

/* Задача 2 (30.12.2026): единый вертикальный шаг 14px между секциями.
 * Внешние отступы кнопок обнулены — расстояние задаёт один механизм:
 * gap флекс-контейнера .gospel-dock и его внутренние паддинги. */
.gospel-dock{gap:14px;padding-top:14px}
.gospel-caption{margin:0}
@media (max-width:880px){
  .splash-calendar{padding-bottom:0}
}"""),
])

# ---------- 2. Радио-кнопки: крупнее, одинаковые, шрифт как у кнопок выше ----------
apply(CSS, [
    (""".gospel-actions .gospel-btn{
  min-height:36px;padding:4px 12px;gap:8px;
  border:1px solid var(--border);border-radius:8px;
  background:var(--panel);color:var(--text);
  box-shadow:none;font-size:13px;font-weight:500;
}""",
     """.gospel-actions{display:flex;flex-direction:column;align-items:stretch}
.gospel-actions .gospel-btn{
  width:100%;min-height:46px;padding:10px 16px;gap:10px;
  border:1px solid var(--border);border-radius:10px;
  background:var(--panel);color:var(--accent);
  font-family:Georgia,Times New Roman,serif;
  box-shadow:none;font-size:18px;font-weight:400;
}"""),
])

# ---------- 3. Тесты: новые размеры радио-кнопок + проверка единого шага ----------
T = 'tests/smoke.spec.mjs'
apply(T, [
    ("""  // Кнопки «Радио Вера» в стиле нативного аудиоплеера (.rule-audio audio)
  const style = await page.locator('.gospel-actions .gospel-btn').first().evaluate((el) => {
    const cs = getComputedStyle(el);
    return { bg: cs.backgroundColor, shadow: cs.boxShadow, radius: cs.borderRadius, height: cs.height };
  });
  expect(style.shadow).toBe('none');
  expect(style.radius).toBe('8px');
  expect(style.height).toBe('36px');""",
     """  // Кнопки «Радио Вера» — в стиле кнопок-секций: одна высота, шрифт как у кнопок выше
  const style = await page.locator('.gospel-actions .gospel-btn').first().evaluate((el) => {
    const cs = getComputedStyle(el);
    return { shadow: cs.boxShadow, radius: cs.borderRadius, height: cs.height, fontSize: cs.fontSize, fontFamily: cs.fontFamily };
  });
  expect(style.shadow).toBe('none');
  expect(style.radius).toBe('10px');
  expect(style.height).toBe('46px');
  expect(style.fontSize).toBe('18px');
  expect(style.fontFamily).toContain('Georgia');
  const widths = await page.locator('.gospel-actions .gospel-btn').evaluateAll(
    (els) => els.map((el) => Math.round(el.getBoundingClientRect().width)));
  expect(widths.every((w) => w === widths[0])).toBe(true);"""),
])

apply(T, [
    ("""  expect(ys.tropary).toBeLessThan(ys.readings);
  expect(ys.readings).toBeLessThan(ys.radio);""",
     """  expect(ys.tropary).toBeLessThan(ys.readings);
  expect(ys.readings).toBeLessThan(ys.radio);

  // Задача 2 (30.12.2026): единый вертикальный шаг 14px между кнопками
  // «Глас недели» → «Тропари дня» → «Рядовое чтение» → «Радио «Вера»»
  const stepGaps = await page.evaluate(() => {
    const r = (el) => el.getBoundingClientRect();
    const seq = [
      ...document.querySelectorAll('.splash-section-btn'),
      document.querySelector('.gospel-dock .gospel-caption'),
      document.querySelector('.gospel-dock .gospel-actions'),
    ];
    const gaps = [];
    for (let i = 1; i < seq.length; i++) {
      gaps.push(Math.round(r(seq[i]).top - r(seq[i - 1]).bottom));
    }
    return gaps;
  });
  expect(stepGaps).toHaveLength(4);
  for (const g of stepGaps) {
    expect(g).toBeGreaterThanOrEqual(12);
    expect(g).toBeLessThanOrEqual(16);
  }"""),
])

print('Готово. Дальше: node tools/build_assets.mjs')
