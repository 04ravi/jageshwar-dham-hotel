import OmLoader from '@/components/OmLoader';

export default function Loading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#FAF8F5] px-4 text-stone-900">
      <div className="flex flex-col items-center gap-3">
        <OmLoader size="lg" label="Preparing your Jageshwar experience…" />
        <p className="max-w-xs text-[11px] leading-relaxed text-stone-400">
          Loading rooms, cabs, satvik meals and mountain trails.
        </p>
      </div>
    </div>
  );
}
