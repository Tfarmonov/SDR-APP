"use client";
import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Building2, Users, Swords, UserSquare2, Trophy, Sparkles, Download, Plus, Trash2, Pencil, Check } from "lucide-react";
import { api } from "@/lib/client";
import { PageHeader, Spinner, Badge, Modal, StatField } from "@/components/ui";
import { useToast } from "@/components/Toast";
import { useMe } from "@/components/useMe";
import { INDUSTRY_OPTIONS } from "@/lib/industry-packs";

type Tab = "profile" | "competitors" | "personas" | "proofpoints" | "review" | "users" | "data";

export default function AdminPage() {
  const { me, can } = useMe();
  const params = useSearchParams();
  const [tab, setTab] = useState<Tab>((params.get("tab") as Tab) || "profile");

  const tabs: { id: Tab; label: string; icon: any; min: "manager" | "admin" }[] = [
    { id: "profile", label: "Company", icon: Building2, min: "manager" },
    { id: "competitors", label: "Competitors", icon: Swords, min: "manager" },
    { id: "personas", label: "Personas", icon: UserSquare2, min: "manager" },
    { id: "proofpoints", label: "Proof Points", icon: Trophy, min: "manager" },
    { id: "review", label: "Review Drafts", icon: Sparkles, min: "manager" },
    { id: "users", label: "Users", icon: Users, min: "admin" },
    { id: "data", label: "Data", icon: Download, min: "admin" },
  ];
  const visible = tabs.filter((t) => can(t.min));

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader title="Admin" subtitle="Manage your content library, team, and workspace." />
      <div className="mb-6 flex flex-wrap gap-1 border-b border-navy-800">
        {visible.map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`flex items-center gap-2 border-b-2 px-3.5 py-2.5 text-sm font-medium transition-colors ${tab === t.id ? "border-gold-400 text-gold-200" : "border-transparent text-navy-400 hover:text-navy-100"}`}>
            <t.icon size={15} /> {t.label}
          </button>
        ))}
      </div>

      {tab === "profile" && <ProfileTab />}
      {tab === "competitors" && <CompetitorsTab />}
      {tab === "personas" && <PersonasTab />}
      {tab === "proofpoints" && <ProofPointsTab />}
      {tab === "review" && <ReviewTab />}
      {tab === "users" && me && <UsersTab myId={me.user.id} />}
      {tab === "data" && <DataTab />}
    </div>
  );
}

