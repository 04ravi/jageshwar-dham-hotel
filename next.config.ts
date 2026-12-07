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
