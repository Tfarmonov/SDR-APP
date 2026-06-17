import Database from "better-sqlite3";
import fs from "fs";
import path from "path";

// Singleton DB connection. In dev, Next.js hot-reloads modules, so we cache
// the connection on globalThis to avoid opening many handles.
const DB_PATH = process.env.DATABASE_PATH || path.join(process.cwd(), "data", "sdr.db");

declare global {
  // eslint-disable-next-line no-var
  var __sdr_db: Database.Database | undefined;
}

function init(): Database.Database {
  const dir = path.dirname(DB_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  const db = new Database(DB_PATH);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");
  const schema = fs.readFileSync(path.join(process.cwd(), "src", "lib", "schema.sql"), "utf-8");
  db.exec(schema);
  return db;
}

export const db: Database.Database = global.__sdr_db ?? init();
if (process.env.NODE_ENV !== "production") global.__sdr_db = db;

export function uid(prefix = ""): string {
  return prefix + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

// JSON helpers for columns that store JSON arrays/objects as TEXT
export function toJSON(v: unknown): string {
  return JSON.stringify(v ?? null);
}
export function fromJSON<T>(v: unknown, fallback: T): T {
  if (typeof v !== "string") return fallback;
  try {
    return JSON.parse(v) as T;
  } catch {
    return fallback;
  }
}
