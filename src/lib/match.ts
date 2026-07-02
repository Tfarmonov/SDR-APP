import { db, fromJSON } from "./db";

// Persona Matching Engine (spec §3.3.1). Fuzzy-matches a prospect title to the
// closest persona for the org using token overlap + seniority keyword scoring.
const SENIORITY_KEYWORDS: Record<string, string[]> = {
  executive: ["chief", "ceo", "cto", "cio", "ciso", "cmio", "president", "founder", "owner", "superintendent"],
  vp: ["vp", "vice president", "svp", "evp"],
  director: ["director", "head", "dean"],
  manager: ["manager", "lead", "supervisor"],
  individual_contributor: ["agent", "specialist", "coordinator", "analyst", "associate"],
};

function tokens(s: string): string[] {
  return s.toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter((t) => t.length > 1);
}

export interface PersonaRow {
  id: string;
  title: string;
  seniority: string | null;
  department: string | null;
  pain_points: string;
  priorities: string;
  buying_triggers: string;
}

export async function matchPersona(orgId: string, prospectTitle: string): Promise<{ persona: PersonaRow | null; score: number }> {
  const personas = await db.all<PersonaRow>("SELECT * FROM personas WHERE org_id = ?", orgId);
  if (personas.length === 0) return { persona: null, score: 0 };
  const ptoks = new Set(tokens(prospectTitle));

  let best: PersonaRow | null = null;
  let bestScore = -1;
  for (const persona of personas) {
    const personaToks = new Set([...tokens(persona.title), ...tokens(persona.department || "")]);
    let overlap = 0;
    for (const t of ptoks) if (personaToks.has(t)) overlap += 2;
    // seniority signal
    const prospectSeniority = inferSeniority(prospectTitle);
    if (prospectSeniority && prospectSeniority === persona.seniority) overlap += 1;
    if (overlap > bestScore) { bestScore = overlap; best = persona; }
  }
  // Normalize a loose confidence score 0..1
  const score = bestScore <= 0 ? 0 : Math.min(1, bestScore / 4);
  return { persona: best, score };
}

export function inferSeniority(title: string): string | null {
  const t = title.toLowerCase();
  for (const [level, kws] of Object.entries(SENIORITY_KEYWORDS)) {
    if (kws.some((k) => t.includes(k))) return level;
  }
  return null;
}

export function parsePersona(p: PersonaRow) {
  return {
    id: p.id,
    title: p.title,
    seniority: p.seniority,
    department: p.department,
    pain_points: fromJSON<string[]>(p.pain_points, []),
    priorities: fromJSON<string[]>(p.priorities, []),
    buying_triggers: fromJSON<string[]>(p.buying_triggers, []),
  };
}
