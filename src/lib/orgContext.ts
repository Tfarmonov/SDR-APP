import { db, fromJSON } from "./db";
import { OrgContext } from "./ai";

export async function loadOrgContext(orgId: string): Promise<OrgContext> {
  const org = await db.get<{ name: string; industry: string }>(
    "SELECT name, industry FROM organizations WHERE id = ?",
    orgId
  );
  const profile = (await db.get("SELECT * FROM company_profiles WHERE org_id = ?", orgId)) as any;
  return {
    companyName: org?.name || "Your Company",
    industry: org?.industry || "b2b_saas",
    elevatorPitch: profile?.elevator_pitch || undefined,
    valueProps: profile ? fromJSON<string[]>(profile.value_props, []) : [],
    pricingModel: profile?.pricing_model || undefined,
  };
}
