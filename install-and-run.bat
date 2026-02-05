@echo off
echo ================================================
echo Landopsis - Complete Build and Run
echo ================================================
echo.

echo [1/4] Installing all dependencies...
npm install
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: npm install failed!
    pause
    exit /b 1
)

echo.
echo [2/4] Building shared packages first...
echo Building @landopsis/constants...
cd shared\constants
call npm run build
cd ..\..

echo Building @landopsis/types...
cd shared\types
call npm run build
cd ..\..

echo Building @landopsis/security...
cd shared\security
call npm run build
cd ..\..

echo.
echo [3/4] Building all services...
npm run build
if %ERRORLEVEL% NEQ 0 (
    echo WARNING: Some services may have build errors
    echo Continuing to dev mode anyway...
)

echo.
echo [4/4] Starting all development servers...
echo.
echo Services will run on:
echo - Mobile App: Port 8082
echo - Auth Service: Port 3001
echo - User Service: Port 3002
echo - Search Service: Port 3003
echo - Booking Service: Port 3004
echo - Payment Service: Port 3005
echo - Wallet Service: Port 3006
echo - Subscription Service: Port 3007
echo - Notification Service: Port 3008
echo - Concierge Service: Port 3009
echo.
echo Press Ctrl+C to stop all services.
echo.

npm run dev
