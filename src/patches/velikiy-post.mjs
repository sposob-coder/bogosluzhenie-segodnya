/**
 * Патч «Великий пост»: на странице «Чти» добавлена папка «Великий пост»:
 *   - календарь поста 2027–2030 (от приготовительных недель до Страстной седмицы);
 *   - Великий канон Андрея Критского и великопостные молитвы (через am/jm);
 *   - пояснения: литургии Великого поста, особенность благодарственных
 *     молитв по Св. Причащении, особенность Последования ко Св. Причащению
 *     в Четыредесятницу.
 * Идемпотентен: повторный запуск ничего не меняет.
 */

const VP_ICONS = {
  "calendar": "<svg viewBox=\"0 0 32 32\" width=\"44\" height=\"44\" aria-hidden=\"true\"><rect x=\"6\" y=\"8\" width=\"20\" height=\"18\" rx=\"2\" fill=\"#fdf6e3\" stroke=\"#c9a227\" stroke-width=\"1.6\"/><path d=\"M6 13h20\" stroke=\"#c9a227\" stroke-width=\"1.6\"/><path d=\"M11 6.4v4M21 6.4v4\" stroke=\"#c47b2a\" stroke-width=\"1.8\" stroke-linecap=\"round\"/><path d=\"M16 16.5v6M13.4 19h5.2\" stroke=\"#5a6aa8\" stroke-width=\"1.6\" stroke-linecap=\"round\"/></svg>",
  "kanon": "<svg viewBox=\"0 0 32 32\" width=\"44\" height=\"44\" aria-hidden=\"true\"><rect x=\"8\" y=\"6\" width=\"16\" height=\"20\" rx=\"2\" fill=\"#fdf6e3\" stroke=\"#c9a227\" stroke-width=\"1.6\"/><path d=\"M16 10v7M13.2 12.6h5.6\" stroke=\"#c9a227\" stroke-width=\"1.6\" stroke-linecap=\"round\"/><path d=\"M11.4 21.4h9.2M11.4 24h6\" stroke=\"#b98f3a\" stroke-width=\"1.2\" stroke-linecap=\"round\"/><path d=\"M6.4 9v14M25.6 9v14\" stroke=\"#c47b2a\" stroke-width=\"1.6\" stroke-linecap=\"round\"/></svg>",
  "efrem": "<svg viewBox=\"0 0 32 32\" width=\"44\" height=\"44\" aria-hidden=\"true\"><rect x=\"13.2\" y=\"14\" width=\"5.6\" height=\"13\" rx=\"1.4\" fill=\"#fdf6e3\" stroke=\"#c9a227\" stroke-width=\"1.5\"/><path d=\"M16 8.2c1.8 1.9 2.6 3.4 2.6 4.9a2.6 2.6 0 0 1-5.2 0c0-1.5.8-3 2.6-4.9z\" fill=\"#f0b429\"/><path d=\"M10 27.4h12\" stroke=\"#c47b2a\" stroke-width=\"2\" stroke-linecap=\"round\"/></svg>",
  "pokayaniya": "<svg viewBox=\"0 0 32 32\" width=\"44\" height=\"44\" aria-hidden=\"true\"><path d=\"M7 26V10.5C7 8 9 6.4 11.4 6.4h9.2C23 6.4 25 8 25 10.5V26\" fill=\"none\" stroke=\"#c9a227\" stroke-width=\"1.7\" stroke-linejoin=\"round\"/><path d=\"M16 7v19\" stroke=\"#c9a227\" stroke-width=\"1.4\"/><path d=\"M5.6 26h20.8\" stroke=\"#c47b2a\" stroke-width=\"2\" stroke-linecap=\"round\"/><path d=\"M13 11.6c1.2 1.4 1.8 2.5 1.8 3.6a1.8 1.8 0 0 1-3.6 0c0-1.1.6-2.2 1.8-3.6z\" fill=\"#f0b429\"/></svg>",
  "liturgii": "<svg viewBox=\"0 0 32 32\" width=\"44\" height=\"44\" aria-hidden=\"true\"><path d=\"M9 9h14c0 5.2-2.8 8.6-7 8.6S9 14.2 9 9z\" fill=\"#f6e7c1\" stroke=\"#c9a227\" stroke-width=\"1.5\"/><path d=\"M16 17.6V23\" stroke=\"#c9a227\" stroke-width=\"1.6\"/><path d=\"M11 26.6h10\" stroke=\"#c47b2a\" stroke-width=\"2\" stroke-linecap=\"round\"/><path d=\"M16 4.6v2.4M14.8 5.8h2.4\" stroke=\"#c9a227\" stroke-width=\"1.4\" stroke-linecap=\"round\"/></svg>",
  "thanks": "<svg viewBox=\"0 0 32 32\" width=\"44\" height=\"44\" aria-hidden=\"true\"><path d=\"M9 10h14c0 5.2-2.8 8.6-7 8.6S9 15.2 9 10z\" fill=\"#fdf6e3\" stroke=\"#c9a227\" stroke-width=\"1.5\"/><path d=\"M16 18.6V24\" stroke=\"#c9a227\" stroke-width=\"1.6\"/><path d=\"M11 27h10\" stroke=\"#c47b2a\" stroke-width=\"2\" stroke-linecap=\"round\"/><path d=\"M16 4.4v3.4M14.3 6.1h3.4\" stroke=\"#f0b429\" stroke-width=\"1.6\" stroke-linecap=\"round\"/></svg>",
  "communion": "<svg viewBox=\"0 0 32 32\" width=\"44\" height=\"44\" aria-hidden=\"true\"><circle cx=\"16\" cy=\"12\" r=\"4.6\" fill=\"#f6e7c1\" stroke=\"#c9a227\" stroke-width=\"1.5\"/><path d=\"M16 8.4v7.2M12.6 12h6.8\" stroke=\"#c9a227\" stroke-width=\"1.3\" stroke-linecap=\"round\"/><path d=\"M16 16.8v8.6\" stroke=\"#c47b2a\" stroke-width=\"1.8\" stroke-linecap=\"round\"/><path d=\"M12.4 26h7.2\" stroke=\"#c47b2a\" stroke-width=\"2\" stroke-linecap=\"round\"/></svg>"
};

