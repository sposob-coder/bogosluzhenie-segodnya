// Проверка задачи 1 в собранном бандле. Запуск из корня репозитория:
//   node check-task1.mjs
import fs from 'node:fs';

const jsPath = 'web/assets/index-NAV82.js';
const cssPath = 'web/assets/index-NAV82.css';

if (!fs.existsSync(jsPath) || !fs.existsSync(cssPath)) {
  console.log('Нет собранных файлов. Сначала выполните: node tools/build_assets.mjs');
  process.exit(1);
}

const js = fs.readFileSync(jsPath, 'utf8');
const css = fs.readFileSync(cssPath, 'utf8');

console.log('размер js, КБ:', Math.round(fs.statSync(jsPath).size / 1024));
console.log('кнопка «Глас недели» в бандле:', js.includes('Глас недели '));
console.log('класс bg-glas-btn в js:', js.includes('bg-glas-btn'));
console.log('маркер патча в бандле:', js.includes('/*NAV82_CALENDAR_ICON*/'));
console.log('старый код BgGlasIcons в js (должно быть false):', js.includes('BgGlasIcons'));
console.log('css: .bg-glas-icon (должно быть false):', css.includes('.bg-glas-icon'));
console.log('css: .bg-glas-btn (должно быть true):', css.includes('.bg-glas-btn'));
