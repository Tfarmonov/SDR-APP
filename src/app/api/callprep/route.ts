import { withAuth, json, error, track } from "@/lib/api";
import { db, uid, fromJSON, toJSON } from "@/lib/db";
import { matchPersona, parsePersona } from "@/lib/match";
import { loadOrgContext } from "@/lib/orgContext";
import { getPack } from "@/lib/industry-packs";

// Call Prep Generator (spec §5.5): assemble a one-page prep from matched persona,
// top SPIN questions, the relevant battle card, and best proof points.
// Accepts either raw prospect fields or a contact_id (fields fill from the contact).
export const POST = withAuth(async ({ req, session }) => {
  const body = await req.json().catch(() => null);
  if (!body) return error("Invalid body");

  let contact: any = null;
  if (body.contact_id) {
    contact = await db.get(
      `SELECT ct.*, a.name AS account_name FROM contacts ct
       LEFT JOIN accounts a ON a.id = ct.account_id
       WHERE ct.id = ? AND ct.org_id = ?`,
      body.contact_id, session.org_id
    );
    if (!contact) return error("Contact not found", 404);
  }
  const prospect_name = body.prospect_name || (contact ? `${contact.first_name} ${contact.last_name ?? ""}`.trim() : null);
  const prospect_title = body.prospect_title || contact?.title;
  const prospect_company = body.prospect_company ?? contact?.account_name ?? null;
  if (!prospect_name || !prospect_title) return error("prospect_name and prospect_title are required");

  const ctx = await loadOrgContext(session.org_id);
  const { persona, score } = await matchPersona(session.org_id, prospect_title);

  // SPIN questions for the matched persona (fallback to any), 2 of each type.
  const spinRows = await db.all<{ question_text: string; spin_type: string }>(
    `SELECT question_text, spin_type FROM spin_questions
     WHERE org_id = ? AND status != 'archived' AND (persona_id = ? OR persona_id IS NULL)
     ORDER BY (persona_id = ?) DESC`,
    session.org_id, persona?.id ?? "", persona?.id ?? ""
  );
  const spin: Record<string, string[]> = { S: [], P: [], I: [], N: [] };
  for (const q of spinRows) if (spin[q.spin_type] && spin[q.spin_type].length < 2) spin[q.spin_type].push(q.question_text);

  // Battle card for named competitor (optional).
  let battlecard: any = null;
  let competitor: any = null;
  if (body.competitor_id) {
    competitor = await db.get("SELECT id, name FROM competitors WHERE id = ? AND org_id = ?", body.competitor_id, session.org_id);
    const bc = (await db.get("SELECT * FROM battle_cards WHERE competitor_id = ? AND org_id = ?", body.competitor_id, session.org_id)) as any;
    if (bc) battlecard = { positioning: bc.positioning, counter_objections: fromJSON(bc.counter_objections, []), trap_questions: fromJSON(bc.trap_questions, []) };
  }

  // Proof points relevant to industry / persona.
  const proofRows = (await db.all(
    "SELECT customer_name, metric, context, persona_relevance FROM proof_points WHERE org_id = ? AND status != 'archived'",
    session.org_id
  )) as any[];
  const proofs = proofRows
    .map((p) => ({ ...p, persona_relevance: fromJSON<string[]>(p.persona_relevance, []) }))
    .sort((a, b) => relevance(b, persona?.title) - relevance(a, persona?.title))
    .slice(0, 3);

  const pack = getPack(ctx.industry);
  const opening = persona
    ? `Hi ${prospect_name}, I work with ${persona.department || "teams"} leaders like yourself on ${parsePersona(persona).pain_points[0] || "the challenges in your role"}.`
    : `Hi ${prospect_name}, thanks for taking a moment.`;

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
    contact: contact ? { id: contact.id, email: contact.email, phone: contact.phone, account: contact.account_name } : null,
  };

  const id = uid("cpr_");
  await db.run(
    `INSERT INTO call_preps (id, org_id, created_by, prospect_name, prospect_title, prospect_company, industry, competitor_id, persona_match_id, contact_id, generated_content)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    id, session.org_id, session.uid, prospect_name, prospect_title,
    prospect_company, ctx.industry, body.competitor_id ?? null, persona?.id ?? null, contact?.id ?? null, toJSON(content)
  );
  track(session.org_id, session.uid, "callprep", "callprep", id);
  return json({ data: { id, prospect_name, prospect_title, prospect_company, content } }, 201);
});

function relevance(p: { persona_relevance: string[] }, personaTitle?: string): number {
  if (!personaTitle) return 0;
  return p.persona_relevance.some((r) => r.toLowerCase() === personaTitle.toLowerCase()) ? 1 : 0;
}
