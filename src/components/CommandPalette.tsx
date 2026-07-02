"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, Swords, Mail, MessageSquareWarning, HelpCircle, Trophy, Users, CornerDownLeft, Loader2 } from "lucide-react";
import { api } from "@/lib/client";

interface ResultItem { id: string; title: string; snippet?: string; }
interface Group { type: string; label: string; items: ResultItem[]; }

const ICONS: Record<string, any> = {
  contact: Users, battlecard: Swords, template: Mail, objection: MessageSquareWarning, spin: HelpCircle, proofpoint: Trophy,
};
const ROUTES: Record<string, string> = {
  contact: "/contacts", battlecard: "/battlecards", template: "/templates", objection: "/objections", spin: "/spin", proofpoint: "/admin",
};

export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [groups, setGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState(false);
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQ("");
      setGroups([]);
      setActive(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    if (!q.trim()) { setGroups([]); return; }
    setLoading(true);
    const t = setTimeout(async () => {
      try {
        const res = await api<{ data: Group[] }>(`/api/search?q=${encodeURIComponent(q)}`);
        setGroups(res.data);
        setActive(0);
      } catch { /* ignore */ } finally { setLoading(false); }
    }, 180);
    return () => clearTimeout(t);
  }, [q, open]);

  const flat = groups.flatMap((g) => g.items.map((it) => ({ ...it, type: g.type })));

  function go(item: { type: string; id: string }) {
    router.push(`${ROUTES[item.type] || "/dashboard"}?focus=${item.id}`);
    onClose();
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(a + 1, flat.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
    else if (e.key === "Enter" && flat[active]) { e.preventDefault(); go(flat[active]); }
    else if (e.key === "Escape") onClose();
  }

  if (!open) return null;
  let idx = -1;

  return (
    <div className="fixed inset-0 z-[80] flex items-start justify-center px-4 pt-[12vh]" onClick={onClose}>
      <div className="absolute inset-0 bg-black/60" />
      <div className="card relative w-full max-w-2xl overflow-hidden" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-3 border-b border-navy-800 px-4">
          <Search size={18} className="text-navy-400" />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Search battle cards, templates, objections, SPIN questions…"
            className="w-full bg-transparent py-4 text-sm text-navy-50 placeholder:text-navy-500 focus:outline-none"
          />
          {loading && <Loader2 size={16} className="animate-spin text-navy-400" />}
        </div>

        <div className="max-h-[50vh] overflow-y-auto p-2">
          {!q.trim() && <div className="px-3 py-8 text-center text-sm text-navy-500">Type to search across all your content.</div>}
          {q.trim() && !loading && flat.length === 0 && (
            <div className="px-3 py-8 text-center text-sm text-navy-500">No results for “{q}”.</div>
          )}
          {groups.map((g) => {
            const Icon = ICONS[g.type] || Search;
            return (
              <div key={g.type} className="mb-1">
                <div className="px-3 py-1.5 text-xs font-semibold uppercase tracking-wide text-navy-500">{g.label}</div>
                {g.items.map((it) => {
                  idx++;
                  const isActive = idx === active;
                  return (
                    <button
                      key={it.id}
                      onMouseEnter={() => setActive(flat.findIndex((f) => f.id === it.id))}
                      onClick={() => go({ type: g.type, id: it.id })}
                      className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left ${isActive ? "bg-navy-800" : "hover:bg-navy-800/60"}`}
                    >
                      <Icon size={16} className="shrink-0 text-gold-300" />
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm text-navy-50">{it.title}</div>
                        {it.snippet && <div className="truncate text-xs text-navy-400">{it.snippet}</div>}
                      </div>
                      {isActive && <CornerDownLeft size={14} className="text-navy-500" />}
                    </button>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
