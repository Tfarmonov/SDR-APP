"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Swords, Mail, MessageSquareWarning, HelpCircle, PhoneCall, Trophy, Users, Building2,
  ArrowRight, Sparkles, Activity,
} from "lucide-react";
import { api } from "@/lib/client";
import { Spinner } from "@/components/ui";

interface Usage {
  counts: Record<string, number>;
  drafts: number;
  activeUsers7d: number;
  activity: { type: string; n: number }[];
  topTemplates: { name: string; times_used: number; conversion_rate: number }[];
}

const TILES = [
  { href: "/battlecards", label: "Battle Cards", icon: Swords, key: "battlecards", desc: "Competitive intel, ready to deploy" },
  { href: "/templates", label: "Email Templates", icon: Mail, key: "templates", desc: "Persona-targeted outreach" },
  { href: "/objections", label: "Objections", icon: MessageSquareWarning, key: "objections", desc: "Tested VCRR responses" },
  { href: "/spin", label: "SPIN Bank", icon: HelpCircle, key: "spin", desc: "Discovery questions by type" },
  { href: "/callprep", label: "Call Prep", icon: PhoneCall, key: "call_preps", desc: "One-pagers in 30 seconds" },
  { href: "/admin", label: "Proof Points", icon: Trophy, key: "proofpoints", desc: "Customer wins & metrics" },
];

export default function DashboardPage() {
  const [usage, setUsage] = useState<Usage | null>(null);
  const [me, setMe] = useState<{ name: string } | null>(null);

  useEffect(() => {
    api<{ data: Usage }>("/api/analytics/usage").then((r) => setUsage(r.data)).catch(() => {});
    api<{ user: { name: string } }>("/api/auth/me").then((r) => setMe(r.user)).catch(() => {});
  }, []);

  if (!usage) return <Spinner label="Loading your command center…" />;

  const first = me?.name?.split(" ")[0] || "there";

  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-navy-50">Welcome back, {first} 👋</h1>
        <p className="mt-1 text-sm text-navy-400">
          Press <kbd className="rounded border border-navy-700 px-1.5 font-mono text-[11px]">⌘K</kbd> anywhere to search your whole command center.
        </p>
      </div>

      {usage.drafts > 0 && (
        <Link href="/admin?tab=review" className="card mb-6 flex items-center gap-3 border-amber-500/30 bg-amber-500/5 p-4 hover:bg-amber-500/10">
          <Sparkles className="text-amber-300" size={20} />
          <div className="flex-1">
            <div className="text-sm font-semibold text-amber-100">{usage.drafts} AI-generated item{usage.drafts === 1 ? "" : "s"} awaiting review</div>
            <div className="text-xs text-amber-200/70">Approve drafts to publish them into your active content library.</div>
          </div>
          <ArrowRight size={18} className="text-amber-300" />
        </Link>
      )}

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        <Stat label="Active users (7d)" value={usage.activeUsers7d} icon={Users} />
        <Stat label="Competitors" value={usage.counts.competitors} icon={Building2} />
        <Stat label="Personas" value={usage.counts.personas} icon={Users} />
        <Stat label="Templates" value={usage.counts.templates} icon={Mail} />
        <Stat label="Objections" value={usage.counts.objections} icon={MessageSquareWarning} />
        <Stat label="Call preps" value={usage.counts.call_preps} icon={PhoneCall} />
      </div>

      <h2 className="mb-3 mt-8 text-sm font-semibold uppercase tracking-wide text-navy-400">Modules</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {TILES.map((t) => (
          <Link key={t.href} href={t.href} className="card group flex items-start gap-4 p-5 transition-colors hover:border-gold-400/40 hover:bg-navy-900">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-gold-400/15 text-gold-300">
              <t.icon size={22} />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-navy-50">{t.label}</span>
                <span className="text-xs text-navy-500">{usage.counts[t.key] ?? 0}</span>
              </div>
              <div className="mt-0.5 text-sm text-navy-400">{t.desc}</div>
            </div>
            <ArrowRight size={18} className="text-navy-600 transition-transform group-hover:translate-x-1 group-hover:text-gold-300" />
          </Link>
        ))}
      </div>

      <div className="mt-8 grid gap-4 lg:grid-cols-2">
        <div className="card p-5">
          <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-navy-200"><Activity size={16} /> Activity (last 7 days)</div>
          {usage.activity.length === 0 ? (
            <div className="py-6 text-center text-sm text-navy-500">No activity yet — start searching and copying content.</div>
          ) : (
            <div className="space-y-2">
              {usage.activity.map((a) => (
                <div key={a.type} className="flex items-center justify-between text-sm">
                  <span className="capitalize text-navy-300">{a.type.replace(/_/g, " ")}</span>
                  <span className="font-mono text-navy-100">{a.n}</span>
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="card p-5">
          <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-navy-200"><Trophy size={16} /> Top templates</div>
          {usage.topTemplates.length === 0 ? (
            <div className="py-6 text-center text-sm text-navy-500">No templates yet.</div>
          ) : (
            <div className="space-y-2">
              {usage.topTemplates.map((t) => (
                <div key={t.name} className="flex items-center justify-between gap-3 text-sm">
                  <span className="truncate text-navy-200">{t.name}</span>
                  <span className="shrink-0 font-mono text-xs text-navy-400">{t.times_used} uses · {t.conversion_rate}%</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value, icon: Icon }: { label: string; value: number; icon: any }) {
  return (
    <div className="card p-4">
      <div className="flex items-center justify-between">
        <span className="text-2xl font-bold text-navy-50">{value ?? 0}</span>
        <Icon size={16} className="text-navy-500" />
      </div>
      <div className="mt-1 text-xs text-navy-400">{label}</div>
    </div>
  );
}
