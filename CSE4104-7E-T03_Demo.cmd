@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>nul || goto missing
where npm >nul 2>nul || goto missing
if not exist "backend\node_modules\express\package.json" (
  call npm ci --prefix backend --no-audit --no-fund || goto failed
)
if not exist "frontend\dist\index.html" (
  if not exist "frontend\node_modules\vite\package.json" (
    call npm ci --prefix frontend --no-audit --no-fund || goto failed
  )
  call npm run build --prefix frontend || goto failed
)
echo Register a test account. Demo data clears when this window closes.
node backend\test\local-api.cjs
if errorlevel 1 goto failed
exit /b 0
:missing
echo Install Node.js with npm first.
:failed
echo See docs\SETUP.md for setup instructions.
pause
exit /b 1
