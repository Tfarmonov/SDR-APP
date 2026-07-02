import { withAuth, json, error, track } from "@/lib/api";
import { db, uid, fromJSON, toJSON } from "@/lib/db";
import { ACTIVITY_TYPES } from "@/lib/contacts";
import { z } from "zod";

const logSchema = z.object({
  type: z.enum(ACTIVITY_TYPES),
  direction: z.enum(["outbound", "inbound"]).optional(),
  subject: z.string().optional(),
  body: z.string().optional(),
  disposition: z.string().optional(),
  duration_seconds: z.number().int().nonnegative().optional(),
  meta: z.record(z.unknown()).optional(),
});

// Timeline for one contact, newest first.
export const GET = withAuth(async ({ session, params }) => {
  const contact = await db.get("SELECT id FROM contacts WHERE id = ? AND org_id = ?", params.id, session.org_id);
  if (!contact) return error("Not found", 404);
  const rows = await db.all(
    `SELECT act.*, u.name AS user_name FROM activities act
     LEFT JOIN users u ON u.id = act.user_id
     WHERE act.contact_id = ? AND act.org_id = ?
     ORDER BY act.created_at DESC LIMIT 200`,
    params.id, session.org_id
  );
  return json({ data: rows.map((r: any) => ({ ...r, meta: fromJSON(r.meta, {}) })) });
});

// Log an activity (call, email, note, …). SDR-writable — this is the rep's job.
export const POST = withAuth(async ({ req, session, params }) => {
  const contact = await db.get("SELECT id FROM contacts WHERE id = ? AND org_id = ?", params.id, session.org_id);
  if (!contact) return error("Not found", 404);
  const body = await req.json().catch(() => null);
  const parsed = logSchema.safeParse(body);
  if (!parsed.success) return error(parsed.error.issues[0]?.message || "Invalid input");
  const a = parsed.data;

  const id = uid("act_");
  await db.run(
    `INSERT INTO activities (id, org_id, contact_id, user_id, type, direction, subject, body, disposition, duration_seconds, meta)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    id, session.org_id, params.id, session.uid, a.type, a.direction ?? null, a.subject ?? null,
    a.body ?? null, a.disposition ?? null, a.duration_seconds ?? null, toJSON(a.meta ?? {})
  );
  await db.run("UPDATE contacts SET updated_at = datetime('now') WHERE id = ?", params.id);
  track(session.org_id, session.uid, "activity_log", "contact", params.id, { type: a.type });
  const row = (await db.get(
    "SELECT act.*, u.name AS user_name FROM activities act LEFT JOIN users u ON u.id = act.user_id WHERE act.id = ?", id
  )) as any;
  return json({ data: { ...row, meta: fromJSON(row.meta, {}) } }, 201);
});
