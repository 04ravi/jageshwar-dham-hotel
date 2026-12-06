"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { TEMPLE_PHOTOS } from "@/lib/jageshwar";

export default function JageshwarGallery() {
  const [active, setActive] = useState<number | null>(null);

  const close = useCallback(() => setActive(null), []);
  const next = useCallback(
    () => setActive((current) => (current === null ? null : (current + 1) % TEMPLE_PHOTOS.length)),
    [],
  );
  const prev = useCallback(
    () =>
      setActive((current) =>
        current === null ? null : (current - 1 + TEMPLE_PHOTOS.length) % TEMPLE_PHOTOS.length,
      ),
    [],
  );

  useEffect(() => {
    if (active === null) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
      if (event.key === "ArrowRight") next();
      if (event.key === "ArrowLeft") prev();
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [active, close, next, prev]);

  const photo = active === null ? null : TEMPLE_PHOTOS[active];

  return (
    <>
      <div className="grid grid-cols-2 gap-3 auto-rows-[150px] sm:grid-cols-3 sm:auto-rows-[200px] sm:gap-4">
        {TEMPLE_PHOTOS.map((item, index) => (
          <button
            key={item.src}
            type="button"
            onClick={() => setActive(index)}
            aria-label={`Open photo: ${item.caption}`}
            className={`group relative overflow-hidden rounded-2xl border border-white/10 bg-stone-900 text-left shadow-sm transition-transform duration-500 hover:-translate-y-1 hover:shadow-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-400 ${
              index === 0 ? "col-span-2 row-span-2" : ""
            }`}
          >
            <Image
              src={item.src}
              alt={item.alt}
              fill
              sizes={index === 0 ? "(max-width: 640px) 100vw, 66vw" : "(max-width: 640px) 50vw, 33vw"}
              className="object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-110"
            />
            <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent opacity-80 transition-opacity duration-500 group-hover:opacity-100" />
            <span className="pointer-events-none absolute inset-x-0 bottom-0 translate-y-2 p-3 text-white transition-transform duration-500 group-hover:translate-y-0 sm:p-4">
              <span className="block text-[11px] font-semibold leading-snug drop-shadow sm:text-xs">
                {item.caption}
              </span>
              <span className="mt-1 hidden text-[10px] text-amber-200/90 sm:block">
                Photo · {item.credit}
              </span>
            </span>
            <span
              aria-hidden="true"
              className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full bg-black/45 text-sm text-white opacity-0 backdrop-blur transition-opacity duration-300 group-hover:opacity-100"
            >
              ⤢
            </span>
          </button>
        ))}
      </div>

      <p className="mt-4 text-[11px] leading-relaxed text-stone-500">
        Photographs of Jageshwar by Varun Shiv Kapur, Mrigank Verma, Itsmalay and Sumita Roy
        Dutta, used under CC BY / CC BY-SA licences via Wikimedia Commons. Open any photo for the
        photographer and licence.
      </p>

      {photo && active !== null && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm animate-fade-up"
          role="dialog"
          aria-modal="true"
          aria-label={photo.caption}
          onClick={close}
        >
          <div
            className="relative w-full max-w-5xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-white/10 bg-black shadow-2xl">
              <Image
                key={photo.src}
                src={photo.src}
                alt={photo.alt}
                fill
                sizes="100vw"
                className="object-contain"
              />
            </div>

            <div className="mt-3 flex flex-col gap-2 rounded-2xl bg-white/5 px-4 py-3 text-white sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-semibold">{photo.caption}</p>
                <p className="mt-0.5 text-[11px] text-stone-300">
                  Photo by {photo.credit} · {photo.license} ·{" "}
                  <a
                    href={photo.source}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-amber-300 hover:underline"
                  >
                    Wikimedia Commons
                  </a>
                </p>
              </div>
              <p className="text-xs font-bold text-amber-300">
                {active + 1} / {TEMPLE_PHOTOS.length}
              </p>
            </div>

            <button
              type="button"
              onClick={close}
              aria-label="Close photo viewer"
              className="absolute -top-3 right-0 grid h-10 w-10 place-items-center rounded-full bg-white text-xl font-bold text-stone-900 shadow-lg transition hover:bg-amber-300 sm:-right-3"
            >
              ×
            </button>
            <button
              type="button"
              onClick={prev}
              aria-label="Previous photo"
              className="absolute left-2 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-black/50 text-2xl text-white backdrop-blur transition hover:bg-amber-300 hover:text-stone-950"
            >
              ‹
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Next photo"
              className="absolute right-2 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-black/50 text-2xl text-white backdrop-blur transition hover:bg-amber-300 hover:text-stone-950"
            >
              ›
            </button>
          </div>
        </div>
      )}
    </>
  );
}
