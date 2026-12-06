import type { Metadata } from "next";
import { CONTACT, SITE_BRAND, SITE_URL, absoluteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "About Jageshwar Dham — Temple History, Photos, Museum & Travel Guide",
  description:
    "Explore Jageshwar Dham, Almora: the history of 125 ancient Shiva temples, real photographs, the ASI archaeological museum, darshan and aarti timings, pooja assistance, the Vridh Jageshwar trek, and how to reach from Kathgodam, Pantnagar, Delhi and Almora.",
  keywords: [
    "Jageshwar Dham temple history",
    "Jageshwar Dham aarti timings",
    "Jageshwar temple travel guide",
    "Jageshwar archaeological museum",
    "Jageshwar museum timings",
    "Jageshwar temple photos",
    "how to reach Jageshwar Dham",
    "Vridh Jageshwar trek",
    "Jageshwar 125 temples",
    "Jata Ganga Jageshwar",
    "Jageshwar Dham Almora tourism",
  ],
  alternates: {
    canonical: "/about",
  },
  openGraph: {
    type: "article",
    locale: "en_IN",
    url: "/about",
    siteName: SITE_BRAND,
    title: "About Jageshwar Dham — Temple History, Photos, Museum & Travel Guide",
    description:
      "Temple history, real photographs, the ASI museum, darshan timings, trekking trails and complete travel logistics for Jageshwar Dham in Almora, Uttarakhand.",
  },
  twitter: {
    card: "summary_large_image",
    title: "About Jageshwar Dham — Temple History, Photos, Museum & Travel Guide",
    description:
      "Temple history, real photographs, the ASI museum, darshan timings, trekking trails and complete travel logistics for Jageshwar Dham in Almora, Uttarakhand.",
  },
};

const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    {
      "@type": "ListItem",
      position: 1,
      name: "Home",
      item: SITE_URL,
    },
    {
      "@type": "ListItem",
      position: 2,
      name: "About Jageshwar Dham",
      item: absoluteUrl("/about"),
    },
  ],
};

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "@id": `${absoluteUrl("/about")}#faq`,
  url: absoluteUrl("/about"),
  mainEntity: [
    {
      "@type": "Question",
      name: "What are the Jageshwar Dham temple and aarti timings?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "The temple complex is generally open from early morning, with Mangala Aarti around 6:00 AM and Sandhya Aarti around 7:30 PM. Festival and winter timings can vary, so confirm with the local temple committee or your hotel reception before travelling.",
      },
    },
    {
      "@type": "Question",
      name: "How far is Jageshwar Dham from Kathgodam and Almora?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Jageshwar Dham is about 120 km from Kathgodam railway station, roughly a four-hour mountain drive, and about 36 km from Almora town. Pantnagar airport is around 150 km away.",
      },
    },
    {
      "@type": "Question",
      name: "What should pilgrims wear at Jageshwar Dham?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Wear modest, comfortable clothing. Shoes and leather items are left at the shoe counter before entering the temple area, and photography inside the sanctum is restricted.",
      },
    },
    {
      "@type": "Question",
      name: "Is there a museum at Jageshwar Dham?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes. The ASI Archaeological Museum at Jageshwar displays 64 artefacts recovered from the temple valley, including stone images from the 9th to 14th centuries and a 9th-century metal image of the Pona King. It is usually open from 10:00 AM to 5:00 PM and closed on Fridays, with free entry. Photography inside is not permitted.",
      },
    },
    {
      "@type": "Question",
      name: "Can I arrange Rudrabhishek or Maha Mrityunjaya Jaap at Jageshwar Dham?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes. Jageshwar Stays can connect you with local pandits, help arrange samagri and confirm timings. Share your preferred date and ritual on WhatsApp; no online payment is collected on the website.",
      },
    },
  ],
};

const attractionJsonLd = {
  "@context": "https://schema.org",
  "@type": "TouristAttraction",
  name: "Jageshwar Dham Temple Complex",
  description:
    "One of the largest clusters of post-Gupta stone temples in the Indian Himalayas, comprising 125 ancient Shiva shrines built between the 7th and 14th centuries in Almora, Uttarakhand.",
  url: absoluteUrl("/about"),
  image: absoluteUrl("/images/jageshwar/hero-jageshwar.jpg"),
  touristType: ["Pilgrimage", "Heritage", "Trekking"],
  address: {
    "@type": "PostalAddress",
    ...CONTACT.address,
  },
  geo: {
    "@type": "GeoCoordinates",
    latitude: CONTACT.geo.latitude,
    longitude: CONTACT.geo.longitude,
  },
  isAccessibleForFree: true,
};

const museumJsonLd = {
  "@context": "https://schema.org",
  "@type": "Museum",
  name: "Archaeological Museum, Jageshwar",
  description:
    "ASI site museum at Jageshwar with 64 artefacts recovered from the temple valley, including stone images from the 9th to 14th centuries and a 9th-century metal image of the Pona King.",
  url: absoluteUrl("/about#museum"),
  image: absoluteUrl("/images/jageshwar/carvings.jpg"),
  isAccessibleForFree: true,
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Saturday",
        "Sunday",
      ],
      opens: "10:00",
      closes: "17:00",
    },
  ],
  address: {
    "@type": "PostalAddress",
    ...CONTACT.address,
  },
  geo: {
    "@type": "GeoCoordinates",
    latitude: CONTACT.geo.latitude,
    longitude: CONTACT.geo.longitude,
  },
};

export default function AboutLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([
            breadcrumbJsonLd,
            attractionJsonLd,
            museumJsonLd,
            faqJsonLd,
          ]).replace(/</g, "\\u003c"),
        }}
      />
      {children}
    </>
  );
}
