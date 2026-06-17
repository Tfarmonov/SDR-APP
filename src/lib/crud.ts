import { NextRequest } from "next/server";
import { db, uid, fromJSON } from "./db";
import { withAuth, json, error, track } from "./api";
import { Role, SessionClaims } from "./auth";

export interface ResourceConfig {
  table: string;
  idPrefix: string;
  /** Columns clients may set on create/update. */
  fields: string[];
  /** Subset of `fields` stored as JSON TEXT — parsed on read, stringified on write. */
  jsonFields?: string[];
  /** Minimum role to create/update/delete. Reads are allowed for any member. */
  writeRole?: Role;
  /** Default ORDER BY clause. */
  order?: string;
  /** Columns included in ?q= text search. */
  search?: string[];
  /** Columns usable as ?col=value exact filters. */
  filters?: string[];
}

function deserialize(row: any, cfg: ResourceConfig) {
  if (!row) return row;
  const out = { ...row };
  for (const f of cfg.jsonFields ?? []) out[f] = fromJSON(row[f], []);
  return out;
}

function pickWrite(body: any, cfg: ResourceConfig): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const f of cfg.fields) {
    if (body[f] === undefined) continue;
    out[f] = (cfg.jsonFields ?? []).includes(f) ? JSON.stringify(body[f]) : body[f];
  }
  return out;
}

export function listHandler(cfg: ResourceConfig) {
  return withAuth(async ({ req, session }) => {
    const url = new URL(req.url);
    const where: string[] = ["org_id = ?"];
    const args: unknown[] = [session.org_id];

    for (const f of cfg.filters ?? []) {
      const v = url.searchParams.get(f);
      if (v) {
        where.push(`${f} = ?`);
        args.push(v);
      }
    }
    const q = url.searchParams.get("q");
    if (q && cfg.search?.length) {
      where.push("(" + cfg.search.map((c) => `${c} LIKE ?`).join(" OR ") + ")");
      for (const _ of cfg.search) args.push(`%${q}%`);
    }
    const rows = db
      .prepare(`SELECT * FROM ${cfg.table} WHERE ${where.join(" AND ")} ORDER BY ${cfg.order ?? "created_at DESC"}`)
      .all(...args) as any[];
    if (q) track(session.org_id, session.uid, "search", cfg.table, undefined, { q });
    return json({ data: rows.map((r) => deserialize(r, cfg)) });
  });
}

export function createHandler(cfg: ResourceConfig) {
  return withAuth(async ({ req, session }) => {
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") return error("Invalid body");
    const id = uid(cfg.idPrefix);
    const values = pickWrite(body, cfg);
    const cols = ["id", "org_id", ...Object.keys(values)];
    const placeholders = cols.map(() => "?").join(", ");
    db.prepare(`INSERT INTO ${cfg.table} (${cols.join(", ")}) VALUES (${placeholders})`).run(
      id,
      session.org_id,
      ...Object.values(values)
    );
    const row = db.prepare(`SELECT * FROM ${cfg.table} WHERE id = ?`).get(id);
    return json({ data: deserialize(row, cfg) }, 201);
  }, cfg.writeRole ?? "manager");
}

export function getOneHandler(cfg: ResourceConfig) {
  return withAuth(async ({ session, params }) => {
    const row = db.prepare(`SELECT * FROM ${cfg.table} WHERE id = ? AND org_id = ?`).get(params.id, session.org_id);
    if (!row) return error("Not found", 404);
    return json({ data: deserialize(row, cfg) });
  });
}

export function updateHandler(cfg: ResourceConfig) {
  return withAuth(async ({ req, session, params }) => {
    const existing = db.prepare(`SELECT id FROM ${cfg.table} WHERE id = ? AND org_id = ?`).get(params.id, session.org_id);
    if (!existing) return error("Not found", 404);
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") return error("Invalid body");
    const values = pickWrite(body, cfg);
    const keys = Object.keys(values);
    if (keys.length === 0) return error("No updatable fields provided");
    const setClause = keys.map((k) => `${k} = ?`).join(", ");
    const hasUpdatedAt = cfg.fields.includes("updated_at") || columnExists(cfg.table, "updated_at");
    db.prepare(
      `UPDATE ${cfg.table} SET ${setClause}${hasUpdatedAt ? ", updated_at = datetime('now')" : ""} WHERE id = ? AND org_id = ?`
    ).run(...Object.values(values), params.id, session.org_id);
    const row = db.prepare(`SELECT * FROM ${cfg.table} WHERE id = ?`).get(params.id);
    return json({ data: deserialize(row, cfg) });
  }, cfg.writeRole ?? "manager");
}

export function deleteHandler(cfg: ResourceConfig) {
  return withAuth(async ({ session, params }) => {
    const info = db.prepare(`DELETE FROM ${cfg.table} WHERE id = ? AND org_id = ?`).run(params.id, session.org_id);
    if (info.changes === 0) return error("Not found", 404);
    return json({ ok: true });
  }, cfg.writeRole ?? "manager");
}

const columnCache: Record<string, Set<string>> = {};
function columnExists(table: string, col: string): boolean {
  if (!columnCache[table]) {
    const cols = db.prepare(`PRAGMA table_info(${table})`).all() as { name: string }[];
    columnCache[table] = new Set(cols.map((c) => c.name));
  }
  return columnCache[table].has(col);
}

/** Build the standard collection (GET list, POST create) + item (GET/PUT/DELETE) handlers. */
export function resource(cfg: ResourceConfig) {
  return {
    collection: { GET: listHandler(cfg), POST: createHandler(cfg) },
    item: { GET: getOneHandler(cfg), PUT: updateHandler(cfg), DELETE: deleteHandler(cfg) },
  };
}

export type { SessionClaims, NextRequest };