const VP_ITEMS = [
  {
    "id": "vp-calendar",
    "ic": "<svg viewBox=\"0 0 32 32\" width=\"44\" height=\"44\" aria-hidden=\"true\"><rect x=\"6\" y=\"8\" width=\"20\" height=\"18\" rx=\"2\" fill=\"#fdf6e3\" stroke=\"#c9a227\" stroke-width=\"1.6\"/><path d=\"M6 13h20\" stroke=\"#c9a227\" stroke-width=\"1.6\"/><path d=\"M11 6.4v4M21 6.4v4\" stroke=\"#c47b2a\" stroke-width=\"1.8\" stroke-linecap=\"round\"/><path d=\"M16 16.5v6M13.4 19h5.2\" stroke=\"#5a6aa8\" stroke-width=\"1.6\" stroke-linecap=\"round\"/></svg>",
    "lbl": "Календарь поста 2027–2030"
  },
  {
    "id": "vp-kanon",
    "kind": "folder",
    "ic": "<svg viewBox=\"0 0 32 32\" width=\"44\" height=\"44\" aria-hidden=\"true\"><rect x=\"8\" y=\"6\" width=\"16\" height=\"20\" rx=\"2\" fill=\"#fdf6e3\" stroke=\"#c9a227\" stroke-width=\"1.6\"/><path d=\"M16 10v7M13.2 12.6h5.6\" stroke=\"#c9a227\" stroke-width=\"1.6\" stroke-linecap=\"round\"/><path d=\"M11.4 21.4h9.2M11.4 24h6\" stroke=\"#b98f3a\" stroke-width=\"1.2\" stroke-linecap=\"round\"/><path d=\"M6.4 9v14M25.6 9v14\" stroke=\"#c47b2a\" stroke-width=\"1.6\" stroke-linecap=\"round\"/></svg>",
    "lbl": "Канон Андрея Критского",
    "items": [
      {
        "id": "vp-k1",
        "kind": "action",
        "ic": "<svg viewBox=\"0 0 32 32\" width=\"44\" height=\"44\" aria-hidden=\"true\"><rect x=\"8\" y=\"6\" width=\"16\" height=\"20\" rx=\"2\" fill=\"#fdf6e3\" stroke=\"#c9a227\" stroke-width=\"1.6\"/><path d=\"M16 10v7M13.2 12.6h5.6\" stroke=\"#c9a227\" stroke-width=\"1.6\" stroke-linecap=\"round\"/><path d=\"M11.4 21.4h9.2M11.4 24h6\" stroke=\"#b98f3a\" stroke-width=\"1.2\" stroke-linecap=\"round\"/><path d=\"M6.4 9v14M25.6 9v14\" stroke=\"#c47b2a\" stroke-width=\"1.6\" stroke-linecap=\"round\"/></svg>",
        "lbl": "Понедельник 1-й седмицы"
      },
      {
        "id": "vp-k2",
        "kind": "action",
        "ic": "<svg viewBox=\"0 0 32 32\" width=\"44\" height=\"44\" aria-hidden=\"true\"><rect x=\"8\" y=\"6\" width=\"16\" height=\"20\" rx=\"2\" fill=\"#fdf6e3\" stroke=\"#c9a227\" stroke-width=\"1.6\"/><path d=\"M16 10v7M13.2 12.6h5.6\" stroke=\"#c9a227\" stroke-width=\"1.6\" stroke-linecap=\"round\"/><path d=\"M11.4 21.4h9.2M11.4 24h6\" stroke=\"#b98f3a\" stroke-width=\"1.2\" stroke-linecap=\"round\"/><path d=\"M6.4 9v14M25.6 9v14\" stroke=\"#c47b2a\" stroke-width=\"1.6\" stroke-linecap=\"round\"/></svg>",
        "lbl": "Вторник 1-й седмицы"
      },
      {
        "id": "vp-k3",
        "kind": "action",
        "ic": "<svg viewBox=\"0 0 32 32\" width=\"44\" height=\"44\" aria-hidden=\"true\"><rect x=\"8\" y=\"6\" width=\"16\" height=\"20\" rx=\"2\" fill=\"#fdf6e3\" stroke=\"#c9a227\" stroke-width=\"1.6\"/><path d=\"M16 10v7M13.2 12.6h5.6\" stroke=\"#c9a227\" stroke-width=\"1.6\" stroke-linecap=\"round\"/><path d=\"M11.4 21.4h9.2M11.4 24h6\" stroke=\"#b98f3a\" stroke-width=\"1.2\" stroke-linecap=\"round\"/><path d=\"M6.4 9v14M25.6 9v14\" stroke=\"#c47b2a\" stroke-width=\"1.6\" stroke-linecap=\"round\"/></svg>",
        "lbl": "Среда 1-й седмицы"
      },
      {
        "id": "vp-k4",
        "kind": "action",
        "ic": "<svg viewBox=\"0 0 32 32\" width=\"44\" height=\"44\" aria-hidden=\"true\"><rect x=\"8\" y=\"6\" width=\"16\" height=\"20\" rx=\"2\" fill=\"#fdf6e3\" stroke=\"#c9a227\" stroke-width=\"1.6\"/><path d=\"M16 10v7M13.2 12.6h5.6\" stroke=\"#c9a227\" stroke-width=\"1.6\" stroke-linecap=\"round\"/><path d=\"M11.4 21.4h9.2M11.4 24h6\" stroke=\"#b98f3a\" stroke-width=\"1.2\" stroke-linecap=\"round\"/><path d=\"M6.4 9v14M25.6 9v14\" stroke=\"#c47b2a\" stroke-width=\"1.6\" stroke-linecap=\"round\"/></svg>",
        "lbl": "Четверг 1-й седмицы"
      },
      {
        "id": "vp-k5",
        "kind": "action",
        "ic": "<svg viewBox=\"0 0 32 32\" width=\"44\" height=\"44\" aria-hidden=\"true\"><rect x=\"8\" y=\"6\" width=\"16\" height=\"20\" rx=\"2\" fill=\"#fdf6e3\" stroke=\"#c9a227\" stroke-width=\"1.6\"/><path d=\"M16 10v7M13.2 12.6h5.6\" stroke=\"#c9a227\" stroke-width=\"1.6\" stroke-linecap=\"round\"/><path d=\"M11.4 21.4h9.2M11.4 24h6\" stroke=\"#b98f3a\" stroke-width=\"1.2\" stroke-linecap=\"round\"/><path d=\"M6.4 9v14M25.6 9v14\" stroke=\"#c47b2a\" stroke-width=\"1.6\" stroke-linecap=\"round\"/></svg>",
        "lbl": "Четверг 5-й седмицы (Мариино стояние)"
      }
    ]
  },
  {
    "id": "vp-efrem",
    "ic": "<svg viewBox=\"0 0 32 32\" width=\"44\" height=\"44\" aria-hidden=\"true\"><rect x=\"13.2\" y=\"14\" width=\"5.6\" height=\"13\" rx=\"1.4\" fill=\"#fdf6e3\" stroke=\"#c9a227\" stroke-width=\"1.5\"/><path d=\"M16 8.2c1.8 1.9 2.6 3.4 2.6 4.9a2.6 2.6 0 0 1-5.2 0c0-1.5.8-3 2.6-4.9z\" fill=\"#f0b429\"/><path d=\"M10 27.4h12\" stroke=\"#c47b2a\" stroke-width=\"2\" stroke-linecap=\"round\"/></svg>",
    "lbl": "Молитва Ефрема Сирина"
  },
  {
    "id": "vp-pokayaniya",
    "ic": "<svg viewBox=\"0 0 32 32\" width=\"44\" height=\"44\" aria-hidden=\"true\"><path d=\"M7 26V10.5C7 8 9 6.4 11.4 6.4h9.2C23 6.4 25 8 25 10.5V26\" fill=\"none\" stroke=\"#c9a227\" stroke-width=\"1.7\" stroke-linejoin=\"round\"/><path d=\"M16 7v19\" stroke=\"#c9a227\" stroke-width=\"1.4\"/><path d=\"M5.6 26h20.8\" stroke=\"#c47b2a\" stroke-width=\"2\" stroke-linecap=\"round\"/><path d=\"M13 11.6c1.2 1.4 1.8 2.5 1.8 3.6a1.8 1.8 0 0 1-3.6 0c0-1.1.6-2.2 1.8-3.6z\" fill=\"#f0b429\"/></svg>",
    "lbl": "Покаяния отверзи ми двери"
  },
  {
    "id": "vp-liturgii",
    "ic": "<svg viewBox=\"0 0 32 32\" width=\"44\" height=\"44\" aria-hidden=\"true\"><path d=\"M9 9h14c0 5.2-2.8 8.6-7 8.6S9 14.2 9 9z\" fill=\"#f6e7c1\" stroke=\"#c9a227\" stroke-width=\"1.5\"/><path d=\"M16 17.6V23\" stroke=\"#c9a227\" stroke-width=\"1.6\"/><path d=\"M11 26.6h10\" stroke=\"#c47b2a\" stroke-width=\"2\" stroke-linecap=\"round\"/><path d=\"M16 4.6v2.4M14.8 5.8h2.4\" stroke=\"#c9a227\" stroke-width=\"1.4\" stroke-linecap=\"round\"/></svg>",
    "lbl": "Литургии поста"
  }
];

