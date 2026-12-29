/**
 * Настройки (задачи от 28.12.2026, выпуск 2.1.0):
 *  1. Секцию «Предзагрузка служб» убрать целиком (чекбокс «При появлении
 *     интернета», «Дней вперёд», «Какие службы грузить», «Дополнительные дни
 *     в календаре», «Загрузить сейчас»). Предзагрузка теперь всегда включена:
 *     все службы, один следующий день, автоматически при появлении интернета.
 *  2. «Личный кабинет (данные храма)» → «Данные храма», длинное примечание —
 *     коротким «Данные сохраняются на телефоне и подставляются в текст службы».
 *  3. Блок «Кэш» (со счётчиком и кнопкой «Очистить кэш») перенесён из конца
 *     настроек в конец секции «Данные храма».
 *  4. Надпись «Размер шрифта» получает класс .font-size-h (стили в overrides.css).
 *  5. В Помяннике убрано пояснение «Имена выводятся в столбик…».
 * Идемпотентен: повторный запуск ничего не меняет.
 */

const MARKER = '/*NAV82_SETTINGS_SIMPLIFY*/';

const PRELOAD_HEAD =
  'o.jsxs("div",{className:"settings-section",children:[o.jsx("h3",{className:"settings-heading",children:"Предзагрузка служб"}),';
const PROFILE_HEAD =
  'o.jsxs("div",{className:"settings-section",children:[o.jsx("h3",{className:"settings-heading",children:"Личный кабинет (данные храма)"}),';

const NOTE_FROM =
  'children:"Данные сохраняются на устройстве и подставляются в текст службы (имя архиерея, сан, обитель, тип храма). Для полностью персональных указаний (свои списки святых, точный престол) нужен личный кабинет на азбуке."})]} ),';
const NOTE_TO =
  'children:"Данные сохраняются на телефоне и подставляются в текст службы"}),' +
  'o.jsx("h3",{className:"settings-heading",children:"Кэш"}),' +
  'o.jsxs("p",{className:"cache-info",children:["Сохранено: ",o.jsx("strong",{children:fu(a==null?void 0:a.bytes)})," · записей: ",(a==null?void 0:a.count)??0,a!=null&&a.quota?o.jsxs(o.Fragment,{children:[o.jsx("br",{}),"Доступно: ",fu(Math.max(0,a.quota-a.estimate))]}):null]}),' +
  'o.jsx("button",{className:"clear-cache",onClick:c,children:"Очистить кэш"})]} ),';

const CACHE_SECTION =
  ',o.jsxs("div",{className:"settings-section",children:[o.jsx("h3",{className:"settings-heading",children:"Кэш"}),o.jsxs("p",{className:"cache-info",children:["Сохранено: ",o.jsx("strong",{children:fu(a==null?void 0:a.bytes)})," · записей: ",(a==null?void 0:a.count)??0,a!=null&&a.quota?o.jsxs(o.Fragment,{children:[o.jsx("br",{}),"Доступно: ",fu(Math.max(0,a.quota-a.estimate))]}):null]}),o.jsx("button",{className:"clear-cache",onClick:c,children:"Очистить кэш"})]})';

const POMIAN_NOTE =
  ',o.jsx("p",{className:"pomian-note",children:"Имена выводятся в столбик, по одному в строке. Списки сохраняются на устройстве."})';

const FONT_CAPTION_FROM = 'children:"Размер шрифта"';
const FONT_CAPTION_TO = 'children:o.jsx("span",{className:"settings-caption font-size-h",children:"Размер шрифта"})';

const PRELOAD_DEFAULT_FROM = 'Qi={auto:!1,days:1,services:';
const PRELOAD_DEFAULT_TO = 'Qi={auto:!0,days:1,services:';

const PRELOAD_CB_FROM = 'const Ur=S.useCallback(async(_=B)=>{';
const PRELOAD_CB_TO =
  'const Ur=S.useCallback(async(_={auto:!0,days:1,services:Mm.slice(),dates:[]})=>{';

const ONLINE_FROM = 'const _=()=>{B.auto&&Ur()};';
const ONLINE_TO = 'const _=()=>{Ur()};';

