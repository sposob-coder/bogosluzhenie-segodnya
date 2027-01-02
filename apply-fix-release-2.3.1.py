# -*- coding: utf-8 -*-
# apply-fix-release-2.3.1.py — возврат build_apk.cmd (02.01.2027)
#
# Релизный workflow (Release APK) вызывает 'cmd /c build_apk.cmd apk_decoded <версия>'
# на шаге «Build signed APK». При чистке репозитория в 2.3.1 файл был удалён
# по ошибке — сборка APK падала. Скрипт возвращает файл (точная копия из
# коммита 0b7c4ef) и поправляет описания в README.md и HANDOFF.md.
#
# Все шаги идемпотентны: повторный запуск ничего не ломает.
#
# Порядок после запуска:
#   git add -A
#   git commit -m "fix: вернуть build_apk.cmd — его вызывает релизный workflow"
#   git push
#   git tag -f v2.3.1
#   git push -f origin v2.3.1

import io
import json
import os
import sys

ROOT = os.getcwd()


def read(p):
    with io.open(os.path.join(ROOT, p), "rb") as f:
        return f.read().decode("utf-8")


def write(p, t):
    with io.open(os.path.join(ROOT, p), "wb") as f:
        f.write(t.encode("utf-8"))


def rep(path, label, old, new):
    s = read(path)
    if old in s:
        write(path, s.replace(old, new, 1))
        print("ок: %s" % label)
    else:
        print("ок: %s: уже обновлено" % label)


BUILD_APK = json.loads("\"@echo off\\nrem ============================================================\\nrem  \u0421\u0431\u043e\u0440\u043a\u0430 \u0438 \u043f\u043e\u0434\u043f\u0438\u0441\u044c \u043d\u043e\u0432\u043e\u0439 \u0432\u0435\u0440\u0441\u0438\u0438 APK \\\"\u0411\u043e\u0433\u043e\u0441\u043b\u0443\u0436\u0435\u043d\u0438\u0435 \u0441\u0435\u0433\u043e\u0434\u043d\u044f\\\"\\nrem  \u0418\u0441\u043f\u043e\u043b\u044c\u0437\u043e\u0432\u0430\u043d\u0438\u0435: build_apk.cmd <\u043f\u0430\u043f\u043a\u0430_\u0440\u0430\u0437\u043e\u0431\u0440\u0430\u043d\u043d\u044b\u0445_\u0440\u0435\u0441\u0443\u0440\u0441\u043e\u0432> <\u0432\u0435\u0440\u0441\u0438\u044f>\\nrem  \u041f\u0440\u0438\u043c\u0435\u0440: build_apk.cmd apk_decoded 1.1\\nrem ============================================================\\nsetlocal\\nset \\\"ROOT=%~dp0\\\"\\nif not defined SDK set \\\"SDK=D:\\\\Android\\\\Sdk\\\"\\nset \\\"BT=%SDK%\\\\build-tools\\\\36.0.0\\\"\\nif not defined JAVA_HOME set \\\"JAVA_HOME=C:\\\\Program Files\\\\Eclipse Adoptium\\\\jdk-17.0.21.10002-hotspot\\\"\\nif not defined KS set \\\"KS=%ROOT%release-keystore.jks\\\"\\nif not defined ALIAS set \\\"ALIAS=release\\\"\\n\\nrem \u041f\u0430\u0440\u043e\u043b\u044c \u043a\u043b\u044e\u0447\u0430 \u041d\u0415 \u0445\u0440\u0430\u043d\u0438\u0442\u0441\u044f \u0432 \u0440\u0435\u043f\u043e\u0437\u0438\u0442\u043e\u0440\u0438\u0438. \u0417\u0430\u0434\u0430\u0439\u0442\u0435 \u0435\u0433\u043e \u043f\u0435\u0440\u0435\u043c\u0435\u043d\u043d\u043e\u0439 \u043e\u043a\u0440\u0443\u0436\u0435\u043d\u0438\u044f\\nrem KSPASS (\u0438\u043b\u0438 \u0432 keystore-info.txt, \u043a\u043e\u0442\u043e\u0440\u044b\u0439 \u0432 .gitignore) \u043f\u0435\u0440\u0435\u0434 \u0437\u0430\u043f\u0443\u0441\u043a\u043e\u043c.\\nif not defined KSPASS (\\n  echo \u041e\u0428\u0418\u0411\u041a\u0410: \u043d\u0435 \u0437\u0430\u0434\u0430\u043d \u043f\u0430\u0440\u043e\u043b\u044c \u043a\u043b\u044e\u0447\u0430.\\n  echo \u0417\u0430\u0434\u0430\u0439\u0442\u0435 \u043f\u0435\u0440\u0435\u043c\u0435\u043d\u043d\u0443\u044e \u043e\u043a\u0440\u0443\u0436\u0435\u043d\u0438\u044f KSPASS, \u043d\u0430\u043f\u0440\u0438\u043c\u0435\u0440:\\n  echo    set KSPASS=\u0432\u0430\u0448_\u043f\u0430\u0440\u043e\u043b\u044c\\n  echo \u0438 \u0437\u0430\u043f\u0443\u0441\u0442\u0438\u0442\u0435 \u0441\u0431\u043e\u0440\u043a\u0443 \u0441\u043d\u043e\u0432\u0430.\\n  exit /b 1\\n)\\n\\nset \\\"SRC=%~1\\\"\\nset \\\"VER=%~2\\\"\\nif \\\"%SRC%\\\"==\\\"\\\" set \\\"SRC=apk_decoded\\\"\\nif \\\"%VER%\\\"==\\\"\\\" (\\n  echo \u041e\u0428\u0418\u0411\u041a\u0410: \u043d\u0435 \u0443\u043a\u0430\u0437\u0430\u043d\u0430 \u0432\u0435\u0440\u0441\u0438\u044f.\\n  echo \u0418\u0441\u043f\u043e\u043b\u044c\u0437\u043e\u0432\u0430\u043d\u0438\u0435: build_apk.cmd apk_decoded 1.9.4\\n  exit /b 1\\n)\\n\\nset \\\"OUT_DIR=%ROOT%out\\\"\\nif not exist \\\"%OUT_DIR%\\\" mkdir \\\"%OUT_DIR%\\\"\\nset \\\"UNSIGNED=%OUT_DIR%\\\\bogosluzhenie_%VER%_unsigned.apk\\\"\\nset \\\"ALIGNED=%OUT_DIR%\\\\bogosluzhenie_%VER%_aligned.apk\\\"\\nset \\\"SIGNED=%OUT_DIR%\\\\bogosluzhenie_%VER%_release.apk\\\"\\n\\necho [1/4] \u0421\u0431\u043e\u0440\u043a\u0430 APK \u0438\u0437 \\\"%SRC%\\\" ...\\njava -jar \\\"%~dp0apktool.jar\\\" b \\\"%SRC%\\\" -o \\\"%UNSIGNED%\\\"\\nif errorlevel 1 (echo \u041e\u0428\u0418\u0411\u041a\u0410 \u0441\u0431\u043e\u0440\u043a\u0438 & exit /b 1)\\n\\necho [2/4] Zipalign ...\\n\\\"%BT%\\\\zipalign.exe\\\" -f 4 \\\"%UNSIGNED%\\\" \\\"%ALIGNED%\\\"\\nif errorlevel 1 (echo \u041e\u0428\u0418\u0411\u041a\u0410 zipalign & exit /b 1)\\n\\necho [3/4] \u041f\u043e\u0434\u043f\u0438\u0441\u044c release-\u043a\u043b\u044e\u0447\u043e\u043c ...\\ncall \\\"%BT%\\\\apksigner.bat\\\" sign --ks \\\"%KS%\\\" --ks-key-alias \\\"%ALIAS%\\\" --ks-pass pass:%KSPASS% --key-pass pass:%KSPASS% --v1-signing-enabled true --v2-signing-enabled true --v3-signing-enabled true --out \\\"%SIGNED%\\\" \\\"%ALIGNED%\\\"\\nif errorlevel 1 (echo \u041e\u0428\u0418\u0411\u041a\u0410 \u043f\u043e\u0434\u043f\u0438\u0441\u0438 & exit /b 1)\\n\\necho [4/4] \u041f\u0440\u043e\u0432\u0435\u0440\u043a\u0430 \u043f\u043e\u0434\u043f\u0438\u0441\u0438 ...\\ncall \\\"%BT%\\\\apksigner.bat\\\" verify --print-certs \\\"%SIGNED%\\\"\\necho.\\necho \u0413\u041e\u0422\u041e\u0412\u041e: %SIGNED%\\nendlocal\\n\"")


