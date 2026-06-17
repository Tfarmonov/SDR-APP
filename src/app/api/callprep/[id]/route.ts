import { withAuth, json, error } from "@/lib/api";
import { db, fromJSON } from "@/lib/db";

export const GET = withAuth(async ({ session, params }) => {
  const row = db.prepare("SELECT * FROM call_preps WHERE id = ? AND org_id = ?").get(params.id, session.org_id) as any;
  if (!row) return error("Not found", 404);
  return json({ data: { ...row, content: fromJSON(row.generated_content, {}) } });
});

export const DELETE = withAuth(async ({ session, params }) => {
  const info = db.prepare("DELETE FROM call_preps WHERE id = ? AND org_id = ?").run(params.id, session.org_id);
  if (!info.changes) return error("Not found", 404);
  return json({ ok: true });
});
