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
| Версия | 1.9.3 (versionCode 12) |
| Min SDK | 24 (Android 7.0) |
| Target SDK | 36 (Android 16) |
| Фреймворк | Capacitor 5.x |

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

Сборка APK (Windows, нужны JDK 17 и Android SDK build-tools 36):

```cmd
build_apk.cmd apk_decoded 1.9.3
```

Готовый файл: `out/bogosluzhenie_1.9.3_release.apk`.

## Как менять интерфейс

Правки не вносятся в минифицированный бандл вручную. Порядок такой:

1. CSS — в `src/overrides.css`.
2. JS — новый идемпотентный патч в `src/patches/` (и регистрация в `index.mjs`).
3. `node tools/build_assets.mjs` — соберёт `web/` и `apk_decoded/assets/public/`.
4. `npm test` — проверка шапки, подвала, панели закладок, группы иконок.

`src/baseline/` — последний собранный vendor-бандл. Когда появится полноценный
исходный React/Vite-проект, baseline и патчи заменяются обычной сборкой Vite.

## Версии и релиз

```bash
node tools/bump_version.mjs 1.9.3 --notes "Что нового"
```

Скрипт обновляет `version.json`, `AndroidManifest.xml`, `apktool.yml`,
`APP_VERSION` в бандлах и `VERSION` в service worker. Повторный запуск с той же
версией не увеличивает `versionCode`.

Релиз автоматизирован: пуш тега `v1.9.3` запускает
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

## Обновление внутри приложения

`version.json` читается с `raw.githubusercontent.com/.../main/version.json`.
Если версия на сервере выше `APP_VERSION`, в приложении появляется баннер
«Доступна версия …». Баннер закрывается и запоминается в `localStorage`.

## Безопасность

`release-keystore.jks` и `keystore-info.txt` **не должны** попадать в публичный
репозиторий: потеря ключа делает невозможным обновление приложения. Пароль
в `build_apk.cmd` можно переопределить переменными окружения `KS` и `KSPASS`.

## Лицензия

Уточняется.
