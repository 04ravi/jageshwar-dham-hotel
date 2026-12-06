/**
 * Signed, short-lived staff session tokens.
 *
 * Uses Web Crypto so the same code works in Route Handlers (Node runtime) and
 * in `proxy.ts` (Edge runtime). The secret never reaches the browser.
 */

import { GENERATED_SESSION_SECRET } from "./generated-session-secret";

const SESSION_COOKIE = "jageshwar_admin_session";
const SESSION_MAX_AGE_SECONDS = 8 * 60 * 60;

export type SessionPayload = {
  sub: string;
  exp: number;
  iat: number;
};

function getSecret(): string | null {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (secret && secret.length >= 32) return secret;
  // Per-deployment fallback generated at build time (never committed).
  if (GENERATED_SESSION_SECRET && GENERATED_SESSION_SECRET.length >= 32) {
    return GENERATED_SESSION_SECRET;
  }
  if (process.env.NODE_ENV !== "production") {
    return "local-development-only-session-secret-change-me";
  }
  // Fail closed in production: no secret means nobody can sign in.
  return null;
}

/** Whether a usable session signing secret is available (env or generated). */
export function hasSessionSecret(): boolean {
  return getSecret() !== null;
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(value: string): Uint8Array {
  const padded = value.replace(/-/g, "+").replace(/_/g, "/").padEnd(
    Math.ceil(value.length / 4) * 4,
    "=",
  );
  const binary = atob(padded);
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}

async function hmac(message: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(message),
  );
  return toBase64Url(new Uint8Array(signature));
}

function safeEqual(left: string, right: string): boolean {
  if (left.length !== right.length) return false;
  let mismatch = 0;
  for (let i = 0; i < left.length; i += 1) {
    mismatch |= left.charCodeAt(i) ^ right.charCodeAt(i);
  }
  return mismatch === 0;
}

export async function createSessionToken(subject: string): Promise<string | null> {
  const secret = getSecret();
  if (!secret) return null;

  const now = Math.floor(Date.now() / 1000);
  const payload: SessionPayload = {
    sub: subject.trim().toLowerCase(),
    iat: now,
    exp: now + SESSION_MAX_AGE_SECONDS,
  };
  const body = toBase64Url(new TextEncoder().encode(JSON.stringify(payload)));
  const signature = await hmac(body, secret);
  return `${body}.${signature}`;
}

export async function verifySessionToken(
  token: string | undefined | null,
): Promise<SessionPayload | null> {
  const secret = getSecret();
  if (!secret || !token) return null;

  const [body, signature] = token.split(".");
  if (!body || !signature) return null;
  if (!safeEqual(signature, await hmac(body, secret))) return null;

  try {
    const payload = JSON.parse(new TextDecoder().decode(fromBase64Url(body))) as SessionPayload;
    if (
      typeof payload.sub !== "string" ||
      typeof payload.exp !== "number" ||
      typeof payload.iat !== "number" ||
      payload.exp <= Math.floor(Date.now() / 1000) ||
      payload.exp - payload.iat > SESSION_MAX_AGE_SECONDS
    ) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

export const sessionCookie = {
  name: SESSION_COOKIE,
  maxAge: SESSION_MAX_AGE_SECONDS,
  options: {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  },
};
