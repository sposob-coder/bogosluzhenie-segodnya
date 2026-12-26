# HANDOFF — передача проекта другому агенту

Дата: 26.12.2026. Проект: `C:\Users\ilik\Documents\GitHub\bogosluzhenie-segodnya` (Windows, Node 26, npm, Playwright + Chrome).

Приложение «Богослужение сегодня» — гибрид: `apk_decoded/` (apktool-декомпилированный Capacitor-проект)
+ `web/` (веб-версия). Оба используют один и тот же бандл `index-NAV82.js|css`, который собирается
из `src/baseline/` + патчей `src/patches/`.

---

## Текущее состояние

- Ветка `main`, синхронна с `origin/main`.
- Версия: **2.0.14** (versionCode 32, SW `v2014-nav82`), тег `v2.0.14`, релиз APK собирается GitHub Actions.
- `node tools/build_assets.mjs` → `npm run verify:web` → `npx playwright test` — проходят (**19/19**).
- **Правило из `PROJECT_RULES.md` (п. 3):** поднимать версию, коммитить, пушить и ставить тег можно сразу
  после окончания и проверки работ, без явного разрешения пользователя каждый раз. Если возникают вопросы
  или неоднозначность — спрашивать пользователя, не угадывать.

## Что сделано в 2.0.14 (запрос пользователя от 26.12.2026)

> «Сделай, чтобы слова в названиях значков переносились по правилам русского языка. Или не переносить,
> а уменьшить шрифт. Найдешь такие слова - исправь. Тропарь дня свернут, как и остальные. Календарь
> поста, октоиха, от Пасхи до..., свернут. В календаре пения октоиха укажи год окончания следующий,
> а не только дата месяц, но и год, другой уже. В Октоих по гласам добавь аудио: Тропарный, стихирный,
> на Господи воззвах».

1. **Подписи значков** (`src/overrides.css`): убраны `overflow-wrap:anywhere` и `word-break:break-word`,
   которые рвали длинные слова посередине; шрифт уменьшен с 12px до 11px, добавлено `hyphens:auto`
   (при `lang="ru"` на `<html>` — перенос по слогам в браузерах с поддержкой словаря).
   Самые длинные слова в подписях: `Богослужебные`, `Пятидесятницы`, `Пятидесятница`, `Огласительное`,
   `Последование`, `богослужения`, `Молитвенное`, `совмещенные`, `Понедельник`.
   Проверено в Chrome на 320px: переполнения нет ни в одной папке.
2. **«Тропарь дня» свёрнут** (`src/patches/chti-fixes.mjs`): убрано `BgOpenFirst` из ветки
   `b==="tropary"` — все 6 блоков `<details>` закрыты при открытии раздела (как на стартовом экране).
3. **Календари свёрнуты по годам** — уже было в 2.0.12/2.0.13 (`details.lent-year` без `open`):
   календарь поста, «Время пения Октоиха», «От Пасхи до Пятидесятницы».
4. **Год окончания в календаре Октоиха** (`src/patches/oktoih.mjs`, `OK_TIME_HTML`): даты теперь
   с годом, окончание — на следующий год: `09.05.2027 вс → 05.02.2028 сб`,
   `23.04.2028 вс → 27.01.2029 сб`, `15.04.2029 вс → 16.02.2030 сб`,
   `05.05.2030 вс → 08.02.2031 сб`. В `src/overrides.css` `.lent-date` расширен под даты с годом.
5. **Аудио Октоиха по гласам** (24 файла, ~8.1 MB):
   - `tools/fetch_oktoih_audio.mjs` — загружает по 4 хоровые партии (сопрано, альт, тенор, бас)
     с `media.azbyka.ru/audio/Molitvy-i-bogosluzhenija/shkola-tserkovnogo-penija-osmoglasie/...`
     («Школа церковного пения. Осмогласие», Издательский Совет РПЦ, хор храма Рождества Пресвятой
     Богородицы в Крылатском) и сводит их `amix` + `volume=0.30` + `alimiter=0.9` в mono 44.1 kHz 56 kbps mp3.
     Кэш партий — `out/oktoih-src/` (вне git). Номера треков зафиксированы в `OK_TRACKS`.
     Нужен `ffmpeg`: `FFMPEG`, `node_modules/ffmpeg-static/ffmpeg.exe` или `ffmpeg` в PATH.
   - Файлы `web/assets/audio/ok-g{1..8}-{tropar,stihir,vozvah}.mp3` и зеркально в
     `apk_decoded/assets/public/assets/audio/`.
   - В `src/patches/oktoih.mjs`: `OK_CHANTS`/`OK_AUDIO` → константа `BgOkAudio` в бандле;
     `BgPrayerModal` показывает три плеера над текстом тропаря и кондака:
     «Тропарный напев», «Стихирный напев», «На Господи воззвах». Стили `.ok-audio*` в `src/overrides.css`.
6. **Тесты** (`tests/smoke.spec.mjs`): 19 тестов. Обновлён тест Октоиха (проверяет 4 года свёрнутого
   календаря, даты с годом окончания, по 3 аудиофайла на каждый из 8 гласов и HTTP 200 для них,
   отсутствие `a[href]`). Добавлены тесты «Тропарь дня открывается свёрнутым» и «подписи значков
   не рвут длинные слова на 320px».

