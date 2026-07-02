import { withAuth, json } from "@/lib/api";
import { db } from "@/lib/db";

// Analytics Aggregator (spec §3.3.1 / §16). Org-scoped usage + content metrics.
export const GET = withAuth(async ({ session }) => {
  const org = session.org_id;
  const one = async (sql: string, ...a: unknown[]) => ((await db.get(sql, org, ...a)) as any)?.n ?? 0;

  const counts = {
    competitors: await one("SELECT COUNT(*) n FROM competitors WHERE org_id = ?"),
    personas: await one("SELECT COUNT(*) n FROM personas WHERE org_id = ?"),
    battlecards: await one("SELECT COUNT(*) n FROM battle_cards WHERE org_id = ?"),
    templates: await one("SELECT COUNT(*) n FROM templates WHERE org_id = ?"),
    objections: await one("SELECT COUNT(*) n FROM objection_handlers WHERE org_id = ?"),
    spin: await one("SELECT COUNT(*) n FROM spin_questions WHERE org_id = ?"),
    proofpoints: await one("SELECT COUNT(*) n FROM proof_points WHERE org_id = ?"),
    call_preps: await one("SELECT COUNT(*) n FROM call_preps WHERE org_id = ?"),
    contacts: await one("SELECT COUNT(*) n FROM contacts WHERE org_id = ?"),
    accounts: await one("SELECT COUNT(*) n FROM accounts WHERE org_id = ?"),
    users: await one("SELECT COUNT(*) n FROM users WHERE org_id = ?"),
  };

  const drafts =
    (await one("SELECT COUNT(*) n FROM templates WHERE org_id = ? AND status = 'draft'")) +
    (await one("SELECT COUNT(*) n FROM objection_handlers WHERE org_id = ? AND status = 'draft'")) +
    (await one("SELECT COUNT(*) n FROM spin_questions WHERE org_id = ? AND status = 'draft'")) +
    (await one("SELECT COUNT(*) n FROM battle_cards WHERE org_id = ? AND status = 'draft'"));

  // Activity in last 7 days, by event type
  const activity = await db.all<{ type: string; n: number }>(
    `SELECT type, COUNT(*) n FROM events WHERE org_id = ? AND created_at >= datetime('now','-7 days') GROUP BY type`,
    org
  );

  // Outreach activity (calls/emails logged on contacts) in last 7 days
  const outreach = await db.all<{ type: string; n: number }>(
    `SELECT type, COUNT(*) n FROM activities WHERE org_id = ? AND created_at >= datetime('now','-7 days') GROUP BY type`,
    org
  );

  // Top templates by usage
  const topTemplates = await db.all(
    `SELECT name, times_used, meetings_booked,
            CASE WHEN times_used > 0 THEN ROUND(100.0*meetings_booked/times_used,1) ELSE 0 END AS conversion_rate
     FROM templates WHERE org_id = ? ORDER BY times_used DESC LIMIT 5`,
    org
  );

  // Objection categories distribution
  const objectionMix = await db.all(
    `SELECT category, COUNT(*) n FROM objection_handlers WHERE org_id = ? GROUP BY category ORDER BY n DESC`,
    org
  );

  // Per-user activity (team view)
  const teamActivity = await db.all(
    `SELECT u.name, u.role, COUNT(e.id) n FROM users u
     LEFT JOIN events e ON e.user_id = u.id AND e.created_at >= datetime('now','-7 days')
     WHERE u.org_id = ? GROUP BY u.id, u.name, u.role ORDER BY n DESC`,
    org
  );

  // Content gaps: personas without templates / spin
  const gaps = await db.all<{ title: string; templates: number; spin: number }>(
    `SELECT p.title,
            (SELECT COUNT(*) FROM templates t WHERE t.persona_id = p.id) AS templates,
            (SELECT COUNT(*) FROM spin_questions s WHERE s.persona_id = p.id) AS spin
     FROM personas p WHERE p.org_id = ?`,
    org
  );

  const activeUsers7d = ((await db.get(
    "SELECT COUNT(DISTINCT user_id) n FROM events WHERE org_id = ? AND created_at >= datetime('now','-7 days')",
    org
  )) as any).n;

  return json({
    data: {
      counts,
      drafts,
      activeUsers7d,
      activity,
      outreach,
      topTemplates,
      objectionMix,
      teamActivity,
      gaps: gaps.filter((g) => g.templates === 0 || g.spin === 0),
    },
  });
});
