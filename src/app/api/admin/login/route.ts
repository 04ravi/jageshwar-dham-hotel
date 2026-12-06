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

    if (supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error || !data.session || !data.user?.email) {
        return NextResponse.json({ error: "Invalid staff credentials." }, { status: 401 });
      }
      const allowed = (process.env.SUPABASE_ADMIN_EMAILS ?? "")
        .split(",")
        .map((value) => value.trim().toLowerCase())
        .filter(Boolean);
      // Fail closed: production staff access needs an explicit allowlist.
      if (allowed.length === 0 || !allowed.includes(data.user.email.toLowerCase())) {
        return NextResponse.json({ error: "This account is not authorised." }, { status: 403 });
      }
      subject = data.user.email.toLowerCase();
    } else if (isDemoAdminEnabled()) {
      const demoEmail = demoAdminEmail();
      if (!safeEqual(email, demoEmail) || !safeEqual(password, demoAdminPassword())) {
        return NextResponse.json({ error: "Invalid staff credentials." }, { status: 401 });
      }
      subject = demoEmail;
    } else if (envAdminCredentials()) {
      // Owner login configured through environment variables (preferred).
      const envAdmin = envAdminCredentials()!;
      if (!safeEqual(email, envAdmin.email) || !safeEqual(password, envAdmin.password)) {
        return NextResponse.json({ error: "Invalid staff credentials." }, { status: 401 });
      }
      subject = envAdmin.email;
    } else if (isBuiltInAdminEnabled()) {
      // Zero-config owner login so a fresh deployment is never locked out.
      if (
        !safeEqual(email, builtInAdminEmail()) ||
        !(await verifyBuiltInAdminPassword(password))
      ) {
        return NextResponse.json({ error: "Invalid staff credentials." }, { status: 401 });
      }
      subject = builtInAdminEmail();
    } else {
      return NextResponse.json(
        {
          error:
            "Staff sign-in is not configured. Set STAFF_ADMIN_EMAIL and STAFF_ADMIN_PASSWORD (or Supabase Auth).",
        },
        { status: 503 },
      );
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
