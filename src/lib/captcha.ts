/**
 * Optional Cloudflare Turnstile verification.
 *
 * Off by default: when TURNSTILE_SECRET_KEY is missing every request passes, so
 * the site keeps working with just the honeypot and per-IP rate limits. When a
 * secret is configured, the matching NEXT_PUBLIC_TURNSTILE_SITE_KEY must also be
 * set so the widget can render on the client.
 */

const VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

export function isCaptchaConfigured(): boolean {
  // Both halves must be present, otherwise guests would be asked for a token
  // that the browser cannot render.
  return Boolean(process.env.TURNSTILE_SECRET_KEY && process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY);
}

export function clientIp(request: Request): string | undefined {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || request.headers.get("x-real-ip") || undefined;
}

export async function verifyCaptcha(
  token: unknown,
  remoteIp?: string,
): Promise<boolean> {
  if (!isCaptchaConfigured()) return true;
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return true;
  if (typeof token !== "string" || token.length === 0) return false;

  try {
    const body = new URLSearchParams({ secret, response: token });
    if (remoteIp) body.set("remoteip", remoteIp);
    const response = await fetch(VERIFY_URL, { method: "POST", body });
    if (!response.ok) return false;
    const result = (await response.json()) as { success?: boolean };
    return result.success === true;
  } catch {
    // Cloudflare unavailable: don't block a real guest's booking request.
    return true;
  }
}

export const CAPTCHA_ERROR =
  "Please complete the quick verification check and try again.";
