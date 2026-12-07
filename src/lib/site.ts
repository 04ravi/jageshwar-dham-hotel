/**
 * Central site configuration used by metadata, sitemap, robots and JSON-LD.
 *
 * Canonical host: https://www.jageshwarstays.com (apex 308-redirects to www).
 * NEXT_PUBLIC_SITE_URL only needs overriding for staging/preview deployments.
 */
export const SITE_DOMAIN = "jageshwarstays.com";

/** Canonical hostname. Keep in sync with the Vercel primary domain. */
export const SITE_HOST = `www.${SITE_DOMAIN}`;

/** Public-facing brand, chosen to match the growth domain. */
export const SITE_BRAND = "Jageshwar Stays";

/** Legal/property name used in structured data and descriptions. */
export const SITE_NAME = "Jageshwar Dham Retreat & Resort";

export const SITE_TAGLINE =
  "Rooms, mountain cabs, satvik food & guided treks near Jageshwar Dham";

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? `https://${SITE_HOST}`
).replace(/\/$/, "");

export const SITE_DESCRIPTION =
  "Boutique heritage stays in Jageshwar Dham, Almora. Book rooms directly, arrange Kathgodam mountain cabs, relish authentic Kumaoni thalis, and hike to Vridh Jageshwar — just 2 minutes from the 125 ancient Shiva temples.";

export const SITE_SHORT_DESCRIPTION =
  "Heritage rooms, mountain cabs, Kumaoni food & guided Himalayan treks, 2 minutes from the Jageshwar Dham temple complex in Almora, Uttarakhand.";

export const SITE_KEYWORDS = [
  "Jageshwar Dham hotel",
  "Jageshwar Dham retreat",
  "hotels near Jageshwar temple",
  "Jageshwar Dham stay",
  "Jageshwar Almora hotel",
  "Jageshwar Dham resort",
  "Uttarakhand temple stay",
  "Kumaon heritage hotel",
  "Kathgodam to Jageshwar cab",
  "Kumaoni food",
  "Vridh Jageshwar trek",
  "Jageshwar Dham rooms booking",
  "Jyotirlinga hotel Uttarakhand",
  "Almora boutique stay",
];

export const CONTACT = {
  ownerName: "Gokul Parsad",
  phone: "+91 7351748836",
  whatsAppDigits: "917351748836",
  email: "jageshwarstays@gmail.com",
  instagram: "https://www.instagram.com/jageshwar_vasi/",
  instagramHandle: "@jageshwar_vasi",
  address: {
    streetAddress: "Main Temple Road, Near Dandeshwar Shrine",
    addressLocality: "Jageshwar Dham",
    addressRegion: "Uttarakhand",
    postalCode: "263623",
    addressCountry: "IN",
  },
  geo: {
    latitude: 29.6372,
    longitude: 79.8514,
  },
} as const;

/**
 * Review profiles. Replace the Google/Tripadvisor search links below with your
 * own listing URLs once the property has a verified profile — search links are
 * used in the meantime so visitors can still find and review the business.
 */
export const REVIEW_LINKS = {
  tripadvisor:
    process.env.NEXT_PUBLIC_TRIPADVISOR_URL ??
    "https://www.tripadvisor.in/Search?q=Jageshwar%20Dham%20hotel%20Almora",
  google:
    process.env.NEXT_PUBLIC_GOOGLE_REVIEW_URL ??
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      "hotel near Jageshwar Dham temple Almora Uttarakhand",
    )}`,
} as const;

/** Absolute URL helper. */
export function absoluteUrl(path = "/"): string {
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

/** Deep link that opens WhatsApp with a prefilled message. */
export function whatsappUrl(message: string): string {
  return `https://wa.me/${CONTACT.whatsAppDigits}?text=${encodeURIComponent(message)}`;
}

/** Tel link with only dialling characters. */
export function telUrl(): string {
  return `tel:${CONTACT.phone.replace(/[^\d+]/g, "")}`;
}
