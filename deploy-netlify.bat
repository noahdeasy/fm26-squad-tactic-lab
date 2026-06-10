@echo off
powershell -ExecutionPolicy Bypass -File "%~dp0deploy-netlify.ps1" -Prod

