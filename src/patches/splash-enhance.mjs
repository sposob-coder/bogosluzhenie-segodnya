/**
 * Стартовый экран «Календарь»:
 *  - клик по иконе дня увеличивает её на всю ширину страницы (повторный клик
 *    возвращает обычный размер);
 *  - «Аудио Радио Вера» → «Радио „Вера“»;
 *  - кнопки прослушивания без «— слушать»;
 *  - «Тропари дня» подняты выше блока «Радио „Вера“» и свёрнуты под
 *    кнопкой-заголовком, которая раскрывает список тропарей по нажатию;
 *  - между ними — кнопка-заголовок «Рядовое чтение» в том же стиле, открывающая
 *    то же окно BgReadingsModal, что и значок «Рядовое чтение» в группе
 *    «Священное писание»;
 *  - кнопки «Радио „Вера“» оформлены в стиле нативного аудиоплеера
 *    (см. src/overrides.css).
 * Идемпотентен.
 */

const MARKER = '/*NAV82_SPLASH_ENHANCE*/';
const REORDER = '/*NAV82_SPLASH_REORDER*/';

const CAL_BODY =
  '(e==null?void 0:e.calendarHtml)&&o.jsx("div",{className:"splash-calendar-body",dangerouslySetInnerHTML:{__html:e.calendarHtml}})';
const CAL_BODY_NEW =
  '(e==null?void 0:e.calendarHtml)&&o.jsx("div",{className:"splash-calendar-body",' +
  'onClick:ev=>{const im=ev.target&&ev.target.closest&&ev.target.closest(".icon img");im&&im.classList.toggle("zoomed")},' +
  'dangerouslySetInnerHTML:{__html:e.calendarHtml}})';

const EM_HEAD =
  'function Em({data:e,loading:t,error:er,date:r,onDateChange:l,onToday:i,onPrevDay:s,onNextDay:a,onAudio:u,audioKind:c,onAudioClose:d}){';
// onReadings добавляем перед onAudioClose, чтобы не ломать якорь
// calendar-icon.mjs ('onAudioClose:d}){')
const EM_HEAD_NEW =
  'function Em({data:e,loading:t,error:er,date:r,onDateChange:l,onToday:i,onPrevDay:s,onNextDay:a,onAudio:u,audioKind:c,onReadings:rd,onAudioClose:d}){' +
  'const[trOpen,trSet]=S.useState(!1);';

const DOCK =
  'o.jsxs("div",{className:"gospel-dock",children:[' +
  'o.jsx("p",{className:"gospel-caption",children:"Радио «Вера»"}),' +
  'o.jsxs("div",{className:"gospel-actions",children:[' +
  'playBtn("calendar","Календарь дня","Календарь дня"),' +
  'playBtn("gospel","Евангелие дня","Евангелие дня"),' +
  'playBtn("apostol","Апостольские чтения","Апостольские чтения")]}),' +
  'e!=null&&e.troparyHtml?o.jsxs("div",{className:"splash-tropary",children:[' +
  'o.jsx("h3",{children:"Тропари дня"}),' +
  'o.jsx("div",{className:"splash-tropary-body",dangerouslySetInnerHTML:{__html:e.troparyHtml}})]}):null,' +
  'c&&o.jsx(BgGospelPlayer,{kind:c,open:!0,date:r,onClose:d})]})';

const DOCK_NEW =
  REORDER +
  'o.jsxs("div",{className:"gospel-dock",children:[' +
  'e!=null&&e.troparyHtml?o.jsxs("div",{className:"splash-tropary",children:[' +
  'o.jsx("button",{type:"button",className:"splash-section-btn","aria-expanded":trOpen?"true":"false",' +
  'onClick:()=>trSet(!trOpen),children:"Тропари дня"}),' +
  'o.jsx("div",{className:"splash-tropary-body",hidden:!trOpen,' +
  'dangerouslySetInnerHTML:{__html:e.troparyHtml}})]}):null,' +
  'o.jsx("button",{type:"button",className:"splash-section-btn",onClick:()=>rd&&rd(),children:"Рядовое чтение"}),' +
  'o.jsx("p",{className:"gospel-caption",children:"Радио «Вера»"}),' +
  'o.jsxs("div",{className:"gospel-actions",children:[' +
  'playBtn("calendar","Календарь дня","Календарь дня"),' +
  'playBtn("gospel","Евангелие дня","Евангелие дня"),' +
  'playBtn("apostol","Апостольские чтения","Апостольские чтения")]}),' +
  'c&&o.jsx(BgGospelPlayer,{kind:c,open:!0,date:r,onClose:d})]})';

const APP_STATE = '[Wo,$r]=S.useState({open:!1,ref:""}),';
const APP_STATE_NEW =
  '[Wo,$r]=S.useState({open:!1,ref:""}),[BgSplashReadings,BgSplashReadingsSet]=S.useState(!1),';

const EM_PROPS = 'o.jsx(Em,{data:$,loading:v&&!j,';
const EM_PROPS_NEW =
  'o.jsx(Em,{data:$,loading:v&&!j,onReadings:()=>BgSplashReadingsSet(!0),';

const BIBLE_MODAL =
  'o.jsx(Um,{open:Wo.open,initialRef:Wo.ref,fontSizePx:y,onClose:()=>$r({open:!1,ref:""})}),';
const BIBLE_MODAL_NEW =
  'BgSplashReadings?o.jsx(BgReadingsModal,{data:$,date:e,' +
  'onRef:_=>{BgSplashReadingsSet(!1),$r({open:!0,ref:_})},' +
  'onClose:()=>BgSplashReadingsSet(!1)}):null,' +
  BIBLE_MODAL;

export function apply(js) {
  if (js.includes(REORDER)) return js;

  // Если собираем из оригинального вендорского бандла — сначала базовая
  // переделка стартового экрана (в актуальном baseline она уже применена).
  if (!js.includes(MARKER)) {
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
    for (const needle of [CAL_BODY, CAPTION, ACTIONS, PLAYER]) {
      if (!js.includes(needle)) {
        throw new Error('[splash-enhance] не найден участок: ' + needle.slice(0, 70));
      }
    }
    js = js
      .replace(CAL_BODY, MARKER + CAL_BODY_NEW)
      .replace(CAPTION, CAPTION_NEW)
      .replace(ACTIONS, ACTIONS_NEW)
      .replace(PLAYER, PLAYER_NEW);
  }

  for (const needle of [EM_HEAD, DOCK, APP_STATE, EM_PROPS, BIBLE_MODAL]) {
    if (!js.includes(needle)) {
      throw new Error('[splash-enhance] не найден участок: ' + needle.slice(0, 70));
    }
  }
  return js
    .replace(EM_HEAD, EM_HEAD_NEW)
    .replace(DOCK, DOCK_NEW)
    .replace(APP_STATE, APP_STATE_NEW)
    .replace(EM_PROPS, EM_PROPS_NEW)
    .replace(BIBLE_MODAL, BIBLE_MODAL_NEW);
}
