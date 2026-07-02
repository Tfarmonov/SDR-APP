# SDR Command Center — Product Roadmap & Project Memory

> **This file is the living memory of the project.** Every major decision,
> feature commitment, and architecture change gets recorded here as we go.
> Update it in the same commit as the change it describes.

Last updated: 2026-07-02 (Phase 1 “Spine” + Phase 2 “Deployable” shipped)

---

## 1. Where we are today (baseline)

The repo is a working **multi-tenant SDR enablement platform** (Next.js 14 App
Router + SQLite + custom JWT auth):

- **Content modules:** Battle Cards, Email Templates (with `{{variable}}`
  rendering + usage tracking), Objection Handlers, SPIN Question Bank, Proof
  Points, Call Prep Generator.
- **Platform:** org-scoped multi-tenancy, RBAC (Admin/Manager/SDR), onboarding
  wizard, industry packs, Cmd+K search, analytics, JSON export.
- **AI:** Anthropic Claude generation with a deterministic offline fallback.
- **Deliberately deferred in v1:** CRM sync, sequences, Chrome extension, SSO,
  billing.

Key point: the app is currently an **enablement library** — it tells SDRs what
to say. The vision below turns it into an **execution platform** — the place
where SDRs actually *do* the outreach (call, email, follow up) without leaving
the app.

---

## 2. The vision

A deployable, production-grade SDR outreach workspace where a rep can:

1. **Link their work email** (Gmail / Microsoft 365 OAuth) and send templated
   emails directly from the app, from their real address.
2. **Link / provision a work phone number** and dial prospects from the
   browser, with call logging, dispositions, and notes.
3. Work a **daily task queue** of calls + emails driven by sequences, with all
   the enablement content (battlecards, objections, SPIN) one keystroke away
   *during* the call or while writing the email.

---

## 3. Committed feature pillars

### Pillar A — Production deployment
Turn the "zero-external-accounts demo" into a hosted app.

- [x] **Postgres support** — done 2026-07-02 as a dual-driver adapter
      (`src/lib/db.ts`): SQLite with no config (local dev), Postgres when
      `DATABASE_URL` is set (hosted). Schema bootstraps itself on first
      connection; dialect differences translated at query time.
- [ ] Migration framework (e.g. Drizzle or Prisma migrations) — current
      approach is additive `MIGRATIONS` list in db.ts; revisit when schema
      churn grows.
- [x] Hosting configs — done 2026-07-02: `render.yaml` blueprint (web +
      Postgres), `Dockerfile` (standalone, works on Fly/Railway/any VM),
      Vercel + Neon/Supabase documented in README.
- [ ] Secrets management, per-environment config (dev/staging/prod).
- [ ] Session hardening: token refresh/rotation, rate limiting, audit log.
- [ ] Error tracking (Sentry) + structured logging.
- [ ] Background job runner (email sends, sequence steps, webhook processing)
      — Inngest, Trigger.dev, or a simple DB-backed queue.

### Pillar B — Dialer (work number, dial from the app)
Browser-based calling; no desk phone required.

- [ ] **Telephony provider: Twilio** (Programmable Voice + Voice JS SDK) —
      industry default, per-org subaccounts, number provisioning API.
      (Alternative if we want cheaper/simpler: Telnyx.)
- [ ] Per-org / per-rep **work number provisioning** (buy or port a number),
      stored on the user profile → outbound caller ID.
- [ ] In-browser softphone: click-to-dial from any contact, mute/hold/hangup,
      keypad, call timer.
- [ ] **Call logging:** every call creates an activity record (duration,
      disposition — connected / voicemail / no answer / bad number, notes).
- [ ] Voicemail drop (pre-recorded messages, one click).
- [ ] Inbound: calls to the work number ring the browser + missed-call
      voicemail → transcription in the activity feed.
- [ ] **Call prep integration:** dialing a contact auto-opens their Call Prep
      one-pager (persona match, SPIN questions, objection handlers live-searchable
      during the call).
- [ ] Later: call recording (with consent handling), AI transcription +
      call summaries / coaching.
- [ ] **Compliance (non-negotiable):** DNC list checks, TCPA calling-hours
      windows by prospect timezone, per-org recording-consent settings.

