import type { Metadata } from "next";
import Link from "next/link";
import PublicNav from "@/components/PublicNav";
import PublicFooter from "@/components/PublicFooter";
import JsonLd from "@/components/JsonLd";
import { breadcrumbSchema } from "@/lib/seo";
import { CONTACT, SITE_BRAND, telUrl, whatsappUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Cancellation & Refund Policy",
  description: `How to cancel a booking with ${SITE_BRAND} near Jageshwar Dham, the refund windows, no-show rules and how to reach reception.`,
  alternates: { canonical: "/cancellation" },
  robots: { index: true, follow: true },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "/cancellation",
    siteName: SITE_BRAND,
    title: "Cancellation & Refund Policy | Jageshwar Stays",
    description: `How to cancel a booking with ${SITE_BRAND} and how refunds are handled.`,
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: `${SITE_BRAND} — cancellation and refund policy` }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Cancellation & Refund Policy | Jageshwar Stays",
    description: `How to cancel a booking with ${SITE_BRAND} and how refunds are handled.`,
    images: ["/opengraph-image"],
  },
};

const UPDATED = "8 December 2026";

export default function CancellationPage() {
  return (
    <>
      <PublicNav />
      <JsonLd data={breadcrumbSchema("/cancellation", "Cancellation & Refund Policy")} />
      <main className="mx-auto max-w-3xl px-4 py-12 sm:px-8">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C59B27]">Legal</p>
        <h1 className="mt-2 font-serif text-3xl font-bold text-[#0B2B20] sm:text-4xl">
          Cancellation &amp; Refund Policy
        </h1>
        <p className="mt-2 text-xs text-stone-500">Last updated: {UPDATED}</p>

        <div className="mt-8 space-y-6 text-sm leading-relaxed text-stone-700">
          <section>
            <h2 className="font-serif text-xl font-bold text-[#0B2B20]">Before you cancel</h2>
            <p className="mt-2">
              A website submission is a booking request. If reception has not yet confirmed your
              stay, simply tell us you no longer need the room. No payment is collected online, so
              there is nothing to refund for an unconfirmed request.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl font-bold text-[#0B2B20]">How to cancel</h2>
            <p className="mt-2">
              Call <a className="font-semibold text-emerald-800 underline" href={telUrl()}>{CONTACT.phone}</a>,
              message us on{' '}
              <a className="font-semibold text-emerald-800 underline" href={whatsappUrl("Namaste, I need to cancel my booking.")} target="_blank" rel="noopener noreferrer">
                WhatsApp
              </a>{' '}
              or email <a className="font-semibold text-emerald-800 underline" href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a> with your
              booking reference. Please wait for our acknowledgement.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl font-bold text-[#0B2B20]">Refund windows</h2>
            <p className="mt-2 rounded-xl border border-amber-300 bg-amber-50 p-4 text-amber-900">
              <strong>[OWNER TO CONFIRM]</strong> the cancellation windows and percentages. A common
              structure is: free cancellation up to 48 hours before check-in; 50% within 48 hours;
              no refund for no-shows. Do not treat this example as our policy until the owner
              confirms it.
            </p>
            <p className="mt-2">
              Any advance paid, if applicable, will be refunded to the original payment method
              within the period the owner confirms. [OWNER TO CONFIRM: refund processing time.]
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl font-bold text-[#0B2B20]">No-show and early departure</h2>
            <p className="mt-2">
              [OWNER TO CONFIRM: what happens if a guest does not arrive, arrives late, or leaves
              before the booked check-out date.]
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl font-bold text-[#0B2B20]">Peak season and group bookings</h2>
            <p className="mt-2">
              [OWNER TO CONFIRM: separate rules for festival dates, long weekends and group bookings.]
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl font-bold text-[#0B2B20]">Weather and travel disruptions</h2>
            <p className="mt-2">
              Himalayan travel can be affected by landslides, road closures or weather. We will try
              to help you rebook, but [OWNER TO CONFIRM: whether refunds or credits apply for
              disruptions outside the guest&apos;s control].
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl font-bold text-[#0B2B20]">Related policies</h2>
            <p className="mt-2">
              See our <Link className="font-semibold text-emerald-800 underline" href="/terms">Terms of Stay</Link> and{' '}
              <Link className="font-semibold text-emerald-800 underline" href="/privacy">Privacy Policy</Link>.
            </p>
          </section>
        </div>
      </main>
      <PublicFooter />
    </>
  );
}
