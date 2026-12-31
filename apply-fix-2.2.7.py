# -*- coding: utf-8 -*-
# Правка 2.2.7 (31.12.2026): дизайн блока радио на «Календаре».
#
# Задача: блок «Радио "Вера"» (заголовок + кнопки «Календарь дня»,
# «Евангелие дня», «Апостольские чтения») обвести рамкой с закруглёнными
# углами сине-голубого цвета #40D2FB (как радио-акцент), заголовок
# переименовать в «Аудио радио ВЕРА» тем же голубым цветом, и весь блок
# поднять на страницу: после списка святых дня, перед кнопкой
# «Глас недели…». Сначала голубой блок, потом — ниже — «Глас недели…».
#
# Реализация: новый патч src/patches/splash-radio-block.mjs — фиксер создаёт
# свой блок .bg-radio-block внутри .splash-calendar-body (перед .bg-glas-btn)
# со своим заголовком и копиями трёх кнопок, которые программно нажимают
# оригиналы. Оригиналы остаются в подвале, но скрываются CSS-ом
# (переносить React-узлы нельзя — их перерисовка ломает DOM-ссылки).
# + CSS в overrides.css, тест 13 переписан под новый порядок,
# SW → v2032-nav82, версия → 2.2.7.
#
# Применять из корня репозитория:
#   python apply-fix-2.2.7.py
#   node tools/build_assets.mjs
# Быстрая проверка (новая схема, вместо полного прогона):
#   npx playwright test -g "Аудио радио ВЕРА|икона дня умеренно"
# Затем: коммит, пуш, тег v2.2.7 (promote в Layero не нужен — сайт обновится сам),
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


# ---------- 1. НОВЫЙ ПАТЧ: src/patches/splash-radio-block.mjs ----------
PATCH_CONTENT = r'''/**
 * Рамка и позиция блока радио на «Календаре» (задача от 31.12.2026).
 *
 * Блок «Радио "Вера"» (заголовок + кнопки «Календарь дня», «Евангелие дня»,
 * «Апостольские чтения») обводится рамкой сине-голубого цвета #40D2FB
 * (как радио-акцент форка) с закруглёнными углами, заголовок меняется
 * на «Аудио радио ВЕРА», и весь блок поднимается на страницу:
 * после списка святых дня, перед кнопкой «Глас недели…».
 *
 * Реализация: React-узлы подвала НЕ переносятся — их перерисовка ломает
 * копии. Вместо этого фиксер создаёт свой блок .bg-radio-block внутри
 * .splash-calendar-body (перед .bg-glas-btn) со своим заголовком и
 * КОПИЯМИ кнопок, которые программно нажимают оригиналы. Оригиналы
 * остаются в подвале, но скрываются CSS-ом (.gospel-dock > ...).
 * При перерендере React копии синхронизируются по тексту кнопок.
 * Идемпотентен.
 */

const MARKER = '/*NAV82_RADIO_BLOCK*/';

const SCRIPT = `
/*NAV82_RADIO_BLOCK*/
(function(){
  "use strict";
  var TITLE='Аудио радио ВЕРА';
  function bgRadioFix(){
    var body=document.querySelector(".splash-calendar-body");
    if(!body) return false;
    var glas=body.querySelector(".bg-glas-btn");
    if(!glas) return false;
    var cap=document.querySelector(".gospel-caption");
    var act=document.querySelector(".gospel-actions");
    if(!cap||!act) return false;
    var block=body.querySelector(".bg-radio-block");
    if(!block){
      block=document.createElement("div");
      block.className="bg-radio-block";
      var h=document.createElement("p");
      h.className="gospel-caption bg-radio-caption";
      h.textContent=TITLE;
      var a=document.createElement("div");
      a.className="gospel-actions bg-radio-actions";
      block.appendChild(h);
      block.appendChild(a);
      body.insertBefore(block,glas);
    }
    // копии кнопок: синхронизируем с оригиналами (React может их пересоздать)
    var a=block.querySelector(".bg-radio-actions");
    var orig=act.querySelectorAll(":scope > .gospel-btn");
    var clones=a.querySelectorAll(":scope > .gospel-btn");
    var need=orig.length!==clones.length;
    if(!need){
      for(var i=0;i<orig.length;i++){
        if(orig[i].textContent!==clones[i].textContent){need=true;break}
      }
    }
    if(need){
      a.innerHTML="";
      for(var i=0;i<orig.length;i++){
        (function(n){
          var cl=orig[n].cloneNode(true);
          cl.addEventListener("click",function(){
            var live=document.querySelector(".gospel-dock .gospel-actions .gospel-btn:nth-child("+(n+1)+")");
            if(live)live.click();
          });
          a.appendChild(cl);
        })(i);
      }
    }
    return true;
  }
  function schedule(){
    try{
      var mo=new MutationObserver(function(){try{bgRadioFix()}catch(e){}});
      mo.observe(document.body,{childList:true,subtree:true});
    }catch(e){}
    var tries=0;
    var iv=setInterval(function(){
      tries++;
      var ok=false;
      try{ok=bgRadioFix()}catch(e){}
      if(ok&&tries>60)clearInterval(iv);
      if(tries>200)clearInterval(iv);
    },400);
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",schedule);
  else schedule();
})();
`;

export function apply(js) {
  if (js.includes(MARKER)) return js;
  return js + SCRIPT;
}
'''
path = 'src/patches/splash-radio-block.mjs'
if not os.path.exists(path):
    io.open(path, 'w', encoding='utf-8', newline='').write(PATCH_CONTENT)
    print('создан:', path)
