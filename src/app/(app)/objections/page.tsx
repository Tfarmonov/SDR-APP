"use client";
import { useCallback, useEffect, useState } from "react";
import { MessageSquareWarning, Sparkles, Plus, ChevronUp, Loader2, Trash2 } from "lucide-react";
import { api, logEvent } from "@/lib/client";
import { PageHeader, Spinner, EmptyState, CopyButton, Badge, Modal, StatField } from "@/components/ui";
import { useToast } from "@/components/Toast";
import { useMe } from "@/components/useMe";

const CATEGORIES = ["budget", "timing", "authority", "need", "competitor", "status_quo"];

interface Objection {
  id: string; objection_text: string; response_text: string; category: string; upvotes: number; status: string;
}

export default function ObjectionsPage() {
  const { can } = useMe();
  const { toast } = useToast();
  const [items, setItems] = useState<Objection[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");
  const [expanded, setExpanded] = useState<string | null>(null);
  const [genLoading, setGenLoading] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (q) qs.set("q", q);
      if (cat) qs.set("category", cat);
      const res = await api<{ data: Objection[] }>(`/api/objections?${qs}`);
      setItems(res.data);
    } finally { setLoading(false); }
  }, [q, cat]);

  useEffect(() => { const t = setTimeout(load, 150); return () => clearTimeout(t); }, [load]);

  async function upvote(o: Objection) {
    setItems((prev) => prev.map((x) => x.id === o.id ? { ...x, upvotes: x.upvotes + 1 } : x));
    await api(`/api/objections/${o.id}`, { method: "PUT", json: { upvotes: o.upvotes + 1 } }).catch(() => load());
  }
  async function generate() {
    setGenLoading(true);
    try {
      const res = await api<{ source: string; data: any[] }>("/api/ai/generate-objections", { method: "POST", json: {} });
      toast(`Generated ${res.data.length} objection handlers${res.source === "fallback" ? " (template engine)" : " with AI"} — saved as draft`);
      load();
    } catch (e) { toast(e instanceof Error ? e.message : "Failed", "error"); } finally { setGenLoading(false); }
  }
  async function remove(o: Objection) {
    if (!confirm("Delete this objection handler?")) return;
    await api(`/api/objections/${o.id}`, { method: "DELETE" });
    toast("Deleted"); load();
  }

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader
        title="Objection Handlers"
        subtitle="Tested VCRR responses — Validate, Clarify, Respond, Re-engage — searchable in real time."
        action={can("manager") && (
          <div className="flex gap-2">
            <button className="btn-outline" onClick={generate} disabled={genLoading}>{genLoading ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} className="text-gold-300" />} Generate</button>
            <button className="btn-primary" onClick={() => setCreateOpen(true)}><Plus size={16} /> New</button>
          </div>
        )}
      />

      <div className="mb-4 flex flex-wrap gap-2">
        <input className="input sm:max-w-xs" placeholder="Search objections…" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="input sm:max-w-[180px]" value={cat} onChange={(e) => setCat(e.target.value)}>
          <option value="">All categories</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c.replace(/_/g, " ")}</option>)}
        </select>
      </div>

      {loading ? <Spinner /> : items.length === 0 ? (
        <EmptyState icon={<MessageSquareWarning size={40} />} title="No objections found" subtitle="Try a different search, or generate a starter set." />
      ) : (
        <div className="space-y-3">
          {items.map((o) => {
            const open = expanded === o.id;
            return (
              <div key={o.id} className="card overflow-hidden">
                <button
                  className="flex w-full items-center gap-3 p-4 text-left"
                  onClick={() => { setExpanded(open ? null : o.id); if (!open) logEvent("view", "objection", o.id); }}
                >
                  <Badge tone={o.category}>{o.category.replace(/_/g, " ")}</Badge>
                  <span className="flex-1 font-medium text-navy-50">“{o.objection_text}”</span>
                  {o.status === "draft" && <Badge tone="draft">draft</Badge>}
                  <button onClick={(e) => { e.stopPropagation(); upvote(o); }} className="inline-flex items-center gap-1 rounded-md border border-navy-700 px-2 py-1 text-xs text-navy-300 hover:border-gold-400/50 hover:text-gold-200" title="This response works">
                    <ChevronUp size={14} /> {o.upvotes}
                  </button>
                </button>
                {open && (
                  <div className="border-t border-navy-800 bg-navy-950/40 p-4">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="label mb-0">Response</span>
                      <div className="flex gap-1">
                        <CopyButton text={o.response_text} label="objection response" />
                        {can("manager") && <button className="btn-ghost px-2 py-1 text-xs text-red-300" onClick={() => remove(o)}><Trash2 size={13} /></button>}
                      </div>
                    </div>
                    <p className="whitespace-pre-wrap text-sm text-navy-200">{o.response_text}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <CreateObjection open={createOpen} onClose={() => setCreateOpen(false)} onDone={load} />
    </div>
  );
}

function CreateObjection({ open, onClose, onDone }: { open: boolean; onClose: () => void; onDone: () => void }) {
  const { toast } = useToast();
  const [f, setF] = useState({ objection_text: "", response_text: "", category: "need" });
  const set = (k: string, v: string) => setF((s) => ({ ...s, [k]: v }));
  async function go() {
    if (!f.objection_text || !f.response_text) return toast("Both fields are required", "error");
    try { await api("/api/objections", { method: "POST", json: f }); toast("Created"); setF({ objection_text: "", response_text: "", category: "need" }); onClose(); onDone(); }
    catch (e) { toast(e instanceof Error ? e.message : "Failed", "error"); }
  }
  return (
    <Modal open={open} onClose={onClose} title="New objection handler"
      footer={<><button className="btn-ghost" onClick={onClose}>Cancel</button><button className="btn-primary" onClick={go}>Create</button></>}>
      <div className="space-y-3">
        <StatField label="Objection" value={f.objection_text} onChange={(v) => set("objection_text", v)} placeholder="We don't have budget right now." />
        <div><label className="label">Category</label>
          <select className="input" value={f.category} onChange={(e) => set("category", e.target.value)}>{CATEGORIES.map((c) => <option key={c} value={c}>{c.replace(/_/g, " ")}</option>)}</select>
        </div>
        <StatField label="Response (VCRR)" value={f.response_text} onChange={(v) => set("response_text", v)} textarea placeholder="VALIDATE: … CLARIFY: … RESPOND: … RE-ENGAGE: …" />
      </div>
    </Modal>
  );
}
