import type { MetadataRoute } from "next";
import { SITE_BRAND, SITE_NAME, SITE_SHORT_DESCRIPTION } from "@/lib/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${SITE_BRAND} — ${SITE_NAME}`,
    short_name: SITE_BRAND,
    description: SITE_SHORT_DESCRIPTION,
    id: "/",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#FAF8F5",
    theme_color: "#0B2B20",
    lang: "en-IN",
    dir: "ltr",
    categories: ["travel", "lodging", "lifestyle"],
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
    shortcuts: [
      {
        name: "Book a room",
        short_name: "Rooms",
        url: "/rooms",
      },
      {
        name: "Cabs & transfers",
        short_name: "Cabs",
        url: "/taxi",
      },
    ],
  };
}
