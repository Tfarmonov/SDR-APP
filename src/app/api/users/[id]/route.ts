import { withAuth, json, error } from "@/lib/api";
import { db } from "@/lib/db";
import { z } from "zod";

const schema = z.object({
  role: z.enum(["admin", "manager", "sdr"]).optional(),
  status: z.enum(["active", "disabled"]).optional(),
  territory: z.string().optional(),
});

export const PUT = withAuth(async ({ req, session, params }) => {
  const target = db.prepare("SELECT id, role FROM users WHERE id = ? AND org_id = ?").get(params.id, session.org_id) as
    | { id: string; role: string }
    | undefined;
  if (!target) return error("Not found", 404);
  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return error("Invalid input");

  // Guard: don't allow demoting/disabling the last admin.
  if ((parsed.data.role && parsed.data.role !== "admin" && target.role === "admin") || parsed.data.status === "disabled") {
    const admins = (db.prepare("SELECT COUNT(*) n FROM users WHERE org_id = ? AND role = 'admin' AND status = 'active'").get(session.org_id) as any).n;
    if (target.role === "admin" && admins <= 1) return error("Cannot remove the last active admin", 400);
  }

  const map: Record<string, unknown> = {};
  for (const k of ["role", "status", "territory"] as const) if (parsed.data[k] !== undefined) map[k] = parsed.data[k];
  if (!Object.keys(map).length) return error("No changes");
  db.prepare(`UPDATE users SET ${Object.keys(map).map((k) => `${k} = ?`).join(", ")} WHERE id = ? AND org_id = ?`).run(
    ...Object.values(map),
    params.id,
    session.org_id
  );
  return json({ ok: true });
}, "admin");

export const DELETE = withAuth(async ({ session, params }) => {
  if (params.id === session.uid) return error("You cannot delete your own account", 400);
  const target = db.prepare("SELECT role FROM users WHERE id = ? AND org_id = ?").get(params.id, session.org_id) as { role: string } | undefined;
  if (!target) return error("Not found", 404);
  if (target.role === "admin") {
    const admins = (db.prepare("SELECT COUNT(*) n FROM users WHERE org_id = ? AND role = 'admin'").get(session.org_id) as any).n;
    if (admins <= 1) return error("Cannot delete the last admin", 400);
  }
  db.prepare("DELETE FROM users WHERE id = ? AND org_id = ?").run(params.id, session.org_id);
  return json({ ok: true });
}, "admin");
