/**
 * Подготовка статической сборки для GitHub Pages.
 *
 * Приложение использует корневые пути (/assets, /icons, /sw.js). На project
 * pages оно живёт в подпапке /<repo>/, поэтому префикс подставляется во все
 * абсолютные ссылки. На user/organization pages (<owner>.github.io) префикс
 * пустой и файлы не меняются.
 *
 * Использование:
 *   node tools/prepare_pages.mjs _site /bogosluzhenie-segodnya
 */
import fs from 'node:fs';
import path from 'node:path';

const targetDir = process.argv[2] || '_site';
const baseArg = process.argv[3] || '';
const base = baseArg === '/' ? '' : baseArg.replace(/\/+$/, '');

if (!fs.existsSync(targetDir)) {
  console.error(`Каталог не найден: ${targetDir}`);
  process.exit(1);
}

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

const REPLACEMENTS = [
  ['"/assets/', `"${base}/assets/`],
  ["'/assets/", `'${base}/assets/`],
  ['"/icons/', `"${base}/icons/`],
  ["'/icons/", `'${base}/icons/`],
  ['"/sw.js"', `"${base}/sw.js"`],
  ["'/sw.js'", `'${base}/sw.js'`],
  ['"/index.html"', `"${base}/index.html"`],
  ["'/index.html'", `'${base}/index.html'`],
  ['"/manifest.webmanifest"', `"${base}/manifest.webmanifest"`],
  ["'/manifest.webmanifest'", `'${base}/manifest.webmanifest'`],
  ['"start_url": "/"', `"start_url": "${base}/"`],
  ['"scope": "/"', `"scope": "${base}/"`],
];

const files = walk(targetDir).filter((f) => /\.(html|js|css|webmanifest)$/i.test(f));
let changed = 0;

for (const file of files) {
  let source = fs.readFileSync(file, 'utf8');
  const before = source;
  for (const [from, to] of REPLACEMENTS) {
    if (from !== to) source = source.split(from).join(to);
  }
  // Корень в списке предзагрузки service worker (строка "  '/',").
  source = source.replace(/^(\s*)'\/',(\s*)$/gm, `$1'${base}/',$2`);
  if (source !== before) {
    fs.writeFileSync(file, source, 'utf8');
    changed++;
  }
}

console.log(`prepare_pages: base="${base || '(корень)'}", изменено файлов: ${changed}`);
