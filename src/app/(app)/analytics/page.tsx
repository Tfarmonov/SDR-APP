"use client";
import { useEffect, useState } from "react";
import { BarChart3, Users, Sparkles, AlertTriangle } from "lucide-react";
import { api } from "@/lib/client";
import { PageHeader, Spinner, Badge } from "@/components/ui";

interface Usage {
  counts: Record<string, number>;
  drafts: number;
  activeUsers7d: number;
  activity: { type: string; n: number }[];
  topTemplates: { name: string; times_used: number; meetings_booked: number; conversion_rate: number }[];
  objectionMix: { category: string; n: number }[];
  teamActivity: { name: string; role: string; n: number }[];
  gaps: { title: string; templates: number; spin: number }[];
}

export default function AnalyticsPage() {
  const [u, setU] = useState<Usage | null>(null);
  useEffect(() => { api<{ data: Usage }>("/api/analytics/usage").then((r) => setU(r.data)).catch(() => {}); }, []);
  if (!u) return <Spinner />;

  const maxAct = Math.max(1, ...u.activity.map((a) => a.n));
  const maxTeam = Math.max(1, ...u.teamActivity.map((t) => t.n));

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader title="Analytics" subtitle="Usage and content effectiveness across your team (last 7 days)." />

      <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Kpi label="Active users (7d)" value={u.activeUsers7d} icon={Users} />
        <Kpi label="Total content" value={Object.values(u.counts).reduce((a, b) => a + b, 0)} icon={BarChart3} />
        <Kpi label="Call preps" value={u.counts.call_preps} icon={BarChart3} />
        <Kpi label="Drafts to review" value={u.drafts} icon={Sparkles} tone={u.drafts > 0 ? "amber" : undefined} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Activity by type">
          {u.activity.length === 0 ? <Empty /> : (
            <div className="space-y-3">
              {u.activity.sort((a, b) => b.n - a.n).map((a) => (
                <div key={a.type}>
                  <div className="mb-1 flex justify-between text-sm"><span className="capitalize text-navy-300">{a.type.replace(/_/g, " ")}</span><span className="font-mono text-navy-200">{a.n}</span></div>
                  <Bar pct={(a.n / maxAct) * 100} />
                </div>
              ))}
            </div>
          )}
        </Panel>

        <Panel title="Team activity">
          {u.teamActivity.length === 0 ? <Empty /> : (
            <div className="space-y-3">
              {u.teamActivity.map((t) => (
                <div key={t.name}>
                  <div className="mb-1 flex justify-between text-sm"><span className="text-navy-300">{t.name} <span className="text-navy-500">· {t.role}</span></span><span className="font-mono text-navy-200">{t.n}</span></div>
                  <Bar pct={(t.n / maxTeam) * 100} />
                </div>
              ))}
            </div>
          )}
        </Panel>

        <Panel title="Template performance">
          {u.topTemplates.length === 0 ? <Empty /> : (
            <table className="w-full text-sm">
              <thead><tr className="text-left text-xs uppercase text-navy-500"><th className="pb-2">Template</th><th className="pb-2 text-right">Uses</th><th className="pb-2 text-right">Booked</th><th className="pb-2 text-right">Conv.</th></tr></thead>
              <tbody>
                {u.topTemplates.map((t) => (
                  <tr key={t.name} className="border-t border-navy-800"><td className="py-2 pr-2 text-navy-200">{t.name}</td><td className="py-2 text-right font-mono text-navy-300">{t.times_used}</td><td className="py-2 text-right font-mono text-navy-300">{t.meetings_booked}</td><td className="py-2 text-right font-mono text-gold-200">{t.conversion_rate}%</td></tr>
                ))}
              </tbody>
            </table>
          )}
        </Panel>

        <Panel title="Objection categories">
          {u.objectionMix.length === 0 ? <Empty /> : (
            <div className="flex flex-wrap gap-2">
              {u.objectionMix.map((o) => <Badge key={o.category} tone={o.category}>{o.category.replace(/_/g, " ")}: {o.n}</Badge>)}
            </div>
          )}
        </Panel>
      </div>

      {u.gaps.length > 0 && (
        <Panel title="Content gaps" className="mt-4">
          <div className="mb-2 flex items-center gap-2 text-sm text-amber-200"><AlertTriangle size={15} /> Personas missing content:</div>
          <div className="space-y-1.5">
            {u.gaps.map((g) => (
              <div key={g.title} className="flex items-center justify-between text-sm">
                <span className="text-navy-200">{g.title}</span>
                <span className="flex gap-2 text-xs">
                  {g.templates === 0 && <Badge tone="amber">no templates</Badge>}
                  {g.spin === 0 && <Badge tone="amber">no SPIN</Badge>}
                </span>
              </div>
            ))}
          </div>
        </Panel>
      )}
    </div>
  );
}

function Kpi({ label, value, icon: Icon, tone }: { label: string; value: number; icon: any; tone?: string }) {
  return (
    <div className="card p-4">
      <div className="flex items-center justify-between"><span className={`text-2xl font-bold ${tone === "amber" ? "text-amber-300" : "text-navy-50"}`}>{value ?? 0}</span><Icon size={16} className="text-navy-500" /></div>
      <div className="mt-1 text-xs text-navy-400">{label}</div>
    </div>
  );
}
function Panel({ title, children, className }: { title: string; children: React.ReactNode; className?: string }) {
  return <div className={`card p-5 ${className || ""}`}><div className="mb-3 text-sm font-semibold text-navy-200">{title}</div>{children}</div>;
}
function Bar({ pct }: { pct: number }) {
  return <div className="h-2 overflow-hidden rounded-full bg-navy-800"><div className="h-full rounded-full bg-gold-400" style={{ width: `${pct}%` }} /></div>;
}
function Empty() { return <div className="py-6 text-center text-sm text-navy-500">No data yet.</div>; }
