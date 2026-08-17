/**
 * Minimal shared-space auth: only two known people (Blanca, Diego) may enter,
 * picked by name with no password. The session cookie is HMAC-signed so it
 * can't be forged by hand-editing cookies, but it intentionally carries no
 * other security weight — both users share one identical dataset with equal
 * permissions, see AGENTS.md/CLAUDE.md task notes for context.
 *
 * Edge-safe (Web Crypto only) so the same verify logic runs in middleware
 * (Edge runtime) and in server actions/route handlers (Node runtime).
 */

export const SESSION_COOKIE = "session";
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 30; // 30 dias

export const USERS = ["Blanca", "Diego"] as const;
export type SessionUser = (typeof USERS)[number];

export function isSessionUser(value: string): value is SessionUser {
  return (USERS as readonly string[]).includes(value);
}

const FALLBACK_SECRET = "webalquileres-blanca-diego-dev-secret-cambia-esto";

function getSecret(): string {
  return process.env.AUTH_SECRET || FALLBACK_SECRET;
}

const encoder = new TextEncoder();

async function hmacHex(value: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(getSecret()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(value));
  return Array.from(new Uint8Array(signature))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let mismatch = 0;
  for (let i = 0; i < a.length; i++) {
    mismatch |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return mismatch === 0;
}

export async function createSessionCookieValue(user: SessionUser): Promise<string> {
  const signature = await hmacHex(user);
  return `${user}.${signature}`;
}

export async function verifySessionCookieValue(raw: string | undefined | null): Promise<SessionUser | null> {
  if (!raw) return null;
  const dotIndex = raw.lastIndexOf(".");
  if (dotIndex === -1) return null;
  const user = raw.slice(0, dotIndex);
  const signature = raw.slice(dotIndex + 1);
  if (!isSessionUser(user)) return null;
  const expected = await hmacHex(user);
  return timingSafeEqual(signature, expected) ? user : null;
}
