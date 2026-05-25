import { PostgreSqlContainer, StartedPostgreSqlContainer } from '@testcontainers/postgresql';
import { execSync } from 'child_process';
import { existsSync, readFileSync, unlinkSync, writeFileSync } from 'fs';
import { PrismaClient } from '@prisma/client';
import * as path from 'path';

const DB_URL_FILE = path.join(__dirname, '.test-db-url');

let databaseUrl: string | undefined;
let container: StartedPostgreSqlContainer | undefined;

function persistDatabaseUrl(url: string) {
  databaseUrl = url;
  process.env.DATABASE_URL = url;
  writeFileSync(DB_URL_FILE, url, 'utf8');
}

function loadPersistedDatabaseUrl(): string | undefined {
  if (databaseUrl) {
    return databaseUrl;
  }
  if (process.env.DATABASE_URL) {
    databaseUrl = process.env.DATABASE_URL;
    return databaseUrl;
  }
  if (existsSync(DB_URL_FILE)) {
    databaseUrl = readFileSync(DB_URL_FILE, 'utf8').trim();
    process.env.DATABASE_URL = databaseUrl;
    return databaseUrl;
  }
  return undefined;
}

export function getTestDatabaseUrl(): string {
  const url = loadPersistedDatabaseUrl();
  if (!url) {
    throw new Error(
      'Test database not initialized. Set DATABASE_URL (use 127.0.0.1 on Windows) or ensure Docker is available for Testcontainers.',
    );
  }
  return url;
}

export async function setupTestDatabase(): Promise<string> {
  const existing = loadPersistedDatabaseUrl();
  if (existing) {
    return existing;
  }

  if (process.env.DATABASE_URL) {
    persistDatabaseUrl(process.env.DATABASE_URL);
  } else {
    try {
      container = await new PostgreSqlContainer('postgres:16-alpine')
        .withDatabase('notification_prefs_test')
        .withUsername('postgres')
        .withPassword('postgres')
        .start();
      persistDatabaseUrl(container.getConnectionUri());
    } catch (err) {
      throw new Error(
        `Failed to start PostgreSQL via Testcontainers. Start Postgres (e.g. docker compose up db) and set DATABASE_URL to 127.0.0.1. Original: ${err}`,
      );
    }
  }

  const root = path.resolve(__dirname, '../../../..');
  const url = getTestDatabaseUrl();

  execSync('npx prisma migrate deploy', {
    cwd: root,
    env: { ...process.env, DATABASE_URL: url },
    stdio: 'inherit',
  });

  execSync('npx prisma db seed', {
    cwd: root,
    env: { ...process.env, DATABASE_URL: url },
    stdio: 'inherit',
  });

  return url;
}

export async function teardownTestDatabase() {
  if (container) {
    await container.stop();
    container = undefined;
  }
  databaseUrl = undefined;
  if (existsSync(DB_URL_FILE)) {
    unlinkSync(DB_URL_FILE);
  }
}

export async function resetUserData(userId: string) {
  const prisma = new PrismaClient({
    datasources: { db: { url: getTestDatabaseUrl() } },
  });
  try {
    await prisma.userChannelPreference.deleteMany({ where: { userId } });
    await prisma.userQuietHours.deleteMany({ where: { userId } });
    await prisma.user.deleteMany({ where: { id: userId } });
  } finally {
    await prisma.$disconnect();
  }
}
