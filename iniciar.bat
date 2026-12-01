@echo off
setlocal
cd /d "%~dp0"
title Hospital HealthTech - iniciar

where node >nul 2>&1
if errorlevel 1 goto semnode

node -e "const [a,b]=process.versions.node.split('.').map(Number); process.exit(a>22||(a===22&&b>=13)?0:1)"
if errorlevel 1 goto nodevelho

if not exist "node_modules" (
  echo Instalando o site pela primeira vez, aguarde...
  call npm install
  if errorlevel 1 goto falha
)
if not exist "server\node_modules" (
  echo Instalando o back-end pela primeira vez, aguarde...
  call npm --prefix server install
  if errorlevel 1 goto falha
)

start "Back-end" /d "%~dp0server" cmd /k npm run dev
start "Site" /d "%~dp0." cmd /k npm run dev

echo.
echo Abrindo o sistema. O codigo para criar contas de medico e administrador
echo aparece na janela "Back-end" e fica guardado em server\data\staff-code.txt.
timeout /t 8 /nobreak >nul
start "" http://localhost:5173
exit /b 0

:semnode
echo Node.js nao foi encontrado.
echo Instale a versao LTS em https://nodejs.org e abra este arquivo de novo.
pause
exit /b 1

:nodevelho
echo Seu Node.js e antigo. Este sistema precisa do Node 22.13 ou mais novo.
echo Instale a versao LTS em https://nodejs.org e abra este arquivo de novo.
pause
exit /b 1

:falha
echo.
echo A instalacao falhou. Confira a conexao com a internet e tente de novo.
pause
exit /b 1
