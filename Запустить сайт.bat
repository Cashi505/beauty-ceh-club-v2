@echo off
cd /d "%~dp0"
if not exist "node_modules" (
  echo Installing dependencies...
  call npm install
  if errorlevel 1 (
    pause
    exit /b 1
  )
)
echo Starting BEAUTY CEH CLUB v2 (новый стиль) at http://localhost:5174 ...
echo Keep this window open while previewing. Close it to stop.
call npm run dev -- --open --port 5174
pause
