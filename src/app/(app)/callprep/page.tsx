"use client";
import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { PhoneCall, Loader2, Printer, Clock, Trash2, Target, HelpCircle, Swords, Trophy, Quote } from "lucide-react";
import { api } from "@/lib/client";
import { PageHeader, Spinner, EmptyState, CopyButton, Badge } from "@/components/ui";
import { useToast } from "@/components/Toast";

interface Competitor { id: string; name: string; }
interface Prep {
  id: string; prospect_name: string; prospect_title: string; prospect_company?: string;
  content: {
    persona: { title: string; department?: string; pain_points: string[]; priorities: string[] } | null;
    persona_match_score: number;
    suggested_opening: string;
    spin_questions: Record<string, string[]>;
    battlecard: { positioning: string; trap_questions: string[] } | null;
    competitor: { name: string } | null;
    proof_points: { customer_name?: string; metric: string; context: string }[];
    terminology: string[];
    compliance_note: string;
  };
}

export default function CallPrepPage() {
  const { toast } = useToast();
  const params = useSearchParams();
  const [competitors, setCompetitors] = useState<Competitor[]>([]);
  const [history, setHistory] = useState<any[]>([]);
  // Prefilled when arriving via "Prep call" on a contact.
  const [form, setForm] = useState({
    prospect_name: params.get("name") || "",
    prospect_title: params.get("title") || "",
    prospect_company: params.get("company") || "",
    competitor_id: "",
    contact_id: params.get("contact_id") || "",
  });
  const [prep, setPrep] = useState<Prep | null>(null);
  const [loading, setLoading] = useState(false);
  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const loadAux = useCallback(async () => {
    const [c, h] = await Promise.all([
      api<{ data: Competitor[] }>("/api/competitors"),
      api<{ data: any[] }>("/api/callprep/history"),
    ]);
    setCompetitors(c.data); setHistory(h.data);
  }, []);
  useEffect(() => { loadAux(); }, [loadAux]);

  async function generate(e: React.FormEvent) {
    e.preventDefault();
    if (!form.prospect_name || !form.prospect_title) return toast("Name and title are required", "error");
    setLoading(true);
    try {
      const res = await api<{ data: Prep }>("/api/callprep", { method: "POST", json: form });
      setPrep(res.data);
      loadAux();
    } catch (e) { toast(e instanceof Error ? e.message : "Failed", "error"); } finally { setLoading(false); }
  }
  async function openPrep(id: string) {
    const res = await api<{ data: any }>(`/api/callprep/${id}`);
    setPrep({ ...res.data });
  }
  async function remove(id: string) {
    if (!confirm("Delete this call prep?")) return;
    await api(`/api/callprep/${id}`, { method: "DELETE" }); toast("Deleted"); loadAux();
    if (prep?.id === id) setPrep(null);
  }

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader title="Call Prep Generator" subtitle="Auto-assemble a one-page prep for any prospect in seconds." />

      <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
        <div className="space-y-4">
          <form onSubmit={generate} className="card space-y-3 p-5">
            <div><label className="label">Prospect name *</label><input className="input" value={form.prospect_name} onChange={(e) => set("prospect_name", e.target.value)} placeholder="Jane Smith" /></div>
            <div><label className="label">Title *</label><input className="input" value={form.prospect_title} onChange={(e) => set("prospect_title", e.target.value)} placeholder="Director of Procurement" /></div>
            <div><label className="label">Company</label><input className="input" value={form.prospect_company} onChange={(e) => set("prospect_company", e.target.value)} placeholder="City of Riverside" /></div>
            <div><label className="label">Incumbent competitor</label>
              <select className="input" value={form.competitor_id} onChange={(e) => set("competitor_id", e.target.value)}>
                <option value="">None / unknown</option>
                {competitors.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <button className="btn-primary w-full" disabled={loading}>{loading ? <Loader2 size={16} className="animate-spin" /> : <PhoneCall size={16} />} Generate prep</button>
          </form>

          <div className="card p-5">
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-navy-200"><Clock size={15} /> Recent preps</div>
            {history.length === 0 ? <div className="text-sm text-navy-500">None yet.</div> : (
              <div className="space-y-1.5">
                {history.slice(0, 8).map((h) => (
                  <div key={h.id} className="group flex items-center gap-2">
                    <button onClick={() => openPrep(h.id)} className="min-w-0 flex-1 rounded-md px-2 py-1.5 text-left text-sm hover:bg-navy-800">
                      <div className="truncate text-navy-100">{h.prospect_name}</div>
                      <div className="truncate text-xs text-navy-500">{h.prospect_title}{h.prospect_company ? ` · ${h.prospect_company}` : ""}</div>
                    </button>
                    <button className="btn-ghost px-1.5 py-1 text-red-300 opacity-0 group-hover:opacity-100" onClick={() => remove(h.id)}><Trash2 size={13} /></button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div>
          {!prep ? (
            <EmptyState icon={<PhoneCall size={40} />} title="Your prep will appear here" subtitle="Enter a prospect's name and title — we'll match the persona and assemble SPIN questions, the right battle card, and proof points." />
          ) : (
            <PrepSheet prep={prep} />
          )}
        </div>
      </div>
    </div>
  );
}

function PrepSheet({ prep }: { prep: Prep }) {
  const c = prep.content;
  const fullText = buildText(prep);
  return (
    <div className="card p-6 print:border-0 print:bg-white print:text-black" id="prep-sheet">
      <div className="mb-4 flex items-start justify-between gap-3 border-b border-navy-800 pb-4 print:hidden">
        <div>
          <h2 className="text-xl font-bold text-navy-50">{prep.prospect_name}</h2>
          <div className="text-sm text-navy-400">{prep.prospect_title}{prep.prospect_company ? ` · ${prep.prospect_company}` : ""}</div>
        </div>
        <div className="flex gap-2">
          <CopyButton text={fullText} label="full call prep" />
          <button className="btn-ghost px-2 py-1 text-xs" onClick={() => window.print()}><Printer size={14} /> Print</button>
        </div>
      </div>

      <div className="space-y-5">
        <div className="flex flex-wrap items-center gap-2">
          {c.persona ? (
            <>
              <Badge tone="gold">Matched persona: {c.persona.title}</Badge>
              <span className="text-xs text-navy-500">{Math.round(c.persona_match_score * 100)}% confidence</span>
            </>
          ) : <Badge tone="amber">No persona match — generic prep</Badge>}
          {c.competitor && <Badge tone="red">vs {c.competitor.name}</Badge>}
        </div>

        <Block icon={<Quote size={15} />} title="Suggested opening">
          <p className="text-sm text-navy-200">{c.suggested_opening}</p>
        </Block>

        {c.persona && (
          <Block icon={<Target size={15} />} title="What they care about">
            <div className="grid gap-3 sm:grid-cols-2">
              <div><div className="mb-1 text-xs font-semibold uppercase text-navy-500">Pain points</div><ul className="space-y-1 text-sm text-navy-300">{c.persona.pain_points.map((p, i) => <li key={i}>• {p}</li>)}</ul></div>
              <div><div className="mb-1 text-xs font-semibold uppercase text-navy-500">Priorities</div><ul className="space-y-1 text-sm text-navy-300">{c.persona.priorities.map((p, i) => <li key={i}>• {p}</li>)}</ul></div>
            </div>
          </Block>
        )}

        <Block icon={<HelpCircle size={15} />} title="Top SPIN questions">
          <div className="grid gap-3 sm:grid-cols-2">
            {(["S", "P", "I", "N"] as const).map((t) => (
              (c.spin_questions[t]?.length ?? 0) > 0 && (
                <div key={t}>
                  <div className="mb-1 flex items-center gap-1.5"><Badge tone={t}>{t}</Badge></div>
                  <ul className="space-y-1 text-sm text-navy-300">{c.spin_questions[t].map((q, i) => <li key={i}>• {q}</li>)}</ul>
                </div>
              )
            ))}
          </div>
        </Block>

        {c.battlecard && (
          <Block icon={<Swords size={15} />} title={`Battle card${c.competitor ? `: ${c.competitor.name}` : ""}`}>
            <p className="mb-2 text-sm text-navy-200">{c.battlecard.positioning}</p>
            {c.battlecard.trap_questions?.length > 0 && (
              <>
                <div className="mb-1 text-xs font-semibold uppercase text-navy-500">Landmine questions</div>
                <ul className="space-y-1 text-sm text-navy-300">{c.battlecard.trap_questions.map((q, i) => <li key={i}>• {q}</li>)}</ul>
              </>
            )}
          </Block>
        )}

        {c.proof_points.length > 0 && (
          <Block icon={<Trophy size={15} />} title="Proof points">
            <div className="space-y-2">
              {c.proof_points.map((p, i) => (
                <div key={i} className="rounded-lg border border-navy-800 bg-navy-950/40 p-3 text-sm">
                  <span className="font-semibold text-gold-200">{p.metric}</span>
                  {p.customer_name && <span className="text-navy-400"> — {p.customer_name}</span>}
                  {p.context && <p className="mt-0.5 text-navy-400">{p.context}</p>}
                </div>
              ))}
            </div>
          </Block>
        )}

        {c.compliance_note && <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-3 text-xs text-amber-200/80">⚠ {c.compliance_note}</div>}
      </div>
    </div>
  );
}

function Block({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-navy-100">{icon} {title}</div>
      {children}
    </div>
  );
}

function buildText(prep: Prep): string {
  const c = prep.content;
  const lines = [`CALL PREP — ${prep.prospect_name} (${prep.prospect_title}${prep.prospect_company ? `, ${prep.prospect_company}` : ""})`, ""];
  if (c.persona) lines.push(`Persona: ${c.persona.title}`);
  lines.push(`Opening: ${c.suggested_opening}`, "");
  lines.push("SPIN QUESTIONS:");
  (["S", "P", "I", "N"] as const).forEach((t) => (c.spin_questions[t] || []).forEach((q) => lines.push(`  [${t}] ${q}`)));
  if (c.battlecard) { lines.push("", `BATTLE CARD: ${c.battlecard.positioning}`); (c.battlecard.trap_questions || []).forEach((q) => lines.push(`  - ${q}`)); }
  if (c.proof_points.length) { lines.push("", "PROOF POINTS:"); c.proof_points.forEach((p) => lines.push(`  - ${p.metric}${p.customer_name ? ` (${p.customer_name})` : ""}: ${p.context}`)); }
  return lines.join("\n");
}
