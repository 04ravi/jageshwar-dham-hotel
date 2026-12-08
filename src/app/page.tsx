import type { Metadata } from "next";
import HomeClient from "@/components/HomeClient";
import HomeSeoContent from "@/components/HomeSeoContent";
import { SITE_BRAND } from "@/lib/site";
import { SOCIAL_IMAGE } from "@/lib/seo";

export const metadata: Metadata = {
  title: {
    absolute: `Rooms & Stays near Jageshwar Temple, Almora | ${SITE_BRAND}`,
  },
  description:
    "Book a heritage room or family cottage near Jageshwar Dham temple in Almora. Add Kathgodam or Pantnagar cabs, satvik Kumaoni meals and guided Vridh Jageshwar treks. Enquire directly with Jageshwar Stays.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "/",
    siteName: SITE_BRAND,
    images: [SOCIAL_IMAGE],
    title: `Rooms & Stays near Jageshwar Temple, Almora | ${SITE_BRAND}`,
    description:
      "Heritage rooms, mountain cabs, satvik Kumaoni food and guided treks beside the Jageshwar Dham temple complex in Uttarakhand.",
  },
  twitter: {
    card: "summary_large_image",
    images: [SOCIAL_IMAGE.url],
    title: `Rooms & Stays near Jageshwar Temple, Almora | ${SITE_BRAND}`,
    description:
      "Heritage rooms, mountain cabs, satvik Kumaoni food and guided treks beside the Jageshwar Dham temple complex in Uttarakhand.",
  },
};

export default function HomePage() {
  return <HomeClient seoContent={<HomeSeoContent />} />;
}
