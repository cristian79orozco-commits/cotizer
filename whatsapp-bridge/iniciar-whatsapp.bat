@echo off
title MechFlow WhatsApp Bridge (Sin Docker)
cd /d "%~dp0"
if not exist node_modules (
  echo Instalando dependencias por primera vez...
  call npm install
)
echo Iniciando puente WhatsApp en http://localhost:8080 ...
node server.mjs
pause

