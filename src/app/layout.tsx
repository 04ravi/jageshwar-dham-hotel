import type { Metadata, Viewport } from "next";
import Script from "next/script";
import "./globals.css";
import { HotelProvider } from "@/context/HotelContext";
import RouteProgress from "@/components/RouteProgress";
import {
  SITE_URL,
  SITE_BRAND,
  SITE_DESCRIPTION,
  SITE_SHORT_DESCRIPTION,
  SITE_TAGLINE,
  CONTACT,
  absoluteUrl,
} from "@/lib/site";
import { SOCIAL_IMAGE } from "@/lib/seo";

const siteTitle = `${SITE_BRAND} | Rooms near Jageshwar Dham, Almora`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: siteTitle,
    template: `%s | ${SITE_BRAND}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_BRAND,
  authors: [{ name: SITE_BRAND, url: SITE_URL }],
  creator: SITE_BRAND,
  publisher: SITE_BRAND,
  category: "travel",
  classification: "Hotel, Homestay, Pilgrimage Lodging",
  referrer: "origin-when-cross-origin",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "/",
    siteName: SITE_BRAND,
    title: siteTitle,
    description: SITE_SHORT_DESCRIPTION,
    images: [SOCIAL_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: siteTitle,
    description: SITE_SHORT_DESCRIPTION,
    images: [SOCIAL_IMAGE.url],
  },
  alternates: {
    canonical: "/",
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon.png", type: "image/png", sizes: "512x512" },
      { url: "/icons/icon-192.png", type: "image/png", sizes: "192x192" },
    ],
    shortcut: "/favicon.ico",
    apple: [{ url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
  },
  appleWebApp: {
    capable: true,
    title: SITE_BRAND,
    statusBarStyle: "black-translucent",
  },
  formatDetection: {
    telephone: true,
    address: true,
    email: true,
  },
  verification: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
    ? { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION }
    : undefined,
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FAF8F5" },
    { media: "(prefers-color-scheme: dark)", color: "#0B2B20" },
  ],
  colorScheme: "light dark",
};

// Runs before paint so the saved theme never flashes on first load.
const themeInitScript = `(function(){try{var stored=localStorage.getItem('site-theme');var dark=stored?stored==='dark':window.matchMedia('(prefers-color-scheme: dark)').matches;var root=document.documentElement;root.classList.toggle('dark',dark);root.style.colorScheme=dark?'dark':'light';root.dataset.theme=dark?'dark':'light';}catch(e){}})();`;

const gaMeasurementId =
  process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || process.env.NEXT_PUBLIC_GA_ID;

const hotelJsonLd = {
  "@context": "https://schema.org",
  "@type": "Hotel",
  "@id": `${SITE_URL}/#hotel`,
  name: SITE_BRAND,
  description: SITE_DESCRIPTION,
  slogan: SITE_TAGLINE,
  url: SITE_URL,
  telephone: CONTACT.phone,
  email: CONTACT.email,
  founder: {
    "@type": "Person",
    name: CONTACT.ownerName,
  },
  image: [
    absoluteUrl("/images/jageshwar/temple-wide.jpg"),
    absoluteUrl("/images/jageshwar/hero-jageshwar.jpg"),
    absoluteUrl("/images/jageshwar/complex.jpg"),
  ],
  logo: absoluteUrl("/logo.png"),
  priceRange: "₹1,600 - ₹5,800",
  currenciesAccepted: "INR",
  paymentAccepted: "Cash, UPI",
  checkinTime: "12:00",
  checkoutTime: "10:00",
  numberOfRooms: 6,
  address: {
    "@type": "PostalAddress",
    ...CONTACT.address,
  },
  geo: {
    "@type": "GeoCoordinates",
    latitude: CONTACT.geo.latitude,
    longitude: CONTACT.geo.longitude,
  },
  areaServed: {
    "@type": "Place",
    name: "Jageshwar Dham, Almora, Uttarakhand",
  },
  hasMap: `https://www.google.com/maps/search/?api=1&query=${CONTACT.geo.latitude},${CONTACT.geo.longitude}`,
  amenityFeature: [
    "Free High-Speed Wi-Fi",
    "24/7 Hot Water Geyser",
    "Electric Kettle",
    "Room Heater",
    "Free Parking",
    "Restaurant",
    "Mountain Taxi Service",
    "Guided Trekking",
    "Temple Darshan Assistance",
  ].map((name) => ({
    "@type": "LocationFeatureSpecification",
    name,
    value: true,
  })),
  makesOffer: [
    "Rooms & Suites",
    "Mountain Taxi Transfers",
    "Kumaoni & Satvik Food",
    "Guided Himalayan Treks",
    "Temple Pooja Assistance",
  ].map((name) => ({
    "@type": "Offer",
    itemOffered: {
      "@type": "Service",
      name,
    },
  })),
  sameAs: [
    CONTACT.instagram,
    `https://wa.me/${CONTACT.whatsAppDigits}`,
  ],
};

const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${SITE_URL}/#website`,
  url: SITE_URL,
  name: SITE_BRAND,
  description: SITE_DESCRIPTION,
  inLanguage: "en-IN",
  publisher: {
    "@id": `${SITE_URL}/#hotel`,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en-IN" data-scroll-behavior="smooth" suppressHydrationWarning>
      <body className="antialiased min-h-screen bg-[#FAF8F5] text-stone-900 selection:bg-amber-100 selection:text-emerald-950">
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        {gaMeasurementId ? (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${gaMeasurementId}`}
              strategy="afterInteractive"
            />
            <Script id="ga4-init" strategy="afterInteractive">
              {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
window.gtag = window.gtag || gtag;
gtag('js', new Date());
gtag('config', '${gaMeasurementId}', { anonymize_ip: true });`}
            </Script>
          </>
        ) : null}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify([hotelJsonLd, websiteJsonLd]).replace(
              /</g,
              "\\u003c",
            ),
          }}
        />
        <RouteProgress />
        <HotelProvider>{children}</HotelProvider>
      </body>
    </html>
  );
}
