import { withAuth, json, error, track } from "@/lib/api";
import { db, uid } from "@/lib/db";
import { hashPassword } from "@/lib/auth";
import { z } from "zod";

export const GET = withAuth(async ({ session }) => {
  const rows = db
    .prepare("SELECT id, name, email, role, status, territory, created_at FROM users WHERE org_id = ? ORDER BY created_at ASC")
    .all(session.org_id);
  return json({ data: rows });
}, "manager");

const inviteSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  role: z.enum(["admin", "manager", "sdr"]).default("sdr"),
  territory: z.string().optional(),
  password: z.string().min(8).optional(),
});

// Invite a user. In a hosted deployment this would email a magic link; here we
// create the account directly with a temporary password the admin can share.
export const POST = withAuth(async ({ req, session }) => {
  const body = await req.json().catch(() => null);
  const parsed = inviteSchema.safeParse(body);
  if (!parsed.success) return error(parsed.error.issues[0]?.message || "Invalid input");
  const { name, email, role, territory } = parsed.data;
  if (db.prepare("SELECT id FROM users WHERE email = ?").get(email.toLowerCase())) return error("Email already in use", 409);
  const tempPassword = parsed.data.password || "Welcome" + Math.random().toString(36).slice(2, 8) + "!";
  const id = uid("usr_");
  db.prepare(
    "INSERT INTO users (id, org_id, name, email, password_hash, role, status, territory) VALUES (?, ?, ?, ?, ?, ?, 'active', ?)"
  ).run(id, session.org_id, name, email.toLowerCase(), hashPassword(tempPassword), role, territory ?? null);
  track(session.org_id, session.uid, "user_invite", "user", id);
  return json({ data: { id, name, email, role, temp_password: tempPassword } }, 201);
}, "admin");
