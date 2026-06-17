import { withAuth, json } from "@/lib/api";
import { track } from "@/lib/api";

// Client-side usage events (copy-to-clipboard, views) for analytics.
export const POST = withAuth(async ({ req, session }) => {
  const body = await req.json().catch(() => ({}));
  const type = String(body?.type || "view");
  track(session.org_id, session.uid, type, body?.entity, body?.entity_id, body?.meta);
  return json({ ok: true });
});
