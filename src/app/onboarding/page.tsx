import { redirect } from "next/navigation";
import { getServerSession } from "@/lib/server-session";
import { db } from "@/lib/db";
import { OnboardingWizard } from "@/components/OnboardingWizard";

export default function OnboardingPage() {
  const session = getServerSession();
  if (!session) redirect("/login");
  // Only admins run onboarding; others go straight to the app.
  if (session.role !== "admin") redirect("/dashboard");
  const org = db.prepare("SELECT name, industry, onboarded FROM organizations WHERE id = ?").get(session.org_id) as
    | { name: string; industry: string; onboarded: number }
    | undefined;
  if (org?.onboarded) redirect("/dashboard");
  return <OnboardingWizard initialName={org?.name || ""} initialIndustry={org?.industry || "b2b_saas"} />;
}
