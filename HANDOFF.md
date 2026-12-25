# HANDOFF — передача проекта другому агенту

Дата: 25.12.2026. Проект: `D:\AI\bogosluzhenie-segodna` (Windows, Node 22, npm, Playwright + установленный Chrome).
Приложение «Богослужение сегодня» — гибрид: `apk_decoded/` (apktool-декомпилированный Capacitor-проект) + `web/` (веб-версия).
Оба используют один и тот же бандл `index-NAV82.js|css`, который собирается из `src/baseline/` + патчей.

---

## Текущее состояние

Последний коммит (`git log -1`):

```
commit 8c6cf7e148384babef52054a95e8b798bc78416f (HEAD -> main, tag: v2.0.11, origin/main, origin/HEAD)
Author: sposob-coder <sposob@yandex.ru>
Date:   Fri Dec 25 11:51:21 2026 +0300

    Версия 2.0.11: раздел «Великий пост» и правки страницы «Чти»

    Раздел «Великий пост» (src/patches/velikiy-post.mjs):
    - папка на странице «Чти» с календарём поста 2027–2030
      (приготовительные недели, Четыредесятница, Страстная седмица);
    - папка «Канон Андрея Критского» с пятью днями 1-й седмицы
      и четверга 5-й седмицы (тексты и переводы);
    - молитва Ефрема Сирина, «Покаяния отверзи ми двери»,
      пояснения о литургиях Великого поста.

    Правки страницы «Чти» (src/patches/chti-fixes.mjs):
    - порядок иконок по строкам снизу вверх, сетка прижата к низу;
      ключ localStorage переименован, чтобы старый порядок не перебивал новый;
    - свайп со страницы «Чти» на «Календарь» сохранён, но не срабатывает
      с раскрытых групп и открытых окон; открытый текст не закрывается
      свайпом — только крестом;
    - возврат в родительскую папку: стек открытых папок вместо одной
      переменной, действие внутри папки её больше не закрывает;
    - из «Великого поста» убраны «Полный канон (параллельный перевод)»,
      «Причащение в Четыредесятницу», «Благодарственные молитвы»;
    - календарь поста свёрнут по годам (details/summary), как «Тропари дня»;
    - устранён горизонтальный люфт сеток иконок из-за длинных подписей.

    Тесты: 15/15 (обновлён тест раздела «Великий пост», добавлен тест
    «Чти»: порядок, свайпы, возврат в группу, люфт).
```

- **Обязательные правила проекта: [PROJECT_RULES.md](PROJECT_RULES.md).** Нижний ряд
  «Чти» закреплён за `Настройки → Помянник → Молитвенное правило` у нижнего края
  экрана; текстовые ссылки вида подчёркнутого текста не добавляются без прямого
  запроса пользователя (и убраны из «Литургий поста»).
- **Правки после 2.0.11 (версия 2.0.12):** нижний ряд «Чти» закреплён отдельным
  блоком (`chti-fixes.mjs`), удалены подчёркнутые ссылки в «Литургиях поста»,
  добавлены разделы «От Пасхи до Пятидесятницы» (`pascha`) и «Октоих» (`oktoih`,
  1–8 гласы офлайн), 17/17 smoke-тестов проходят.
- Ветка `main`, синхронна с `origin/main` (`https://github.com/sposob-coder/bogosluzhenie-segodnya.git`).
- Версия: **2.0.12** (`version.json`, `APP_VERSION="2.0.12"`, versionCode 30, service worker `v2012-nav82`).
- Тег `v2.0.11` запушен; workflow **Release APK** прошёл успешно; релиз опубликован:
  https://github.com/sposob-coder/bogosluzhenie-segodnya/releases/tag/v2.0.11
  (ассеты: `bogosluzhenie_segodnya.apk`, `bogosluzhenie_segodnya_v2.0.11.apk`, `INSTRUKCIYA.md`).
- CI и Deploy to GitHub Pages на `main` — зелёные.
- Рабочее дерево чистое (`git status` пуст).

