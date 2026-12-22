/**
 * Стартовый экран «Календарь»:
 *  - клик по иконе дня увеличивает её на всю ширину страницы (повторный клик
 *    возвращает обычный размер);
 *  - «Аудио Радио Вера» → «Радио „Вера“»;
 *  - кнопки прослушивания без «— слушать»;
 *  - под кнопками — «Тропари дня» с закрытыми по умолчанию раскрывающимися
 *    стрелками (данные уже приходят в e.troparyHtml).
 * Идемпотентен.
 */

const MARKER = '/*NAV82_SPLASH_ENHANCE*/';

const CAL_BODY =
  '(e==null?void 0:e.calendarHtml)&&o.jsx("div",{className:"splash-calendar-body",dangerouslySetInnerHTML:{__html:e.calendarHtml}})';
const CAL_BODY_NEW =
  '(e==null?void 0:e.calendarHtml)&&o.jsx("div",{className:"splash-calendar-body",' +
  'onClick:ev=>{const im=ev.target&&ev.target.closest&&ev.target.closest(".icon img");im&&im.classList.toggle("zoomed")},' +
  'dangerouslySetInnerHTML:{__html:e.calendarHtml}})';

const CAPTION = 'o.jsx("p",{className:"gospel-caption",children:"Аудио Радио Вера"})';
const CAPTION_NEW = 'o.jsx("p",{className:"gospel-caption",children:"Радио «Вера»"})';

const ACTIONS =
  'playBtn("calendar","Календарь дня — слушать","Слушать календарь дня"),' +
  'playBtn("gospel","Евангелие дня — слушать","Слушать Евангелие дня"),' +
  'playBtn("apostol","Апостольские чтения — слушать","Слушать апостольские чтения")';
const ACTIONS_NEW =
  'playBtn("calendar","Календарь дня","Календарь дня"),' +
  'playBtn("gospel","Евангелие дня","Евангелие дня"),' +
  'playBtn("apostol","Апостольские чтения","Апостольские чтения")';

const PLAYER = ']}),c&&o.jsx(BgGospelPlayer,{kind:c,open:!0,date:r,onClose:d})';
const PLAYER_NEW =
  ']}),e!=null&&e.troparyHtml?o.jsxs("div",{className:"splash-tropary",children:[' +
  'o.jsx("h3",{children:"Тропари дня"}),' +
  'o.jsx("div",{className:"splash-tropary-body",dangerouslySetInnerHTML:{__html:e.troparyHtml}})' +
  ']}):null,c&&o.jsx(BgGospelPlayer,{kind:c,open:!0,date:r,onClose:d})';

export function apply(js) {
  if (js.includes(MARKER)) return js;
  for (const needle of [CAL_BODY, CAPTION, ACTIONS, PLAYER]) {
    if (!js.includes(needle)) {
      throw new Error('[splash-enhance] не найден участок: ' + needle.slice(0, 70));
    }
  }
  return js
    .replace(CAL_BODY, MARKER + CAL_BODY_NEW)
    .replace(CAPTION, CAPTION_NEW)
    .replace(ACTIONS, ACTIONS_NEW)
    .replace(PLAYER, PLAYER_NEW);
}
