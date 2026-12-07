import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/client";
import { createSessionToken, sessionCookie } from "@/lib/session";
import { cleanText, readJson, ValidationError } from "@/lib/validation";
import {
  builtInAdminEmail,
  demoAdminEmail,
  demoAdminPassword,
  envAdminCredentials,
  isBuiltInAdminEnabled,
  isDemoAdminEnabled,
  verifyBuiltInAdminPassword,
} from "@/lib/admin";

function safeEqual(left: string, right: string): boolean {
  if (left.length !== right.length) return false;
  let mismatch = 0;
  for (let i = 0; i < left.length; i += 1) mismatch |= left.charCodeAt(i) ^ right.charCodeAt(i);
  return mismatch === 0;
}

/**
 * Owner sign-in.
 *
 * Credentials are checked against, in order:
 *   1. Supabase Auth accounts (allowlisted through SUPABASE_ADMIN_EMAILS)
 *   2. STAFF_ADMIN_EMAIL / STAFF_ADMIN_PASSWORD
 *   3. The built-in owner account
 *
 * Steps 2 and 3 stay available even when Supabase is configured, so enabling
 * the database never locks the owner out of the dashboard. A Supabase account
 * that signs in successfully but is not allowlisted is still rejected.
 */
export async function POST(request: Request) {
  try {
    const body = await readJson(request, 16 * 1024);
    const email = cleanText(body.email, 150, "Email").toLowerCase();
    const password = cleanText(body.password, 200, "Password");
    if (!email.includes("@") || password.length < 8) {
      return NextResponse.json({ error: "Enter a valid email and password." }, { status: 400 });
    }

    let subject: string | null = null;
    const supabase = createClientSafe();
    let supabaseRejected = false;

    if (supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (!error && data.session && data.user?.email) {
        const accountEmail = data.user.email.trim().toLowerCase();
        const allowlist = (process.env.SUPABASE_ADMIN_EMAILS ?? "")
          .split(",")
          .map((value) => value.trim().toLowerCase())
          .filter(Boolean);
        // An explicit allowlist always wins. If it is missing (an easy Vercel
        // misconfiguration), only the owner identities are accepted — never
        // "any account that can sign up in the Supabase project".
        const ownerEmails = new Set(
          [builtInAdminEmail(), envAdminCredentials()?.email ?? ""]
            .map((value) => value.trim().toLowerCase())
            .filter(Boolean),
        );
        const allowed =
          allowlist.length > 0 ? allowlist.includes(accountEmail) : ownerEmails.has(accountEmail);
        if (!allowed) {
          return NextResponse.json({ error: "This account is not authorised." }, { status: 403 });
        }
        subject = accountEmail;
      } else {
        supabaseRejected = true;
      }
    }

    if (!subject && isDemoAdminEnabled()) {
      const demoEmail = demoAdminEmail();
      if (safeEqual(email, demoEmail) && safeEqual(password, demoAdminPassword())) {
        subject = demoEmail;
      }
    }

    if (!subject) {
      const envAdmin = envAdminCredentials();
      if (envAdmin && safeEqual(email, envAdmin.email) && safeEqual(password, envAdmin.password)) {
        subject = envAdmin.email;
      }
    }

    if (!subject && isBuiltInAdminEnabled()) {
      // Zero-config owner login so a fresh deployment is never locked out.
      if (
        safeEqual(email, builtInAdminEmail()) &&
        (await verifyBuiltInAdminPassword(password))
      ) {
        subject = builtInAdminEmail();
      }
    }

    if (!subject) {
      const anyConfigured =
        isDemoAdminEnabled() || Boolean(envAdminCredentials()) || isBuiltInAdminEnabled();
      if (!anyConfigured && !supabaseRejected) {
        return NextResponse.json(
          {
            error:
              "Staff sign-in is not configured. Set STAFF_ADMIN_EMAIL and STAFF_ADMIN_PASSWORD (or Supabase Auth).",
          },
          { status: 503 },
        );
      }
      return NextResponse.json({ error: "Invalid staff credentials." }, { status: 401 });
    }

    const token = await createSessionToken(subject);
    if (!token) {
      return NextResponse.json(
        { error: "Staff sign-in is not configured. Set ADMIN_SESSION_SECRET." },
        { status: 503 },
      );
    }

    const response = NextResponse.json({ success: true });
    response.cookies.set(sessionCookie.name, token, sessionCookie.options);
    return response;
  } catch (error) {
    if (error instanceof ValidationError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    return NextResponse.json({ error: "Unable to sign in right now." }, { status: 503 });
  }
}

function createClientSafe() {
  try {
    return createClient();
  } catch {
    return null;
  }
}
