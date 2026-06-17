import { cookies } from "next/headers";
import { SESSION_COOKIE, verifyToken, SessionClaims } from "./auth";

// Read + verify the session in a Server Component / Route Handler context.
export function getServerSession(): SessionClaims | null {
  const token = cookies().get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return verifyToken(token);
}
