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
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { patches } from '../src/patches/index.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const NAME = 'index-NAV82';
const p = (...parts) => path.join(ROOT, ...parts);

const versionFile = JSON.parse(fs.readFileSync(p('version.json'), 'utf8'));
const version = process.env.APP_VERSION || versionFile.version;

let js = fs.readFileSync(p(`src/baseline/${NAME}.js`), 'utf8');
let css = fs.readFileSync(p(`src/baseline/${NAME}.css`), 'utf8');

for (const patch of patches) {
  const before = js;
  js = patch.apply(js);
  console.log(`[patch] ${patch.name}: ${before === js ? 'без изменений' : 'применён'}`);
}

js = js.replace(/const APP_VERSION="[^"]*"/, `const APP_VERSION="${version}"`);

const overrides = fs.readFileSync(p('src/overrides.css'), 'utf8').trim();
if (!css.includes('NAV82b')) {
  css = css.trimEnd() + '\n\n' + overrides + '\n';
}
css = `/* built ${new Date().toISOString()} · v${version} */\n` + css;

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

console.log(`[build] ${NAME}: js ${(js.length / 1024).toFixed(0)} KB, css ${(css.length / 1024).toFixed(0)} KB, версия ${version}`);
console.log('[build] записано в web/ и apk_decoded/assets/public/');
