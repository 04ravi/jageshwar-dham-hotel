import type { Metadata } from "next";
import Link from "next/link";
import PublicNav from "@/components/PublicNav";
import PublicFooter from "@/components/PublicFooter";
import JsonLd from "@/components/JsonLd";
import { breadcrumbSchema } from "@/lib/seo";
import { BUSINESS_DETAILS, CONTACT, SITE_BRAND, telUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms of Stay",
  description: `The terms that apply when you request or confirm a stay with ${SITE_BRAND} near Jageshwar Dham, including house rules, check-in, ID proof and occupancy.`,
  alternates: { canonical: "/terms" },
  robots: { index: true, follow: true },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "/terms",
    siteName: SITE_BRAND,
    title: "Terms of Stay | Jageshwar Stays",
    description: `Terms for booking and staying with ${SITE_BRAND} near Jageshwar Dham.`,
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: `${SITE_BRAND} — terms of stay` }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Terms of Stay | Jageshwar Stays",
    description: `Terms for booking and staying with ${SITE_BRAND} near Jageshwar Dham.`,
    images: ["/opengraph-image"],
  },
};

const UPDATED = "8 December 2026";

export default function TermsPage() {
  return (
    <>
      <PublicNav />
      <JsonLd data={breadcrumbSchema("/terms", "Terms of Stay")} />
      <main className="mx-auto max-w-3xl px-4 py-12 sm:px-8">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C59B27]">Legal</p>
        <h1 className="mt-2 font-serif text-3xl font-bold text-[#0B2B20] sm:text-4xl">Terms of Stay</h1>
        <p className="mt-2 text-xs text-stone-500">Last updated: {UPDATED}</p>

        <div className="mt-8 space-y-6 text-sm leading-relaxed text-stone-700">
          <section>
            <h2 className="font-serif text-xl font-bold text-[#0B2B20]">Booking requests</h2>
            <p className="mt-2">
              Submitting the website form records a <strong>request</strong>, not a guaranteed
              reservation. Reception will contact you by phone or WhatsApp to confirm availability
              and final charges. No payment is collected online.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl font-bold text-[#0B2B20]">Rates and extras</h2>
            <p className="mt-2">
              The estimate shown on the website is based on the current room, cab, meal and trek
              rates. Final charges may change if you add services, extend your stay or if the
              property confirms a different category. [OWNER TO CONFIRM: whether taxes are included
              in displayed rates.]
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl font-bold text-[#0B2B20]">Check-in and check-out</h2>
            <p className="mt-2">
              Check-in is from 12:00 PM and check-out is by 10:00 AM unless reception agrees
              otherwise in writing. [OWNER TO CONFIRM: early check-in, late check-out and luggage
              storage rules.]
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl font-bold text-[#0B2B20]">Identity proof</h2>
            <p className="mt-2">
              Every adult guest must present an original government photo ID at check-in
              (Aadhaar, PAN, Driving License, Passport or Voter ID). Reception records the document
              number and a copy as required by law. [OWNER TO CONFIRM: whether ID is required for
              children and whether a specific document is mandatory.]
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl font-bold text-[#0B2B20]">Occupancy and children</h2>
            <p className="mt-2">
              Each room has a maximum adult and child capacity shown on the rooms page. Extra beds
              are subject to availability. [OWNER TO CONFIRM: child age limits, extra-bed charges and
              whether infants stay free.]
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl font-bold text-[#0B2B20]">House rules</h2>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              <li>The premises is purely vegetarian. Alcohol and non-vegetarian food are not allowed.</li>
              <li>Please respect the temple surroundings, other guests and quiet hours. [OWNER TO CONFIRM: quiet hours, e.g. 10:00 PM to 7:00 AM.]</li>
              <li>Pets: [OWNER TO CONFIRM: allowed or not allowed.]</li>
              <li>Smoking is not permitted indoors.</li>
              <li>Damage to property may be charged at actual cost.</li>
            </ul>
          </section>

          <section>
            <h2 className="font-serif text-xl font-bold text-[#0B2B20]">Cancellation</h2>
            <p className="mt-2">
              Cancellation and refund rules are set out in our{' '}
              <Link className="font-semibold text-emerald-800 underline" href="/cancellation">
                Cancellation &amp; Refund Policy
              </Link>
              .
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl font-bold text-[#0B2B20]">Liability</h2>
            <p className="mt-2">
              We take reasonable care of guests and belongings, but we are not liable for loss
              caused by events beyond our control, including weather, road closures, landslides or
              government restrictions. Please keep valuables secure.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl font-bold text-[#0B2B20]">Governing law</h2>
            <p className="mt-2">
              These terms are governed by the laws of India. Disputes are subject to the courts of
              Almora, Uttarakhand.
            </p>
          </section>

          <p className="rounded-xl border border-stone-200 bg-stone-50 p-4 text-xs text-stone-600">
            {BUSINESS_DETAILS.legalName && <>Operated by {BUSINESS_DETAILS.legalName}. </>}
            Questions? Call <a className="font-semibold text-emerald-800 underline" href={telUrl()}>{CONTACT.phone}</a> or
            email <a className="font-semibold text-emerald-800 underline" href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>.
          </p>
        </div>
      </main>
      <PublicFooter />
    </>
  );
}
