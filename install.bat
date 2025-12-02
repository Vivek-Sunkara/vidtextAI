@echo off
echo ============================================
echo VidText AI - Installation Script
echo ============================================
echo.

echo [1/4] Installing Backend Dependencies...
cd backend
call npm install
if %errorlevel% neq 0 (
    echo ERROR: Backend npm install failed!
    pause
    exit /b 1
)
echo Backend dependencies installed successfully!
echo.

echo [2/4] Installing Frontend Dependencies...
cd ..\frontend
call npm install
if %errorlevel% neq 0 (
    echo ERROR: Frontend npm install failed!
    pause
    exit /b 1
)
echo Frontend dependencies installed successfully!
echo.

echo [3/4] Installing Python Dependencies...
cd ..\backend\python
pip install -r requirements.txt
if %errorlevel% neq 0 (
    echo WARNING: Python dependencies installation had issues.
    echo You may need to install them manually.
    echo Run: pip install -r backend\python\requirements.txt
    pause
)
echo Python dependencies installed!
echo.

echo [4/4] Setting up configuration files...
cd ..\..
if not exist "backend\.env" (
    copy "backend\.env.example" "backend\.env"
    echo Created backend\.env file
)
if not exist "frontend\.env" (
    copy "frontend\.env.example" "frontend\.env"
    echo Created frontend\.env file
)
echo.

echo ============================================
echo Installation Complete!
echo ============================================
echo.
echo IMPORTANT: Please edit backend\.env and add your MongoDB connection string!
echo.
echo To start the application:
echo   1. Open TWO command prompts
echo   2. In first prompt: cd backend ^&^& npm start
echo   3. In second prompt: cd frontend ^&^& npm start
echo   4. Open browser to http://localhost:3000
echo.
echo Press any key to exit...
pause > nul
