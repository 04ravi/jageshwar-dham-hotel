import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/site";

const SITE_IMAGE =
  "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80";

const publicPages: Array<{
  path: string;
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
  priority: number;
}> = [
  { path: "/", changeFrequency: "weekly", priority: 1 },
  { path: "/rooms", changeFrequency: "monthly", priority: 0.9 },
  { path: "/taxi", changeFrequency: "monthly", priority: 0.8 },
  { path: "/food", changeFrequency: "monthly", priority: 0.7 },
  { path: "/treks", changeFrequency: "monthly", priority: 0.7 },
  { path: "/pooja", changeFrequency: "monthly", priority: 0.8 },
  { path: "/faq", changeFrequency: "monthly", priority: 0.7 },
  { path: "/about", changeFrequency: "monthly", priority: 0.8 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  // Keep this stable so crawlers do not see every URL as freshly modified on each build.
  const lastModified = new Date("2026-12-04");

  return publicPages.map(({ path, changeFrequency, priority }) => ({
    url: absoluteUrl(path),
    lastModified,
    changeFrequency,
    priority,
    images: [SITE_IMAGE],
  }));
}
