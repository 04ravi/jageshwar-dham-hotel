'use client';

import { useState } from 'react';
import { useHotel } from '@/context/HotelContext';
import OmLoader from '@/components/OmLoader';
import TurnstileWidget from '@/components/TurnstileWidget';

export default function GuestFeedback() {
  const { reviews, addReview } = useHotel();
  const [name, setName] = useState('');
  const [city, setCity] = useState('');
  const [rating, setRating] = useState(5);
  const [serviceReviewed, setServiceReviewed] = useState('Room Stay & Temple Darshan');
  const [experience, setExperience] = useState('');
  const [website, setWebsite] = useState('');
  const [captchaToken, setCaptchaToken] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Reviews submitted from other devices are stored server-side when Supabase
  // is configured. Without it, submissions stay on this browser only.
  const serverPersistence = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL);

  // Filter approved reviews (or show all in demo mode)
  const displayReviews = reviews
    .filter(r => r.is_approved !== false)
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

  // Calculate average rating
  const avgRating = displayReviews.length > 0
    ? (displayReviews.reduce((sum, r) => sum + r.rating, 0) / displayReviews.length).toFixed(1)
    : null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !experience) {
      setErrorMessage('Please enter your name and describe your experience.');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);
    try {
      if (website) { setSubmitted(true); return; }
      await addReview({
        name,
        city: city || 'Uttarakhand Pilgrim',
        rating,
        serviceReviewed,
        experience,
        website,
        turnstileToken: captchaToken,
      });
      setSubmitted(true);
      setName('');
      setCity('');
      setExperience('');
      setRating(5);
    } catch (error) {
      setErrorMessage(
        error instanceof Error && error.message
          ? error.message
          : 'Unable to submit your review. Please try again.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="reviews" className="mx-auto mt-16 max-w-7xl px-4 sm:px-8 scroll-mt-24" aria-labelledby="guest-feedback-title">
      
      {/* SECTION HEADER */}
      <div className="text-center max-w-2xl mx-auto mb-10">
        <span className="text-xs font-bold uppercase tracking-widest text-[#C59B27] block">
          Pilgrim & Traveler Testimonials
        </span>
        <h2 id="guest-feedback-title" className="mt-1 font-serif text-3xl sm:text-4xl font-bold text-[#0B2B20]">
          Guest Reviews & Ratings
        </h2>
        <p className="mt-2 text-sm text-stone-600">
          Hear from spiritual seekers, families, and mountain trekkers who stayed with us in the sacred valley of Jageshwar.
        </p>
      </div>

      <div className="grid gap-8 rounded-3xl border border-[#EAE5DE] bg-white p-6 sm:p-8 shadow-sm lg:grid-cols-[1.2fr_1fr]">
        
        {/* LEFT COLUMN: REVIEWS LIST & STATS */}
        <div className="space-y-6">
          {/* RATING SUMMARY CARD */}
          <div className="flex flex-wrap items-center justify-between gap-4 p-5 bg-[#FAF8F5] rounded-2xl border border-stone-200">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-4xl font-black text-[#0B2B20]">{avgRating ?? '—'}</span>
                {avgRating && (
                  <span className="text-2xl font-black text-amber-500" aria-hidden="true">★★★★★</span>
                )}
              </div>
              <span className="text-xs text-stone-500 font-medium">
                {avgRating
                  ? `Overall Guest Score from ${displayReviews.length} Review${displayReviews.length === 1 ? '' : 's'}`
                  : 'Be the first pilgrim to share a review'}
              </span>
            </div>

            <div className="flex flex-wrap gap-2 text-[11px] font-bold">
              <span className="bg-emerald-100 text-emerald-900 px-2.5 py-1 rounded-full">
                Pure vegetarian premises
              </span>
              <span className="bg-amber-100 text-amber-900 px-2.5 py-1 rounded-full">
                2 Mins to Temple
              </span>
            </div>
          </div>

          {/* REVIEWS STREAM */}
          <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2">
            {displayReviews.length === 0 && (
              <div className="rounded-2xl border border-dashed border-stone-300 bg-[#FAF8F5] p-8 text-center">
                <span className="text-3xl">🪔</span>
                <h3 className="mt-2 font-serif text-base font-bold text-[#0B2B20]">
                  No reviews yet
                </h3>
                <p className="mt-1 text-xs text-stone-600">
                  Stayed with us? Your words help other pilgrims plan their yatra.
                </p>
              </div>
            )}
            {displayReviews.map((entry) => (
              <article
                key={entry.id}
                className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-2xs hover:shadow-xs transition space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-[#0B2B20]">{entry.name}</h3>
                    <p className="text-[11px] text-stone-500">
                      📍 {entry.city} • <span className="text-emerald-700 font-semibold">{entry.serviceReviewed}</span>
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-amber-500 font-bold text-sm tracking-wider">
                      {'★'.repeat(entry.rating)}{'☆'.repeat(5 - entry.rating)}
                    </span>
                    <span className="block text-[10px] text-stone-400">
                      {new Date(entry.created_at).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}
                    </span>
                  </div>
                </div>

                <p className="text-xs leading-relaxed text-stone-700">
                  {entry.experience}
                </p>

                <div className="flex items-center gap-1.5 pt-1 text-[10px] text-emerald-800 font-semibold">
                  <span>✓</span>
                  <span>Verified Stay / Temple Guest</span>
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* RIGHT COLUMN: SUBMIT RATING FORM */}
        <div className="rounded-2xl bg-[#FAF8F5] p-6 border border-stone-200 flex flex-col justify-between">
          <div>
            <span className="text-[11px] uppercase tracking-wider font-bold text-[#C59B27] block">
              Share Your Feedback
            </span>
            <h3 className="font-serif text-xl font-bold text-[#0B2B20] mt-0.5">
              Rate Your Experience
            </h3>
            <p className="text-xs text-stone-600 mt-1">
              Did you enjoy the mountain views, warm rooms, or temple darshan? We would love to hear from you.
            </p>

            {submitted ? (
              <div className="my-8 text-center p-6 bg-emerald-50 border border-emerald-200 rounded-xl space-y-2">
                <span className="text-3xl">🙏</span>
                <h4 className="font-bold text-emerald-950 text-sm">Thank You for Your Review!</h4>
                <p className="text-xs text-emerald-800">
                  {serverPersistence
                    ? 'Your review has been received and will appear on the guest board once our team approves it. Har Har Mahadev!'
                    : 'Your review and rating have been added to the guest board. Har Har Mahadev!'}
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="mt-2 text-xs font-bold text-emerald-900 underline"
                >
                  Submit another review
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-5 space-y-3.5 text-xs">
                <input type="text" name="website" value={website} onChange={(e) => setWebsite(e.target.value)} tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 opacity-0" />
                
                {/* STAR RATING PICKER */}
                <div>
                  <span className="block text-xs font-bold text-stone-800 mb-1.5">Your Rating *</span>
                  <div className="flex items-center gap-2" role="radiogroup" aria-label="Rating">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        aria-pressed={star === rating}
                        className={`text-2xl transition hover:scale-110 ${
                          star <= rating ? 'text-amber-500' : 'text-stone-300'
                        }`}
                        aria-label={`${star} star${star === 1 ? '' : 's'}`}
                      >
                        <span aria-hidden="true">★</span>
                      </button>
                    ))}
                    <span className="text-xs font-bold text-stone-600 ml-2">
                      {rating === 5 ? 'Exceptional (5/5)' : rating === 4 ? 'Very Good (4/5)' : `${rating} Stars`}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="review-name" className="block font-bold text-stone-700 mb-1">Your Full Name *</label>
                    <input
                      id="review-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Ramesh Joshi"
                      className="w-full p-2.5 rounded-lg border border-stone-300 bg-white focus:outline-emerald-800"
                    />
                  </div>

                  <div>
                    <label htmlFor="review-city" className="block font-bold text-stone-700 mb-1">Your City / State</label>
                    <input
                      id="review-city"
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="e.g. Delhi, Haldwani, Mumbai"
                      className="w-full p-2.5 rounded-lg border border-stone-300 bg-white focus:outline-emerald-800"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="review-service" className="block font-bold text-stone-700 mb-1">Service Experienced</label>
                  <select
                    id="review-service"
                    value={serviceReviewed}
                    onChange={(e) => setServiceReviewed(e.target.value)}
                    className="w-full p-2.5 rounded-lg border border-stone-300 bg-white focus:outline-emerald-800 font-medium"
                  >
                    <option>Room Stay & Temple Darshan</option>
                    <option>Satvik Pahadi Food & Kumaoni Thali</option>
                    <option>Kathgodam Mountain Cab Transfer</option>
                    <option>Vridh Jageshwar Guided Trek</option>
                    <option>Complete Family Spiritual Package</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="review-experience" className="block font-bold text-stone-700 mb-1">Your Experience / Review *</label>
                  <textarea
                    id="review-experience"
                    rows={4}
                    required
                    value={experience}
                    onChange={(e) => setExperience(e.target.value)}
                    placeholder="Tell future visitors about room comfort, heaters, geysers, food, staff warmth, or closeness to the temple..."
                    className="w-full p-2.5 rounded-lg border border-stone-300 bg-white focus:outline-emerald-800"
                  ></textarea>
                </div>

                {errorMessage && (
                  <div role="alert" className="rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-[11px] font-semibold text-red-800">
                    {errorMessage}
                  </div>
                )}

                <TurnstileWidget onToken={setCaptchaToken} className="flex justify-center" />

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3 bg-[#0B2B20] hover:bg-[#164E3D] text-white font-bold rounded-xl shadow-xs transition flex items-center justify-center gap-2"
                >
                  {isSubmitting ? (
                    <>
                      <OmLoader size="xs" />
                      <span>Submitting…</span>
                    </>
                  ) : (
                    'Post Your Review & Rating'
                  )}
                </button>
              </form>
            )}
          </div>

          <p className="text-[10px] text-stone-500 mt-4 text-center">
            {serverPersistence
              ? 'Reviews are screened by hotel management before they appear publicly.'
              : 'Guest reviews are monitored by hotel management.'}
          </p>
        </div>
      </div>
    </section>
  );
}
