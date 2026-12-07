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
  title: "Satvik & Kumaoni Food near Jageshwar Dham Temple",
  description:
    "Pre-book pure satvik pilgrim meals without onion and garlic, traditional Kumaoni thalis, madua roti, bhatt ki churkani and pahadi chai at Jageshwar Stays, beside the Jageshwar Dham temple complex.",
  keywords: [
    "satvik food Jageshwar Dham",
    "Kumaoni thali Jageshwar",
    "vegetarian food near Jageshwar temple",
    "no onion no garlic meal Jageshwar",
    "pahadi food Almora",
  ],
  alternates: { canonical: "/food" },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "/food",
    title: "Satvik & Kumaoni Food near Jageshwar Dham Temple",
    description:
      "Pure satvik pilgrim meals and traditional Kumaoni dishes prepared with local ingredients and pre-booked with your stay.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Satvik & Kumaoni Food near Jageshwar Dham Temple",
    description: "Home-style Kumaoni and satvik pilgrim meals at Jageshwar Stays.",
  },
};

// Dashboard edits invalidate the tagged content cache immediately;
// this is the fallback refresh window for static HTML.
export const revalidate = 300;

const faqs = [
  {
    question: "Do you serve satvik food without onion and garlic?",
    answer:
      "Yes. The Pure Satvik Pilgrim Meal is prepared without onion or garlic with moong dal, seasonal hill vegetables, phulkas, jeera rice and kheer. Let reception know your dietary preference when you request your stay so the kitchen can prepare it fresh.",
  },
  {
    question: "What local Kumaoni dishes can I try?",
    answer:
      "The Traditional Kumaoni Thali includes bhatt ki churkani (black soybean curry), aloo ke gutke, madua roti, pahadi raita, gahat soup and singori. Desserts include madua halwa and Kumaoni badam kheer.",
  },
  {
    question: "Can I pre-book meals with my room?",
    answer:
      "Yes. Add meals in the same booking request on jageshwarstays.com so the kitchen knows how many portions to prepare. Reception confirms meal timings and final charges directly with you.",
  },
  {
    question: "Is non-vegetarian food or alcohol available?",
    answer:
      "No. Jageshwar Dham is a sacred temple valley, and the property follows a vegetarian, alcohol-free policy to respect pilgrims and local customs.",
  },
];

export default async function FoodPage() {
  const { foodMenu } = await getSiteContent();
  return (
    <div className="min-h-screen bg-[#FAF8F5] text-stone-900">
      <PublicNav />
      <JsonLd data={[breadcrumbSchema("/food", "Kumaoni & Satvik Food"), faqSchema("/food", faqs)]} />

      <main className="mx-auto max-w-7xl px-4 py-14 sm:px-8">
        <header className="max-w-3xl space-y-4">
          <span className="block text-xs font-bold uppercase tracking-widest text-[#C59B27]">
            Jageshwar Stays · Kumaoni kitchen
          </span>
          <h1 className="font-serif text-3xl font-bold leading-tight text-[#0B2B20] sm:text-5xl">
            Satvik &amp; Kumaoni Food near Jageshwar Dham Temple
          </h1>
          <p className="text-sm leading-relaxed text-stone-600 sm:text-base">
            A pilgrimage in the Kumaon hills is incomplete without a warm, home-style meal. At
            Jageshwar Stays you can pre-book pure satvik meals for temple devotees and traditional
            Kumaoni thalis made with ingredients from the surrounding hills.
          </p>
          <p className="text-sm leading-relaxed text-stone-600">
            Choose your meals with your room request on {SITE_DOMAIN}. Reception confirms portions,
            timings and final charges directly — no online payment is collected on the website.
          </p>
        </header>

        <section className="mt-12" aria-labelledby="menu-heading">
          <h2 id="menu-heading" className="font-serif text-2xl font-bold text-[#0B2B20] sm:text-3xl">
            What we cook
          </h2>
          <p className="mt-2 text-xs text-stone-500">
            Indicative menu and prices. Let reception know about allergies or specific satvik requirements.
          </p>

          <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {foodMenu.map((item) => (
              <article
                key={item.id}
                className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-2xs"
              >
                <Image
                  src={item.image}
                  alt={`${item.name} served at Jageshwar Stays`}
                  width={600}
                  height={360}
                  className="h-44 w-full object-cover"
                />
                <div className="space-y-2 p-5">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-[#C59B27]">
                    {item.category} · 100% vegetarian
                  </span>
                  <h3 className="font-serif text-lg font-bold text-[#0B2B20]">{item.name}</h3>
                  <p className="text-xs leading-relaxed text-stone-600">{item.description}</p>
                  <p className="text-sm font-bold text-[#0B2B20]">
                    ₹{item.price} <span className="text-[11px] font-normal text-stone-500">per portion</span>
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="mt-14 grid gap-5 md:grid-cols-3" aria-labelledby="food-notes-heading">
          <h2 id="food-notes-heading" className="sr-only">
            Meal notes
          </h2>
          <div className="rounded-2xl border border-stone-200 bg-white p-5">
            <h3 className="font-bold text-[#0B2B20]">Prepared for pilgrims</h3>
            <p className="mt-2 text-xs leading-relaxed text-stone-600">
              Satvik meals avoid onion and garlic and are cooked separately, keeping temple customs
              in mind during Shravan, Mahashivratri and regular darshan visits.
            </p>
          </div>
          <div className="rounded-2xl border border-stone-200 bg-white p-5">
            <h3 className="font-bold text-[#0B2B20]">Local ingredients</h3>
            <p className="mt-2 text-xs leading-relaxed text-stone-600">
              Bhatt, madua, gahat and seasonal hill vegetables are staples of the Kumaoni kitchen and
              feature in our thalis and desserts.
            </p>
          </div>
          <div className="rounded-2xl border border-stone-200 bg-white p-5">
            <h3 className="font-bold text-[#0B2B20]">Respect for the valley</h3>
            <p className="mt-2 text-xs leading-relaxed text-stone-600">
              The premises are vegetarian and alcohol-free in keeping with the sacred temple
              periphery around Jageshwar Dham.
            </p>
          </div>
        </section>

        <section className="mt-14 rounded-3xl border border-stone-200 bg-white p-6 sm:p-8" aria-labelledby="food-faq-heading">
          <h2 id="food-faq-heading" className="font-serif text-2xl font-bold text-[#0B2B20]">
            Frequently asked questions about food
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
          title="Add a meal to your stay"
          description="Tell reception which meals you would like when you request your room. We will confirm timings, portions and final charges before arrival."
        />
      </main>

      <PublicFooter />
    </div>
  );
}