---

## Что завершено

1. **Раздел «Великий пост» на странице «Чти»** (патч `src/patches/velikiy-post.mjs`):
   - папка `velikiy-post` с иконками: `vp-calendar` (календарь поста 2027–2030),
     `vp-kanon` (вложенная папка: `vp-k1`…`vp-k5` — Великий канон Андрея Критского по дням),
     `vp-efrem`, `vp-pokayaniya`, `vp-liturgii`;
   - календарь свёрнут по годам: `<details class="lent-year"><summary>2027</summary>…`;
   - тексты канона и молитв грузятся с azbyka.ru через `BgPrayerModal` (нужен интернет).
2. **Правки страницы «Чти»** (патч `src/patches/chti-fixes.mjs`, маркер `/*NAV82_CHTI_FIXES*/`):
   - порядок иконок: нижний ряд закреплён за тремя значками `settings`, `pomian`, `prayer`
     (`.rule-desk-bottom` в `chti-fixes.mjs`), прижат к нижнему краю экрана; все прочие
     значки (включая добавляемые новые) рендерятся в `.rule-desk-rest` выше него.
     Порядок по умолчанию: `velikiy-post`, `pascha`, `oktoih`, `tropary`, `reading`,
     `svc-group` + закреплённая тройка.
     Ключ localStorage переименован в `bogosluzheniya_rule_order_v2` (старый порядок сброшен).
   - свайп со страницы «Чти» на «Календарь» работает, но не срабатывает, когда открыто окно
     (`.modal-panel`, `.popup`); свайп внутри окон отключён — текст закрывается только крестом;
     клик по затемнению папки после свайпа её не закрывает (`window.__bgSwipe`).
   - стек открытых папок: `[__bgSt,__bgSetSt]` в `BgRulePage`, `a` = верх стека, `u(id)` кладёт/снимает.
     Закрытие вложенной папки возвращает в родительскую; действие внутри папки её больше не закрывает
     (`onDown`: `b.kind==="folder"?u(F):I(F)`).
3. **Стили** (`src/overrides.css`): `details.lent-year > summary`, защита от горизонтального люфта
   (`.rule-desk-grid{grid-template-columns:repeat(3,minmax(0,1fr))}`, `.rule-lbl{overflow-wrap:anywhere}`,
   `overflow-x:hidden` у `.rule-desk/.folder-body/.modal-body`).
4. **Тесты** (`tests/smoke.spec.mjs`): 15 тестов, все проходят; тест 14 обновлён под новый «Великий пост»,
   добавлен тест 15 «Чти»: порядок иконок, свайпы, возврат в группу, люфт.
5. **Версия 2.0.11**, коммит `8c6cf7e`, тег `v2.0.11`, релиз на GitHub, локальный APK
   `out/bogosluzhenie_2.0.11_release.apk`.
6. **Зарезервированный нижний ряд «Чти» и запрет текстовых ссылок** — [PROJECT_RULES.md](PROJECT_RULES.md),
   патч `chti-fixes.mjs`, тест 15 в `tests/smoke.spec.mjs`.
7. **Раздел «От Пасхи до Пятидесятницы» (`pascha`)** — патч `src/patches/pascha.mjs`
   + данные `src/patches/pascha-data.mjs`: календарь Пасха → Пятидесятница 2027–2030
   (свёрнут по годам, `details.lent-year`), тропарь и кондак Пасхи (офлайн),
   Часы Пасхи, Пасхальный канон Дамаскина, Пасхальные песнопения, Огласительное
   слово свт. Иоанна Златоуста, пояснения о молитвенном правиле и о пасхальных днях.
8. **Раздел «Октоих» (`oktoih`)** — патч `src/patches/oktoih.mjs` + данные
   `src/patches/oktoih-data.mjs`: 8 иконок `ok-g1`…`ok-g8`, тропарь и кондак
   воскресные каждого гласа встроены офлайн (без ссылок).
