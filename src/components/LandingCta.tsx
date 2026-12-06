import Link from "next/link";
import { CONTACT, telUrl, whatsappUrl } from "@/lib/site";

export default function LandingCta({
  title,
  description,
  buttonLabel = "Check availability & request booking →",
  whatsappMessage = "Namaste, I would like to plan my Jageshwar stay.",
}: {
  title: string;
  description: string;
  buttonLabel?: string;
  whatsappMessage?: string;
}) {
  return (
    <section className="mt-14 rounded-3xl bg-[#0B2B20] p-6 text-white sm:p-10" aria-labelledby="book-cta-title">
      <h2 id="book-cta-title" className="font-serif text-2xl font-bold sm:text-3xl">
        {title}
      </h2>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-emerald-100">{description}</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link
          href="/#booking"
          className="rounded-xl bg-[#C59B27] px-5 py-3 text-xs font-bold text-stone-950 transition hover:bg-[#d6a933]"
        >
          {buttonLabel}
        </Link>
        <a
          href={whatsappUrl(whatsappMessage)}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-xl bg-[#25D366] px-5 py-3 text-xs font-bold text-white transition hover:bg-[#20ba59]"
        >
          WhatsApp reception: {CONTACT.phone}
        </a>
        <a
          href={telUrl()}
          className="rounded-xl border border-white/30 px-5 py-3 text-xs font-bold text-white transition hover:bg-white/10"
        >
          Call {CONTACT.phone}
        </a>
      </div>
      <p className="mt-4 text-[11px] text-emerald-200/70">
        No online payment is collected on this website. Reception confirms availability and final charges by phone or WhatsApp.
      </p>
    </section>
  );
}
