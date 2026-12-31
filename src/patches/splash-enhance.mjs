/**
 * Стартовый экран «Календарь»:
 *  - клик по иконе дня увеличивает её на всю ширину страницы (повторный клик
 *    возвращает обычный размер);
 *  - «Аудио Радио Вера» → «Радио „Вера“», кнопки прослушивания без «— слушать»;
 *  - «Тропари дня» и «Рядовое чтение» — раскрывающиеся секции прямо на
 *    странице (без модалок): кнопка-заголовок + тело, при раскрытии секция
 *    подтягивается к верхнему краю страницы (см. src/patches/tropary-top.mjs);
 *    по клику на ссылку чтения открывается окно Библии;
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
  'function Em({data:e,loading:t,error:er,date:r,onDateChange:l,onToday:i,onPrevDay:s,onNextDay:a,onAudio:u,audioKind:c,onReadings:rd,onOpenBible:ob,onAudioClose:d}){' +
  'const[trOpen,trSet]=S.useState(!1),' +
  '[rdOpen,rdSet]=S.useState(!1),' +
  '[rdHtml,rdSetHtml]=S.useState("");' +
  'S.useEffect(()=>{if(!rdOpen)return;let dead=!1;' +
  'const done=h=>{if(!dead)rdSetHtml(h)};' +
  'const g=BgReadingGroups(e&&e.readingsHtml);' +
  'if(g.length){done(BgSplashReadingsBuild(g))}' +
  'else{Yi({date:r,service:"liturgy",size:"full",laity:!1}).then(o=>{' +
  'const h=BgReadingGroups((o&&o.readingsHtml)||"");' +
  'done(h.length?BgSplashReadingsBuild(h):\'<p class="menu-hint">На этот день чтений нет.</p>\')' +
  '}).catch(()=>{done(\'<p class="menu-hint">На этот день чтений нет.</p>\')})}' +
  'return()=>{dead=!0}},[rdOpen,e,r]);';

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
  'o.jsxs("div",{className:rdOpen?"splash-readings splash-readings-open":"splash-readings",children:[' +
  'o.jsx("button",{type:"button",className:"splash-section-btn","aria-expanded":rdOpen?"true":"false",' +
  'onClick:()=>rdSet(!rdOpen),children:"Рядовое чтение"}),' +
  'rdOpen?o.jsx("div",{className:"splash-readings-body",' +
  // Выбор чтения открывает Библию, но секция «Рядовое чтение» остаётся
  // раскрытой: пользователь её не закрывал (задача от 30.12.2026).
  'onClick:ev=>{const b=ev.target.closest&&ev.target.closest(".bg-read-ref");' +
  'b&&b.dataset&&b.dataset.ref&&ob(b.dataset.ref)},' +
  'dangerouslySetInnerHTML:{__html:rdHtml}}):null]}),' +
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
  'o.jsx(Em,{data:$,loading:v&&!j,onReadings:()=>BgSplashReadingsSet(!0),' +
  'onOpenBible:_=>{$r({open:!0,ref:_})},';

const BIBLE_MODAL =
  'o.jsx(Um,{open:Wo.open,initialRef:Wo.ref,fontSizePx:y,onClose:()=>$r({open:!1,ref:""})}),';
const BIBLE_MODAL_NEW =
  'BgSplashReadings?o.jsx(BgReadingsModal,{data:$,date:e,' +
  'onRef:_=>{BgSplashReadingsSet(!1),$r({open:!0,ref:_})},' +
  'onClose:()=>BgSplashReadingsSet(!1)}):null,' +
  BIBLE_MODAL;

// Секция «Рядовое чтение» строит такой же список ссылок, как окно чтений:
// группы, литургия, кнопки-ссылки .bg-read-ref (data-ref="Лит. Ин 10:1-9").
const BUILD_ANCHOR = 'function BgReadingsModal(';
const BUILD_CODE =
  'function BgSplashEsc(s){return String(s==null?"":s).replace(/&/g,"&amp;")' +
  '.replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}' +
  'function BgSplashReadingsBuild(g){' +
  'if(!g||!g.length)return"";' +
  'let h="";' +
  'for(const s of g){' +
  'h+=\'<div class="bg-read-group"><div class="bg-read-title">\'+BgSplashEsc(s.title)+\'</div>\';' +
  'if(s.liturgy)h+=\'<div class="bg-read-liturgy">\'+BgSplashEsc(s.liturgy)+\'</div>\';' +
  'h+=\'<div class="bg-read-refs">\'+s.refs.map(c=>' +
  '\'<button type="button" class="bg-read-ref" data-ref="\'+BgSplashEsc(c.ref)+\'">\'' +
  '+\'<span class="bg-read-ref-label">\'+BgSplashEsc(c.label)+\'</span>\'' +
  '+(c.place||c.kind?\'<span class="bg-read-ref-where">\'+BgSplashEsc([c.place,c.kind].filter(Boolean).join(" · "))+\'</span>\':"")' +
  '+\'</button>\').join("")+\'</div></div>\';' +
  '}' +
  'return h;}' +
  BUILD_ANCHOR;

export function apply(js) {
  // Задача 1 (30.12.2026): секция «Рядовое чтение» остаётся раскрытой
  // после открытия Библии. Baseline уже может содержать старый обработчик
  // с rdSet(!1) — исправляем его независимо от того, с какого бандла собраны.
  const OLD_READ_CLICK =
    'b&&b.dataset&&b.dataset.ref&&(rdSet(!1),ob(b.dataset.ref))';
  const NEW_READ_CLICK =
    'b&&b.dataset&&b.dataset.ref&&ob(b.dataset.ref)';
  if (js.includes(OLD_READ_CLICK)) js = js.replace(OLD_READ_CLICK, NEW_READ_CLICK);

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

  for (const needle of [EM_HEAD, DOCK, APP_STATE, EM_PROPS, BIBLE_MODAL, BUILD_ANCHOR]) {
    if (!js.includes(needle)) {
      throw new Error('[splash-enhance] не найден участок: ' + needle.slice(0, 70));
    }
  }
  return js
    .replace(EM_HEAD, EM_HEAD_NEW)
    .replace(DOCK, DOCK_NEW)
    .replace(APP_STATE, APP_STATE_NEW)
    .replace(EM_PROPS, EM_PROPS_NEW)
    .replace(BIBLE_MODAL, BIBLE_MODAL_NEW)
    .replace(BUILD_ANCHOR, BUILD_CODE);
}
