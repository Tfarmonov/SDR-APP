import fs from "fs";
import path from "path";
import { AsyncLocalStorage } from "async_hooks";
import { SQLITE_SCHEMA, PG_SCHEMA } from "./schema";

// Additive migrations for databases created before these columns existed.
// Each runs once and is a no-op error (caught) if the column is already there.
const MIGRATIONS = ["ALTER TABLE call_preps ADD COLUMN contact_id TEXT"];

/**
 * Database adapter with two drivers behind one async API:
 *   - SQLite (better-sqlite3) when DATABASE_URL is unset — zero-setup local dev.
 *   - Postgres (pg) when DATABASE_URL is set — hosted/production deployments.
 *
 * All application SQL is written in the SQLite dialect with `?` placeholders;
 * the Postgres driver translates placeholders ($n), datetime('now') and LIKE
 * (→ ILIKE, matching SQLite's case-insensitive LIKE) at query time.
 */

export interface RunResult {
  changes: number;
}

interface Driver {
  dialect: "sqlite" | "postgres";
  all(sql: string, args: unknown[]): Promise<any[]>;
  get(sql: string, args: unknown[]): Promise<any>;
  run(sql: string, args: unknown[]): Promise<RunResult>;
  /** Run fn inside a transaction. Queries issued within fn join the transaction. */
  tx<T>(fn: () => Promise<T>): Promise<T>;
  columns(table: string): Promise<Set<string>>;
  close(): Promise<void>;
}

/* eslint-disable @typescript-eslint/no-var-requires */

// ---------------------------------------------------------------------------
// SQLite driver
// ---------------------------------------------------------------------------

