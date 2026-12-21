/**
 * Патч «Три канона»: в группу «Молитвенное правило» добавлены отдельные
 * иконки трёх канонов (покаянный ко Господу, молебный Богородице,
 * Ангелу Хранителю) и иконка «Три канона совмещенные» с правильной
 * структурой текста. Вложенной группы «Три канона» больше нет.
 *
 * Текст берётся с азбуки (am), заголовок окна — из jm, аудио — из
 * BgSingleAudio (тот же плеер, что у «Последования ко Св. Причащению»).
 * Идемпотентен: повторный запуск ничего не меняет.
 */

const CANONS = [
  {
    id: 'kanon-pokayannyj',
    ic:
      '<svg viewBox="0 0 32 32" width="44" height="44" aria-hidden="true"><rect x="9" y="7" width="14" height="18" rx="1.6" fill="#fdf6e3" stroke="#c9a227" stroke-width="1.5"/><path d="M9 7h14" stroke="#e8c97e" stroke-width="1.8" stroke-linecap="round"/><path d="M16 10.4v6.2M13.5 12.7h5" stroke="#c9a227" stroke-width="1.6" stroke-linecap="round"/><path d="M12.2 20.2h7.6M12.2 22.6h5" stroke="#b98f3a" stroke-width="1.2" stroke-linecap="round"/></svg>',
    lbl: 'Покаянный ко Господу',
  },
  {
    id: 'kanon-bogorodice',
    ic:
      '<svg viewBox="0 0 32 32" width="44" height="44" aria-hidden="true"><circle cx="16" cy="9.4" r="3.6" fill="#f6e7c1" stroke="#c9a227" stroke-width="1.4"/><path d="M16 5.8c2.8 0 4.8 1.7 4.8 3.9" fill="none" stroke="#c9a227" stroke-width="1.2" stroke-linecap="round"/><path d="M16 13.2c-4.4 0-6.8 3.6-6.8 8.6 0 2.6.6 4.4.6 4.4h12.4s.6-1.8.6-4.4c0-5-2.4-8.6-6.8-8.6z" fill="#5a6aa8"/><path d="M16 13.2v13" stroke="#f0b429" stroke-width="1.2"/><path d="M12.4 17.6c1.2 1.7 2.3 2.5 3.6 2.5s2.4-.8 3.6-2.5" fill="none" stroke="#f0b429" stroke-width="1.1" stroke-linecap="round"/></svg>',
    lbl: 'Молебный Богородице',
  },
  {
    id: 'kanon-angelu',
    ic:
      '<svg viewBox="0 0 32 32" width="44" height="44" aria-hidden="true"><path d="M16 5.6c1.7 1.9 2.5 3.4 2.5 4.6a2.5 2.5 0 0 1-5 0c0-1.2.8-2.7 2.5-4.6z" fill="#f0b429"/><path d="M11.4 12.4c-2.8 1.1-4.5 3.2-4.9 6 2.4.4 4.3-.5 5.8-2.4" fill="#fdf6e3" stroke="#c9a227" stroke-width="1.3" stroke-linejoin="round"/><path d="M20.6 12.4c2.8 1.1 4.5 3.2 4.9 6-2.4.4-4.3-.5-5.8-2.4" fill="#fdf6e3" stroke="#c9a227" stroke-width="1.3" stroke-linejoin="round"/><path d="M16 13.4c-2.5 0-4 2.1-4 4.8 0 1.7.4 2.8.4 2.8h7.2s.4-1.1.4-2.8c0-2.7-1.5-4.8-4-4.8z" fill="#5a6aa8"/><path d="M13.4 27h5.2" stroke="#c9a227" stroke-width="1.6" stroke-linecap="round"/></svg>',
    lbl: 'Ангелу Хранителю',
  },
];

const ALL_ICON =
  '<svg viewBox="0 0 32 32" width="44" height="44" aria-hidden="true"><rect x="6" y="7.6" width="9" height="12" rx="1.2" fill="#fdf6e3" stroke="#c9a227" stroke-width="1.3"/><rect x="17" y="7.6" width="9" height="12" rx="1.2" fill="#fdf6e3" stroke="#c9a227" stroke-width="1.3"/><rect x="11.5" y="12.6" width="9" height="12.4" rx="1.2" fill="#f6e7c1" stroke="#c9a227" stroke-width="1.4"/><path d="M16 15.8v4.6M14.3 17.6h3.4" stroke="#c9a227" stroke-width="1.3" stroke-linecap="round"/><path d="M6 27h20" stroke="#c47b2a" stroke-width="1.8" stroke-linecap="round"/></svg>';

const AZBYKA = {
  'kanon-pokayannyj':
    '/molitvoslov/kanon-pokayannyj-ko-gospodu-nashemu-iisusu-xristu.html',
  'kanon-bogorodice': '/molitvoslov/kanon-molebnyj-ko-presvyatoj-bogorodice.html',
  'kanon-angelu': '/molitvoslov/kanon-angelu-xranitelyu.html',
  'kanony-all':
    '/molitvoslov/tri-kanona-pokajannyj-ko-gospodu-nashemu-iisusu-hristu-molebnyj-ko-presvjatej-bogorodice-i-angelu-hranitelju.html',
};

const TITLES = {
  'kanon-pokayannyj': 'Канон покаянный ко Господу Иисусу Христу',
  'kanon-bogorodice': 'Канон молебный ко Пресвятой Богородице',
  'kanon-angelu': 'Канон Ангелу Хранителю',
  'kanony-all': 'Три канона совмещенные',
};

