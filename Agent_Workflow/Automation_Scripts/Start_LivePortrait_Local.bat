@echo off
TITLE LivePortrait - Local Web UI
COLOR 0A

echo ==============================================================================
echo          STARTING LIVEPORTRAIT (ANIME CHARACTER ANIMATION ENGINE)
echo ==============================================================================
echo.
echo Mode: Local CPU Inference
echo URL : http://127.0.0.1:8890
echo.
echo Please wait while the neural models load into memory...
echo ==============================================================================
echo.

if not exist "E:\YT\04_GitHub_and_Skills\AI_Animation_Pipelines\LivePortrait" (
    echo [ERROR] LivePortrait directory not found under E:\YT\04_GitHub_and_Skills\AI_Animation_Pipelines\LivePortrait
    exit /b 1
)
cd /d "E:\YT\04_GitHub_and_Skills\AI_Animation_Pipelines\LivePortrait"

python app.py --flag-force-cpu --no-flag-use-half-precision --server-port 8890 --server-name 127.0.0.1

pause

