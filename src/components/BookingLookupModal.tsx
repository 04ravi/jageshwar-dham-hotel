'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import OmLoader from '@/components/OmLoader';

const STATUS_LABELS: Record<string, string> = {
  CONFIRMED: 'Request received — reception will confirm by phone/WhatsApp',
  CHECKED_IN: 'Checked in',
  CHECKED_OUT: 'Stay completed',
  CANCELLED: 'Cancelled',
};

type LookupResult = {
  bookingNumber: string;
  guestName: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  adults: number;
  children: number;
  roomName: string;
  roomCategory: string;
  bookingStatus: string;
  totalAmount: number;
};

export default function BookingLookupModal({ onClose }: { onClose: () => void }) {
  const [bookingNumber, setBookingNumber] = useState('');
  const [contact, setContact] = useState('');
  const [result, setResult] = useState<LookupResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const firstFieldRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    firstFieldRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const response = await fetch('/api/bookings/lookup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bookingNumber, contact }),
      });
      const data = (await response.json().catch(() => null)) as
        | { booking?: LookupResult; error?: string }
        | null;
      if (response.ok && data?.booking) {
        setResult(data.booking);
      } else {
        // Always show the same message, whether the reference or the contact was wrong.
        setError(
          response.status === 429
            ? 'Too many attempts. Please wait a few minutes and try again.'
            : data?.error ?? 'We could not find a booking with those details.',
        );
      }
    } catch {
      setError('We could not reach the booking system. Please call or WhatsApp reception.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="booking-lookup-title"
        className="w-full max-w-md rounded-2xl bg-white p-6 text-stone-900 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="booking-lookup-title" className="font-serif text-xl font-bold text-[#0B2B20]">
              Find my booking
            </h2>
            <p className="mt-1 text-xs text-stone-600">
              Enter your booking reference and the phone number or email used when booking.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close booking lookup"
            className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-stone-100 text-stone-600 hover:bg-stone-200"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-3">
          <div>
            <label htmlFor="lookup-reference" className="mb-1 block text-xs font-bold text-stone-700">
              Booking reference *
            </label>
            <input
              id="lookup-reference"
              type="text"
              required
              ref={firstFieldRef}
              value={bookingNumber}
              onChange={(event) => setBookingNumber(event.target.value.toUpperCase())}
              placeholder="JAG-2026-0008"
              autoComplete="off"
              className="w-full rounded-lg border border-stone-300 bg-stone-50 p-2.5 text-sm focus:outline-emerald-800"
            />
          </div>
          <div>
            <label htmlFor="lookup-contact" className="mb-1 block text-xs font-bold text-stone-700">
              Phone or email used for booking *
            </label>
            <input
              id="lookup-contact"
              type="text"
              required
              value={contact}
              onChange={(event) => setContact(event.target.value)}
              placeholder="+91 98765 43210 or you@example.com"
              autoComplete="off"
              className="w-full rounded-lg border border-stone-300 bg-stone-50 p-2.5 text-sm focus:outline-emerald-800"
            />
          </div>

          {error && (
            <p role="alert" className="rounded-lg border border-amber-300 bg-amber-50 p-2.5 text-xs text-amber-900">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0B2B20] py-3 text-sm font-bold text-white transition hover:bg-[#164E3D] disabled:opacity-60"
          >
            {loading ? <OmLoader size="xs" /> : null}
            <span>{loading ? 'Looking up…' : 'Find booking'}</span>
          </button>
        </form>

        {result && (
          <div className="mt-5 space-y-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-950">
            <p className="font-serif text-base font-bold">{result.bookingNumber}</p>
            <p>
              {result.guestName} · {result.roomName}
            </p>
            <p>
              {result.checkIn} → {result.checkOut} · {result.nights} night
              {result.nights === 1 ? '' : 's'}
            </p>
            <p>
              {result.adults} adult{result.adults === 1 ? '' : 's'}
              {result.children > 0
                ? `, ${result.children} child${result.children === 1 ? '' : 'ren'}`
                : ''}
            </p>
            <p className="font-bold">{STATUS_LABELS[result.bookingStatus] ?? result.bookingStatus}</p>
            <p className="text-[11px] text-emerald-800">
              Estimated stay amount ₹{Number(result.totalAmount).toLocaleString('en-IN')}. No online
              payment is collected; reception confirms final charges.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
