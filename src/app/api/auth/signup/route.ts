import { NextRequest } from "next/server";
import { z } from "zod";
import { db, uid } from "@/lib/db";
import { hashPassword, signToken, SESSION_COOKIE, SessionClaims } from "@/lib/auth";
import { json, error, track } from "@/lib/api";

const schema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(8),
  company: z.string().min(1),
  industry: z.string().default("b2b_saas"),
});

// Creates a brand-new organization + its first Admin user (the org owner).
export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return error(parsed.error.issues[0]?.message || "Invalid input");
  const { name, email, password, company, industry } = parsed.data;

  const exists = await db.get("SELECT id FROM users WHERE email = ?", email.toLowerCase());
  if (exists) return error("An account with that email already exists", 409);

  const orgId = uid("org_");
  const userId = uid("usr_");
  const subdomain = company.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) + "-" + orgId.slice(-4);

  await db.tx(async () => {
    await db.run(
      `INSERT INTO organizations (id, name, industry, subdomain, plan_tier, onboarded) VALUES (?, ?, ?, ?, 'team', 0)`,
      orgId, company, industry, subdomain
    );
    await db.run(
      `INSERT INTO users (id, org_id, name, email, password_hash, role, status) VALUES (?, ?, ?, ?, ?, 'admin', 'active')`,
      userId, orgId, name, email.toLowerCase(), hashPassword(password)
    );
  });

  const claims: SessionClaims = { uid: userId, org_id: orgId, role: "admin", email: email.toLowerCase(), name };
  const token = signToken(claims);
  track(orgId, userId, "signup");

  const res = json({ user: { id: userId, name, email, role: "admin" }, org: { id: orgId, name: company, onboarded: false } }, 201);
  res.cookies.set(SESSION_COOKIE, token, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 7 });
  return res;
}