9. **Тесты:** 17/17 (`tests/smoke.spec.mjs`, добавлены тесты 16 и 17 для `pascha`/`oktoih`).

---

## Что не завершено / известные проблемы

1. Разделы `pascha` и `oktoih` реализованы и вошли в версию 2.0.12 (тег `v2.0.12`
   запускает GitHub Release APK workflow).
2. Часть текстов (Часы Пасхи, Пасхальный канон, песнопения, Огласительное слово,
   а также великопостные каноны и молитвы) грузятся с azbyka.ru онлайн — офлайн-версий
   нет. Офлайн доступны: тропарь/кондак Пасхи, 8 гласов Октоиха, пояснения и календари.
3. Календарь поста и календарь Пасха → Пятидесятница охватывают 2027–2030; после 2030
   даты нужно расширять.
5. Известные мелочи/открытые вопросы к пользователю:
   - в блоке «Литургии поста» есть примечание, что отдельной Литургии Григория Богослова нет
     (Литургия Преждеосвящённых Даров связана с Григорием Двоесловом) — пользователь это не подтверждал;
   - формулировка «Григорий Богослов» в задаче пользователя, вероятно, означает именно это — уточнить;
   - после переименования ключа localStorage старый пользовательский порядок иконок сброшен — это ожидаемо.
6. **НЕ запускать `out/lent/make-patch.mjs`** — это старый генератор `velikiy-post.mjs` (версия до правок:
   с тремя удалёнными иконками и несвёрнутым календарём). Редактировать `src/patches/velikiy-post.mjs` напрямую.
   Файлы в `out/` в git не попадают (`.gitignore`: `out/`) — это локальные черновики.

---

## Следующий этап (конкретные задачи)

### Задача A. Раздел «От Пасхи до Пятидесятницы» (ID папки — `pascha`) — ВЫПОЛНЕНО
Реализовано в `src/patches/pascha.mjs`. Ниже исходный план для справки:
- папка `pascha` в `BgRuleTop` (вставить после `velikiy-post`), `kind:"folder"`, `lbl:"От Пасхи до Пятидесятницы"`,
  иконка (inline SVG 44×44, палитра как у остальных: `#fdf6e3`, `#c9a227`, `#c47b2a`, `#5a6aa8`, `#f0b429`);
- содержимое (источники на azbyka.ru, проверены HTTP 200):
  - **Часы Святой Пасхи** — `https://azbyka.ru/chasy-pasxalnye` (путь для `am`: `/chasy-pasxalnye`);
  - **Пасхальный канон Иоанна Дамаскина** — `https://azbyka.ru/molitvoslov/pasxalnyj-kanon-tvorenie-ioanna-damaskina.html`
    (путь для `am`: `/molitvoslov/pasxalnyj-kanon-tvorenie-ioanna-damaskina.html`);
  - также стоит поискать на azbyka (проверять код 200 через `curl -s -o /dev/null -L -A "Mozilla/5.0" -w "%{http_code}"`):
    пасхальные стихиры, «Христос воскресе» (тропарь), канон Пятидесятницы, молитвы на Светлой седмице,
    Троицкая родительская суббота, Вознесение (40-й день), Троица (50-й день);
  - календарь «Пасха → Пятидесятница» на 2027–2030 (даты Пасхи: 2027 — 02.05, 2028 — 16.04, 2029 — 08.04,
    2030 — 28.04; Вознесение = Пасха +39, Троица = Пасха +49) — по аналогии с `VP_CALENDAR`
    (сворачивать по годам через `details/summary`, как сделано для поста);
  - пояснения (HTML-блоки, как `VP_LITURGII`): например, о Светлой седмице, о посте перед Причастием
    в пасхальные дни, об особенностях богослужений.
