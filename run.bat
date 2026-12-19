@echo off
setlocal
cd /d "%~dp0"
set "PATH=C:\xampp\php;C:\xampp\mysql\bin;%PATH%"
where php >nul 2>&1 || goto fail
where npm.cmd >nul 2>&1 || goto fail
curl.exe -fsS --max-time 3 http://127.0.0.1:5173/api/health 2>nul | findstr /c:"Vijay Buffet Stall PHP Backend" >nul && (
    if /i not "%~1"=="--no-open" start "" "http://127.0.0.1:5173/"
    exit /b 0
)
if not exist "frontend\node_modules\.bin\vite.cmd" (
    call npm.cmd ci --prefix frontend --no-audit --no-fund || goto fail
)
if defined DB_HOST if /i not "%DB_HOST%"=="127.0.0.1" if /i not "%DB_HOST%"=="localhost" goto backend
if defined DB_PORT if not "%DB_PORT%"=="3306" goto backend
php -r "exit(@fsockopen('127.0.0.1',3306) ? 0 : 1);" && goto backend
echo Starting local XAMPP MySQL...
if not exist "C:\xampp\mysql\bin\mysqld.exe" goto fail
start "Buffstall MySQL" /min /d "C:\xampp\mysql\bin" mysqld.exe --defaults-file=C:\xampp\mysql\bin\my.ini --bind-address=127.0.0.1 --console
php -r "for ($i=0;$i<20;$i++) { if (@fsockopen('127.0.0.1',3306)) exit(0); usleep(500000); } exit(1);" || goto fail
:backend
php -r "require 'backend/app/Database.php'; App\Database::connection();" || goto fail
php -r "if (@fsockopen('127.0.0.1',8000)) exit(1);" || (
    echo Port 8000 is already in use. Close the previous backend first.
    goto fail
)
start "Buffstall PHP" php -S 127.0.0.1:8000 -t backend/public backend/public/index.php
cd frontend
set "OPEN_BROWSER=--open"
if /i "%~1"=="--no-open" set "OPEN_BROWSER="
call npm.cmd run dev -- --host 127.0.0.1 %OPEN_BROWSER%
if errorlevel 1 goto fail
exit /b 0
:fail
echo Startup failed. Check PHP, MySQL, Node.js and the errors above.
pause
exit /b 1
