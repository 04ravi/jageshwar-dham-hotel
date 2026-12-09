import type { NextConfig } from "next";
import { randomBytes } from "node:crypto";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

/*
 * Hosting platforms such as Vercel run `next build` directly, so npm lifecycle
 * scripts are not guaranteed to run. Generating the fallback session secret
 * here guarantees it exists before compilation, on every deployment.
 */
const generatedSecretPath = join(process.cwd(), "src/lib/generated-session-secret.ts");
if (!existsSync(generatedSecretPath)) {
  mkdirSync(dirname(generatedSecretPath), { recursive: true });
  const secret = randomBytes(48).toString("base64url");
  writeFileSync(
    generatedSecretPath,
    `// AUTO-GENERATED at build time. Do not commit.\nexport const GENERATED_SESSION_SECRET = ${JSON.stringify(secret)};\n`,
  );
}

const isDev = process.env.NODE_ENV !== "production";

const contentSecurityPolicy = [
  "default-src 'self'",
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
].join("; ");

const securityHeaders = [
  { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(self), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()",
  },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
  { key: "X-DNS-Prefetch-Control", value: "on" },
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  compress: true,
  images: {
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 60 * 60 * 24,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        // Images uploaded from the staff dashboard land in Supabase Storage.
        protocol: "https",
        hostname: "**.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
  async redirects() {
    return [
      {
        // Canonical host. The apex already 302s at the DNS/host layer; this
        // keeps the behaviour if the app is ever served directly.
        source: "/:path*",
        has: [{ type: "host", value: "jageshwarstays.com" }],
        destination: "https://www.jageshwarstays.com/:path*",
        permanent: false,
      },
    ];
  },
  async headers() {
    return [
      {
        // Apply the baseline security headers to every public and private route.
        source: "/(.*)",
        headers: securityHeaders,
      },
      {
        // Never cache admin or API responses.
        source: "/admin/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" }],
      },
      {
        source: "/api/:path*",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
          { key: "Cache-Control", value: "no-store, max-age=0" },
        ],
      },
    ];
  },
};

export default nextConfig;
