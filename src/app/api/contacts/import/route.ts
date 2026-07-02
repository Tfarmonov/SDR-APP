import { withAuth, json, error, track } from "@/lib/api";
import { db, uid, toJSON } from "@/lib/db";
import { resolveAccount } from "@/lib/contacts";
import { z } from "zod";

const rowSchema = z.object({
  first_name: z.string().min(1),
  last_name: z.string().optional(),
  title: z.string().optional(),
  email: z.string().optional(),
  phone: z.string().optional(),
  linkedin_url: z.string().optional(),
  timezone: z.string().optional(),
  company: z.string().optional(),
});

const importSchema = z.object({ rows: z.array(rowSchema).min(1).max(2000) });

// Bulk import (CSV parsed client-side into JSON rows). Dedupes by email within
// the org; creates/reuses accounts by company name.
export const POST = withAuth(async ({ req, session }) => {
  const body = await req.json().catch(() => null);
  const parsed = importSchema.safeParse(body);
  if (!parsed.success) return error(parsed.error.issues[0]?.message || "Invalid input");

  const existing = await db.all<{ email: string }>(
    "SELECT email FROM contacts WHERE org_id = ? AND email IS NOT NULL", session.org_id
  );
  const seen = new Set(existing.map((r) => r.email.toLowerCase()));

  let created = 0;
  let skipped = 0;
  const accountCache: Record<string, string> = {};

  await db.tx(async () => {
    for (const row of parsed.data.rows) {
      const email = row.email?.trim().toLowerCase() || null;
      if (email && seen.has(email)) {
        skipped++;
        continue;
      }
      let accountId: string | null = null;
      const company = row.company?.trim();
      if (company) {
        accountId = accountCache[company.toLowerCase()] ?? (await resolveAccount(session.org_id, company));
        accountCache[company.toLowerCase()] = accountId;
      }
      await db.run(
        `INSERT INTO contacts (id, org_id, account_id, owner_id, first_name, last_name, title, email, phone, linkedin_url, timezone, status, source, custom_fields)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'new', 'csv_import', ?)`,
        uid("ct_"), session.org_id, accountId, session.uid, row.first_name.trim(), row.last_name?.trim() ?? null,
        row.title?.trim() ?? null, email, row.phone?.trim() ?? null, row.linkedin_url?.trim() ?? null,
        row.timezone?.trim() ?? null, toJSON({})
      );
      if (email) seen.add(email);
      created++;
    }
  });

  track(session.org_id, session.uid, "contact_import", "contact", undefined, { created, skipped });
  return json({ data: { created, skipped, companies_linked: Object.keys(accountCache).length } }, 201);
});
