@echo off
echo Building BTEC Portal...
cd btec_command_verbs_portal
call npm run build
if %errorlevel% neq 0 exit /b %errorlevel%
cd ..

echo Building AI Checker...
cd ai_plagiarism_checker
call npm run build
if %errorlevel% neq 0 exit /b %errorlevel%
cd ..

echo Building Image Platform...
cd image_platform_complete
call npm run build
if %errorlevel% neq 0 exit /b %errorlevel%
cd ..

echo All builds completed successfully!
pause
