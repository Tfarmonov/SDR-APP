"use client";
import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Swords, Sparkles, Search, Loader2, ExternalLink, Target, Shield, AlertTriangle } from "lucide-react";
import { api } from "@/lib/client";
import { PageHeader, Spinner, EmptyState, CopyButton, Badge } from "@/components/ui";
import { SlideOver } from "@/components/SlideOver";
import { useToast } from "@/components/Toast";
import { useMe } from "@/components/useMe";

interface BattleCard {
  id: string;
  competitor_id: string;
  competitor_name: string;
  competitor_website?: string;
  market_position?: string;
  positioning: string;
  counter_objections: { strength: string; counter: string }[];
  trap_questions: string[];
  competitor_strengths: string[];
  competitor_weaknesses: string[];
  status: string;
}

export default function BattleCardsPage() {
  const { can } = useMe();
  const { toast } = useToast();
  const params = useSearchParams();
  const [cards, setCards] = useState<BattleCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [active, setActive] = useState<BattleCard | null>(null);
  const [generating, setGenerating] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api<{ data: BattleCard[] }>("/api/battlecards");
      setCards(res.data);
      const focus = params.get("focus");
      if (focus) setActive(res.data.find((c) => c.id === focus) || null);
    } finally {
      setLoading(false);
    }
  }, [params]);

  useEffect(() => { load(); }, [load]);

  async function generate(card: BattleCard) {
    setGenerating(card.competitor_id);
    try {
      const res = await api<{ source: string }>("/api/ai/generate-battlecard", {
        method: "POST",
        json: { competitor_id: card.competitor_id },
      });
      toast(`Battle card regenerated${res.source === "fallback" ? " (template engine)" : " with AI"} — saved as draft`);
      await load();
    } catch (e) {
      toast(e instanceof Error ? e.message : "Generation failed", "error");
    } finally {
      setGenerating(null);
    }
  }

  const filtered = cards.filter((c) => c.competitor_name.toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        title="Battle Cards"
        subtitle="Side-by-side competitive intelligence for live prospect interactions."
      />

      <div className="mb-4 flex items-center gap-2">
        <div className="relative flex-1 sm:max-w-xs">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-navy-500" />
          <input className="input pl-9" placeholder="Filter competitors…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
      </div>

      {loading ? (
        <Spinner />
      ) : filtered.length === 0 ? (
        <EmptyState icon={<Swords size={40} />} title="No battle cards yet" subtitle="Add competitors in Admin, then generate battle cards here." />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((c) => (
            <div key={c.id} className="card flex flex-col p-5 transition-colors hover:border-gold-400/40">
              <div className="mb-2 flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-navy-50">{c.competitor_name}</span>
                  {c.status === "draft" && <Badge tone="draft">draft</Badge>}
                </div>
              </div>
              {c.market_position && <div className="mb-2 text-xs text-navy-400">{c.market_position}</div>}
              <p className="line-clamp-3 flex-1 text-sm text-navy-300">{c.positioning || "No positioning yet."}</p>
              <div className="mt-4 flex items-center gap-2">
                <button className="btn-outline flex-1" onClick={() => setActive(c)}>Open</button>
                {can("manager") && (
                  <button className="btn-ghost px-2" onClick={() => generate(c)} disabled={generating === c.competitor_id} title="Regenerate with AI">
                    {generating === c.competitor_id ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} className="text-gold-300" />}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <SlideOver
        open={!!active}
        onClose={() => setActive(null)}
        title={active?.competitor_name}
        subtitle={active?.market_position}
        width="max-w-2xl"
      >
        {active && (
          <div className="space-y-6">
            {active.competitor_website && (
              <a href={active.competitor_website} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-sm text-gold-300 hover:underline">
                {active.competitor_website} <ExternalLink size={13} />
              </a>
            )}

            <Section icon={<Target size={15} />} title="Our positioning" copy={active.positioning}>
              <p className="whitespace-pre-wrap text-sm text-navy-200">{active.positioning}</p>
            </Section>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="card p-4">
                <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-emerald-300"><Shield size={15} /> Their strengths</div>
                <ul className="space-y-1.5 text-sm text-navy-300">
                  {active.competitor_strengths.length ? active.competitor_strengths.map((s, i) => <li key={i}>• {s}</li>) : <li className="text-navy-500">—</li>}
                </ul>
              </div>
              <div className="card p-4">
                <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-red-300"><AlertTriangle size={15} /> Their weaknesses</div>
                <ul className="space-y-1.5 text-sm text-navy-300">
                  {active.competitor_weaknesses.length ? active.competitor_weaknesses.map((s, i) => <li key={i}>• {s}</li>) : <li className="text-navy-500">—</li>}
                </ul>
              </div>
            </div>

            <Section icon={<Shield size={15} />} title="Counter-positioning">
              <div className="space-y-3">
                {active.counter_objections.length ? active.counter_objections.map((co, i) => (
                  <div key={i} className="card p-3">
                    <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-navy-400">If they say</div>
                    <div className="mb-2 text-sm italic text-navy-200">“{co.strength}”</div>
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm text-navy-100">{co.counter}</p>
                      <CopyButton text={co.counter} />
                    </div>
                  </div>
                )) : <div className="text-sm text-navy-500">—</div>}
              </div>
            </Section>

            <Section icon={<AlertTriangle size={15} />} title="Landmine questions">
              <div className="space-y-2">
                {active.trap_questions.length ? active.trap_questions.map((tq, i) => (
                  <div key={i} className="flex items-start justify-between gap-2 rounded-lg border border-navy-800 bg-navy-950/50 p-3">
                    <p className="text-sm text-navy-200">{tq}</p>
                    <CopyButton text={tq} />
                  </div>
                )) : <div className="text-sm text-navy-500">—</div>}
              </div>
            </Section>
          </div>
        )}
      </SlideOver>
    </div>
  );
}

function Section({ icon, title, children, copy }: { icon: React.ReactNode; title: string; children: React.ReactNode; copy?: string }) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm font-semibold text-navy-100">{icon} {title}</div>
        {copy && <CopyButton text={copy} />}
      </div>
      {children}
    </div>
  );
}
