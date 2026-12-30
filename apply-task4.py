# -*- coding: utf-8 -*-
# Задача 4 пакета 2.2.0: значки «Вечерня», «Утреня», «Часы, литургия»
# на стартовом экране под радио «Вера» — в стиле «Чти» (плитки с подписями).
# Клик открывает «Последование богослужения» с выбранной службой на дату календаря.
#
# Применять ПОСЛЕ apply-task2.py из корня репозитория:
#   python apply-task4.py
#   node tools/build_assets.mjs
# Проверка: npx playwright test -g "стартовый экран" --reporter=line
#
# Скрипт идемпотентный: повторный запуск ничего не портит.

import io
import os
import sys

PATCH_CONTENT = r'''/**
 * Патч «Службы на «Календаре»» (задача 4 пакета 2.2.0, 30.12.2026).
 *
 * Под кнопками радио «Вера» на стартовом экране добавляет три значка
 * в стиле «Чти» (плитки .rule-icon): Вечерня, Утреня, Часы, литургия.
 * Клик открывает «Последование богослужения» с выбранной службой — тот же
 * обработчик onService, которым эти службы открываются из «Чти».
 * Иконки — точные копии SVG из BgRuleTop («Чти»).
 *
 * Идемпотентен: повторный запуск ничего не меняет.
 */

const ICON_VESPERS = '<svg viewBox="0 0 32 32" width="44" height="44" aria-hidden="true"><path d="M21.8 6.2a10.4 10.4 0 1 0 4 15.9 9 9 0 0 1-4-15.9z" fill="#5a6aa8"/><path d="M23.6 8.2l.9 2 2 .9-2 .9-.9 2-.9-2-2-.9 2-.9z" fill="#f0b429"/><circle cx="26.2" cy="15.4" r="1" fill="#f0b429"/><circle cx="21.6" cy="18.6" r=".8" fill="#f0b429"/><circle cx="18.8" cy="12.2" r=".7" fill="#f0b429" opacity=".9"/></svg>';

const ICON_MATINS = '<svg viewBox="0 0 32 32" width="44" height="44" aria-hidden="true"><g stroke="#f0b429" stroke-width="2" stroke-linecap="round"><path d="M16 7.5v3.2"/><path d="M8.4 10.6l2.3 2.3"/><path d="M23.6 10.6l-2.3 2.3"/><path d="M5.2 18.6h2.8"/><path d="M24 18.6h2.8"/></g><path d="M9.5 26a6.5 6.5 0 0 1 13 0z" fill="#f6a623"/><path d="M4 26h24" stroke="#c47b2a" stroke-width="2.2" stroke-linecap="round"/></svg>';

const ICON_CHAS3 = '<svg viewBox="0 0 32 32" width="44" height="44" aria-hidden="true"><circle cx="16" cy="16" r="11.5" fill="#fdf3dd" stroke="#c9a227" stroke-width="2.4"/><path d="M16 9.8V16l4.6 2.7" fill="none" stroke="#4b5aa0" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="16" cy="16" r="1.6" fill="#c9a227"/></svg>';

const SVC_ROW = `/*NAV82_SPLASH_SERVICES*/
const BgSplashSvcItems=[
  {slug:"vespers",lbl:"Вечерня",ic:${JSON.stringify(ICON_VESPERS)}},
  {slug:"matins",lbl:"Утреня",ic:${JSON.stringify(ICON_MATINS)}},
  {slug:"chas3",lbl:"Часы, литургия",ic:${JSON.stringify(ICON_CHAS3)}}
];
function BgSplashSvcRow({onService:e}){
  return o.jsx("div",{className:"splash-svc",children:BgSplashSvcItems.map(t=>o.jsxs("div",{className:"rule-icon splash-svc-item","data-splash-svc":t.slug,role:"button",tabIndex:0,onClick:()=>e(t.slug),onKeyDown:i=>{(i.key==="Enter"||i.key===" ")&&(i.preventDefault(),e(t.slug))},children:[o.jsx("span",{className:"rule-ic",dangerouslySetInnerHTML:{__html:t.ic}}),o.jsx("span",{className:"rule-lbl",children:t.lbl})]},t.slug))})
}
`;

export function apply(js) {
  if (js.includes('/*NAV82_SPLASH_SERVICES*/')) return js;

  // 1) компонент-ряд значков перед Em (сплэш)
  const anchorFn = 'function Em({data:e,loading:t,error:er,date:r,';
  if (!js.includes(anchorFn)) throw new Error('[splash-services] не найден якорь function Em');
  js = js.replace(anchorFn, SVC_ROW + anchorFn);

  // 2) пропс onService в сигнатуре Em (имя __bgSvc — без пересечений с минификацией)
  const anchorSig = 'onAudioClose:d}){const[trOpen';
  if (!js.includes(anchorSig)) throw new Error('[splash-services] не найдена сигнатура Em');
  js = js.replace(anchorSig, 'onAudioClose:d,onService:__bgSvc}){const[trOpen');

  // 3) проброс обработчика: тот же, что у шапки «Последования» (mm)
  const anchorCall = 'onPrevDay:()=>t(Cn(e,-1)),onNextDay:()=>t(Cn(e,1))})';
  if (!js.includes(anchorCall)) throw new Error('[splash-services] не найден вызов Em');
  js = js.replace(anchorCall,
    'onPrevDay:()=>t(Cn(e,-1)),onNextDay:()=>t(Cn(e,1)),onService:_=>{Bn(),r(_),mt([_]),Wr(!1),Fr(!1)}})');

  // 4) ряд значков после плеера радио (последним элементом дока)
  const anchorDock = 'c&&o.jsx(BgGospelPlayer,{kind:c,open:!0,date:r,onClose:d})]})]})}';
  if (!js.includes(anchorDock)) throw new Error('[splash-services] не найден конец дока');
  js = js.replace(anchorDock,
    'c&&o.jsx(BgGospelPlayer,{kind:c,open:!0,date:r,onClose:d}),__bgSvc&&o.jsx(BgSplashSvcRow,{onService:__bgSvc})]})]})}');

  return js;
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
patch_path = 'src/patches/splash-services.mjs'
existing = io.open(patch_path, encoding='utf-8').read() if os.path.exists(patch_path) else ''
if existing.strip() == PATCH_CONTENT.strip():
    print('уже в порядке:', patch_path)
else:
    io.open(patch_path, 'w', encoding='utf-8', newline='').write(PATCH_CONTENT)
    print('создан:', patch_path)

# ---------- 2. Регистрация в index.mjs ----------
apply('src/patches/index.mjs', [
    ("import { apply as settingsSimplify } from './settings-simplify.mjs';",
     "import { apply as settingsSimplify } from './settings-simplify.mjs';\nimport { apply as splashServices } from './splash-services.mjs';"),
    ("      'Qo=S.useRef(!1);',\n    ],\n  },\n];",
     """      'Qo=S.useRef(!1);',
    ],
  },
  {
    name: 'splash-services',
    apply: splashServices,
    markers: ['/*NAV82_SPLASH_SERVICES*/', 'BgSplashSvcRow', 'className:"splash-svc"', 'onService:__bgSvc'],
  },
];"""),
])

# ---------- 3. CSS ----------
css_path = 'src/overrides.css'
css = io.open(css_path, encoding='utf-8').read()
block = """
/* Задача 4 (30.12.2026): значки служб на «Календаре» — как в «Чти» */
.splash-svc{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:22px 10px;max-width:520px;margin:0 auto;width:100%}
.splash-svc .rule-icon{cursor:pointer;touch-action:auto}
"""
if '.splash-svc' not in css:
    io.open(css_path, 'w', encoding='utf-8', newline='').write(css.rstrip() + '\n' + block)
    print('обновлён:', css_path)
else:
    print('уже в порядке:', css_path)

# ---------- 4. Тест ----------
apply('tests/smoke.spec.mjs', [
    ("test('стартовый экран: «Тропари дня» раскрываются по клику, раскрытый тропарь поднимается к верху', async ({ page }) => {",
     """test('стартовый экран: значки Вечерня/Утреня/«Часы, литургия» открывают «Последование»', async ({ page }) => {
  await gotoSplash(page);
  const row = page.locator('.splash-svc');
  await expect(row).toBeVisible({ timeout: 15000 });
  await expect(row.locator('.rule-ic')).toHaveCount(3);
  await expect(row.locator('.rule-lbl')).toHaveText(['Вечерня', 'Утреня', 'Часы, литургия']);
  await row.locator('[data-splash-svc="vespers"]').click();
  await expect(page.locator('.splash')).toBeHidden({ timeout: 15000 });
  await expect(page.locator('.control-select').first()).toHaveValue('vespers', { timeout: 30000 });
});

test('стартовый экран: «Тропари дня» раскрываются по клику, раскрытый тропарь поднимается к верху', async ({ page }) => {"""),
])

print('Готово. Дальше: node tools/build_assets.mjs')
