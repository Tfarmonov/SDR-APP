import { withAuth, json, error, track } from "@/lib/api";
import { runOnboarding, OnboardingInput } from "@/lib/onboarding";

// Run the onboarding generation pipeline for the current org (admin only).
export const POST = withAuth(async ({ req, session }) => {
  const body = (await req.json().catch(() => null)) as OnboardingInput | null;
  if (!body?.company?.name || !body?.company?.industry) return error("company name and industry are required");
  const result = await runOnboarding(session.org_id, session.uid, body);
  track(session.org_id, session.uid, "onboarding_complete", undefined, undefined, result as any);
  return json({ data: result });
}, "admin");
