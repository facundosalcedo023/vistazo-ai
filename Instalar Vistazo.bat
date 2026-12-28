@echo off
chcp 65001 >nul
title Instalar Vistazo AI
cd /d "%~dp0"
if not exist "programa\instalar.ps1" (
  echo.
  echo  Primero descomprimi el archivo ZIP: clic derecho, "Extraer todo".
  echo  Despues abri "Instalar Vistazo" desde la carpeta extraida.
  echo.
  pause
  exit /b 1
)
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "programa\instalar.ps1" %*
if errorlevel 1 pause
