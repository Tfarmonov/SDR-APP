import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const SECRET = process.env.JWT_SECRET || "dev-secret-change-me";
const EXPIRY = "7d";

export interface SessionClaims {
  uid: string;
  org_id: string;
  role: Role;
  email: string;
  name: string;
}

export type Role = "admin" | "manager" | "sdr";

export function hashPassword(plain: string): string {
  return bcrypt.hashSync(plain, 10);
}

export function verifyPassword(plain: string, hash: string): boolean {
  return bcrypt.compareSync(plain, hash);
}

export function signToken(claims: SessionClaims): string {
  return jwt.sign(claims, SECRET, { expiresIn: EXPIRY });
}

export function verifyToken(token: string): SessionClaims | null {
  try {
    return jwt.verify(token, SECRET) as SessionClaims;
  } catch {
    return null;
  }
}

export const SESSION_COOKIE = "sdr_session";

// Role hierarchy for permission checks. Higher number = more privilege.
const RANK: Record<Role, number> = { sdr: 1, manager: 2, admin: 3 };
export function roleAtLeast(role: Role, min: Role): boolean {
  return RANK[role] >= RANK[min];
}
