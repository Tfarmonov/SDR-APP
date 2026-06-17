import { withAuth, json } from "@/lib/api";
import { db } from "@/lib/db";

export const GET = withAuth(async ({ session }) => {
  const org = db.prepare("SELECT id, name, industry, plan_tier, onboarded, ai_enabled FROM organizations WHERE id = ?").get(session.org_id) as
    | { id: string; name: string; industry: string; plan_tier: string; onboarded: number; ai_enabled: number }
    | undefined;
  return json({
    user: { id: session.uid, name: session.name, email: session.email, role: session.role },
    org: org
      ? { ...org, onboarded: Boolean(org.onboarded), ai_enabled: Boolean(org.ai_enabled) }
      : null,
  });
});
