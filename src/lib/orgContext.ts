import { db, fromJSON } from "./db";
import { OrgContext } from "./ai";

export function loadOrgContext(orgId: string): OrgContext {
  const org = db.prepare("SELECT name, industry FROM organizations WHERE id = ?").get(orgId) as
    | { name: string; industry: string }
    | undefined;
  const profile = db.prepare("SELECT * FROM company_profiles WHERE org_id = ?").get(orgId) as any;
  return {
    companyName: org?.name || "Your Company",
    industry: org?.industry || "b2b_saas",
    elevatorPitch: profile?.elevator_pitch || undefined,
    valueProps: profile ? fromJSON<string[]>(profile.value_props, []) : [],
    pricingModel: profile?.pricing_model || undefined,
  };
}
