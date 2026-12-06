'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';

export default function RouteProgress() {
  const pathname = usePathname();
  const firstRender = useRef(true);
  const [active, setActive] = useState(false);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }

    setActive(true);
    const timer = window.setTimeout(() => setActive(false), 800);
    return () => window.clearTimeout(timer);
  }, [pathname]);

  if (!active) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 top-0 z-[70]"
    >
      <div className="h-0.5 w-full overflow-hidden bg-emerald-950/10">
        <div className="h-full w-1/3 animate-route-progress bg-gradient-to-r from-transparent via-[#c59b27] to-transparent" />
      </div>
      <div className="mx-auto mt-2 flex w-fit items-center gap-2 rounded-full border border-stone-200 bg-white/95 px-3 py-1.5 text-[10px] font-bold text-stone-600 shadow-lg backdrop-blur">
        <span className="om-loader h-4 w-4 text-[10px]">
          <span className="om-loader-glyph" aria-hidden="true">ॐ</span>
        </span>
        <span>Loading</span>
      </div>
    </div>
  );
}
