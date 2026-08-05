@echo off
TITLE Push MiniPLM Full Project to GitHub
set PATH=C:\Program Files\Git\cmd;C:\Program Files\nodejs;C:\Users\dinar\Git\cmd;C:\Users\dinar\git\bin;%PATH%
cd /d "%~dp0"
echo ======================================================
echo   Pushing Entire MiniPLM Project to GitHub Repository
echo   Repo: https://github.com/dinarohithkumar25-code/new-mini-plm.git
echo ======================================================

echo [1/5] Initializing Git...
git init

echo [2/5] Staging all files in repository...
git add .

echo [3/5] Creating initial commit...
git commit -m "Initial commit: Complete MiniPLM Full-Stack Web Application"

echo [4/5] Setting main branch & adding remote...
git branch -M main
git remote remove origin 2>nul
git remote add origin https://github.com/dinarohithkumar25-code/new-mini-plm.git

echo [5/5] Pushing to GitHub main branch...
git push -u origin main

echo.
echo ======================================================
echo   Done! Check your repository at:
echo   https://github.com/dinarohithkumar25-code/new-mini-plm
echo ======================================================
pause
