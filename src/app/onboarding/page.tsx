import { redirect } from "next/navigation";
import { getServerSession } from "@/lib/server-session";
import { db } from "@/lib/db";
import { OnboardingWizard } from "@/components/OnboardingWizard";

export default async function OnboardingPage() {
  const session = getServerSession();
  if (!session) redirect("/login");
  // Only admins run onboarding; others go straight to the app.
  if (session.role !== "admin") redirect("/dashboard");
  const org = await db.get<{ name: string; industry: string; onboarded: number }>(
    "SELECT name, industry, onboarded FROM organizations WHERE id = ?",
    session.org_id
  );
  if (org?.onboarded) redirect("/dashboard");
  return <OnboardingWizard initialName={org?.name || ""} initialIndustry={org?.industry || "b2b_saas"} />;
}
