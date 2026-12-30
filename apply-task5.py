# -*- coding: utf-8 -*-
# Задачи 5+6+7 пакета 2.2.0 (30.12.2026) — блок «Чти»:
#   5) значки закреплены: перестановка отключена полностью, порядок всегда
#      заданный (верхний ряд velikiy-post → pascha → oktoih, нижний
#      settings → pomian → prayer, остальное в .rule-desk-rest);
#      сохранённый в localStorage порядок больше не читается;
#   6) свайп по значку больше не перехватывается — страница прокручивается
#      и над значками (touch-action:auto);
#   7) на телефоне «Чти» считается динамической высотой экрана (dvh) — нижний
#      ряд не накрывается адресной строкой; в старых браузерах страница один
#      раз дотягивается до видимости нижнего ряда.
#
# Применять ПОСЛЕ apply-task4.py из корня репозитория:
#   python apply-task5.py
#   node tools/build_assets.mjs
# Проверка: npx playwright test -g "Чти" --reporter=line
#
# Скрипт идемпотентный: повторный запуск ничего не портит.
# ВНИМАНИЕ: если порядок значков отличался от заданного, он вернётся к нему.

import io
import os
import sys

PATCH_CONTENT = r'''/**
 * Значки «Чти» закреплены (задачи 5+6 пакета 2.2.0, 30.12.2026).
 *
 * 1. Перестановка значков отключена полностью: проп onPointerDown убран из
 *    BgRuleIcon, активация остаётся на клик. Порядок всегда заданный
 *    (верхний ряд velikiy-post → pascha → oktoih, нижний settings → pomian →
 *    → prayer, остальное в .rule-desk-rest). Сохранённый в localStorage
 *    порядок больше не читается.
 * 2. Свайп по значку больше не перехватывается: страница «Чти» прокручивается
 *    и над значками (CSS touch-action:auto).
 * 3. Задача 7: в современных браузерах «Чти» считается динамической высотой
 *    экрана (dvh), поэтому нижний ряд не накрывается адресной строкой.
 *    В старых браузерах при первом открытии «Чти» страница один раз
 *    дотягивается так, чтобы нижний ряд был полностью виден.
 *
 * Идемпотентен: повторный запуск ничего не меняет.
 */

const PULL_MARKER = '/*NAV82_CHTI_PULL*/';

const ORDER_FROM =
  '[g,x]=S.useState(()=>{try{const b=JSON.parse(localStorage.getItem("bogosluzheniya_rule_order_v2")||"null");if(Array.isArray(b)&&b.length){const o=[];return b.forEach(W=>{W==="refs"?(o.push("bu"),o.push("tropary")):o.push(W)}),o}}catch{}return BgRuleDefaultOrder.slice()})';

const ORDER_TO = '[g,x]=S.useState(()=>BgRuleDefaultOrder.slice())';

const POINTER_FROM =
  'onPointerDown:i=>n(i,e.id,!1),onClick:i=>{window.__bgDragMoved||n(i,e.id,!0)}';

const POINTER_TO = 'onClick:i=>{window.__bgDragMoved||n(i,e.id,!0)}';

const PULL = `${PULL_MARKER}
(function(){
  if(window.__bgDeskPull)return;
  window.__bgDeskPull=1;
  var last=null;
  function pull(){
    var d=document.querySelector(".rule-desk");
    if(!d){last=null;return}
    if(d===last)return;
    last=d;
    if(window.CSS&&CSS.supports&&CSS.supports("min-height","100dvh"))return;
    var row=d.querySelector(".rule-desk-bottom");
    if(!row)return;
    var r=row.getBoundingClientRect();
    var y=window.pageYOffset||0;
    var s=Math.max(0,Math.round(y+r.bottom-window.innerHeight+10));
    if(s>0)window.scrollTo(0,s);
  }
  new MutationObserver(function(){requestAnimationFrame(pull)}).observe(document.body,{childList:!0,subtree:!0});
})();`;

export function apply(js) {
  // Замены в теле бандла (идемпотентно).
  if (js.includes(ORDER_FROM)) {
    js = js.replace(ORDER_FROM, ORDER_TO);
  } else if (!js.includes(ORDER_TO)) {
    throw new Error('[chti-lock] не найден инициализатор порядка значков');
  }

  if (js.includes(POINTER_FROM)) {
    js = js.replace(POINTER_FROM, POINTER_TO);
  } else if (!js.includes(POINTER_TO)) {
    throw new Error('[chti-lock] не найден onPointerDown у BgRuleIcon');
  }

  // Скрипт подтяжки: убираем прежнюю копию и добавляем в конец (как tropary-top).
  const i = js.indexOf(PULL_MARKER);
  if (i >= 0) js = js.slice(0, i);
  return js + PULL;
}
'''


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


