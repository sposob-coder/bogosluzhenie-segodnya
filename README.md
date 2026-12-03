# Богослужение сегодня — Android APK

Мобильное приложение на базе **Capacitor** (гибридное WebView).  
Тексты богослужений на каждый день: вечерня, утреня, часы, литургия.  
Экспорт в DOCX и PDF.

## Информация

| Параметр        | Значение              |
|-----------------|-----------------------|
| Пакет           | `org.azbyka.worships` |
| Версия          | 1.0                   |
| Min SDK         | 24 (Android 7.0)      |
| Target SDK      | 36 (Android 16)       |
| Фреймворк       | Capacitor 5.x         |
| Плагин          | filesystem, share     |

## Структура

```
├── bogosluzhenie_segodnya.apk     — исходный APK (6.2 МБ)
├── apk_decoded/                   — декомпилированный APK (apktool)
│   ├── AndroidManifest.xml        — манифест (редактировать версию здесь)
│   ├── apktool.yml                — метаданные apktool
│   ├── assets/public/             — веб-приложение (React/Vite)
│   ├── res/                       — ресурсы (mipmap, drawable, layout)
│   └── smali*/                    — декомпилированный Java-код
├── build_apk.cmd                  — сборка + подпись + zipalign
├── release-keystore.jks           — 🔒 СЕКРЕТ! Не публиковать!
└── keystore-info.txt              — 🔒 СЕКРЕТ! Не публиковать!
```

## Изменение версии

1. `AndroidManifest.xml` → атрибут `android:versionCode`, `android:versionName`
2. `apktool.yml` → `versionInfo.versionCode`, `versionInfo.versionName`
3. Запустить: `build_apk.cmd apk_decoded 1.1`

## Среда разработки

- **Node.js** v26.14.0 LTS (npm 11.21.3)
- **Java** 17 (Eclipse Adoptium)
- **Android SDK** (build-tools 36, platform-tools, platforms;android-36)
- **Apktool** 2.10.0
- **Git** 2.56.1 (Portable)
- **GitHub CLI** 2.106.0

## ⚠️ Безопасность

Файлы `release-keystore.jks` и `keystore-info.txt` **не должны** попасть в публичный репозиторий — в них хранится ключ подписи приложения. Потеря ключа делает невозможным обновление приложения.

## Лицензия

Уточняется.
