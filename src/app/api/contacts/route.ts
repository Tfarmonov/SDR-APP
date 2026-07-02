import { withAuth, json, error, track } from "@/lib/api";
import { db, uid, fromJSON, toJSON } from "@/lib/db";
import { CONTACT_STATUSES, resolveAccount } from "@/lib/contacts";
import { z } from "zod";

const createSchema = z.object({
  first_name: z.string().min(1),
  last_name: z.string().optional(),
  title: z.string().optional(),
  email: z.string().email().optional().or(z.literal("")),
  phone: z.string().optional(),
  linkedin_url: z.string().optional(),
  timezone: z.string().optional(),
  account_id: z.string().optional(),
  account_name: z.string().optional(), // create-or-reuse account by name
  persona_id: z.string().optional(),
  status: z.enum(CONTACT_STATUSES).optional(),
});

// List contacts with account/owner joins, status + account filters, text search.
export const GET = withAuth(async ({ req, session }) => {
  const sp = new URL(req.url).searchParams;
  const where = ["ct.org_id = ?"];
  const args: unknown[] = [session.org_id];
  for (const f of ["status", "account_id", "owner_id", "persona_id"]) {
    const v = sp.get(f);
    if (v) { where.push(`ct.${f} = ?`); args.push(v); }
  }
  const q = sp.get("q");
  if (q) {
    where.push("(ct.first_name LIKE ? OR ct.last_name LIKE ? OR ct.email LIKE ? OR ct.title LIKE ? OR a.name LIKE ?)");
    args.push(`%${q}%`, `%${q}%`, `%${q}%`, `%${q}%`, `%${q}%`);
  }
  const rows = await db.all(
    `SELECT ct.*, a.name AS account_name, u.name AS owner_name,
            (SELECT COUNT(*) FROM activities act WHERE act.contact_id = ct.id) AS activity_count,
            (SELECT MAX(act.created_at) FROM activities act WHERE act.contact_id = ct.id) AS last_activity_at
     FROM contacts ct
     LEFT JOIN accounts a ON a.id = ct.account_id
     LEFT JOIN users u ON u.id = ct.owner_id
     WHERE ${where.join(" AND ")}
     ORDER BY ct.updated_at DESC`,
    ...args
  );
  return json({ data: rows.map((r: any) => ({ ...r, custom_fields: fromJSON(r.custom_fields, {}) })) });
});

// Create a contact (SDR-writable). Owner defaults to the creator.
export const POST = withAuth(async ({ req, session }) => {
  const body = await req.json().catch(() => null);
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) return error(parsed.error.issues[0]?.message || "Invalid input");
  const c = parsed.data;

  let accountId = c.account_id ?? null;
  if (!accountId && c.account_name?.trim()) accountId = await resolveAccount(session.org_id, c.account_name);

  if (c.email) {
    const dup = await db.get("SELECT id FROM contacts WHERE org_id = ? AND LOWER(email) = LOWER(?)", session.org_id, c.email);
    if (dup) return error("A contact with that email already exists", 409);
  }

  const id = uid("ct_");
  await db.run(
    `INSERT INTO contacts (id, org_id, account_id, owner_id, persona_id, first_name, last_name, title, email, phone, linkedin_url, timezone, status, source, custom_fields)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'manual', ?)`,
    id, session.org_id, accountId, session.uid, c.persona_id ?? null, c.first_name, c.last_name ?? null,
    c.title ?? null, c.email || null, c.phone ?? null, c.linkedin_url ?? null, c.timezone ?? null,
    c.status ?? "new", toJSON({})
  );
  track(session.org_id, session.uid, "contact_create", "contact", id);
  const row = await db.get(
    `SELECT ct.*, a.name AS account_name FROM contacts ct LEFT JOIN accounts a ON a.id = ct.account_id WHERE ct.id = ?`, id
  );
  return json({ data: row }, 201);
});
