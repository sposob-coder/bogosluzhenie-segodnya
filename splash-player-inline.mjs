/**
 * Проигрыватель «Аудио радио ВЕРА» открывается в голубом блоке (задача от 01.01.2027):
 *   - клик по кнопке «Календарь дня» / «Евангелие дня» / «Апостольские чтения»
 *     в голубом блоке открывает плеер СРАЗУ ПОД этой кнопкой (а не внизу страницы);
 *   - без шапки с названием (остаётся только крестик закрытия);
 *   - без дублирования названия трека и строки «Православный календарь …»;
 *   - без стрелок «‹»/«›» и счётчика «1 / N» — только кнопка «▶» и прогресс;
 *   - повторный клик по той же кнопке закрывает плеер.
 * Реализация: BgGospelPlayer рендерится через React-портал в слот
 * .bg-radio-player-slot, который фиксер голубого блока переносит под
 * кликнутую кнопку. Идемпотентен.
 */

const MARKER = '/*NAV82_PLAYER_INLINE*/';

/** Заменить ровно одно вхождение from на to или упасть с ошибкой. */
function inlineOnce(js, from, to, tag) {
  if (to && js.includes(to)) return js;
  const i = js.indexOf(from);
  if (i < 0) {
    // пустая замена (to === ''): если from уже отсутствует — шаг сделан ранее
    if (to === '') return js;
    throw new Error('[splash-player-inline] не найдено: ' + tag);
  }
  if (js.indexOf(from, i + 1) >= 0) throw new Error('[splash-player-inline] неоднозначно: ' + tag);
  return js.slice(0, i) + to + js.slice(i + from.length);
}

/** React-портал плеера: контейнер — слот внутри голубого блока. */
function BgGospelPortal(props) {
  var slot = document.querySelector('.bg-radio-player-slot');
  if (!slot) {
    var block = document.querySelector('.bg-radio-block');
    slot = document.createElement('div');
    slot.className = 'bg-radio-player-slot';
    if (block) block.appendChild(slot); else document.body.appendChild(slot);
  }
  return Lh.createPortal(BgGospelPlayer(props), slot);
}

export function apply(js) {
  if (js.includes(MARKER)) return js;

  // 1. Плеер рендерится через портал в слот голубого блока (а не внизу дока).
  js = inlineOnce(
    js,
    'c&&o.jsx(BgGospelPlayer,{kind:c,open:!0,date:r,onClose:d})',
    'c&&o.jsx(BgGospelPortal,{kind:c,open:!0,date:r,onClose:d})',
    'портал вместо вставки в док'
  );

  // 2. Без шапки с названием: в gospel-head остаётся только крестик закрытия.
  js = inlineOnce(
    js,
    'children:[o.jsx("h2",{children:label}),o.jsx("button",{className:"gospel-close"',
    'children:[o.jsx("button",{className:"gospel-close"',
    'gospel-head без h2'
  );

  // 3. Без строки «Православный календарь …» (gospel-reading)
  //    и без повторного названия (gospel-title).
  js = inlineOnce(
    js,
    'o.jsx("div",{className:"gospel-reading",children:track.reading}),o.jsx("div",{className:"gospel-title",children:track.title||label}),',
    '',
    'без reading+title'
  );

  // 4. Без стрелок «‹»/«›» и счётчика «1 / N».
  js = inlineOnce(
    js,
    'o.jsx("button",{className:"gospel-skip",onClick:prev,disabled:S_.idx===0,"aria-label":"Предыдущее чтение",children:"‹"}),',
    '',
    'без стрелки назад'
  );
  js = inlineOnce(
    js,
    ',o.jsx("button",{className:"gospel-skip",onClick:next,disabled:S_.idx>=S_.items.length-1,"aria-label":"Следующее чтение",children:"›"}),S_.items.length>1&&o.jsx("span",{className:"gospel-count",children:`${S_.idx+1} / ${S_.items.length}`})',
    '',
    'без стрелки вперёд и счётчика'
  );

  // 5. Сам компонент-портал — перед BgGospelPlayer (порядок вставки не важен,
  //    главное — один раз и до использования). Вставляем перед fm().
  js = inlineOnce(
    js,
    'async function fm(e){',
    MARKER + BgGospelPortal.toString() + ';' + 'async function fm(e){',
    'BgGospelPortal'
  );

  // 6. Клик по кнопке в голубом блоке: переносим слот под кликнутую кнопку,
  //    повторный клик по той же кнопке закрывает плеер.
  js = inlineOnce(
    js,
    'var live=document.querySelector(".gospel-dock .gospel-actions .gospel-btn:nth-child("+(n+1)+")");\n            if(live)live.click();',
    [
      'var slot=document.querySelector(".bg-radio-player-slot");',
      'if(!slot){slot=document.createElement("div");slot.className="bg-radio-player-slot"}',
      'if(slot.parentNode===a&&slot.previousElementSibling===cl&&slot.querySelector(".gospel-player")){',
      'var x=slot.querySelector(".gospel-close");if(x){x.click();return}',
      '}',
      'if(slot.parentNode)slot.parentNode.removeChild(slot);',
      'cl.parentNode.insertBefore(slot,cl.nextSibling);',
      'var live=document.querySelector(".gospel-dock .gospel-actions .gospel-btn:nth-child("+(n+1)+")");',
      'if(live)live.click();',
    ].join('\n            '),
    'клик-обработчик копий кнопок'
  );

  return js;
}
