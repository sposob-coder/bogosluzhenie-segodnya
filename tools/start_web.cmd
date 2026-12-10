@echo off
rem ============================================================
rem  Запуск веб-версии "Богослужение сегодня" + публичная HTTPS-ссылка
rem  Ссылка живёт, пока открыто это окно (и работает локальный сервер).
rem  Требует: Node.js и ssh (входит в Windows 10/11).
rem ============================================================
setlocal
cd /d "%~dp0.."

echo [1/2] Запуск локального сервера (порт 3000) ...
start "bogosluzhenie-server" cmd /c "node tools\server.js"

timeout /t 3 /nobreak >nul

echo [2/2] Поднятие публичного туннеля Serveo ...
echo.
echo Ссылка появится ниже (вида https://....serveousercontent.com).
echo Откройте её на телефоне в браузере и добавьте на главный экран.
echo Закройте это окно, чтобы остановить.
echo.
ssh -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null -o ServerAliveInterval=30 -R 80:localhost:3000 serveo.net

endlocal
