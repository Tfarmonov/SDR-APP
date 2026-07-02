# SDR Command Center

The operating system for outbound sales development — a multi-tenant platform
that replaces scattered enablement content (battle cards, email templates,
objection handlers, SPIN questions, proof points, call preps) with a single,
searchable, AI-augmented command center.

This is a full-stack implementation of the [SDR Command Center product
spec](#spec-coverage): front end **and** back end, runnable with **zero external
accounts**.

![Stack](https://img.shields.io/badge/Next.js-14-black) ![DB](https://img.shields.io/badge/SQLite%20%7C%20Postgres-multi--tenant-blue) ![AI](https://img.shields.io/badge/Anthropic-optional-c4892a)

> **Roadmap:** this app is evolving from an enablement library into a full
> outreach execution platform (contacts, dialer, quick email, sequences).
> See [ROADMAP.md](./ROADMAP.md) — the living memory of where this is headed.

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
- **Call Prep Generator** — enter a prospect's name + title (or start from a
  contact); the persona-matching engine assembles a one-pager (matched persona,
  opening line, top SPIN questions, the right battle card, best proof points)
  with print/copy + history.
- **Proof Points** — customer wins/metrics, persona-relevant.
- **Contacts & Accounts** — the prospecting spine: people + companies, CSV
  import with column auto-mapping and email dedupe, lead statuses
  (new → working → meeting set → handed off / disqualified), and a full
  **activity timeline** per contact (calls with dispositions, emails, LinkedIn
  touches, notes, status changes). One-click "Prep call" from any contact.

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
    schema.ts              # full DB schema (15 entities), rendered for both dialects
    db.ts                  # dual-driver adapter: SQLite (dev) / Postgres (prod)
    auth.ts / api.ts       # JWT, bcrypt, withAuth() RBAC wrapper, tenant scoping
    crud.ts / resources.ts # config-driven CRUD factory (org-scoped)
    contacts.ts            # contact statuses, activity types, account resolution
    ai.ts                  # Anthropic + deterministic fallback generators
    onboarding.ts          # generation pipeline
    match.ts / render.ts   # persona matching + template rendering engines
    industry-packs.ts      # vertical content packs
  app/
    api/                   # REST API (auth, content, contacts, ai, callprep, analytics, users, export)
    (app)/                 # authenticated shell + module pages
    login, signup, onboarding
  components/              # AppShell, CommandPalette, SlideOver, Toast, UI kit
```

### One codebase, two databases

The data layer (`src/lib/db.ts`) is an async adapter with two drivers:

- **No `DATABASE_URL`** → file-based **SQLite** (better-sqlite3). Zero external
  setup; perfect for local dev and demos.
- **`DATABASE_URL` set** → **Postgres** (node-postgres). Placeholders,
  timestamp defaults, and case-insensitive LIKE are translated at query time;
  the schema bootstraps itself on first connection. This is what hosted
  deployments use — serverless platforms have no persistent disk, and the
  upcoming dialer/email webhooks need concurrent writes.

Tenant isolation is unchanged either way: every query is scoped by the
authenticated session's `org_id` (application-layer row-level security).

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

## Deploying for pre-launch testing

GitHub hosts the code, not the app — a Next.js server with a database can't
run on GitHub Pages. Instead, connect this repo to a host (every option below
deploys straight from GitHub and redeploys on every push):

**Option A — Render (one blueprint, includes the database)**
1. Push this repo to GitHub.
2. In [Render](https://render.com): **New → Blueprint**, select the repo.
   [`render.yaml`](./render.yaml) provisions the web service + free Postgres
   and wires `DATABASE_URL` and `JWT_SECRET` automatically.
3. Optionally set `ANTHROPIC_API_KEY` in the dashboard for real AI generation.

**Option B — Vercel + managed Postgres**
1. Create a free Postgres on [Neon](https://neon.tech) or
   [Supabase](https://supabase.com) and copy its connection string.
2. Import the repo in [Vercel](https://vercel.com) and set env vars:
   `DATABASE_URL`, `JWT_SECRET` (long random string), optional
   `ANTHROPIC_API_KEY`.
3. Deploy. The schema creates itself on first request.

**Option C — Docker (any VM, Fly.io, Railway)**
```bash
docker build -t sdr-command-center .
docker run -p 3000:3000 -e JWT_SECRET=change-me -e DATABASE_URL=postgres://… sdr-command-center
```

To load the demo org into a hosted database, run the seed locally against it:
`DATABASE_URL=postgres://… npm run seed`. Otherwise just open `/signup` and
create a fresh workspace.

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
