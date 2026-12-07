import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import { isServerSupabaseConfigured } from "@/lib/supabase/server";
import { envAdminCredentials, isBuiltInAdminEnabled, isDemoAdminEnabled } from "@/lib/admin";
import { hasSessionSecret } from "@/lib/session";

/**
 * Safe, read-only diagnostics for staff sign-in.
 *
 * Returns whether each auth method is configured — never the values.
 * Visit /api/config-check on the deployment to confirm which
 * environment variables actually reached the running app.
 */
export async function GET() {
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
