/*
 * Route-level loading fallback.
 *
 * Kept intentionally visual-only: no text, no status role, hidden from screen
 * readers and crawlers. Every page renders its real content on the server, so
 * this only appears for the brief moment a client-side navigation is streaming.
 */
export default function Loading() {
  return (
    <div
      aria-hidden="true"
      className="flex min-h-screen items-center justify-center bg-[#FAF8F5]"
    >
      <span className="h-10 w-10 animate-spin rounded-full border-2 border-stone-200 border-t-[#0B2B20]" />
    </div>
  );
}
