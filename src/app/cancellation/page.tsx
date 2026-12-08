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
            <h2 className="font-serif text-xl font-bold text-[#0B2B20]">Booking requests and advance</h2>
            <p className="mt-2">
              A website submission is a booking request. No online payment is collected on the website.
              Reception confirms availability by phone or WhatsApp. For normal dates, no advance is
              required. For peak dates, long weekends, festivals or group bookings, reception may
              request a reasonable advance (UPI/bank transfer) to hold the room; the amount and payment
              details will be shared clearly before you pay.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl font-bold text-[#0B2B20]">How to cancel or reschedule</h2>
            <p className="mt-2">
              Call <a className="font-semibold text-emerald-800 underline" href={telUrl()}>{CONTACT.phone}</a>,
              message us on{' '}
              <a className="font-semibold text-emerald-800 underline" href={whatsappUrl("Namaste, I need to cancel or reschedule my booking.")} target="_blank" rel="noopener noreferrer">
                WhatsApp
              </a>{' '}
              or email <a className="font-semibold text-emerald-800 underline" href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a> with
              your booking reference and registered phone number. Please wait for our acknowledgement.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl font-bold text-[#0B2B20]">Cancellation charges</h2>
            <div className="mt-3 overflow-x-auto rounded-xl border border-stone-200">
              <table className="w-full min-w-[520px] text-left text-xs">
                <thead className="bg-stone-50 text-[11px] uppercase tracking-wide text-stone-600">
                  <tr>
                    <th className="p-3">When you cancel</th>
                    <th className="p-3">Charge / refund</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  <tr>
                    <td className="p-3 font-medium text-stone-900">48 hours or more before check-in (12:00 PM)</td>
                    <td className="p-3">Free cancellation. Any advance paid is refunded in full.</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-medium text-stone-900">Within 48 hours of check-in</td>
                    <td className="p-3">One-night charge (or the advance paid, whichever is lower). If no advance was paid, no charge applies — but please inform reception early so the room can be offered to other pilgrims.</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-medium text-stone-900">No-show (no arrival by 6:00 PM, not informed)</td>
                    <td className="p-3">One-night charge if an advance was paid. If no advance was paid, the booking may be released after 6:00 PM on the check-in day.</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-medium text-stone-900">Early departure after check-in</td>
                    <td className="p-3">Unused nights after check-in are not refundable, except in genuine emergencies at reception&apos;s discretion.</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-xs text-stone-500">
              The 48-hour window is calculated from the standard check-in time (12:00 PM, noon) on the check-in date.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl font-bold text-[#0B2B20]">Peak dates and group bookings</h2>
            <p className="mt-2">
              For festival periods, long weekends, temple-event dates and group bookings (3 rooms or more),
              reception may share a specific advance/cancellation condition at the time of confirmation.
              The condition shared in writing (WhatsApp/SMS/email) for that booking will apply.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl font-bold text-[#0B2B20]">Weather and road disruptions</h2>
            <p className="mt-2">
              Himalayan travel can be affected by landslides, road closures or severe weather. If travel
              is disrupted for reasons beyond your control, we will try to reschedule your stay to another
              available date within 3 months at no extra room charge (subject to availability). If
              rescheduling is not possible, any advance paid will be refunded after deducting any
              unrecoverable third-party costs, if applicable.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl font-bold text-[#0B2B20]">Refund timeline</h2>
            <p className="mt-2">
              Approved refunds are processed within <strong>5–7 business days</strong> to the original
              payment method. Bank/UPI processing time may vary slightly.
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
