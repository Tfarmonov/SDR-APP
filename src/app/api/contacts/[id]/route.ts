import { withAuth, json, error, track } from "@/lib/api";
import { db, uid, fromJSON } from "@/lib/db";

const FIELDS = [
  "first_name", "last_name", "title", "email", "phone", "linkedin_url",
  "timezone", "account_id", "persona_id", "owner_id", "status",
];

export const GET = withAuth(async ({ session, params }) => {
  const row = (await db.get(
    `SELECT ct.*, a.name AS account_name, u.name AS owner_name
     FROM contacts ct
     LEFT JOIN accounts a ON a.id = ct.account_id
     LEFT JOIN users u ON u.id = ct.owner_id
     WHERE ct.id = ? AND ct.org_id = ?`,
    params.id, session.org_id
  )) as any;
  if (!row) return error("Not found", 404);
  return json({ data: { ...row, custom_fields: fromJSON(row.custom_fields, {}) } });
});

// SDR-writable: reps update their own pipeline. Status changes are logged to
// the activity timeline automatically.
export const PUT = withAuth(async ({ req, session, params }) => {
  const existing = await db.get<{ id: string; status: string }>(
    "SELECT id, status FROM contacts WHERE id = ? AND org_id = ?", params.id, session.org_id
  );
  if (!existing) return error("Not found", 404);
  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") return error("Invalid body");

  const map: Record<string, unknown> = {};
  for (const f of FIELDS) if (body[f] !== undefined) map[f] = body[f];
  const keys = Object.keys(map);
  if (!keys.length) return error("No updatable fields");

  await db.run(
    `UPDATE contacts SET ${keys.map((k) => `${k} = ?`).join(", ")}, updated_at = datetime('now') WHERE id = ? AND org_id = ?`,
    ...Object.values(map), params.id, session.org_id
  );

  if (body.status && body.status !== existing.status) {
    await db.run(
      `INSERT INTO activities (id, org_id, contact_id, user_id, type, body) VALUES (?, ?, ?, ?, 'status_change', ?)`,
      uid("act_"), session.org_id, params.id, session.uid, `Status changed: ${existing.status} → ${body.status}`
    );
    track(session.org_id, session.uid, "contact_status", "contact", params.id, { from: existing.status, to: body.status });
  }

  const row = await db.get(
    `SELECT ct.*, a.name AS account_name, u.name AS owner_name
     FROM contacts ct LEFT JOIN accounts a ON a.id = ct.account_id LEFT JOIN users u ON u.id = ct.owner_id
     WHERE ct.id = ?`,
    params.id
  );
  return json({ data: row });
});

export const DELETE = withAuth(async ({ session, params }) => {
  const info = await db.run("DELETE FROM contacts WHERE id = ? AND org_id = ?", params.id, session.org_id);
  if (!info.changes) return error("Not found", 404);
  return json({ ok: true });
}, "manager");
