'use client';

import { useMemo, useState, type ReactNode } from 'react';
import { normalizeRoomImages, type RoomImage } from '@/data/mockData';

type Props = {
  images?: RoomImage[];
  image: string;
  alt: string;
  badge?: ReactNode;
  topRight?: ReactNode;
  bottomLeft?: ReactNode;
  bottomRight?: ReactNode;
};

export default function RoomCardGallery({
  images,
  image,
  alt,
  badge,
  topRight,
  bottomLeft,
  bottomRight,
}: Props) {
  const list = useMemo(() => normalizeRoomImages({ image, images }), [image, images]);
  const [active, setActive] = useState(0);
  const safeActive = active < list.length ? active : 0;
  const current = list[safeActive] || list[0];

  const go = (dir: -1 | 1) => {
    setActive((prev) => {
      const next = prev + dir;
      if (next < 0) return list.length - 1;
      if (next >= list.length) return 0;
      return next;
    });
  };

  return (
    <div>
      <div className="relative h-56 w-full overflow-hidden bg-stone-100">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={current?.url || image}
          alt={`${alt}${current?.label ? ` - ${current.label}` : ''}`}
          className="absolute inset-0 h-full w-full object-cover transition duration-500 hover:scale-105"
          loading="lazy"
        />

        {badge && <div className="absolute top-3 left-3">{badge}</div>}

        {list.length > 1 && (
          <>
            <div className="absolute top-3 right-3 rounded-lg bg-black/70 px-2 py-1 text-[10px] font-bold text-white">
              {current?.label ? `${current.label} · ` : ''}{safeActive + 1}/{list.length}
            </div>
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Previous photo"
              className="absolute left-2 top-1/2 -translate-y-1/2 grid h-8 w-8 place-items-center rounded-full bg-black/45 text-white hover:bg-black/65"
            >
              ‹
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Next photo"
              className="absolute right-2 top-1/2 -translate-y-1/2 grid h-8 w-8 place-items-center rounded-full bg-black/45 text-white hover:bg-black/65"
            >
              ›
            </button>
          </>
        )}

        {!list.length && topRight}

        {bottomLeft && <div className="absolute bottom-3 left-3">{bottomLeft}</div>}
        {bottomRight && <div className="absolute bottom-3 right-3">{bottomRight}</div>}
      </div>

      {list.length > 1 && (
        <div className="flex gap-1.5 overflow-x-auto px-4 pt-3 pb-1">
          {list.map((img, idx) => (
            <button
              type="button"
              key={`${img.url}-${idx}`}
              onClick={() => setActive(idx)}
              className={`relative h-12 w-14 shrink-0 overflow-hidden rounded-md border bg-stone-100 ${
                idx === safeActive ? 'border-emerald-700 ring-2 ring-emerald-700/30' : 'border-stone-200'
              }`}
              title={img.label}
              aria-label={`Show ${img.label || `Photo ${idx + 1}`}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img.url} alt={img.label || `Photo ${idx + 1}`} className="h-full w-full object-cover" loading="lazy" />
              <span className="absolute inset-x-0 bottom-0 bg-black/55 px-0.5 py-px text-[7px] font-semibold text-white truncate text-center">
                {img.label}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
