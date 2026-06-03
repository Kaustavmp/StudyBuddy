@echo off
REM Start StudyBuddyAI backend and frontend together, then open the browser.
cd /d "%~dp0"
start "StudyBuddy Backend" cmd /k "cd /d "%~dp0backend" && npm run dev"
timeout /t 2 >nul
start "StudyBuddy Frontend" cmd /k "cd /d "%~dp0frontend" && node dev-server.js"
timeout /t 3 >nul
start "" "http://localhost:5173"
exit /b 0
