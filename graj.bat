@echo off
rem Uruchamia gre lokalnie i otwiera ja w przegladarce. Zamkniecie tego okna wylacza gre.
title Bugaccino
cd /d "%~dp0"
if not exist node_modules call npm install
call npm run dev -- --open
pause
