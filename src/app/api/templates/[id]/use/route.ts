import { withAuth, json, error, track } from "@/lib/api";
import { db, fromJSON } from "@/lib/db";
import { renderTemplate } from "@/lib/render";

// Render a template against a prospect context, increment usage, and return the
// filled subject/body ready to copy. Optionally flag meeting_booked attribution.
export const POST = withAuth(async ({ req, session, params }) => {
  const row = db.prepare("SELECT * FROM templates WHERE id = ? AND org_id = ?").get(params.id, session.org_id) as any;
  if (!row) return error("Not found", 404);
  const body = await req.json().catch(() => ({}));
  const ctx: Record<string, string> = {
    sender_name: session.name,
    ...(body?.context ?? {}),
  };
  const variables = fromJSON(row.variables, []);
  const out = {
    subject: renderTemplate(row.subject || "", ctx, variables),
    body: renderTemplate(row.body || "", ctx, variables),
  };
  db.prepare("UPDATE templates SET times_used = times_used + 1 WHERE id = ?").run(row.id);
  if (body?.meeting_booked) db.prepare("UPDATE templates SET meetings_booked = meetings_booked + 1 WHERE id = ?").run(row.id);
  track(session.org_id, session.uid, "template_use", "template", row.id);
  return json({ data: out });
});
