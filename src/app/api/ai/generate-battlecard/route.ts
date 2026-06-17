import { withAuth, json, error, track } from "@/lib/api";
import { db, toJSON, fromJSON } from "@/lib/db";
import { generateBattleCard } from "@/lib/ai";
import { loadOrgContext } from "@/lib/orgContext";

// Generate (or regenerate) a battle card for a competitor. AI-generated content
// is saved with status 'draft' for human review, per spec §9 (human-in-the-loop).
export const POST = withAuth(async ({ req, session }) => {
  const body = await req.json().catch(() => null);
  if (!body?.competitor_id) return error("competitor_id is required");
  const comp = db.prepare("SELECT id, name FROM competitors WHERE id = ? AND org_id = ?").get(body.competitor_id, session.org_id) as
    | { id: string; name: string }
    | undefined;
  if (!comp) return error("Competitor not found", 404);

  const ctx = loadOrgContext(session.org_id);
  const { data, source } = await generateBattleCard(ctx, comp.name);

  // Enrich competitor strengths/weaknesses if currently empty.
  const current = db.prepare("SELECT strengths, weaknesses FROM competitors WHERE id = ?").get(comp.id) as any;
  if (fromJSON<string[]>(current.strengths, []).length === 0) {
    db.prepare("UPDATE competitors SET strengths = ?, weaknesses = ?, landmines = ? WHERE id = ?").run(
      toJSON(data.strengths),
      toJSON(data.weaknesses),
      toJSON(data.trap_questions),
      comp.id
    );
  }

  const existing = db.prepare("SELECT id FROM battle_cards WHERE competitor_id = ? AND org_id = ?").get(comp.id, session.org_id) as
    | { id: string }
    | undefined;
  if (existing) {
    db.prepare("UPDATE battle_cards SET positioning = ?, counter_objections = ?, trap_questions = ?, status = 'draft' WHERE id = ?").run(
      data.positioning,
      toJSON(data.counter_objections),
      toJSON(data.trap_questions),
      existing.id
    );
  } else {
    const { uid } = await import("@/lib/db");
    db.prepare(
      "INSERT INTO battle_cards (id, org_id, competitor_id, positioning, counter_objections, trap_questions, status) VALUES (?, ?, ?, ?, ?, ?, 'draft')"
    ).run(uid("bc_"), session.org_id, comp.id, data.positioning, toJSON(data.counter_objections), toJSON(data.trap_questions));
  }
  track(session.org_id, session.uid, "generate", "battlecard", comp.id, { source });
  return json({ data, source });
}, "manager");
