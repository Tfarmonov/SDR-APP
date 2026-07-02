import { ResourceConfig } from "./crud";

// Accounts (companies we prospect into). SDRs can create/edit — adding a
// prospect's company is day-to-day rep work, not content management.
export const accountsCfg: ResourceConfig = {
  table: "accounts",
  idPrefix: "acc_",
  fields: ["name", "domain", "industry", "size", "location", "notes"],
  search: ["name", "domain", "location"],
  order: "name ASC",
  writeRole: "sdr",
};

export const competitorsCfg: ResourceConfig = {
  table: "competitors",
  idPrefix: "cmp_",
  fields: ["name", "website", "market_position", "strengths", "weaknesses", "landmines"],
  jsonFields: ["strengths", "weaknesses", "landmines"],
  search: ["name", "market_position"],
  order: "name ASC",
};

export const personasCfg: ResourceConfig = {
  table: "personas",
  idPrefix: "per_",
  fields: ["title", "seniority", "department", "pain_points", "priorities", "buying_triggers"],
  jsonFields: ["pain_points", "priorities", "buying_triggers"],
  search: ["title", "department"],
  order: "title ASC",
};

export const objectionsCfg: ResourceConfig = {
  table: "objection_handlers",
  idPrefix: "obj_",
  fields: ["objection_text", "response_text", "category", "competitor_id", "persona_id", "upvotes", "status"],
  search: ["objection_text", "response_text"],
  filters: ["category", "competitor_id", "persona_id", "status"],
  writeRole: "manager",
};

export const spinCfg: ResourceConfig = {
  table: "spin_questions",
  idPrefix: "spn_",
  fields: ["question_text", "spin_type", "persona_id", "stage", "status"],
  search: ["question_text"],
  filters: ["spin_type", "persona_id", "stage", "status"],
  order: "spin_type ASC",
  writeRole: "manager",
};

export const proofPointsCfg: ResourceConfig = {
  table: "proof_points",
  idPrefix: "pp_",
  fields: ["customer_name", "metric", "context", "industry", "persona_relevance", "status"],
  jsonFields: ["persona_relevance"],
  search: ["customer_name", "metric", "context"],
};
