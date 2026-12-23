#!/usr/bin/env node
/**
 * Сборка веб-бандла из исходников правок.
 *
 *   node tools/build_assets.mjs
 *
 * Берёт базовый бандл из src/baseline/, применяет идемпотентные патчи из
 * src/patches/, добавляет src/overrides.css и раскладывает результат в:
 *   - web/assets/
 *   - apk_decoded/assets/public/assets/
 *
 * Версия берётся из version.json. Полный «исходный» React-проект пока не
 * восстановлен, поэтому baseline — это последний собранный vendor-бандл.
 *
 * Флаги:
 *   --update-baseline   после сборки перезаписать src/baseline/ результатом.
 *                       Делайте это после того, как правка проверена: baseline
 *                       должен совпадать с тем, что лежит в web/.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { patches } from '../src/patches/index.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const NAME = 'index-NAV82';
const p = (...parts) => path.join(ROOT, ...parts);

const updateBaseline = process.argv.includes('--update-baseline');
const versionFile = JSON.parse(fs.readFileSync(p('version.json'), 'utf8'));
const version = process.env.APP_VERSION || versionFile.version;

let js = fs.readFileSync(p(`src/baseline/${NAME}.js`), 'utf8');
let css = fs.readFileSync(p(`src/baseline/${NAME}.css`), 'utf8');

for (const patch of patches) {
  const before = js;
  js = patch.apply(js);
  console.log(`[patch] ${patch.name}: ${before === js ? 'без изменений' : 'применён'}`);

  // Патчи цепляются за точные строки минифицированного бандла. Если вендор
  // пересобрал бандл, replace() молча ничего не сделает — и в релиз уедет
  // сломанный интерфейс. Поэтому проверяем маркеры и падаем громко.
  const missing = (patch.markers || []).filter((m) => !js.includes(m));
  if (missing.length) {
    throw new Error(
      `[build] патч «${patch.name}» не применился: в бандле нет ` +
        missing.map((m) => JSON.stringify(m)).join(', ') +
        `. Похоже, baseline пересобран и строки изменились. ` +
        `Поправьте src/patches/${patch.name}.mjs под новый бандл и повторите сборку.`
    );
  }
}

js = js.replace(/const APP_VERSION="[^"]*"/, `const APP_VERSION="${version}"`);

// Правки CSS всегда перезаписываются целиком: src/overrides.css — источник
// истины. Маркер позволяет вырезать прежний блок, в том числе если baseline
// уже содержит собранный файл с правками (идемпотентность).
const OVR = '/*NAV82_OVERRIDES*/';
const overrides = fs.readFileSync(p('src/overrides.css'), 'utf8').trim();
if (css.includes(OVR)) css = css.slice(0, css.indexOf(OVR));
css = css.trimEnd() + '\n\n' + OVR + '\n' + overrides + '\n';
// Сборка должна быть воспроизводимой: никаких дат и случайных значений,
// иначе каждый запуск даёт новый diff. Старый заголовок снимаем, чтобы он
// не накапливался при --update-baseline.
css = css.replace(/^(?:\/\* built [^\n]*\*\/\r?\n)+/, '');
css = `/* built v${version} */\n` + css;

const targets = [
  p(`web/assets/${NAME}.js`),
  p(`apk_decoded/assets/public/assets/${NAME}.js`),
];
const cssTargets = [
  p(`web/assets/${NAME}.css`),
  p(`apk_decoded/assets/public/assets/${NAME}.css`),
];

for (const f of targets) fs.writeFileSync(f, js, 'utf8');
for (const f of cssTargets) fs.writeFileSync(f, css, 'utf8');

// sw.js — источник истины в web/. В APK он должен попадать копией, иначе
// правки service worker не доезжают до приложения (так и случилось при
// первой сборке APK: в ней остался старый sw.js без таймаута).
// version.json: корневой файл — источник истины, web/version.json нужен
// хостингу (Pages/Vercel не отдают файлы из корня репозитория).
const vjSrc = p('version.json');
const vjDst = p('web/version.json');
if (fs.existsSync(vjSrc)) {
  const vj = fs.readFileSync(vjSrc, 'utf8');
  if (!fs.existsSync(vjDst) || fs.readFileSync(vjDst, 'utf8') !== vj) {
    fs.writeFileSync(vjDst, vj, 'utf8');
    console.log('[build] version.json синхронизирован в web/');
  }
}

const swSrc = p('web/sw.js');
const swDst = p('apk_decoded/assets/public/sw.js');
if (fs.existsSync(swSrc)) {
  const sw = fs.readFileSync(swSrc, 'utf8');
  if (!fs.existsSync(swDst) || fs.readFileSync(swDst, 'utf8') !== sw) {
    fs.writeFileSync(swDst, sw, 'utf8');
    console.log('[build] sw.js синхронизирован в apk_decoded/');
  }
}

if (updateBaseline) {
  fs.writeFileSync(p(`src/baseline/${NAME}.js`), js, 'utf8');
  fs.writeFileSync(p(`src/baseline/${NAME}.css`), css, 'utf8');
  console.log('[build] baseline обновлён: src/baseline/');
}

console.log(`[build] ${NAME}: js ${(js.length / 1024).toFixed(0)} KB, css ${(css.length / 1024).toFixed(0)} KB, версия ${version}`);
console.log('[build] записано в web/ и apk_decoded/assets/public/');
if (!updateBaseline) {
  console.log('[build] подсказка: после проверки запустите с --update-baseline,');
  console.log('[build] чтобы src/baseline/ совпадал с собранным бандлом.');
}
