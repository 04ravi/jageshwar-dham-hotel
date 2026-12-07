import type { Metadata } from "next";
import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import PublicNav from "@/components/PublicNav";
import PublicFooter from "@/components/PublicFooter";
import LandingCta from "@/components/LandingCta";
import { breadcrumbSchema, faqSchema } from "@/lib/seo";
import { CONTACT, SITE_DOMAIN, telUrl, whatsappUrl } from "@/lib/site";
import { POOJA_SERVICES, TRUST_POINTS } from "@/lib/content";

export const metadata: Metadata = {
  title: "Pooja Assistance at Jageshwar Dham — Rudrabhishek & Maha Mrityunjaya Jaap",
  description:
    "Plan Rudrabhishek, Maha Mrityunjaya Jaap and other rituals at Jageshwar Dham. Jageshwar Stays connects you with local pandits, samagri and timings — confirm details before you travel.",
  keywords: [
    "Rudrabhishek Jageshwar Dham",
    "Maha Mrityunjaya Jaap Jageshwar",
    "Jageshwar Dham pooja booking",
    "pandit Jageshwar Dham",
    "online pooja Jageshwar",
    "Jageshwar temple rituals",
  ],
  alternates: { canonical: "/pooja" },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "/pooja",
    title: "Pooja Assistance at Jageshwar Dham | Jageshwar Stays",
    description:
      "Rudrabhishek, Maha Mrityunjaya Jaap and pooja coordination at Jageshwar Dham with local guidance.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Pooja Assistance at Jageshwar Dham | Jageshwar Stays",
    description:
      "Rudrabhishek, Maha Mrityunjaya Jaap and pooja coordination at Jageshwar Dham with local guidance.",
  },
};

const faqs = [
  {
    question: "How do I book a pooja at Jageshwar Dham through Jageshwar Stays?",
    answer:
      "Message us on WhatsApp or submit the enquiry form with your preferred date, number of people and the ritual you want. We connect you with a local pandit, confirm samagri and timings, and share the expected dakshina before you travel. No online payment is collected on the website.",
  },
  {
    question: "Can Maha Mrityunjaya Jaap be performed in my name if I cannot travel?",
    answer:
      "Yes. We can help coordinate an online or proxy pooja performed at Jageshwar on your chosen date. Share the devotee name, gotra (if known) and sankalp details on WhatsApp and we will confirm the arrangement.",
  },
  {
    question: "Is Jageshwar Stays the official temple committee?",
    answer:
      "No. Jageshwar Stays is an independent hotel and local travel assistance service near Jageshwar Dham. We assist with stays, cabs, meals and pooja coordination. For official temple administration, refer to the temple committee or Archaeological Survey of India notices.",
  },
];

