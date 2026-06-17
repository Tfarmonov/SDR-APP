import { NextRequest } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { verifyPassword, signToken, SESSION_COOKIE, SessionClaims, Role } from "@/lib/auth";
import { json, error, track } from "@/lib/api";

const schema = z.object({ email: z.string().email(), password: z.string().min(1) });

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return error("Invalid input");
  const { email, password } = parsed.data;

  const user = db
    .prepare("SELECT id, org_id, name, email, password_hash, role, status FROM users WHERE email = ?")
    .get(email.toLowerCase()) as
    | { id: string; org_id: string; name: string; email: string; password_hash: string; role: Role; status: string }
    | undefined;

  if (!user || !verifyPassword(password, user.password_hash)) return error("Invalid email or password", 401);
  if (user.status === "disabled") return error("This account has been disabled", 403);

  const org = db.prepare("SELECT id, name, onboarded FROM organizations WHERE id = ?").get(user.org_id) as
    | { id: string; name: string; onboarded: number }
    | undefined;

  const claims: SessionClaims = { uid: user.id, org_id: user.org_id, role: user.role, email: user.email, name: user.name };
  const token = signToken(claims);
  track(user.org_id, user.id, "login");

  const res = json({
    user: { id: user.id, name: user.name, email: user.email, role: user.role },
    org: { id: org?.id, name: org?.name, onboarded: Boolean(org?.onboarded) },
  });
  res.cookies.set(SESSION_COOKIE, token, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 7 });
  return res;
}
