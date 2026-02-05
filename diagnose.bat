@echo off
echo ================================================
echo Landopsis - npm run dev Diagnostic Script
echo ================================================
echo.

echo [Step 1/5] Checking Node.js and npm versions...
node --version
npm --version
echo.

echo [Step 2/5] Running npm run dev to capture error...
echo Output will be saved to dev_error.log
npm run dev > dev_error.log 2>&1
timeout /t 10 /nobreak
echo.

echo [Step 3/5] Checking if dependencies are installed...
if not exist "node_modules" (
    echo ERROR: node_modules not found in root!
    echo Running: npm install
    npm install
) else (
    echo OK: node_modules exists in root
)
echo.

echo [Step 4/5] Checking mobile app dependencies...
cd apps\mobile
if not exist "node_modules" (
    echo ERROR: node_modules not found in mobile app!
    echo Running: npm install
    npm install
) else (
    echo OK: node_modules exists in mobile app
)
cd ..\..
echo.

echo [Step 5/5] Checking service dependencies...
for /d %%S in (services\*) do (
    echo Checking %%S...
    cd %%S
    if not exist "node_modules" (
        echo   ERROR: node_modules not found!
        echo   Running: npm install
        npm install
    ) else (
        echo   OK: node_modules exists
    )
    cd ..\..
)
echo.

echo ================================================
echo Diagnostic Complete
echo ================================================
echo.
echo Please check dev_error.log for the error message
echo.
pause
