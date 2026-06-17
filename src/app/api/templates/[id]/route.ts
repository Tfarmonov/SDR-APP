import { withAuth, json, error } from "@/lib/api";
import { db, fromJSON, toJSON } from "@/lib/db";

const FIELDS = ["persona_id", "name", "channel", "stage", "subject", "body", "status"];
const JSON_FIELDS = ["variables", "tags"];

export const GET = withAuth(async ({ session, params }) => {
  const row = db.prepare("SELECT * FROM templates WHERE id = ? AND org_id = ?").get(params.id, session.org_id) as any;
  if (!row) return error("Not found", 404);
  return json({ data: { ...row, variables: fromJSON(row.variables, []), tags: fromJSON(row.tags, []) } });
});

export const PUT = withAuth(async ({ req, session, params }) => {
  const existing = db.prepare("SELECT version FROM templates WHERE id = ? AND org_id = ?").get(params.id, session.org_id) as { version: number } | undefined;
  if (!existing) return error("Not found", 404);
  const body = await req.json().catch(() => null);
  if (!body) return error("Invalid body");
  const map: Record<string, unknown> = {};
  for (const f of FIELDS) if (body[f] !== undefined) map[f] = body[f];
  for (const f of JSON_FIELDS) if (body[f] !== undefined) map[f] = toJSON(body[f]);
  const keys = Object.keys(map);
  if (!keys.length) return error("No updatable fields");
  db.prepare(
    `UPDATE templates SET ${keys.map((k) => `${k} = ?`).join(", ")}, version = ?, updated_at = datetime('now') WHERE id = ? AND org_id = ?`
  ).run(...Object.values(map), existing.version + 1, params.id, session.org_id);
  return json({ ok: true });
}, "manager");

export const DELETE = withAuth(async ({ session, params }) => {
  const info = db.prepare("DELETE FROM templates WHERE id = ? AND org_id = ?").run(params.id, session.org_id);
  if (!info.changes) return error("Not found", 404);
  return json({ ok: true });
}, "manager");
