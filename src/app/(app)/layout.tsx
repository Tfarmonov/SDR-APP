import { redirect } from "next/navigation";
import { getServerSession } from "@/lib/server-session";
import { db } from "@/lib/db";
import { AppShell } from "@/components/AppShell";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const session = getServerSession();
  if (!session) redirect("/login");

  const org = db
    .prepare("SELECT id, name, industry, plan_tier, onboarded FROM organizations WHERE id = ?")
    .get(session.org_id) as
    | { id: string; name: string; industry: string; plan_tier: string; onboarded: number }
    | undefined;
  if (!org) redirect("/login");
  if (!org.onboarded) redirect("/onboarding");

  return (
    <AppShell
      user={{ id: session.uid, name: session.name, email: session.email, role: session.role }}
      org={{ id: org.id, name: org.name, industry: org.industry, plan_tier: org.plan_tier }}
    >
      {children}
    </AppShell>
  );
}