- Чтобы добавить раздел, в патче нужно (см. `velikiy-post.mjs`, функция `apply`):
  1. вставить объект папки в массив `BgRuleTop` (патч парсит его как JSON: `findArray` + `JSON.parse`);
  2. добавить id папки в ветку обработчика кликов `I` (в `velikiy-post.mjs` это вставка
     `b==="velikiy-post"||b==="vp-kanon"?u(b):` после `b==="settings"?i():`);
  3. тексты-пояснения — через `r(title, HTML, null)` (ветка в `I`), молитвы — через `am`/`jm` и `v(b)`;
  4. при необходимости — новый поиск открытой папки (сейчас в `velikiy-post.mjs` он расширен на 2 уровня:
     `BgRuleTop.reduce((acc,b)=>acc.concat(...(b.items||[]).map(x=>x.items||[])),[])` — для 3-го уровня нужно ещё расширение);
  5. зарегистрировать патч в `src/patches/index.mjs` (порядок важен; после `chti-fixes`), с `markers`;
  6. добавить стили в `src/overrides.css`, если нужны новые классы;
  7. добавить smoke-тест в `tests/smoke.spec.mjs` (по образцу теста 14).
- Полезные места в бандле (искать в `web/assets/index-NAV82.js`, после сборки):
  - `const BgRuleTop=[…]` — данные разделов; `const BgRuleDefaultOrder=[…]` — порядок;
  - `function BgRulePage({data:e,…` — состояние `[__bgSt,__bgSetSt]`, обработчик `I=b=>{…}`,
    рендер содержимого папки `(y.items||[]).map(b=>o.jsx(BgRuleIcon,{…onDown:(A,F,G)=>{…b.kind==="folder"?u(F):I(F)}}…))`;
  - `am` — объект путей azbyka (id → путь), `jm` — массив `[id, заголовок]` для `BgPrayerModal`;
  - `function fm(e)` — загрузка и парсинг страницы azbyka (`.article-single-content`/`.entry-content`),
    `Dd(e)` — загрузка HTML через прокси/воркер.

### Задача B. Раздел «Октоих» (ID папки — `oktoih`) — ВЫПОЛНЕНО
Реализовано в `src/patches/oktoih.mjs`: 8 иконок-текстов с офлайн-тропарём
и кондаком каждого гласа (в `BgPrayersLocal` под путями из `am`, так как `fm()`
получает путь, а не ID). Исходный план:
- Папка `oktoih` в `BgRuleTop` (вставить после `pascha`), `lbl:"Октоих"`.
- Содержимое: 1–8 гласы. Входная точка на azbyka: `https://azbyka.ru/otechnik/Oktihh` (HTTP 200) —
  найти там страницы/разделы по гласам (или использовать `am`-пути для молитв по гласам, если найдутся).
- Структура: либо 8 иконок-текстов (каждая — `r(title, html, null)` или `v(kind)`), либо вложенные папки.
  Учесть, что при 3 уровнях вложенности нужно расширить поиск открытой папки (см. п. 4 выше).

### Задача C. После реализации
1. `node tools/build_assets.mjs` — пересборка бандла в `web/` и `apk_decoded/assets/public/`.
2. `npm run verify:web` — проверка ссылок/целостности.
3. `npm test` — Playwright smoke (15 тестов + новые).
4. Поднять версию: `node tools/bump_version.mjs 2.0.12 --notes "…"`.
5. Пересобрать бандл ещё раз (bump меняет `APP_VERSION`/SW), `node tools/build_assets.mjs`.
6. Собрать локальный APK: `node out/lent/build-apk.mjs 2.0.12` (см. ниже).
7. Коммит и push — **только по явному разрешению пользователя**; тег и релиз — тоже по разрешению
   (пуш тега `v*` запускает GitHub Release APK workflow).

---

## Как запустить / протестировать

Все команды — из корня `D:\AI\bogosluzhenie-segodna` (в bash на Windows).

