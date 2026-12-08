import type { Metadata } from "next";
import Link from "next/link";
import PublicNav from "@/components/PublicNav";
import PublicFooter from "@/components/PublicFooter";
import JsonLd from "@/components/JsonLd";
import { breadcrumbSchema } from "@/lib/seo";
import { BUSINESS_DETAILS, CONTACT, SITE_BRAND, telUrl, whatsappUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `How ${SITE_BRAND} collects, uses, stores and deletes your personal data, including your rights under India's Digital Personal Data Protection Act, 2023.`,
  alternates: { canonical: "/privacy" },
  robots: { index: true, follow: true },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "/privacy",
    siteName: SITE_BRAND,
    title: "Privacy Policy | Jageshwar Stays",
    description: `How ${SITE_BRAND} collects, uses and protects your personal data.`,
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: `${SITE_BRAND} — privacy policy` }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Privacy Policy | Jageshwar Stays",
    description: `How ${SITE_BRAND} collects, uses and protects your personal data.`,
    images: ["/opengraph-image"],
  },
};

const UPDATED = "8 December 2026";

export default function PrivacyPage() {
  return (
    <>
      <PublicNav />
      <JsonLd data={breadcrumbSchema("/privacy", "Privacy Policy")} />
      <main className="mx-auto max-w-3xl px-4 py-12 sm:px-8">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C59B27]">Legal</p>
        <h1 className="mt-2 font-serif text-3xl font-bold text-[#0B2B20] sm:text-4xl">Privacy Policy</h1>
        <p className="mt-2 text-xs text-stone-500">Last updated: {UPDATED}</p>

        <div className="mt-8 space-y-6 text-sm leading-relaxed text-stone-700">
          <section>
            <h2 className="font-serif text-xl font-bold text-[#0B2B20]">Who we are</h2>
            <p className="mt-2">
              {SITE_BRAND} is an independent stay near the Jageshwar Dham temple complex in Almora,
              Uttarakhand. We are the data controller for the information described here. You can
              reach us at{' '}
              <a className="font-semibold text-emerald-800 underline" href={`mailto:${BUSINESS_DETAILS.privacyEmail}`}>
                {BUSINESS_DETAILS.privacyEmail}
              </a>{' '}
              or <a className="font-semibold text-emerald-800 underline" href={telUrl()}>{CONTACT.phone}</a>.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl font-bold text-[#0B2B20]">What we collect</h2>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              <li><strong>Booking details:</strong> your name, mobile number, optional email, dates, guest counts, room/service selections and any special requests.</li>
              <li><strong>Identity documents:</strong> collected in person at reception at check-in, as required by law. These are stored securely and are not uploaded from the public website.</li>
              <li><strong>Reviews and enquiries:</strong> the name, city, rating and text you choose to submit.</li>
              <li><strong>Technical data:</strong> IP address and request metadata used briefly to prevent spam, abuse and fraud.</li>
            </ul>
          </section>

          <section>
            <h2 className="font-serif text-xl font-bold text-[#0B2B20]">Why we use it</h2>
            <p className="mt-2">
              To respond to your booking request, confirm availability, arrange rooms, cabs, meals and
              treks, meet legal record-keeping duties, moderate reviews, and protect the website from
              abuse. We do not sell your data or use it for third-party advertising.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl font-bold text-[#0B2B20]">Your rights under the DPDP Act, 2023</h2>
            <p className="mt-2">
              In plain language: you can ask us what personal data we hold about you, ask us to
              correct mistakes, ask us to delete data we no longer need, and withdraw consent for
              optional communications. You can also raise a grievance with us first, and then with
              the Data Protection Board of India if we do not resolve it.
            </p>
            <p className="mt-2">
              Send requests to{' '}
              <a className="font-semibold text-emerald-800 underline" href={`mailto:${BUSINESS_DETAILS.privacyEmail}`}>
                {BUSINESS_DETAILS.privacyEmail}
              </a>
              . We may need to verify your identity before acting on a request.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl font-bold text-[#0B2B20]">Retention</h2>
            <p className="mt-2">
              Booking and guest records are kept for up to 12 months after checkout for service,
              accounting and dispute-handling purposes, unless a longer period is required by law.
              Identity records collected at check-in are retained only for the period required by
              applicable local regulations. Reviews remain published until you ask us to remove them
              or we retire the listing.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl font-bold text-[#0B2B20]">Who we share with</h2>
            <p className="mt-2">
              We use service providers for secure database hosting, file storage and optional
              WhatsApp booking alerts. They process data only on our instructions. We may disclose
              information if required by law or to protect the safety of guests and staff.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl font-bold text-[#0B2B20]">Cookies and local storage</h2>
            <p className="mt-2">
              The public site uses local storage only to remember your theme preference. Staff
              sign-in uses a secure, httpOnly session cookie. We do not run advertising trackers.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl font-bold text-[#0B2B20]">Children</h2>
            <p className="mt-2">
              Bookings are made by adults. Please do not submit a child&apos;s personal data through
              public forms; share it with reception only as needed for the stay.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl font-bold text-[#0B2B20]">Changes</h2>
            <p className="mt-2">
              We may update this policy as our services change. The date at the top shows the latest
              version.
            </p>
          </section>

          <p className="rounded-xl border border-stone-200 bg-stone-50 p-4 text-xs text-stone-600">
            Questions about this policy?{' '}
            <a className="font-semibold text-emerald-800 underline" href={whatsappUrl("Namaste, I have a privacy question about my booking.")} target="_blank" rel="noopener noreferrer">
              WhatsApp reception
            </a>{' '}
            or read our <Link className="font-semibold text-emerald-800 underline" href="/terms">Terms of Stay</Link>{' '}
            and <Link className="font-semibold text-emerald-800 underline" href="/cancellation">Cancellation Policy</Link>.
          </p>
        </div>
      </main>
      <PublicFooter />
    </>
  );
}
