import Anthropic from "@anthropic-ai/sdk";
import { getPack } from "./industry-packs";

const KEY = process.env.ANTHROPIC_API_KEY;
const MODEL = process.env.ANTHROPIC_MODEL || "claude-sonnet-4-6";

export const aiAvailable = Boolean(KEY);

const client = KEY ? new Anthropic({ apiKey: KEY }) : null;

export interface OrgContext {
  companyName: string;
  industry: string;
  elevatorPitch?: string;
  valueProps?: string[];
  pricingModel?: string;
}

/**
 * Ask Claude for a strictly-JSON response, validated by a parser. Falls back to
 * the provided deterministic generator if the API is unavailable or errors.
 * This keeps the whole product functional with zero configuration.
 */
async function generateJSON<T>(
  system: string,
  user: string,
  fallback: () => T,
  parse: (raw: unknown) => T
): Promise<{ data: T; source: "ai" | "fallback" }> {
  if (!client) return { data: fallback(), source: "fallback" };
  try {
    const msg = await client.messages.create({
      model: MODEL,
      max_tokens: 2000,
      system: system + "\n\nRespond ONLY with valid JSON. No markdown, no commentary.",
      messages: [{ role: "user", content: user }],
    });
    const text = msg.content.map((c) => (c.type === "text" ? c.text : "")).join("");
    const jsonStart = text.indexOf("{") >= 0 ? text.indexOf("{") : text.indexOf("[");
    const parsed = JSON.parse(text.slice(jsonStart));
    return { data: parse(parsed), source: "ai" };
  } catch (e) {
    console.warn("AI generation failed, using fallback:", e instanceof Error ? e.message : e);
    return { data: fallback(), source: "fallback" };
  }
}

// ---------------------------------------------------------------------------
// Battle Card
// ---------------------------------------------------------------------------
export interface GeneratedBattleCard {
  positioning: string;
  counter_objections: { strength: string; counter: string }[];
  trap_questions: string[];
  strengths: string[];
  weaknesses: string[];
}

export function generateBattleCard(ctx: OrgContext, competitorName: string) {
  const fallback = (): GeneratedBattleCard => ({
    positioning: `Against ${competitorName}, position ${ctx.companyName} on ${
      ctx.valueProps?.[0] || "faster time-to-value and a workflow built for your team"
    }. Acknowledge ${competitorName} as established, then reframe around outcomes that matter to this buyer.`,
    strengths: [`Established brand`, `Broad feature set`, `Existing market presence`],
    weaknesses: [`Slower to implement`, `Generic, not workflow-specific`, `Higher total cost of ownership`],
    counter_objections: [
      { strength: `${competitorName} is the market leader`, counter: `Market leadership often means legacy architecture. ${ctx.companyName} is purpose-built for ${ctx.industry} teams, so you get to value in days, not quarters.` },
      { strength: `${competitorName} has more features`, counter: `More features rarely means more outcomes. Reps use a fraction of them. ${ctx.companyName} focuses on the workflow that actually moves your numbers.` },
      { strength: `We already use ${competitorName}`, counter: `Most teams run both during evaluation. The question is what your reps reach for during a live call — that's where ${ctx.companyName} wins on speed.` },
    ],
    trap_questions: [
      `How long did it take your team to get fully ramped on ${competitorName}?`,
      `When a rep is mid-call, how quickly can they pull up the right talk track in ${competitorName}?`,
      `What does ${competitorName} cost you per seat once you add the modules you actually use?`,
    ],
  });

  return generateJSON<GeneratedBattleCard>(
    `You are a competitive intelligence strategist for ${ctx.companyName}, a company in the ${ctx.industry} space. ${ctx.elevatorPitch || ""}`,
    `Create a battle card against competitor "${competitorName}". Return JSON with keys: positioning (string), strengths (array of strings, the competitor's strengths), weaknesses (array, the competitor's weaknesses), counter_objections (array of {strength, counter} where strength is something a prospect might say about the competitor and counter is how to reframe it), trap_questions (array of questions that expose the competitor's weaknesses without bashing).`,
    fallback,
    (raw: any) => ({
      positioning: String(raw.positioning || fallback().positioning),
      strengths: arr(raw.strengths),
      weaknesses: arr(raw.weaknesses),
      counter_objections: Array.isArray(raw.counter_objections)
        ? raw.counter_objections.map((c: any) => ({ strength: String(c.strength || ""), counter: String(c.counter || "") }))
        : fallback().counter_objections,
      trap_questions: arr(raw.trap_questions),
    })
  );
}

