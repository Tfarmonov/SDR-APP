"use client";
import { useToast } from "./Toast";
import { logEvent } from "@/lib/client";

// One-click copy with a confirmation toast showing the first words copied
// (spec §11.3 Quick-Copy Toasts).
export function useCopy() {
  const { toast } = useToast();
  return async (text: string, label?: string) => {
    try {
      await navigator.clipboard.writeText(text);
      const preview = label || text.replace(/\s+/g, " ").trim().slice(0, 32);
      toast(`Copied: "${preview}${preview.length >= 32 ? "…" : ""}"`, "copy");
      logEvent("copy", "clipboard", undefined, { length: text.length });
    } catch {
      toast("Copy failed — your browser blocked clipboard access", "error");
    }
  };
}
