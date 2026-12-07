import Link from "next/link";
import type { Metadata } from "next";
import PublicNav from "@/components/PublicNav";
import PublicFooter from "@/components/PublicFooter";
import { CONTACT, SITE_BRAND, telUrl, whatsappUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Page not found",
  description:
    "This page could not be found. Explore rooms, cabs, satvik food and the Jageshwar Dham travel guide instead.",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#FAF8F5] text-stone-900">
      <PublicNav />
      <main className="mx-auto flex max-w-4xl flex-col items-center px-4 py-16 text-center sm:px-8 sm:py-24">
        <div className="animate-fade-up">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-50 text-4xl shadow-sm ring-1 ring-emerald-100">
            <span aria-hidden="true">🕉️</span>
          </div>
          <p className="mt-6 text-xs font-bold uppercase tracking-[0.25em] text-[#C59B27]">404 • Page not found</p>
          <h1 className="mt-3 font-serif text-4xl font-bold text-[#0B2B20] sm:text-5xl">
            This path doesn’t lead to the temple
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-stone-600 sm:text-base">
            The page you’re looking for may have moved or the link may be incorrect. You can go back home, or contact us directly for help planning your Jageshwar Dham stay.
          </p>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3 animate-fade-up" style={{ animationDelay: '120ms' }}>
          <Link
            href="/"
            className="rounded-xl bg-[#0B2B20] px-6 py-3 text-sm font-bold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-[#164E3D]"
          >
            ← Back to Home
          </Link>
          <a
            href={whatsappUrl("Namaste, I need help finding the right page on Jageshwar Stays.")}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-xl bg-[#25D366] px-6 py-3 text-sm font-bold text-white transition hover:-translate-y-0.5 hover:bg-[#20ba59]"
          >
            WhatsApp us
          </a>
        </div>

        <div className="mt-12 w-full max-w-xl rounded-3xl border border-stone-200 bg-white p-6 text-left shadow-sm animate-fade-up" style={{ animationDelay: '200ms' }}>
          <h2 className="font-serif text-xl font-bold text-[#0B2B20]">Contact {SITE_BRAND}</h2>
          <p className="mt-1 text-xs text-stone-500">Owner / reception — happy to help with rooms, cabs, pooja and travel.</p>
          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex items-start justify-between gap-4 border-b border-stone-100 pb-3">
              <dt className="font-semibold text-stone-600">Owner / Property</dt>
              <dd className="font-bold text-[#0B2B20] text-right">{CONTACT.ownerName}<span className="block text-xs font-medium text-stone-500">{SITE_BRAND} · Jageshwar Dham, Almora</span></dd>
            </div>
            <div className="flex items-start justify-between gap-4 border-b border-stone-100 pb-3">
              <dt className="font-semibold text-stone-600">Phone</dt>
              <dd><a href={telUrl()} className="font-bold text-emerald-800 hover:underline">{CONTACT.phone}</a></dd>
            </div>
            <div className="flex items-start justify-between gap-4 border-b border-stone-100 pb-3">
              <dt className="font-semibold text-stone-600">Email</dt>
              <dd><a href={`mailto:${CONTACT.email}`} className="font-bold text-emerald-800 hover:underline break-all">{CONTACT.email}</a></dd>
            </div>
            <div className="flex items-start justify-between gap-4 border-b border-stone-100 pb-3">
              <dt className="font-semibold text-stone-600">Instagram</dt>
              <dd>
                <a href={CONTACT.instagram} target="_blank" rel="noopener noreferrer" className="font-bold text-pink-700 hover:underline">
                  {CONTACT.instagramHandle}
                </a>
              </dd>
            </div>
            <div className="flex items-start justify-between gap-4">
              <dt className="font-semibold text-stone-600">Address</dt>
              <dd className="text-right text-stone-700">{CONTACT.address.streetAddress}, {CONTACT.address.addressLocality}, {CONTACT.address.addressRegion} {CONTACT.address.postalCode}</dd>
            </div>
          </dl>
        </div>

        <div className="mt-8 flex flex-wrap justify-center gap-x-5 gap-y-2 text-xs font-semibold text-emerald-800">
          <Link href="/rooms" className="hover:underline">Rooms</Link>
          <Link href="/taxi" className="hover:underline">Cabs</Link>
          <Link href="/food" className="hover:underline">Food</Link>
          <Link href="/pooja" className="hover:underline">Pooja</Link>
          <Link href="/faq" className="hover:underline">FAQs</Link>
          <Link href="/about" className="hover:underline">Travel Guide</Link>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
