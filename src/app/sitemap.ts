import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/site";

/**
 * Bump this date whenever the public pages (copy, prices, photos) change.
 * Using a fixed date instead of the build time stops every deploy from telling
 * crawlers that all eight pages changed.
 */
const CONTENT_UPDATED = new Date("2026-12-07");

const pages: Array<{
  path: string;
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
  priority: number;
  images?: string[];
}> = [
  {
    path: "/",
    changeFrequency: "weekly",
    priority: 1,
    images: [
      "/images/jageshwar/hero-jageshwar.jpg",
      "/images/jageshwar/temple-wide.jpg",
    ],
  },
  { path: "/rooms", changeFrequency: "monthly", priority: 0.9 },
  { path: "/taxi", changeFrequency: "monthly", priority: 0.8 },
  { path: "/food", changeFrequency: "monthly", priority: 0.7 },
  { path: "/treks", changeFrequency: "monthly", priority: 0.7 },
  { path: "/pooja", changeFrequency: "monthly", priority: 0.8 },
  { path: "/faq", changeFrequency: "monthly", priority: 0.7 },
  { path: "/privacy", changeFrequency: "yearly", priority: 0.3 },
  { path: "/terms", changeFrequency: "yearly", priority: 0.3 },
  { path: "/cancellation", changeFrequency: "yearly", priority: 0.3 },
  {
    path: "/about",
    changeFrequency: "monthly",
    priority: 0.8,
    images: [
      "/images/jageshwar/hero-jageshwar.jpg",
      "/images/jageshwar/carvings.jpg",
      "/images/jageshwar/complex.jpg",
    ],
  },
];

export default function sitemap(): MetadataRoute.Sitemap {
  return pages.map(({ path, changeFrequency, priority, images }) => ({
    url: absoluteUrl(path),
    lastModified: CONTENT_UPDATED,
    changeFrequency,
    priority,
    ...(images ? { images: images.map((image) => absoluteUrl(image)) } : {}),
  }));
}
