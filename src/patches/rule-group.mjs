/**
 * Патч «Чти»: три службы (Вечерня, Утреня, Часы/литургия) собраны в группу
 * «Последование богослужения», рядом добавлена иконка «Молебен».
 * Идемпотентен: повторный запуск ничего не меняет.
 */

const SVC_IDS = ['svc-vespers', 'svc-matins', 'svc-chas3'];

const MOLEBEN_ICON =
  '<svg viewBox="0 0 32 32" width="44" height="44" aria-hidden="true"><path d="M16 8.6c1.7 1.8 2.5 3.4 2.5 4.9a2.5 2.5 0 0 1-5 0c0-1.5.8-3.1 2.5-4.9z" fill="#f0b429"/><path d="M13.4 9.2c-1.3 1.4-1 2.6-.4 3.3" fill="none" stroke="#f6a623" stroke-width="1.2" stroke-linecap="round"/><rect x="12.4" y="15.2" width="7.2" height="11.6" rx="1.8" fill="#fdf6e3" stroke="#c9a227" stroke-width="1.7"/><path d="M16 18.4v5.6" stroke="#c9a227" stroke-width="1.3" stroke-linecap="round"/><path d="M9 26.8h14" stroke="#c47b2a" stroke-width="2" stroke-linecap="round"/></svg>';

function findArray(js, marker) {
  const i = js.indexOf(marker);
  if (i < 0) throw new Error('[rule-group] не найден маркер ' + marker);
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
  throw new Error('[rule-group] не удалось разобрать массив');
}

export function apply(js) {
  if (js.includes('"id":"svc-group"') || js.includes('id:"svc-group"')) {
    return js; // уже применено
  }

  const arr = findArray(js, 'const BgRuleTop=');
  const list = JSON.parse(js.slice(arr.start, arr.end));
  const svc = list.filter((x) => SVC_IDS.includes(x.id));
  if (svc.length !== 3) {
    throw new Error('[rule-group] ожидалось 3 службы, найдено ' + svc.length);
  }
  const rest = list.filter((x) => !SVC_IDS.includes(x.id));

  const group = {
    id: 'svc-group',
    kind: 'folder',
    lbl: 'Последование богослужения',
    items: svc,
  };
  const moleben = { id: 'moleben', kind: 'action', ic: MOLEBEN_ICON, lbl: 'Молебен' };

  js = js.slice(0, arr.start) + JSON.stringify([group, moleben, ...rest]) + js.slice(arr.end);

  // Порядок по умолчанию
  js = js.replace(
    /const BgRuleDefaultOrder=\[[^\]]*\];/,
    'const BgRuleDefaultOrder=["svc-group","moleben","reading","prayer","bu","tropary","pomian","settings"];'
  );

  // Обработчики нажатий
  js = js.replace(
    'b==="svc-chas3"?onSvc("chas3"):b==="reading"',
    'b==="svc-chas3"?onSvc("chas3"):b==="moleben"?onSvc("requests"):b==="reading"'
  );
  js = js.replace(
    'b==="reading"||b==="prayer"||b==="refs"?u(b)',
    'b==="reading"||b==="prayer"||b==="refs"||b==="svc-group"?u(b)'
  );

  return js;
}