### Pillar C — Quick Email (linked work address + templates)
Send real email from the rep's real address, powered by the existing template
module.

- [ ] **OAuth email linking:** Gmail (Google Workspace) and Microsoft 365
      (Graph API) — send-as the rep's own address so deliverability and reply
      handling stay in their real mailbox. *Not* SMTP-from-our-servers for
      1:1 outreach (kills deliverability + trust).
- [ ] **Quick Email composer:** pick contact → pick template → variables
      auto-filled from prospect context (already built in `render.ts`) →
      edit → send. Target: under 30 seconds.
- [ ] Template store already exists — extend with: personal snippets, team vs.
      personal templates, A/B variants.
- [ ] **Open & click tracking** (pixel + wrapped links) feeding the existing
      template-performance analytics.
- [ ] **Reply detection** (Gmail/Graph webhooks or polling) → marks the
      sequence done / task complete, logs the reply as an activity.
- [ ] Scheduled sends + send-window rules (prospect timezone, business hours).
- [ ] Signatures per rep; unsubscribe footer handling (CAN-SPAM/GDPR).

### Pillar D — Contacts & pipeline (the missing spine)
Dialer and email need someone to dial and email. Today the app has no
prospect/contact entity — **this is the first thing to build** because
Pillars B and C both hang off it.

- [x] `contacts` + `accounts` tables — done 2026-07-02: name, title, email,
      phone, LinkedIn, timezone, persona link, status, owner, custom fields.
- [x] CSV import — done 2026-07-02: client-side parse, header auto-mapping
      (first/last/full name, title, email, phone, company, linkedin), email
      dedupe, account create-or-reuse by company name.
- [x] **Activity timeline** — done 2026-07-02: `activities` table + per-contact
      feed (calls w/ dispositions, emails, LinkedIn, notes, meetings, status
      changes). This is the table the dialer (Pillar B) and quick email
      (Pillar C) will write to.
- [x] Lead statuses & pipeline — done 2026-07-02 (new → working → meeting_set
      → handed_off / disqualified), status changes auto-logged to the timeline.
- [x] Call-prep integration — "Prep call" from any contact prefills and links
      the prep (`call_preps.contact_id`).
- [ ] Later: CRM two-way sync (Salesforce, HubSpot) — activities push, contacts
      pull.

