import { withAuth, json, track } from "@/lib/api";
import { db } from "@/lib/db";

// Search & Filter Engine (spec §3.3.1): full-text search across all content
// types, grouped by type for the Cmd+K command palette. Org-scoped.
export const GET = withAuth(async ({ req, session }) => {
  const q = (new URL(req.url).searchParams.get("q") || "").trim();
  if (!q) return json({ data: [] });
  const like = `%${q}%`;
  const org = session.org_id;

  const groups: { type: string; label: string; items: any[] }[] = [];

  const battlecards = db.prepare(
    `SELECT bc.id, c.name AS title, substr(bc.positioning,1,120) AS snippet
     FROM battle_cards bc JOIN competitors c ON c.id = bc.competitor_id
     WHERE bc.org_id = ? AND (c.name LIKE ? OR bc.positioning LIKE ?) LIMIT 5`
  ).all(org, like, like);
  if (battlecards.length) groups.push({ type: "battlecard", label: "Battle Cards", items: battlecards });

  const templates = db.prepare(
    `SELECT id, name AS title, substr(subject,1,120) AS snippet FROM templates
     WHERE org_id = ? AND (name LIKE ? OR subject LIKE ? OR body LIKE ?) LIMIT 5`
  ).all(org, like, like, like);
  if (templates.length) groups.push({ type: "template", label: "Templates", items: templates });

  const objections = db.prepare(
    `SELECT id, objection_text AS title, substr(response_text,1,120) AS snippet FROM objection_handlers
     WHERE org_id = ? AND (objection_text LIKE ? OR response_text LIKE ?) LIMIT 5`
  ).all(org, like, like);
  if (objections.length) groups.push({ type: "objection", label: "Objections", items: objections });

  const spin = db.prepare(
    `SELECT id, question_text AS title, spin_type AS snippet FROM spin_questions
     WHERE org_id = ? AND question_text LIKE ? LIMIT 5`
  ).all(org, like);
  if (spin.length) groups.push({ type: "spin", label: "SPIN Questions", items: spin });

  const proofs = db.prepare(
    `SELECT id, metric AS title, substr(context,1,120) AS snippet FROM proof_points
     WHERE org_id = ? AND (metric LIKE ? OR context LIKE ? OR customer_name LIKE ?) LIMIT 5`
  ).all(org, like, like, like);
  if (proofs.length) groups.push({ type: "proofpoint", label: "Proof Points", items: proofs });

  track(org, session.uid, "search", "global", undefined, { q });
  return json({ data: groups });
});
