import { withAuth, json, error } from "@/lib/api";
import { db, uid, fromJSON, toJSON } from "@/lib/db";

// List battle cards joined with their competitor for display.
export const GET = withAuth(async ({ req, session }) => {
  const competitorId = new URL(req.url).searchParams.get("competitor_id");
  const rows = db
    .prepare(
      `SELECT bc.*, c.name AS competitor_name, c.website AS competitor_website,
              c.market_position, c.strengths AS competitor_strengths, c.weaknesses AS competitor_weaknesses
       FROM battle_cards bc JOIN competitors c ON c.id = bc.competitor_id
       WHERE bc.org_id = ? ${competitorId ? "AND bc.competitor_id = ?" : ""}
       ORDER BY c.name ASC`
    )
    .all(...(competitorId ? [session.org_id, competitorId] : [session.org_id])) as any[];
  return json({
    data: rows.map((r) => ({
      ...r,
      counter_objections: fromJSON(r.counter_objections, []),
      proof_point_ids: fromJSON(r.proof_point_ids, []),
      trap_questions: fromJSON(r.trap_questions, []),
      competitor_strengths: fromJSON(r.competitor_strengths, []),
      competitor_weaknesses: fromJSON(r.competitor_weaknesses, []),
    })),
  });
});

// Manually create a battle card for an existing competitor.
export const POST = withAuth(async ({ req, session }) => {
  const body = await req.json().catch(() => null);
  if (!body?.competitor_id) return error("competitor_id is required");
  const comp = db.prepare("SELECT id FROM competitors WHERE id = ? AND org_id = ?").get(body.competitor_id, session.org_id);
  if (!comp) return error("Competitor not found", 404);
  const id = uid("bc_");
  db.prepare(
    `INSERT INTO battle_cards (id, org_id, competitor_id, positioning, counter_objections, trap_questions, proof_point_ids, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    session.org_id,
    body.competitor_id,
    body.positioning ?? "",
    toJSON(body.counter_objections ?? []),
    toJSON(body.trap_questions ?? []),
    toJSON(body.proof_point_ids ?? []),
    body.status ?? "active"
  );
  return json({ data: { id } }, 201);
}, "manager");
