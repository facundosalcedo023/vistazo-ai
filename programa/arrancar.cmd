@echo off
cd /d "%~dp0"
set DENO_NO_UPDATE_CHECK=1
:abrir
"%~dp0..\Videos\tools\deno\deno.exe" run -A --no-config --no-lock "%~dp0servidor.mjs"
if %errorlevel%==75 goto abrir
