'use client';

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CONTACT, SITE_BRAND, telUrl } from "@/lib/site";
import ThemeToggle from "@/components/ThemeToggle";

const navLinks = [
  { href: "/rooms", label: "Rooms" },
  { href: "/taxi", label: "Cabs" },
  { href: "/food", label: "Satvik Food" },
  { href: "/treks", label: "Treks" },
  { href: "/pooja", label: "Pooja" },
  { href: "/faq", label: "FAQs" },
  { href: "/about", label: "Travel Guide" },
];

export default function PublicNav() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-emerald-900/60 bg-[#0B2B20] text-white shadow-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-8">
        <Link href="/" className="flex items-center gap-2" aria-label={`${SITE_BRAND} home`}>
          <span className="text-xl" aria-hidden="true">🌲</span>
          <span className="flex flex-col leading-tight">
            <span className="font-serif text-lg font-bold tracking-tight sm:text-xl">
              {SITE_BRAND}
            </span>
            <span className="text-[9px] uppercase tracking-widest text-amber-200/80">
              Jageshwar Dham, Almora
            </span>
          </span>
        </Link>

        <nav aria-label="Main navigation" className="order-3 w-full overflow-x-auto md:order-none md:w-auto">
          <ul className="flex min-w-max items-center gap-1 rounded-full bg-white/5 p-1.5 text-xs font-semibold">
            {navLinks.map((link) => {
              const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    aria-current={active ? "page" : undefined}
                    className={`block rounded-full px-3.5 py-1.5 transition ${
                      active
                        ? "bg-[#C59B27] text-stone-950 shadow-sm"
                        : "text-emerald-50 hover:bg-white/10 hover:text-amber-200"
                    }`}
                  >
                    {link.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <a
            href={CONTACT.instagram}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${CONTACT.instagramHandle} on Instagram`}
            title={`Instagram · ${CONTACT.instagramHandle}`}
            className="grid h-9 w-9 place-items-center rounded-full border border-white/15 text-emerald-100 transition hover:border-amber-300/60 hover:text-amber-300"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="3" width="18" height="18" rx="5" />
              <circle cx="12" cy="12" r="4" />
              <circle cx="17.2" cy="6.8" r="0.9" fill="currentColor" stroke="none" />
            </svg>
          </a>
          <Link
            href="/admin/login"
            className="hidden rounded-lg border border-white/15 px-3 py-1.5 text-xs font-semibold text-emerald-100 transition hover:border-amber-300/60 hover:text-amber-300 sm:inline-block"
          >
            Staff Login
          </Link>
          <ThemeToggle />
          <a
            href={telUrl()}
            className="hidden text-xs font-bold text-emerald-100 hover:text-amber-300 lg:inline"
          >
            {CONTACT.phone}
          </a>
          <Link
            href="/#booking"
            className="rounded-xl bg-[#C59B27] px-4 py-2 text-xs font-bold text-stone-950 transition hover:bg-[#d6a933] hover:scale-[1.02] active:scale-[0.99]"
          >
            Book Your Stay
          </Link>
        </div>
      </div>
    </header>
  );
}
