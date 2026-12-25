# Богослужение сегодня — Android APK + веб-версия

Православное богослужение на каждый день: вечерня, утреня, часы, литургия,
чтения, тропари, молитвенное правило и молебны. Тексты можно читать, слушать
и экспортировать в DOCX/PDF.

Приложение — гибрид **Capacitor** (WebView). Веб-версия — тот же бандл
в `web/`, который при необходимости раздаётся локальным сервером или
статическим хостингом.

| Параметр | Значение |
|---|---|
| Пакет | `org.azbyka.worships` |
| Версия | 2.0.12 (versionCode 30) |
| Min SDK | 24 (Android 7.0) |
| Target SDK | 36 (Android 16) |
| Фреймворк | Capacitor 5.x |

> **Перед правками интерфейса прочитайте [PROJECT_RULES.md](PROJECT_RULES.md)** —
> закреплённый нижний ряд из трёх значков на странице «Чти» и запрет на
> непрошеные текстовые ссылки (подчёркнутый текст).

## Структура репозитория

```
├── apk_decoded/                 — декомпилированный APK (apktool)
│   ├── AndroidManifest.xml      — версия приложения
│   ├── apktool.yml
│   ├── assets/public/           — веб-приложение внутри APK
│   ├── res/                     — ресурсы Android
│   └── smali*/                  — декомпилированный код
├── web/                         — веб-версия (та же сборка)
├── src/                         — исходники правок интерфейса
│   ├── baseline/                — последний vendor-бандл (index-NAV82.*)
│   ├── patches/                 — идемпотентные патчи JS
│   └── overrides.css            — авторские стили (шапка, подвал, панель)
├── tools/                       — сборка и обслуживание
│   ├── build_assets.mjs         — собрать бандл из src/
│   ├── bump_version.mjs         — поднять версию во всех файлах
│   ├── compress_audio.mjs       — сжатие mp3/m4a
│   ├── verify_web.mjs           — проверка ссылок и файлов веб-версии
│   ├── prepare_pages.mjs        — сборка web/ для GitHub Pages (подпапка)
│   ├── server.js                — локальный сервер + прокси azbyka/radiovera
│   └── start_web.cmd            — сервер + временный HTTPS-туннель
├── tests/                       — Playwright smoke-тесты
├── .github/workflows/           — CI, релиз APK, деплой веб-версии
├── build_apk.cmd                — сборка, zipalign и подпись APK
├── version.json                 — манифест обновлений (читает приложение)
└── release-keystore.jks         — 🔒 СЕКРЕТ! Не публиковать
```

## Быстрый старт

```bash
npm install                 # только Playwright для тестов
npm start                   # http://localhost:3000
npm test                    # smoke-тесты (используют установленный Chrome)
npm run verify:web          # проверить ссылки и целостность web/
```

Сборка APK требует пароль ключа в переменной окружения — в репозитории его нет:

```cmd
set KSPASS=ваш_пароль
build_apk.cmd apk_decoded 2.0.8
```

Сборка APK (Windows, нужны JDK 17 и Android SDK build-tools 36):

```cmd
build_apk.cmd apk_decoded 2.0.8
```

Готовый файл: `out/bogosluzhenie_2.0.8_release.apk`.

## Как менять интерфейс

Правки не вносятся в минифицированный бандл вручную. Порядок такой:

1. CSS — в `src/overrides.css`.
2. JS — новый идемпотентный патч в `src/patches/` (и регистрация в `index.mjs`).
3. `node tools/build_assets.mjs` — соберёт `web/` и `apk_decoded/assets/public/`.
4. `npm test` — проверка шапки, подвала, панели закладок, группы иконок.
5. `node tools/build_assets.mjs --update-baseline` — зафиксировать результат в
   `src/baseline/`, чтобы baseline совпадал с `web/`.

У каждого патча в `src/patches/index.mjs` есть список `markers` — строк, которые
обязаны появиться в бандле. Если вендор пересобрал бандл и патч «промахнулся»,
сборка падает с понятной ошибкой, а не выпускает молча сломанный интерфейс.

`src/baseline/` — последний собранный vendor-бандл. Когда появится полноценный
исходный React/Vite-проект, baseline и патчи заменяются обычной сборкой Vite.

