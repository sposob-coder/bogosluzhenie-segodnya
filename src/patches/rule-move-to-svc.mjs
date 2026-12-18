/**
 * Move "Молебен" and "Богослужебные указания" (bu) into "Последование богослужения" folder on Чти screen.
 * Idempotent.
 */
function findArray(js, marker) {
  const i = js.indexOf(marker);
  if (i < 0) throw new Error('[rule-move-to-svc] not found: ' + marker);
  const start = js.indexOf('[', i);
  let depth = 0, quote = null, esc = false;
  for (let k = start; k < js.length; k++) {
    const c = js[k];
    if (quote) { if (esc) { esc = false; continue; } if (c === '\\\\') { esc = true; continue; } if (c === quote) quote = null; continue; }
    if (c === '"' || c === "'" || c === '`') { quote = c; continue; }
    if (c === '[') depth++; else if (c === ']') { depth--; if (depth === 0) return { start, end: k + 1 }; }
  }
  throw new Error('[rule-move-to-svc] array end not found');
}

export function apply(js) {
  const arr = findArray(js, 'const BgRuleTop=');
  const list = JSON.parse(js.slice(arr.start, arr.end));
  const svc = list.find(x => x && x.id === 'svc-group');
  if (!svc || !Array.isArray(svc.items)) return js;
  const hasMoleben = svc.items.some(x => x.id === 'moleben');
  const hasBu = svc.items.some(x => x.id === 'bu');
  if (hasMoleben && hasBu) {
    // still ensure default order cleaned up
    js = js.replace(/const BgRuleDefaultOrder=\[[^\]]*\];/, 'const BgRuleDefaultOrder=["svc-group","reading","prayer","tropary","pomian","settings"];');
    return js;
  }

  const take = (id) => {
    const idx = list.findIndex(x => x && x.id === id);
    if (idx < 0) return null;
    return list.splice(idx, 1)[0];
  };

  const moleben = hasMoleben ? null : take('moleben');
  const bu = hasBu ? null : take('bu');
  if (moleben) svc.items.push(moleben);
  if (bu) svc.items.push(bu);

  js = js.slice(0, arr.start) + JSON.stringify(list) + js.slice(arr.end);
  js = js.replace(/const BgRuleDefaultOrder=\[[^\]]*\];/, 'const BgRuleDefaultOrder=["svc-group","reading","prayer","tropary","pomian","settings"];');
  return js;
}
