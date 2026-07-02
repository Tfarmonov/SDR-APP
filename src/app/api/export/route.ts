import { withAuth, json } from "@/lib/api";
import { db } from "@/lib/db";

// Data portability (spec §7.3): full JSON export of all org data. Admin only.
export const GET = withAuth(async ({ session }) => {
  const org = session.org_id;
  const tables = [
    "organizations", "users", "company_profiles", "competitors", "personas",
    "battle_cards", "templates", "objection_handlers", "spin_questions", "proof_points", "call_preps",
    "accounts", "contacts", "activities",
  ];
  const data: Record<string, unknown[]> = {};
  for (const t of tables) {
    const scope = t === "organizations" ? "id = ?" : "org_id = ?";
    const rows = (await db.all(`SELECT * FROM ${t} WHERE ${scope}`, org)) as any[];
    // Never export password hashes.
    if (t === "users") rows.forEach((r) => delete r.password_hash);
    data[t] = rows;
  }
  const res = json({ exported_at: new Date().toISOString(), org_id: org, data });
  res.headers.set("Content-Disposition", `attachment; filename="sdr-export-${org}.json"`);
  return res;
}, "admin");
