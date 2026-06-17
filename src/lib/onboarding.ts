import { db, uid, toJSON } from "./db";
import { OrgContext, generateBattleCard, generateTemplates, generateObjections, generateSpin } from "./ai";
import { getPack } from "./industry-packs";

export interface OnboardingInput {
  company: {
    name: string;
    website?: string;
    industry: string;
    elevator_pitch?: string;
    value_props?: string[];
    pricing_model?: string;
  };
  competitors?: { name: string; website?: string }[];
  personas?: { title: string; pain_points?: string[]; department?: string; seniority?: string }[];
  proof_points?: { customer_name?: string; metric: string; context?: string }[];
}

export interface OnboardingResult {
  competitors: number;
  battlecards: number;
  personas: number;
  templates: number;
  objections: number;
  spin: number;
  proofpoints: number;
  ai_source: "ai" | "fallback";
}

/**
 * Generate a populated command center for an org from wizard input (spec §8).
 * AI-generated content is saved as 'draft' for human review (spec §9).
 */
export async function runOnboarding(orgId: string, createdBy: string, input: OnboardingInput): Promise<OnboardingResult> {
  const pack = getPack(input.company.industry);
  let aiSource: "ai" | "fallback" = "fallback";
  const note = (s: "ai" | "fallback") => { if (s === "ai") aiSource = "ai"; };

  // 1. Org + profile
  db.prepare("UPDATE organizations SET name = ?, industry = ?, onboarded = 1 WHERE id = ?").run(
    input.company.name,
    input.company.industry,
    orgId
  );
  const existingProfile = db.prepare("SELECT id FROM company_profiles WHERE org_id = ?").get(orgId) as { id: string } | undefined;
  const profileVals = [
    input.company.elevator_pitch ?? "",
    input.company.elevator_pitch ?? "",
    toJSON(input.company.value_props ?? []),
    input.company.pricing_model ?? "subscription",
    input.company.website ?? "",
  ];
  if (existingProfile) {
    db.prepare(
      "UPDATE company_profiles SET elevator_pitch = ?, description = ?, value_props = ?, pricing_model = ?, website = ?, updated_at = datetime('now') WHERE org_id = ?"
    ).run(...profileVals, orgId);
  } else {
    db.prepare(
      "INSERT INTO company_profiles (id, org_id, elevator_pitch, description, value_props, pricing_model, website) VALUES (?, ?, ?, ?, ?, ?, ?)"
    ).run(uid("cp_"), orgId, ...profileVals);
  }

  const ctx: OrgContext = {
    companyName: input.company.name,
    industry: input.company.industry,
    elevatorPitch: input.company.elevator_pitch,
    valueProps: input.company.value_props ?? [],
    pricingModel: input.company.pricing_model,
  };

  const result: OnboardingResult = { competitors: 0, battlecards: 0, personas: 0, templates: 0, objections: 0, spin: 0, proofpoints: 0, ai_source: "fallback" };

  // 2. Competitors + battle cards
  for (const c of input.competitors ?? []) {
    if (!c.name?.trim()) continue;
    const compId = uid("cmp_");
    const { data: bc, source } = await generateBattleCard(ctx, c.name);
    note(source);
    db.prepare(
      "INSERT INTO competitors (id, org_id, name, website, strengths, weaknesses, landmines) VALUES (?, ?, ?, ?, ?, ?, ?)"
    ).run(compId, orgId, c.name, c.website ?? "", toJSON(bc.strengths), toJSON(bc.weaknesses), toJSON(bc.trap_questions));
    db.prepare(
      "INSERT INTO battle_cards (id, org_id, competitor_id, positioning, counter_objections, trap_questions, status) VALUES (?, ?, ?, ?, ?, ?, 'draft')"
    ).run(uid("bc_"), orgId, compId, bc.positioning, toJSON(bc.counter_objections), toJSON(bc.trap_questions));
    result.competitors++;
    result.battlecards++;
  }

  // 3. Personas (merge user input with the industry pack's recommended set)
  const personaInputs = (input.personas && input.personas.length ? input.personas : pack.personas).map((p) => {
    const packMatch = pack.personas.find((pp) => pp.title.toLowerCase() === p.title.toLowerCase());
    return {
      title: p.title,
      department: (p as any).department ?? packMatch?.department ?? "",
      seniority: (p as any).seniority ?? packMatch?.seniority ?? "",
      pain_points: p.pain_points?.length ? p.pain_points : packMatch?.pain_points ?? [],
      priorities: packMatch?.priorities ?? [],
      buying_triggers: packMatch?.buying_triggers ?? [],
    };
  });

  for (const p of personaInputs) {
    const personaId = uid("per_");
    db.prepare(
      "INSERT INTO personas (id, org_id, title, seniority, department, pain_points, priorities, buying_triggers) VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
    ).run(personaId, orgId, p.title, p.seniority, p.department, toJSON(p.pain_points), toJSON(p.priorities), toJSON(p.buying_triggers));
    result.personas++;

    // Templates for cold + first follow-up
    for (const stage of ["cold_outreach", "follow_up_1"]) {
      const { data: tpls, source } = await generateTemplates(ctx, p.title, p.pain_points, stage);
      note(source);
      for (const t of tpls) {
        db.prepare(
          "INSERT INTO templates (id, org_id, persona_id, name, channel, stage, subject, body, variables, tags, created_by, status) VALUES (?, ?, ?, ?, 'email', ?, ?, ?, ?, ?, ?, 'draft')"
        ).run(uid("tpl_"), orgId, personaId, t.name, stage, t.subject, t.body, toJSON(t.variables), toJSON([ctx.industry, stage]), createdBy);
        result.templates++;
      }
    }

    // SPIN questions
    const { data: spins, source: spinSource } = await generateSpin(ctx, p.title, p.pain_points);
    note(spinSource);
    for (const s of spins) {
      db.prepare(
        "INSERT INTO spin_questions (id, org_id, question_text, spin_type, persona_id, stage, status) VALUES (?, ?, ?, ?, ?, 'discovery', 'draft')"
      ).run(uid("spn_"), orgId, s.question_text, s.spin_type, personaId);
      result.spin++;
    }
  }

  // 4. Proof points
  for (const pp of input.proof_points ?? []) {
    if (!pp.metric?.trim()) continue;
    db.prepare(
      "INSERT INTO proof_points (id, org_id, customer_name, metric, context, industry, persona_relevance) VALUES (?, ?, ?, ?, ?, ?, ?)"
    ).run(uid("pp_"), orgId, pp.customer_name ?? null, pp.metric, pp.context ?? "", input.company.industry, toJSON([]));
    result.proofpoints++;
  }

  // 5. Objection handlers from the industry pack
  const { data: objs, source: objSource } = await generateObjections(ctx, pack.common_objections);
  note(objSource);
  for (const o of objs) {
    db.prepare(
      "INSERT INTO objection_handlers (id, org_id, objection_text, response_text, category, status) VALUES (?, ?, ?, ?, ?, 'draft')"
    ).run(uid("obj_"), orgId, o.objection_text, o.response_text, o.category);
    result.objections++;
  }

  result.ai_source = aiSource;
  return result;
}
