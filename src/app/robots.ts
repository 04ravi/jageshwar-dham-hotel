import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // Keep private tooling out of the index. Do NOT block /_next/: Google
        // needs the CSS and JS bundles to render the pages it crawls.
        disallow: ["/admin", "/admin/", "/api/"],
      },
      {
        // AI crawlers may read the public guide pages, but never the dashboard.
        userAgent: ["GPTBot", "CCBot", "Google-Extended"],
        disallow: ["/admin", "/api/"],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