const VP_AM = {
  "vp-efrem": "/molitva-efrema-sirina",
  "vp-pokayaniya": "/molitvoslov/pokajanija-otverzi-mi-dveri.html",
  "vp-k1": "/molitvoslov/velikij-kanon-andreya-kritskogo-s-perevodom-na-russkij-yazyk-chitaemyj-v-ponedelnik-pervoj-sedmicy-velikogo-posta.html",
  "vp-k2": "/molitvoslov/velikij-kanon-andreya-kritskogo-s-perevodom-na-russkij-yazyk-chitaemyj-vo-vtornik-pervoj-sedmicy-velikogo-posta.html",
  "vp-k3": "/molitvoslov/velikij-kanon-andreya-kritskogo-s-perevodom-na-russkij-yazyk-chitaemyj-v-sredu-pervoj-sedmicy-velikogo-posta.html",
  "vp-k4": "/molitvoslov/velikij-kanon-andreya-kritskogo-s-perevodom-na-russkij-yazyk-chitaemyj-v-chetverg-pervoj-sedmicy-velikogo-posta.html",
  "vp-k5": "/molitvoslov/velikij-kanon-andreya-kritskogo-s-perevodom-na-russkij-yazyk-chitaemyj-v-chetverg-pyatoj-sedmicy-velikogo-posta.html",
};

