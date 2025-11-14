@echo off
echo Starting LinkedIn Poster App...
echo.
echo Server will start on http://localhost:3000
echo Press Ctrl+C to stop the server
echo.

:: Check if .env exists
if not exist .env (
    echo ⚠️  WARNING: .env file not found
    echo Please copy .env.example to .env and configure your credentials
    echo.
    pause
    exit /b 1
)

:: Start the server
npm start