import { withAuth, json } from "@/lib/api";
import { db } from "@/lib/db";

// Analytics Aggregator (spec §3.3.1 / §16). Org-scoped usage + content metrics.
export const GET = withAuth(async ({ session }) => {
  const org = session.org_id;
  const one = (sql: string, ...a: unknown[]) => (db.prepare(sql).get(org, ...a) as any)?.n ?? 0;

  const counts = {
    competitors: one("SELECT COUNT(*) n FROM competitors WHERE org_id = ?"),
    personas: one("SELECT COUNT(*) n FROM personas WHERE org_id = ?"),
    battlecards: one("SELECT COUNT(*) n FROM battle_cards WHERE org_id = ?"),
    templates: one("SELECT COUNT(*) n FROM templates WHERE org_id = ?"),
    objections: one("SELECT COUNT(*) n FROM objection_handlers WHERE org_id = ?"),
    spin: one("SELECT COUNT(*) n FROM spin_questions WHERE org_id = ?"),
    proofpoints: one("SELECT COUNT(*) n FROM proof_points WHERE org_id = ?"),
    call_preps: one("SELECT COUNT(*) n FROM call_preps WHERE org_id = ?"),
    users: one("SELECT COUNT(*) n FROM users WHERE org_id = ?"),
  };

  const drafts = one("SELECT COUNT(*) n FROM templates WHERE org_id = ? AND status = 'draft'")
    + one("SELECT COUNT(*) n FROM objection_handlers WHERE org_id = ? AND status = 'draft'")
    + one("SELECT COUNT(*) n FROM spin_questions WHERE org_id = ? AND status = 'draft'")
    + one("SELECT COUNT(*) n FROM battle_cards WHERE org_id = ? AND status = 'draft'");

  // Activity in last 7 days, by event type
  const activity = db.prepare(
    `SELECT type, COUNT(*) n FROM events WHERE org_id = ? AND created_at >= datetime('now','-7 days') GROUP BY type`
  ).all(org) as { type: string; n: number }[];

  // Top templates by usage
  const topTemplates = db.prepare(
    `SELECT name, times_used, meetings_booked,
            CASE WHEN times_used > 0 THEN ROUND(100.0*meetings_booked/times_used,1) ELSE 0 END AS conversion_rate
     FROM templates WHERE org_id = ? ORDER BY times_used DESC LIMIT 5`
  ).all(org);

  // Objection categories distribution
  const objectionMix = db.prepare(
    `SELECT category, COUNT(*) n FROM objection_handlers WHERE org_id = ? GROUP BY category ORDER BY n DESC`
  ).all(org);

  // Per-user activity (team view)
  const teamActivity = db.prepare(
    `SELECT u.name, u.role, COUNT(e.id) n FROM users u
     LEFT JOIN events e ON e.user_id = u.id AND e.created_at >= datetime('now','-7 days')
     WHERE u.org_id = ? GROUP BY u.id ORDER BY n DESC`
  ).all(org);

  // Content gaps: personas without templates / spin
  const gaps = db.prepare(
    `SELECT p.title,
            (SELECT COUNT(*) FROM templates t WHERE t.persona_id = p.id) AS templates,
            (SELECT COUNT(*) FROM spin_questions s WHERE s.persona_id = p.id) AS spin
     FROM personas p WHERE p.org_id = ?`
  ).all(org) as { title: string; templates: number; spin: number }[];

  const activeUsers7d = (db.prepare(
    "SELECT COUNT(DISTINCT user_id) n FROM events WHERE org_id = ? AND created_at >= datetime('now','-7 days')"
  ).get(org) as any).n;

  return json({
    data: {
      counts,
      drafts,
      activeUsers7d,
      activity,
      topTemplates,
      objectionMix,
      teamActivity,
      gaps: gaps.filter((g) => g.templates === 0 || g.spin === 0),
    },
  });
});