const VP_TITLES = [["vp-efrem","Молитва прп. Ефрема Сирина"],["vp-pokayaniya","Покаяния отверзи ми двери"],["vp-k1","Великий канон · понедельник 1-й седмицы"],["vp-k2","Великий канон · вторник 1-й седмицы"],["vp-k3","Великий канон · среда 1-й седмицы"],["vp-k4","Великий канон · четверг 1-й седмицы"],["vp-k5","Великий канон · четверг 5-й седмицы"]];

const VP_KANON_IDS = ["vp-k1","vp-k2","vp-k3","vp-k4","vp-k5"];

const VP_CALENDAR = `<div class="lent-cal"><p class="bg-note">Даты приведены по православной пасхалии (новый стиль) на 2027–2030 годы. Великий пост начинается за 48 дней до Пасхи и состоит из Четыредесятницы (40 дней) и Страстной седмицы.</p><div class="lent-year"><h3>2027</h3><p class="bg-note">Пасха — 2 мая. Начало Четыредесятницы — 15.03 пн; Страстная седмица — с 26.04 пн.</p><h4>Приготовительные недели</h4><div class="lent-row"><span class="lent-date">21.02 вс</span><span class="lent-ev">Неделя о мытаре и фарисее</span></div><div class="lent-row"><span class="lent-date">28.02 вс</span><span class="lent-ev">Неделя о блудном сыне</span></div><div class="lent-row"><span class="lent-date">07.03 вс</span><span class="lent-ev">Неделя мясопустная, о Страшном суде</span></div><div class="lent-row"><span class="lent-date">14.03 вс</span><span class="lent-ev">Неделя сыропустная. Прощёное воскресенье</span></div><h4>Великий пост (Четыредесятница)</h4><div class="lent-row key"><span class="lent-date">15.03 пн</span><span class="lent-ev">Чистый понедельник. Начало Великого поста</span></div><div class="lent-row"><span class="lent-date">16.03 вт</span><span class="lent-ev">Великий канон Андрея Критского, часть 1-я (великое повечерие)</span></div><div class="lent-row"><span class="lent-date">17.03 ср</span><span class="lent-ev">Великий канон Андрея Критского, часть 2-я</span></div><div class="lent-row"><span class="lent-date">18.03 чт</span><span class="lent-ev">Великий канон Андрея Критского, часть 3-я</span></div><div class="lent-row"><span class="lent-date">19.03 пт</span><span class="lent-ev">Великий канон Андрея Критского, часть 4-я</span></div><div class="lent-row"><span class="lent-date">21.03 вс</span><span class="lent-ev">Неделя 1-я. Торжество Православия</span></div><div class="lent-row"><span class="lent-date">27.03 сб</span><span class="lent-ev">Родительская суббота (2-я седмица)</span></div><div class="lent-row"><span class="lent-date">28.03 вс</span><span class="lent-ev">Неделя 2-я. Свт. Григория Паламы</span></div><div class="lent-row"><span class="lent-date">03.04 сб</span><span class="lent-ev">Родительская суббота (3-я седмица)</span></div><div class="lent-row"><span class="lent-date">04.04 вс</span><span class="lent-ev">Неделя 3-я. Крестопоклонная (вынос Креста)</span></div><div class="lent-row"><span class="lent-date">10.04 сб</span><span class="lent-ev">Родительская суббота (4-я седмица)</span></div><div class="lent-row"><span class="lent-date">11.04 вс</span><span class="lent-ev">Неделя 4-я. Прп. Иоанна Лествичника</span></div><div class="lent-row"><span class="lent-date">15.04 чт</span><span class="lent-ev">Мариино стояние (утреня в среду вечером)</span></div><div class="lent-row"><span class="lent-date">18.04 вс</span><span class="lent-ev">Неделя 5-я. Прп. Марии Египетской</span></div><h4>Страстная седмица</h4><div class="lent-row"><span class="lent-date">24.04 сб</span><span class="lent-ev">Лазарева суббота</span></div><div class="lent-row"><span class="lent-date">25.04 вс</span><span class="lent-ev">Вход Господень в Иерусалим (Вербное воскресенье)</span></div><div class="lent-row"><span class="lent-date">26.04 пн</span><span class="lent-ev">Великий понедельник</span></div><div class="lent-row"><span class="lent-date">27.04 вт</span><span class="lent-ev">Великий вторник</span></div><div class="lent-row"><span class="lent-date">28.04 ср</span><span class="lent-ev">Великая среда</span></div><div class="lent-row"><span class="lent-date">29.04 чт</span><span class="lent-ev">Великий четверг</span></div><div class="lent-row"><span class="lent-date">30.04 пт</span><span class="lent-ev">Великая пятница</span></div><div class="lent-row"><span class="lent-date">01.05 сб</span><span class="lent-ev">Великая суббота</span></div><div class="lent-row key"><span class="lent-date">02.05 вс</span><span class="lent-ev">ПАСХА</span></div></div><div class="lent-year"><h3>2028</h3><p class="bg-note">Пасха — 16 апреля. Начало Четыредесятницы — 28.02 пн; Страстная седмица — с 10.04 пн.</p><h4>Приготовительные недели</h4><div class="lent-row"><span class="lent-date">06.02 вс</span><span class="lent-ev">Неделя о мытаре и фарисее</span></div><div class="lent-row"><span class="lent-date">13.02 вс</span><span class="lent-ev">Неделя о блудном сыне</span></div><div class="lent-row"><span class="lent-date">20.02 вс</span><span class="lent-ev">Неделя мясопустная, о Страшном суде</span></div><div class="lent-row"><span class="lent-date">27.02 вс</span><span class="lent-ev">Неделя сыропустная. Прощёное воскресенье</span></div><h4>Великий пост (Четыредесятница)</h4><div class="lent-row key"><span class="lent-date">28.02 пн</span><span class="lent-ev">Чистый понедельник. Начало Великого поста</span></div><div class="lent-row"><span class="lent-date">29.02 вт</span><span class="lent-ev">Великий канон Андрея Критского, часть 1-я (великое повечерие)</span></div><div class="lent-row"><span class="lent-date">01.03 ср</span><span class="lent-ev">Великий канон Андрея Критского, часть 2-я</span></div><div class="lent-row"><span class="lent-date">02.03 чт</span><span class="lent-ev">Великий канон Андрея Критского, часть 3-я</span></div><div class="lent-row"><span class="lent-date">03.03 пт</span><span class="lent-ev">Великий канон Андрея Критского, часть 4-я</span></div><div class="lent-row"><span class="lent-date">05.03 вс</span><span class="lent-ev">Неделя 1-я. Торжество Православия</span></div><div class="lent-row"><span class="lent-date">11.03 сб</span><span class="lent-ev">Родительская суббота (2-я седмица)</span></div><div class="lent-row"><span class="lent-date">12.03 вс</span><span class="lent-ev">Неделя 2-я. Свт. Григория Паламы</span></div><div class="lent-row"><span class="lent-date">18.03 сб</span><span class="lent-ev">Родительская суббота (3-я седмица)</span></div><div class="lent-row"><span class="lent-date">19.03 вс</span><span class="lent-ev">Неделя 3-я. Крестопоклонная (вынос Креста)</span></div><div class="lent-row"><span class="lent-date">25.03 сб</span><span class="lent-ev">Родительская суббота (4-я седмица)</span></div><div class="lent-row"><span class="lent-date">26.03 вс</span><span class="lent-ev">Неделя 4-я. Прп. Иоанна Лествичника</span></div><div class="lent-row"><span class="lent-date">30.03 чт</span><span class="lent-ev">Мариино стояние (утреня в среду вечером)</span></div><div class="lent-row"><span class="lent-date">02.04 вс</span><span class="lent-ev">Неделя 5-я. Прп. Марии Египетской</span></div><h4>Страстная седмица</h4><div class="lent-row"><span class="lent-date">08.04 сб</span><span class="lent-ev">Лазарева суббота</span></div><div class="lent-row"><span class="lent-date">09.04 вс</span><span class="lent-ev">Вход Господень в Иерусалим (Вербное воскресенье)</span></div><div class="lent-row"><span class="lent-date">10.04 пн</span><span class="lent-ev">Великий понедельник</span></div><div class="lent-row"><span class="lent-date">11.04 вт</span><span class="lent-ev">Великий вторник</span></div><div class="lent-row"><span class="lent-date">12.04 ср</span><span class="lent-ev">Великая среда</span></div><div class="lent-row"><span class="lent-date">13.04 чт</span><span class="lent-ev">Великий четверг</span></div><div class="lent-row"><span class="lent-date">14.04 пт</span><span class="lent-ev">Великая пятница</span></div><div class="lent-row"><span class="lent-date">15.04 сб</span><span class="lent-ev">Великая суббота</span></div><div class="lent-row key"><span class="lent-date">16.04 вс</span><span class="lent-ev">ПАСХА</span></div></div><div class="lent-year"><h3>2029</h3><p class="bg-note">Пасха — 8 апреля. Начало Четыредесятницы — 19.02 пн; Страстная седмица — с 02.04 пн.</p><h4>Приготовительные недели</h4><div class="lent-row"><span class="lent-date">28.01 вс</span><span class="lent-ev">Неделя о мытаре и фарисее</span></div><div class="lent-row"><span class="lent-date">04.02 вс</span><span class="lent-ev">Неделя о блудном сыне</span></div><div class="lent-row"><span class="lent-date">11.02 вс</span><span class="lent-ev">Неделя мясопустная, о Страшном суде</span></div><div class="lent-row"><span class="lent-date">18.02 вс</span><span class="lent-ev">Неделя сыропустная. Прощёное воскресенье</span></div><h4>Великий пост (Четыредесятница)</h4><div class="lent-row key"><span class="lent-date">19.02 пн</span><span class="lent-ev">Чистый понедельник. Начало Великого поста</span></div><div class="lent-row"><span class="lent-date">20.02 вт</span><span class="lent-ev">Великий канон Андрея Критского, часть 1-я (великое повечерие)</span></div><div class="lent-row"><span class="lent-date">21.02 ср</span><span class="lent-ev">Великий канон Андрея Критского, часть 2-я</span></div><div class="lent-row"><span class="lent-date">22.02 чт</span><span class="lent-ev">Великий канон Андрея Критского, часть 3-я</span></div><div class="lent-row"><span class="lent-date">23.02 пт</span><span class="lent-ev">Великий канон Андрея Критского, часть 4-я</span></div><div class="lent-row"><span class="lent-date">25.02 вс</span><span class="lent-ev">Неделя 1-я. Торжество Православия</span></div><div class="lent-row"><span class="lent-date">03.03 сб</span><span class="lent-ev">Родительская суббота (2-я седмица)</span></div><div class="lent-row"><span class="lent-date">04.03 вс</span><span class="lent-ev">Неделя 2-я. Свт. Григория Паламы</span></div><div class="lent-row"><span class="lent-date">10.03 сб</span><span class="lent-ev">Родительская суббота (3-я седмица)</span></div><div class="lent-row"><span class="lent-date">11.03 вс</span><span class="lent-ev">Неделя 3-я. Крестопоклонная (вынос Креста)</span></div><div class="lent-row"><span class="lent-date">17.03 сб</span><span class="lent-ev">Родительская суббота (4-я седмица)</span></div><div class="lent-row"><span class="lent-date">18.03 вс</span><span class="lent-ev">Неделя 4-я. Прп. Иоанна Лествичника</span></div><div class="lent-row"><span class="lent-date">22.03 чт</span><span class="lent-ev">Мариино стояние (утреня в среду вечером)</span></div><div class="lent-row"><span class="lent-date">25.03 вс</span><span class="lent-ev">Неделя 5-я. Прп. Марии Египетской</span></div><h4>Страстная седмица</h4><div class="lent-row"><span class="lent-date">31.03 сб</span><span class="lent-ev">Лазарева суббота</span></div><div class="lent-row"><span class="lent-date">01.04 вс</span><span class="lent-ev">Вход Господень в Иерусалим (Вербное воскресенье)</span></div><div class="lent-row"><span class="lent-date">02.04 пн</span><span class="lent-ev">Великий понедельник</span></div><div class="lent-row"><span class="lent-date">03.04 вт</span><span class="lent-ev">Великий вторник</span></div><div class="lent-row"><span class="lent-date">04.04 ср</span><span class="lent-ev">Великая среда</span></div><div class="lent-row"><span class="lent-date">05.04 чт</span><span class="lent-ev">Великий четверг</span></div><div class="lent-row"><span class="lent-date">06.04 пт</span><span class="lent-ev">Великая пятница</span></div><div class="lent-row"><span class="lent-date">07.04 сб</span><span class="lent-ev">Великая суббота</span></div><div class="lent-row key"><span class="lent-date">08.04 вс</span><span class="lent-ev">ПАСХА</span></div></div><div class="lent-year"><h3>2030</h3><p class="bg-note">Пасха — 28 апреля. Начало Четыредесятницы — 11.03 пн; Страстная седмица — с 22.04 пн.</p><h4>Приготовительные недели</h4><div class="lent-row"><span class="lent-date">17.02 вс</span><span class="lent-ev">Неделя о мытаре и фарисее</span></div><div class="lent-row"><span class="lent-date">24.02 вс</span><span class="lent-ev">Неделя о блудном сыне</span></div><div class="lent-row"><span class="lent-date">03.03 вс</span><span class="lent-ev">Неделя мясопустная, о Страшном суде</span></div><div class="lent-row"><span class="lent-date">10.03 вс</span><span class="lent-ev">Неделя сыропустная. Прощёное воскресенье</span></div><h4>Великий пост (Четыредесятница)</h4><div class="lent-row key"><span class="lent-date">11.03 пн</span><span class="lent-ev">Чистый понедельник. Начало Великого поста</span></div><div class="lent-row"><span class="lent-date">12.03 вт</span><span class="lent-ev">Великий канон Андрея Критского, часть 1-я (великое повечерие)</span></div><div class="lent-row"><span class="lent-date">13.03 ср</span><span class="lent-ev">Великий канон Андрея Критского, часть 2-я</span></div><div class="lent-row"><span class="lent-date">14.03 чт</span><span class="lent-ev">Великий канон Андрея Критского, часть 3-я</span></div><div class="lent-row"><span class="lent-date">15.03 пт</span><span class="lent-ev">Великий канон Андрея Критского, часть 4-я</span></div><div class="lent-row"><span class="lent-date">17.03 вс</span><span class="lent-ev">Неделя 1-я. Торжество Православия</span></div><div class="lent-row"><span class="lent-date">23.03 сб</span><span class="lent-ev">Родительская суббота (2-я седмица)</span></div><div class="lent-row"><span class="lent-date">24.03 вс</span><span class="lent-ev">Неделя 2-я. Свт. Григория Паламы</span></div><div class="lent-row"><span class="lent-date">30.03 сб</span><span class="lent-ev">Родительская суббота (3-я седмица)</span></div><div class="lent-row"><span class="lent-date">31.03 вс</span><span class="lent-ev">Неделя 3-я. Крестопоклонная (вынос Креста)</span></div><div class="lent-row"><span class="lent-date">06.04 сб</span><span class="lent-ev">Родительская суббота (4-я седмица)</span></div><div class="lent-row"><span class="lent-date">07.04 вс</span><span class="lent-ev">Неделя 4-я. Прп. Иоанна Лествичника</span></div><div class="lent-row"><span class="lent-date">11.04 чт</span><span class="lent-ev">Мариино стояние (утреня в среду вечером)</span></div><div class="lent-row"><span class="lent-date">14.04 вс</span><span class="lent-ev">Неделя 5-я. Прп. Марии Египетской</span></div><h4>Страстная седмица</h4><div class="lent-row"><span class="lent-date">20.04 сб</span><span class="lent-ev">Лазарева суббота</span></div><div class="lent-row"><span class="lent-date">21.04 вс</span><span class="lent-ev">Вход Господень в Иерусалим (Вербное воскресенье)</span></div><div class="lent-row"><span class="lent-date">22.04 пн</span><span class="lent-ev">Великий понедельник</span></div><div class="lent-row"><span class="lent-date">23.04 вт</span><span class="lent-ev">Великий вторник</span></div><div class="lent-row"><span class="lent-date">24.04 ср</span><span class="lent-ev">Великая среда</span></div><div class="lent-row"><span class="lent-date">25.04 чт</span><span class="lent-ev">Великий четверг</span></div><div class="lent-row"><span class="lent-date">26.04 пт</span><span class="lent-ev">Великая пятница</span></div><div class="lent-row"><span class="lent-date">27.04 сб</span><span class="lent-ev">Великая суббота</span></div><div class="lent-row key"><span class="lent-date">28.04 вс</span><span class="lent-ev">ПАСХА</span></div></div></div>`;

