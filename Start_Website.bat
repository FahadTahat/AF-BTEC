@echo off
echo ============================================
echo      AF BTEC CENTRAL PROJECT MANAGER
echo ============================================
echo.
echo [1/3] Stopping any running servers...
taskkill /IM node.exe /F 2>nul
echo Done.
echo.
echo [2/3] Starting Manager Server (manager.js)...
start "AF BTEC Manager" cmd /k "node manager.js"
echo.
echo [3/3] Waiting for server to initialize...
timeout /t 5 >nul

echo.
echo Opening Dashboard in your browser...
start "" "http://localhost:3000"

echo.
echo ============================================
echo      SYSTEM ONLINE - READY TO USE
echo ============================================
echo You can minimize this window, but DO NOT close the 'AF BTEC Manager' window.
pause
