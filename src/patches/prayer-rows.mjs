/**
 * «Молитвенное правило» (задача от 28.12.2026): значки собираются в три ряда
 * по три (сетка иконок — 3 колонки, порядок задаёт ряды):
 *   1) каноны — 3 штуки: Покаянный ко Господу, Молебный Богородице,
 *      Ангелу Хранителю;
 *   2) Три канона совмещенные, к Причастию, по Св. Причащении;
 *   3) Правило Серафима Саровского, Утреннее, Вечернее.
 * Идемпотентен: если порядок уже такой — ничего не меняет.
 */

const ORDER = [
  'kanon-pokayannyj',
  'kanon-bogorodice',
  'kanon-angelu',
  'kanony-all',
  'communion',
  'thanksgiving',
  'seraphim',
  'morning',
  'evening',
];

function findArray(js, marker) {
  const i = js.indexOf(marker);
  if (i < 0) throw new Error('[prayer-rows] не найден маркер ' + marker);
  const start = js.indexOf('[', i);
  let depth = 0;
  let quote = null;
  let escape = false;
  for (let k = start; k < js.length; k++) {
    const c = js[k];
    if (quote) {
      if (escape) { escape = false; continue; }
      if (c === '\\') { escape = true; continue; }
      if (c === quote) quote = null;
      continue;
    }
    if (c === '"' || c === "'" || c === '`') { quote = c; continue; }
    if (c === '[') depth++;
    else if (c === ']') {
      depth--;
      if (depth === 0) return { start, end: k + 1 };
    }
  }
  throw new Error('[prayer-rows] не удалось разобрать массив BgRuleTop');
}

export function apply(js) {
  const arr = findArray(js, 'const BgRuleTop=');
  const list = JSON.parse(js.slice(arr.start, arr.end));
  const prayer = list.find((x) => x.id === 'prayer');
  if (!prayer || !Array.isArray(prayer.items)) {
    throw new Error('[prayer-rows] не найдена группа «prayer»');
  }
  const ids = prayer.items.map((x) => x.id);
  const covered = ORDER.every((id) => ids.includes(id));
  const inOrder = ORDER.every((id, i) => ids.indexOf(id) === i);
  if (!covered) {
    throw new Error('[prayer-rows] в «Молитвенном правиле» не хватает значков: ' +
      ORDER.filter((id) => !ids.includes(id)).join(', '));
  }
  if (inOrder) return js;
  const byId = new Map(prayer.items.map((x) => [x.id, x]));
  prayer.items = ORDER.map((id) => byId.get(id));
  return js.slice(0, arr.start) + JSON.stringify(list) + js.slice(arr.end);
}