# ---------- 1. Новый патч ----------
patch_path = 'src/patches/chti-lock.mjs'
existing = io.open(patch_path, encoding='utf-8').read() if os.path.exists(patch_path) else ''
if existing.strip() == PATCH_CONTENT.strip():
    print('уже в порядке:', patch_path)
else:
    io.open(patch_path, 'w', encoding='utf-8', newline='').write(PATCH_CONTENT)
    print('создан:', patch_path)

# ---------- 2. Регистрация в index.mjs ----------
apply('src/patches/index.mjs', [
    ("import { apply as splashServices } from './splash-services.mjs';",
     "import { apply as splashServices } from './splash-services.mjs';\nimport { apply as chtiLock } from './chti-lock.mjs';"),
    ("  {\n    name: 'splash-services',\n    apply: splashServices,\n    markers: ['/*NAV82_SPLASH_SERVICES*/', 'BgSplashSvcRow', 'className:\"splash-svc\"', 'onService:__bgSvc'],\n  },\n];",
     """  {
    name: 'splash-services',
    apply: splashServices,
    markers: ['/*NAV82_SPLASH_SERVICES*/', 'BgSplashSvcRow', 'className:"splash-svc"', 'onService:__bgSvc'],
  },
  {
    name: 'chti-lock',
    apply: chtiLock,
    markers: ['/*NAV82_CHTI_PULL*/', 'BgRuleDefaultOrder.slice()', '__bgDeskPull'],
  },
];"""),
    # маркеры chti-fixes, которые после chti-lock больше не существуют в бандле
    ("      'bogosluzheniya_rule_order_v2',\n", ""),
    ("      'onPointerDown:i=>n(i,e.id,!1)',\n", ""),
])

# ---------- 3. CSS ----------
css_path = 'src/overrides.css'
css = io.open(css_path, encoding='utf-8').read()
block = """
/* Задачи 5+6 (30.12.2026): значки «Чти» закреплены без перестановки; свайп по значкам прокручивает страницу */
.rule-icon{touch-action:auto;cursor:pointer}
.rule-icon:active{cursor:pointer}
/* Задача 7 (30.12.2026): «Чти» считается динамической высотой экрана — нижний ряд не накрывается адресной строкой */
@supports (min-height:100dvh){.rule-desk{min-height:calc(100dvh - 58px - env(safe-area-inset-top,0px))}}
"""
if 'touch-action:auto;cursor:pointer' not in css:
    io.open(css_path, 'w', encoding='utf-8', newline='').write(css.rstrip() + '\n' + block)
    print('обновлён:', css_path)
else:
    print('уже в порядке:', css_path)

# ---------- 4. Тест ----------
apply('tests/smoke.spec.mjs', [
    ("test('«Чти»: нижний ряд из трёх значков у нижнего края, свайпы и возврат в группу', async ({ page }) => {",
     """test('«Чти»: значки закреплены — порядок фиксированный и перестановка отключена', async ({ page }) => {
  await gotoChita(page);
  await expect(page.locator('.rule-desk-rest')).toBeVisible();
  const order = await page.locator('.rule-desk-rest [data-rule-id]').evaluateAll((els) =>
    els.map((e) => e.getAttribute('data-rule-id'))
  );
  expect(order).toEqual(['velikiy-post', 'pascha', 'oktoih', 'tropary', 'reading', 'svc-group']);
  // перетаскивание больше не работает: порядок не меняется
  const first = page.locator('[data-rule-id="velikiy-post"]');
  const box = await first.boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 + 80, box.y + box.height / 2, { steps: 8 });
  await page.mouse.up();
  const order2 = await page.locator('.rule-desk-rest [data-rule-id]').evaluateAll((els) =>
    els.map((e) => e.getAttribute('data-rule-id'))
  );
  expect(order2).toEqual(order);
  const saved = await page.evaluate(() => localStorage.getItem('bogosluzheniya_rule_order_v2'));
  expect(saved).toBeNull();
  const ta = await first.evaluate((el) => getComputedStyle(el).touchAction);
  expect(ta).not.toBe('none');
  // клик по значку по-прежнему открывает
  await page.locator('[data-rule-id="svc-group"]').click();
  await expect(page.locator('.folder-panel [data-rule-id="svc-vespers"]')).toBeVisible();
});

test('«Чти»: нижний ряд из трёх значков у нижнего края, свайпы и возврат в группу', async ({ page }) => {"""),
])

print('Готово. Дальше: node tools/build_assets.mjs')
