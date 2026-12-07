import type { Metadata } from "next";
import JsonLd from "@/components/JsonLd";
import PublicNav from "@/components/PublicNav";
import PublicFooter from "@/components/PublicFooter";
import LandingCta from "@/components/LandingCta";
import { breadcrumbSchema, faqSchema } from "@/lib/seo";
import { SITE_DOMAIN } from "@/lib/site";
import { getSiteContent } from "@/lib/site-content";

export const metadata: Metadata = {
  title: "Kathgodam to Jageshwar Cab & Pantnagar Airport Taxi",
  description:
    "Pre-book a mountain cab from Kathgodam railway station (120 km / ~4 hrs), Pantnagar airport (150 km / ~5 hrs), Almora or Kasar Devi to Jageshwar Dham. Sedan and SUV transfers with local drivers.",
  keywords: [
    "Kathgodam to Jageshwar cab",
    "Pantnagar airport to Jageshwar taxi",
    "Jageshwar Dham taxi service",
    "Almora to Jageshwar cab",
    "Kumaon hill station taxi",
  ],
  alternates: { canonical: "/taxi" },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "/taxi",
    title: "Kathgodam to Jageshwar Cab & Pantnagar Airport Taxi",
    description:
      "Reliable sedan and SUV transfers from the nearest railhead and airport to Jageshwar Dham, arranged directly with your stay.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Kathgodam to Jageshwar Cab & Pantnagar Airport Taxi",
    description: "Hill cab transfers to Jageshwar Dham arranged by Jageshwar Stays.",
  },
};

// Dashboard edits invalidate the tagged content cache immediately;
// this is the fallback refresh window for static HTML.
export const revalidate = 300;

const faqs = [
  {
    question: "How do I get from Kathgodam railway station to Jageshwar Dham?",
    answer:
      "Kathgodam (KGM) is the nearest major railhead, about 120 km from Jageshwar Dham and roughly a four-hour mountain drive via Bhimtal and Almora. You can add a sedan or SUV pickup to your room request on jageshwarstays.com and reception will coordinate your train arrival time.",
  },
  {
    question: "How much does a Kathgodam to Jageshwar cab cost?",
    answer:
      "Indicative one-way pricing is ₹3,200 for a sedan and ₹4,500 for an SUV. Pantnagar airport transfers start around ₹3,800 (sedan) and ₹5,200 (SUV). Final pricing is confirmed by reception when you submit your travel details; no online payment is collected.",
  },
  {
    question: "Can I book a taxi without staying at the property?",
    answer:
      "Transfers are arranged primarily for guests staying with us, but you can contact reception via WhatsApp or phone with your route and timing and we will let you know what is possible.",
  },
  {
    question: "Is a cab available for local sightseeing near Jageshwar?",
    answer:
      "Yes. A full-day Jageshwar circuit can include Kasar Devi, the Chitai Golu Devta temple and Binsar Zero Point, approximately 85 km round-trip. Ask reception for a custom itinerary based on your dates and group size.",
  },
  {
    question: "What should I carry for the mountain drive?",
    answer:
      "Keep water, a light layer for the cooler hill air and your ID document handy. The roads are paved, but the last stretch is winding, so let reception know if anyone in your group is prone to motion sickness.",
  },
];

