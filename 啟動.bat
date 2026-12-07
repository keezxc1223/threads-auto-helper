@echo off
cd /d "%~dp0"
title 脆自動助手

if not exist "launcher.py" goto :notextracted

set "PY="
call :try python
if not defined PY call :try py -3
if not defined PY call :findinstalled
if not defined PY goto :install
goto :run

:install
echo.
echo 這台電腦還沒有安裝 Python（需要 3.10 以上），現在自動安裝 Python 3.13，約 1～3 分鐘…
echo.
where winget >nul 2>&1 || goto :manual
call winget install -e --id Python.Python.3.13 --scope user --accept-package-agreements --accept-source-agreements
call :findinstalled
if not defined PY call winget install -e --id Python.Python.3.13 --accept-package-agreements --accept-source-agreements
if not defined PY call :findinstalled
if not defined PY goto :manual
echo.
echo Python 安裝完成
echo.

:run
%PY% launcher.py
if errorlevel 1 pause
exit /b

:try
%* -c "import sys;sys.exit(sys.version_info<(3,10))" >nul 2>&1 && set "PY=%*"
exit /b

:findinstalled
for %%V in (313 312 311 310) do if not defined PY call :try "%LOCALAPPDATA%\Programs\Python\Python%%V\python.exe"
for %%V in (313 312 311 310) do if not defined PY call :try "%ProgramFiles%\Python%%V\python.exe"
exit /b

:manual
echo.
echo 無法自動安裝 Python。請在開啟的網頁下載安裝 Python 3.13，
echo 安裝畫面第一頁記得勾選「Add python.exe to PATH」，裝好後再點一次「啟動.bat」。
start "" https://www.python.org/downloads/
echo.
pause
exit /b

:notextracted
echo.
echo 找不到 launcher.py。請先把壓縮檔「全部解壓縮」，再到解壓出來的資料夾裡點「啟動.bat」。
echo.
pause
exit /b
