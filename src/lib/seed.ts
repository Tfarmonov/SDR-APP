/**
 * Seed a demo organization so the platform is explorable out of the box.
 * Run with: npm run seed
 *
 * Works against SQLite (default) or Postgres (set DATABASE_URL).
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

/** 'YYYY-MM-DD HH:MM:SS' UTC, `daysAgo` days in the past — portable across drivers. */
function ts(daysAgo: number, hoursAgo = 0): string {
  const d = new Date(Date.now() - daysAgo * 86400_000 - hoursAgo * 3600_000);
  return d.toISOString().slice(0, 19).replace("T", " ");
}

async function seed() {
  const existing = await db.get<{ id: string }>("SELECT id FROM organizations WHERE subdomain = ?", "planetbids");
  if (existing) {
    console.log("Demo org already exists. Wiping and reseeding...");
    await db.run("DELETE FROM organizations WHERE id = ?", existing.id); // cascades
  }

  const orgId = uid("org_");
  const industry = "govtech";
  await db.run(
    `INSERT INTO organizations (id, name, industry, subdomain, plan_tier, onboarded) VALUES (?, ?, ?, ?, ?, 1)`,
    orgId, "PlanetBids", industry, "planetbids", "team"
  );

  // Users
  const pw = hashPassword("password123");
  const adminId = uid("usr_");
  const sdrId = uid("usr_");
  const mkUser = (id: string, name: string, email: string, role: string, territory?: string) =>
    db.run(
      `INSERT INTO users (id, org_id, name, email, password_hash, role, territory) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      id, orgId, name, email, pw, role, territory ?? null
    );
  await mkUser(adminId, "Tem Farmonov", "admin@planetbids.demo", "admin", "West");
  await mkUser(uid("usr_"), "Morgan Lee", "manager@planetbids.demo", "manager", "Central");
  await mkUser(sdrId, "Alex Rivera", "sdr@planetbids.demo", "sdr", "Northeast");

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
  await db.run(
    `INSERT INTO company_profiles (id, org_id, elevator_pitch, description, value_props, pricing_model, website, headcount)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    uid("cp_"), orgId, ctx.elevatorPitch, ctx.elevatorPitch, toJSON(ctx.valueProps), "subscription",
    "https://www.planetbids.com", "51-200"
  );

  // Personas from the GovTech pack
  const pack = getPack(industry);
  const personaIds: Record<string, string> = {};
  for (const p of pack.personas) {
    const id = uid("per_");
    personaIds[p.title] = id;
    await db.run(
      `INSERT INTO personas (id, org_id, title, seniority, department, pain_points, priorities, buying_triggers)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      id, orgId, p.title, p.seniority, p.department, toJSON(p.pain_points), toJSON(p.priorities), toJSON(p.buying_triggers)
    );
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
    await db.run(
      `INSERT INTO competitors (id, org_id, name, website, market_position, strengths, weaknesses, landmines)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      compId, orgId, c.name, c.website, c.market_position, toJSON(bc.strengths), toJSON(bc.weaknesses), toJSON(bc.trap_questions)
    );
    await db.run(
      `INSERT INTO battle_cards (id, org_id, competitor_id, positioning, counter_objections, trap_questions, status)
       VALUES (?, ?, ?, ?, ?, ?, 'active')`,
      uid("bc_"), orgId, compId, bc.positioning, toJSON(bc.counter_objections), toJSON(bc.trap_questions)
    );
  }

  // Proof points
  const proofs = [
    { customer_name: "City of Riverside", metric: "40% faster bid cycles", context: "Reduced average time-to-award from 90 to 54 days.", industry: "govtech" },
    { customer_name: "Maricopa County", metric: "2.3x vendor responses", context: "More than doubled qualified vendor participation per solicitation.", industry: "govtech" },
    { customer_name: "State of Nevada", metric: "100% audit pass rate", context: "Complete, transparent bid trail eliminated audit findings.", industry: "govtech" },
  ];
  for (const p of proofs) {
    await db.run(
      `INSERT INTO proof_points (id, org_id, customer_name, metric, context, industry, persona_relevance)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      uid("pp_"), orgId, p.customer_name, p.metric, p.context, p.industry, toJSON(["Procurement Director", "City/County Manager"])
    );
  }

  // Templates per persona x a couple of stages
  const stages = ["cold_outreach", "follow_up_1"];
  for (const p of pack.personas.slice(0, 3)) {
    for (const stage of stages) {
      const tpls = (await generateTemplates(ctx, p.title, p.pain_points, stage)).data;
      for (const t of tpls) {
        await db.run(
          `INSERT INTO templates (id, org_id, persona_id, name, channel, stage, subject, body, variables, tags, created_by, status)
           VALUES (?, ?, ?, ?, 'email', ?, ?, ?, ?, ?, ?, 'active')`,
          uid("tpl_"), orgId, personaIds[p.title], t.name, stage, t.subject, t.body, toJSON(t.variables), toJSON([industry, stage]), adminId
        );
      }
    }
  }

  // Objection handlers from pack
  const objs = (await generateObjections(ctx, pack.common_objections)).data;
  for (const o of objs) {
    await db.run(
      `INSERT INTO objection_handlers (id, org_id, objection_text, response_text, category, upvotes)
       VALUES (?, ?, ?, ?, ?, ?)`,
      uid("obj_"), orgId, o.objection_text, o.response_text, o.category, Math.floor(Math.random() * 12)
    );
  }

  // SPIN questions per persona
  for (const p of pack.personas.slice(0, 3)) {
    const spins = (await generateSpin(ctx, p.title, p.pain_points)).data;
    for (const s of spins) {
      await db.run(
        `INSERT INTO spin_questions (id, org_id, question_text, spin_type, persona_id, stage)
         VALUES (?, ?, ?, ?, ?, 'discovery')`,
        uid("spn_"), orgId, s.question_text, s.spin_type, personaIds[p.title]
      );
    }
  }

  // Accounts + contacts + activity history (the prospecting spine)
  const accounts = [
    { name: "City of Bellwood", domain: "bellwood.gov", industry: "govtech", size: "201-500", location: "Bellwood, CA" },
    { name: "Harris County Purchasing", domain: "harriscountytx.gov", industry: "govtech", size: "1000+", location: "Houston, TX" },
    { name: "Lakeshore Unified School District", domain: "lakeshoreusd.org", industry: "govtech", size: "501-1000", location: "Lakeshore, MI" },
  ];
  const accountIds: string[] = [];
  for (const a of accounts) {
    const id = uid("acc_");
    accountIds.push(id);
    await db.run(
      `INSERT INTO accounts (id, org_id, name, domain, industry, size, location) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      id, orgId, a.name, a.domain, a.industry, a.size, a.location
    );
  }

  const contacts = [
    { first_name: "Dana", last_name: "Whitfield", title: "Procurement Director", email: "dwhitfield@bellwood.gov", phone: "+1 555 201 8823", account: 0, status: "working", persona: "Procurement Director" },
    { first_name: "Marcus", last_name: "Okafor", title: "City Manager", email: "mokafor@bellwood.gov", phone: "+1 555 201 4410", account: 0, status: "new", persona: "City/County Manager" },
    { first_name: "Priya", last_name: "Raman", title: "Chief Procurement Officer", email: "praman@harriscountytx.gov", phone: "+1 555 733 0192", account: 1, status: "meeting_set", persona: "Procurement Director" },
    { first_name: "Tom", last_name: "Gallagher", title: "IT Director", email: "tgallagher@harriscountytx.gov", phone: "+1 555 733 5566", account: 1, status: "new", persona: null },
    { first_name: "Elena", last_name: "Vasquez", title: "Director of Business Services", email: "evasquez@lakeshoreusd.org", phone: "+1 555 480 2277", account: 2, status: "working", persona: null },
  ];
  const contactIds: string[] = [];
  for (const c of contacts) {
    const id = uid("ct_");
    contactIds.push(id);
    await db.run(
      `INSERT INTO contacts (id, org_id, account_id, owner_id, persona_id, first_name, last_name, title, email, phone, status, source)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'manual')`,
      id, orgId, accountIds[c.account], sdrId, c.persona ? personaIds[c.persona] ?? null : null,
      c.first_name, c.last_name, c.title, c.email, c.phone, c.status
    );
  }

  const activities: [number, string, Partial<{ direction: string; subject: string; body: string; disposition: string; duration_seconds: number }>, number][] = [
    [0, "call", { direction: "outbound", disposition: "no_answer", body: "Rang out, no voicemail box set up." }, 6],
    [0, "email", { direction: "outbound", subject: "Cutting Bellwood's bid cycle time", body: "Sent cold outreach template (pain-led)." }, 6],
    [0, "call", { direction: "outbound", disposition: "connected", duration_seconds: 540, body: "Good discovery call — evaluating Bonfire, budget cycle starts July. Wants case studies." }, 3],
    [0, "note", { body: "Priority: send Riverside + Maricopa proof points before Friday." }, 3],
    [1, "email", { direction: "outbound", subject: "Transparent procurement for Bellwood", body: "Cold outreach sent." }, 2],
    [2, "call", { direction: "outbound", disposition: "connected", duration_seconds: 780, body: "Strong interest. Frustrated with manual email+PDF process. Booked demo for next week." }, 4],
    [2, "status_change", { body: "Status changed: working → meeting_set" }, 4],
    [2, "email", { direction: "inbound", subject: "Re: demo", body: "Confirmed Tuesday 2pm CT, bringing deputy CPO." }, 1],
    [4, "call", { direction: "outbound", disposition: "voicemail", body: "Left voicemail referencing district audit findings." }, 5],
    [4, "email", { direction: "outbound", subject: "Audit-ready procurement for Lakeshore USD", body: "Follow-up 1 sent with Nevada proof point." }, 2],
  ];
  for (const [ci, type, a, daysAgo] of activities) {
    await db.run(
      `INSERT INTO activities (id, org_id, contact_id, user_id, type, direction, subject, body, disposition, duration_seconds, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      uid("act_"), orgId, contactIds[ci], sdrId, type, a.direction ?? null, a.subject ?? null,
      a.body ?? null, a.disposition ?? null, a.duration_seconds ?? null, ts(daysAgo)
    );
  }

  console.log("\n✅ Seed complete.");
  console.log(`   Database: ${db.dialect}`);
  console.log("   Org: PlanetBids (GovTech) — incl. 3 accounts, 5 contacts, activity history");
  console.log("   Login at /login with:");
  console.log("     admin@planetbids.demo / password123   (Admin)");
  console.log("     manager@planetbids.demo / password123 (Manager)");
  console.log("     sdr@planetbids.demo / password123      (SDR)\n");
}

seed()
  .then(async () => {
    await db.close();
    process.exit(0);
  })
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