```bash
# 1. Собрать бандл (src/baseline + src/patches → web/ и apk_decoded/assets/public/)
node tools/build_assets.mjs
#    Если патч «промахнулся» по маркеру — сборка падает с ошибкой [patch] <name>.
#    Если нужно обновить baseline после проверки: node tools/build_assets.mjs --update-baseline
#    (CI проверяет: build_assets должен давать тот же результат, что закоммичен — git diff --quiet)

# 2. Проверить веб-версию (ссылки, файлы, версия)
npm run verify:web

# 3. Smoke-тесты Playwright (нужен установленный Chrome; сервер поднимается сам на 127.0.0.1:3100)
npm test
#    Отдельный тест: npx playwright test -g "«Чти»"
#    Вручную поднять сервер: npm start  (node tools/server.js, PORT=3100)
#    Конфиг: playwright.config.mjs (baseURL http://127.0.0.1:3100, channel chrome, serviceWorkers: 'block')

# 4. Поднять версию
node tools/bump_version.mjs 2.0.12 --notes "Что нового"
#    Обновляет version.json, web/version.json, package.json, AndroidManifest.xml (versionCode+1),
#    apktool.yml, APP_VERSION в бандлах, VERSION в sw.js, ?v= в index.html.

# 5. Локальная сборка подписанного APK (Windows)
node out/lent/build-apk.mjs 2.0.12
#    → out/bogosluzhenie_2.0.12_release.apk
#    Скрипт читает keystore-credentials.txt (KEYSTORE, ALIAS, KSPASS) и НЕ выводит пароль.
#    Требуются SDK и JDK: скрипт сам задаёт
#      SDK=C:\Users\75BD~1\AppData\Local\Android\Sdk
#      JAVA_HOME=C:\Users\75BD~1\AppData\Local\Programs\jdk21\jdk-21.0.13.1+2
#    Альтернатива вручную: cmd //c build_apk.cmd apk_decoded 2.0.12 (с заданными SDK/JAVA_HOME/KSPASS/ALIAS).

# 6. Публикация (только с разрешения пользователя)
git add -A && git commit -m "…" && git push origin main
git tag -a v2.0.12 -m "…" && git push origin v2.0.12   # запускает .github/workflows/release.yml
```

Проверка APK после сборки (что внутри лежит свежий бандл):

```bash
grep -c "NAV82_CHTI_FIXES" apk_decoded/assets/public/assets/index-NAV82.js
grep -o 'APP_VERSION="[0-9.]*"' apk_decoded/assets/public/assets/index-NAV82.js | head -1
```

Проверка результата релиза/CI (без токена, публичный API):

```bash
curl -s -A "Mozilla/5.0" "https://api.github.com/repos/sposob-coder/bogosluzhenie-segodnya/actions/runs?per_page=3"
curl -s -A "Mozilla/5.0" "https://api.github.com/repos/sposob-coder/bogosluzhenie-segodnya/releases/tags/v2.0.12"
```

---

## Важные технические детали (чтобы не наступить на грабли)

- **Архитектура сборки.** `src/baseline/index-NAV82.js|css` — вендорский бандл. Патчи в `src/patches/*.mjs`
  экспортируют `apply(js)` (строка → строка), идемпотентны и регистрируются в `src/patches/index.mjs`
  массивом `patches` (порядок важен; у каждого — `markers`, строки, которые обязаны быть в бандле после
  применения; при промахе сборка падает). Стили — `src/overrides.css`, вклеиваются после маркера
  `/*NAV82_OVERRIDES*/`. `tools/build_assets.mjs` пишет результат в `web/assets/` и `apk_decoded/assets/public/assets/`.
- **CI** (`.github/workflows/ci.yml`): `npm ci` → `node tools/build_assets.mjs` → `git diff --quiet` (сборка
  должна совпадать с закоммиченной) → `npm run verify:web` → `npm test`.
