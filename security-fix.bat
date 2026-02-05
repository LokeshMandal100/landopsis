@echo off
REM Security Fix Script for Landopsis
REM Run this after diagnosing the npm run dev issue

echo ================================================
echo Landopsis - Security Audit and Fix Script
echo ================================================
echo.

echo This script will:
echo 1. Run npm audit on all workspaces
echo 2. Apply safe fixes (no --force)
echo 3. Report any remaining vulnerabilities
echo.
pause

echo [1/11] Auditing root workspace...
npm audit
echo.
echo Applying fixes to root...
npm audit fix
echo.

echo [2/11] Auditing apps/mobile...
cd apps\mobile
npm audit
echo.
echo Applying fixes to mobile...
npm audit fix
cd ..\..
echo.

echo [3/11] Auditing auth-service...
cd services\auth-service
npm audit
npm audit fix
cd ..\..
echo.

echo [4/11] Auditing booking-service...
cd services\booking-service
npm audit
npm audit fix
cd ..\..
echo.

echo [5/11] Auditing concierge-service...
cd services\concierge-service
npm audit
npm audit fix
cd ..\..
echo.

echo [6/11] Auditing notification-service...
cd services\notification-service
npm audit
npm audit fix
cd ..\..
echo.

echo [7/11] Auditing payment-service...
cd services\payment-service
npm audit
npm audit fix
cd ..\..
echo.

echo [8/11] Auditing search-service...
cd services\search-service
npm audit
npm audit fix
cd ..\..
echo.

echo [9/11] Auditing subscription-service...
cd services\subscription-service
npm audit
npm audit fix
cd ..\..
echo.

echo [10/11] Auditing user-service...
cd services\user-service
npm audit
npm audit fix
cd ..\..
echo.

echo [11/11] Auditing wallet-service...
cd services\wallet-service
npm audit
npm audit fix
cd ..\..
echo.

echo ================================================
echo Security fixes applied
echo ================================================
echo.
echo Running final audit to check remaining vulnerabilities...
npm audit --audit-level=moderate
echo.
echo Check the output above for any remaining vulnerabilities
echo that need manual review.
echo.
pause
