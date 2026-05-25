# Поднимает PostgreSQL в Docker, ждёт healthcheck, применяет миграции и seed.
# Запуск из корня репозитория: .\scripts\dev-setup.ps1

$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $PSScriptRoot
Set-Location $Root

if (-not (Test-Path ".env")) {
    Copy-Item ".env.example" ".env"
    Write-Host "Created .env from .env.example"
}

Write-Host "Starting PostgreSQL (docker-compose.dev.yml)..."
docker compose -f docker-compose.dev.yml up -d --wait

Write-Host "Prisma generate + migrate + seed..."
npm run db:generate
npm run db:migrate
npm run db:seed

Write-Host ""
Write-Host "Ready. Start API on host:"
Write-Host "  npm run start:dev"
Write-Host ""
Write-Host "API: http://localhost:3000/api"
