import fs from 'node:fs';
import path from 'node:path';

const WEB = path.resolve('web');
const problems = [];

const exists = (p) => fs.existsSync(path.join(WEB, p));

// 1. index.html asset links
const html = fs.readFileSync(path.join(WEB, 'index.html'), 'utf8');
for (const m of html.matchAll(/(?:src|href)="(\/[^"]+)"/g)) {
  const p = m[1].replace(/^\//, '').split('?')[0];
  if (!exists(p)) problems.push('index.html -> ' + m[1]);
}

// 2. referenced chunks in JS
const jsFiles = fs.readdirSync(path.join(WEB, 'assets')).filter((f) => f.endsWith('.js'));
const jsAll = jsFiles.map((f) => fs.readFileSync(path.join(WEB, 'assets', f), 'utf8')).join('\n');
for (const m of jsAll.matchAll(/\.\/([A-Za-z0-9_.-]+\.js)/g)) {
  if (!exists(path.join('assets', m[1]))) problems.push('js import -> ' + m[1]);
}
for (const m of jsAll.matchAll(/["'](\/assets\/[^"']+)["']/g)) {
  const p = m[1].replace(/^\//, '');
  if (p.includes('${') || p.includes('+') || p.endsWith('-') || p.startsWith('assets/audio/mr-')) continue;
  if (!exists(p)) problems.push('js asset -> ' + m[1]);
}

// 3. sw.js shell (пропускаем префиксы прокси)
const sw = fs.readFileSync(path.join(WEB, 'sw.js'), 'utf8');
for (const m of sw.matchAll(/'(\/[^']*)'/g)) {
  if (m[1].startsWith('/azbyka/') || m[1].startsWith('/radiovera/')) continue;
  const p = m[1] === '/' ? 'index.html' : m[1].replace(/^\//, '');
  if (!exists(p)) problems.push('sw shell -> ' + m[1]);
}

// 4. stale bundles?
for (const s of fs.readdirSync(path.join(WEB, 'assets'))) {
  if (/index-NAV(5|6|7[0-8])|SWIPE|DulIgk4d/.test(s)) problems.push('stale bundle -> ' + s);
}

// 5. size
function dirSize(dir) {
  let total = 0;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    total += e.isDirectory() ? dirSize(p) : fs.statSync(p).size;
  }
  return total;
}

console.log('APP_VERSION:', (jsAll.match(/const APP_VERSION="[^"]+"/) || [])[0]);
console.log('svc-group:', jsAll.includes('svc-group'), '| moleben:', jsAll.includes('moleben'));
console.log('NAV82b:', fs.readFileSync(path.join(WEB, 'assets', 'index-NAV82.css'), 'utf8').includes('NAV82b'));
console.log('SW:', (sw.match(/const VERSION = '[^']*'/) || [])[0]);
console.log('audio files:', fs.readdirSync(path.join(WEB, 'assets', 'audio')).length);
console.log('total web MB:', (dirSize(WEB) / 1048576).toFixed(1));

if (problems.length) {
  console.error('\nПРОБЛЕМЫ:');
  for (const p of [...new Set(problems)]) console.error(' -', p);
  process.exit(1);
}
console.log('\nВсе ссылки и файлы веб-версии в порядке.');
