"use client";
import { useCallback, useEffect, useState } from "react";
import { HelpCircle, Sparkles, Plus, Loader2, Copy, Check, Trash2 } from "lucide-react";
import { api } from "@/lib/client";
import { PageHeader, Spinner, Badge, Modal, StatField } from "@/components/ui";
import { useToast } from "@/components/Toast";
import { useCopy } from "@/components/useCopy";
import { useMe } from "@/components/useMe";

const TYPES = [
  { key: "S", label: "Situation", desc: "Understand the current state" },
  { key: "P", label: "Problem", desc: "Surface difficulties & dissatisfaction" },
  { key: "I", label: "Implication", desc: "Explore consequences" },
  { key: "N", label: "Need-Payoff", desc: "Build the value of solving it" },
];

interface Spin { id: string; question_text: string; spin_type: string; persona_id?: string; status: string; }
interface Persona { id: string; title: string; }

export default function SpinPage() {
  const { can } = useMe();
  const { toast } = useToast();
  const copy = useCopy();
  const [items, setItems] = useState<Spin[]>([]);
  const [personas, setPersonas] = useState<Persona[]>([]);
  const [loading, setLoading] = useState(true);
  const [persona, setPersona] = useState("");
  const [selected, setSelected] = useState<Spin[]>([]);
  const [genOpen, setGenOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (persona) qs.set("persona_id", persona);
      const [s, p] = await Promise.all([
        api<{ data: Spin[] }>(`/api/spin?${qs}`),
        api<{ data: Persona[] }>("/api/personas"),
      ]);
      setItems(s.data); setPersonas(p.data);
    } finally { setLoading(false); }
  }, [persona]);
  useEffect(() => { load(); }, [load]);

  const toggle = (s: Spin) => setSelected((prev) => prev.some((x) => x.id === s.id) ? prev.filter((x) => x.id !== s.id) : [...prev, s]);
  async function remove(s: Spin) { if (!confirm("Delete this question?")) return; await api(`/api/spin/${s.id}`, { method: "DELETE" }); toast("Deleted"); load(); }

  return (
    <div className="mx-auto max-w-6xl pb-20">
      <PageHeader
        title="SPIN Question Bank"
        subtitle="Structured discovery questions that move prospects from problem to need."
        action={can("manager") && (
          <div className="flex gap-2">
            <button className="btn-outline" onClick={() => setGenOpen(true)}><Sparkles size={16} className="text-gold-300" /> Generate</button>
            <button className="btn-primary" onClick={() => setCreateOpen(true)}><Plus size={16} /> New</button>
          </div>
        )}
      />

      <div className="mb-4">
        <select className="input sm:max-w-xs" value={persona} onChange={(e) => setPersona(e.target.value)}>
          <option value="">All personas</option>
          {personas.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
        </select>
      </div>

      {loading ? <Spinner /> : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {TYPES.map((t) => {
            const qs = items.filter((i) => i.spin_type === t.key);
            return (
              <div key={t.key} className="card flex flex-col p-4">
                <div className="mb-3">
                  <div className="flex items-center gap-2"><Badge tone={t.key}>{t.key}</Badge><span className="font-semibold text-navy-50">{t.label}</span></div>
                  <div className="mt-1 text-xs text-navy-500">{t.desc}</div>
                </div>
                <div className="space-y-2">
                  {qs.length === 0 && <div className="py-4 text-center text-xs text-navy-600">No questions yet</div>}
                  {qs.map((s) => {
                    const isSel = selected.some((x) => x.id === s.id);
                    return (
                      <div key={s.id} className={`group rounded-lg border p-2.5 text-sm transition-colors ${isSel ? "border-gold-400/60 bg-gold-400/10" : "border-navy-800 bg-navy-950/40 hover:border-navy-700"}`}>
                        <p className="text-navy-200">{s.question_text}</p>
                        <div className="mt-1.5 flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                          <button className="btn-ghost px-1.5 py-0.5 text-xs" onClick={() => toggle(s)}>{isSel ? <Check size={12} /> : <Plus size={12} />} {isSel ? "Added" : "Add"}</button>
                          <button className="btn-ghost px-1.5 py-0.5 text-xs" onClick={() => copy(s.question_text)}><Copy size={12} /></button>
                          {can("manager") && <button className="btn-ghost px-1.5 py-0.5 text-xs text-red-300" onClick={() => remove(s)}><Trash2 size={12} /></button>}
                          {s.status === "draft" && <Badge tone="draft">draft</Badge>}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {selected.length > 0 && (
        <div className="fixed bottom-5 left-1/2 z-30 flex -translate-x-1/2 items-center gap-3 rounded-xl border border-navy-700 bg-navy-900 px-4 py-3 shadow-2xl">
          <span className="text-sm text-navy-200">{selected.length} selected</span>
          <button className="btn-primary py-1.5" onClick={() => { copy(selected.map((s, i) => `${i + 1}. ${s.question_text}`).join("\n"), "discovery questions"); }}>Copy as list</button>
          <button className="btn-ghost py-1.5" onClick={() => setSelected([])}>Clear</button>
        </div>
      )}

      <GenSpin open={genOpen} onClose={() => setGenOpen(false)} personas={personas} onDone={load} />
      <CreateSpin open={createOpen} onClose={() => setCreateOpen(false)} personas={personas} onDone={load} />
    </div>
  );
}

function GenSpin({ open, onClose, personas, onDone }: { open: boolean; onClose: () => void; personas: Persona[]; onDone: () => void }) {
  const { toast } = useToast();
  const [personaId, setPersonaId] = useState("");
  const [loading, setLoading] = useState(false);
  useEffect(() => { if (open && personas[0]) setPersonaId(personas[0].id); }, [open, personas]);
  async function go() {
    setLoading(true);
    try { const res = await api<{ source: string; data: any[] }>("/api/ai/generate-spin", { method: "POST", json: { persona_id: personaId } });
      toast(`Generated ${res.data.length} questions${res.source === "fallback" ? " (template engine)" : " with AI"} — draft`); onClose(); onDone();
    } catch (e) { toast(e instanceof Error ? e.message : "Failed", "error"); } finally { setLoading(false); }
  }
  return (
    <Modal open={open} onClose={onClose} title="Generate SPIN questions"
      footer={<><button className="btn-ghost" onClick={onClose}>Cancel</button><button className="btn-primary" onClick={go} disabled={loading || !personaId}>{loading && <Loader2 size={16} className="animate-spin" />} Generate</button></>}>
      <div><label className="label">Persona</label>
        <select className="input" value={personaId} onChange={(e) => setPersonaId(e.target.value)}>{personas.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}</select>
      </div>
    </Modal>
  );
}

function CreateSpin({ open, onClose, personas, onDone }: { open: boolean; onClose: () => void; personas: Persona[]; onDone: () => void }) {
  const { toast } = useToast();
  const [f, setF] = useState({ question_text: "", spin_type: "S", persona_id: "" });
  async function go() {
    if (!f.question_text) return toast("Question is required", "error");
    try { await api("/api/spin", { method: "POST", json: f }); toast("Created"); setF({ question_text: "", spin_type: "S", persona_id: "" }); onClose(); onDone(); }
    catch (e) { toast(e instanceof Error ? e.message : "Failed", "error"); }
  }
  return (
    <Modal open={open} onClose={onClose} title="New SPIN question"
      footer={<><button className="btn-ghost" onClick={onClose}>Cancel</button><button className="btn-primary" onClick={go}>Create</button></>}>
      <div className="space-y-3">
        <StatField label="Question" value={f.question_text} onChange={(v) => setF((s) => ({ ...s, question_text: v }))} textarea />
        <div className="grid grid-cols-2 gap-2">
          <div><label className="label">Type</label>
            <select className="input" value={f.spin_type} onChange={(e) => setF((s) => ({ ...s, spin_type: e.target.value }))}>{TYPES.map((t) => <option key={t.key} value={t.key}>{t.key} — {t.label}</option>)}</select>
          </div>
          <div><label className="label">Persona</label>
            <select className="input" value={f.persona_id} onChange={(e) => setF((s) => ({ ...s, persona_id: e.target.value }))}><option value="">None</option>{personas.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}</select>
          </div>
        </div>
      </div>
    </Modal>
  );
}