// ---------------- Company Profile ----------------
function ProfileTab() {
  const { toast } = useToast();
  const { can } = useMe();
  const [p, setP] = useState<any>(null);
  const [org, setOrg] = useState<any>(null);
  const [saving, setSaving] = useState(false);
  useEffect(() => { api<any>("/api/profile").then((r) => { setP(r.data || {}); setOrg(r.org); }); }, []);
  if (!p || !org) return <Spinner />;
  const set = (k: string, v: any) => setP((s: any) => ({ ...s, [k]: v }));

  async function save() {
    setSaving(true);
    try {
      await api("/api/profile", { method: "PUT", json: {
        ...p,
        value_props: typeof p.value_props === "string" ? p.value_props.split("\n").filter(Boolean) : p.value_props,
        name: org.name, industry: org.industry,
      }});
      toast("Profile saved");
    } catch (e) { toast(e instanceof Error ? e.message : "Failed", "error"); } finally { setSaving(false); }
  }
  const vp = Array.isArray(p.value_props) ? p.value_props.join("\n") : p.value_props || "";

  return (
    <div className="card max-w-2xl space-y-4 p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <StatField label="Company name" value={org.name || ""} onChange={(v) => setOrg((o: any) => ({ ...o, name: v }))} />
        <div><label className="label">Industry</label>
          <select className="input" value={org.industry} onChange={(e) => setOrg((o: any) => ({ ...o, industry: e.target.value }))}>
            {INDUSTRY_OPTIONS.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
          </select>
        </div>
      </div>
      <StatField label="Elevator pitch" value={p.elevator_pitch || ""} onChange={(v) => set("elevator_pitch", v)} textarea />
      <div><label className="label">Value props (one per line)</label>
        <textarea className="input min-h-[120px]" value={vp} onChange={(e) => set("value_props", e.target.value)} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <StatField label="Website" value={p.website || ""} onChange={(v) => set("website", v)} />
        <StatField label="Pricing model" value={p.pricing_model || ""} onChange={(v) => set("pricing_model", v)} />
      </div>
      {can("manager") && <button className="btn-primary" onClick={save} disabled={saving}>{saving ? "Saving…" : "Save profile"}</button>}
    </div>
  );
}

// ---------------- Generic entity manager ----------------
interface FieldDef { key: string; label: string; list?: boolean; textarea?: boolean; }
function EntityManager({ endpoint, title, fields, render }: {
  endpoint: string; title: string; fields: FieldDef[]; render: (item: any) => React.ReactNode;
}) {
  const { toast } = useToast();
  const { can } = useMe();
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<any | null>(null);
  const [open, setOpen] = useState(false);

  const load = useCallback(async () => { setLoading(true); try { const r = await api<{ data: any[] }>(endpoint); setItems(r.data); } finally { setLoading(false); } }, [endpoint]);
  useEffect(() => { load(); }, [load]);

  function start(item?: any) {
    const blank: any = {};
    for (const f of fields) blank[f.key] = item ? (f.list ? (item[f.key] || []).join("\n") : item[f.key] || "") : "";
    setEditing({ id: item?.id, ...blank });
    setOpen(true);
  }
  async function save() {
    const payload: any = {};
    for (const f of fields) payload[f.key] = f.list ? String(editing[f.key] || "").split("\n").map((s) => s.trim()).filter(Boolean) : editing[f.key];
    try {
      if (editing.id) await api(`${endpoint}/${editing.id}`, { method: "PUT", json: payload });
      else await api(endpoint, { method: "POST", json: payload });
      toast("Saved"); setOpen(false); load();
    } catch (e) { toast(e instanceof Error ? e.message : "Failed", "error"); }
  }
  async function remove(id: string) { if (!confirm("Delete this item?")) return; await api(`${endpoint}/${id}`, { method: "DELETE" }); toast("Deleted"); load(); }

  return (
    <div>
      {can("manager") && <button className="btn-primary mb-4" onClick={() => start()}><Plus size={16} /> Add {title}</button>}
      {loading ? <Spinner /> : items.length === 0 ? <div className="card p-8 text-center text-sm text-navy-500">No {title.toLowerCase()}s yet.</div> : (
        <div className="space-y-2">
          {items.map((item) => (
            <div key={item.id} className="card flex items-start justify-between gap-3 p-4">
              <div className="min-w-0">{render(item)}</div>
              {can("manager") && (
                <div className="flex shrink-0 gap-1">
                  <button className="btn-ghost px-2 py-1" onClick={() => start(item)}><Pencil size={14} /></button>
                  <button className="btn-ghost px-2 py-1 text-red-300" onClick={() => remove(item.id)}><Trash2 size={14} /></button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
      <Modal open={open} onClose={() => setOpen(false)} title={editing?.id ? `Edit ${title}` : `New ${title}`}
        footer={<><button className="btn-ghost" onClick={() => setOpen(false)}>Cancel</button><button className="btn-primary" onClick={save}>Save</button></>}>
        {editing && (
          <div className="space-y-3">
            {fields.map((f) => (
              <div key={f.key}>
                <label className="label">{f.label}{f.list && <span className="ml-1 normal-case text-navy-500">(one per line)</span>}</label>
                {f.list || f.textarea ? (
                  <textarea className="input min-h-[80px]" value={editing[f.key] || ""} onChange={(e) => setEditing((s: any) => ({ ...s, [f.key]: e.target.value }))} />
                ) : (
                  <input className="input" value={editing[f.key] || ""} onChange={(e) => setEditing((s: any) => ({ ...s, [f.key]: e.target.value }))} />
                )}
              </div>
            ))}
          </div>
        )}
      </Modal>
    </div>
  );
}

function CompetitorsTab() {
  return <EntityManager endpoint="/api/competitors" title="Competitor"
    fields={[
      { key: "name", label: "Name" }, { key: "website", label: "Website" }, { key: "market_position", label: "Market position" },
      { key: "strengths", label: "Strengths", list: true }, { key: "weaknesses", label: "Weaknesses", list: true }, { key: "landmines", label: "Landmine questions", list: true },
    ]}
    render={(c) => (<><div className="font-semibold text-navy-50">{c.name}</div><div className="text-sm text-navy-400">{c.market_position}</div></>)} />;
}
function PersonasTab() {
  return <EntityManager endpoint="/api/personas" title="Persona"
    fields={[
      { key: "title", label: "Title" }, { key: "seniority", label: "Seniority" }, { key: "department", label: "Department" },
      { key: "pain_points", label: "Pain points", list: true }, { key: "priorities", label: "Priorities", list: true }, { key: "buying_triggers", label: "Buying triggers", list: true },
    ]}
    render={(p) => (<><div className="font-semibold text-navy-50">{p.title}</div><div className="text-sm text-navy-400">{p.department} · {(p.pain_points || []).slice(0, 2).join(", ")}</div></>)} />;
}
function ProofPointsTab() {
  return <EntityManager endpoint="/api/proofpoints" title="Proof Point"
    fields={[
      { key: "metric", label: "Metric" }, { key: "customer_name", label: "Customer name" }, { key: "context", label: "Context", textarea: true }, { key: "industry", label: "Industry" },
    ]}
    render={(p) => (<><div className="font-semibold text-gold-200">{p.metric}</div><div className="text-sm text-navy-400">{p.customer_name}{p.context ? ` — ${p.context}` : ""}</div></>)} />;
}

// ---------------- Draft review ----------------
function ReviewTab() {
  const { toast } = useToast();
  const [drafts, setDrafts] = useState<{ kind: string; endpoint: string; id: string; title: string; subtitle: string }[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [t, o, s, bc] = await Promise.all([
        api<{ data: any[] }>("/api/templates?status=draft"),
        api<{ data: any[] }>("/api/objections?status=draft"),
        api<{ data: any[] }>("/api/spin?status=draft"),
        api<{ data: any[] }>("/api/battlecards"),
      ]);
      const list: any[] = [
        ...t.data.map((x) => ({ kind: "Template", endpoint: "/api/templates", id: x.id, title: x.name, subtitle: x.subject })),
        ...o.data.map((x) => ({ kind: "Objection", endpoint: "/api/objections", id: x.id, title: x.objection_text, subtitle: x.response_text?.slice(0, 80) })),
        ...s.data.map((x) => ({ kind: "SPIN", endpoint: "/api/spin", id: x.id, title: x.question_text, subtitle: x.spin_type })),
        ...bc.data.filter((x) => x.status === "draft").map((x) => ({ kind: "Battle Card", endpoint: "/api/battlecards", id: x.id, title: x.competitor_name, subtitle: x.positioning?.slice(0, 80) })),
      ];
      setDrafts(list);
    } finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  async function approve(d: any) { await api(`${d.endpoint}/${d.id}`, { method: "PUT", json: { status: "active" } }); toast(`${d.kind} approved`); load(); }
  async function reject(d: any) { if (!confirm("Discard this draft?")) return; await api(`${d.endpoint}/${d.id}`, { method: "DELETE" }); toast("Discarded"); load(); }

  if (loading) return <Spinner />;
  if (drafts.length === 0) return <div className="card p-10 text-center"><Check className="mx-auto mb-2 text-emerald-400" size={28} /><div className="text-navy-200">All caught up — no drafts to review.</div></div>;

  return (
    <div className="space-y-2">
      <p className="mb-3 text-sm text-navy-400">AI-generated content stays in <Badge tone="draft">draft</Badge> until you approve it (human-in-the-loop).</p>
      {drafts.map((d) => (
        <div key={d.id} className="card flex items-start justify-between gap-3 p-4">
          <div className="min-w-0">
            <div className="mb-1 flex items-center gap-2"><Badge tone="gold">{d.kind}</Badge></div>
            <div className="truncate font-medium text-navy-50">{d.title}</div>
            <div className="truncate text-sm text-navy-400">{d.subtitle}</div>
          </div>
          <div className="flex shrink-0 gap-2">
            <button className="btn-primary py-1.5" onClick={() => approve(d)}><Check size={14} /> Approve</button>
            <button className="btn-ghost py-1.5 text-red-300" onClick={() => reject(d)}><Trash2 size={14} /></button>
          </div>
        </div>
      ))}
    </div>
  );
}

// ---------------- Users ----------------
function UsersTab({ myId }: { myId: string }) {
  const { toast } = useToast();
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ name: "", email: "", role: "sdr", territory: "" });

  const load = useCallback(async () => { setLoading(true); try { const r = await api<{ data: any[] }>("/api/users"); setUsers(r.data); } finally { setLoading(false); } }, []);
  useEffect(() => { load(); }, [load]);

  async function invite() {
    if (!f.name || !f.email) return toast("Name and email required", "error");
    try {
      const r = await api<{ data: { temp_password: string } }>("/api/users", { method: "POST", json: f });
      toast(`Invited ${f.email} — temp password: ${r.data.temp_password}`);
      setF({ name: "", email: "", role: "sdr", territory: "" }); setOpen(false); load();
    } catch (e) { toast(e instanceof Error ? e.message : "Failed", "error"); }
  }
  async function setRole(id: string, role: string) { try { await api(`/api/users/${id}`, { method: "PUT", json: { role } }); toast("Role updated"); load(); } catch (e) { toast(e instanceof Error ? e.message : "Failed", "error"); } }
  async function remove(id: string) { if (!confirm("Remove this user?")) return; try { await api(`/api/users/${id}`, { method: "DELETE" }); toast("Removed"); load(); } catch (e) { toast(e instanceof Error ? e.message : "Failed", "error"); } }

  if (loading) return <Spinner />;
  return (
    <div>
      <button className="btn-primary mb-4" onClick={() => setOpen(true)}><Plus size={16} /> Invite user</button>
      <div className="card divide-y divide-navy-800">
        {users.map((u) => (
          <div key={u.id} className="flex items-center gap-3 p-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-navy-700 text-xs font-bold uppercase">{u.name.slice(0, 2)}</div>
            <div className="min-w-0 flex-1">
              <div className="truncate font-medium text-navy-50">{u.name} {u.id === myId && <span className="text-xs text-navy-500">(you)</span>}</div>
              <div className="truncate text-sm text-navy-400">{u.email}{u.territory ? ` · ${u.territory}` : ""}</div>
            </div>
            {u.status === "disabled" && <Badge tone="red">disabled</Badge>}
            <select className="input w-32" value={u.role} disabled={u.id === myId} onChange={(e) => setRole(u.id, e.target.value)}>
              <option value="sdr">SDR</option><option value="manager">Manager</option><option value="admin">Admin</option>
            </select>
            {u.id !== myId && <button className="btn-ghost px-2 py-1 text-red-300" onClick={() => remove(u.id)}><Trash2 size={14} /></button>}
          </div>
        ))}
      </div>
      <Modal open={open} onClose={() => setOpen(false)} title="Invite user"
        footer={<><button className="btn-ghost" onClick={() => setOpen(false)}>Cancel</button><button className="btn-primary" onClick={invite}>Invite</button></>}>
        <div className="space-y-3">
          <StatField label="Name" value={f.name} onChange={(v) => setF((s) => ({ ...s, name: v }))} />
          <StatField label="Email" value={f.email} onChange={(v) => setF((s) => ({ ...s, email: v }))} type="email" />
          <div className="grid grid-cols-2 gap-2">
            <div><label className="label">Role</label><select className="input" value={f.role} onChange={(e) => setF((s) => ({ ...s, role: e.target.value }))}><option value="sdr">SDR</option><option value="manager">Manager</option><option value="admin">Admin</option></select></div>
            <StatField label="Territory" value={f.territory} onChange={(v) => setF((s) => ({ ...s, territory: v }))} />
          </div>
          <p className="text-xs text-navy-500">A temporary password will be generated and shown to you to share securely.</p>
        </div>
      </Modal>
    </div>
  );
}

// ---------------- Data ----------------
function DataTab() {
  return (
    <div className="card max-w-xl space-y-4 p-6">
      <div>
        <div className="mb-1 font-semibold text-navy-50">Export all data</div>
        <p className="text-sm text-navy-400">Download a complete JSON export of your organization's data — competitors, personas, templates, objections, and more. No questions asked (spec §7.3 data portability).</p>
      </div>
      <a className="btn-primary w-fit" href="/api/export" download><Download size={16} /> Download JSON export</a>
    </div>
  );
}
