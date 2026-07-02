"use client";
import { ReactNode, useEffect } from "react";
import { Copy, Loader2, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { useCopy } from "./useCopy";

export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl font-bold text-navy-50">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-navy-400">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function CopyButton({ text, label, className }: { text: string; label?: string; className?: string }) {
  const copy = useCopy();
  return (
    <button
      onClick={(e) => { e.stopPropagation(); copy(text, label); }}
      className={cn("btn-ghost px-2 py-1 text-xs", className)}
      title="Copy to clipboard"
    >
      <Copy size={14} /> Copy
    </button>
  );
}

export function Spinner({ label }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-2 py-16 text-navy-400">
      <Loader2 size={18} className="animate-spin" /> {label || "Loading…"}
    </div>
  );
}

export function EmptyState({ icon, title, subtitle, action }: { icon?: ReactNode; title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="card flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
      {icon && <div className="text-navy-600">{icon}</div>}
      <div className="text-lg font-semibold text-navy-100">{title}</div>
      {subtitle && <div className="max-w-md text-sm text-navy-400">{subtitle}</div>}
      {action}
    </div>
  );
}

export function Modal({
  open, onClose, title, children, footer, width = "max-w-lg",
}: { open: boolean; onClose: () => void; title: string; children: ReactNode; footer?: ReactNode; width?: string }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    if (open) window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/60" />
      <div className={cn("card relative max-h-[88vh] w-full overflow-hidden", width)} onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-navy-800 px-5 py-3.5">
          <h2 className="text-base font-bold text-navy-50">{title}</h2>
          <button className="btn-ghost px-2" onClick={onClose}><X size={18} /></button>
        </div>
        <div className="max-h-[64vh] overflow-y-auto p-5">{children}</div>
        {footer && <div className="flex justify-end gap-2 border-t border-navy-800 px-5 py-3.5">{footer}</div>}
      </div>
    </div>
  );
}

const TONE: Record<string, string> = {
  draft: "tag-amber", active: "tag-green", archived: "tag-red",
  budget: "tag-amber", timing: "tag-blue", authority: "tag-gold", need: "tag-green",
  competitor: "tag-red", status_quo: "tag-blue",
  S: "tag-blue", P: "tag-amber", I: "tag-red", N: "tag-green",
  new: "tag-blue", working: "tag-amber", meeting_set: "tag-green", handed_off: "tag-gold", disqualified: "tag-red",
};
export function Badge({ children, tone }: { children: ReactNode; tone?: string }) {
  return <span className={TONE[tone || ""] || "tag-blue"}>{children}</span>;
}

export function StatField({
  label, value, onChange, textarea, placeholder, type = "text",
}: { label: string; value: string; onChange: (v: string) => void; textarea?: boolean; placeholder?: string; type?: string }) {
  return (
    <div>
      <label className="label">{label}</label>
      {textarea ? (
        <textarea className="input min-h-[96px]" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
      ) : (
        <input className="input" type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
      )}
    </div>
  );
}