else:
    print('уже есть:', path)

# ---------- 2. Регистрация в index.mjs ----------
rep('src/patches/index.mjs', [
    ("import { apply as bibleAlias } from './bible-alias.mjs';",
     "import { apply as bibleAlias } from './bible-alias.mjs';\n"
     "import { apply as splashRadioBlock } from './splash-radio-block.mjs';"),
    ("""  {
    name: 'bible-alias',
    apply: bibleAlias,
    markers: ['/*NAV82_BIBLE_ALIAS*/', 'juda:"jude"'],
  },
];""",
     """  {
    name: 'bible-alias',
    apply: bibleAlias,
    markers: ['/*NAV82_BIBLE_ALIAS*/', 'juda:"jude"'],
  },
  {
    name: 'splash-radio-block',
    apply: splashRadioBlock,
    markers: ['/*NAV82_RADIO_BLOCK*/', 'bgRadioFix', 'Аудио радио ВЕРА'],
  },
];"""),
])

# ---------- 3. CSS в overrides.css ----------
CSS_OLD = """/* 2.2.7: блок радио на «Календаре» — рамка сине-голубая, после святых;
   оригиналы в подвале скрыты, на странице — копии (.bg-radio-block) */
.gospel-dock > .gospel-caption,
.gospel-dock > .gospel-actions{display:none}
.bg-radio-block{
  width:100%;
  margin:14px 0;
  padding:12px 10px;
  border:1px solid #40D2FB;
  border-radius:14px;
  display:flex;
  flex-direction:column;
  gap:14px;
}
.bg-radio-block .bg-radio-caption{
  color:#40D2FB;
  text-align:center;
  margin:0;
}
.bg-radio-block .gospel-actions{
  gap:14px;
}
"""
CSS_OLD_FULL = "\n" + CSS_OLD
p = 'src/overrides.css'
s = io.open(p, encoding='utf-8').read()
if CSS_OLD.strip() not in s:
    s = s.rstrip() + "\n\n" + CSS_OLD
    io.open(p, 'w', encoding='utf-8', newline='').write(s)
    print('обновлён: src/overrides.css')
else:
    print('уже в порядке: src/overrides.css')

# ---------- 4. tests/smoke.spec.mjs: тест «икона дня» и тест 13 ----------
p = 'tests/smoke.spec.mjs'
s = io.open(p, encoding='utf-8').read()
pairs_tests_icon = [
    ("await expect(page.locator('.gospel-caption')).toHaveText('Радио «Вера»');\n  await expect(page.locator('.gospel-actions .gospel-btn span:last-child')).toHaveText([",
     "await expect(page.locator('.bg-radio-block .bg-radio-caption')).toHaveText('Аудио радио ВЕРА');\n  await expect(page.locator('.bg-radio-block .gospel-actions .gospel-btn span:last-child')).toHaveText(["),
    ("await expect(page.locator('.gospel-caption')).toHaveText('Аудио радио ВЕРА');\n  await expect(page.locator('.gospel-actions .gospel-btn span:last-child')).toHaveText([",
     "await expect(page.locator('.bg-radio-block .bg-radio-caption')).toHaveText('Аудио радио ВЕРА');\n  await expect(page.locator('.bg-radio-block .gospel-actions .gospel-btn span:last-child')).toHaveText(["),
    ("  const widths = await page.locator('.gospel-actions .gospel-btn').evaluateAll(",
     "  const widths = await page.locator('.bg-radio-block .gospel-actions .gospel-btn').evaluateAll("),
]
changed = False
for a, b in pairs_tests_icon:
    if a in s:
        s = s.replace(a, b)
        changed = True

