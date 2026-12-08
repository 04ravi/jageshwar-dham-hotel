import Link from "next/link";
import {
  BUSINESS_DETAILS,
  CONTACT,
  SITE_BRAND,
  SITE_DOMAIN,
  configuredReviewLinks,
  telUrl,
  whatsappUrl,
} from "@/lib/site";

const footerLinks = [
  { href: "/rooms", label: "Rooms & Suites" },
  { href: "/taxi", label: "Kathgodam & Pantnagar Cabs" },
  { href: "/food", label: "Kumaoni & Satvik Food" },
  { href: "/treks", label: "Guided Himalayan Treks" },
  { href: "/pooja", label: "Pooja Assistance" },
  { href: "/faq", label: "FAQs" },
  { href: "/about", label: "Jageshwar Dham Travel Guide" },
];

const legalLinks = [
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms & Conditions" },
  { href: "/cancellation", label: "Cancellation & Refund" },
];

export default function PublicFooter() {
  const reviewLinks = configuredReviewLinks();

  return (
    <footer className="mt-20 bg-[#0B2B20] text-stone-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-8">
        <div className="grid gap-8 md:grid-cols-3">
          <div className="space-y-2">
            <span className="block font-serif text-lg font-bold text-white">{SITE_BRAND}</span>
            <p className="text-xs leading-relaxed text-stone-400">
              {SITE_DOMAIN} — direct stays near the ancient Shiva temples of Jageshwar Dham.
            </p>
            <p className="text-xs text-stone-400">
              {CONTACT.address.streetAddress}, {CONTACT.address.addressLocality},{" "}
              {CONTACT.address.addressRegion} {CONTACT.address.postalCode}
            </p>
            {BUSINESS_DETAILS.legalName && (
              <p className="text-[11px] text-stone-500">Operated by {BUSINESS_DETAILS.legalName}</p>
            )}
            {BUSINESS_DETAILS.gstin && (
              <p className="text-[11px] text-stone-500">GSTIN: {BUSINESS_DETAILS.gstin}</p>
            )}
            {BUSINESS_DETAILS.tourismRegistration && (
              <p className="text-[11px] text-stone-500">
                Tourism registration: {BUSINESS_DETAILS.tourismRegistration}
              </p>
            )}
            <p className="pt-2 text-[11px] leading-relaxed text-stone-500">
              Independent hotel &amp; travel assistance. Not the official temple website.
            </p>
          </div>

          <div>
            <h2 className="mb-3 text-sm font-bold text-white">Explore</h2>
            <ul className="space-y-1.5 text-xs text-stone-400">
              {footerLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="hover:text-amber-300">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
            {reviewLinks.length > 0 && (
              <div className="mt-4 flex gap-3 text-[11px]">
                {reviewLinks.map((link) => (
                  <a
                    key={link.label}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-emerald-300 hover:underline"
                  >
                    {link.label}
                  </a>
                ))}
              </div>
            )}
          </div>

          <div>
            <h2 className="mb-3 text-sm font-bold text-white">Talk to reception</h2>
            <p className="text-xs text-stone-400">
              No online payment. We confirm availability and final charges directly.
            </p>
            <a href={telUrl()} className="mt-3 block text-sm font-bold text-white hover:text-amber-300">
              {CONTACT.phone}
            </a>
            <a
              href={whatsappUrl("Namaste, I would like to plan my Jageshwar stay.")}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 block text-xs font-bold text-emerald-300 hover:underline"
            >
              WhatsApp us →
            </a>
            <a href={`mailto:${CONTACT.email}`} className="mt-1 block break-all text-xs text-stone-400 hover:underline">
              {CONTACT.email}
            </a>
            <a
              href={CONTACT.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex items-center gap-1.5 text-xs font-bold text-pink-300 hover:text-amber-300 hover:underline"
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="18" height="18" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.2" cy="6.8" r="0.9" fill="currentColor" stroke="none" />
              </svg>
              {CONTACT.instagramHandle} on Instagram →
            </a>
            <p className="mt-3 text-[11px] text-stone-500">Owner: {CONTACT.ownerName}</p>
          </div>
        </div>

        <div className="mx-auto mt-10 max-w-7xl border-t border-emerald-900/60 pt-6 text-center text-[11px] text-stone-500">
          <nav aria-label="Legal" className="mb-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
            {legalLinks.map((link) => (
              <Link key={link.href} href={link.href} className="text-emerald-300 hover:text-amber-300 hover:underline">
                {link.label}
              </Link>
            ))}
          </nav>
          <p>
            © {new Date().getFullYear()} {SITE_BRAND}. All rights reserved. {SITE_DOMAIN}
          </p>
          <p className="mt-1">
            Hosted by {CONTACT.ownerName} ·{' '}
            <a
              href={CONTACT.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="text-pink-300 hover:text-amber-300 hover:underline"
            >
              {CONTACT.instagramHandle}
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
