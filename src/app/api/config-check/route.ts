import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import { isAuthorizedAdmin, isServerSupabaseConfigured } from "@/lib/supabase/server";
import { envAdminCredentials, isBuiltInAdminEnabled, isDemoAdminEnabled } from "@/lib/admin";
import { hasSessionSecret } from "@/lib/session";

/**
 * Safe, read-only diagnostics for staff sign-in.
 *
 * Returns whether each auth method is configured — never the values. It is
 * staff-only so the public cannot map the deployment's authentication setup.
 */
export async function GET(request: Request) {
  if (!(await isAuthorizedAdmin(request))) {
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  }
  const sessionSecretConfigured = hasSessionSecret();
  const envAdminConfigured = Boolean(envAdminCredentials());
  const supabaseConfigured = isSupabaseConfigured();
  const serverStorageConfigured = isServerSupabaseConfigured();
  const builtInAdminConfigured = isBuiltInAdminEnabled();
  const demoAdminEnabled = isDemoAdminEnabled();

  return NextResponse.json(
    {
      nodeEnv: process.env.NODE_ENV,
      sessionSecretConfigured,
      envAdminConfigured,
      builtInAdminConfigured,
      supabaseConfigured,
      serverStorageConfigured,
      bookingStorageConfigured: serverStorageConfigured,
      reviewStorageConfigured: serverStorageConfigured,
      contentStorageConfigured: serverStorageConfigured,
      demoAdminEnabled,
      canStaffLogin:
        sessionSecretConfigured &&
        (supabaseConfigured || envAdminConfigured || builtInAdminConfigured || demoAdminEnabled),
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
