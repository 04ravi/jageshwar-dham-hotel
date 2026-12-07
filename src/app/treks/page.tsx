import type { Metadata } from "next";
import Image from "next/image";
import JsonLd from "@/components/JsonLd";
import PublicNav from "@/components/PublicNav";
import PublicFooter from "@/components/PublicFooter";
import LandingCta from "@/components/LandingCta";
import { breadcrumbSchema, faqSchema } from "@/lib/seo";
import { SITE_DOMAIN } from "@/lib/site";
import { getSiteContent } from "@/lib/site-content";

export const metadata: Metadata = {
  title: "Vridh Jageshwar Trek & Guided Himalayan Walks",
  description:
    "Join a local guide on the Vridh Jageshwar vista hike, the Dandeshwar heritage temple walk or the Jhanker Sam forest meditation trail. Easy to moderate trails near Jageshwar Dham, Almora.",
  keywords: [
    "Vridh Jageshwar trek",
    "treks near Jageshwar Dham",
    "Dandeshwar temple walk",
    "Jhanker Sam trail",
    "Himalayan trekking Almora",
    "guided walks Jageshwar",
  ],
  alternates: { canonical: "/treks" },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "/treks",
    title: "Vridh Jageshwar Trek & Guided Himalayan Walks",
    description:
      "Guided deodar forest trails and heritage temple walks around Jageshwar Dham with local mountain guides.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Vridh Jageshwar Trek & Guided Himalayan Walks",
    description: "Explore the sacred valleys around Jageshwar Dham with a local guide.",
  },
};

// Dashboard edits invalidate the tagged content cache immediately;
// this is the fallback refresh window for static HTML.
export const revalidate = 300;

const faqs = [
  {
    question: "Which is the best trek for a first-time visitor to Jageshwar?",
    answer:
      "The Dandeshwar & Jageshwar Heritage Temple Walk is easy and takes about 2.5 hours. It covers 8th-century stone shrines, inscriptions and sacred springs with a native guide. The Jhanker Sam meditation trail is another gentle option through the cedar forest.",
  },
  {
    question: "How difficult is the Vridh Jageshwar hike?",
    answer:
      "It is a moderate four-hour hike to around 2,200 m (7,200 ft), passing through deodar groves with wide views of the Trishul and Nanda Devi peaks. A certified mountain guide, trekking poles, snacks and water are included. Tell reception about your fitness level before booking.",
  },
  {
    question: "Are guides and equipment included?",
    answer:
      "Yes, every trek includes a local guide. The Vridh Jageshwar hike includes trekking poles, packed snacks and spring water; the heritage walk includes a native priest or historian and a short briefing. Exact inclusions are listed with each trek.",
  },
  {
    question: "What is the best time to trek around Jageshwar Dham?",
    answer:
      "Weather in the Kumaon hills can change quickly, and winter trails may be icy. Spring and autumn are generally the most comfortable seasons for clear views, but conditions vary year to year — ask reception for the current trail report before you book.",
  },
  {
    question: "Can I add a trek to my room booking?",
    answer:
      "Yes. Select a trek on the booking form at jageshwarstays.com along with your room and any cab or meal add-ons. Reception confirms timing, group size and final charges directly; no online payment is collected on the website.",
  },
];

