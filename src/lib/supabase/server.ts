import { createClient as createSupabaseClient, SupabaseClient } from "@supabase/supabase-js";
import { sessionCookie, verifySessionToken } from "@/lib/session";

let client: SupabaseClient | null = null;

export function isServerSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  return Boolean(url && key && url.startsWith("http"));
}

export function createServerClient(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error("Supabase is not configured: SUPABASE_SERVICE_ROLE_KEY is missing.");
  }
  client ??= createSupabaseClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  return client;
}

export function getOptionalServerClient(): SupabaseClient | null {
  if (!isServerSupabaseConfigured()) return null;
  try {
    return createServerClient();
  } catch {
    return null;
  }
}

function cookieValue(request: Request, name: string): string | undefined {
  const header = request.headers.get("cookie");
  if (!header) return undefined;
  for (const part of header.split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key === name) return decodeURIComponent(rest.join("="));
  }
  return undefined;
}

/**
 * Staff authorisation for API routes.
 *
 * Preferred path: a signed, httpOnly session cookie issued by /api/admin/login.
 * A Supabase access token is also accepted for server-to-server integrations,
 * but only for addresses explicitly listed in SUPABASE_ADMIN_EMAILS.
 */
export async function isAuthorizedAdmin(request: Request): Promise<boolean> {
  if (await verifySessionToken(cookieValue(request, sessionCookie.name))) return true;

  const bearer = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!bearer || !isServerSupabaseConfigured()) return false;

  const allowedEmails = (process.env.SUPABASE_ADMIN_EMAILS ?? "")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
  if (allowedEmails.length === 0) return false;

  try {
    const { data, error } = await createServerClient().auth.getUser(bearer);
    if (error || !data.user?.email) return false;
    return allowedEmails.includes(data.user.email.toLowerCase());
  } catch {
    return false;
  }
}
