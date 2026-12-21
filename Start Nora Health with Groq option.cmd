@echo off
py -3 --version >nul 2>&1
if not errorlevel 1 (
  py -3 "%~dp0start.py" --allow-groq
  if errorlevel 1 pause
  exit /b
)
python --version >nul 2>&1
if not errorlevel 1 (
  python "%~dp0start.py" --allow-groq
  if errorlevel 1 pause
  exit /b
)
echo Nora Health needs Python 3. Install Python, then open this file again.
pause
