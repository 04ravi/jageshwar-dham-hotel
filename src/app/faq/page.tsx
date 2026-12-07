import type { Metadata } from "next";
import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import PublicNav from "@/components/PublicNav";
import PublicFooter from "@/components/PublicFooter";
import LandingCta from "@/components/LandingCta";
import FaqAccordion from "@/components/FaqAccordion";
import { breadcrumbSchema, faqSchema } from "@/lib/seo";
import { CONTACT, telUrl, whatsappUrl } from "@/lib/site";
import { SITE_FAQS, VISIT_MONTHS } from "@/lib/content";

export const metadata: Metadata = {
  title: "FAQs — Jageshwar Dham Stay, Pooja, Cabs & Travel",
  description:
    "Answers to common questions about staying near Jageshwar Dham: how to reach from Kathgodam or Pantnagar, temple timings, pooja assistance, satvik food, cab bookings, check-in and direct booking.",
  keywords: [
    "Jageshwar Dham FAQ",
    "how to reach Jageshwar Dham",
    "Jageshwar temple timings",
    "Jageshwar Dham pooja booking",
    "Kathgodam to Jageshwar cab",
    "hotels near Jageshwar temple questions",
  ],
  alternates: { canonical: "/faq" },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "/faq",
    title: "Jageshwar Dham Travel FAQs | Jageshwar Stays",
    description:
      "Practical answers for planning a Jageshwar Dham visit — travel, rooms, pooja, food, cabs and booking.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Jageshwar Dham Travel FAQs | Jageshwar Stays",
    description:
      "Practical answers for planning a Jageshwar Dham visit — travel, rooms, pooja, food, cabs and booking.",
  },
};

export default function FaqPage() {
  return (
    <div className="min-h-screen bg-[#FAF8F5] text-stone-900">
      <PublicNav />
      <JsonLd data={[breadcrumbSchema("/faq", "FAQs"), faqSchema("/faq", SITE_FAQS)]} />

      <main className="mx-auto max-w-5xl px-4 py-14 sm:px-8">
        <header className="max-w-3xl space-y-4 animate-fade-up">
          <span className="block text-xs font-bold uppercase tracking-widest text-[#C59B27]">
            Plan your yatra
          </span>
          <h1 className="font-serif text-3xl font-bold leading-tight text-[#0B2B20] sm:text-5xl">
            Frequently asked questions
          </h1>
          <p className="text-sm leading-relaxed text-stone-600 sm:text-base">
            Practical answers for pilgrims and travellers visiting Jageshwar Dham. If your question
            is not listed here, message us on WhatsApp and a local team member will reply.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <a
              href={whatsappUrl("Namaste, I have a question about planning my Jageshwar Dham visit.")}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-xl bg-[#0B2B20] px-5 py-3 text-xs font-bold text-white transition hover:bg-[#164E3D] hover:-translate-y-0.5"
            >
              Ask on WhatsApp
            </a>
            <a href={telUrl()} className="rounded-xl border border-stone-300 bg-white px-5 py-3 text-xs font-bold text-stone-800 transition hover:bg-stone-50">
              Call {CONTACT.phone}
            </a>
          </div>
        </header>

        <div className="mt-10 animate-fade-up" style={{ animationDelay: '120ms' }}>
          <FaqAccordion items={SITE_FAQS} />
        </div>

        <section className="mt-12 rounded-3xl border border-stone-200 bg-white p-6 sm:p-8 animate-fade-up" style={{ animationDelay: '180ms' }}>
          <h2 className="font-serif text-2xl font-bold text-[#0B2B20]">Best time to visit</h2>
          <p className="mt-2 text-sm text-stone-600">Jageshwar is open year-round, but the experience changes with the season.</p>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {VISIT_MONTHS.map((item) => (
              <div key={item.season} className="rounded-xl bg-[#FAF8F5] p-4 transition duration-300 hover:-translate-y-1 hover:shadow-md">
                <div className="text-sm font-bold text-[#0B2B20]">{item.season}</div>
                <p className="mt-1 text-xs leading-relaxed text-stone-600">{item.note}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-8 grid gap-4 sm:grid-cols-3">
          <Link href="/rooms" className="rounded-2xl border border-stone-200 bg-white p-5 transition duration-300 hover:-translate-y-1 hover:border-emerald-300 hover:shadow-md">
            <h3 className="font-serif text-lg font-bold text-[#0B2B20]">Rooms near temple</h3>
            <p className="mt-1 text-xs text-stone-600">Compare by distance, view and price.</p>
          </Link>
          <Link href="/pooja" className="rounded-2xl border border-stone-200 bg-white p-5 transition duration-300 hover:-translate-y-1 hover:border-emerald-300 hover:shadow-md">
            <h3 className="font-serif text-lg font-bold text-[#0B2B20]">Pooja assistance</h3>
            <p className="mt-1 text-xs text-stone-600">Rudrabhishek, Jaap and local pandit help.</p>
          </Link>
          <Link href="/taxi" className="rounded-2xl border border-stone-200 bg-white p-5 transition duration-300 hover:-translate-y-1 hover:border-emerald-300 hover:shadow-md">
            <h3 className="font-serif text-lg font-bold text-[#0B2B20]">Cabs &amp; transfers</h3>
            <p className="mt-1 text-xs text-stone-600">Kathgodam, Pantnagar, Almora and excursions.</p>
          </Link>
        </section>

        <LandingCta
          title="Still planning your visit?"
          description="Send your dates and we’ll suggest the right room, cab route and temple plan — with a clear price before you confirm."
          buttonLabel="Plan my yatra"
          whatsappMessage="Namaste, I want to plan my Jageshwar Dham visit. Please help with room, cab and temple plan. My dates are: "
        />
      </main>

      <PublicFooter />
    </div>
  );
}
