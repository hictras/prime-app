import { createClient, type Client } from '@libsql/client';

const globalForDb = globalThis as typeof globalThis & {
  __tursoClient?: Client;
};

function createTursoClient(): Client {
  const url = process.env.TURSO_DATABASE_URL?.trim() || 'file:local.db';
  const authToken = process.env.TURSO_AUTH_TOKEN?.trim();

  return createClient({
    url,
    ...(authToken ? { authToken } : {}),
  });
}

export const db: Client =
  globalForDb.__tursoClient ?? (globalForDb.__tursoClient = createTursoClient());