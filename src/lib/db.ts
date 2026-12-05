import fs from "node:fs";
import path from "node:path";
import Database from "libsql";

const globalForDb = globalThis as unknown as { __smashDb?: SmashDb };

type Row = Record<string, unknown>;
type LibsqlDatabase = InstanceType<typeof Database>;

function stripMetadata<T>(row: T): T {
  if (row && typeof row === "object") {
    const copy = { ...(row as Row) };
    delete copy._metadata;
    return copy as T;
  }
  return row;
}

function normalizeRows<T>(rows: T[]): T[] {
  return rows.map((row) => stripMetadata(row));
}

/**
 * Small synchronous facade so the app can use the same query style
 * for local SQLite and remote Turso/libSQL.
 */
function createFacade(database: LibsqlDatabase) {
  return {
    prepare(sql: string) {
      const statement = database.prepare(sql);
      return {
        get: (...args: unknown[]) => stripMetadata(statement.get(...args)),
        all: (...args: unknown[]) => normalizeRows(statement.all(...args) as unknown[]),
        run: (...args: unknown[]) => statement.run(...args),
      };
    },
    exec(sql: string) {
      database.exec(sql);
    },
    transaction<T>(fn: () => T): T {
      return database.transaction(fn)();
    },
    close() {
      database.close();
    },
  };
}

export type SmashDb = ReturnType<typeof createFacade>;

function createDb(): SmashDb {
  const remoteUrl = process.env.TURSO_DATABASE_URL;
  const isVercel = Boolean(process.env.VERCEL);
  const isBuildPhase = process.env.NEXT_PHASE === "phase-production-build";

  let database: LibsqlDatabase;

  if (remoteUrl) {
    database = new Database(remoteUrl, {
      authToken: process.env.TURSO_AUTH_TOKEN,
    } as unknown as ConstructorParameters<typeof Database>[1]);
  } else {
    if (isVercel) {
      throw new Error(
        "TURSO_DATABASE_URL belum diset. Vercel tidak bisa memakai file SQLite lokal; hubungkan database Turso atau isi env TURSO_DATABASE_URL + TURSO_AUTH_TOKEN.",
      );
    }

    const dataDir = path.join(process.cwd(), "data");
    fs.mkdirSync(dataDir, { recursive: true });
    database = new Database(path.join(dataDir, "badminton.db"));
    if (!isBuildPhase) database.exec("PRAGMA journal_mode = WAL;");
  }

  database.exec("PRAGMA foreign_keys = ON;");

  // Lokal: hindari write/lock saat Next.js mengumpulkan page data di banyak worker.
  // Remote Turso: schema tetap dibuat supaya build/deploy tidak gagal pada DB kosong.
  if (!isBuildPhase || remoteUrl) {
    const schemaPath = path.join(process.cwd(), "src", "lib", "schema.sql");
    database.exec(fs.readFileSync(schemaPath, "utf8"));
    if (!isBuildPhase) {
      database.exec("DELETE FROM auth_sessions WHERE expires_at < datetime('now');");
    }
  }

  return createFacade(database);
}

export const db = globalForDb.__smashDb ?? (globalForDb.__smashDb = createDb());

export function transaction<T>(fn: () => T): T {
  return db.transaction(fn);
}
