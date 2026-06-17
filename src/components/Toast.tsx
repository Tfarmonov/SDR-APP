"use client";
import { createContext, useCallback, useContext, useState, ReactNode } from "react";
import { CheckCircle2, AlertCircle, Copy } from "lucide-react";
import { cn } from "@/lib/cn";

type ToastKind = "success" | "error" | "copy";
interface ToastItem { id: number; kind: ToastKind; message: string; }

const ToastCtx = createContext<{
  toast: (message: string, kind?: ToastKind) => void;
}>({ toast: () => {} });

export function useToast() {
  return useContext(ToastCtx);
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const toast = useCallback((message: string, kind: ToastKind = "success") => {
    const id = Date.now() + Math.random();
    setItems((prev) => [...prev, { id, kind, message }]);
    setTimeout(() => setItems((prev) => prev.filter((t) => t.id !== id)), 2600);
  }, []);

  return (
    <ToastCtx.Provider value={{ toast }}>
      {children}
      <div className="pointer-events-none fixed bottom-5 right-5 z-[100] flex flex-col gap-2">
        {items.map((t) => (
          <div
            key={t.id}
            className={cn(
              "pointer-events-auto flex items-center gap-2 rounded-lg border px-3.5 py-2.5 text-sm shadow-lg backdrop-blur",
              t.kind === "error"
                ? "border-red-500/40 bg-red-950/80 text-red-100"
                : "border-navy-700 bg-navy-900/90 text-navy-50"
            )}
          >
            {t.kind === "error" ? (
              <AlertCircle size={16} className="text-red-400" />
            ) : t.kind === "copy" ? (
              <Copy size={16} className="text-gold-300" />
            ) : (
              <CheckCircle2 size={16} className="text-emerald-400" />
            )}
            <span className="max-w-xs truncate">{t.message}</span>
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}