const VP_LITURGII = `<div class="vp-block">
<p class="vp-lead">В будние дни Великого поста (понедельник–пятница) полная Литургия не совершается. По средам и пятницам служится <b>Литургия Преждеосвящённых Даров</b>.</p>
<p class="vp-lead">По субботам и воскресеньям Четыредесятницы, а также в Великий четверг и Великую субботу совершается <b>Литургия святителя Василия Великого</b>. В остальное время года в эти дни служится Литургия Иоанна Златоуста.</p>
<h4>Литургия святителя Василия Великого</h4>
<p>Совершается по субботам и воскресеньям Великого поста, в Великий четверг и Великую субботу, в навечерие Рождества Христова и Богоявления, а также в день памяти святителя Василия (14 января).</p>
<p><a href="https://azbyka.ru/bogosluzhenie/liturgiya-svt-vasiliya-velikogo/" target="_blank" rel="noopener noreferrer">Открыть последование на азбуке</a></p>
<h4>Литургия Преждеосвящённых Даров</h4>
<p>Совершается по средам и пятницам Четыредесятницы, а также в отдельные праздничные дни. Составление её чина предание приписывает святителю Григорию Двоеслову, папе Римскому.</p>
<p><a href="https://azbyka.ru/bogosluzhenie/liturgiya-prezhdeosvyashhennyh-darov/" target="_blank" rel="noopener noreferrer">Открыть последование на азбуке</a></p>
<p class="bg-note">Примечание: отдельной Литургии святителя Григория Богослова в Православной Церкви нет. В великопостном круге есть Литургия Преждеосвящённых Даров, связанная с именем Григория Двоеслова.</p>
</div>`;

