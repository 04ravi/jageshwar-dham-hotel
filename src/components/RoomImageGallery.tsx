'use client';

import { useMemo, useState } from 'react';
import { normalizeRoomImages, type RoomImage } from '@/data/mockData';

type Props = {
  images?: RoomImage[];
  image?: string;
  alt: string;
  className?: string;
  imageClassName?: string;
  showThumbnails?: boolean;
};

export default function RoomImageGallery({
  images,
  image,
  alt,
  className = '',
  imageClassName = '',
  showThumbnails = true,
}: Props) {
  const list = useMemo(() => normalizeRoomImages({ image: image || '', images }), [image, images]);
  const [active, setActive] = useState(0);
  const safeActive = active < list.length ? active : 0;
  const current = list[safeActive];

  if (!current) {
    return <div className={`bg-stone-100 ${className}`} aria-label={alt} />;
  }

  return (
    <div className={className}>
      <div className="relative overflow-hidden bg-stone-100">
        {/* eslint-disable-next-line @next/next/no-img-element -- supports data: uploads and remote URLs without next/image domain config */}
        <img
          src={current.url}
          alt={`${alt}${current.label ? ` - ${current.label}` : ''}`}
          className={imageClassName}
          loading="lazy"
        />
        {current.label && (
          <span className="absolute left-3 top-3 rounded-full bg-black/65 px-2.5 py-1 text-[10px] font-bold text-white backdrop-blur-xs">
            {current.label}
          </span>
        )}
        {list.length > 1 && (
          <span className="absolute right-3 top-3 rounded-full bg-black/65 px-2.5 py-1 text-[10px] font-bold text-white backdrop-blur-xs">
            {safeActive + 1}/{list.length}
          </span>
        )}
      </div>

      {showThumbnails && list.length > 1 && (
        <div className="mt-2 flex gap-2 overflow-x-auto pb-1">
          {list.map((img, idx) => (
            <button
              key={`${img.url}-${idx}`}
              type="button"
              onClick={() => setActive(idx)}
              className={`relative h-14 w-16 shrink-0 overflow-hidden rounded-lg border transition ${
                idx === safeActive ? 'border-emerald-700 ring-2 ring-emerald-700/30' : 'border-stone-200 hover:border-stone-400'
              }`}
              title={img.label}
              aria-label={`Show ${img.label || 'photo'}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img.url} alt={img.label || `Photo ${idx + 1}`} className="h-full w-full object-cover" loading="lazy" />
              <span className="absolute inset-x-0 bottom-0 bg-black/55 px-1 py-0.5 text-[8px] font-semibold text-white truncate">
                {img.label || `Photo ${idx + 1}`}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
