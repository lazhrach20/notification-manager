#!/usr/bin/env bash
# Поднимает PostgreSQL в Docker, ждёт healthcheck, применяет миграции и seed.
set -euo pipefail
cd "$(dirname "$0")/.."

if [[ ! -f .env ]]; then
  cp .env.example .env
  echo "Created .env from .env.example"
fi

echo "Starting PostgreSQL (docker-compose.dev.yml)..."
docker compose -f docker-compose.dev.yml up -d --wait

echo "Prisma generate + migrate + seed..."
npm run db:generate
npm run db:migrate
npm run db:seed

echo ""
echo "Ready. Start API on host:"
echo "  npm run start:dev"
echo ""
echo "API: http://localhost:3000/api"
