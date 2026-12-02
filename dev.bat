@echo off
cd /d "%~dp0"
rem Acceso directo para iniciar el servidor Vite (accesible también desde el celular en la misma red Wi-Fi)
cmd /k "npm run dev"
