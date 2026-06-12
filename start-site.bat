@echo off
cd /d "%~dp0"
echo Starting Squad Tactic Lab at http://127.0.0.1:4173/index.html?v=consumer-flow-2
echo Keep this window open while testing the website.
powershell -ExecutionPolicy Bypass -NoExit -File "%~dp0start-site.ps1"
