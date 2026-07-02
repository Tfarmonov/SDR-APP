"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Users, Plus, Upload, PhoneCall, Mail, Linkedin, StickyNote, CalendarCheck,
  ArrowRightLeft, Loader2, Trash2, Building2, Clock, Target,
} from "lucide-react";
import { api, logEvent } from "@/lib/client";
import { PageHeader, Spinner, EmptyState, Badge, Modal, StatField } from "@/components/ui";
import { SlideOver } from "@/components/SlideOver";
import { useToast } from "@/components/Toast";
import { useMe } from "@/components/useMe";

const STATUSES = ["new", "working", "meeting_set", "handed_off", "disqualified"];
const DISPOSITIONS = ["connected", "voicemail", "no_answer", "bad_number"];

interface Contact {
  id: string; first_name: string; last_name?: string; title?: string; email?: string;
  phone?: string; linkedin_url?: string; timezone?: string; status: string;
  account_id?: string; account_name?: string; owner_name?: string;
  activity_count: number; last_activity_at?: string;
}
interface Activity {
  id: string; type: string; direction?: string; subject?: string; body?: string;
  disposition?: string; duration_seconds?: number; user_name?: string; created_at: string;
}

const ACT_ICONS: Record<string, any> = {
  call: PhoneCall, email: Mail, linkedin: Linkedin, note: StickyNote,
  meeting: CalendarCheck, status_change: ArrowRightLeft,
};

const fullName = (c: Contact) => `${c.first_name} ${c.last_name ?? ""}`.trim();

