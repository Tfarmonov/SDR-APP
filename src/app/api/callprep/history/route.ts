import { withAuth, json } from "@/lib/api";
import { db } from "@/lib/db";

export const GET = withAuth(async ({ req, session }) => {
  const q = new URL(req.url).searchParams.get("q");
  const rows = db
    .prepare(
      `SELECT cp.id, cp.prospect_name, cp.prospect_title, cp.prospect_company, cp.created_at, u.name AS author
       FROM call_preps cp LEFT JOIN users u ON u.id = cp.created_by
       WHERE cp.org_id = ? ${q ? "AND (cp.prospect_name LIKE ? OR cp.prospect_company LIKE ?)" : ""}
       ORDER BY cp.created_at DESC LIMIT 50`
    )
    .all(...(q ? [session.org_id, `%${q}%`, `%${q}%`] : [session.org_id]));
  return json({ data: rows });
});
