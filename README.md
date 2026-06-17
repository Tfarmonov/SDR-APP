# SDR Command Center

The operating system for outbound sales development — a multi-tenant platform
that replaces scattered enablement content (battle cards, email templates,
objection handlers, SPIN questions, proof points, call preps) with a single,
searchable, AI-augmented command center.

This is a full-stack implementation of the [SDR Command Center product
spec](#spec-coverage): front end **and** back end, runnable with **zero external
accounts**.

![Stack](https://img.shields.io/badge/Next.js-14-black) ![DB](https://img.shields.io/badge/SQLite-multi--tenant-blue) ![AI](https://img.shields.io/badge/Anthropic-optional-c4892a)

---

## Quick start

```bash
npm install
npm run seed      # creates a demo GovTech org (PlanetBids) with full content
npm run dev       # http://localhost:3000
```

Open http://localhost:3000 and sign in with a demo account (password
`password123` for all):

| Email | Role | Can do |
| --- | --- | --- |
| `admin@planetbids.demo` | **Admin** | Everything: content, users, billing tier, export, onboarding |
| `manager@planetbids.demo` | **Manager** | Full CRUD on content, AI generation, team analytics |
| `sdr@planetbids.demo` | **SDR** | Read all content, run call preps, copy, upvote objections |

Or click **Create a workspace** to sign up a brand-new org and run the 6-step
onboarding wizard yourself.

---

## What's implemented

### Content modules (spec §5)
- **Battle Cards** — side-by-side competitive intel, counter-positioning,
  landmine questions, one-click copy, AI (re)generation.
- **Email Templates** — persona/stage/channel picker, live `{{variable}}`
  rendering from prospect context, proof-point injection, usage + conversion
  tracking, AI generation.
- **Objection Handlers** — VCRR-structured responses, category filtering,
  confidence upvotes, AI generation.
- **SPIN Question Bank** — four-quadrant (S/P/I/N) layout, persona filtering,
  multi-select basket → copy as a list.
- **Call Prep Generator** — enter a prospect's name + title; the persona-matching
  engine assembles a one-pager (matched persona, opening line, top SPIN
  questions, the right battle card, best proof points) with print/copy + history.
- **Proof Points** — customer wins/metrics, persona-relevant.

### Platform (spec §3, §6, §7)
- **MVC architecture** — Model (SQLite schema + JSON fields), View (React/Next
  App Router), Controller (API routes + engines: persona matching, template
  rendering, search, content suggestion, analytics aggregation).
- **Multi-tenancy** — every row carries `org_id`; every query is scoped by the
  authenticated session's `org_id` (never user input). Verified: cross-tenant
  reads/writes/deletes return `404`.
- **Auth & RBAC** — JWT in an httpOnly cookie, bcrypt passwords, three roles
  (Admin / Manager / SDR) enforced per-endpoint. Last-admin protection.
- **AI engine (spec §9)** — Anthropic Claude when `ANTHROPIC_API_KEY` is set,
  otherwise a deterministic template engine so generation always works. All
  AI output is saved as **draft** and requires human approval (human-in-the-loop).
- **Onboarding wizard (spec §8)** — 6 steps → generates battle cards, templates,
  SPIN questions, and objection handlers for the org.
- **Industry packs (spec §10)** — GovTech, B2B SaaS, Healthcare IT, Financial
  Services, EdTech, Real Estate Tech (personas, terminology, objections, tone).
- **Cmd+K command palette (spec §11.3)** — global search grouped by content type,
  keyboard-navigable, opens results in context.
- **Analytics (spec §16)** — active users, activity by type, template
  performance, objection mix, team activity, content-gap detection.
- **Data export (spec §7.3)** — one-click full-org JSON export (no password hashes).

### Design system (spec §11.2)
Dark navy + gold brand palette, Inter typography, Tailwind, Lucide icons,
slide-over panels, quick-copy toasts, mobile-responsive.

---

## Architecture

```
src/
  lib/                     # Controller + Model layer
    schema.sql             # full DB schema (12 core entities + events)
    db.ts                  # SQLite connection, JSON helpers
    auth.ts / api.ts       # JWT, bcrypt, withAuth() RBAC wrapper, tenant scoping
    crud.ts / resources.ts # config-driven CRUD factory (org-scoped)
    ai.ts                  # Anthropic + deterministic fallback generators
    onboarding.ts          # generation pipeline
    match.ts / render.ts   # persona matching + template rendering engines
    industry-packs.ts      # vertical content packs
  app/
    api/                   # REST API (auth, content, ai, callprep, analytics, users, export)
    (app)/                 # authenticated shell + module pages
    login, signup, onboarding
  components/              # AppShell, CommandPalette, SlideOver, Toast, UI kit
```

### Why SQLite + custom JWT instead of Supabase?

The spec recommends Supabase (Postgres + Auth) and Vercel. To keep this
repository **runnable with no external setup**, it uses file-based SQLite and
custom JWT auth while preserving the exact architecture the spec calls for:
`org_id` tenant scoping on every table/query (the application-layer equivalent of
Postgres RLS), JSONB-style flexible fields (JSON-in-TEXT), full-text-ish search,
and RBAC. Swapping in Postgres/Supabase later is mechanical: the schema and
query patterns map directly, and per-row `org_id` checks become RLS policies.

---

## Configuration

Copy `.env.example` to `.env`:

```bash
JWT_SECRET=change-me-in-production
ANTHROPIC_API_KEY=          # optional — enables real AI generation
ANTHROPIC_MODEL=claude-sonnet-4-6
DATABASE_PATH=./data/sdr.db
```

Without `ANTHROPIC_API_KEY`, all "Generate with AI" actions and onboarding use
the built-in deterministic generators (responses are labeled "template engine").

---

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start dev server |
| `npm run build` / `npm start` | Production build / serve |
| `npm run seed` | Reset + seed the demo PlanetBids org |
| `npm run typecheck` | TypeScript check |

---

## Spec coverage

Implements **Phase 0** (schema, auth, RBAC, tenant isolation, CRUD), **Phase 1**
(all six modules + content management), and **Phase 2 essentials** (onboarding
wizard, AI generation, draft review). V2 items noted in the spec — CRM sync
(Salesforce/HubSpot), Chrome extension, sequence builder, SSO/SAML, Stripe
billing, Typesense — are intentionally out of scope for this build.