def step_buildapk():
    p = os.path.join(ROOT, "build_apk.cmd")
    if os.path.isfile(p):
        try:
            s = read("build_apk.cmd")
        except Exception:
            s = None
        if s == BUILD_APK:
            print("ок: build_apk.cmd: уже на месте")
            return
        print("[i] build_apk.cmd существует с другим содержимым — перезаписываю")
    write("build_apk.cmd", BUILD_APK)
    print("ок: build_apk.cmd восстановлен (копия из коммита 0b7c4ef)")


def step_docs():
    handoff_old = "\n".join([
        "   bogosluzhenie-2.1.0-changes.tar.gz, INSTRUKCIYA-2.1.0.md, build_apk.cmd и старый",
        "   деплой-пакет layero-web/ (прод обновляется напрямую из репозитория).",
    ])
    handoff_new = "\n".join([
        "   bogosluzhenie-2.1.0-changes.tar.gz, INSTRUKCIYA-2.1.0.md и старый",
        "   деплой-пакет layero-web/ (прод обновляется напрямую из репозитория).",
        "   build_apk.cmd возвращён: его вызывает релизный workflow (Release APK).",
    ])
    rep("HANDOFF.md", "HANDOFF: build_apk.cmd возвращён", handoff_old, handoff_new)
    rep("README.md", "README: строка build_apk.cmd в структуре",
        "├── version.json                 — манифест обновлений (читает приложение)",
        "├── build_apk.cmd                — сборка, zipalign и подпись APK (нужен релизному workflow)\n├── version.json                 — манифест обновлений (читает приложение)")
    readme_old = "\n".join([
        "(`.github/workflows/release.yml`) — сборка, подпись и публикация в Releases.",
        "Локальная сборка не используется.",
    ])
    readme_new = "\n".join([
        "(`.github/workflows/release.yml`), который вызывает `build_apk.cmd`, а пароль",
        "ключа получает из секрета `KEYSTORE_PASS`. Локальная сборка не используется.",
    ])
    rep("README.md", "README: описание сборки APK", readme_old, readme_new)


def main():
    step_buildapk()
    step_docs()
    print("Готово. Дальше: git add -A")


if __name__ == "__main__":
    main()
