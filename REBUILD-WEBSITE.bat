@echo off
title ELVORA rebuild
cd /d "%~dp0frontend"
echo Rebuilding the website (needed only after the front-end files were changed)...
call npm install
call npm run build
echo.
echo Done. Now run START-ELVORA.bat
pause
