@echo off
title ELVORA launcher
cd /d "%~dp0"
echo ==============================================
echo   ELVORA - starting the website
echo   (MongoDB must already be running)
echo ==============================================

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed. Install it from https://nodejs.org and try again.
  pause
  exit /b 1
)

if not exist "backend\.env" (
  if exist "backend\.env.example" copy "backend\.env.example" "backend\.env" >nul
)

if not exist "backend\node_modules" (
  echo First time only: installing backend files, please wait...
  pushd backend
  call npm install
  popd
)

if not exist "frontend\dist\index.html" (
  echo First time only: building the website, please wait...
  if not exist "frontend\node_modules" (
    pushd frontend
    call npm install
    popd
  )
  pushd frontend
  call npm run build
  popd
)

echo Starting the server in a new window. Keep that window open while you show the website.
start "ELVORA server (do not close)" /d "%~dp0backend" cmd /k node server.js

echo Waiting for the server...
timeout /t 7 /nobreak >nul
start "" http://localhost:5000
echo.
echo Website opened: http://localhost:5000
echo You can close this window now.
timeout /t 5 >nul
