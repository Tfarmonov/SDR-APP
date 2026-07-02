import { withAuth, json, error } from "@/lib/api";
import { db, fromJSON } from "@/lib/db";

export const GET = withAuth(async ({ session, params }) => {
  const row = (await db.get("SELECT * FROM call_preps WHERE id = ? AND org_id = ?", params.id, session.org_id)) as any;
  if (!row) return error("Not found", 404);
  return json({ data: { ...row, content: fromJSON(row.generated_content, {}) } });
});

export const DELETE = withAuth(async ({ session, params }) => {
  const info = await db.run("DELETE FROM call_preps WHERE id = ? AND org_id = ?", params.id, session.org_id);
  if (!info.changes) return error("Not found", 404);
  return json({ ok: true });
});
