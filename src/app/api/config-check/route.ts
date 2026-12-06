import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import { envAdminCredentials, isDemoAdminEnabled } from "@/lib/admin";

/**
 * Safe, read-only diagnostics for staff sign-in.
 *
 * Returns whether each auth method is configured — never the values.
 * Visit /api/config-check on the deployment to confirm which
 * environment variables actually reached the running app.
 */
export async function GET() {
  return NextResponse.json(
    {
      nodeEnv: process.env.NODE_ENV,
      sessionSecretConfigured: Boolean(
        process.env.ADMIN_SESSION_SECRET && process.env.ADMIN_SESSION_SECRET.length >= 32,
      ),
      envAdminConfigured: Boolean(envAdminCredentials()),
      supabaseConfigured: isSupabaseConfigured(),
      demoAdminEnabled: isDemoAdminEnabled(),
      canStaffLogin:
        (isSupabaseConfigured() && Boolean(process.env.ADMIN_SESSION_SECRET)) ||
        (Boolean(envAdminCredentials()) && Boolean(process.env.ADMIN_SESSION_SECRET)) ||
        isDemoAdminEnabled(),
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
