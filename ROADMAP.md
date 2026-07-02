# SDR Command Center — Product Roadmap & Project Memory

> **This file is the living memory of the project.** Every major decision,
> feature commitment, and architecture change gets recorded here as we go.
> Update it in the same commit as the change it describes.

Last updated: 2026-07-02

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

- [ ] **Database migration: SQLite → Postgres** (Supabase or Neon).
      The README already notes this was designed to be mechanical: `org_id`
      scoping maps to RLS, JSON-in-TEXT maps to JSONB. This is a *prerequisite*
      for serverless hosting (Vercel has no persistent disk) and for
      concurrency once dialer/email webhooks arrive.
- [ ] Migration framework (e.g. Drizzle or Prisma migrations) instead of a
      single `schema.sql`.
- [ ] Hosting: Vercel (app) + managed Postgres; or a single VM/Fly.io if we
      want to keep SQLite short-term (LiteFS/volumes) — **decision pending**.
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

- [ ] `contacts` + `accounts` (companies) tables: name, title, emails, phones,
      timezone, persona match, status, owner, custom fields.
- [ ] CSV import with column mapping + dedupe.
- [ ] **Activity timeline** per contact: every call, email, note, task in one
      feed (this table is also what the dialer and email modules write to).
- [ ] Lead statuses & simple pipeline (new → working → meeting set → handed
      off / disqualified).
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
| **1. Spine** | Contacts/accounts + activity timeline + CSV import | Everything else writes to it |
| **2. Deployable** | Postgres migration, migrations framework, hosting, job queue, Sentry | Webhooks (email/voice) need a public URL + concurrent DB |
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
| — | Hosting target (Vercel+Supabase vs Fly.io) | **OPEN** |
| — | ORM/migrations tool (Drizzle vs Prisma vs raw SQL migrations) | **OPEN** |

## 7. Memory notes (append-only)

- 2026-07-02 — Repo state at roadmap creation: single commit `5f855c8`, all
  v1 modules working, demo org PlanetBids seeds via `npm run seed`. No
  contact/prospect entity exists yet; templates render against ad-hoc
  "prospect context" rather than stored contacts.