function sqliteDriver(): Driver {
  const Database = require("better-sqlite3");
  const DB_PATH = process.env.DATABASE_PATH || path.join(process.cwd(), "data", "sdr.db");
  const dir = path.dirname(DB_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  const conn = new Database(DB_PATH);
  conn.pragma("journal_mode = WAL");
  conn.pragma("foreign_keys = ON");
  conn.exec(SQLITE_SCHEMA);
  for (const m of MIGRATIONS) {
    try {
      conn.exec(m);
    } catch {
      /* column already exists */
    }
  }

  const columnCache: Record<string, Set<string>> = {};

  return {
    dialect: "sqlite",
    async all(sql, args) {
      return conn.prepare(sql).all(...args);
    },
    async get(sql, args) {
      return conn.prepare(sql).get(...args);
    },
    async run(sql, args) {
      const info = conn.prepare(sql).run(...args);
      return { changes: info.changes };
    },
    async tx(fn) {
      // better-sqlite3 is synchronous per-statement; BEGIN/COMMIT brackets the
      // async fn. Fine for dev — production uses the Postgres driver.
      conn.exec("BEGIN");
      try {
        const result = await fn();
        conn.exec("COMMIT");
        return result;
      } catch (e) {
        conn.exec("ROLLBACK");
        throw e;
      }
    },
    async columns(table) {
      if (!columnCache[table]) {
        const cols = conn.prepare(`PRAGMA table_info(${table})`).all() as { name: string }[];
        columnCache[table] = new Set(cols.map((c) => c.name));
      }
      return columnCache[table];
    },
    async close() {
      conn.close();
    },
  };
}

// ---------------------------------------------------------------------------
// Postgres driver
// ---------------------------------------------------------------------------

/** Translate SQLite-dialect SQL to Postgres. */
export function toPgSql(sql: string): string {
  let out = sql
    .replace(
      /datetime\('now'\s*,\s*'-(\d+) days?'\)/g,
      (_m, d) => `to_char(now() at time zone 'utc' - interval '${d} days', 'YYYY-MM-DD HH24:MI:SS')`
    )
    .replace(/datetime\('now'\)/g, "to_char(now() at time zone 'utc', 'YYYY-MM-DD HH24:MI:SS')")
    .replace(/\bLIKE\b/g, "ILIKE");
  // ? → $1..$n, skipping string literals
  let n = 0;
  let res = "";
  let inStr = false;
  for (const ch of out) {
    if (ch === "'") inStr = !inStr;
    if (ch === "?" && !inStr) res += "$" + ++n;
    else res += ch;
  }
  return res;
}

function pgDriver(url: string): Driver {
  const pg = require("pg");
  // COUNT(*)/SUM return int8, ROUND returns numeric — both arrive as strings
  // by default; the app does arithmetic on them.
  pg.types.setTypeParser(20, (v: string) => parseInt(v, 10));
  pg.types.setTypeParser(1700, (v: string) => parseFloat(v));

  const needsSsl = !/localhost|127\.0\.0\.1/.test(url) && !/sslmode=disable/.test(url);
  const pool = new pg.Pool({
    connectionString: url,
    max: 10,
    ...(needsSsl ? { ssl: { rejectUnauthorized: false } } : {}),
  });

  // Queries inside db.tx() must share one connection; ALS carries it.
  const txClient = new AsyncLocalStorage<any>();
  const runner = () => txClient.getStore() ?? pool;

  // Bootstrap the schema once, lazily, before the first query.
  let ready: Promise<void> | null = null;
  const ensureReady = () => {
    if (!ready) {
      ready = (async () => {
        await pool.query(PG_SCHEMA);
        for (const m of MIGRATIONS) {
          await pool.query(m).catch(() => {
            /* column already exists */
          });
        }
      })();
    }
    return ready;
  };

  const query = async (sql: string, args: unknown[]) => {
    await ensureReady();
    return runner().query(toPgSql(sql), args);
  };

  const columnCache: Record<string, Set<string>> = {};

  return {
    dialect: "postgres",
    async all(sql, args) {
      return (await query(sql, args)).rows;
    },
    async get(sql, args) {
      return (await query(sql, args)).rows[0];
    },
    async run(sql, args) {
      const r = await query(sql, args);
      return { changes: r.rowCount ?? 0 };
    },
    async tx(fn) {
      await ensureReady();
      const client = await pool.connect();
      try {
        await client.query("BEGIN");
        const result = await txClient.run(client, fn);
        await client.query("COMMIT");
        return result;
      } catch (e) {
        await client.query("ROLLBACK");
        throw e;
      } finally {
        client.release();
      }
    },
    async columns(table) {
      if (!columnCache[table]) {
        await ensureReady();
        const r = await pool.query(
          "SELECT column_name FROM information_schema.columns WHERE table_schema = current_schema() AND table_name = $1",
          [table]
        );
        columnCache[table] = new Set(r.rows.map((row: any) => row.column_name));
      }
      return columnCache[table];
    },
    async close() {
      await pool.end();
    },
  };
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

declare global {
  // eslint-disable-next-line no-var
  var __sdr_driver: Driver | undefined;
}

function init(): Driver {
  const url = process.env.DATABASE_URL;
  return url ? pgDriver(url) : sqliteDriver();
}

// Cache on globalThis so Next.js dev hot-reload doesn't open extra handles.
const driver: Driver = global.__sdr_driver ?? init();
if (process.env.NODE_ENV !== "production") global.__sdr_driver = driver;

export const db = {
  dialect: driver.dialect,
  /** SELECT all rows. */
  all: <T = any>(sql: string, ...args: unknown[]) => driver.all(sql, args) as Promise<T[]>,
  /** SELECT one row (or undefined). */
  get: <T = any>(sql: string, ...args: unknown[]) => driver.get(sql, args) as Promise<T | undefined>,
  /** INSERT/UPDATE/DELETE; returns { changes }. */
  run: (sql: string, ...args: unknown[]) => driver.run(sql, args),
  tx: <T>(fn: () => Promise<T>) => driver.tx(fn),
  columns: (table: string) => driver.columns(table),
  close: () => driver.close(),
};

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