- **Pages** (`.github/workflows/pages.yml`): при пуше в `main` изменений в `web/**` деплоит веб-версию.
- **Release APK** (`.github/workflows/release.yml`): пуш тега `v*` или `workflow_dispatch` с версией;
  собирает APK на windows-latest с секретами `KEYSTORE_BASE64` и `KEYSTORE_PASS`, публикует релиз
  с ассетами `bogosluzhenie_segodnya.apk` (стабильное имя для QR-ссылки `/releases/latest/download/…`),
  `bogosluzhenie_segodnya_v<ver>.apk`, `INSTRUKCIYA.md`.
- **Офлайн-тексты молитв.** `BgPrayerModal` вызывает `fm(am[e])`, поэтому `fm()` получает
  **путь** на азбуке, а не ID значка. Офлайн-текст в `BgPrayersLocal` надо класть под ключём
  `am[id]` (при необходимости с уникальным якорем `#...`, чтобы разные значки не конфликтовали).
  Ключи `BgPrayersLocal` вида `"morning"` из вендорского бандла так и не используются.
- **Адреса Октоиха.** `https://azbyka.ru/otechnik/Oktihh` редиректит на `/otechnik/`,
  `/bogosluzhenie/1/oktihh/` даёт 404. Рабочий источник тропарей и кондаков 8 гласов:
  `https://azbyka.ru/molitvoslov/tropari-i-kondaki-voskresnye-vosmi-glasov.html`.
- **Секреты.** `release-keystore.jks`, `keystore-credentials.txt`, `*.jks` — в `.gitignore`. Не коммитить,
  не выводить пароль/токены в лог и в ответы. Токен Netlify лежит в `%APPDATA%\netlify\Config\config.json` — не цитировать.
- **Git-мутации** (commit/push/tag/reset/rebase) — только по явному разрешению пользователя.
- **Общение** — по-русски; рассуждения тоже по-русски. Имена файлов и аргументы команд не переводить.
- **Типичные грабли:**
  - `node -e` с русским текстом в командной строке может ломаться по кодировке — писать скрипты в файлы (`out/*.mjs`) и запускать их;
  - `curl` без `-L` и `-A "Mozilla/5.0"` даёт 301/неверные ответы;
  - `cmd //c "out\\build_2010.cmd"` — для путей с обратными слэшами нужны двойные кавычки;
  - `java` не в PATH у bash — `out/lent/build-apk.mjs` добавляет JDK в PATH сам;
  - в Playwright `page.$$eval` не работает с `NodeList` без `[...]` — в тесте 15 использован `page.evaluate` с `[...document.querySelectorAll(...)]`;
  - свайп в Playwright: `mouse.down/move/up` (Pointer Events); для теста на «Календарь» старт справа
    (x ≈ 900 при viewport 1200×900) и движение влево, иначе срабатывает ветка «слева → направо»;
  - в тестах папка закрывается крестом `.folder-panel .popup-close`, у модалок текста —
    `.modal-panel .popup-close` (их может быть две: папка и модалка; брать `.last()`).
- **Полезные черновики (в `out/`, не в git):** `out/lent/NOTES.md` (подробные заметки по «Великому посту»
  и правкам «Чти», даты, факты, находки), `out/lent/check-chti.mjs` (Playwright-проверка правок «Чти»),
  `out/lent/check-ui2.mjs` (проверка раздела «Великий пост»), `out/lent/build-apk.mjs` (сборка APK),
  `out/lent/gen-calendar.mjs` (генератор календаря поста), `out/lent/make-patch.mjs` (устаревший генератор —
  не запускать).
- **Где искать в бандле:** `web/assets/index-NAV82.js` (минифицирован, одна строка). Полезные якоря:
  `const BgRuleTop=[`, `const BgRuleDefaultOrder=`, `function BgRulePage({`, `function BgRuleIcon({`,
  `function BgPrayerModal({kind:e`, `am={` (пути azbyka), `jm` (заголовки), `function fm(`, `function Dd(`,
  свайп-обработчик в `tv()` (`touchstart`/`touchend`, `window.__bgSwipe`), `className:"modal-panel`,
  `className:"content-panel`, `className:"folder-panel`.
