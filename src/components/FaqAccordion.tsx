'use client';

import { useState } from 'react';

export type FaqItem = { question: string; answer: string };

export default function FaqAccordion({ items }: { items: FaqItem[] }) {
  const [openIndex, setOpenIndex] = useState<number>(0);

  return (
    <div className="space-y-3">
      {items.map((faq, index) => {
        const open = openIndex === index;
        return (
          <div
            key={faq.question}
            className={`rounded-2xl border bg-white shadow-2xs transition-all duration-300 ${
              open ? 'border-emerald-200 bg-emerald-50/30 shadow-sm' : 'border-stone-200 hover:border-stone-300'
            }`}
          >
            <button
              type="button"
              onClick={() => setOpenIndex(open ? -1 : index)}
              className="flex w-full items-start justify-between gap-4 p-5 text-left"
              aria-expanded={open}
              aria-controls={`faq-panel-${index}`}
              id={`faq-btn-${index}`}
            >
              <span className="text-sm font-bold text-[#0B2B20]">{faq.question}</span>
              <span
                className={`mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#0B2B20]/5 text-emerald-800 transition-transform duration-300 ${open ? 'rotate-45 bg-amber-100 text-amber-800' : ''}`}
                aria-hidden="true"
              >
                +
              </span>
            </button>
            <div
              id={`faq-panel-${index}`}
              role="region"
              aria-labelledby={`faq-btn-${index}`}
              className={`grid transition-all duration-300 ease-out ${open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}
            >
              <div className="overflow-hidden">
                <p className="px-5 pb-5 text-sm leading-relaxed text-stone-600">{faq.answer}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
