@echo off
setlocal EnableDelayedExpansion

REM Determine project root (directory of this script)
set "PROJECT_ROOT=%~dp0"
cd /d "%PROJECT_ROOT%" || (
    echo Failed to change directory to project root: "%PROJECT_ROOT%"
    pause
    exit /b 1
)

REM Frontend directory
set "FRONTEND_DIR=frontend"
if not exist "%FRONTEND_DIR%\package.json" (
    echo Could not find frontend/package.json. Is the project structure correct?
    pause
    exit /b 1
)

cd "%FRONTEND_DIR%" || (
    echo Failed to change directory to frontend folder.
    pause
    exit /b 1
)

REM Install dependencies if node_modules missing
if not exist "node_modules" (
    echo node_modules not found. Installing dependencies...
    call npm install || (
        echo npm install failed.
        pause
        exit /b 1
    )
)

echo Launching Next.js dev server on http://localhost:3000 ...
call npm run dev

