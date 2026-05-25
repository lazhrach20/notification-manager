import { teardownTestDatabase } from './test-db.setup';

export default async function globalTeardown() {
  await teardownTestDatabase();
}
