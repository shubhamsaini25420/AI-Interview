# Run from project root: .\start-dev.ps1
# Opens UI at http://localhost:4200 (backend API at http://localhost:8080/api)

$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $MyInvocation.MyCommand.Path

Write-Host "Starting AI Interview Platform (dev mode)..." -ForegroundColor Cyan
Write-Host "UI:  http://localhost:4200" -ForegroundColor Green
Write-Host "API: http://localhost:8080/api" -ForegroundColor Green
Write-Host ""

$backendCmd = "cd '$root\backend'; `$env:SPRING_PROFILES_ACTIVE='dev'; mvn spring-boot:run"
$frontendCmd = "cd '$root\frontend'; npm start"

Start-Process powershell -ArgumentList "-NoExit", "-Command", $backendCmd
Start-Sleep -Seconds 2
Start-Process powershell -ArgumentList "-NoExit", "-Command", $frontendCmd

Write-Host "Started backend and frontend in separate windows." -ForegroundColor Yellow
Write-Host "If the browser did not open, go to: http://localhost:4200" -ForegroundColor Yellow
