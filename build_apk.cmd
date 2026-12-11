@echo off
rem ============================================================
rem  Сборка и подпись новой версии APK "Богослужение сегодня"
rem  Использование: build_apk.cmd <папка_разобранных_ресурсов> <версия>
rem  Пример: build_apk.cmd apk_decoded 1.1
rem ============================================================
setlocal
set "ROOT=%~dp0"
if not defined SDK set "SDK=D:\Android\Sdk"
set "BT=%SDK%\build-tools\36.0.0"
if not defined JAVA_HOME set "JAVA_HOME=C:\Program Files\Eclipse Adoptium\jdk-17.0.21.10002-hotspot"
if not defined KS set "KS=%ROOT%release-keystore.jks"
if not defined ALIAS set "ALIAS=release"

rem Пароль ключа НЕ хранится в репозитории. Задайте его переменной окружения
rem KSPASS (или в keystore-info.txt, который в .gitignore) перед запуском.
if not defined KSPASS (
  echo ОШИБКА: не задан пароль ключа.
  echo Задайте переменную окружения KSPASS, например:
  echo    set KSPASS=ваш_пароль
  echo и запустите сборку снова.
  exit /b 1
)

set "SRC=%~1"
set "VER=%~2"
if "%SRC%"=="" set "SRC=apk_decoded"
if "%VER%"=="" (
  echo ОШИБКА: не указана версия.
  echo Использование: build_apk.cmd apk_decoded 1.9.4
  exit /b 1
)

set "OUT_DIR=%ROOT%out"
if not exist "%OUT_DIR%" mkdir "%OUT_DIR%"
set "UNSIGNED=%OUT_DIR%\bogosluzhenie_%VER%_unsigned.apk"
set "ALIGNED=%OUT_DIR%\bogosluzhenie_%VER%_aligned.apk"
set "SIGNED=%OUT_DIR%\bogosluzhenie_%VER%_release.apk"

echo [1/4] Сборка APK из "%SRC%" ...
java -jar "%~dp0apktool.jar" b "%SRC%" -o "%UNSIGNED%"
if errorlevel 1 (echo ОШИБКА сборки & exit /b 1)

echo [2/4] Zipalign ...
"%BT%\zipalign.exe" -f 4 "%UNSIGNED%" "%ALIGNED%"
if errorlevel 1 (echo ОШИБКА zipalign & exit /b 1)

echo [3/4] Подпись release-ключом ...
call "%BT%\apksigner.bat" sign --ks "%KS%" --ks-key-alias "%ALIAS%" --ks-pass pass:%KSPASS% --key-pass pass:%KSPASS% --v1-signing-enabled true --v2-signing-enabled true --v3-signing-enabled true --out "%SIGNED%" "%ALIGNED%"
if errorlevel 1 (echo ОШИБКА подписи & exit /b 1)

echo [4/4] Проверка подписи ...
call "%BT%\apksigner.bat" verify --print-certs "%SIGNED%"
echo.
echo ГОТОВО: %SIGNED%
endlocal
