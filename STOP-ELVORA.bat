@echo off
title ELVORA stop
echo Closing the ELVORA server window...
taskkill /FI "WINDOWTITLE eq ELVORA server (do not close)*" /T /F >nul 2>nul
echo Done.
timeout /t 3 >nul
