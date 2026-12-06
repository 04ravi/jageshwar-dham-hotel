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