Сборка воспроизводима: в CSS попадает только версия, без даты и времени, поэтому
повторный запуск не создаёт diff. Это проверяет CI (`.github/workflows/ci.yml`):
он собирает бандл, сравнивает с закоммиченным, прогоняет `verify:web` и
smoke-тесты.

## Версии и релиз

```bash
node tools/bump_version.mjs 2.0.8 --notes "Что нового"
```

Скрипт обновляет `version.json`, `AndroidManifest.xml`, `apktool.yml`,
`APP_VERSION` в бандлах и `VERSION` в service worker. Повторный запуск с той же
версией не увеличивает `versionCode`.

Релиз автоматизирован: пуш тега `v2.0.8` запускает
`.github/workflows/release.yml` — сборка APK и публикация GitHub Release.
Тот же workflow можно запустить вручную (Actions → Release APK → Run
workflow), указав версию без префикса `v`; заметки берутся из `version.json`.
Для CI нужны секреты:

- `KEYSTORE_BASE64` — `release-keystore.jks` в base64;
- `KEYSTORE_PASS` — пароль ключа.

Веб-версия деплоится на GitHub Pages workflow `pages.yml` при изменениях в
`web/`. В настройках репозитория включите **Settings → Pages → Source:
GitHub Actions**. Workflow сам подставляет префикс подпапки репозитория
(`tools/prepare_pages.mjs`) и проверяет сборку локально:

```bash
node tools/prepare_pages.mjs out/site /имя-репозитория
```

Для работы загрузки текстов через прокси `azbyka.ru` используйте
Netlify/Vercel (`web/_redirects`, `web/vercel.json`) — GitHub Pages прокси не
поддерживает, поэтому на Pages доступны офлайн-тексты, библия, псалтирь и
молитвенные правила, а живые богослужения подгружаются только при наличии
прокси.

Основной адрес веб-версии — <https://bogosluzhenie.netlify.app>: там прокси
`/azbyka/*` и `/radiovera/*` работают на том же хосте, поэтому живой календарь
и богослужения грузятся без Cloudflare Worker. Деплой из папки `web/`:

```bash
npx netlify-cli deploy --prod --dir=web
```

Для деплоя из GitHub достаточно подключить репозиторий к Netlify: корневой
`netlify.toml` задаёт `base = "web"`, заголовки — `web/_headers`, прокси —
`web/_redirects`.

Лендинг (презентация приложения) — `web/landing.html`, скриншоты в `web/landing/`.
Страница установки — `web/install.html`.

## Обновление внутри приложения

`version.json` читается с `raw.githubusercontent.com/.../main/version.json`.
Если версия на сервере выше `APP_VERSION`, в приложении появляется баннер
«Доступна версия …». Баннер закрывается и запоминается в `localStorage`.

## Безопасность

`release-keystore.jks` и `keystore-info.txt` **не должны** попадать в публичный
репозиторий: потеря ключа делает невозможным обновление приложения.

Пароль ключа в репозитории не хранится. `build_apk.cmd` берёт его из переменной
окружения `KSPASS` и без неё отказывается собирать. В CI пароль приходит из
секрета `KEYSTORE_PASS`. Путь к хранилищу можно переопределить переменной `KS`.

> Если пароль когда-либо попадал в коммит, его нужно считать скомпрометированным:
> смените пароль (`keytool -storepasswd` / `keytool -keypasswd`) и обновите
> секреты репозитория. Сам ключ при этом менять нельзя — иначе Android не
> установит обновление поверх предыдущей версии.

Готовый APK не хранится в репозитории: он публикуется в Releases. Файл
`bogosluzhenie_segodnya.apk` в корне — устаревшая сборка, её лучше удалить,
чтобы никто не скачал старую версию.

## Лицензия

Код — **MIT** (см. `LICENSE`): сборка, патчи, инструменты, Android-обвязка.

Тексты богослужений, аудио, Библия и иконография лицензией **не покрываются**:
права принадлежат azbyka.ru, radiovera.ru и авторам переводов. Подробности и
что это значит на практике — в `NOTICE.md`.
