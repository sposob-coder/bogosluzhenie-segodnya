/**
 * Генератор встроенного текста «Три канона совмещённые» из присланного
 * документа «Три канона.docx» (текст сохранён в tools/kanony-all-source.txt).
 * Пишет src/patches/kanony-all-data.mjs.
 *
 * Разметка для бандла (первая строка документа — общий заголовок «Объединенные
 * каноны…» — не включается: окно уже озаглавлено «Три канона совмещенные»):
 *   h4              — «Начало», «Песнь N», названия канонов, седальны, кондаки и т.п.
 *   p.irmos         — ирмосы
 *   p.refrain       — припевы
 *   p               — остальные абзацы (очиститель бандла удаляет p без ударений,
 *                     поэтому все абзацы должны сохранять церковнославянские ударения)
 */
import io from 'node:fs';

const SRC = 'tools/kanony-all-source.txt';
const OUT = 'src/patches/kanony-all-data.mjs';

function esc(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function norm(line) {
  return line
    .replace(/\u00ad/g, '')      // мягкие переносы
    .replace(/\u00a0/g, ' ')     // неразрывные пробелы
    .replace(/\u02dc/g, '')      // тильда-артефакт docx («Ю˜же»)
    .replace(/\s+/g, ' ')
    .trim();
}

const raw = io.readFileSync(SRC, 'utf8').split(/\r?\n/);
const lines = raw.map(norm).filter(Boolean);

const out = [];
let first = true;

const HEADING =
  /^(Песнь\s+\d+|Начало:?|Канон(?:\s.*)?|Седален(?:\s.*)?|Кондак(?:\s.*)?|Богородичен|Богородице|Ангелу|Икос|Молитва(?:\s.*)?|Молитвы(?:\s.*)?|Господи,\s+благослови,\s+и\s+отпуст:)$/;

for (const line of lines) {
  if (first) {
    // Заголовок документа («Объединенные каноны…») не выводим:
    // пользователь просил убрать его из текста.
    first = false;
    continue;
  }
  const h = line.match(/^(Окончание:)\s*(.+)$/);
  if (h) {
    out.push('<h4>Окончание</h4>');
    out.push('<p>' + esc(h[2]) + '</p>');
    continue;
  }
  if (HEADING.test(line)) {
    out.push('<h4>' + esc(line.replace(/:$/, '')) + '</h4>');
    continue;
  }
  if (/^Ирмос:/.test(line)) {
    out.push('<p class="irmos">' + esc(line) + '</p>');
    continue;
  }
  if (/^Припев\b/.test(line)) {
    out.push('<p class="refrain">' + esc(line) + '</p>');
    continue;
  }
  out.push('<p>' + esc(line) + '</p>');
}

const html = out.join('\n');

const noAccent = out
  .filter((x) => x.startsWith('<p') && !/[\u0301\u0486\u0463\u0467\u0471\u0473\u0475]/.test(x))
  .map((x) => x.slice(0, 90));

const banner =
  '/* Текст «Три канона совмещённые» из документа «Три канона.docx»\n' +
  ' * (источник: tools/kanony-all-source.txt). Не редактировать вручную — см. tools/build_kanons.mjs. */\n';
io.writeFileSync(OUT, banner + 'export const KANONY_ALL_HTML = ' + JSON.stringify(html) + ';\n', 'utf8');

console.log('абзацев:', out.length, 'байт:', Buffer.byteLength(html));
console.log('без ударений (будут удалены очистителем):', noAccent.length);
noAccent.slice(0, 20).forEach((x) => console.log('  ', x));