OLD13 = """test('стартовый экран: «Тропари дня» → «Рядовое чтение» → «Радио Вера»', async ({ page }) => {"""
if OLD13 in s:
    s = s.replace(
        OLD13,
        "test('стартовый экран: «Аудио радио ВЕРА» → «Глас недели» → «Тропари дня» → «Рядовое чтение»', async ({ page }) => {")
    changed = True

OLD_FRAG = """  await expect(page.locator('.gospel-caption')).toHaveText('Радио «Вера»');
  const ys = await page.evaluate(() => {
    const y = (sel) => Math.round(document.querySelector(sel).getBoundingClientRect().top);
    return {
      tropary: y('.splash-tropary'),
      readings: y('.splash-readings'),
      radio: y('.gospel-caption'),
    };
  });
  expect(ys.tropary).toBeLessThan(ys.readings);
  expect(ys.readings).toBeLessThan(ys.radio);

  // Задача 2 (30.12.2026): единый вертикальный шаг 14px в цепочке
  // «Глас недели» → «Тропари дня» → «Рядовое чтение» → «Радио «Вера»» → кнопки.
  // Кнопка «Святые сегодня» (задача 3) может присутствовать выше и не входит в эту цепочку.
  const stepGaps = await page.evaluate(() => {
    const r = (el) => el.getBoundingClientRect();
    const seq = [
      ...[...document.querySelectorAll('.splash-section-btn')].filter((el) => /Глас недели|Тропари дня|Рядовое чтение/.test(el.textContent || '')),
      document.querySelector('.gospel-dock .gospel-caption'),
      document.querySelector('.gospel-dock .gospel-actions'),
    ].filter(Boolean);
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
  }
"""
NEW_FRAG = """  // 2.2.7: блок радио называется «Аудио радио ВЕРА», обведён сине-голубой
  // рамкой (#40D2FB, как радио-акцент), стоит после списка святых и
  // перед кнопкой «Глас недели…».
  await expect(page.locator('.bg-radio-block .bg-radio-caption')).toHaveText('Аудио радио ВЕРА');
  const block = page.locator('.bg-radio-block');
  await expect(block).toBeVisible();
  const blockStyle = await block.evaluate((el) => {
    const cs = getComputedStyle(el);
    const csCap = getComputedStyle(el.querySelector('.bg-radio-caption'));
    const r = el.getBoundingClientRect();
    const saints = document.querySelector('.bg-saints-rest');
    const glas = document.querySelector('.bg-glas-btn');
    return {
      radius: cs.borderRadius,
      border: cs.borderTopColor,
      capColor: csCap.color,
      capAlign: csCap.textAlign,
      afterSaints: saints && r.top > saints.getBoundingClientRect().bottom,
      beforeGlas: glas && r.bottom < glas.getBoundingClientRect().top,
    };
  });
  expect(blockStyle.border).toBe('rgb(64, 210, 251)');
  expect(blockStyle.capColor).toBe('rgb(64, 210, 251)');
  expect(blockStyle.capAlign).toBe('center');
  expect(parseFloat(blockStyle.radius)).toBeGreaterThanOrEqual(10);
  expect(blockStyle.afterSaints).toBe(true);
  expect(blockStyle.beforeGlas).toBe(true);

  const ys = await page.evaluate(() => {
    const y = (sel) => Math.round(document.querySelector(sel).getBoundingClientRect().top);
    return {
      tropary: y('.splash-tropary'),
      readings: y('.splash-readings'),
      radio: y('.bg-radio-block'),
      glas: y('.bg-glas-btn'),
    };
  });
  expect(ys.radio).toBeLessThan(ys.glas);
  expect(ys.glas).toBeLessThan(ys.tropary);
  expect(ys.tropary).toBeLessThan(ys.readings);

  // Единый вертикальный шаг 14px в цепочке
  // «Аудио радио ВЕРА» → «Глас недели» → «Тропари дня» → «Рядовое чтение».
  // Кнопки радио внутри блока стоят с тем же шагом 14px.
  const stepGaps = await page.evaluate(() => {
    const r = (el) => el.getBoundingClientRect();
    const seq = [
      document.querySelector('.bg-radio-block'),
      ...[...document.querySelectorAll('.splash-section-btn')].filter((el) => /Глас недели|Тропари дня|Рядовое чтение/.test(el.textContent || '')),
    ].filter(Boolean);
    const gaps = [];
    for (let i = 1; i < seq.length; i++) {
      gaps.push(Math.round(r(seq[i]).top - r(seq[i - 1]).bottom));
    }
    const ra = document.querySelectorAll('.gospel-actions .gospel-btn');
    const inner = ra.length > 1 ? Math.round(r(ra[1]).top - r(ra[0]).bottom) : null;
    return { gaps, inner };
  });
  expect(stepGaps.gaps).toHaveLength(3);
  for (const g of stepGaps.gaps) {
    expect(g).toBeGreaterThanOrEqual(12);
    expect(g).toBeLessThanOrEqual(16);
  }
  expect(stepGaps.inner).toBeGreaterThanOrEqual(12);
  expect(stepGaps.inner).toBeLessThanOrEqual(16);
"""
if OLD_FRAG in s:
    s = s.replace(OLD_FRAG, NEW_FRAG)
    changed = True