/**
 * Сворачиваемый календарь: каждый год — <details><summary>год</summary>.
 * Делается из готового VP_CALENDAR, чтобы не плодить второй источник данных.
 */
function foldCalendar(html) {
  let out = html;
  // закрыть предыдущий год перед следующим
  out = out.replace(/<\/div>(?=<div class="lent-year">)/g, '</details>');
  // закрыть последний год и общий контейнер
  out = out.replace(/<\/div><\/div><\/div>$/, '</details></div>');
  // открыть год как details
  out = out.replace(/<div class="lent-year"><h3>(\d{4})<\/h3>/g, '<details class="lent-year"><summary>$1</summary>');
  const opened = (out.match(/<details class="lent-year">/g) || []).length;
  const closed = (out.match(/<\/details>/g) || []).length;
  if (opened !== 4 || closed !== 4) {
    throw new Error('[velikiy-post] календарь не свёрнут: ' + opened + '/' + closed);
  }
  return out;
}

const VP_CALENDAR_FOLDED = foldCalendar(VP_CALENDAR);

function findArray(js, marker) {
  const i = js.indexOf(marker);
  if (i < 0) throw new Error('[velikiy-post] не найден маркер ' + marker);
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
  throw new Error('[velikiy-post] не удалось разобрать массив');
}

