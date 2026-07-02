import { db, uid } from "./db";

export const CONTACT_STATUSES = ["new", "working", "meeting_set", "handed_off", "disqualified"] as const;

export const ACTIVITY_TYPES = ["call", "email", "linkedin", "note", "meeting", "status_change"] as const;

export const CALL_DISPOSITIONS = ["connected", "voicemail", "no_answer", "bad_number"] as const;

/** Reuse an existing account by (case-insensitive) name or create one. */
export async function resolveAccount(orgId: string, name: string): Promise<string> {
  const existing = await db.get<{ id: string }>(
    "SELECT id FROM accounts WHERE org_id = ? AND LOWER(name) = LOWER(?)", orgId, name.trim()
  );
  if (existing) return existing.id;
  const id = uid("acc_");
  await db.run("INSERT INTO accounts (id, org_id, name) VALUES (?, ?, ?)", id, orgId, name.trim());
  return id;
}