// Один следующий день (а не «сегодня + следующий»): счётчик с единицы.
const LOOP_FROM = 'for(let Z=0;Z<=(_.days||0);Z+=1)F.add(Cn(K,Z));';
const LOOP_TO = 'for(let Z=1;Z<=(_.days||0);Z+=1)F.add(Cn(K,Z));';

// Сохранённые на телефоне настройки игнорируем: всегда все службы, один день.
const SAVE_FROM = 'return{...Qi,...t||{}}';
const SAVE_TO = 'return{...Qi,...t||{},auto:!0,days:1,services:Mm.slice(),dates:[]}';

const START_FROM = 'B.auto&&!Qo.current&&navigator.onLine&&Ur(),Qo.current=B.auto';
const START_TO = '!Qo.current&&navigator.onLine&&Ur(),Qo.current=!0';

// Изначально ref создавался из B.auto: с новым дефолтом auto:true он сразу
// «истинен» и эффект автозагрузки при старте не срабатывает. Теперь ref —
// просто флаг «уже загрузили в этой сессии».
const PRELOAD_REF_FROM = 'Qo=S.useRef(B.auto);';
const PRELOAD_REF_TO = 'Qo=S.useRef(!1);';

export function apply(js) {
  if (js.includes(MARKER)) return js;

  // 1. Вырезаем всю секцию «Предзагрузка служб» до начала секции профиля.
  if (js.includes(PRELOAD_HEAD)) {
    const start = js.indexOf(PRELOAD_HEAD);
    const e = js.indexOf(PROFILE_HEAD, start);
    if (e < 0) throw new Error('[settings-simplify] не найден конец секции «Предзагрузка служб»');
    js = js.slice(0, start) + js.slice(e);
  } else if (!js.includes('children:"Данные храма"')) {
    throw new Error('[settings-simplify] секция «Предзагрузка служб» не найдена');
  }

  // 2. Заголовок профиля.
  if (js.includes('children:"Личный кабинет (данные храма)"')) {
    js = js.replace('children:"Личный кабинет (данные храма)"', 'children:"Данные храма"');
  }

  // 3. Примечание + перенос блока «Кэш».
  if (js.includes(NOTE_FROM)) {
    js = js.replace(NOTE_FROM, NOTE_TO);
  } else if (!js.includes('children:"Данные сохраняются на телефоне и подставляются в текст службы"')) {
    throw new Error('[settings-simplify] примечание профиля не найдено');
  }

  // 4. Убираем старую секцию «Кэш» внизу настроек.
  if (js.includes(CACHE_SECTION)) {
    js = js.replace(CACHE_SECTION, '');
  }

  // 5. Пояснение в Помяннике.
  if (js.includes(POMIAN_NOTE)) {
    js = js.replace(POMIAN_NOTE, '');
  }

  // 6. Надпись «Размер шрифта» — отдельный класс.
  if (js.includes(FONT_CAPTION_FROM)) {
    js = js.replace(FONT_CAPTION_FROM, FONT_CAPTION_TO);
  }

  // 7. Автопредзагрузка: всегда все службы, один следующий день.
  if (js.includes(PRELOAD_DEFAULT_FROM)) js = js.replace(PRELOAD_DEFAULT_FROM, PRELOAD_DEFAULT_TO);
  if (js.includes(PRELOAD_CB_FROM)) js = js.replace(PRELOAD_CB_FROM, PRELOAD_CB_TO);
  if (js.includes(ONLINE_FROM)) js = js.replace(ONLINE_FROM, ONLINE_TO);
  if (js.includes(START_FROM)) js = js.replace(START_FROM, START_TO);
  if (js.includes(PRELOAD_REF_FROM)) js = js.replace(PRELOAD_REF_FROM, PRELOAD_REF_TO);
  if (js.includes(LOOP_FROM)) js = js.replace(LOOP_FROM, LOOP_TO);
  if (js.includes(SAVE_FROM)) js = js.replace(SAVE_FROM, SAVE_TO);

  return js + MARKER;
}
