import "server-only";
import bcrypt from "bcryptjs";
import { getServerEnv } from "@/lib/env";

export function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

export async function verifyAdminCredentials(email: string, password: string) {
  const env = getServerEnv();
  if (normalizeEmail(email) !== normalizeEmail(env.ADMIN_EMAIL)) return false;
  // .env files use escaped `$` characters for Next.js expansion. Vercel's
  // dashboard import may preserve the backslashes, so accept either format.
  const passwordHash = env.ADMIN_PASSWORD_HASH.replaceAll("\\$", "$");
  return bcrypt.compare(password, passwordHash);
}

