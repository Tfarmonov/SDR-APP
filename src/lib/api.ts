import { NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE, SessionClaims, verifyToken, roleAtLeast, Role } from "./auth";
import { db, uid } from "./db";

export function json(data: unknown, init?: number | ResponseInit): NextResponse {
  const responseInit = typeof init === "number" ? { status: init } : init;
  return NextResponse.json(data, responseInit);
}

export function error(message: string, status = 400): NextResponse {
  return NextResponse.json({ error: message }, { status });
}

/** Extract and verify the session from the request cookie. */
export function getSession(req: NextRequest): SessionClaims | null {
  const token = req.cookies.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return verifyToken(token);
}

type Handler = (ctx: {
  req: NextRequest;
  session: SessionClaims;
  params: Record<string, string>;
}) => Promise<NextResponse> | NextResponse;

/**
 * Wrap a route handler so it requires authentication and (optionally) a minimum
 * role. The session's org_id is the ONLY source of tenant scope — it is never
 * read from user input. This is our application-layer row-level security.
 */
export function withAuth(handler: Handler, minRole: Role = "sdr") {
  return async (req: NextRequest, context: { params?: Record<string, string> }) => {
    const session = getSession(req);
    if (!session) return error("Unauthorized", 401);
    if (!roleAtLeast(session.role, minRole)) return error("Forbidden: insufficient role", 403);
    try {
      return await handler({ req, session, params: context?.params ?? {} });
    } catch (e: unknown) {
      console.error("API error:", e);
      const msg = e instanceof Error ? e.message : "Internal error";
      return error(msg, 500);
    }
  };
}

/** Record a usage event for analytics. Fire-and-forget; never throws. */
export function track(
  org_id: string,
  user_id: string | null,
  type: string,
  entity?: string,
  entity_id?: string,
  meta?: Record<string, unknown>
): void {
  db.run(
    `INSERT INTO events (id, org_id, user_id, type, entity, entity_id, meta)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    uid("ev_"),
    org_id,
    user_id,
    type,
    entity ?? null,
    entity_id ?? null,
    JSON.stringify(meta ?? {})
  ).catch(() => {
    /* analytics is best-effort */
  });
}
