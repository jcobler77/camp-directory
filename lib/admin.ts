import crypto from "crypto";

/** Whether an admin key is configured on this server at all. */
export function adminEnabled(): boolean {
  return !!process.env.CAMP_ADMIN_KEY;
}

/** Constant-time compare of a supplied key against CAMP_ADMIN_KEY. */
export function adminKeyMatches(provided: unknown): boolean {
  const expected = process.env.CAMP_ADMIN_KEY || "";
  if (!expected) return false;
  const a = Buffer.from(String(provided ?? ""));
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}
