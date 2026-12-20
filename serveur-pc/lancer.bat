@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo Lancement du recepteur Compta...
node recepteur.js
pause