elif 'bg-radio-block .bg-radio-caption' in s and "stepGaps.gaps" in s:
    print('уже в порядке: tests/smoke.spec.mjs')
else:
    print('ОШИБКА: фрагмент теста 13 не найден'); sys.exit(1)
if changed:
    io.open(p, 'w', encoding='utf-8', newline='').write(s)
    print('обновлён: tests/smoke.spec.mjs')

# ---------- 5. version.json → 2.2.7 ----------
rep('version.json', [
    ('"version": "2.2.6"', '"version": "2.2.7"'),
    ('"notes": "Библия: ссылки на отрывки с сокращениями azbyka (Иак, Деян, Тит, Фес, Ис, Зах, Иуд) теперь открывают текст отрывка, а не оглавление.",',
     '"notes": "Календарь: блок радио в сине-голубой рамке «Аудио радио ВЕРА» поднят на страницу — после святых дня, перед «Гласом недели».",'),
])

# ---------- 6. web/sw.js: версия SW ----------
rep('web/sw.js', [
    ("const VERSION = 'v2031-nav82';", "const VERSION = 'v2032-nav82';"),
])

# ---------- 7. HANDOFF.md ----------
rep('HANDOFF.md', [
    ('Версия: **2.2.6** (SW `v2031-nav82`), тег `v2.2.6`, релиз APK собирается GitHub Actions.',
     'Версия: **2.2.7** (SW `v2032-nav82`), тег `v2.2.7`, релиз APK собирается GitHub Actions.'),
])
h = io.open('HANDOFF.md', encoding='utf-8').read()
if '## Что сделано в 2.2.7 (31.12.2026)' not in h:
    anchor = '## Что сделано в 2.2.6 (31.12.2026)'
    if anchor not in h:
        print('ОШИБКА: в HANDOFF.md нет секции 2.2.6'); sys.exit(1)
    section = """## Что сделано в 2.2.7 (31.12.2026)

**Дизайн блока радио на «Календаре».** Блок «Радио «Вера»» (заголовок и
кнопки «Календарь дня», «Евангелие дня», «Апостольские чтения») обведён
рамкой сине-голубого цвета #40D2FB со скруглением 14px; заголовок
переименован в «Аудио радио ВЕРА» (тем же голубым цветом, по центру).
Блок поднят на страницу: после списка святых дня, перед кнопкой
«Глас недели…». Реализация: новый патч `splash-radio-block.mjs`: фиксер
создаёт свой блок .bg-radio-block внутри .splash-calendar-body (перед
.bg-glas-btn) со своим заголовком и копиями трёх кнопок, которые
программно нажимают оригиналы; оригиналы остаются в подвале, но
скрываются CSS-ом (переносить React-узлы нельзя — перерисовка ломает
DOM-ссылки, проверено). Копии синхронизируются при ререндере React.
Тест 13 переписан под новый порядок: «Аудио радио ВЕРА» → «Глас недели» →
«Тропари дня» → «Рядовое чтение», шаг 14px сохранён. Значки
«Вечерня/Утреня/Часы, литургия» остаются внизу страницы (не трогались).
SW → v2032, version.json/HANDOFF → 2.2.7.

"""
    io.open('HANDOFF.md', 'w', encoding='utf-8', newline='').write(h.replace(anchor, section + anchor))
    print('обновлён: HANDOFF.md (секция 2.2.7)')
else:
    print('уже в порядке: HANDOFF.md')

print('Готово. Дальше:')
print('  node tools/build_assets.mjs')
print('  npx playwright test -g "Аудио радио ВЕРА|икона дня умеренно"   # целевой прогон')
print('  git add -A && git commit -m "2.2.7: Календарь — блок «Аудио радио ВЕРА» в голубой рамке после святых"')
print('  git push origin main')
print('  git tag v2.2.7 && git push origin v2.2.7')
print('  → новый APK из GitHub Actions → установить на телефон.')
print('  → promote в Layero НЕ нужен (сайт обновляется сам).')
