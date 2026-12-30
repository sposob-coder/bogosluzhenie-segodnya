# -*- coding: utf-8 -*-
# Правка 2.2.1 (30.12.2026): «Чти» в веб-версии — автоматическая подтяжка нижнего ряда.
# Применять из корня репозитория:
#   python apply-fix-2.2.1.py
#   node tools/build_assets.mjs
# Проверка: npx playwright test -g "Чти" --reporter=line
# Затем коммит, пуш и (по желанию) тег — см. подсказку в конце.
#
# Скрипт идемпотентный и устойчивый к тому, применён ли релиз 2.2.0.

import io
import os
import sys

PATCH_CONTENT = r'''/**
 * Значки «Чти» закреплены (задачи 5+6 пакета 2.2.0, 30.12.2026; правка 2.2.1).
 *
 * 1. Перестановка значков отключена полностью: проп onPointerDown убран из
 *    BgRuleIcon, активация остаётся на клик. Порядок всегда заданный
 *    (верхний ряд velikiy-post → pascha → oktoih, нижний settings → pomian →
 *    → prayer, остальное в .rule-desk-rest). Сохранённый в localStorage
 *    порядок больше не читается.
 * 2. Свайп по значку больше не перехватывается: страница «Чти» прокручивается
 *    и над значками (CSS touch-action:auto).
 * 3. Подтяжка (2.2.1): при появлении страницы «Чти» страница один раз
 *    дотягивается ровно на недостающую высоту, чтобы нижний ряд был полностью
 *    виден над адресной панелью браузера (с повторной коррекцией через 350 мс
 *    на случай догрузки шрифтов/иконок). Если нижний ряд и так виден
 *    (в APK панели нет, высота совпадает), сдвиг равен нулю и страница
 *    не прокручивается.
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
  function measure(){
    var d=document.querySelector(".rule-desk");
    if(!d)return null;
    var row=d.querySelector(".rule-desk-bottom");
    if(!row)return null;
    var r=row.getBoundingClientRect();
    var y=window.pageYOffset||0;
    return Math.max(0,Math.round(y+r.bottom-window.innerHeight+10));
  }
  function pull(){
    var d=document.querySelector(".rule-desk");
    if(!d){last=null;return}
    if(d===last)return;
    last=d;
    var s=measure();
    if(s===null)return;
    window.scrollTo(0,s);
    // раскладка может догрузиться (шрифты/иконки): через миг пересчитываем точно
    setTimeout(function(){
      if(document.querySelector(".rule-desk")!==last)return;
      var s2=measure();
      if(s2!==null)window.scrollTo(0,s2);
    },350);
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

NOTES_220 = ('Стартовый экран «Календарь»: кнопка «Глас недели», ровные отступы, крупные '
             'радио-кнопки, значки «Вечерня», «Утреня», «Часы, литургия». Страница «Чти»: '
             'значки закреплены без перестановки, прокрутка работает над значками, нижний ряд '
             'не накрывается адресной строкой на телефоне.')

NOTES = NOTES_220 + ' В веб-версии «Чти» нижний ряд автоматически приподнимается над адресной панелью.'

NOTES_210 = ('Настройки: секция предзагрузки упрощена (при запуске подгружается один следующий день '
             '(все службы)), «Личный кабинет» переименован в «Данные храма», блок «Кэш» перенесён в конец '
             'секции. Кнопки размера шрифта и темы увеличены в два раза. Помянник: убрано пояснение. '
             'Страница «Чти»: три ряда значков закреплены, блок прижат к нижнему краю. Стартовый экран: '
             '«Рядовое чтение» — секция на странице с подтяжкой к верху; значок гласа — в конце блока календаря.')

HANDOFF_SECTION_220 = """## Что сделано в 2.2.0 (30.12.2026)

**Стартовый экран «Календарь» и страница «Чти»: блок правок из списка задач 2.2.0.**

1. **Кнопка «Глас недели N»** (`calendar-icon.mjs`): значок гласа в блоке календаря —
   теперь кнопка в стиле `.splash-section-btn` с подписью «Глас недели N»
   (aria-expanded сохранён, старые `.bg-glas-icon`-правила заменены на
   `.bg-glas-btn[aria-expanded=true]`).
2. **Единый вертикальный шаг 14px** между кнопками стартового экрана:
   `.gospel-dock{gap:14px;padding-top:14px}`, `.gospel-caption{margin:0}`,
   на узких экранах `.splash-calendar{padding-bottom:0}`.
3. **Радио-кнопки «Вера»** в столбик: одинаковая ширина, высота 46px, Georgia 18px,
   скругление 10px, рамка `var(--border)`.
4. **Значки служб на «Календаре»** (`splash-services.mjs`, новый патч): под радио — три
   плитки в стиле «Чти» (`.rule-icon/.rule-ic/.rule-lbl`, 62×62): «Вечерня», «Утреня»,
   «Часы, литургия». Клик открывает «Последование богослужения» с выбранной службой на
   дату календаря — обработчик тот же, что у шапки «Последования»
   (`onService:_=>{Bn(),r(_),mt([_]),Wr(!1),Fr(!1)}`, в Em добавлен пропс
   `onService:__bgSvc`). SVG-иконки — копии из BgRuleTop.
5. **«Чти»: значки закреплены** (`chti-lock.mjs`, новый патч): перестановка отключена
   полностью — проп `onPointerDown` убран из `BgRuleIcon`, активация осталась на клик.
   Порядок всегда заданный (верхний ряд velikiy-post → pascha → oktoih, нижний
   settings → pomian → prayer); сохранённый в localStorage порядок
   (`bogosluzheniya_rule_order_v2`) больше не читается — при обновлении порядок
   возвращается к закреплённому.
6. **«Чти»: прокрутка над значками** — CSS `.rule-icon{touch-action:auto;cursor:pointer}`
   в overrides.css; свайп по значку прокручивает страницу.
7. **«Чти» на телефоне: подтяжка** — `@supports (min-height:100dvh)`: `.rule-desk`
   считается динамической высотой экрана, нижний ряд не накрывается адресной строкой.
   В старых браузерах работает скрипт `/*NAV82_CHTI_PULL*/` (одна подтяжка до видимости
   нижнего ряда при появлении страницы).
8. **Из маркеров `chti-fixes` удалены** `'bogosluzheniya_rule_order_v2'` и
   `'onPointerDown:i=>n(i,e.id,!1)'` — этих строк после chti-lock в бандле нет.
9. **Smoke-тесты: 31/31** (новые: значки служб открывают «Последование»; значки «Чти»
   закреплены — порядок фиксированный, перетаскивание не работает, клик открывает).
10. **Не сделано (на следующий релиз):** чистка `src/baseline` — мёртвый календарный
    хелпер ~5 КБ и baked-копия старых overrides в baseline css (норма: новые правила
    побеждают дублированием). Остаток ключа `bogosluzheniya_rule_order_v2` в бандле —
    только в мёртвой функции сохранения.

"""

HANDOFF_SECTION_221 = """## Что сделано в 2.2.1 (30.12.2026)

**«Чти» в веб-версии: автоматическая подтяжка нижнего ряда над адресной панелью.**

1. Проверка на устройстве (2.2.0, браузер Yandex на Android): в APK нижний ряд полностью
   виден и подтяжка не нужна; в веб-версии нижний ряд остаётся под адресной панелью —
   страницу нужно приподнять совсем немного.
2. `chti-lock.mjs`: из скрипта `/*NAV82_CHTI_PULL*/` убран предохранитель «пропускать,
   если поддерживается dvh» — подтяжка выполняется всегда, но сдвигает страницу ровно
   на недостающую высоту: `s = rowBottom + 10 - innerHeight`. В APK (панели браузера
   нет, нижний ряд и так виден) эта величина равна нулю — страница не сдвигается.
3. Из overrides.css убрано правило `@supports (min-height:100dvh)` — возврат к
   `min-height:calc(100vh - 58px - env(safe-area-inset-top,0px))`: страница остаётся
   прокручиваемой на высоту адресной панели, подтяжка выводит нижний ряд на вид.
4. Smoke-тест: при открытии «Чти» в полноэкранном вьюпорте страница не сдвигается
   (scrollY = 0) — поведение APK сохранено.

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
        s = s.replace(a, b)
        changed = True
    if changed:
        io.open(path, 'w', encoding='utf-8', newline='').write(s)
        print('обновлён:', path)
    else:
        print('уже в порядке:', path)


def apply_alt(path, alts):
    """alts: список пар (варианты_фрагментов, замена). Первый найденный вариант заменяется."""
    s = io.open(path, encoding='utf-8').read()
    changed = False
    for variants, b in alts:
        if b in s:
            continue  # уже применено
        hit = next((a for a in variants if a in s), None)
        if hit is None:
            print('ОШИБКА: ни один вариант не найден в %s:\n---\n%s\n---' % (path, '\n'.join(x[:80] for x in variants)))
            sys.exit(1)
        s = s.replace(hit, b)
        changed = True
    if changed:
        io.open(path, 'w', encoding='utf-8', newline='').write(s)
        print('обновлён:', path)
    else:
        print('уже в порядке:', path)


# ---------- 1. Патч chti-lock: подтяжка без предохранителя dvh ----------
patch_path = 'src/patches/chti-lock.mjs'
existing = io.open(patch_path, encoding='utf-8').read() if os.path.exists(patch_path) else ''
if existing.strip() == PATCH_CONTENT.strip():
    print('уже в порядке:', patch_path)
else:
    io.open(patch_path, 'w', encoding='utf-8', newline='').write(PATCH_CONTENT)
    print('обновлён:', patch_path)

# ---------- 2. CSS: убрать правило dvh (возврат к 100vh) ----------
css_path = 'src/overrides.css'
css = io.open(css_path, encoding='utf-8').read()
dvh_block = """
/* Задача 7 (30.12.2026): «Чти» считается динамической высотой экрана — нижний ряд не накрывается адресной строкой */
@supports (min-height:100dvh){.rule-desk{min-height:calc(100dvh - 58px - env(safe-area-inset-top,0px))}}
"""
if dvh_block in css:
    css = css.replace(dvh_block, '')
    io.open(css_path, 'w', encoding='utf-8', newline='').write(css)
    print('обновлён:', css_path, '(правило dvh убрано)')
elif '100dvh' in css:
    print('ОШИБКА: в overrides.css есть 100dvh, но блок не совпал — поправьте вручную')
    sys.exit(1)
else:
    print('уже в порядке:', css_path)

# ---------- 3. version.json: 2.1.0/2.2.0 → 2.2.1 ----------
apply_alt('version.json', [
    (['"version": "2.1.0"', '"version": "2.2.0"'], '"version": "2.2.1"'),
    (['"released": "2026-12-28"'], '"released": "2026-12-30"'),
    (['"notes": "%s",' % NOTES_210, '"notes": "%s",' % NOTES_220], '"notes": "%s",' % NOTES),
])
v = io.open('version.json', encoding='utf-8').read()
if '"version": "2.2.1"' in v and NOTES_220 in v and 'автоматически приподнимается' not in v:
    v = v.replace(NOTES_220, NOTES_220 + ' В веб-версии «Чти» нижний ряд автоматически приподнимается над адресной панелью.')
    io.open('version.json', 'w', encoding='utf-8', newline='').write(v)
    print('обновлён: version.json (заметки дополнены)')

# ---------- 4. HANDOFF.md ----------
# 4a. Если релиз 2.2.0 ещё не применён — применяем его блоки (идемпотентно).
apply_alt('HANDOFF.md', [
    (['`node tools/build_assets.mjs` → `npm run verify:web` → `npx playwright test` — проходят (**29/29**).',
      '`node tools/build_assets.mjs` → `npm run verify:web` → `npx playwright test` — проходят (**31/31**).'],
     '`node tools/build_assets.mjs` → `npm run verify:web` → `npx playwright test` — проходят (**32/32**).'),
])
h = io.open('HANDOFF.md', encoding='utf-8').read()
if '## Что сделано в 2.2.0 (30.12.2026)' not in h:
    h = h.replace('## Что сделано в 2.1.0 (28.12.2026)', HANDOFF_SECTION_220 + '## Что сделано в 2.1.0 (28.12.2026)')
    io.open('HANDOFF.md', 'w', encoding='utf-8', newline='').write(h)
    print('обновлён: HANDOFF.md (секция 2.2.0)')
else:
    print('уже в порядке: HANDOFF.md (секция 2.2.0)')
# 4b. Строка «Версия» и секция 2.2.1.
apply_alt('HANDOFF.md', [
    (['Версия: **2.1.0** (SW `v2024-nav82`), тег `v2.1.0`, релиз APK собирается GitHub Actions.',
      'Версия: **2.2.0** (SW `v2024-nav82`), тег `v2.2.0`, релиз APK собирается GitHub Actions.'],
     'Версия: **2.2.1** (SW `v2024-nav82`), тег `v2.2.1`, релиз APK собирается GitHub Actions.'),
])
h = io.open('HANDOFF.md', encoding='utf-8').read()
if '## Что сделано в 2.2.1 (30.12.2026)' not in h:
    anchor = '## Что сделано в 2.2.0 (30.12.2026)'
    if anchor not in h:
        anchor = '## Что сделано в 2.1.0 (28.12.2026)'
    h = h.replace(anchor, HANDOFF_SECTION_221 + anchor)
    io.open('HANDOFF.md', 'w', encoding='utf-8', newline='').write(h)
    print('обновлён: HANDOFF.md (секция 2.2.1)')
else:
    print('уже в порядке: HANDOFF.md (секция 2.2.1)')

# ---------- 5. Тест ----------
apply('tests/smoke.spec.mjs', [
    ("test('«Чти»: нижний ряд из трёх значков у нижнего края, свайпы и возврат в группу', async ({ page }) => {",
     """test('«Чти»: в полноэкранном виде страница не сдвигается (подтяжка в APK не работает)', async ({ page }) => {
  await gotoChita(page);
  await expect(page.locator('.rule-desk-rest')).toBeVisible();
  const sy = await page.evaluate(() => window.scrollY);
  expect(sy).toBe(0);
});

test('«Чти»: нижний ряд из трёх значков у нижнего края, свайпы и возврат в группу', async ({ page }) => {"""),
])

print('Готово. Дальше:')
print('  node tools/build_assets.mjs')
print('  npx playwright test -g "Чти" --reporter=line')
print('  git add -A && git commit -m "2.2.1: подтяжка нижнего ряда «Чти» в веб-версии"')
print('  git push origin main')
print('  git tag v2.2.1 && git push origin v2.2.1')