### Pillar E — Sequences & task queue (what makes it an outreach tool)
This is the feature that separates "a CRM with a phone" from an SDR tool
(Outreach/Salesloft/Apollo's core loop).

- [ ] **Sequence builder:** ordered steps (Day 1: email A, Day 3: call, Day 4:
      LinkedIn touch, Day 7: email B...), templates attached to email steps.
- [ ] Enroll contacts (single / bulk / by filter); auto-pause on reply,
      meeting booked, or unsubscribe.
- [ ] **Daily task queue ("Start my day"):** one screen with today's due
      calls and emails, worked top-to-bottom — click-to-dial and
      one-click-send inline.
- [ ] Manual task types for non-automatable steps (LinkedIn, video, gift).

---

## 4. What else an SDR outreach tool needs (recommended backlog)

Ranked by how much they matter, with the reasoning:

**High value / near-term**
1. **Meeting scheduler** — booking link + Google/Microsoft calendar sync. The
   entire SDR job funnels into "meeting booked"; without this the win moment
   happens outside the app. Also gives us the cleanest success metric.
2. **Email deliverability tooling** — SPF/DKIM/DMARC checks on the linked
   domain, per-mailbox daily send caps, ramp-up limits for new mailboxes.
   Every serious team asks about this before adopting a sending tool.
3. **Notes & @-mentions on contacts** and mention notifications — SDR/AE
   handoff lives here.
4. **AI email personalization** — we already have the Anthropic integration;
   point it at contact + account context to draft first-lines/openers.

**Medium-term**
5. **Data enrichment integration** (Apollo/Clearbit/Hunter APIs) — auto-fill
   title, company size, direct dial from an email address.
6. **Chrome extension** — log LinkedIn activity, click-to-call/email from any
   webpage (spec already lists this as V2).
7. **Call coaching** — recordings + AI summaries, talk/listen ratio, objection
   detection, manager scorecards. Builds directly on Pillar B.
8. **Manager cockpit** — leaderboards, activity targets (calls/emails/meetings
   per day), sequence performance comparisons. Extends existing analytics.
9. **Local presence dialing** — outbound caller ID matched to prospect's area
   code (measurably raises connect rates; Twilio supports it).

**Later**
10. Inbox rotation / send-from-alias for high-volume teams.
11. SSO/SAML + SCIM for enterprise buyers; Stripe billing for self-serve.
12. Mobile companion app (task queue + dialer on the go).
13. Intent/signals (job changes, funding events) feeding the queue.

---

## 5. Build order (proposed phases)

| Phase | Scope | Why this order |
| --- | --- | --- |
| **1. Spine ✅** | Contacts/accounts + activity timeline + CSV import | Everything else writes to it — **shipped 2026-07-02** |
| **2. Deployable ✅ (core)** | Postgres support, hosting configs (Render/Vercel/Docker) — remaining: job queue, Sentry | Webhooks (email/voice) need a public URL + concurrent DB — **shipped 2026-07-02** |
| **3. Quick Email** | Gmail/M365 OAuth, composer on templates, open/reply tracking | Highest value-to-effort; reuses the strongest existing module |
| **4. Dialer** | Twilio numbers, browser softphone, call logging, call-prep pane | Needs Phase 2's infra; biggest wow-factor |
| **5. Sequences + task queue** | Builder, enrollment, daily queue | Ties email + dialer into one workflow |
| **6. Meetings + coaching + CRM sync** | Scheduler, recordings/AI, Salesforce/HubSpot | Rounds out the category |

---

## 6. Decision log

| Date | Decision | Rationale |
| --- | --- | --- |
| 2026-07-02 | Roadmap created; direction confirmed: evolve from enablement library → full outreach execution platform (dialer + email + sequences), deployable. | Owner request |
| 2026-07-02 | Email sending via rep's own mailbox (Gmail/M365 OAuth), not app-owned SMTP. | Deliverability, replies stay in rep's inbox, trust |
| 2026-07-02 | Twilio proposed as telephony provider (pending confirmation). | Voice JS SDK, number provisioning, subaccounts, docs |
| 2026-07-02 | Postgres migration required before dialer/email phases. | Serverless hosting + webhook concurrency; SQLite single-writer won't hold |
| 2026-07-02 | Dual-driver DB adapter instead of a hard SQLite→Postgres cutover. | Keeps `npm run dev` zero-setup while making every host (Render/Vercel/Docker) production-ready; one SQL dialect in app code, translated for pg at query time |
| 2026-07-02 | Schema lives in `src/lib/schema.ts` (code, not .sql file). | Serverless bundlers don't ship loose files; one template renders both dialects |
| 2026-07-02 | Render blueprint is the recommended pre-launch host; Vercel+Neon and Docker documented as alternates. | One-click from GitHub, DB included, free tier fits testing |
| 2026-07-02 | Contacts writable by SDR role (not manager-gated like content). | Adding prospects/logging touches is rep work, not content management |
| — | ORM/migrations tool (Drizzle vs Prisma vs raw SQL migrations) | **OPEN** — revisit at Phase 3 |

## 7. Memory notes (append-only)

- 2026-07-02 — Repo state at roadmap creation: single commit `5f855c8`, all
  v1 modules working, demo org PlanetBids seeds via `npm run seed`. No
  contact/prospect entity exists yet; templates render against ad-hoc
  "prospect context" rather than stored contacts.
- 2026-07-02 — Shipped Phase 1 + Phase 2 together: async dual-DB adapter
  (all ~29 files off better-sqlite3's sync API), contacts/accounts/activities
  spine (API + UI + CSV import + timeline + nav + global search), deployment
  (Dockerfile, render.yaml, README deploy guide). Seed now includes 3 demo
  accounts / 5 contacts / 10 activities. `call_preps` gained `contact_id`
  (first additive migration in `MIGRATIONS`, db.ts). Analytics now reports
  contact/account counts and 7-day outreach mix. **Next up: Phase 3 — Quick
  Email (Gmail/M365 OAuth + composer on templates).**
