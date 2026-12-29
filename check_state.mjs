// Диагностика локального состояния проекта «Богослужение сегодня».
// Запуск из корня проекта:  node check_state.mjs
// Ничего не меняет — только показывает, что лежит в файлах.
import fs from 'node:fs';

const files = [
  'web/assets/index-NAV82.js',
  'src/baseline/index-NAV82.js',
  'src/patches/splash-enhance.mjs',
  'src/patches/calendar-icon.mjs',
  'src/overrides.css',
  'web/version.json',
  'package.json',
  'tests/smoke.spec.mjs',
];

for (const f of files) {
  if (!fs.existsSync(f)) {
    console.log(`[!] ${f}: НЕ НАЙДЕН`);
    continue;
  }
  const s = fs.readFileSync(f, 'utf8');
  console.log(`--- ${f} (${s.length} симв.)`);
  if (f === 'web/assets/index-NAV82.js') {
    console.log('    REORDER (splash-enhance применён):', s.includes('NAV82_SPLASH_REORDER'));
    console.log('    .splash-readings (обёртка «Рядового чтения»):', s.includes('splash-readings'));
    console.log('    calendar-icon host=root (правка 29.12):', s.includes('const host=root;'));
    console.log('    APP_VERSION:', (s.match(/APP_VERSION="([^"]+)"/) || [])[1]);
  }
  if (f === 'src/baseline/index-NAV82.js') {
    console.log('    REORDER:', s.includes('NAV82_SPLASH_REORDER'));
    console.log('    .splash-readings:', s.includes('splash-readings'));
    console.log('    MARKER:', s.includes('NAV82_SPLASH_ENHANCE'));
  }
  if (f === 'src/patches/splash-enhance.mjs') {
    console.log('    содержит обёртку splash-readings:', s.includes('splash-readings'));
    console.log('    содержит REORDER-метку:', s.includes('NAV82_SPLASH_REORDER'));
  }
  if (f === 'src/patches/calendar-icon.mjs') {
    console.log('    host=root (правка 29.12):', s.includes('const host=root;'));
  }
  if (f === 'src/overrides.css') {
    console.log('    .splash-readings стили:', s.includes('.splash-readings'));
  }
  if (f === 'web/version.json') {
    console.log('    version:', (s.match(/"version":"([^"]+)"/) || [])[1]);
  }
  if (f === 'package.json') {
    console.log('    version:', (s.match(/"version":\s*"([^"]+)"/) || [])[1]);
  }
  if (f === 'tests/smoke.spec.mjs') {
    console.log('    тест 13 с ожиданием Глас:', s.includes('/^Глас\\s+[1-8]/'));
    console.log('    тест 26 с body.querySelector (новая версия):', s.includes("const icon = body.querySelector('.bg-glas-icon')"));
  }
}
