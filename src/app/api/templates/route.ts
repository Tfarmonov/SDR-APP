import { withAuth, json, error } from "@/lib/api";
import { db, uid, fromJSON, toJSON } from "@/lib/db";

export const GET = withAuth(async ({ req, session }) => {
  const sp = new URL(req.url).searchParams;
  const where = ["t.org_id = ?"];
  const args: unknown[] = [session.org_id];
  for (const f of ["persona_id", "stage", "channel", "status"]) {
    const v = sp.get(f);
    if (v) { where.push(`t.${f} = ?`); args.push(v); }
  }
  const q = sp.get("q");
  if (q) { where.push("(t.name LIKE ? OR t.subject LIKE ? OR t.body LIKE ?)"); args.push(`%${q}%`, `%${q}%`, `%${q}%`); }
  const rows = db.prepare(
    `SELECT t.*, p.title AS persona_title FROM templates t
     LEFT JOIN personas p ON p.id = t.persona_id
     WHERE ${where.join(" AND ")} ORDER BY t.times_used DESC, t.created_at DESC`
  ).all(...args) as any[];
  return json({ data: rows.map((r) => ({ ...r, variables: fromJSON(r.variables, []), tags: fromJSON(r.tags, []) })) });
});

export const POST = withAuth(async ({ req, session }) => {
  const body = await req.json().catch(() => null);
  if (!body?.name || !body?.body) return error("name and body are required");
  const id = uid("tpl_");
  db.prepare(
    `INSERT INTO templates (id, org_id, persona_id, name, channel, stage, subject, body, variables, tags, created_by, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id, session.org_id, body.persona_id ?? null, body.name, body.channel ?? "email",
    body.stage ?? "cold_outreach", body.subject ?? "", body.body, toJSON(body.variables ?? []),
    toJSON(body.tags ?? []), session.uid, body.status ?? "active"
  );
  const row = db.prepare("SELECT * FROM templates WHERE id = ?").get(id) as any;
  return json({ data: { ...row, variables: fromJSON(row.variables, []), tags: fromJSON(row.tags, []) } }, 201);
}, "manager");
