"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Mail, Sparkles, Plus, Loader2, Trash2, TrendingUp } from "lucide-react";
import { api, logEvent } from "@/lib/client";
import { PageHeader, Spinner, EmptyState, CopyButton, Badge, Modal, StatField } from "@/components/ui";
import { SlideOver } from "@/components/SlideOver";
import { useToast } from "@/components/Toast";
import { useMe } from "@/components/useMe";

const STAGES = ["cold_outreach", "follow_up_1", "follow_up_2", "breakup", "re_engage"];
const CHANNELS = ["email", "call_script", "linkedin", "sms"];

interface Template {
  id: string; name: string; channel: string; stage: string; subject: string; body: string;
  persona_id?: string; persona_title?: string; variables: { name: string; fallback?: string }[];
  tags: string[]; times_used: number; meetings_booked: number; status: string;
}
interface Persona { id: string; title: string; }

function render(text: string, ctx: Record<string, string>, vars: { name: string; fallback?: string }[]) {
  const fb: Record<string, string> = {};
  for (const v of vars) if (v.fallback) fb[v.name] = v.fallback;
  return text.replace(/\{\{\s*([\w.]+)\s*\}\}/g, (_m, n) => ctx[n] || fb[n] || `[${n}]`);
}

export default function TemplatesPage() {
  const { can } = useMe();
  const { toast } = useToast();
  const params = useSearchParams();
  const [templates, setTemplates] = useState<Template[]>([]);
  const [personas, setPersonas] = useState<Persona[]>([]);
  const [proofs, setProofs] = useState<{ metric: string; context: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState({ persona_id: "", stage: "", channel: "", q: "" });
  const [active, setActive] = useState<Template | null>(null);
  const [ctx, setCtx] = useState<Record<string, string>>({});
  const [genOpen, setGenOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      Object.entries(filter).forEach(([k, v]) => v && qs.set(k, v));
      const [t, p, pp] = await Promise.all([
        api<{ data: Template[] }>(`/api/templates?${qs}`),
        api<{ data: Persona[] }>("/api/personas"),
        api<{ data: { metric: string; context: string }[] }>("/api/proofpoints"),
      ]);
      setTemplates(t.data);
      setPersonas(p.data);
      setProofs(pp.data);
      const focus = params.get("focus");
      if (focus) setActive(t.data.find((x) => x.id === focus) || null);
    } finally { setLoading(false); }
  }, [filter, params]);

  useEffect(() => { load(); }, [load]);

  const rendered = useMemo(() => {
    if (!active) return { subject: "", body: "" };
    return { subject: render(active.subject, ctx, active.variables), body: render(active.body, ctx, active.variables) };
  }, [active, ctx]);

  async function markUsed(meeting = false) {
    if (!active) return;
    await api(`/api/templates/${active.id}/use`, { method: "POST", json: { context: ctx, meeting_booked: meeting } }).catch(() => {});
    if (meeting) toast("Logged as meeting booked 🎉");
  }

  async function remove(t: Template) {
    if (!confirm(`Delete template "${t.name}"?`)) return;
    await api(`/api/templates/${t.id}`, { method: "DELETE" });
    toast("Template deleted");
    setActive(null);
    load();
  }

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        title="Email Templates"
        subtitle="Persona-targeted, stage-appropriate outreach with auto-filled variables."
        action={
          can("manager") && (
            <div className="flex gap-2">
              <button className="btn-outline" onClick={() => setGenOpen(true)}><Sparkles size={16} className="text-gold-300" /> Generate</button>
              <button className="btn-primary" onClick={() => setCreateOpen(true)}><Plus size={16} /> New</button>
            </div>
          )
        }
      />

      <div className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <select className="input" value={filter.persona_id} onChange={(e) => setFilter((f) => ({ ...f, persona_id: e.target.value }))}>
          <option value="">All personas</option>
          {personas.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
        </select>
        <select className="input" value={filter.stage} onChange={(e) => setFilter((f) => ({ ...f, stage: e.target.value }))}>
          <option value="">All stages</option>
          {STAGES.map((s) => <option key={s} value={s}>{s.replace(/_/g, " ")}</option>)}
        </select>
        <select className="input" value={filter.channel} onChange={(e) => setFilter((f) => ({ ...f, channel: e.target.value }))}>
          <option value="">All channels</option>
          {CHANNELS.map((c) => <option key={c} value={c}>{c.replace(/_/g, " ")}</option>)}
        </select>
        <input className="input" placeholder="Search…" value={filter.q} onChange={(e) => setFilter((f) => ({ ...f, q: e.target.value }))} />
      </div>

      {loading ? <Spinner /> : templates.length === 0 ? (
        <EmptyState icon={<Mail size={40} />} title="No templates match" subtitle="Adjust filters, or generate templates for a persona." />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {templates.map((t) => (
            <button key={t.id} onClick={() => { setActive(t); setCtx({}); logEvent("view", "template", t.id); }} className="card p-4 text-left transition-colors hover:border-gold-400/40">
              <div className="mb-2 flex items-start justify-between gap-2">
                <span className="font-semibold text-navy-50">{t.name}</span>
                {t.status === "draft" && <Badge tone="draft">draft</Badge>}
              </div>
              <div className="mb-2 flex flex-wrap gap-1.5">
                {t.persona_title && <Badge tone="gold">{t.persona_title}</Badge>}
                <Badge>{t.stage.replace(/_/g, " ")}</Badge>
                <Badge>{t.channel}</Badge>
              </div>
              <p className="line-clamp-2 text-sm text-navy-400">{t.subject}</p>
              <div className="mt-3 flex items-center gap-3 text-xs text-navy-500">
                <span className="inline-flex items-center gap-1"><TrendingUp size={12} /> {t.times_used} uses</span>
                <span>{t.meetings_booked} booked</span>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Detail / compose slide-over */}
      <SlideOver open={!!active} onClose={() => setActive(null)} title={active?.name} subtitle={active ? `${active.stage.replace(/_/g, " ")} · ${active.channel}` : ""} width="max-w-2xl">
        {active && (
          <div className="space-y-5">
            <div className="card p-4">
              <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-navy-400">Prospect context (auto-fills variables)</div>
              <div className="grid grid-cols-2 gap-2">
                {["prospect_name", "prospect_company", "prospect_title", "pain_point"].map((k) => (
                  <input key={k} className="input" placeholder={k.replace(/_/g, " ")} value={ctx[k] || ""} onChange={(e) => setCtx((c) => ({ ...c, [k]: e.target.value }))} />
                ))}
              </div>
              {proofs.length > 0 && (
                <select className="input mt-2" value="" onChange={(e) => e.target.value && setCtx((c) => ({ ...c, proof_point: e.target.value }))}>
                  <option value="">Inject a proof point…</option>
                  {proofs.map((p, i) => <option key={i} value={`${p.metric} — ${p.context}`}>{p.metric}</option>)}
                </select>
              )}
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between">
                <span className="label mb-0">Subject</span>
                <CopyButton text={rendered.subject} />
              </div>
              <div className="card bg-navy-950/50 p-3 text-sm text-navy-100">{rendered.subject || <span className="text-navy-500">—</span>}</div>
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between">
                <span className="label mb-0">Body</span>
                <CopyButton text={rendered.body} label="email body" />
              </div>
              <div className="card whitespace-pre-wrap bg-navy-950/50 p-3 text-sm text-navy-100">{rendered.body}</div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button className="btn-primary" onClick={() => { navigator.clipboard.writeText(`${rendered.subject}\n\n${rendered.body}`); markUsed(false); toast("Copied full email & logged use", "copy"); }}>Copy full email</button>
              <button className="btn-outline" onClick={() => markUsed(true)}>Mark meeting booked</button>
              {can("manager") && <button className="btn-ghost text-red-300" onClick={() => remove(active)}><Trash2 size={15} /> Delete</button>}
            </div>
          </div>
        )}
      </SlideOver>

      <GenerateModal open={genOpen} onClose={() => setGenOpen(false)} personas={personas} onDone={load} />
      <CreateModal open={createOpen} onClose={() => setCreateOpen(false)} personas={personas} onDone={load} />
    </div>
  );
}

function GenerateModal({ open, onClose, personas, onDone }: { open: boolean; onClose: () => void; personas: Persona[]; onDone: () => void }) {
  const { toast } = useToast();
  const [personaId, setPersonaId] = useState("");
  const [stage, setStage] = useState("cold_outreach");
  const [loading, setLoading] = useState(false);
  useEffect(() => { if (open && personas[0]) setPersonaId(personas[0].id); }, [open, personas]);

  async function go() {
    setLoading(true);
    try {
      const res = await api<{ source: string; data: any[] }>("/api/ai/generate-templates", { method: "POST", json: { persona_id: personaId, stage } });
      toast(`Generated ${res.data.length} template${res.data.length === 1 ? "" : "s"}${res.source === "fallback" ? " (template engine)" : " with AI"} — saved as draft`);
      onClose(); onDone();
    } catch (e) { toast(e instanceof Error ? e.message : "Failed", "error"); } finally { setLoading(false); }
  }

  return (
    <Modal open={open} onClose={onClose} title="Generate templates with AI"
      footer={<><button className="btn-ghost" onClick={onClose}>Cancel</button><button className="btn-primary" onClick={go} disabled={loading || !personaId}>{loading && <Loader2 size={16} className="animate-spin" />} Generate</button></>}>
      <div className="space-y-3">
        <p className="text-sm text-navy-400">Drafts two persona-targeted variants. Review & approve them before they go live.</p>
        <div><label className="label">Persona</label>
          <select className="input" value={personaId} onChange={(e) => setPersonaId(e.target.value)}>
            {personas.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
          </select>
        </div>
        <div><label className="label">Stage</label>
          <select className="input" value={stage} onChange={(e) => setStage(e.target.value)}>
            {STAGES.map((s) => <option key={s} value={s}>{s.replace(/_/g, " ")}</option>)}
          </select>
        </div>
      </div>
    </Modal>
  );
}

function CreateModal({ open, onClose, personas, onDone }: { open: boolean; onClose: () => void; personas: Persona[]; onDone: () => void }) {
  const { toast } = useToast();
  const [f, setF] = useState({ name: "", persona_id: "", stage: "cold_outreach", channel: "email", subject: "", body: "" });
  const set = (k: string, v: string) => setF((s) => ({ ...s, [k]: v }));
  const [loading, setLoading] = useState(false);

  async function go() {
    if (!f.name || !f.body) return toast("Name and body are required", "error");
    setLoading(true);
    try {
      await api("/api/templates", { method: "POST", json: f });
      toast("Template created");
      setF({ name: "", persona_id: "", stage: "cold_outreach", channel: "email", subject: "", body: "" });
      onClose(); onDone();
    } catch (e) { toast(e instanceof Error ? e.message : "Failed", "error"); } finally { setLoading(false); }
  }

  return (
    <Modal open={open} onClose={onClose} title="New template"
      footer={<><button className="btn-ghost" onClick={onClose}>Cancel</button><button className="btn-primary" onClick={go} disabled={loading}>Create</button></>}>
      <div className="space-y-3">
        <StatField label="Name" value={f.name} onChange={(v) => set("name", v)} placeholder="VP Eng — cold (pain-led)" />
        <div className="grid grid-cols-3 gap-2">
          <div><label className="label">Persona</label>
            <select className="input" value={f.persona_id} onChange={(e) => set("persona_id", e.target.value)}>
              <option value="">None</option>{personas.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
            </select>
          </div>
          <div><label className="label">Stage</label>
            <select className="input" value={f.stage} onChange={(e) => set("stage", e.target.value)}>{STAGES.map((s) => <option key={s} value={s}>{s.replace(/_/g, " ")}</option>)}</select>
          </div>
          <div><label className="label">Channel</label>
            <select className="input" value={f.channel} onChange={(e) => set("channel", e.target.value)}>{CHANNELS.map((c) => <option key={c} value={c}>{c}</option>)}</select>
          </div>
        </div>
        <StatField label="Subject" value={f.subject} onChange={(v) => set("subject", v)} placeholder="Use {{prospect_company}} variables" />
        <StatField label="Body" value={f.body} onChange={(v) => set("body", v)} textarea placeholder="Hi {{prospect_name}}, …" />
        <p className="text-xs text-navy-500">Tip: use <code className="text-gold-300">{"{{prospect_name}}"}</code>, <code className="text-gold-300">{"{{prospect_company}}"}</code>, <code className="text-gold-300">{"{{proof_point}}"}</code>, <code className="text-gold-300">{"{{sender_name}}"}</code>.</p>
      </div>
    </Modal>
  );
}
