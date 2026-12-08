@echo off
rem Pokrece aplikaciju za telefon preko tunela (radi s bilo koje mreze).
rem Dvoklik na ovaj fajl; u Expo Go skeniraj QR kod ili upisi exp:// adresu koja se ispise.
set "PATH=C:\Program Files\nodejs;%APPDATA%\npm;%LOCALAPPDATA%\Programs\MinGit\cmd;%PATH%"
cd /d "%~dp0app"
npm.cmd run phone
pause
