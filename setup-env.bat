@echo off
REM ============================================================
REM IQ/EQ Chatbot - Interactive Environment Setup
REM ============================================================

setlocal enabledelayedexpansion

echo.
echo ======================================================
echo   IQ/EQ Assessment Chatbot - Environment Setup
echo ======================================================
echo.

REM Check if .env exists
if exist "chatbot-backend\.env" (
    echo [OK] .env file found
    echo.
    echo Current .env content:
    echo ------
    type "chatbot-backend\.env"
    echo ------
    echo.
) else (
    echo [!] .env file not found - creating template
    echo Creating: chatbot-backend\.env
)

echo.
echo ======================================================
echo   STEP 1: MongoDB Connection
echo ======================================================
echo.
echo You have TWO options:
echo.
echo [A] MongoDB Atlas (Cloud - Recommended)
echo    1. Visit: https://www.mongodb.com/cloud/atlas
echo    2. Create free account and cluster
echo    3. Create user: username 'chatbot'
echo    4. Get connection string from Connect menu
echo    5. It looks like: mongodb+srv://chatbot:PASSWORD@...
echo.
echo [B] MongoDB Local
echo    1. Install from: https://www.mongodb.com/try/download/community
echo    2. Start service: net start MongoDB (as Administrator)
echo    3. Use: mongodb://localhost:27017/chatbot
echo.
set /p MONGO_CHOICE="Choose A or B (default is A): "
if "%MONGO_CHOICE%"=="" set MONGO_CHOICE=A

if /i "%MONGO_CHOICE%"=="A" (
    echo.
    set /p MONGODB_URI="Paste your MongoDB Atlas connection string: "
) else (
    echo Using local MongoDB...
    set MONGODB_URI=mongodb://localhost:27017/chatbot
)

echo.
echo ======================================================
echo   STEP 2: Groq API Key
echo ======================================================
echo.
echo 1. Visit: https://console.groq.com
echo 2. Create account (free)
echo 3. Go to API Keys
echo 4. Click "Create New API Key"
echo 5. Copy the key (should start with 'gsk_')
echo.
set /p GROQ_API_KEY="Paste your Groq API key: "

echo.
echo ======================================================
echo   STEP 3: JWT Secret
echo ======================================================
echo.
echo Generate a random string (min 16 characters)
echo Examples:
echo   - MySecureKey2026@#$%RandomString
echo   - SuperSecret123!@#$%%YourKey123
echo.
set /p JWT_SECRET="Enter your JWT secret (or press Enter for auto-generated): "

if "%JWT_SECRET%"=="" (
    echo Generating random secret...
    for /f %%A in ('powershell -Command "[A-Za-z0-9]|Get-Random -Count 32|Join-String"') do set JWT_SECRET=%%A
)

echo.
echo ======================================================
echo   STEP 4: Port Selection
echo ======================================================
echo.
echo Which port should the server use?
echo Default: 5000
echo.
set /p PORT="Enter port (default 5000): "
if "%PORT%"=="" set PORT=5000

echo.
echo ======================================================
echo   Creating .env file...
echo ======================================================
echo.

(
    echo MONGODB_URI=%MONGODB_URI%
    echo JWT_SECRET=%JWT_SECRET%
    echo GROQ_API_KEY=%GROQ_API_KEY%
    echo PORT=%PORT%
) > "chatbot-backend\.env"

echo [OK] .env file created successfully!
echo.
echo File location: chatbot-backend\.env
echo.
echo ======================================================
echo   Configuration Summary
echo ======================================================
echo.
echo Database: MongoDB %if "%MONGO_CHOICE%"=="A" (Atlas) else (Local)%
echo JWT Secret: %JWT_SECRET:~0,10%...
echo Groq API: %GROQ_API_KEY:~0,10%...
echo Port: %PORT%
echo.
echo ======================================================
echo   Next Steps
echo ======================================================
echo.
echo 1. Start MongoDB service (if using local)
echo    net start MongoDB
echo.
echo 2. Start the backend server
echo    cd chatbot-backend
echo    npm install
echo    npm run dev
echo.
echo 3. In another terminal, start frontend
echo    cd chatbot-frontend
echo    npm start
echo.
echo 4. Open browser to http://localhost:3000
echo.
echo ======================================================
echo.

pause
