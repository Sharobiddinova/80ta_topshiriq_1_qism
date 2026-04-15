@echo off
cd /d "%~dp0"
start "" cmd /k "node 2_task2_server.cjs"
timeout /t 2 >nul
start "" "http://127.0.0.1:5500/2_connect_localhost_metamask.html"
echo Task 2 sahifasi ochildi. Agar brauzer ochilmasa, URL ni qo'lda oching:
echo http://127.0.0.1:5500/2_connect_localhost_metamask.html
