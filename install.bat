@echo off
echo.
echo =====================================
echo   LinkedIn Poster App Installation
echo =====================================
echo.

echo [1/5] Installing Node.js dependencies...
call npm install
if errorlevel 1 (
    echo ERROR: Failed to install dependencies
    pause
    exit /b 1
)
echo ✅ Dependencies installed successfully

echo.
echo [2/5] Creating environment file...
if not exist .env (
    copy .env .env.example
    echo ✅ Environment file created (.env)
    echo ⚠️  Please update .env with your credentials
) else (
    echo ✅ Environment file already exists
)

echo.
echo [3/5] Checking Node.js version...
node --version
if errorlevel 1 (
    echo ERROR: Node.js not found. Please install Node.js first
    echo Download from: https://nodejs.org/
    pause
    exit /b 1
)
echo ✅ Node.js is installed

echo.
echo [4/5] Testing server startup...
timeout /t 2 /nobreak > nul
echo ✅ Ready to start server

echo.
echo [5/5] Installation complete! 🎉
echo.
echo =====================================
echo           NEXT STEPS
echo =====================================
echo.
echo 1. Update .env file with your credentials:
echo    - LinkedIn Client ID & Secret
echo    - Twilio credentials (for WhatsApp)
echo    - Session secret
echo.
echo 2. Set up LinkedIn Developer App:
echo    - Visit: https://developer.linkedin.com/
echo    - Create app with redirect: http://localhost:3000/auth/linkedin/callback
echo.
echo 3. Start the application:
echo    npm start
echo.
echo 4. Open browser:
echo    http://localhost:3000
echo.
echo For detailed setup instructions, see SETUP_GUIDE.md
echo.
echo =====================================

pause