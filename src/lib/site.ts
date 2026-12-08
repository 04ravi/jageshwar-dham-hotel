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
export const SITE_NAME = "Jageshwar Stays";

/**
 * Business identifiers shown in the footer and on legal pages.
 *
 * Leave any value empty to hide that line. Nothing here is hardcoded so the
 * owner can supply GST / tourism registration numbers without a code change.
 */
export const BUSINESS_DETAILS = {
  legalName: process.env.NEXT_PUBLIC_BUSINESS_LEGAL_NAME ?? "",
  gstin: process.env.NEXT_PUBLIC_BUSINESS_GSTIN ?? "",
  tourismRegistration: process.env.NEXT_PUBLIC_TOURISM_REGISTRATION ?? "",
  /** Grievance / privacy contact. Falls back to the reception email. */
  privacyEmail: process.env.NEXT_PUBLIC_PRIVACY_EMAIL ?? "jageshwarstays@gmail.com",
} as const;

/** Booking limits enforced on both the client and the API. */
export const BOOKING_LIMITS = {
  /** Longest single stay accepted online. */
  maxNights: 14,
  maxAdults: 20,
  maxChildren: 10,
} as const;

/** Optional bot protection. When unset, forms rely on honeypot + rate limits. */
export const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "";
export const isCaptchaEnabled = TURNSTILE_SITE_KEY.length > 0;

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
 * Review profiles.
 *
 * Set NEXT_PUBLIC_TRIPADVISOR_URL and/or NEXT_PUBLIC_GOOGLE_BUSINESS_URL to your
 * verified listing URLs. Empty values hide the link entirely — we never send
 * guests to a generic search page that could point at a different property.
 */
export const REVIEW_LINKS = {
  tripadvisor: process.env.NEXT_PUBLIC_TRIPADVISOR_URL ?? "",
  google: process.env.NEXT_PUBLIC_GOOGLE_BUSINESS_URL ?? "",
} as const;

/** Only the review profiles that the owner has actually configured. */
export function configuredReviewLinks(): Array<{ label: string; href: string }> {
  return [
    { label: "Tripadvisor", href: REVIEW_LINKS.tripadvisor },
    { label: "Google", href: REVIEW_LINKS.google },
  ].filter((link) => link.href.length > 0);
}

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
