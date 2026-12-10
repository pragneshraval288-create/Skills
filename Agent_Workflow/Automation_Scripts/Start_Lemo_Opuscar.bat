@echo off
TITLE Lemo-Opuscar Studio - E:\YT (Midnight Cel)
COLOR 0E

REM Navigate to Lemo-Opuscar repository
cd /d "E:\YT\04_GitHub_and_Skills\lemo-opuscar"

REM Automated check mode for CI and test verification
if "%~1"=="--check" goto CHECK_MODE
if "%~1"=="check" goto CHECK_MODE
if "%~1"=="--list" goto LIST_STYLES
if "%~1"=="list" goto LIST_STYLES
if "%~1"=="--gallery" goto LAUNCH_GALLERY
if "%~1"=="gallery" goto LAUNCH_GALLERY

:MAIN_MENU
cls
echo ==============================================================================
echo         LEMO-OPUSCAR CODE-DRIVEN FILM STUDIO - E:\YT (MIDNIGHT CEL)
echo ==============================================================================
echo  Repo Path  : E:\YT\04_GitHub_and_Skills\lemo-opuscar
echo  Engine     : Code-to-Animation (Canvas, WebGL, SVG, Python Audio, FFmpeg)
echo  Cost       : Zero-GPU Cloud Inference, 100%% Local Code Generation
echo ==============================================================================
echo.

REM Quick prerequisite audit
echo [Audit] Verifying system prerequisites:
where node >nul 2>&1 && (echo  * Node.js   : Detected) || (echo  * Node.js   : [MISSING])
where python >nul 2>&1 && (echo  * Python    : Detected) || (echo  * Python    : [MISSING])
where ffmpeg >nul 2>&1 && (echo  * FFmpeg    : Detected) || (echo  * FFmpeg    : [MISSING])
echo.

echo Available Film Styles:
powershell -NoProfile -Command "(Get-ChildItem -Path 'styles' -Directory).Count" | findstr /r "^[0-9]"
echo.

echo ------------------------------------------------------------------------------
echo Select an option:
echo   [1] List all available film styles
echo   [2] Launch Local Styleboard Visual Gallery in Browser (Port 8895)
echo   [3] Run Full Environment Diagnostic ^& Dependency Check
echo   [4] Inspect a specific film style (e.g. art-deco, ukiyoe, etc.)
echo   [5] Open Opuscar Command Prompt
echo   [6] Exit
echo ------------------------------------------------------------------------------
set /p CHOICE="Enter choice [1-6] (default: 1): "

if "%CHOICE%"=="" set CHOICE=1
if "%CHOICE%"=="1" goto LIST_STYLES_INTERACTIVE
if "%CHOICE%"=="2" goto LAUNCH_GALLERY
if "%CHOICE%"=="3" goto CHECK_MODE_INTERACTIVE
if "%CHOICE%"=="4" goto INSPECT_STYLE
if "%CHOICE%"=="5" goto SHELL
if "%CHOICE%"=="6" exit /b 0

echo Invalid choice.
pause
goto MAIN_MENU

:LIST_STYLES
echo ==============================================================================
echo AVAILABLE LEMO-OPUSCAR FILM STYLES
echo ==============================================================================
powershell -NoProfile -Command "Get-ChildItem -Path 'styles' -Directory | ForEach-Object { $_.Name }"
exit /b 0

:LIST_STYLES_INTERACTIVE
echo.
echo ==============================================================================
echo AVAILABLE LEMO-OPUSCAR FILM STYLES
echo ==============================================================================
powershell -NoProfile -Command "Get-ChildItem -Path 'styles' -Directory | ForEach-Object { $_.Name }"
echo.
pause
goto MAIN_MENU

:LAUNCH_GALLERY
echo.
echo Starting Styleboard Local HTTP Server on http://127.0.0.1:8895 ...
echo (Press Ctrl+C in this window to stop the server)
start "" "http://127.0.0.1:8895/styleboard/index.html"
python -m http.server 8895
goto MAIN_MENU

:INSPECT_STYLE
set /p STYLE_NAME="Enter style directory name (e.g. art-deco, ukiyoe, stained-glass): "
if exist "styles\%STYLE_NAME%\STYLE.md" (
    echo.
    echo ==============================================================================
    echo Style Definition: styles\%STYLE_NAME%\STYLE.md
    echo ==============================================================================
    powershell -NoProfile -Command "Get-Content -Path 'styles\%STYLE_NAME%\STYLE.md' -Head 35"
) else (
    echo [ERROR] Style '%STYLE_NAME%' not found in styles directory.
)
echo.
pause
goto MAIN_MENU

:SHELL
echo Starting command prompt with Opuscar environment in E:\YT\04_GitHub_and_Skills\lemo-opuscar...
cmd /k
goto MAIN_MENU

:CHECK_MODE_INTERACTIVE
call :CHECK_MODE
pause
goto MAIN_MENU

:CHECK_MODE
echo ==============================================================================
echo LEMO-OPUSCAR EMPIRICAL VERIFICATION - E:\YT
echo ==============================================================================
cd /d "E:\YT\04_GitHub_and_Skills\lemo-opuscar"
echo [1] Checking repository presence:
git rev-parse --is-inside-work-tree || exit /b 1
echo [2] Checking current commit:
git log -1 --oneline || exit /b 1
echo [3] Checking style catalog count:
powershell -NoProfile -Command "$c = (Get-ChildItem -Path 'styles' -Directory).Count; Write-Host ('Styles count: ' + $c); if ($c -lt 60) { exit 1 }" || exit /b 1
echo [4] Checking Git Bash (avoiding WSL bash trap):
if not exist "C:\Program Files\Git\bin\bash.exe" (
    echo [FAIL] Git Bash missing at C:\Program Files\Git\bin\bash.exe
    exit /b 1
)
echo  * Git Bash  : C:\Program Files\Git\bin\bash.exe
echo [5] Checking Node.js, modules, and Playwright chromium-headless-shell launch:
node -v || exit /b 1
node -e "import('three').then(()=>import('playwright-core')).then(async ({chromium})=>{ const b = await chromium.launch(); const v = b.version(); await b.close(); console.log('Node modules + Chromium headless launch OK:', v); }).catch(e=>{ console.error(e); process.exit(1); })" || exit /b 1
echo [6] Checking Python runtime (.venv preferred) and audio/video packages:
set "PY_CMD=python"
if exist ".venv\Scripts\python.exe" set "PY_CMD=.venv\Scripts\python.exe"
"%PY_CMD%" -c "import soundfile, soxr, fontTools, PIL, numpy, scipy; print('Python core audio & imaging packages verified:', __import__('sys').executable)" || exit /b 1
if exist ".venv\bin\python" (echo  * .venv/bin/python shim : OK) else (echo  * .venv/bin/python shim : Missing ^(run setup.sh deps under Git Bash^))
echo [7] Checking FFmpeg:
ffmpeg -version 2>&1 | findstr /i "ffmpeg version" || exit /b 1
echo [SUCCESS] Lemo-Opuscar verified successfully.
exit /b 0
