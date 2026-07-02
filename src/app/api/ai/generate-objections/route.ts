import { withAuth, json, track } from "@/lib/api";
import { db, uid } from "@/lib/db";
import { generateObjections } from "@/lib/ai";
import { loadOrgContext } from "@/lib/orgContext";
import { getPack } from "@/lib/industry-packs";

export const POST = withAuth(async ({ req, session }) => {
  const body = await req.json().catch(() => ({}));
  const ctx = await loadOrgContext(session.org_id);
  // Use provided objections, or fall back to the org industry's common objections.
  const input: { objection_text: string; category: string }[] =
    Array.isArray(body?.objections) && body.objections.length
      ? body.objections
      : getPack(ctx.industry).common_objections;

  const { data, source } = await generateObjections(ctx, input);
  const created: any[] = [];
  for (const o of data) {
    const id = uid("obj_");
    await db.run(
      `INSERT INTO objection_handlers (id, org_id, objection_text, response_text, category, status)
       VALUES (?, ?, ?, ?, ?, 'draft')`,
      id, session.org_id, o.objection_text, o.response_text, o.category
    );
    created.push({ id, ...o });
  }
  track(session.org_id, session.uid, "generate", "objections", undefined, { source, count: created.length });
  return json({ data: created, source });
}, "manager");
