@echo off
title Put the site online with Vercel
cd /d "%~dp0site"
where npx >nul 2>nul
if errorlevel 1 (
  echo Node.js is needed. Get it from https://nodejs.org and start this again.
  pause
  exit /b 1
)
echo Vercel will open your browser so that you can sign in yourself.
echo Then press Enter for every question.
echo.
call npx --yes vercel@latest deploy --prod
echo.
echo The address above that starts with https:// is your site.
pause
