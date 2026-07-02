import { withAuth, json, error } from "@/lib/api";
import { db, uid, fromJSON, toJSON } from "@/lib/db";

const FIELDS = ["elevator_pitch", "description", "value_props", "pricing_model", "website", "founded", "headcount"];

export const GET = withAuth(async ({ session }) => {
  const row = (await db.get("SELECT * FROM company_profiles WHERE org_id = ?", session.org_id)) as any;
  const org = await db.get("SELECT name, industry, plan_tier FROM organizations WHERE id = ?", session.org_id);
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
  const existing = await db.get<{ id: string }>("SELECT id FROM company_profiles WHERE org_id = ?", session.org_id);
  if (existing) {
    const keys = Object.keys(values);
    if (keys.length) {
      await db.run(
        `UPDATE company_profiles SET ${keys.map((k) => `${k} = ?`).join(", ")}, updated_at = datetime('now') WHERE org_id = ?`,
        ...Object.values(values), session.org_id
      );
    }
  } else {
    const keys = Object.keys(values);
    await db.run(
      `INSERT INTO company_profiles (id, org_id${keys.length ? ", " + keys.join(", ") : ""}) VALUES (?, ?${keys.map(() => ", ?").join("")})`,
      uid("cp_"), session.org_id, ...Object.values(values)
    );
  }
  // Allow admins to update org-level name/industry from the same form
  if (body.name || body.industry) {
    await db.run(
      "UPDATE organizations SET name = COALESCE(?, name), industry = COALESCE(?, industry) WHERE id = ?",
      body.name ?? null,
      body.industry ?? null,
      session.org_id
    );
  }
  const row = (await db.get("SELECT * FROM company_profiles WHERE org_id = ?", session.org_id)) as any;
  return json({ data: { ...row, value_props: fromJSON(row.value_props, []) } });
}, "manager");
