import Link from "next/link";
import { CONTACT, REVIEW_LINKS, SITE_URL, telUrl, whatsappUrl } from "@/lib/site";
import { SITE_FAQS, TRUST_POINTS, VISIT_MONTHS } from "@/lib/content";

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "@id": `${SITE_URL}/#faq`,
  url: SITE_URL,
  mainEntity: SITE_FAQS.slice(0, 6).map(({ question, answer }) => ({
    "@type": "Question",
    name: question,
    acceptedAnswer: { "@type": "Answer", text: answer },
  })),
};

const highlights = [
  {
    href: "/rooms",
    title: "Rooms near the temple",
    body: "Choose from forest-view deluxe rooms, heritage suites, family cottages and pilgrim rooms. Every listing shows its walking distance from the temple so you can pick the right stay for your darshan.",
    linkText: "See all rooms →",
  },
  {
    href: "/taxi",
    title: "Kathgodam & Pantnagar cabs",
    body: "Add a hill cab with your room and arrive without coordinating multiple vendors. Popular pickups include Kathgodam railway station, Pantnagar airport and Almora town.",
    linkText: "View cab routes →",
  },
  {
    href: "/food",
    title: "Satvik Kumaoni kitchen",
    body: "Pre-book traditional Kumaoni thalis and no-onion, no-garlic pilgrim meals. Jageshwar Stays follows a pure vegetarian premises policy in the sacred valley.",
    linkText: "Explore the menu →",
  },
  {
    href: "/treks",
    title: "Guided Himalayan walks",
    body: "Explore Vridh Jageshwar, the Deodar grove and nearby heritage temples with local guides who know the trails, weather and temple customs.",
    linkText: "Discover the treks →",
  },
];