export default function ContactsPage() {
  const { can } = useMe();
  const { toast } = useToast();
  const params = useSearchParams();
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState({ status: "", q: "" });
  const [active, setActive] = useState<Contact | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      Object.entries(filter).forEach(([k, v]) => v && qs.set(k, v));
      const res = await api<{ data: Contact[] }>(`/api/contacts?${qs}`);
      setContacts(res.data);
      const focus = params.get("focus");
      if (focus) setActive(res.data.find((c) => c.id === focus) || null);
    } finally { setLoading(false); }
  }, [filter, params]);

  useEffect(() => { load(); }, [load]);

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        title="Contacts"
        subtitle="Your prospecting pipeline — every person, every touch, in one timeline."
        action={
          <div className="flex gap-2">
            <button className="btn-outline" onClick={() => setImportOpen(true)}><Upload size={16} /> Import CSV</button>
            <button className="btn-primary" onClick={() => setAddOpen(true)}><Plus size={16} /> Add contact</button>
          </div>
        }
      />

      <div className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <select className="input" value={filter.status} onChange={(e) => setFilter((f) => ({ ...f, status: e.target.value }))}>
          <option value="">All statuses</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s.replace(/_/g, " ")}</option>)}
        </select>
        <input className="input sm:col-span-2" placeholder="Search name, email, title, company…" value={filter.q} onChange={(e) => setFilter((f) => ({ ...f, q: e.target.value }))} />
      </div>

      {loading ? <Spinner /> : contacts.length === 0 ? (
        <EmptyState
          icon={<Users size={40} />}
          title="No contacts yet"
          subtitle="Add your first prospect or import a CSV list to start working your pipeline."
          action={<button className="btn-primary" onClick={() => setAddOpen(true)}><Plus size={16} /> Add contact</button>}
        />
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead>
              <tr className="border-b border-navy-800 text-left text-xs uppercase tracking-wide text-navy-400">
                <th className="px-4 py-3 font-semibold">Name</th>
                <th className="px-4 py-3 font-semibold">Company</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Owner</th>
                <th className="px-4 py-3 font-semibold">Touches</th>
                <th className="px-4 py-3 font-semibold">Last activity</th>
              </tr>
            </thead>
            <tbody>
              {contacts.map((c) => (
                <tr
                  key={c.id}
                  onClick={() => { setActive(c); logEvent("view", "contact", c.id); }}
                  className="cursor-pointer border-b border-navy-800/60 transition-colors last:border-0 hover:bg-navy-800/40"
                >
                  <td className="px-4 py-3">
                    <div className="font-semibold text-navy-50">{fullName(c)}</div>
                    <div className="text-xs text-navy-400">{c.title || "—"}</div>
                  </td>
                  <td className="px-4 py-3 text-navy-200">{c.account_name || "—"}</td>
                  <td className="px-4 py-3"><Badge tone={c.status}>{c.status.replace(/_/g, " ")}</Badge></td>
                  <td className="px-4 py-3 text-navy-300">{c.owner_name || "—"}</td>
                  <td className="px-4 py-3 text-navy-300">{c.activity_count}</td>
                  <td className="px-4 py-3 text-xs text-navy-400">{c.last_activity_at ? c.last_activity_at.slice(0, 16) : "never"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ContactSlideOver
        contact={active}
        onClose={() => setActive(null)}
        onChanged={(updated) => { setActive(updated); load(); }}
        onDeleted={() => { setActive(null); load(); }}
        canDelete={can("manager")}
      />
      <AddContactModal open={addOpen} onClose={() => setAddOpen(false)} onDone={load} />
      <ImportCsvModal open={importOpen} onClose={() => setImportOpen(false)} onDone={load} />
    </div>
  );
}

/* ------------------------------ Detail panel ------------------------------ */

function ContactSlideOver({
  contact, onClose, onChanged, onDeleted, canDelete,
}: {
  contact: Contact | null;
  onClose: () => void;
  onChanged: (c: Contact) => void;
  onDeleted: () => void;
  canDelete: boolean;
}) {
  const { toast } = useToast();
  const [timeline, setTimeline] = useState<Activity[]>([]);
  const [logType, setLogType] = useState<"call" | "email" | "linkedin" | "note" | null>(null);
  const [disposition, setDisposition] = useState("connected");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);

  const loadTimeline = useCallback(async () => {
    if (!contact) return;
    const res = await api<{ data: Activity[] }>(`/api/contacts/${contact.id}/activities`);
    setTimeline(res.data);
  }, [contact]);

  useEffect(() => { setLogType(null); setNote(""); loadTimeline(); }, [loadTimeline]);

  if (!contact) return <SlideOver open={false} onClose={onClose}>{null}</SlideOver>;

  async function setStatus(status: string) {
    const res = await api<{ data: Contact }>(`/api/contacts/${contact!.id}`, { method: "PUT", json: { status } });
    toast(`Status → ${status.replace(/_/g, " ")}`);
    onChanged({ ...contact!, ...res.data });
    loadTimeline();
  }

  async function logActivity() {
    if (!logType) return;
    setSaving(true);
    try {
      await api(`/api/contacts/${contact!.id}/activities`, {
        method: "POST",
        json: {
          type: logType,
          direction: logType === "note" ? undefined : "outbound",
          disposition: logType === "call" ? disposition : undefined,
          body: note || undefined,
        },
      });
      toast(`${logType === "note" ? "Note added" : `Logged ${logType}`}`);
      setLogType(null); setNote("");
      loadTimeline();
      onChanged(contact!);
    } catch (e) { toast(e instanceof Error ? e.message : "Failed", "error"); } finally { setSaving(false); }
  }

  async function remove() {
    if (!confirm(`Delete ${fullName(contact!)} and their activity history?`)) return;
    await api(`/api/contacts/${contact!.id}`, { method: "DELETE" });
    toast("Contact deleted");
    onDeleted();
  }

  const prepHref = `/callprep?contact_id=${contact.id}&name=${encodeURIComponent(fullName(contact))}&title=${encodeURIComponent(contact.title || "")}&company=${encodeURIComponent(contact.account_name || "")}`;

  return (
    <SlideOver open={!!contact} onClose={onClose} title={fullName(contact)} subtitle={contact.title} width="max-w-2xl">
      <div className="space-y-5">
        {/* Facts */}
        <div className="card space-y-2 p-4 text-sm">
          <div className="flex items-center gap-2 text-navy-200"><Building2 size={15} className="text-navy-400" /> {contact.account_name || "No company"}</div>
          <div className="flex items-center gap-2 text-navy-200"><Mail size={15} className="text-navy-400" /> {contact.email ? <a className="text-gold-300 hover:underline" href={`mailto:${contact.email}`}>{contact.email}</a> : "—"}</div>
          <div className="flex items-center gap-2 text-navy-200"><PhoneCall size={15} className="text-navy-400" /> {contact.phone ? <a className="text-gold-300 hover:underline" href={`tel:${contact.phone}`}>{contact.phone}</a> : "—"}</div>
          {contact.linkedin_url && (
            <div className="flex items-center gap-2 text-navy-200"><Linkedin size={15} className="text-navy-400" /> <a className="text-gold-300 hover:underline" href={contact.linkedin_url} target="_blank" rel="noreferrer">Profile</a></div>
          )}
        </div>

        {/* Status + prep */}
        <div className="flex flex-wrap items-center gap-2">
          <select className="input w-auto" value={contact.status} onChange={(e) => setStatus(e.target.value)}>
            {STATUSES.map((s) => <option key={s} value={s}>{s.replace(/_/g, " ")}</option>)}
          </select>
          <Link href={prepHref} className="btn-primary"><Target size={15} /> Prep call</Link>
          {canDelete && <button className="btn-ghost text-red-300" onClick={remove}><Trash2 size={15} /> Delete</button>}
        </div>

        {/* Quick log */}
        <div className="card p-4">
          <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-navy-400">Log a touch</div>
          <div className="flex flex-wrap gap-2">
            {([["call", PhoneCall], ["email", Mail], ["linkedin", Linkedin], ["note", StickyNote]] as const).map(([t, Icon]) => (
              <button key={t} className={logType === t ? "btn-primary" : "btn-outline"} onClick={() => setLogType(logType === t ? null : t)}>
                <Icon size={15} /> {t === "note" ? "Note" : t.charAt(0).toUpperCase() + t.slice(1)}
              </button>
            ))}
          </div>
          {logType && (
            <div className="mt-3 space-y-2">
              {logType === "call" && (
                <div className="flex flex-wrap gap-1.5">
                  {DISPOSITIONS.map((d) => (
                    <button key={d} className={disposition === d ? "tag-gold" : "tag-blue"} onClick={() => setDisposition(d)}>
                      {d.replace(/_/g, " ")}
                    </button>
                  ))}
                </div>
              )}
              <textarea className="input min-h-[72px]" placeholder={logType === "note" ? "Note…" : "What happened? (optional)"} value={note} onChange={(e) => setNote(e.target.value)} />
              <button className="btn-primary" onClick={logActivity} disabled={saving}>
                {saving && <Loader2 size={15} className="animate-spin" />} Save
              </button>
            </div>
          )}
        </div>

        {/* Timeline */}
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-navy-400">
            <Clock size={13} /> Activity timeline
          </div>
          {timeline.length === 0 ? (
            <p className="text-sm text-navy-500">No activity yet — log your first touch above.</p>
          ) : (
            <ul className="space-y-2">
              {timeline.map((a) => {
                const Icon = ACT_ICONS[a.type] || StickyNote;
                return (
                  <li key={a.id} className="card flex gap-3 p-3">
                    <div className="mt-0.5 text-gold-300"><Icon size={16} /></div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-sm">
                        <span className="font-semibold capitalize text-navy-100">{a.type.replace(/_/g, " ")}</span>
                        {a.direction && <Badge>{a.direction}</Badge>}
                        {a.disposition && <Badge tone={a.disposition === "connected" ? "active" : "draft"}>{a.disposition.replace(/_/g, " ")}</Badge>}
                        {typeof a.duration_seconds === "number" && a.duration_seconds > 0 && (
                          <span className="text-xs text-navy-400">{Math.round(a.duration_seconds / 60)}m</span>
                        )}
                      </div>
                      {a.subject && <div className="mt-0.5 text-sm text-navy-200">{a.subject}</div>}
                      {a.body && <div className="mt-0.5 whitespace-pre-wrap text-sm text-navy-400">{a.body}</div>}
                      <div className="mt-1 text-xs text-navy-500">{a.user_name || "—"} · {a.created_at.slice(0, 16)}</div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </SlideOver>
  );
}

/* ------------------------------ Add contact ------------------------------ */

function AddContactModal({ open, onClose, onDone }: { open: boolean; onClose: () => void; onDone: () => void }) {
  const { toast } = useToast();
  const empty = { first_name: "", last_name: "", title: "", account_name: "", email: "", phone: "", linkedin_url: "" };
  const [f, setF] = useState(empty);
  const [loading, setLoading] = useState(false);
  const set = (k: string, v: string) => setF((s) => ({ ...s, [k]: v }));

  async function go() {
    if (!f.first_name) return toast("First name is required", "error");
    setLoading(true);
    try {
      await api("/api/contacts", { method: "POST", json: f });
      toast("Contact added");
      setF(empty);
      onClose(); onDone();
    } catch (e) { toast(e instanceof Error ? e.message : "Failed", "error"); } finally { setLoading(false); }
  }

  return (
    <Modal open={open} onClose={onClose} title="Add contact"
      footer={<><button className="btn-ghost" onClick={onClose}>Cancel</button><button className="btn-primary" onClick={go} disabled={loading}>{loading && <Loader2 size={15} className="animate-spin" />} Add</button></>}>
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-2">
          <StatField label="First name *" value={f.first_name} onChange={(v) => set("first_name", v)} placeholder="Dana" />
          <StatField label="Last name" value={f.last_name} onChange={(v) => set("last_name", v)} placeholder="Whitfield" />
        </div>
        <StatField label="Title" value={f.title} onChange={(v) => set("title", v)} placeholder="Procurement Director" />
        <StatField label="Company" value={f.account_name} onChange={(v) => set("account_name", v)} placeholder="City of Bellwood" />
        <div className="grid grid-cols-2 gap-2">
          <StatField label="Email" value={f.email} onChange={(v) => set("email", v)} placeholder="dana@bellwood.gov" />
          <StatField label="Phone" value={f.phone} onChange={(v) => set("phone", v)} placeholder="+1 555 201 8823" />
        </div>
        <StatField label="LinkedIn URL" value={f.linkedin_url} onChange={(v) => set("linkedin_url", v)} placeholder="https://linkedin.com/in/…" />
      </div>
    </Modal>
  );
}

/* ------------------------------ CSV import ------------------------------ */

// Minimal CSV parser with quoted-field support.
function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cur = "";
  let inQ = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQ) {
      if (c === '"') {
        if (text[i + 1] === '"') { cur += '"'; i++; } else inQ = false;
      } else cur += c;
    } else if (c === '"') inQ = true;
    else if (c === ",") { row.push(cur); cur = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(cur); cur = "";
      if (row.some((x) => x.trim() !== "")) rows.push(row);
      row = [];
    } else cur += c;
  }
  row.push(cur);
  if (row.some((x) => x.trim() !== "")) rows.push(row);
  return rows;
}

const HEADER_MAP: Record<string, string> = {
  firstname: "first_name", first: "first_name", givenname: "first_name",
  lastname: "last_name", last: "last_name", surname: "last_name", familyname: "last_name",
  name: "name", fullname: "name",
  title: "title", jobtitle: "title", role: "title", position: "title",
  email: "email", emailaddress: "email", workemail: "email",
  phone: "phone", phonenumber: "phone", mobile: "phone", directdial: "phone", worknumber: "phone",
  company: "company", companyname: "company", account: "company", organization: "company", organisation: "company", employer: "company",
  linkedin: "linkedin_url", linkedinurl: "linkedin_url",
  timezone: "timezone", tz: "timezone",
};

function ImportCsvModal({ open, onClose, onDone }: { open: boolean; onClose: () => void; onDone: () => void }) {
  const { toast } = useToast();
  const fileRef = useRef<HTMLInputElement>(null);
  const [rows, setRows] = useState<Record<string, string>[]>([]);
  const [fileName, setFileName] = useState("");
  const [unmapped, setUnmapped] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => { if (!open) { setRows([]); setFileName(""); setUnmapped([]); } }, [open]);

  async function onFile(file: File) {
    const text = await file.text();
    const parsed = parseCsv(text);
    if (parsed.length < 2) return toast("CSV needs a header row and at least one data row", "error");
    const headers = parsed[0].map((h) => h.trim());
    const mapped = headers.map((h) => HEADER_MAP[h.toLowerCase().replace(/[^a-z0-9]/g, "")] || null);
    setUnmapped(headers.filter((_, i) => !mapped[i]));
    const out: Record<string, string>[] = [];
    for (const r of parsed.slice(1)) {
      const rec: Record<string, string> = {};
      mapped.forEach((m, i) => { if (m && r[i]?.trim()) rec[m] = r[i].trim(); });
      // A lone "name" column splits into first + last.
      if (rec.name && !rec.first_name) {
        const [first, ...rest] = rec.name.split(/\s+/);
        rec.first_name = first;
        if (rest.length) rec.last_name = rest.join(" ");
      }
      delete rec.name;
      if (rec.first_name) out.push(rec);
    }
    setRows(out);
    setFileName(file.name);
    if (!out.length) toast("No importable rows found — is there a first name or name column?", "error");
  }

  async function go() {
    setLoading(true);
    try {
      const res = await api<{ data: { created: number; skipped: number } }>("/api/contacts/import", { method: "POST", json: { rows } });
      toast(`Imported ${res.data.created} contact${res.data.created === 1 ? "" : "s"}${res.data.skipped ? `, skipped ${res.data.skipped} duplicate${res.data.skipped === 1 ? "" : "s"}` : ""}`);
      onClose(); onDone();
    } catch (e) { toast(e instanceof Error ? e.message : "Import failed", "error"); } finally { setLoading(false); }
  }

  return (
    <Modal open={open} onClose={onClose} title="Import contacts from CSV"
      footer={<><button className="btn-ghost" onClick={onClose}>Cancel</button><button className="btn-primary" onClick={go} disabled={loading || rows.length === 0}>{loading && <Loader2 size={15} className="animate-spin" />} Import {rows.length > 0 && `${rows.length} contacts`}</button></>}>
      <div className="space-y-3">
        <p className="text-sm text-navy-400">
          Upload a CSV with a header row. Recognized columns: <code className="text-gold-300">first_name</code>, <code className="text-gold-300">last_name</code> (or a single <code className="text-gold-300">name</code>), <code className="text-gold-300">title</code>, <code className="text-gold-300">email</code>, <code className="text-gold-300">phone</code>, <code className="text-gold-300">company</code>, <code className="text-gold-300">linkedin</code>. Duplicates (by email) are skipped.
        </p>
        <input
          ref={fileRef}
          type="file"
          accept=".csv,text/csv"
          className="input"
          onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])}
        />
        {fileName && (
          <div className="card p-3 text-sm text-navy-200">
            <span className="font-semibold text-navy-50">{fileName}</span> — {rows.length} row{rows.length === 1 ? "" : "s"} ready to import.
            {unmapped.length > 0 && (
              <div className="mt-1 text-xs text-navy-400">Ignored columns: {unmapped.join(", ")}</div>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
}