export default function PoojaPage() {
  const wa = whatsappUrl(
    "Namaste, I would like to arrange a pooja at Jageshwar Dham. My preferred date and ritual are: ",
  );

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-stone-900">
      <PublicNav />
      <JsonLd
        data={[
          breadcrumbSchema("/pooja", "Pooja Assistance"),
          faqSchema("/pooja", faqs),
          {
            "@context": "https://schema.org",
            "@type": "Service",
            name: "Pooja assistance at Jageshwar Dham",
            provider: { "@id": "https://jageshwarstays.com/#hotel" },
            areaServed: "Jageshwar Dham, Almora, Uttarakhand",
            description:
              "Local coordination for Rudrabhishek, Maha Mrityunjaya Jaap and other rituals at Jageshwar Dham.",
            offers: POOJA_SERVICES.map((s) => ({
              "@type": "Offer",
              itemOffered: { "@type": "Service", name: s.name, description: s.description },
            })),
          },
        ]}
      />

      <main className="mx-auto max-w-7xl px-4 py-14 sm:px-8">
        <header className="max-w-3xl space-y-4">
          <span className="block text-xs font-bold uppercase tracking-widest text-[#C59B27]">
            Jageshwar Dham · Local assistance
          </span>
          <h1 className="font-serif text-3xl font-bold leading-tight text-[#0B2B20] sm:text-5xl">
            Pooja &amp; pandit assistance at Jageshwar Dham
          </h1>
          <p className="text-sm leading-relaxed text-stone-600 sm:text-base">
            Planning Rudrabhishek or Maha Mrityunjaya Jaap? We help you connect with experienced
            local pandits, arrange samagri and plan the right time for darshan — with the expected
            dakshina confirmed before you travel. This is an independent local assistance service,
            not the official temple website.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <a href={wa} target="_blank" rel="noopener noreferrer" className="rounded-xl bg-[#0B2B20] px-5 py-3 text-xs font-bold text-white hover:bg-[#164E3D]">
              WhatsApp for pooja help
            </a>
            <a href={telUrl()} className="rounded-xl border border-stone-300 bg-white px-5 py-3 text-xs font-bold text-stone-800 hover:bg-stone-50">
              Call {CONTACT.phone}
            </a>
          </div>
        </header>

        <div className="mt-12 grid gap-5 md:grid-cols-2">
          {POOJA_SERVICES.map((service) => (
            <article key={service.name} className="rounded-3xl border border-stone-200 bg-white p-6 shadow-2xs">
              <h2 className="font-serif text-xl font-bold text-[#0B2B20]">{service.name}</h2>
              <p className="mt-2 text-sm leading-relaxed text-stone-600">{service.description}</p>
              <p className="mt-3 text-xs text-stone-500">
                <span className="font-bold text-stone-700">Good for:</span> {service.bestFor}
              </p>
              <a
                href={whatsappUrl(`Namaste, I would like to enquire about ${service.name} at Jageshwar Dham. My preferred date is: `)}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-block text-xs font-bold text-emerald-800 hover:underline"
              >
                Enquire on WhatsApp →
              </a>
            </article>
          ))}
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-2">
          <div className="rounded-3xl bg-[#0B2B20] p-6 text-white sm:p-8">
            <h2 className="font-serif text-2xl font-bold">How it works</h2>
            <ol className="mt-5 space-y-4 text-sm text-emerald-100">
              <li><strong className="text-white">1. Tell us your plan.</strong> Share your date, ritual, number of people and any sankalp details.</li>
              <li><strong className="text-white">2. We confirm locally.</strong> A local pandit, samagri and timing are arranged and the expected dakshina is shared with you.</li>
              <li><strong className="text-white">3. Visit peacefully.</strong> Arrive for darshan with your room, cab and pooja plan already coordinated.</li>
            </ol>
            <p className="mt-5 text-xs text-emerald-200/90">
              No online payment is collected on {SITE_DOMAIN}. You confirm details directly with our team.
            </p>
          </div>

          <div className="rounded-3xl border border-stone-200 bg-white p-6 sm:p-8">
            <h2 className="font-serif text-2xl font-bold text-[#0B2B20]">Good to know</h2>
            <ul className="mt-4 space-y-3 text-sm leading-relaxed text-stone-600">
              <li><strong className="text-stone-900">Temple timings can vary</strong> on festival days and in winter — we confirm before you travel.</li>
              <li><strong className="text-stone-900">Dress modestly</strong> and leave shoes/leather items at the counter before entering the temple area.</li>
              <li><strong className="text-stone-900">Photography</strong> inside the sanctum is restricted.</li>
              <li><strong className="text-stone-900">Pure satvik premises.</strong> Non-vegetarian food, alcohol and tobacco are not permitted in the sacred valley.</li>
            </ul>
            <Link href="/about#temple-timings" className="mt-5 inline-block text-xs font-bold text-emerald-800 hover:underline">
              See temple timings &amp; travel guide →
            </Link>
          </div>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {TRUST_POINTS.map((point) => (
            <div key={point.title} className="rounded-2xl border border-stone-200 bg-white p-4">
              <div className="text-lg" aria-hidden="true">{point.icon}</div>
              <h4 className="mt-1 text-sm font-bold text-[#0B2B20]">{point.title}</h4>
              <p className="mt-1 text-xs leading-relaxed text-stone-600">{point.body}</p>
            </div>
          ))}
        </div>

        <section className="mt-12 rounded-3xl border border-stone-200 bg-white p-6 sm:p-8">
          <h2 className="font-serif text-2xl font-bold text-[#0B2B20]">Pooja questions</h2>
          <div className="mt-5 space-y-5 text-sm text-stone-600">
            {faqs.map((faq) => (
              <div key={faq.question}>
                <h3 className="font-bold text-stone-900">{faq.question}</h3>
                <p className="mt-1 leading-relaxed">{faq.answer}</p>
              </div>
            ))}
          </div>
        </section>

        <LandingCta
          title="Planning a pooja or a family yatra?"
          description="Tell us your dates and the ritual you need. We will coordinate the stay, cab and pooja plan and confirm everything on WhatsApp."
          buttonLabel="Plan my yatra on WhatsApp"
          whatsappMessage="Namaste, I want to plan my Jageshwar yatra with stay and pooja assistance. My dates are: "
        />
      </main>

      <PublicFooter />
    </div>
  );
}