### Что было в 2.0.13 (для справки)

- «Октоих»: добавлен значок «Время пения Октоиха» (`ok-time`) с календарём 2027–2030.
- «Великий пост»: молитва Ефрема Сирина — только текст молитвы (локальный `BgPrayersLocal`,
  ключ `/molitva-efrema-sirina`), без перевода/пояснений; иконка выровнена по центру.
- Удалён пункт «Покаяния отверзи ми двери» (`vp-pokayaniya`).
- Нижний ряд «Чти» закреплён: `Настройки → Помянник → Молитвенное правило`.

---

## Как запустить / протестировать

```powershell
$env:PATH='C:\Program Files\Git\cmd;C:\Users\ilik\AppData\Local\Programs\nodejs;'+$env:PATH
node tools/build_assets.mjs
npm run verify:web
npx playwright test --reporter=line
node tools/bump_version.mjs 2.0.15    # с заполнением notes в version.json и web/version.json
node tools/fetch_oktoih_audio.mjs     # пересобрать 24 mp3 осмогласия (--dry для плана)
npm start                             # сервер на 127.0.0.1:3100
```

CI (`.github/workflows/ci.yml`): `npm ci` → `node tools/build_assets.mjs` → `git diff --quiet` →
`npm run verify:web` → `npm test`. Pages (`.github/workflows/pages.yml`) деплоит `web/**`.
Release APK (`.github/workflows/release.yml`): пуш тега `v*` или `workflow_dispatch`; собирает
подписанный APK и публикует релиз с `bogosluzhenie_segodnya.apk`, `bogosluzhenie_segodnya_v<ver>.apk`,
`INSTRUKCIYA.md`.

---

## Важные технические детали (чтобы не наступить на грабли)

- **Архитектура сборки.** `src/baseline/index-NAV82.js|css` — вендорский бандл. Патчи в
  `src/patches/*.mjs` экспортируют `apply(js)` (строка → строка), идемпотентны и регистрируются
  в `src/patches/index.mjs` массивом `patches` (порядок важен; `markers` обязаны присутствовать
  после применения, иначе сборка падает). Стили — `src/overrides.css`, вклеиваются после маркера
  `/*NAV82_OVERRIDES*/`. `tools/build_assets.mjs` пишет в `web/assets/` и `apk_decoded/assets/public/assets/`.
- **Офлайн-тексты молитв.** `BgPrayerModal` вызывает `fm(am[e])`, поэтому `fm()` получает **путь**
  на азбуке, а не ID значка. Офлайн-текст в `BgPrayersLocal` кладётся под ключом `am[id]`.
  `fm` удаляет `<p>/<li>` без церковнославянских ударений `[\u0301\u0486\u0463\u0467\u0471\u0473\u0475]`.
- **Аудио в модалке.** `BgAudioPlayer({kind})` использует `BgSingleAudio[kind]` или
  `BgAudioMeta[kind]` (`mr-NN.mp3`). Для Октоиха сделана отдельная ветка `BgOkAudio[e]` в
  `BgPrayerModal` (3 `<audio>` с подписями), чтобы не плодить 24 значка.
- **Правила проекта** — `PROJECT_RULES.md`: нижний ряд «Чти», запрет непрошеных `<a href>` в
  интерфейсе, авто-публикация после проверки и вопросы при неоднозначности.
- **Секреты.** `release-keystore.jks`, `keystore-credentials.txt`, `*.jks` — в `.gitignore`.
  Не коммитить, не выводить пароль/токены в лог и ответы.
- **Общение** — по-русски.
- **Типичные грабли:**
  - `node -e` с русским текстом в командной строке ломается по кодировке — писать скрипты в файлы;
  - `Out-File -Encoding utf8` из PowerShell в конвейере с node может удвоить кодировку —
    для чтения кириллицы пользоваться инструментом `read`;
  - `out/lent/make-patch.mjs` — устаревший генератор, **не запускать**;
  - `ffmpeg-static` установлен через `npm i --no-save`, в `package.json` не прописан —
    при необходимости задать `FFMPEG` или добавить в devDependencies;
  - `out/` вне git (`out/oktoih-src/`, `out/handoff-2012.md`, `out/oktoih-audio.log`);
  - `HANDOFF.md` обязательно сохранять в UTF-8 (в коммите 2.0.13 он был испорчен).
- **Где искать в бандле:** `web/assets/index-NAV82.js` (минифицирован, одна строка). Якоря:
  `const BgRuleTop=[`, `const BgRuleDefaultOrder=`, `function BgRulePage({`,
  `function BgRuleIcon({`, `function BgPrayerModal({kind:e`, `const BgSingleAudio=`,
  `const BgAudioMeta=`, `const BgOkAudio=`, `function BgAudioPlayer(`,
  `const OK_TIME_HTML=`, `function BgOpenFirst(`, `am={` (пути azbyka), `jm` (заголовки), `function fm(`.
