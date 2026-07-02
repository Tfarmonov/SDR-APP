// SDR Command Center schema — single source of truth for both database drivers.
// Multi-tenant: every content table carries org_id. All API queries are scoped
// by the authenticated user's org_id (application-enforced row-level security).
//
// The DDL below is written in the common SQLite/Postgres subset; the only
// dialect difference is the current-timestamp default expression.

const schema = (now: string) => `
CREATE TABLE IF NOT EXISTS organizations (
  id          TEXT PRIMARY KEY,
  name        TEXT NOT NULL,
  industry    TEXT NOT NULL DEFAULT 'b2b_saas',
  subdomain   TEXT UNIQUE,
  plan_tier   TEXT NOT NULL DEFAULT 'team',   -- starter | team | enterprise
  ai_enabled  INTEGER NOT NULL DEFAULT 1,
  onboarded   INTEGER NOT NULL DEFAULT 0,
  created_at  TEXT NOT NULL DEFAULT ${now}
);

CREATE TABLE IF NOT EXISTS users (
  id            TEXT PRIMARY KEY,
  org_id        TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  name          TEXT NOT NULL,
  email         TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role          TEXT NOT NULL DEFAULT 'sdr',   -- admin | manager | sdr
  status        TEXT NOT NULL DEFAULT 'active',-- active | pending | disabled
  territory     TEXT,
  created_at    TEXT NOT NULL DEFAULT ${now}
);

CREATE TABLE IF NOT EXISTS company_profiles (
  id            TEXT PRIMARY KEY,
  org_id        TEXT NOT NULL UNIQUE REFERENCES organizations(id) ON DELETE CASCADE,
  elevator_pitch TEXT,
  description   TEXT,
  value_props   TEXT NOT NULL DEFAULT '[]',    -- JSON array
  pricing_model TEXT,
  website       TEXT,
  founded       TEXT,
  headcount     TEXT,
  updated_at    TEXT NOT NULL DEFAULT ${now}
);

CREATE TABLE IF NOT EXISTS competitors (
  id             TEXT PRIMARY KEY,
  org_id         TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  name           TEXT NOT NULL,
  website        TEXT,
  market_position TEXT,
  strengths      TEXT NOT NULL DEFAULT '[]',
  weaknesses     TEXT NOT NULL DEFAULT '[]',
  landmines      TEXT NOT NULL DEFAULT '[]',
  created_at     TEXT NOT NULL DEFAULT ${now}
);

CREATE TABLE IF NOT EXISTS personas (
  id              TEXT PRIMARY KEY,
  org_id          TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  title           TEXT NOT NULL,
  seniority       TEXT,
  department      TEXT,
  pain_points     TEXT NOT NULL DEFAULT '[]',
  priorities      TEXT NOT NULL DEFAULT '[]',
  buying_triggers TEXT NOT NULL DEFAULT '[]',
  created_at      TEXT NOT NULL DEFAULT ${now}
);

CREATE TABLE IF NOT EXISTS battle_cards (
  id               TEXT PRIMARY KEY,
  org_id           TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  competitor_id    TEXT NOT NULL REFERENCES competitors(id) ON DELETE CASCADE,
  positioning      TEXT,
  counter_objections TEXT NOT NULL DEFAULT '[]',  -- JSON array of {strength,counter}
  proof_point_ids  TEXT NOT NULL DEFAULT '[]',
  trap_questions   TEXT NOT NULL DEFAULT '[]',
  status           TEXT NOT NULL DEFAULT 'active', -- draft | active
  created_at       TEXT NOT NULL DEFAULT ${now}
);

CREATE TABLE IF NOT EXISTS templates (
  id              TEXT PRIMARY KEY,
  org_id          TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  persona_id      TEXT REFERENCES personas(id) ON DELETE SET NULL,
  name            TEXT NOT NULL,
  channel         TEXT NOT NULL DEFAULT 'email',  -- email | call_script | linkedin | sms
  stage           TEXT NOT NULL DEFAULT 'cold_outreach',
  subject         TEXT,
  body            TEXT NOT NULL,
  variables       TEXT NOT NULL DEFAULT '[]',     -- JSON [{name,source,fallback}]
  tags            TEXT NOT NULL DEFAULT '[]',
  times_used      INTEGER NOT NULL DEFAULT 0,
  meetings_booked INTEGER NOT NULL DEFAULT 0,
  status          TEXT NOT NULL DEFAULT 'active',  -- draft | active | archived
  version         INTEGER NOT NULL DEFAULT 1,
  created_by      TEXT REFERENCES users(id) ON DELETE SET NULL,
  created_at      TEXT NOT NULL DEFAULT ${now},
  updated_at      TEXT NOT NULL DEFAULT ${now}
);

CREATE TABLE IF NOT EXISTS objection_handlers (
  id            TEXT PRIMARY KEY,
  org_id        TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  objection_text TEXT NOT NULL,
  response_text TEXT NOT NULL,             -- VCRR-structured response
  category      TEXT NOT NULL DEFAULT 'need', -- budget|timing|authority|need|competitor|status_quo
  competitor_id TEXT REFERENCES competitors(id) ON DELETE SET NULL,
  persona_id    TEXT REFERENCES personas(id) ON DELETE SET NULL,
  upvotes       INTEGER NOT NULL DEFAULT 0,
  status        TEXT NOT NULL DEFAULT 'active',
  created_at    TEXT NOT NULL DEFAULT ${now}
);

CREATE TABLE IF NOT EXISTS spin_questions (
  id            TEXT PRIMARY KEY,
  org_id        TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  question_text TEXT NOT NULL,
  spin_type     TEXT NOT NULL DEFAULT 'S',  -- S | P | I | N
  persona_id    TEXT REFERENCES personas(id) ON DELETE SET NULL,
  stage         TEXT NOT NULL DEFAULT 'discovery',
  status        TEXT NOT NULL DEFAULT 'active',
  created_at    TEXT NOT NULL DEFAULT ${now}
);

CREATE TABLE IF NOT EXISTS proof_points (
  id                TEXT PRIMARY KEY,
  org_id            TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  customer_name     TEXT,
  metric            TEXT NOT NULL,
  context           TEXT,
  industry          TEXT,
  persona_relevance TEXT NOT NULL DEFAULT '[]',
  status            TEXT NOT NULL DEFAULT 'active',
  created_at        TEXT NOT NULL DEFAULT ${now}
);

CREATE TABLE IF NOT EXISTS call_preps (
  id               TEXT PRIMARY KEY,
  org_id           TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  created_by       TEXT REFERENCES users(id) ON DELETE SET NULL,
  prospect_name    TEXT NOT NULL,
  prospect_title   TEXT,
  prospect_company TEXT,
  industry         TEXT,
  competitor_id    TEXT REFERENCES competitors(id) ON DELETE SET NULL,
  persona_match_id TEXT REFERENCES personas(id) ON DELETE SET NULL,
  contact_id       TEXT,
  generated_content TEXT NOT NULL DEFAULT '{}', -- JSON snapshot
  created_at       TEXT NOT NULL DEFAULT ${now}
);

-- Prospecting spine: companies we sell into…
CREATE TABLE IF NOT EXISTS accounts (
  id         TEXT PRIMARY KEY,
  org_id     TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  name       TEXT NOT NULL,
  domain     TEXT,
  industry   TEXT,
  size       TEXT,
  location   TEXT,
  notes      TEXT,
  created_at TEXT NOT NULL DEFAULT ${now}
);

-- …the people at those companies…
CREATE TABLE IF NOT EXISTS contacts (
  id           TEXT PRIMARY KEY,
  org_id       TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  account_id   TEXT REFERENCES accounts(id) ON DELETE SET NULL,
  owner_id     TEXT REFERENCES users(id) ON DELETE SET NULL,
  persona_id   TEXT REFERENCES personas(id) ON DELETE SET NULL,
  first_name   TEXT NOT NULL,
  last_name    TEXT,
  title        TEXT,
  email        TEXT,
  phone        TEXT,
  linkedin_url TEXT,
  timezone     TEXT,
  status       TEXT NOT NULL DEFAULT 'new', -- new | working | meeting_set | handed_off | disqualified
  source       TEXT NOT NULL DEFAULT 'manual', -- manual | csv_import
  custom_fields TEXT NOT NULL DEFAULT '{}',
  created_at   TEXT NOT NULL DEFAULT ${now},
  updated_at   TEXT NOT NULL DEFAULT ${now}
);

-- …and everything that happens to them (calls, emails, notes, status moves).
CREATE TABLE IF NOT EXISTS activities (
  id               TEXT PRIMARY KEY,
  org_id           TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  contact_id       TEXT NOT NULL REFERENCES contacts(id) ON DELETE CASCADE,
  user_id          TEXT REFERENCES users(id) ON DELETE SET NULL,
  type             TEXT NOT NULL,  -- call | email | linkedin | note | meeting | status_change
  direction        TEXT,           -- outbound | inbound
  subject          TEXT,
  body             TEXT,
  disposition      TEXT,           -- connected | voicemail | no_answer | bad_number | replied | bounced
  duration_seconds INTEGER,
  meta             TEXT NOT NULL DEFAULT '{}',
  created_at       TEXT NOT NULL DEFAULT ${now}
);

-- Lightweight usage analytics
CREATE TABLE IF NOT EXISTS events (
  id         TEXT PRIMARY KEY,
  org_id     TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  user_id    TEXT REFERENCES users(id) ON DELETE SET NULL,
  type       TEXT NOT NULL,    -- search | copy | view | callprep | template_use | generate
  entity     TEXT,
  entity_id  TEXT,
  meta       TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT ${now}
);

CREATE INDEX IF NOT EXISTS idx_users_org ON users(org_id);
CREATE INDEX IF NOT EXISTS idx_competitors_org ON competitors(org_id);
CREATE INDEX IF NOT EXISTS idx_personas_org ON personas(org_id);
CREATE INDEX IF NOT EXISTS idx_battlecards_org ON battle_cards(org_id);
CREATE INDEX IF NOT EXISTS idx_templates_org ON templates(org_id);
CREATE INDEX IF NOT EXISTS idx_objections_org ON objection_handlers(org_id);
CREATE INDEX IF NOT EXISTS idx_spin_org ON spin_questions(org_id);
CREATE INDEX IF NOT EXISTS idx_proofpoints_org ON proof_points(org_id);
CREATE INDEX IF NOT EXISTS idx_callpreps_org ON call_preps(org_id);
CREATE INDEX IF NOT EXISTS idx_accounts_org ON accounts(org_id);
CREATE INDEX IF NOT EXISTS idx_contacts_org ON contacts(org_id);
CREATE INDEX IF NOT EXISTS idx_contacts_account ON contacts(account_id);
CREATE INDEX IF NOT EXISTS idx_activities_org ON activities(org_id);
CREATE INDEX IF NOT EXISTS idx_activities_contact ON activities(contact_id);
CREATE INDEX IF NOT EXISTS idx_events_org ON events(org_id);
`;

export const SQLITE_SCHEMA = "PRAGMA foreign_keys = ON;\n" + schema("(datetime('now'))");

export const PG_SCHEMA = schema("(to_char(now() at time zone 'utc', 'YYYY-MM-DD HH24:MI:SS'))");
