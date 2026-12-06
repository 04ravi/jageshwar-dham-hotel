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