// Аудио: записи с азбуки, сжатые tools/compress_audio.mjs (mono 56 kbps)
// и лежащие локально в assets/audio — как mr-NN.mp3 у остальных молитв.
const AUDIO = {
  'kanon-pokayannyj': {
    src:
      '/assets/audio/kanon-pokayannyj.mp3',
    caption: 'Канон покаянный ко Господу Иисусу Христу · аудиозапись',
  },
  'kanon-bogorodice': {
    src:
      '/assets/audio/kanon-bogorodice.mp3',
    caption: 'Канон молебный ко Пресвятой Богородице · аудиозапись',
  },
  'kanon-angelu': {
    src:
      '/assets/audio/kanon-angelu.mp3',
    caption: 'Канон Ангелу Хранителю · аудиозапись',
  },
  'kanony-all': {
    src:
      '/assets/audio/kanony-all.mp3',
    caption: 'Три канона совмещённые · аудиозапись',
  },
};

function findArray(js, marker) {
  const i = js.indexOf(marker);
  if (i < 0) throw new Error('[prayer-canons] не найден маркер ' + marker);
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
  throw new Error('[prayer-canons] не удалось разобрать массив');
}

export function apply(js) {
  // Уже применено: отдельные иконки есть, вложенной папки нет.
  if (
    !js.includes('"id":"kanony"') &&
    js.includes('"id":"kanon-pokayannyj"') &&
    js.includes('"id":"kanony-all"')
  ) {
    js = js.replace(
      '["kanony-all","Три канона (объединённые)"]',
      '["kanony-all","Три канона совмещенные"]'
    );
    return js;
  }
  if (js.includes('"id":"kanony"')) {
    // self-heal: убрать "Три канона вместе" и расформировать вложенную
    // группу «Три канона» на отдельные иконки в «Молитвенном правиле».
    js = js.replace(/,?\{"id":"kanony-all","kind":"action","ic":"[^"]+","lbl":"Три канона вместе"\}/g, '');
    const arr = findArray(js, 'const BgRuleTop=');
    const list = JSON.parse(js.slice(arr.start, arr.end));
    const prayer = list.find((x) => x.id === 'prayer');
    const idx = prayer && Array.isArray(prayer.items)
      ? prayer.items.findIndex((x) => x.id === 'kanony')
      : -1;
    if (idx >= 0) {
      const canonIcons = (prayer.items[idx].items || []).map((c) => ({
        id: c.id,
        kind: 'action',
        ic: c.ic,
        lbl: c.lbl,
      }));
      prayer.items.splice(idx, 1, ...canonIcons);
    }
    if (prayer && Array.isArray(prayer.items) && !prayer.items.some((x) => x.id === 'kanony-all')) {
      prayer.items.push({
        id: 'kanony-all',
        kind: 'action',
        ic: ALL_ICON,
        lbl: 'Три канона совмещенные',
      });
    }
    js = js.slice(0, arr.start) + JSON.stringify(list) + js.slice(arr.end);
    js = js.replace(
      '["kanony-all","Три канона (объединённые)"]',
      '["kanony-all","Три канона совмещенные"]'
    );
    return js;
  }

  // 1. Иконки внутри группы «Молитвенное правило»
  const arr = findArray(js, 'const BgRuleTop=');
  const list = JSON.parse(js.slice(arr.start, arr.end));
  const prayer = list.find((x) => x.id === 'prayer');
  if (!prayer || !Array.isArray(prayer.items)) {
    throw new Error('[prayer-canons] не найдена группа «prayer»');
  }
  // Три отдельных значка и один значок «Три канона совмещенные»
  // прямо в «Молитвенном правиле», без вложенной папки.
  prayer.items.push(
    ...CANONS.map((c) => ({ id: c.id, kind: 'action', ic: c.ic, lbl: c.lbl })),
    {
      id: 'kanony-all',
      kind: 'action',
      ic: ALL_ICON,
      lbl: 'Три канона совмещенные',
    }
  );
  js = js.slice(0, arr.start) + JSON.stringify(list) + js.slice(arr.end);

  // 2. Пути на азбуке
  const amTail = 'seraphim:"/molitvoslov/molitvennoe-pravilo-prp-serafima-sarovskogo.html"}';
  if (!js.includes(amTail)) throw new Error('[prayer-canons] не найден объект am');
  js = js.replace(
    amTail,
    'seraphim:"/molitvoslov/molitvennoe-pravilo-prp-serafima-sarovskogo.html",' +
      Object.entries(AZBYKA)
        .map(([k, v]) => JSON.stringify(k) + ':' + JSON.stringify(v))
        .join(',') +
      '}'
  );

  // 3. Заголовки окон
  const jmTail = '["seraphim","Серафима Саровского"]]';
  if (!js.includes(jmTail)) throw new Error('[prayer-canons] не найден массив jm');
  js = js.replace(
    jmTail,
    '["seraphim","Серафима Саровского"],' +
      Object.entries(TITLES)
        .map(([k, v]) => JSON.stringify([k, v]))
        .join(',') +
      ']'
  );

  // 4. Аудио (тот же плеер, что у «Последования ко Св. Причащению»)
  const audioTail =
    'const BgSingleAudio={communion:{src:"/assets/pravilo-fotiy.m4a",caption:"Последование ко Св. Причащению · иером. Фотий"}};';
  if (!js.includes(audioTail)) throw new Error('[prayer-canons] не найден BgSingleAudio');
  js = js.replace(
    audioTail,
    'const BgSingleAudio={communion:{src:"/assets/pravilo-fotiy.m4a",caption:"Последование ко Св. Причащению · иером. Фотий"},' +
      Object.entries(AUDIO)
        .map(([k, v]) => JSON.stringify(k) + ':' + JSON.stringify(v))
        .join(',') +
      '};'
  );

  return js;
}