// ---------------------------------------------------------------------------
// Email Templates
// ---------------------------------------------------------------------------
export interface GeneratedTemplate {
  name: string;
  subject: string;
  body: string;
  variables: { name: string; source: string; fallback: string }[];
}

export function generateTemplates(ctx: OrgContext, personaTitle: string, painPoints: string[], stage: string) {
  const pack = getPack(ctx.industry);
  const formal = pack.tone === "formal";
  const cta = formal
    ? "I'd welcome the opportunity to walk you through a brief overview. Would you be open to a short conversation next week?"
    : "Worth a quick 15 minutes this week?";

  const fallback = (): GeneratedTemplate[] => {
    const pain = painPoints[0] || "the manual work slowing your team down";
    const vp = ctx.valueProps?.[0] || "a faster path to results";
    return [
      {
        name: `${personaTitle} — ${stage} (Pain-led)`,
        subject: `{{prospect_company}} + ${ctx.companyName}: ${pain}`,
        body: `Hi {{prospect_name}},\n\nMany ${personaTitle}s I speak with tell me ${pain} is eating into their week. At ${ctx.companyName}, we help with exactly that — ${vp}.\n\n{{proof_point}}\n\n${cta}\n\nBest,\n{{sender_name}}`,
        variables: defaultVars(),
      },
      {
        name: `${personaTitle} — ${stage} (Proof-led)`,
        subject: `How {{proof_customer}} solved ${pain}`,
        body: `Hi {{prospect_name}},\n\n{{proof_point}}\n\nGiven your role as ${personaTitle} at {{prospect_company}}, I thought this might be relevant. ${ctx.companyName} delivers ${vp}.\n\n${cta}\n\nBest,\n{{sender_name}}`,
        variables: defaultVars(),
      },
    ];
  };

  return generateJSON<GeneratedTemplate[]>(
    `You write high-performing ${pack.tone} outbound ${stage} emails for ${ctx.companyName} (${ctx.industry}). Use mustache variables like {{prospect_name}}, {{prospect_company}}, {{proof_point}}, {{sender_name}}.`,
    `Write 2 distinct email template variants targeting a "${personaTitle}" persona with pain points: ${painPoints.join(", ")}. Value props: ${(ctx.valueProps || []).join(", ")}. Return a JSON array; each item has: name (string), subject (string with variables), body (string with {{variables}}), variables (array of {name, source, fallback}).`,
    fallback,
    (raw: any) => {
      const list = Array.isArray(raw) ? raw : raw.templates;
      if (!Array.isArray(list)) return fallback();
      return list.map((t: any) => ({
        name: String(t.name || `${personaTitle} — ${stage}`),
        subject: String(t.subject || ""),
        body: String(t.body || ""),
        variables: Array.isArray(t.variables)
          ? t.variables.map((v: any) => ({ name: String(v.name || ""), source: String(v.source || "manual"), fallback: String(v.fallback || "") }))
          : defaultVars(),
      }));
    }
  );
}

// ---------------------------------------------------------------------------
// Objection Handlers (VCRR)
// ---------------------------------------------------------------------------
export interface GeneratedObjection {
  objection_text: string;
  response_text: string;
  category: string;
}

