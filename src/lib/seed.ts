/**
 * Seed a demo organization so the platform is explorable out of the box.
 * Run with: npm run seed
 *
 * Demo login (all share password "password123"):
 *   admin@planetbids.demo    (Admin)
 *   manager@planetbids.demo  (Manager)
 *   sdr@planetbids.demo      (SDR)
 */
import { db, uid, toJSON } from "./db";
import { hashPassword } from "./auth";
import { getPack } from "./industry-packs";
import { generateBattleCard, generateTemplates, generateObjections, generateSpin, OrgContext } from "./ai";

async function seed() {
  const existing = db.prepare("SELECT id FROM organizations WHERE subdomain = ?").get("planetbids") as { id: string } | undefined;
  if (existing) {
    console.log("Demo org already exists. Wiping and reseeding...");
    db.prepare("DELETE FROM organizations WHERE id = ?").run(existing.id); // cascades
  }

  const orgId = uid("org_");
  const industry = "govtech";
  db.prepare(
    `INSERT INTO organizations (id, name, industry, subdomain, plan_tier, onboarded) VALUES (?, ?, ?, ?, ?, 1)`
  ).run(orgId, "PlanetBids", industry, "planetbids", "team");

  // Users
  const pw = hashPassword("password123");
  const adminId = uid("usr_");
  const mkUser = (id: string, name: string, email: string, role: string, territory?: string) =>
    db.prepare(
      `INSERT INTO users (id, org_id, name, email, password_hash, role, territory) VALUES (?, ?, ?, ?, ?, ?, ?)`
    ).run(id, orgId, name, email, pw, role, territory ?? null);
  mkUser(adminId, "Tem Farmonov", "admin@planetbids.demo", "admin", "West");
  mkUser(uid("usr_"), "Morgan Lee", "manager@planetbids.demo", "manager", "Central");
  mkUser(uid("usr_"), "Alex Rivera", "sdr@planetbids.demo", "sdr", "Northeast");

  // Company profile
  const ctx: OrgContext = {
    companyName: "PlanetBids",
    industry,
    elevatorPitch: "PlanetBids is the e-procurement platform that helps public agencies run transparent, efficient solicitations and attract more qualified vendors.",
    valueProps: [
      "Cut bid management time by automating the solicitation lifecycle",
      "Increase vendor response rates with a trusted public marketplace",
      "Stay audit-ready with a complete, transparent bid trail",
    ],
    pricingModel: "subscription",
  };
  db.prepare(
    `INSERT INTO company_profiles (id, org_id, elevator_pitch, description, value_props, pricing_model, website, headcount)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    uid("cp_"), orgId, ctx.elevatorPitch, ctx.elevatorPitch, toJSON(ctx.valueProps), "subscription",
    "https://www.planetbids.com", "51-200"
  );

  // Personas from the GovTech pack
  const pack = getPack(industry);
  const personaIds: Record<string, string> = {};
  for (const p of pack.personas) {
    const id = uid("per_");
    personaIds[p.title] = id;
    db.prepare(
      `INSERT INTO personas (id, org_id, title, seniority, department, pain_points, priorities, buying_triggers)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(id, orgId, p.title, p.seniority, p.department, toJSON(p.pain_points), toJSON(p.priorities), toJSON(p.buying_triggers));
  }

  // Competitors + battle cards
  const competitors = [
    { name: "Bonfire", website: "https://bonfirehub.com", market_position: "Mid-market e-sourcing" },
    { name: "OpenGov Procurement", website: "https://opengov.com", market_position: "Government cloud suite" },
    { name: "Manual / Email + PDF", website: "", market_position: "Status quo" },
  ];
  for (const c of competitors) {
    const compId = uid("cmp_");
    const bc = (await generateBattleCard(ctx, c.name)).data;
    db.prepare(
      `INSERT INTO competitors (id, org_id, name, website, market_position, strengths, weaknesses, landmines)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(compId, orgId, c.name, c.website, c.market_position, toJSON(bc.strengths), toJSON(bc.weaknesses), toJSON(bc.trap_questions));
    db.prepare(
      `INSERT INTO battle_cards (id, org_id, competitor_id, positioning, counter_objections, trap_questions, status)
       VALUES (?, ?, ?, ?, ?, ?, 'active')`
    ).run(uid("bc_"), orgId, compId, bc.positioning, toJSON(bc.counter_objections), toJSON(bc.trap_questions));
  }

  // Proof points
  const proofs = [
    { customer_name: "City of Riverside", metric: "40% faster bid cycles", context: "Reduced average time-to-award from 90 to 54 days.", industry: "govtech" },
    { customer_name: "Maricopa County", metric: "2.3x vendor responses", context: "More than doubled qualified vendor participation per solicitation.", industry: "govtech" },
    { customer_name: "State of Nevada", metric: "100% audit pass rate", context: "Complete, transparent bid trail eliminated audit findings.", industry: "govtech" },
  ];
  for (const p of proofs) {
    db.prepare(
      `INSERT INTO proof_points (id, org_id, customer_name, metric, context, industry, persona_relevance)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    ).run(uid("pp_"), orgId, p.customer_name, p.metric, p.context, p.industry, toJSON(["Procurement Director", "City/County Manager"]));
  }

  // Templates per persona x a couple of stages
  const stages = ["cold_outreach", "follow_up_1"];
  for (const p of pack.personas.slice(0, 3)) {
    for (const stage of stages) {
      const tpls = (await generateTemplates(ctx, p.title, p.pain_points, stage)).data;
      for (const t of tpls) {
        db.prepare(
          `INSERT INTO templates (id, org_id, persona_id, name, channel, stage, subject, body, variables, tags, created_by, status)
           VALUES (?, ?, ?, ?, 'email', ?, ?, ?, ?, ?, ?, 'active')`
        ).run(uid("tpl_"), orgId, personaIds[p.title], t.name, stage, t.subject, t.body, toJSON(t.variables), toJSON([industry, stage]), adminId);
      }
    }
  }

  // Objection handlers from pack
  const objs = (await generateObjections(ctx, pack.common_objections)).data;
  for (const o of objs) {
    db.prepare(
      `INSERT INTO objection_handlers (id, org_id, objection_text, response_text, category, upvotes)
       VALUES (?, ?, ?, ?, ?, ?)`
    ).run(uid("obj_"), orgId, o.objection_text, o.response_text, o.category, Math.floor(Math.random() * 12));
  }

  // SPIN questions per persona
  for (const p of pack.personas.slice(0, 3)) {
    const spins = (await generateSpin(ctx, p.title, p.pain_points)).data;
    for (const s of spins) {
      db.prepare(
        `INSERT INTO spin_questions (id, org_id, question_text, spin_type, persona_id, stage)
         VALUES (?, ?, ?, ?, ?, 'discovery')`
      ).run(uid("spn_"), orgId, s.question_text, s.spin_type, personaIds[p.title]);
    }
  }

  console.log("\n✅ Seed complete.");
  console.log("   Org: PlanetBids (GovTech)");
  console.log("   Login at /login with:");
  console.log("     admin@planetbids.demo / password123   (Admin)");
  console.log("     manager@planetbids.demo / password123 (Manager)");
  console.log("     sdr@planetbids.demo / password123      (SDR)\n");
}

seed().then(() => process.exit(0)).catch((e) => {
  console.error(e);
  process.exit(1);
});
