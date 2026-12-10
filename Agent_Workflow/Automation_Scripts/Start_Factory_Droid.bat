@echo off
TITLE Factory Droid CLI - E:\YT (Midnight Cel)
COLOR 0B

REM Navigate to Factory Droid repository
cd /d "E:\YT\04_GitHub_and_Skills\factory_droid"

REM Automated check mode for CI and test verification
if "%~1"=="--check" goto CHECK_MODE
if "%~1"=="check" goto CHECK_MODE
if "%~1"=="--version" goto VER_MODE
if "%~1"=="-v" goto VER_MODE

echo ==============================================================================
echo                 FACTORY DROID AI CODING AGENT - E:\YT STUDIO
echo ==============================================================================
echo  Repo Path : E:\YT\04_GitHub_and_Skills\factory_droid
echo  Workspace : E:\YT
echo ==============================================================================
echo.

echo Checking Droid CLI environment...
set "DROID_BIN="
where droid >nul 2>&1 && set "DROID_BIN=droid"
if not defined DROID_BIN if exist "E:\Hermes\node\droid.ps1" set "DROID_BIN=powershell -NoProfile -ExecutionPolicy Bypass -File E:\Hermes\node\droid.ps1"
if not defined DROID_BIN (
    echo [ERROR] Droid CLI is not detected on PATH or E:\Hermes\node\droid.ps1.
    echo Please ensure @factory/cli or Hermes node is in your system PATH.
    pause
    exit /b 1
)

for /f "tokens=*" %%v in ('%DROID_BIN% --version 2^>nul') do set DROID_VER=%%v
echo [OK] Detected Factory Droid CLI version: %DROID_VER%
echo.

REM If command line arguments were passed, forward them directly to droid
if not "%~1"=="" (
    echo Executing: %DROID_BIN% %*
    call %DROID_BIN% %*
    exit /b %ERRORLEVEL%
)

:MENU
echo ------------------------------------------------------------------------------
echo Select an option:
echo   [1] Launch Interactive Droid CLI in factory_droid repo
echo   [2] Launch Interactive Droid CLI in E:\YT workspace root
echo   [3] Run Droid Diagnostics (droid doctor)
echo   [4] Manage MCP Servers (droid mcp list)
echo   [5] Display CLI Help (droid --help)
echo   [6] Exit
echo ------------------------------------------------------------------------------
set /p CHOICE="Enter choice [1-6] (default: 1): "

if "%CHOICE%"=="" set CHOICE=1
if "%CHOICE%"=="1" (
    echo Starting Interactive Droid in factory_droid...
    call %DROID_BIN%
    goto END
)
if "%CHOICE%"=="2" (
    echo Starting Interactive Droid in E:\YT root...
    cd /d "E:\YT"
    call %DROID_BIN%
    goto END
)
if "%CHOICE%"=="3" (
    echo Running Droid Doctor diagnostics...
    call %DROID_BIN% doctor
    goto END
)
if "%CHOICE%"=="4" (
    echo Checking MCP Servers...
    call %DROID_BIN% mcp list
    goto END
)
if "%CHOICE%"=="5" (
    call %DROID_BIN% --help
    goto END
)
if "%CHOICE%"=="6" (
    echo Exiting.
    exit /b 0
)

echo Invalid choice. Starting default interactive session...
call %DROID_BIN%
goto END

:CHECK_MODE
echo ==============================================================================
echo FACTORY DROID EMPIRICAL VERIFICATION - E:\YT
echo ==============================================================================
cd /d "E:\YT\04_GitHub_and_Skills\factory_droid"
echo [1] Checking repository presence:
git rev-parse --is-inside-work-tree || exit /b 1
echo [2] Checking current commit:
git log -1 --oneline || exit /b 1
echo [3] Checking CLI version:
set "DROID_BIN="
where droid >nul 2>&1 && set "DROID_BIN=droid"
if not defined DROID_BIN if exist "E:\Hermes\node\droid.ps1" set "DROID_BIN=powershell -NoProfile -ExecutionPolicy Bypass -File E:\Hermes\node\droid.ps1"
if not defined DROID_BIN (echo [FAIL] Droid CLI missing & exit /b 1)
call %DROID_BIN% --version || exit /b 1
echo [SUCCESS] Factory Droid verified successfully.
exit /b 0

:VER_MODE
set "DROID_BIN="
where droid >nul 2>&1 && set "DROID_BIN=droid"
if not defined DROID_BIN if exist "E:\Hermes\node\droid.ps1" set "DROID_BIN=powershell -NoProfile -ExecutionPolicy Bypass -File E:\Hermes\node\droid.ps1"
if not defined DROID_BIN exit /b 1
call %DROID_BIN% --version
exit /b %ERRORLEVEL%

:END
echo.
echo ==============================================================================
echo Session completed.
pause