export function generateObjections(ctx: OrgContext, objections: { objection_text: string; category: string }[]) {
  const fallback = (): GeneratedObjection[] =>
    objections.map((o) => ({
      objection_text: o.objection_text,
      category: o.category,
      response_text:
        `VALIDATE: That's a fair point — a lot of teams feel the same way.\n` +
        `CLARIFY: Can I ask what's driving that — is it timing, fit, or something about the current setup?\n` +
        `RESPOND: Here's what we've seen: ${ctx.companyName} helps ${ctx.industry} teams get past exactly this by ${ctx.valueProps?.[0] || "removing the manual overhead"}.\n` +
        `RE-ENGAGE: Would it be worth a short look so you can judge for yourself?`,
    }));

  return generateJSON<GeneratedObjection[]>(
    `You are a sales coach for ${ctx.companyName} (${ctx.industry}). Structure every response with the VCRR framework: Validate, Clarify, Respond, Re-engage.`,
    `Write responses to these objections: ${JSON.stringify(objections)}. Return a JSON array; each item has objection_text, category, and response_text (VCRR-structured, with the four steps labeled).`,
    fallback,
    (raw: any) => {
      const list = Array.isArray(raw) ? raw : raw.objections;
      if (!Array.isArray(list)) return fallback();
      return list.map((o: any) => ({
        objection_text: String(o.objection_text || ""),
        category: String(o.category || "need"),
        response_text: String(o.response_text || ""),
      }));
    }
  );
}

// ---------------------------------------------------------------------------
// SPIN Questions
// ---------------------------------------------------------------------------
export interface GeneratedSpin {
  question_text: string;
  spin_type: string;
}

export function generateSpin(ctx: OrgContext, personaTitle: string, painPoints: string[]) {
  const pain = painPoints[0] || "your current process";
  const fallback = (): GeneratedSpin[] => [
    { spin_type: "S", question_text: `How is your team currently handling ${pain} today?` },
    { spin_type: "S", question_text: `Who owns that process at {{prospect_company}}?` },
    { spin_type: "P", question_text: `Where does ${pain} create the most friction for your team?` },
    { spin_type: "P", question_text: `What happens when that process breaks down?` },
    { spin_type: "I", question_text: `What's the downstream impact when ${pain} slows you down — on revenue, on the team?` },
    { spin_type: "I", question_text: `If this continued for another year, what would it cost you?` },
    { spin_type: "N", question_text: `If you could fix ${pain}, what would that free your team up to do?` },
    { spin_type: "N", question_text: `How valuable would it be to ${ctx.valueProps?.[0] || "solve this for good"}?` },
  ];

  return generateJSON<GeneratedSpin[]>(
    `You are a SPIN selling expert for ${ctx.companyName} (${ctx.industry}).`,
    `Generate SPIN discovery questions for a "${personaTitle}" persona with pain points: ${painPoints.join(", ")}. Include at least 2 each of Situation (S), Problem (P), Implication (I), and Need-payoff (N). Return a JSON array of {question_text, spin_type} where spin_type is one of S, P, I, N.`,
    fallback,
    (raw: any) => {
      const list = Array.isArray(raw) ? raw : raw.questions;
      if (!Array.isArray(list)) return fallback();
      return list
        .map((q: any) => ({ question_text: String(q.question_text || ""), spin_type: normSpin(q.spin_type) }))
        .filter((q: GeneratedSpin) => q.question_text);
    }
  );
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
function arr(v: unknown): string[] {
  return Array.isArray(v) ? v.map((x) => String(x)) : [];
}
function normSpin(v: unknown): string {
  const s = String(v || "S").toUpperCase().charAt(0);
  return ["S", "P", "I", "N"].includes(s) ? s : "S";
}
function defaultVars() {
  return [
    { name: "prospect_name", source: "prospect.name", fallback: "there" },
    { name: "prospect_company", source: "prospect.company", fallback: "your team" },
    { name: "proof_point", source: "proofpoint.best", fallback: "We've helped teams like yours cut busywork dramatically." },
    { name: "sender_name", source: "user.name", fallback: "" },
  ];
}
