"use client";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import {
  Command, LayoutDashboard, Swords, Mail, MessageSquareWarning, HelpCircle,
  PhoneCall, BarChart3, Settings, Search, LogOut, Menu, X, Users,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { api } from "@/lib/client";
import { CommandPalette } from "./CommandPalette";
import { useToast } from "./Toast";

export interface SessionUser { id: string; name: string; email: string; role: "admin" | "manager" | "sdr"; }
export interface SessionOrg { id: string; name: string; industry: string; plan_tier: string; }

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, min: "sdr" },
  { href: "/contacts", label: "Contacts", icon: Users, min: "sdr" },
  { href: "/battlecards", label: "Battle Cards", icon: Swords, min: "sdr" },
  { href: "/templates", label: "Email Templates", icon: Mail, min: "sdr" },
  { href: "/objections", label: "Objections", icon: MessageSquareWarning, min: "sdr" },
  { href: "/spin", label: "SPIN Bank", icon: HelpCircle, min: "sdr" },
  { href: "/callprep", label: "Call Prep", icon: PhoneCall, min: "sdr" },
  { href: "/analytics", label: "Analytics", icon: BarChart3, min: "manager" },
  { href: "/admin", label: "Admin", icon: Settings, min: "admin" },
] as const;

const RANK = { sdr: 1, manager: 2, admin: 3 };

export function AppShell({ user, org, children }: { user: SessionUser; org: SessionOrg; children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { toast } = useToast();
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => setMobileNav(false), [pathname]);

  async function logout() {
    await api("/api/auth/logout", { method: "POST" }).catch(() => {});
    toast("Signed out");
    router.push("/login");
    router.refresh();
  }

  const items = NAV.filter((n) => RANK[user.role] >= RANK[n.min as keyof typeof RANK]);

  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-navy-800 bg-navy-900 transition-transform lg:translate-x-0",
          mobileNav ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex items-center gap-2.5 border-b border-navy-800 px-5 py-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gold-400 text-navy-950">
            <Command size={18} />
          </div>
          <div className="min-w-0">
            <div className="truncate text-sm font-extrabold text-navy-50">SDR Command Center</div>
            <div className="truncate text-xs text-navy-400">{org.name}</div>
          </div>
          <button className="ml-auto lg:hidden" onClick={() => setMobileNav(false)}><X size={18} /></button>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {items.map((n) => {
            const active = pathname === n.href || pathname.startsWith(n.href + "/");
            return (
              <Link
                key={n.href}
                href={n.href}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  active ? "bg-gold-400/15 text-gold-200" : "text-navy-300 hover:bg-navy-800 hover:text-navy-100"
                )}
              >
                <n.icon size={18} />
                {n.label}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-navy-800 p-3">
          <div className="flex items-center gap-3 rounded-lg px-3 py-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-navy-700 text-xs font-bold uppercase text-navy-100">
              {user.name.slice(0, 2)}
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-medium text-navy-100">{user.name}</div>
              <div className="truncate text-xs capitalize text-navy-400">{user.role}</div>
            </div>
            <button onClick={logout} className="btn-ghost px-2" title="Sign out"><LogOut size={16} /></button>
          </div>
        </div>
      </aside>

      {mobileNav && <div className="fixed inset-0 z-30 bg-black/50 lg:hidden" onClick={() => setMobileNav(false)} />}

      {/* Main */}
      <div className="flex min-w-0 flex-1 flex-col lg:pl-64">
        <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-navy-800 bg-navy-950/80 px-4 py-3 backdrop-blur">
          <button className="btn-ghost px-2 lg:hidden" onClick={() => setMobileNav(true)}><Menu size={18} /></button>
          <button
            onClick={() => setPaletteOpen(true)}
            className="flex flex-1 items-center gap-2 rounded-lg border border-navy-700 bg-navy-900 px-3 py-2 text-sm text-navy-400 hover:border-navy-600 sm:max-w-md"
          >
            <Search size={16} />
            <span>Search everything…</span>
            <kbd className="ml-auto hidden rounded border border-navy-700 px-1.5 py-0.5 font-mono text-[10px] text-navy-400 sm:block">⌘K</kbd>
          </button>
          <span className="hidden text-xs text-navy-500 sm:block">
            <span className="tag-gold">{org.plan_tier}</span>
          </span>
        </header>

        <main className="flex-1 p-4 sm:p-6">{children}</main>
      </div>

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </div>
  );
}