export default async function TreksPage() {
  const { treks } = await getSiteContent();
  return (
    <div className="min-h-screen bg-[#FAF8F5] text-stone-900">
      <PublicNav />
      <JsonLd data={[breadcrumbSchema("/treks", "Guided Himalayan Treks"), faqSchema("/treks", faqs)]} />

      <main className="mx-auto max-w-7xl px-4 py-14 sm:px-8">
        <header className="max-w-3xl space-y-4">
          <span className="block text-xs font-bold uppercase tracking-widest text-[#C59B27]">
            Jageshwar Stays · Guided trails
          </span>
          <h1 className="font-serif text-3xl font-bold leading-tight text-[#0B2B20] sm:text-5xl">
            Vridh Jageshwar Trek &amp; Guided Himalayan Walks
          </h1>
          <p className="text-sm leading-relaxed text-stone-600 sm:text-base">
            Step beyond the temple complex into the deodar forests and ridge trails of the sacred
            Jageshwar valley. Our local guides know the paths, the weather and the legends behind
            each shrine, so you can walk with confidence.
          </p>
          <p className="text-sm leading-relaxed text-stone-600">
            Add a trek to your stay request on {SITE_DOMAIN}. Reception confirms the guide, timing
            and final charges directly — no online payment is collected.
          </p>
        </header>

        <section className="mt-12" aria-labelledby="treks-heading">
          <h2 id="treks-heading" className="font-serif text-2xl font-bold text-[#0B2B20] sm:text-3xl">
            Guided walks we arrange
          </h2>
          <p className="mt-2 text-xs text-stone-500">
            Indicative prices per person. Difficulty, altitude and timings are confirmed by reception for your date.
          </p>

          <div className="mt-6 grid gap-5 lg:grid-cols-3">
            {treks.map((trek) => (
              <article
                key={trek.id}
                className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-2xs"
              >
                <Image
                  src={trek.image}
                  alt={`${trek.title} near Jageshwar Dham`}
                  width={640}
                  height={360}
                  className="h-48 w-full object-cover"
                />
                <div className="space-y-3 p-5">
                  <h3 className="font-serif text-lg font-bold text-[#0B2B20]">{trek.title}</h3>
                  <div className="flex flex-wrap gap-1.5 text-[10px] font-bold uppercase tracking-wide">
                    <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-emerald-900">
                      {trek.difficulty}
                    </span>
                    <span className="rounded-full bg-stone-100 px-2.5 py-1 text-stone-600">
                      {trek.duration}
                    </span>
                    <span className="rounded-full bg-stone-100 px-2.5 py-1 text-stone-600">
                      {trek.altitude}
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-stone-600">{trek.description}</p>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wide text-stone-500">
                      Included
                    </p>
                    <ul className="mt-1 space-y-1 text-[11px] text-stone-600">
                      {trek.includes.map((item) => (
                        <li key={item}>• {item}</li>
                      ))}
                    </ul>
                  </div>
                  <p className="text-sm font-bold text-[#0B2B20]">
                    ₹{trek.pricePerPerson} <span className="text-[11px] font-normal text-stone-500">per person</span>
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="mt-14 grid gap-5 md:grid-cols-3" aria-labelledby="trek-notes-heading">
          <h2 id="trek-notes-heading" className="sr-only">
            Trekking notes
          </h2>
          <div className="rounded-2xl border border-stone-200 bg-white p-5">
            <h3 className="font-bold text-[#0B2B20]">Walk with a local</h3>
            <p className="mt-2 text-xs leading-relaxed text-stone-600">
              Guides are familiar with the forest paths, temple customs and safe viewpoints, which
              makes the walk more meaningful than a self-guided route.
            </p>
          </div>
          <div className="rounded-2xl border border-stone-200 bg-white p-5">
            <h3 className="font-bold text-[#0B2B20]">Choose your pace</h3>
            <p className="mt-2 text-xs leading-relaxed text-stone-600">
              Choose from a two-and-a-half-hour heritage walk to a four-hour moderate summit hike.
              Share your group&apos;s fitness level so we can suggest the right trail.
            </p>
          </div>
          <div className="rounded-2xl border border-stone-200 bg-white p-5">
            <h3 className="font-bold text-[#0B2B20]">Check current conditions</h3>
            <p className="mt-2 text-xs leading-relaxed text-stone-600">
              Carry water, a light layer and sturdy shoes. Mountain weather shifts quickly, so ask
              reception for the latest trail report before setting out.
            </p>
          </div>
        </section>

        <section className="mt-14 rounded-3xl border border-stone-200 bg-white p-6 sm:p-8" aria-labelledby="treks-faq-heading">
          <h2 id="treks-faq-heading" className="font-serif text-2xl font-bold text-[#0B2B20]">
            Frequently asked questions about treks
          </h2>
          <dl className="mt-6 space-y-5 text-sm text-stone-600">
            {faqs.map((faq) => (
              <div key={faq.question}>
                <dt className="font-bold text-stone-900">{faq.question}</dt>
                <dd className="mt-1 leading-relaxed">{faq.answer}</dd>
              </div>
            ))}
          </dl>
        </section>

        <LandingCta
          title="Walk the sacred valley with a local guide"
          description="Add a trek to your room request and we will confirm the best route, guide and timing for your dates."
        />
      </main>

      <PublicFooter />
    </div>
  );
}
