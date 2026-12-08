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
              Submitting the website form records a <strong>booking request</strong>, not a guaranteed
              reservation. Reception will contact you by phone or WhatsApp to confirm availability,
              room allocation and final charges. No payment is collected online.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl font-bold text-[#0B2B20]">Advance and payment</h2>
            <p className="mt-2">
              For normal dates, no advance is required to submit a request. For peak dates, long
              weekends, festivals or group bookings, reception may request a reasonable advance by
              UPI/bank transfer to hold the room. Any advance request and the amount will be shared
              clearly by reception before you pay. The remaining balance is payable at the property
              at check-in/check-out as agreed with reception.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl font-bold text-[#0B2B20]">Rates and taxes</h2>
            <p className="mt-2">
              Rates shown on the website are indicative per-room/per-service rates. The final payable
              amount is confirmed by reception based on your dates, room category, guests and selected
              services (cab, meals, trek). Any applicable taxes or government charges, if levied, will
              be confirmed before final payment.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl font-bold text-[#0B2B20]">Check-in and check-out</h2>
            <p className="mt-2">
              Standard check-in is <strong>12:00 PM (noon)</strong> and check-out is <strong>10:00 AM</strong>.
              Early check-in or late check-out is subject to availability and may carry an additional
              charge confirmed by reception.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl font-bold text-[#0B2B20]">Identity proof</h2>
            <p className="mt-2">
              Every adult guest must present an original government photo ID at check-in
              (Aadhaar, Passport, Driving Licence, Voter ID or PAN). Foreign nationals must present a
              valid passport and visa. Children should be accompanied by a guardian; please carry age/ID
              proof for children when available. Reception may record document details as required by law.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl font-bold text-[#0B2B20]">Occupancy, children and extra beds</h2>
            <p className="mt-2">
              Each room has a maximum adult and child capacity shown on the rooms page. Children up to
              5 years may share their parents&apos; bed at no extra room charge (meals/extra bed, if
              needed, are chargeable). Extra beds are subject to availability and charges confirmed by
              reception. Please share the correct guest count when booking so we can suggest the right room.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl font-bold text-[#0B2B20]">House rules</h2>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              <li>The premises are purely vegetarian. Alcohol and non-vegetarian food are not permitted on the property.</li>
              <li>Smoking is not permitted indoors.</li>
              <li>Pets are not allowed, to keep the premises peaceful for temple visitors and families.</li>
              <li>Quiet hours are <strong>10:00 PM to 6:00 AM</strong>. Please respect other guests and the temple surroundings.</li>
              <li>Guests are responsible for damage to property; repair/replacement may be charged at actual cost.</li>
              <li>Please keep valuables secure. Management is not responsible for loss of unattended belongings.</li>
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
              We take reasonable care of guests and the property, but we are not liable for loss or
              disruption caused by events beyond our control, including weather, road closures,
              landslides, power outages, illness or government restrictions. Please keep valuables secure.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl font-bold text-[#0B2B20]">Governing law</h2>
            <p className="mt-2">
              These terms are governed by the laws of India. Disputes are subject to the jurisdiction of
              courts in Almora, Uttarakhand.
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
