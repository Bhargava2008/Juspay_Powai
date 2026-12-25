@echo off
title Preview - way to Juspay
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is needed. Get it from https://nodejs.org and start this again.
  pause
  exit /b 1
)
node preview.mjs
pause
