import { withAuth, json, error, track } from "@/lib/api";
import { db, uid, toJSON, fromJSON } from "@/lib/db";
import { generateTemplates } from "@/lib/ai";
import { loadOrgContext } from "@/lib/orgContext";

export const POST = withAuth(async ({ req, session }) => {
  const body = await req.json().catch(() => null);
  if (!body?.persona_id) return error("persona_id is required");
  const persona = (await db.get("SELECT * FROM personas WHERE id = ? AND org_id = ?", body.persona_id, session.org_id)) as any;
  if (!persona) return error("Persona not found", 404);
  const stage = body.stage || "cold_outreach";

  const ctx = await loadOrgContext(session.org_id);
  const { data, source } = await generateTemplates(ctx, persona.title, fromJSON(persona.pain_points, []), stage);

  const created: any[] = [];
  for (const t of data) {
    const id = uid("tpl_");
    await db.run(
      `INSERT INTO templates (id, org_id, persona_id, name, channel, stage, subject, body, variables, tags, created_by, status)
       VALUES (?, ?, ?, ?, 'email', ?, ?, ?, ?, ?, ?, 'draft')`,
      id, session.org_id, persona.id, t.name, stage, t.subject, t.body, toJSON(t.variables), toJSON([ctx.industry, stage]), session.uid
    );
    created.push({ id, ...t });
  }
  track(session.org_id, session.uid, "generate", "templates", persona.id, { source, count: created.length });
  return json({ data: created, source });
}, "manager");
