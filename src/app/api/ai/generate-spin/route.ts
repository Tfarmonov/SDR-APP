import { withAuth, json, error, track } from "@/lib/api";
import { db, uid, fromJSON } from "@/lib/db";
import { generateSpin } from "@/lib/ai";
import { loadOrgContext } from "@/lib/orgContext";

export const POST = withAuth(async ({ req, session }) => {
  const body = await req.json().catch(() => null);
  if (!body?.persona_id) return error("persona_id is required");
  const persona = db.prepare("SELECT * FROM personas WHERE id = ? AND org_id = ?").get(body.persona_id, session.org_id) as any;
  if (!persona) return error("Persona not found", 404);

  const ctx = loadOrgContext(session.org_id);
  const { data, source } = await generateSpin(ctx, persona.title, fromJSON(persona.pain_points, []));
  const created: any[] = [];
  for (const s of data) {
    const id = uid("spn_");
    db.prepare(
      `INSERT INTO spin_questions (id, org_id, question_text, spin_type, persona_id, stage, status)
       VALUES (?, ?, ?, ?, ?, 'discovery', 'draft')`
    ).run(id, session.org_id, s.question_text, s.spin_type, persona.id);
    created.push({ id, ...s });
  }
  track(session.org_id, session.uid, "generate", "spin", persona.id, { source, count: created.length });
  return json({ data: created, source });
}, "manager");
