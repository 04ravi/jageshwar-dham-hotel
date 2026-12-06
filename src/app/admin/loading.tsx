import OmLoader from '@/components/OmLoader';

export default function AdminLoading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F4EFEA] px-4 text-stone-900">
      <OmLoader size="lg" label="Opening the staff dashboard…" />
    </div>
  );
}
