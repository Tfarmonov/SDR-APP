"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Command, Loader2 } from "lucide-react";
import { api } from "@/lib/client";
import { useToast } from "./Toast";
import { INDUSTRY_OPTIONS } from "@/lib/industry-packs";

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: "", email: "", password: "", company: "", industry: "b2b_saas",
  });
  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api<{ org: { onboarded: boolean } }>(`/api/auth/${mode}`, { method: "POST", json: form });
      toast(mode === "signup" ? "Account created" : "Welcome back");
      router.push(mode === "signup" || res.org?.onboarded === false ? "/onboarding" : "/dashboard");
      router.refresh();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Something went wrong", "error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="mb-8 flex items-center justify-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gold-400 text-navy-950">
            <Command size={22} />
          </div>
          <div>
            <div className="text-lg font-extrabold leading-none text-navy-50">SDR Command Center</div>
            <div className="text-xs text-navy-400">Sales development, organized.</div>
          </div>
        </div>

        <form onSubmit={submit} className="card space-y-4 p-6">
          <h1 className="text-xl font-bold text-navy-50">
            {mode === "signup" ? "Create your workspace" : "Sign in"}
          </h1>

          {mode === "signup" && (
            <>
              <div>
                <label className="label">Your name</label>
                <input className="input" required value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="Jane Doe" />
              </div>
              <div>
                <label className="label">Company</label>
                <input className="input" required value={form.company} onChange={(e) => set("company", e.target.value)} placeholder="Acme Inc." />
              </div>
              <div>
                <label className="label">Industry</label>
                <select className="input" value={form.industry} onChange={(e) => set("industry", e.target.value)}>
                  {INDUSTRY_OPTIONS.map((o) => (
                    <option key={o.id} value={o.id}>{o.label}</option>
                  ))}
                </select>
              </div>
            </>
          )}

          <div>
            <label className="label">Work email</label>
            <input className="input" type="email" required value={form.email} onChange={(e) => set("email", e.target.value)} placeholder="you@company.com" />
          </div>
          <div>
            <label className="label">Password</label>
            <input className="input" type="password" required minLength={mode === "signup" ? 8 : 1} value={form.password} onChange={(e) => set("password", e.target.value)} placeholder="••••••••" />
          </div>

          <button className="btn-primary w-full" disabled={loading}>
            {loading && <Loader2 size={16} className="animate-spin" />}
            {mode === "signup" ? "Create workspace" : "Sign in"}
          </button>

          <p className="text-center text-sm text-navy-400">
            {mode === "signup" ? (
              <>Already have an account? <a href="/login" className="text-gold-300 hover:underline">Sign in</a></>
            ) : (
              <>New here? <a href="/signup" className="text-gold-300 hover:underline">Create a workspace</a></>
            )}
          </p>
        </form>

        {mode === "login" && (
          <div className="card mt-4 p-4 text-xs text-navy-300">
            <div className="mb-1 font-semibold text-navy-200">Demo logins (password: password123)</div>
            <div className="font-mono">admin@planetbids.demo · manager@planetbids.demo · sdr@planetbids.demo</div>
          </div>
        )}
      </div>
    </div>
  );
}
