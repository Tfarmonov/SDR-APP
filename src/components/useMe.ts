"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/client";

export interface Me {
  user: { id: string; name: string; email: string; role: "admin" | "manager" | "sdr" };
  org: { id: string; name: string; industry: string; plan_tier: string; onboarded: boolean; ai_enabled: boolean } | null;
}

const RANK = { sdr: 1, manager: 2, admin: 3 };

export function useMe() {
  const [me, setMe] = useState<Me | null>(null);
  useEffect(() => {
    api<Me>("/api/auth/me").then(setMe).catch(() => {});
  }, []);
  const can = (min: "sdr" | "manager" | "admin") => (me ? RANK[me.user.role] >= RANK[min] : false);
  return { me, can };
}