function replaceOnce(js, from, to, tag) {
  const i = js.indexOf(from);
  if (i < 0) throw new Error('[velikiy-post] не найдено: ' + tag);
  if (js.indexOf(from, i + 1) >= 0) throw new Error('[velikiy-post] неоднозначно: ' + tag);
  return js.slice(0, i) + to + js.slice(i + from.length);
}

export function apply(js) {
  if (js.includes('"id":"velikiy-post"')) return js;

  // 1. Папка «Великий пост» в списке разделов «Чти» — после «Молитвенного правила»
  const arr = findArray(js, 'const BgRuleTop=');
  const list = JSON.parse(js.slice(arr.start, arr.end));
  const prayerIdx = list.findIndex((x) => x.id === 'prayer');
  if (prayerIdx < 0) throw new Error('[velikiy-post] не найдена группа «prayer»');
  const toItem = (x) =>
    x.kind === 'folder'
      ? { id: x.id, kind: 'folder', ic: x.ic, lbl: x.lbl, items: x.items.map((c) => ({ id: c.id, kind: 'action', ic: c.ic, lbl: c.lbl })) }
      : { id: x.id, kind: 'action', ic: x.ic, lbl: x.lbl };
  list.splice(prayerIdx + 1, 0, {
    id: 'velikiy-post',
    kind: 'folder',
    ic: '',
    lbl: 'Великий пост',
    items: VP_ITEMS.map(toItem)
  });
  js = js.slice(0, arr.start) + JSON.stringify(list) + js.slice(arr.end);

  // 1b. Поиск открытой папки: поддержка второго уровня вложенности
  const lookup1 =
    'y=a&&(BgRuleTop.find(b=>b.id===a)||BgRuleTop.reduce((acc,b)=>acc.concat(b.items||[]),[]).find(b=>b.id===a));';
  const lookup2 =
    'y=a&&(BgRuleTop.find(b=>b.id===a)||BgRuleTop.reduce((acc,b)=>acc.concat(b.items||[]),[]).find(b=>b.id===a)||BgRuleTop.reduce((acc,b)=>acc.concat(...(b.items||[]).map(x=>x.items||[])),[]).find(b=>b.id===a));';
  js = replaceOnce(js, lookup1, lookup2, 'folder lookup');

  // 2. Порядок по умолчанию: «Великий пост» сразу после «Молитвенного правила»
  js = replaceOnce(
    js,
    'const BgRuleDefaultOrder=["svc-group","reading","prayer","tropary","pomian","settings"];',
    'const BgRuleDefaultOrder=["svc-group","reading","prayer","velikiy-post","tropary","pomian","settings"];',
    'BgRuleDefaultOrder'
  );

  // 3. Константы с HTML — перед BgRuleIcon
  const htmlConsts =
    'const VP_CALENDAR=' + JSON.stringify(VP_CALENDAR_FOLDED) + ';' +
    'const VP_LITURGII=' + JSON.stringify(VP_LITURGII) + ';';
  js = replaceOnce(js, 'function BgRuleIcon({', htmlConsts + 'function BgRuleIcon({', 'BgRuleIcon');

  // 4. Обработчик кликов BgRulePage: папка открывается, пояснения — через onContent
  const anchor = 'b==="settings"?i():';
  js = replaceOnce(
    js,
    anchor,
    anchor +
      'b==="velikiy-post"||b==="vp-kanon"?u(b):' +
      'b==="vp-calendar"?r("Великий пост · календарь 2027–2030",VP_CALENDAR,null):' +
      'b==="vp-liturgii"?r("Литургии Великого поста",VP_LITURGII,null):',
    'onContent branches'
  );

  // 5. Молитвы и канон — через модалку BgPrayerModal (am + jm)
  const kanonCond = VP_KANON_IDS.map((k) => 'b===' + JSON.stringify(k)).join('||');
  js = replaceOnce(
    js,
    'b==="seraphim"?v(b):null}',
    'b==="seraphim"||b==="vp-efrem"||b==="vp-pokayaniya"||' + kanonCond + '?v(b):null}',
    'prayer modal branch'
  );

  // 6. Пути на азбуке
  const amAnchor = 'seraphim:"/molitvoslov/molitvennoe-pravilo-prp-serafima-sarovskogo.html",';
  js = replaceOnce(
    js,
    amAnchor,
    amAnchor + Object.entries(VP_AM).map(([k, v]) => JSON.stringify(k) + ':' + JSON.stringify(v)).join(',') + ',',
    'am'
  );

  // 7. Заголовки окон
  const jmAnchor = '["seraphim","Серафима Саровского"],';
  js = replaceOnce(
    js,
    jmAnchor,
    jmAnchor + VP_TITLES.map(([k, v]) => JSON.stringify([k, v])).join(',') + ',',
    'jm'
  );

  return js;
}
