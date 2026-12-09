import { NextResponse, type NextRequest } from "next/server";
import { sessionCookie, verifySessionToken } from "./lib/session";

/*
 * Next.js 16 renamed `middleware.ts` to `proxy.ts`. This file adds baseline
 * security headers, same-origin checks on writes, lightweight abuse throttling
 * and a server-side gate in front of the staff dashboards and admin APIs.
 */

const isDev = process.env.NODE_ENV !== "production";

const securityHeaders: Record<string, string> = {
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
  "X-DNS-Prefetch-Control": "on",
  "Permissions-Policy":
    "camera=(self), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()",
  "Cross-Origin-Opener-Policy": "same-origin-allow-popups",
  "Content-Security-Policy": [
    "default-src 'self'",
    // React/Next dev tooling needs eval() for stack reconstruction/HMR; production does not.
    `script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com https://www.googletagmanager.com${isDev ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https: https://www.google-analytics.com https://www.googletagmanager.com",
    "font-src 'self' data:",
    `connect-src 'self' https://*.supabase.co wss://*.supabase.co https://challenges.cloudflare.com https://www.google-analytics.com https://*.google-analytics.com https://www.googletagmanager.com${isDev ? " ws://localhost:* ws://127.0.0.1:* http://localhost:* http://127.0.0.1:*" : ""}`,
    "frame-src 'self' https://challenges.cloudflare.com",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    ...(isDev ? [] : ["upgrade-insecure-requests"]),
  ].join("; "),
};

type Bucket = { count: number; resetAt: number };
const buckets = new Map<string, Bucket>();

function clientKey(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || request.headers.get("x-real-ip") || "unknown";
}

function rateLimited(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const current = buckets.get(key);
  if (!current || current.resetAt <= now) {
    // Reclaim expired buckets instead of clearing every limit at once.
    if (buckets.size > 2000) {
      for (const [entryKey, bucket] of buckets) {
        if (bucket.resetAt <= now) buckets.delete(entryKey);
      }
      // Still oversized: drop the oldest inserted key (Map preserves order).
      if (buckets.size > 4000) {
        const oldest = buckets.keys().next().value;
        if (oldest) buckets.delete(oldest);
      }
    }
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return false;
  }
  current.count += 1;
  return current.count > limit;
}

function isMutating(method: string): boolean {
  return method === "POST" || method === "PUT" || method === "PATCH" || method === "DELETE";
}

function hasValidOrigin(request: NextRequest): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try {
    return new URL(origin).host === request.nextUrl.host;
  } catch {
    return false;
  }
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const method = request.method.toUpperCase();

  // Same-origin writes stop drive-by form posts from other websites.
  if (pathname.startsWith("/api/") && isMutating(method) && !hasValidOrigin(request)) {
    return NextResponse.json(
      { error: "Request origin is not allowed." },
      { status: 403, headers: securityHeaders },
    );
  }

  // Best-effort throttling for public submission endpoints and staff login.
  if (isMutating(method)) {
    const limitedPath =
      ["/api/bookings", "/api/enquiries", "/api/feedback", "/api/admin/login"].find((path) =>
        pathname.startsWith(path),
      );
    if (limitedPath) {
      // Guests get a tight budget; an authenticated staff session does not, or
      // a busy reception would be locked out after a handful of check-ins.
      const staffSession = await verifySessionToken(
        request.cookies.get(sessionCookie.name)?.value,
      );
      const limit = staffSession
        ? 300
        : limitedPath === "/api/admin/login"
          ? 10
          : limitedPath === "/api/feedback"
            ? 6
            : 8;
      if (
        rateLimited(
          `${limitedPath}:${staffSession ? "staff" : "guest"}:${clientKey(request)}`,
          limit,
          10 * 60 * 1000,
        )
      ) {
        return NextResponse.json(
          { error: "Too many requests. Please wait a few minutes and try again." },
          { status: 429, headers: { ...securityHeaders, "Retry-After": "600" } },
        );
      }
    }
  }

  const isAdminPage = pathname === "/admin" || pathname.startsWith("/admin/");
  const isLoginPage = pathname === "/admin/login";
  const isAdminApi = pathname.startsWith("/api/admin/");
  const isPublicAdminApi =
    pathname === "/api/admin/login" || pathname === "/api/admin/verify";

  if ((isAdminPage && !isLoginPage) || (isAdminApi && !isPublicAdminApi)) {
    const session = await verifySessionToken(request.cookies.get(sessionCookie.name)?.value);
    if (!session) {
      if (isAdminApi) {
        return NextResponse.json(
          { error: "Staff sign-in required." },
          { status: 401, headers: securityHeaders },
        );
      }
      const loginUrl = new URL("/admin/login", request.url);
      loginUrl.searchParams.set("next", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  const response = NextResponse.next();
  return response;
}

export const config = {
  matcher: [
    /*
     * Run on pages and APIs, but not on static assets or image optimisation.
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|avif|ico|txt)$).*)",
  ],
};