export default async function TaxiPage() {
  const { taxiRoutes } = await getSiteContent();
  return (
    <div className="min-h-screen bg-[#FAF8F5] text-stone-900">
      <PublicNav />
      <JsonLd data={[breadcrumbSchema("/taxi", "Cabs & Transfers"), faqSchema("/taxi", faqs)]} />

      <main className="mx-auto max-w-7xl px-4 py-14 sm:px-8">
        <header className="max-w-3xl space-y-4">
          <span className="block text-xs font-bold uppercase tracking-widest text-[#C59B27]">
            Jageshwar Stays · Mountain transfers
          </span>
          <h1 className="font-serif text-3xl font-bold leading-tight text-[#0B2B20] sm:text-5xl">
            Kathgodam to Jageshwar Cab &amp; Pantnagar Airport Taxi
          </h1>
          <p className="text-sm leading-relaxed text-stone-600 sm:text-base">
            Reach the sacred valley without coordinating multiple drivers. Jageshwar Stays arranges
            sedan and SUV transfers from Kathgodam railway station, Pantnagar airport, Almora and
            Kasar Devi, with pickup timing matched to your train or flight.
          </p>
          <p className="text-sm leading-relaxed text-stone-600">
            Add a transfer to your room request on {SITE_DOMAIN}. Reception confirms the final price
            and driver details directly by phone or WhatsApp — no online payment is collected.
          </p>
        </header>

        <section className="mt-12" aria-labelledby="routes-heading">
          <h2 id="routes-heading" className="font-serif text-2xl font-bold text-[#0B2B20] sm:text-3xl">
            Popular pickup routes
          </h2>
          <p className="mt-2 text-xs text-stone-500">
            Distances, drive times and indicative one-way fares. Confirm your route with reception before travel.
          </p>

          <div className="mt-6 overflow-x-auto rounded-2xl border border-stone-200 bg-white">
            <table className="w-full min-w-[720px] text-left text-xs">
              <thead className="bg-stone-100 text-[10px] uppercase tracking-wide text-stone-600">
                <tr>
                  <th className="p-4">Route</th>
                  <th className="p-4">Distance</th>
                  <th className="p-4">Drive time</th>
                  <th className="p-4 text-right">Sedan</th>
                  <th className="p-4 text-right">SUV</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 text-stone-700">
                {taxiRoutes.map((route) => (
                  <tr key={route.id}>
                    <td className="p-4">
                      <strong className="block text-sm text-stone-900">{route.from}</strong>
                      <span className="text-[11px] text-stone-500">to {route.to}</span>
                      <span className="mt-1 block text-[11px] leading-relaxed text-stone-500">
                        {route.description}
                      </span>
                    </td>
                    <td className="p-4 font-semibold">{route.distance}</td>
                    <td className="p-4 font-semibold">{route.duration}</td>
                    <td className="p-4 text-right font-bold text-[#0B2B20]">
                      ₹{route.priceSedan.toLocaleString("en-IN")}
                    </td>
                    <td className="p-4 text-right font-bold text-[#0B2B20]">
                      ₹{route.priceSUV.toLocaleString("en-IN")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="mt-14 grid gap-5 md:grid-cols-3" aria-labelledby="cab-benefits-heading">
          <h2 id="cab-benefits-heading" className="sr-only">
            Why pre-book a cab
          </h2>
          <div className="rounded-2xl border border-stone-200 bg-white p-5">
            <h3 className="font-bold text-[#0B2B20]">Pickup timed to your arrival</h3>
            <p className="mt-2 text-xs leading-relaxed text-stone-600">
              Share your train or flight number and reception will align the driver with your actual
              arrival, including luggage assistance.
            </p>
          </div>
          <div className="rounded-2xl border border-stone-200 bg-white p-5">
            <h3 className="font-bold text-[#0B2B20]">Local hill drivers</h3>
            <p className="mt-2 text-xs leading-relaxed text-stone-600">
              Drivers know the Kumaon mountain roads, weather and safe stopping points, so the last
              leg to the temple road is relaxed even after a long journey.
            </p>
          </div>
          <div className="rounded-2xl border border-stone-200 bg-white p-5">
            <h3 className="font-bold text-[#0B2B20]">One request for everything</h3>
            <p className="mt-2 text-xs leading-relaxed text-stone-600">
              Add your cab, room, meals and trek together on the booking form and receive one clear
              confirmation from reception instead of chasing separate vendors.
            </p>
          </div>
        </section>

        <section className="mt-14 rounded-3xl border border-stone-200 bg-white p-6 sm:p-8" aria-labelledby="taxi-faq-heading">
          <h2 id="taxi-faq-heading" className="font-serif text-2xl font-bold text-[#0B2B20]">
            Frequently asked questions about cabs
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
          title="Arrive without the hassle"
          description="Tell us your arrival point, date and group size. We will confirm the right vehicle and pickup timing along with your room request."
        />
      </main>

      <PublicFooter />
    </div>
  );
}
