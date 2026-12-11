#!/usr/bin/env node
/**
 * Подъём версии приложения.
 *
 *   node tools/bump_version.mjs 1.9.2 --sw v84-nav82 --notes "Что нового"
 *
 * Обновляет:
 *   - version.json и его копию web/version.json (version, released, notes)
 *   - package.json и package-lock.json
 *   - apk_decoded/AndroidManifest.xml (versionCode +1, versionName)
 *   - apk_decoded/apktool.yml
 *   - APP_VERSION в web/ и apk-бандлах
 *   - VERSION в обоих sw.js
 *   - ?v=<версия> у входных JS/CSS в index.html (сброс кэша у пользователей)
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const p = (...parts) => path.join(ROOT, ...parts);

const args = process.argv.slice(2);
const version = args[0];
if (!version || !/^\d+\.\d+\.\d+$/.test(version)) {
  console.error('Использование: node tools/bump_version.mjs 1.9.2 [--sw v84-nav82] [--notes "текст"]');
  process.exit(1);
}
const opt = (name, fallback) => {
  const i = args.indexOf('--' + name);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};
const sw = opt('sw', 'v' + version.replace(/\./g, '') + '-nav82');
const notes = opt('notes', '');
const released = new Date().toISOString().slice(0, 10);

// version.json
const vf = p('version.json');
const vj = JSON.parse(fs.readFileSync(vf, 'utf8'));
vj.version = version;
vj.released = released;
if (notes) vj.notes = notes;
fs.writeFileSync(vf, JSON.stringify(vj, null, 2) + '\n', 'utf8');

// Копия для веб-хостинга. Приложение запрашивает version.json со своего
// домена, а корневой файл репозитория на GitHub Pages и Vercel недоступен —
// без этой копии баннер обновления в вебе не появляется никогда.
fs.writeFileSync(p('web/version.json'), JSON.stringify(vj, null, 2) + '\n', 'utf8');

// package.json
const pf = p('package.json');
const pkg = JSON.parse(fs.readFileSync(pf, 'utf8'));
pkg.version = version;
fs.writeFileSync(pf, JSON.stringify(pkg, null, 2) + '\n', 'utf8');

// package-lock.json — иначе `npm ci` падает: версия в lock не совпадает
// с package.json.
const lf = p('package-lock.json');
if (fs.existsSync(lf)) {
  const lock = JSON.parse(fs.readFileSync(lf, 'utf8'));
  lock.version = version;
  if (lock.packages && lock.packages['']) lock.packages[''].version = version;
  fs.writeFileSync(lf, JSON.stringify(lock, null, 2) + '\n', 'utf8');
}

// AndroidManifest.xml
const mf = p('apk_decoded/AndroidManifest.xml');
let m = fs.readFileSync(mf, 'utf8');
const currentName = (m.match(/android:versionName="([^"]*)"/) || [])[1] || '';
const currentCode = Number((m.match(/android:versionCode="(\d+)"/) || [])[1] || 0);
// Идемпотентно: повторный bump той же версии не увеличивает versionCode.
const code = currentName === version ? currentCode : currentCode + 1;
m = m.replace(/android:versionCode="\d+"/, `android:versionCode="${code}"`);
m = m.replace(/android:versionName="[^"]*"/g, `android:versionName="${version}"`);
fs.writeFileSync(mf, m, 'utf8');

// apktool.yml
const yf = p('apk_decoded/apktool.yml');
let y = fs.readFileSync(yf, 'utf8');
y = y.replace(/versionCode:\s*\d+/, `versionCode: ${code}`);
y = y.replace(/versionName:\s*[^\s]+/, `versionName: ${version}`);
fs.writeFileSync(yf, y, 'utf8');

// bundles
for (const f of ['web/assets/index-NAV82.js', 'apk_decoded/assets/public/assets/index-NAV82.js']) {
  let js = fs.readFileSync(p(f), 'utf8');
  js = js.replace(/const APP_VERSION="[^"]*"/, `const APP_VERSION="${version}"`);
  fs.writeFileSync(p(f), js, 'utf8');
}

// service workers
for (const f of ['web/sw.js', 'apk_decoded/assets/public/sw.js']) {
  let s = fs.readFileSync(p(f), 'utf8');
  s = s.replace(/const VERSION = '[^']*';/, `const VERSION = '${sw}';`);
  fs.writeFileSync(p(f), s, 'utf8');
}

// index.html: версия в ссылках на входные файлы — гарантированный сброс кэша
for (const f of ['web/index.html', 'apk_decoded/assets/public/index.html']) {
  let html = fs.readFileSync(p(f), 'utf8');
  html = html.replace(/(\/assets\/index-NAV82\.(?:js|css))(?:\?v=[^"']*)?/g, `$1?v=${version}`);
  fs.writeFileSync(p(f), html, 'utf8');
}

console.log(JSON.stringify({ version, versionCode: code, sw, released, notes }, null, 2));
