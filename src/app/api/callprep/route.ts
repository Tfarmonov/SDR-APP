import { withAuth, json, error, track } from "@/lib/api";
import { db, uid, fromJSON, toJSON } from "@/lib/db";
import { matchPersona, parsePersona } from "@/lib/match";
import { loadOrgContext } from "@/lib/orgContext";
import { getPack } from "@/lib/industry-packs";

// Call Prep Generator (spec §5.5): assemble a one-page prep from matched persona,
// top SPIN questions, the relevant battle card, and best proof points.
export const POST = withAuth(async ({ req, session }) => {
  const body = await req.json().catch(() => null);
  if (!body?.prospect_name || !body?.prospect_title) return error("prospect_name and prospect_title are required");

  const ctx = loadOrgContext(session.org_id);
  const { persona, score } = matchPersona(session.org_id, body.prospect_title);

  // SPIN questions for the matched persona (fallback to any), 2 of each type.
  const spinRows = db
    .prepare(
      `SELECT question_text, spin_type FROM spin_questions
       WHERE org_id = ? AND status != 'archived' AND (persona_id = ? OR persona_id IS NULL)
       ORDER BY (persona_id = ?) DESC`
    )
    .all(session.org_id, persona?.id ?? "", persona?.id ?? "") as { question_text: string; spin_type: string }[];
  const spin: Record<string, string[]> = { S: [], P: [], I: [], N: [] };
  for (const q of spinRows) if (spin[q.spin_type] && spin[q.spin_type].length < 2) spin[q.spin_type].push(q.question_text);

  // Battle card for named competitor (optional).
  let battlecard: any = null;
  let competitor: any = null;
  if (body.competitor_id) {
    competitor = db.prepare("SELECT id, name FROM competitors WHERE id = ? AND org_id = ?").get(body.competitor_id, session.org_id);
    const bc = db.prepare("SELECT * FROM battle_cards WHERE competitor_id = ? AND org_id = ?").get(body.competitor_id, session.org_id) as any;
    if (bc) battlecard = { positioning: bc.positioning, counter_objections: fromJSON(bc.counter_objections, []), trap_questions: fromJSON(bc.trap_questions, []) };
  }

  // Proof points relevant to industry / persona.
  const proofRows = db
    .prepare("SELECT customer_name, metric, context, persona_relevance FROM proof_points WHERE org_id = ? AND status != 'archived'")
    .all(session.org_id) as any[];
  const proofs = proofRows
    .map((p) => ({ ...p, persona_relevance: fromJSON<string[]>(p.persona_relevance, []) }))
    .sort((a, b) => relevance(b, persona?.title) - relevance(a, persona?.title))
    .slice(0, 3);

  const pack = getPack(ctx.industry);
  const opening = persona
    ? `Hi ${body.prospect_name}, I work with ${persona.department || "teams"} leaders like yourself on ${parsePersona(persona).pain_points[0] || "the challenges in your role"}.`
    : `Hi ${body.prospect_name}, thanks for taking a moment.`;

  const content = {
    persona: persona ? parsePersona(persona) : null,
    persona_match_score: score,
    suggested_opening: opening,
    spin_questions: spin,
    battlecard,
    competitor,
    proof_points: proofs,
    terminology: pack.terminology,
    compliance_note: pack.compliance_note,
  };

  const id = uid("cpr_");
  db.prepare(
    `INSERT INTO call_preps (id, org_id, created_by, prospect_name, prospect_title, prospect_company, industry, competitor_id, persona_match_id, generated_content)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id, session.org_id, session.uid, body.prospect_name, body.prospect_title,
    body.prospect_company ?? null, ctx.industry, body.competitor_id ?? null, persona?.id ?? null, toJSON(content)
  );
  track(session.org_id, session.uid, "callprep", "callprep", id);
  return json({ data: { id, prospect_name: body.prospect_name, prospect_title: body.prospect_title, prospect_company: body.prospect_company, content } }, 201);
});

function relevance(p: { persona_relevance: string[] }, personaTitle?: string): number {
  if (!personaTitle) return 0;
  return p.persona_relevance.some((r) => r.toLowerCase() === personaTitle.toLowerCase()) ? 1 : 0;
}
