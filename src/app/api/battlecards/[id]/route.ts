import { withAuth, json, error } from "@/lib/api";
import { db, toJSON } from "@/lib/db";

export const PUT = withAuth(async ({ req, session, params }) => {
  const existing = db.prepare("SELECT id FROM battle_cards WHERE id = ? AND org_id = ?").get(params.id, session.org_id);
  if (!existing) return error("Not found", 404);
  const body = await req.json().catch(() => null);
  if (!body) return error("Invalid body");
  const map: Record<string, unknown> = {};
  if (body.positioning !== undefined) map.positioning = body.positioning;
  if (body.status !== undefined) map.status = body.status;
  if (body.counter_objections !== undefined) map.counter_objections = toJSON(body.counter_objections);
  if (body.trap_questions !== undefined) map.trap_questions = toJSON(body.trap_questions);
  if (body.proof_point_ids !== undefined) map.proof_point_ids = toJSON(body.proof_point_ids);
  const keys = Object.keys(map);
  if (!keys.length) return error("No updatable fields");
  db.prepare(`UPDATE battle_cards SET ${keys.map((k) => `${k} = ?`).join(", ")} WHERE id = ? AND org_id = ?`).run(
    ...Object.values(map),
    params.id,
    session.org_id
  );
  return json({ ok: true });
}, "manager");

export const DELETE = withAuth(async ({ session, params }) => {
  const info = db.prepare("DELETE FROM battle_cards WHERE id = ? AND org_id = ?").run(params.id, session.org_id);
  if (!info.changes) return error("Not found", 404);
  return json({ ok: true });
}, "manager");
