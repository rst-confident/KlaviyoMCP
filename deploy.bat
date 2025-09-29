@echo off
REM Klaviyo MCP Server - Quick Deploy Script for Windows
REM This script helps deploy the server on a new machine

echo.
echo ====================================
echo Klaviyo MCP Server - Quick Deploy
echo ====================================
echo.

REM Check if .env exists
if exist ".env" (
    echo [OK] .env file found
) else (
    echo [INFO] Creating .env file from template...
    copy .env.example .env >nul
    echo.
    echo [WARNING] IMPORTANT: You need to add your Klaviyo API key to .env
    echo.
    set /p api_key="Enter your Klaviyo API key (or press Enter to edit .env manually later): "

    if not "!api_key!"=="" (
        powershell -Command "(Get-Content .env) -replace 'your_klaviyo_api_key_here', '%api_key%' | Set-Content .env"
        echo [OK] API key added to .env
    ) else (
        echo [WARNING] Please edit .env and add your KLAVIYO_API_KEY before continuing
        echo.
        pause
    )
)

echo.
echo [INFO] Checking Docker...

REM Check if Docker is installed
docker --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Docker is not installed
    echo Please install Docker Desktop from: https://docs.docker.com/desktop/install/windows-install/
    pause
    exit /b 1
)

REM Check if Docker Compose is installed
docker-compose --version >nul 2>&1
if %errorlevel% neq 0 (
    docker compose version >nul 2>&1
    if %errorlevel% neq 0 (
        echo [ERROR] Docker Compose is not installed
        echo Please install Docker Compose
        pause
        exit /b 1
    )
)

echo [OK] Docker is ready
echo.

REM Check if port 3000 is available
netstat -ano | findstr :3000 | findstr LISTENING >nul 2>&1
if %errorlevel% equ 0 (
    echo [WARNING] Port 3000 is already in use
    echo.
    set /p new_port="Would you like to use a different port? (default: 3001): "
    if "!new_port!"=="" set new_port=3001

    powershell -Command "(Get-Content .env) -replace 'PORT=3000', 'PORT=%new_port%' | Set-Content .env"
    echo [OK] Port changed to %new_port% in .env
    set PORT=%new_port%
) else (
    set PORT=3000
)

echo.
echo [INFO] Starting Docker containers...
echo.

REM Start with Docker Compose
docker-compose up -d
if %errorlevel% neq 0 (
    docker compose up -d
)

echo.
echo [INFO] Waiting for server to start...
timeout /t 5 /nobreak >nul

REM Health check
echo.
echo [INFO] Running health check...
curl -sf http://localhost:%PORT%/health >nul 2>&1
if %errorlevel% equ 0 (
    echo.
    echo [SUCCESS] Server is running!
    echo.
    echo Server Details:
    echo    - Health check:  http://localhost:%PORT%/health
    echo    - MCP endpoint:  http://localhost:%PORT%/mcp
    echo    - Server info:   http://localhost:%PORT%/
    echo.
    echo For n8n integration:
    echo    Endpoint: localhost:%PORT%/mcp
    echo    Transport: HTTP Streamable
    echo.
    echo Next steps:
    echo    - See N8N_INTEGRATION.md for n8n setup
    echo    - View logs: docker-compose logs -f
    echo    - Stop server: docker-compose down
    echo.
) else (
    echo.
    echo [WARNING] Health check failed
    echo.
    echo Troubleshooting:
    echo    - Check logs: docker-compose logs -f
    echo    - Verify .env has valid KLAVIYO_API_KEY
    echo    - Check Docker: docker ps
    echo.
)

pause