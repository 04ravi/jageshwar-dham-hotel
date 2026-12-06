import type { MetadataRoute } from "next";
import { SITE_BRAND, SITE_NAME, SITE_SHORT_DESCRIPTION } from "@/lib/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${SITE_BRAND} — ${SITE_NAME}`,
    short_name: SITE_BRAND,
    description: SITE_SHORT_DESCRIPTION,
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#FAF8F5",
    theme_color: "#0B2B20",
    lang: "en-IN",
    categories: ["travel", "lodging", "lifestyle"],
    icons: [
      {
        src: "/favicon.ico",
        sizes: "any",
        type: "image/x-icon",
      },
    ],
  };
}
