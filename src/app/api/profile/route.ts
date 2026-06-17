import { withAuth, json, error } from "@/lib/api";
import { db, uid, fromJSON, toJSON } from "@/lib/db";

const FIELDS = ["elevator_pitch", "description", "value_props", "pricing_model", "website", "founded", "headcount"];

export const GET = withAuth(async ({ session }) => {
  const row = db.prepare("SELECT * FROM company_profiles WHERE org_id = ?").get(session.org_id) as any;
  const org = db.prepare("SELECT name, industry, plan_tier FROM organizations WHERE id = ?").get(session.org_id);
  return json({
    data: row ? { ...row, value_props: fromJSON(row.value_props, []) } : null,
    org,
  });
});

export const PUT = withAuth(async ({ req, session }) => {
  const body = await req.json().catch(() => null);
  if (!body) return error("Invalid body");
  const values: Record<string, unknown> = {};
  for (const f of FIELDS) {
    if (body[f] === undefined) continue;
    values[f] = f === "value_props" ? toJSON(body[f]) : body[f];
  }
  const existing = db.prepare("SELECT id FROM company_profiles WHERE org_id = ?").get(session.org_id) as { id: string } | undefined;
  if (existing) {
    const keys = Object.keys(values);
    if (keys.length) {
      db.prepare(
        `UPDATE company_profiles SET ${keys.map((k) => `${k} = ?`).join(", ")}, updated_at = datetime('now') WHERE org_id = ?`
      ).run(...Object.values(values), session.org_id);
    }
  } else {
    const keys = Object.keys(values);
    db.prepare(
      `INSERT INTO company_profiles (id, org_id${keys.length ? ", " + keys.join(", ") : ""}) VALUES (?, ?${keys.map(() => ", ?").join("")})`
    ).run(uid("cp_"), session.org_id, ...Object.values(values));
  }
  // Allow admins to update org-level name/industry from the same form
  if (body.name || body.industry) {
    db.prepare("UPDATE organizations SET name = COALESCE(?, name), industry = COALESCE(?, industry) WHERE id = ?").run(
      body.name ?? null,
      body.industry ?? null,
      session.org_id
    );
  }
  const row = db.prepare("SELECT * FROM company_profiles WHERE org_id = ?").get(session.org_id) as any;
  return json({ data: { ...row, value_props: fromJSON(row.value_props, []) } });
}, "manager");