export default function HomeSeoContent() {
  return (
    <section
      id="stay-guide"
      aria-labelledby="stay-guide-heading"
      className="mx-auto max-w-7xl px-4 py-16 sm:px-8 sm:py-20"
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqJsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <div className="max-w-3xl space-y-4">
        <span className="text-xs font-bold uppercase tracking-widest text-[#C59B27]">
          Plan your Jageshwar Dham stay
        </span>
        <h2
          id="stay-guide-heading"
          className="font-serif text-3xl font-bold text-[#0B2B20] sm:text-4xl"
        >
          A direct stay beside the sacred valley
        </h2>
        <p className="text-sm leading-relaxed text-stone-600 sm:text-base">
          Jageshwar Stays is a boutique property in Almora, Uttarakhand, created for
          pilgrims, families and mountain travellers who want to stay close to the 125 ancient
          Shiva temples. Book your room directly and add a Kathgodam cab, satvik meals or a guided
          trek to Vridh Jageshwar in one simple request.
        </p>
        <p className="text-sm leading-relaxed text-stone-600 sm:text-base">
          Our rooms sit along the main temple road near Dandeshwar Shrine, with options from a
          short temple walk to quieter Deodar forest-view cottages. Check-in is from 12:00 PM and
          check-out is by 10:00 AM. For route help, room advice or puja assistance, call or message
          the reception team directly.
        </p>
      </div>

      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {highlights.map((item) => (
          <article
            key={item.title}
            className="rounded-2xl border border-stone-200 bg-white p-5 shadow-2xs"
          >
            <h3 className="font-serif text-lg font-bold text-[#0B2B20]">{item.title}</h3>
            <p className="mt-2 text-xs leading-relaxed text-stone-600">{item.body}</p>
            <Link
              href={item.href}
              className="mt-3 inline-block text-[11px] font-bold text-emerald-800 hover:underline"
            >
              {item.linkText}
            </Link>
          </article>
        ))}
      </div>

      <div className="mt-12 grid gap-8 lg:grid-cols-[1.4fr_1fr]">
        <div className="rounded-3xl border border-stone-200 bg-white p-6 sm:p-8">
          <h3 className="font-serif text-2xl font-bold text-[#0B2B20]">
            Frequently asked questions
          </h3>
          <div className="mt-5 space-y-5 text-sm text-stone-600">
            {SITE_FAQS.slice(0, 6).map((faq) => (
              <div key={faq.question}>
                <h4 className="font-bold text-stone-900">{faq.question}</h4>
                <p className="mt-1 leading-relaxed">{faq.answer}</p>
              </div>
            ))}
          </div>
          <Link href="/faq" className="mt-6 inline-block text-xs font-bold text-emerald-800 hover:underline">
            See all FAQs →
          </Link>
        </div>

        <div className="space-y-4">
          <div className="rounded-3xl bg-[#0B2B20] p-6 text-white">
            <h3 className="font-serif text-xl font-bold">How to reach Jageshwar Dham</h3>
            {/* TODO(owner): verify the 120 km / 150 km / 36 km distances on Google Maps. */}
            <ul className="mt-4 space-y-3 text-xs leading-relaxed text-emerald-100">
              <li><strong className="text-white">By train:</strong> Kathgodam (KGM) is the nearest major railhead, about 120 km away.</li>
              <li><strong className="text-white">By air:</strong> Pantnagar (PGH) is about 150 km away, with road transfers available.</li>
              <li><strong className="text-white">By road:</strong> Around 36 km from Almora town via the Kumaon hills.</li>
            </ul>
            <Link
              href="/about"
              className="mt-5 inline-block rounded-lg bg-[#C59B27] px-4 py-2 text-xs font-bold text-stone-950 transition hover:bg-[#d6a933]"
            >
              Read the full travel guide →
            </Link>
          </div>

          <div className="rounded-3xl border border-stone-200 bg-white p-6 text-sm">
            <h3 className="font-serif text-xl font-bold text-[#0B2B20]">Talk to reception</h3>
            <p className="mt-2 text-xs leading-relaxed text-stone-600">
              For same-day availability or help choosing a room, contact the property directly.
            </p>
            <p className="mt-3 text-[11px] font-bold uppercase tracking-wider text-emerald-800">
              Owner · {CONTACT.ownerName}
            </p>
            <a href={telUrl()} className="mt-1 block font-bold text-[#0B2B20] hover:underline">
              {CONTACT.phone}
            </a>
            <a
              href={whatsappUrl("Namaste, I would like to plan my Jageshwar stay.")}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 block font-bold text-emerald-800 hover:underline"
            >
              WhatsApp the owner →
            </a>
            <a
              href={CONTACT.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 block font-bold text-pink-700 hover:underline"
            >
              Instagram · {CONTACT.instagramHandle} →
            </a>
            <a href={`mailto:${CONTACT.email}`} className="mt-1 block break-all font-bold text-stone-700 hover:underline">
              {CONTACT.email}
            </a>
          </div>

          <div className="rounded-3xl border border-stone-200 bg-white p-6">
            <h3 className="font-serif text-xl font-bold text-[#0B2B20]">Read &amp; share a review</h3>
            <p className="mt-2 text-xs leading-relaxed text-stone-600">
              Planning your stay? Read traveller experiences and leave yours after your visit.
            </p>
            <div className="mt-4 flex flex-wrap gap-2 text-xs">
              <a href={REVIEW_LINKS.tripadvisor} target="_blank" rel="noopener noreferrer" className="rounded-lg bg-emerald-50 px-3 py-2 font-bold text-emerald-900 hover:bg-emerald-100">Tripadvisor →</a>
              <a href={REVIEW_LINKS.google} target="_blank" rel="noopener noreferrer" className="rounded-lg bg-amber-50 px-3 py-2 font-bold text-amber-900 hover:bg-amber-100">Google reviews →</a>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {TRUST_POINTS.map((point) => (
          <div key={point.title} className="rounded-2xl border border-stone-200 bg-[#FAF8F5] p-4">
            <div className="text-lg" aria-hidden="true">{point.icon}</div>
            <h4 className="mt-1 text-sm font-bold text-[#0B2B20]">{point.title}</h4>
            <p className="mt-1 text-xs leading-relaxed text-stone-600">{point.body}</p>
          </div>
        ))}
      </div>

      <div className="mt-10 rounded-3xl border border-stone-200 bg-white p-6">
        <h3 className="font-serif text-xl font-bold text-[#0B2B20]">Best time to visit Jageshwar Dham</h3>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {VISIT_MONTHS.map((item) => (
            <div key={item.season} className="rounded-xl bg-[#FAF8F5] p-4">
              <div className="text-sm font-bold text-[#0B2B20]">{item.season}</div>
              <p className="mt-1 text-xs leading-relaxed text-stone-600">{item.note}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
