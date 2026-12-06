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

const nextConfig: NextConfig = {
  poweredByHeader: false,
  compress: true,
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "imgs.search.brave.com",
      },
      {
        protocol: "https",
        hostname: "t.eucdn.in",
      },
    ],
  },
  async headers() {
    return [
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
