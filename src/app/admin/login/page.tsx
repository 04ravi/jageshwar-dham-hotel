'use client';

import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useHotel } from '@/context/HotelContext';
import { CONTACT } from '@/lib/site';
import ThemeToggle from '@/components/ThemeToggle';
import OmLoader from '@/components/OmLoader';

function AdminLoginForm() {
  const { adminLogin } = useHotel();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const result = await adminLogin(email, password);
      if (!result.ok) {
        setError(result.error ?? 'Invalid credentials, or this account is not authorised for staff access.');
        return;
      }
      const next = searchParams.get('next');
      router.push(next && next.startsWith('/admin') ? next : '/admin');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center bg-[#0B2B20] px-4 py-12">
      <div className="absolute right-4 top-4">
        <ThemeToggle />
      </div>
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl p-8 border border-emerald-950">
        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-[#C59B27] rounded-2xl flex items-center justify-center mx-auto mb-3 text-3xl shadow-md">
            <span aria-hidden="true">🌲</span>
          </div>
          <h1 className="text-2xl font-serif font-bold text-[#0B2B20]">Hotel Staff PMS Portal</h1>
          <p className="text-xs text-stone-500 mt-0.5">Jageshwar Dham Retreat • Front Desk & Admin</p>
        </div>

        <div className="mb-5 p-3.5 bg-stone-50 rounded-2xl border border-stone-200 text-xs text-stone-700 space-y-1.5">
          <p className="font-bold text-stone-900">Secure staff sign-in</p>
          <p className="leading-relaxed text-stone-600">
            Use the staff email configured for this property. For access help, contact the owner at{' '}
            <a href={`tel:${CONTACT.phone.replace(/[^\d+]/g, '')}`} className="font-semibold text-emerald-800 underline">{CONTACT.phone}</a>.
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4 text-xs">
          <div>
            <label htmlFor="email" className="block font-bold text-stone-700 mb-1">Staff email</label>
            <input
              id="email"
              type="email"
              required
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-stone-300 bg-[#FAF8F5] text-xs font-medium focus:outline-emerald-800"
              placeholder="staff@jageshwarstays.com"
            />
          </div>

          <div>
            <label htmlFor="password" className="block font-bold text-stone-700 mb-1">Password</label>
            <input
              id="password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-stone-300 bg-[#FAF8F5] text-xs font-medium focus:outline-emerald-800"
              placeholder="Enter password"
            />
          </div>

          {error && (
            <div role="alert" className="bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl p-3">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#0B2B20] hover:bg-[#164E3D] disabled:opacity-50 text-white font-bold py-3.5 rounded-xl transition text-xs shadow-md flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <OmLoader size="xs" />
                <span>Authenticating…</span>
              </>
            ) : (
              'Sign in to Hotel Management'
            )}
          </button>
        </form>

        <div className="mt-6 pt-4 border-t border-stone-100 text-center">
          <Link href="/" className="text-xs font-semibold text-stone-500 hover:text-[#0B2B20]">
            ← Back to Guest Website
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#0B2B20]">
          <OmLoader size="md" label="Opening staff sign-in…" />
        </div>
      }
    >
      <AdminLoginForm />
    </Suspense>
  );
}
