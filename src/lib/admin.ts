/** Server-only helpers for staff access configuration. */

export function isDemoAdminEnabled(): boolean {
  // Never expose the demo account on a public deployment.
  return (
    process.env.NODE_ENV !== "production" && process.env.ENABLE_DEMO_ADMIN === "true"
  );
}

export function demoAdminEmail(): string {
  return (process.env.DEMO_ADMIN_EMAIL ?? "admin@jageshwar.com").toLowerCase();
}

export function demoAdminPassword(): string {
  return process.env.DEMO_ADMIN_PASSWORD ?? "jageshwar123";
}

/**
 * Optional single-owner staff login for deployments without Supabase Auth.
 *
 * Configure STAFF_ADMIN_EMAIL and STAFF_ADMIN_PASSWORD in the hosting
 * dashboard (e.g. Vercel) and redeploy. Values stay server-side only.
 */
export function envAdminCredentials(): { email: string; password: string } | null {
  const email = (process.env.STAFF_ADMIN_EMAIL ?? "").trim().toLowerCase();
  const password = process.env.STAFF_ADMIN_PASSWORD ?? "";
  if (!email.includes("@") || password.length < 8) return null;
  return { email, password };
}

/*
 * Built-in owner login for deployments that have no Supabase project and no
 * STAFF_ADMIN_* variables set — e.g. a fresh Vercel import.
 *
 * Only a PBKDF2 hash is stored here, never the password. It is used strictly
 * as a fallback: Supabase Auth and STAFF_ADMIN_* take precedence when present.
 * To rotate the owner password, replace BUILT_IN_PASSWORD_HASH (ask the
 * developer to regenerate it) or, better, switch to STAFF_ADMIN_PASSWORD.
 */
const BUILT_IN_EMAIL = "jageshwarstays@gmail.com";
const BUILT_IN_SALT = "jageshwar-stays-staff-v1";
const BUILT_IN_ITERATIONS = 150_000;
const BUILT_IN_PASSWORD_HASH =
  "4d723cee7357d01c8f3bbb24d1546b1f748b1cbe624a88fb418c895219d79044";

export function builtInAdminEmail(): string {
  return BUILT_IN_EMAIL;
}

export function isBuiltInAdminEnabled(): boolean {
  // Opt out with BUILT_IN_STAFF_LOGIN=false once Supabase/env login is set up.
  return Boolean(BUILT_IN_PASSWORD_HASH) && process.env.BUILT_IN_STAFF_LOGIN !== "false";
}

function constantTimeEqualHex(left: string, right: string): boolean {
  if (left.length !== right.length) return false;
  let mismatch = 0;
  for (let i = 0; i < left.length; i += 1) mismatch |= left.charCodeAt(i) ^ right.charCodeAt(i);
  return mismatch === 0;
}

export async function verifyBuiltInAdminPassword(password: string): Promise<boolean> {
  if (!isBuiltInAdminEnabled()) return false;
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const bits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: new TextEncoder().encode(BUILT_IN_SALT),
      iterations: BUILT_IN_ITERATIONS,
      hash: "SHA-256",
    },
    key,
    256,
  );
  const hex = Array.from(new Uint8Array(bits))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
  return constantTimeEqualHex(hex, BUILT_IN_PASSWORD_HASH);
}
