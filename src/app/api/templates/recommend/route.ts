import { withAuth, json } from "@/lib/api";
import { db, fromJSON } from "@/lib/db";

// Content Suggestion Engine (spec §3.3.1): rank templates by historical
// performance for a given persona + stage.
export const GET = withAuth(async ({ req, session }) => {
  const sp = new URL(req.url).searchParams;
  const persona = sp.get("persona");
  const stage = sp.get("stage");
  const where = ["t.org_id = ?", "t.status = 'active'"];
  const args: unknown[] = [session.org_id];
  if (persona) { where.push("t.persona_id = ?"); args.push(persona); }
  if (stage) { where.push("t.stage = ?"); args.push(stage); }
  const rows = db.prepare(
    `SELECT t.*, p.title AS persona_title,
            CASE WHEN t.times_used > 0 THEN ROUND(100.0 * t.meetings_booked / t.times_used, 1) ELSE 0 END AS conversion_rate
     FROM templates t LEFT JOIN personas p ON p.id = t.persona_id
     WHERE ${where.join(" AND ")}
     ORDER BY conversion_rate DESC, t.times_used DESC LIMIT 10`
  ).all(...args) as any[];
  return json({ data: rows.map((r) => ({ ...r, variables: fromJSON(r.variables, []), tags: fromJSON(r.tags, []) })) });
});
