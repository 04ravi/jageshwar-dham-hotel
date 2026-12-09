'use client';

import { useState, useEffect, useMemo, type ReactNode } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useHotel } from '@/context/HotelContext';
import { Room, TaxiRoute, normalizeRoomImages } from '@/data/mockData';
import {
  BOOKING_LIMITS,
  CONTACT,
  SITE_BRAND,
  SITE_DOMAIN,
  telUrl,
  whatsappUrl,
} from '@/lib/site';
import { isRoomBlocked, type UnavailableRange } from '@/lib/availability-core';
import BookingSummaryModal from '@/components/BookingSummaryModal';
import BookingLookupModal from '@/components/BookingLookupModal';
import EnquiryModal from '@/components/EnquiryModal';
import GuestFeedback from '@/components/GuestFeedback';
import ThemeToggle from '@/components/ThemeToggle';
import OmLoader from '@/components/OmLoader';
import TurnstileWidget from '@/components/TurnstileWidget';
import Reveal from '@/components/Reveal';

export default function HomeClient({
  seoContent,
}: Readonly<{ seoContent: ReactNode }>) {
  const { rooms, taxiRoutes, foodMenu, treks, addBooking, bookings, reviews } = useHotel();

  // Active Service Tab
  const [activeTab, setActiveTab] = useState<'rooms' | 'taxi' | 'food' | 'treks'>('rooms');

  // Room Filters (Requirement 12)
  const [distanceFilter, setDistanceFilter] = useState<'ALL' | 'UNDER_200M' | '200_TO_400M' | 'ABOVE_400M'>('ALL');
  const [priceFilter, setPriceFilter] = useState<'ALL' | 'UNDER_2500' | '2500_TO_4500' | 'ABOVE_4500'>('ALL');
  const [sortBy, setSortBy] = useState<'DISTANCE_ASC' | 'PRICE_ASC' | 'PRICE_DESC'>('DISTANCE_ASC');

  // Dates & Guest Selection (default to an upcoming stay, not a stale hardcoded date)
  const today = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  const toIso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const tomorrow = new Date(today); tomorrow.setDate(today.getDate() + 1);
  const dayAfter = new Date(today); dayAfter.setDate(today.getDate() + 3);
  const [checkIn, setCheckIn] = useState(() => toIso(tomorrow));
  const [checkOut, setCheckOut] = useState(() => toIso(dayAfter));
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);

  // Cart / Booking State (Requirement 1)
  // Start with no room selected so a first-time visitor never sees a pre-filled
  // booking amount. A room is only added when the guest chooses one.
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const selectedRoom = useMemo<Room | null>(() => {
    if (!selectedRoomId) return null;
    return rooms.find(r => r.id === selectedRoomId) ?? null;
  }, [rooms, selectedRoomId]);
  const [selectedTaxi, setSelectedTaxi] = useState<{ route: TaxiRoute; vehicle: 'Sedan' | 'SUV'; pickupTime?: string } | null>(null);
  const [selectedFood, setSelectedFood] = useState<{ [id: string]: number }>({});
  const [selectedTreks, setSelectedTreks] = useState<{ [id: string]: number }>({});

  // Guest Identification & Checkout Details (Requirement 5)
  const [guestName, setGuestName] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [acceptedRefundPolicy, setAcceptedRefundPolicy] = useState(false);
  const [specialRequests, setSpecialRequests] = useState('');
  const [captchaToken, setCaptchaToken] = useState('');
  const [website, setWebsite] = useState('');

  // Modals
  const [isCheckoutDrawerOpen, setIsCheckoutDrawerOpen] = useState(false);
  const [isEnquiryOpen, setIsEnquiryOpen] = useState(false);
  const [isLookupOpen, setIsLookupOpen] = useState(false);
  const [confirmedBookingId, setConfirmedBookingId] = useState<string | null>(null);
  const [isSubmittingBooking, setIsSubmittingBooking] = useState(false);
  const [unavailableRanges, setUnavailableRanges] = useState<UnavailableRange[]>([]);

  // Load privacy-safe blocked date ranges so room labels reflect the chosen dates.
  useEffect(() => {
    let cancelled = false;
    fetch('/api/availability', { cache: 'no-store' })
      .then((response) => (response.ok ? response.json() : null))
      .then((data: { unavailable?: UnavailableRange[] } | null) => {
        if (!cancelled && Array.isArray(data?.unavailable)) {
          setUnavailableRanges(data.unavailable);
        }
      })
      .catch(() => null);
    return () => {
      cancelled = true;
    };
  }, []);

  // Nights calculation
  const nights = useMemo(() => {
    const d1 = new Date(checkIn);
    const d2 = new Date(checkOut);
    const diff = Math.round((d2.getTime() - d1.getTime()) / (1000 * 60 * 60 * 24));
    return diff > 0 ? diff : 1;
  }, [checkIn, checkOut]);

  // Filtered & Sorted Rooms (Requirement 12)
  const filteredRooms = useMemo(() => {
    const list = rooms.filter((room) => {
      // Distance filter
      if (distanceFilter === 'UNDER_200M' && room.distanceMeters > 200) return false;
      if (distanceFilter === '200_TO_400M' && (room.distanceMeters <= 200 || room.distanceMeters > 400)) return false;
      if (distanceFilter === 'ABOVE_400M' && room.distanceMeters <= 400) return false;

      // Price filter
      if (priceFilter === 'UNDER_2500' && room.pricePerNight >= 2500) return false;
      if (priceFilter === '2500_TO_4500' && (room.pricePerNight < 2500 || room.pricePerNight > 4500)) return false;
      if (priceFilter === 'ABOVE_4500' && room.pricePerNight <= 4500) return false;

      return true;
    });

    // Sorting
    return [...list].sort((a, b) => {
      if (sortBy === 'DISTANCE_ASC') return a.distanceMeters - b.distanceMeters;
      if (sortBy === 'PRICE_ASC') return a.pricePerNight - b.pricePerNight;
      if (sortBy === 'PRICE_DESC') return b.pricePerNight - a.pricePerNight;
      return 0;
    });
  }, [rooms, distanceFilter, priceFilter, sortBy]);

  // Financial Calculations
  const roomTotal = selectedRoom ? selectedRoom.pricePerNight * nights : 0;
  const taxiTotal = selectedTaxi
    ? (selectedTaxi.vehicle === 'SUV' ? selectedTaxi.route.priceSUV : selectedTaxi.route.priceSedan)
    : 0;

  const foodTotal = Object.entries(selectedFood).reduce((sum, [id, qty]) => {
    const item = foodMenu.find((f) => f.id === id);
    return sum + (item ? item.price * qty : 0);
  }, 0);

  const trekTotal = Object.entries(selectedTreks).reduce((sum, [id, qty]) => {
    const trek = treks.find((t) => t.id === id);
    return sum + (trek ? trek.pricePerPerson * qty : 0);
  }, 0);

  const subtotal = roomTotal + taxiTotal + foodTotal + trekTotal;
  const estimatedTotal = subtotal;

  // Capacity validation: both adults and children count against the room limits.
  const isCapacityExceeded = selectedRoom
    ? adults > selectedRoom.capacityAdults || children > selectedRoom.capacityChildren
    : false;

  const roomIsBlocked = (roomId: string) =>
    isRoomBlocked(roomId, checkIn, checkOut, unavailableRanges);


  // Validate and record the booking request. No online payment is collected.
  const handleSubmitBooking = async () => {
    if (!selectedRoom) {
      alert('Please select a room to proceed.');
      return;
    }
    if (selectedRoom.status === 'Maintenance') {
      alert(`"${selectedRoom.name}" is currently under maintenance. Please choose another room.`);
      return;
    }
    if (!guestName.trim()) {
      alert('Please enter the primary guest name.');
      return;
    }
    if (!guestPhone.trim()) {
      alert('Please enter your WhatsApp contact number.');
      return;
    }
    if (!/^[6-9]\d{9}$/.test(guestPhone.replace(/[^\d]/g, '').replace(/^91/, ''))) {
      alert('Enter a valid 10-digit Indian mobile number.');
      return;
    }
    if (guestEmail.trim() && !/^[^\s@<>()]+@[^\s@<>]+\.[a-z]{2,}$/i.test(guestEmail.trim())) {
      alert('Please enter a valid email address, or leave it blank.');
      return;
    }
    if (!acceptedRefundPolicy) {
      alert('Please agree to the Privacy Policy, Terms and cancellation policy.');
      return;
    }
    if (checkOut <= checkIn) {
      alert('Check-out must be after check-in.');
      return;
    }
    const todayIso = new Date().toISOString().slice(0, 10);
    if (checkIn < todayIso) {
      alert('Check-in date cannot be in the past.');
      return;
    }
    if (nights > BOOKING_LIMITS.maxNights) {
      alert(`Online bookings are limited to ${BOOKING_LIMITS.maxNights} nights. Please call reception for a longer stay.`);
      return;
    }
    if (roomIsBlocked(selectedRoom.id)) {
      alert('That room is already taken for the selected dates. Please choose different dates or another room.');
      return;
    }
    if (isCapacityExceeded) {
      alert(
        `"${selectedRoom.name}" accommodates up to ${selectedRoom.capacityAdults} adults and ${selectedRoom.capacityChildren} ${selectedRoom.capacityChildren === 1 ? 'child' : 'children'}. Please adjust guests or choose a larger room.`,
      );
      return;
    }

    setIsSubmittingBooking(true);

    try {
      const foodList = Object.entries(selectedFood)
        .filter(([, qty]) => qty > 0)
        .map(([id, quantity]) => {
          const item = foodMenu.find((f) => f.id === id)!;
          return { item, quantity };
        });

      const trekList = Object.entries(selectedTreks)
        .filter(([, qty]) => qty > 0)
        .map(([id, participants]) => {
          const trek = treks.find((t) => t.id === id)!;
          return { trek, participants };
        });

      const newBooking = await addBooking({
        source: 'ONLINE_GUEST',
        guestName,
        guestEmail,
        guestPhone,
        checkIn,
        checkOut,
        nights,
        adults,
        children,
        room: selectedRoom,
        taxi: selectedTaxi || undefined,
        foodItems: foodList.length > 0 ? foodList : undefined,
        treks: trekList.length > 0 ? trekList : undefined,
        roomAmount: roomTotal,
        taxiAmount: taxiTotal,
        foodAmount: foodTotal,
        trekAmount: trekTotal,
        subtotal,
        totalAmount: estimatedTotal,
        bookingStatus: 'CONFIRMED',
        acceptedRefundPolicy,
        specialRequests,
        turnstileToken: captchaToken,
        website,
      });

      setIsCheckoutDrawerOpen(false);
      setConfirmedBookingId(newBooking.id);
      setUnavailableRanges((previous) => [
        ...previous,
        { roomId: selectedRoom.id, checkIn, checkOut },
      ]);
    } catch (error) {
      alert(error instanceof Error ? error.message : 'We could not record your booking. Please try again or contact reception.');
    } finally {
      setIsSubmittingBooking(false);
    }
  };

  const confirmedBooking = bookings.find((b) => b.id === confirmedBookingId);

  const approvedReviews = reviews.filter((r) => r.is_approved !== false);
  const reviewAverage = approvedReviews.length
    ? (approvedReviews.reduce((sum, r) => sum + r.rating, 0) / approvedReviews.length).toFixed(1)
    : null;

  // Open the folio only when a room is chosen; otherwise guide the guest to the rooms.
  const handleReviewBooking = () => {
    if (!selectedRoom) {
      setActiveTab('rooms');
      document.getElementById('rooms')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    setIsCheckoutDrawerOpen(true);
  };

  // Guest-friendly availability label. Guests never see internal words like
  // "Engaged", "Occupied" or "On Cleaning".
  const renderRoomStatusBadge = (room: Room) => {
    if (room.status === 'Maintenance') {
      return (
        <span className="inline-flex items-center gap-1 rounded-full border border-red-300 bg-red-100 px-2.5 py-0.5 text-[11px] font-bold text-red-900">
          <span aria-hidden="true">🛠️</span>
          <span>Temporarily unavailable</span>
        </span>
      );
    }
    if (roomIsBlocked(room.id)) {
      return (
        <span className="inline-flex items-center gap-1 rounded-full border border-stone-300 bg-stone-200 px-2.5 py-0.5 text-[11px] font-bold text-stone-800">
          <span aria-hidden="true">🔒</span>
          <span>Not available for selected dates</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-300 bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-900">
        <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
        <span>Available for selected dates</span>
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-stone-900 font-sans selection:bg-amber-100 selection:text-emerald-950 pb-20">
      
      {/* 1. TOP ANNOUNCEMENT BAR */}
      <div className="bg-[#0B2B20] text-emerald-200/90 text-xs py-2.5 px-4 sm:px-8 border-b border-emerald-900/60">
        <div className="max-w-7xl mx-auto flex flex-wrap justify-between items-center gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span className="font-medium text-emerald-100">Jageshwar Dham, Almora, Uttarakhand</span>
            <span className="hidden sm:inline text-emerald-500">•</span>
            <span className="hidden sm:inline text-stone-300">2 Mins Walk to Ancient 125 Shiva Temples</span>
          </div>

          <div className="flex items-center gap-4 text-stone-300">
            <button
              onClick={() => setIsEnquiryOpen(true)}
              className="text-amber-300 hover:underline font-semibold flex items-center gap-1"
            >
              <span>✉️</span>
              <span>Direct Query</span>
            </button>
            <span className="hidden sm:inline">|</span>
            <a
              href={whatsappUrl("Namaste! I have an inquiry regarding rooms at Jageshwar Dham.")}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-amber-300 transition font-medium flex items-center gap-1"
            >
              <span>💬</span>
              <span>WhatsApp {CONTACT.phone}</span>
            </a>
            <span className="hidden sm:inline">|</span>
            <Link href="/about" className="hover:text-amber-300 transition font-medium hidden sm:inline">
              Temple Guide
            </Link>
          </div>
        </div>
      </div>

      {/* 2. MAIN NAVBAR */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#EAE5DE] shadow-2xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-3.5 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#0B2B20] to-[#184E38] text-white flex items-center justify-center text-xl shadow-md group-hover:scale-105 transition">
              <span aria-hidden="true">🌲</span>
            </div>
            <div>
              <span className="font-serif text-xl sm:text-2xl font-bold tracking-tight text-[#0B2B20] block">
                {SITE_BRAND}
              </span>
              <span className="text-[10px] sm:text-[11px] uppercase tracking-widest text-stone-500 font-semibold block">
                Jageshwar Stays • Cabs • Satvik Food • Treks
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Tabs (Requirement 1) */}
          <div className="hidden md:flex items-center gap-1 bg-[#F4EFEA] p-1.5 rounded-full border border-[#E5DFD5]">
            <button
              onClick={() => setActiveTab('rooms')}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition ${
                activeTab === 'rooms' ? 'bg-[#0B2B20] text-white shadow-xs' : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <span aria-hidden="true">🛏️</span> Rooms &amp; Suites
            </button>
            <button
              onClick={() => setActiveTab('taxi')}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition ${
                activeTab === 'taxi' ? 'bg-[#0B2B20] text-white shadow-xs' : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <span aria-hidden="true">🚖</span> Taxi
            </button>
            <button
              onClick={() => setActiveTab('food')}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition ${
                activeTab === 'food' ? 'bg-[#0B2B20] text-white shadow-xs' : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <span aria-hidden="true">🍲</span> Food
            </button>
            <button
              onClick={() => setActiveTab('treks')}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition ${
                activeTab === 'treks' ? 'bg-[#0B2B20] text-white shadow-xs' : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <span aria-hidden="true">🥾</span> Treks
            </button>
            <a href="#reviews" className="px-4 py-1.5 rounded-full text-xs font-semibold text-stone-600 hover:text-[#0B2B20] transition">
              <span aria-hidden="true">⭐</span> Reviews
            </a>
            <Link href="/pooja" className="px-4 py-1.5 rounded-full text-xs font-semibold text-stone-600 hover:text-[#0B2B20] transition">
              <span aria-hidden="true">🕉️</span> Pooja
            </Link>
            <Link href="/about" className="px-4 py-1.5 rounded-full text-xs font-semibold text-stone-600 hover:text-[#0B2B20] transition">
              Travel Guide
            </Link>
          </div>

          {/* Cart / Booking Summary Quick Action */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsLookupOpen(true)}
              className="hidden rounded-lg border border-[#EAE5DE] px-3 py-1.5 text-xs font-semibold text-stone-600 transition hover:border-[#C59B27] hover:text-[#0B2B20] sm:inline-block dark:text-stone-300"
            >
              Find my booking
            </button>
            <ThemeToggle />
            <button
              onClick={() => setIsCheckoutDrawerOpen(true)}
              className="relative bg-[#0B2B20] hover:bg-[#164E3D] text-white text-xs font-bold px-4 py-2 rounded-xl shadow-xs transition flex items-center gap-2"
            >
              <span><span aria-hidden="true">🛎️</span> My Booking</span>
              {selectedRoom && estimatedTotal > 0 && (
                <span className="bg-[#C59B27] text-stone-950 font-black px-2 py-0.5 rounded-md text-[11px]">
                  ₹{estimatedTotal.toLocaleString('en-IN')}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* 3. HERO BANNER & SEARCH BAR */}
      <section id="booking" className="relative overflow-hidden bg-gradient-to-br from-[#0B2B20] via-[#144837] to-[#1c5744] text-white px-4 sm:px-8 py-16 sm:py-20 scroll-mt-24">
        <div className="max-w-6xl mx-auto space-y-6 text-center">
          
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-400/20 border border-amber-400/40 text-amber-300 text-xs font-bold uppercase tracking-wider">
            <span aria-hidden="true">🕉️</span> Sacred Heritage Valley · Linked to the Nagesh Jyotirlinga tradition
            <span>•</span>
            <span>Just 2 Minutes from Temple Shrines</span>
          </div>

          <h1 className="font-serif text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-tight max-w-4xl mx-auto">
            Sacred Stays &amp; Himalayan Trails near Jageshwar Dham Temple
          </h1>

          <p className="text-sm sm:text-base text-emerald-100 max-w-2xl mx-auto leading-relaxed">
            Experience serene deodar forest rooms, 24/7 hot water geysers, electric kettles, authentic Kumaoni thalis, and trusted mountain cabs for temple darshan and peaceful stays.
          </p>

          <a
            href="#reviews"
            className="inline-flex flex-wrap items-center justify-center gap-2 rounded-full bg-white/10 hover:bg-white/15 border border-white/20 px-4 py-1.5 text-xs font-bold text-white transition"
          >
            {reviewAverage && (
              <span className="text-amber-300 tracking-wider">
                <span aria-hidden="true">★★★★★</span>
                <span className="sr-only">Five star rating</span>
              </span>
            )}
            <span>
              {reviewAverage
                ? `${reviewAverage} guest rating`
                : 'Read guest reviews'}
            </span>
            {approvedReviews.length > 0 && (
              <span className="text-emerald-200 font-semibold">
                · {approvedReviews.length} review{approvedReviews.length === 1 ? '' : 's'}
              </span>
            )}
          </a>

          {/* FLOATING BOOKING & DATES BAR */}
          <div className="mt-8 max-w-4xl mx-auto bg-white text-stone-900 rounded-2xl p-4 sm:p-5 shadow-2xl border border-stone-200">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-left">
              
              <div>
                <label htmlFor="stay-checkin" className="block text-[10px] font-bold uppercase tracking-wider text-stone-500 mb-1">
                  <span aria-hidden="true">📅</span> Check-In Date
                </label>
                <input
                  id="stay-checkin"
                  type="date"
                  min={toIso(new Date())}
                  value={checkIn}
                  onChange={(e) => {
                    const value = e.target.value;
                    setCheckIn(value);
                    if (value && checkOut <= value) {
                      const next = new Date(`${value}T00:00:00`);
                      next.setDate(next.getDate() + 1);
                      setCheckOut(toIso(next));
                    }
                  }}
                  className="w-full p-2.5 rounded-xl border border-stone-300 text-xs font-bold bg-[#FAF8F5] focus:outline-emerald-800"
                />
              </div>

              <div>
                <label htmlFor="stay-checkout" className="block text-[10px] font-bold uppercase tracking-wider text-stone-500 mb-1">
                  <span aria-hidden="true">📅</span> Check-Out Date
                </label>
                <input
                  id="stay-checkout"
                  type="date"
                  min={checkIn}
                  value={checkOut}
                  onChange={(e) => setCheckOut(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-stone-300 text-xs font-bold bg-[#FAF8F5] focus:outline-emerald-800"
                />
              </div>

              <div>
                <span className="block text-[10px] font-bold uppercase tracking-wider text-stone-500 mb-1">
                  <span aria-hidden="true">👥</span> Guests &amp; Occupancy
                </span>
                <div className="flex gap-2">
                  <select
                    aria-label="Adults"
                    value={adults}
                    onChange={(e) => setAdults(Number(e.target.value))}
                    className="w-1/2 p-2.5 rounded-xl border border-stone-300 text-xs font-bold bg-[#FAF8F5]"
                  >
                    {[1, 2, 3, 4, 5, 6].map((num) => (
                      <option key={num} value={num}>{num} Adult{num > 1 ? 's' : ''}</option>
                    ))}
                  </select>
                  <select
                    aria-label="Children"
                    value={children}
                    onChange={(e) => setChildren(Number(e.target.value))}
                    className="w-1/2 p-2.5 rounded-xl border border-stone-300 text-xs font-bold bg-[#FAF8F5]"
                  >
                    {[0, 1, 2, 3].map((num) => (
                      <option key={num} value={num}>{num} Kid{num > 1 ? 's' : ''}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex items-end">
                <button
                  type="button"
                  onClick={handleReviewBooking}
                  className="w-full py-2.5 px-4 bg-[#0B2B20] hover:bg-[#164E3D] text-white text-xs font-bold rounded-xl shadow-md transition flex items-center justify-center gap-1.5"
                >
                  {selectedRoom ? (
                    <span>✓ Review ({nights} Night{nights > 1 ? 's' : ''})</span>
                  ) : (
                    <span>🛏️ Choose a Room</span>
                  )}
                </button>
              </div>
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-stone-500">
              <span>No online payment · Reception confirms by phone/WhatsApp</span>
              <button
                type="button"
                onClick={() => setIsLookupOpen(true)}
                className="font-semibold text-emerald-800 underline underline-offset-2 hover:text-emerald-950"
              >
                Already booked? Find my booking →
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 4. KEY AMENITIES SHOWCASE BANNER (Requirement 11) */}
      <section className="bg-white border-b border-[#EAE5DE] py-6 px-4 sm:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 text-center">
            <div className="p-3 rounded-xl bg-[#FAF8F5] border border-stone-200/70 space-y-1">
              <span className="text-2xl">📶</span>
              <h4 className="font-bold text-xs text-[#0B2B20]">Free High-Speed Wi-Fi</h4>
              <p className="text-[10px] text-stone-500">Optical fiber internet in hills</p>
            </div>

            <div className="p-3 rounded-xl bg-[#FAF8F5] border border-stone-200/70 space-y-1">
              <span className="text-2xl">♨️</span>
              <h4 className="font-bold text-xs text-[#0B2B20]">24/7 Hot Water Geyser</h4>
              <p className="text-[10px] text-stone-500">Continuous hot mountain water</p>
            </div>

            <div className="p-3 rounded-xl bg-[#FAF8F5] border border-stone-200/70 space-y-1">
              <span className="text-2xl">🫖</span>
              <h4 className="font-bold text-xs text-[#0B2B20]">Electric Kettle & Teas</h4>
              <p className="text-[10px] text-stone-500">Complimentary Kumaoni herbal teas</p>
            </div>

            <div className="p-3 rounded-xl bg-[#FAF8F5] border border-stone-200/70 space-y-1">
              <span className="text-2xl">🔥</span>
              <h4 className="font-bold text-xs text-[#0B2B20]">Heaters & Warm Quilts</h4>
              <p className="text-[10px] text-stone-500">Electric blankets & room heaters</p>
            </div>

            <div className="p-3 rounded-xl bg-[#FAF8F5] border border-stone-200/70 space-y-1">
              <span className="text-2xl">🌲</span>
              <h4 className="font-bold text-xs text-[#0B2B20]">Forest Balconies</h4>
              <p className="text-[10px] text-stone-500">Deodar pine views & crisp air</p>
            </div>

            <div className="p-3 rounded-xl bg-[#FAF8F5] border border-stone-200/70 space-y-1">
              <span className="text-2xl">🕉️</span>
              <h4 className="font-bold text-xs text-[#0B2B20]">Temple Darshan Help</h4>
              <p className="text-[10px] text-stone-500">Aarti timing & puja coordination</p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. MAIN CONTENT AREA WITH 4 SERVICE TABS */}
      <main id="rooms" className="max-w-7xl mx-auto px-4 sm:px-8 py-10 scroll-mt-24">
        
        {/* MOBILE SERVICE TABS */}
        <div className="flex md:hidden overflow-x-auto gap-2 pb-4 mb-6 scrollbar-none">
          <button
            onClick={() => setActiveTab('rooms')}
            className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition ${
              activeTab === 'rooms' ? 'bg-[#0B2B20] text-white shadow-xs' : 'bg-white text-stone-700 border'
            }`}
          >
            🛏️ Rooms & Suites
          </button>
          <button
            onClick={() => setActiveTab('taxi')}
            className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition ${
              activeTab === 'taxi' ? 'bg-[#0B2B20] text-white shadow-xs' : 'bg-white text-stone-700 border'
            }`}
          >
            🚖 Taxi Transfers ({taxiRoutes.length})
          </button>
          <button
            onClick={() => setActiveTab('food')}
            className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition ${
              activeTab === 'food' ? 'bg-[#0B2B20] text-white shadow-xs' : 'bg-white text-stone-700 border'
            }`}
          >
            🍲 Pahadi Food ({foodMenu.length})
          </button>
          <button
            onClick={() => setActiveTab('treks')}
            className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition ${
              activeTab === 'treks' ? 'bg-[#0B2B20] text-white shadow-xs' : 'bg-white text-stone-700 border'
            }`}
          >
            🥾 Sacred Treks ({treks.length})
          </button>
          <a
            href="#reviews"
            className="px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition bg-white text-stone-700 border"
          >
            ⭐ Reviews
          </a>
        </div>

        {/* ========================================================================= */}
        {/* TAB 1: ROOMS & SUITES (Requirements 1, 10, 11, 12)                       */}
        {/* ========================================================================= */}
        {activeTab === 'rooms' && (
          <div className="space-y-6">
            
            {/* FILTER TOOLBAR: DISTANCE & PRICE (Requirement 12) */}
            <div className="bg-white p-4 sm:p-5 rounded-2xl border border-[#EAE5DE] shadow-2xs space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                
                {/* Distance Filter */}
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-stone-700">📍 Temple Distance:</span>
                  <div className="flex flex-wrap gap-1 text-xs">
                    {[
                      { key: 'ALL', label: 'All Distances' },
                      { key: 'UNDER_200M', label: '🚶 < 200m (2 Mins Walk)' },
                      { key: '200_TO_400M', label: '200m - 400m' },
                      { key: 'ABOVE_400M', label: '> 400m (Ridge View)' },
                    ].map((tab) => (
                      <button
                        key={tab.key}
                        onClick={() => setDistanceFilter(tab.key as typeof distanceFilter)}
                        className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
                          distanceFilter === tab.key
                            ? 'bg-[#0B2B20] text-white'
                            : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Price Filter */}
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-stone-700">💰 Price Range:</span>
                  <div className="flex flex-wrap gap-1 text-xs">
                    {[
                      { key: 'ALL', label: 'All' },
                      { key: 'UNDER_2500', label: '< ₹2,500' },
                      { key: '2500_TO_4500', label: '₹2,500 - ₹4,500' },
                      { key: 'ABOVE_4500', label: '> ₹4,500' },
                    ].map((tab) => (
                      <button
                        key={tab.key}
                        onClick={() => setPriceFilter(tab.key as typeof priceFilter)}
                        className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
                          priceFilter === tab.key
                            ? 'bg-[#0B2B20] text-white'
                            : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Sort Dropdown */}
                <div className="flex items-center gap-2 ml-auto">
                  <span className="text-xs font-bold text-stone-700">Sort:</span>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                    className="p-1.5 rounded-lg border text-xs font-semibold bg-stone-50"
                  >
                    <option value="DISTANCE_ASC">Closest to Temple First</option>
                    <option value="PRICE_ASC">Price: Low to High</option>
                    <option value="PRICE_DESC">Price: High to Low</option>
                  </select>
                </div>
              </div>
            </div>

            {/* ROOMS GRID */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredRooms.map((room) => {
                const isSelected = selectedRoom?.id === room.id;
                const isUnavailable = room.status === 'Maintenance' || roomIsBlocked(room.id);
                const isAvailable = !isUnavailable;

                return (
                  <article
                    key={room.id}
                    className={`rounded-3xl overflow-hidden bg-white border transition duration-300 flex flex-col justify-between ${
                      isSelected
                        ? 'border-emerald-700 ring-2 ring-emerald-700 shadow-md'
                        : 'border-[#EAE5DE] hover:shadow-md'
                    }`}
                  >
                    <div>
                      {/* Room Image & Status Overlay */}
                      <div className="relative h-56 w-full overflow-hidden bg-stone-100">
                        {/* eslint-disable-next-line @next/next/no-img-element -- room images may be data URLs or admin-uploaded URLs */}
                        <img
                          src={room.image}
                          alt={`${room.name} — ${room.view} at Jageshwar Stays`}
                          className="absolute inset-0 h-full w-full object-cover transition duration-500 hover:scale-105"
                          loading="lazy"
                        />
                        
                        {/* Live Status Badge (Requirement 10) */}
                        <div className="absolute top-3 left-3">
                          {renderRoomStatusBadge(room)}
                        </div>

                        {/* Photo count */}
                        {normalizeRoomImages(room).length > 1 && (
                          <div className="absolute top-3 right-3 bg-black/70 text-white text-[10px] font-bold px-2 py-1 rounded-lg">
                            {normalizeRoomImages(room).length} photos
                          </div>
                        )}

                        {/* Distance from Temple Pin */}
                        <div className="absolute bottom-3 left-3 bg-black/75 backdrop-blur-xs text-white text-[11px] font-bold px-2.5 py-1 rounded-lg flex items-center gap-1">
                          <span>📍</span>
                          <span>{room.distanceFromTemple}</span>
                        </div>

                        {/* Price Badge */}
                        <div className="absolute bottom-3 right-3 bg-[#0B2B20] text-amber-300 text-xs font-black px-3 py-1 rounded-lg shadow-sm">
                          ₹{room.pricePerNight.toLocaleString('en-IN')}{' '}
                          <span className="text-[10px] text-stone-300 font-normal">/ night</span>
                        </div>
                      </div>
                      {normalizeRoomImages(room).length > 1 && (
                        <div className="flex gap-1.5 overflow-x-auto px-4 pt-3 pb-1">
                          {normalizeRoomImages(room).slice(0, 6).map((img, idx) => (
                            <div key={`${room.id}-thumb-${idx}`} className="relative h-12 w-14 shrink-0 overflow-hidden rounded-md border border-stone-200 bg-stone-100" title={img.label}>
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img src={img.url} alt={img.label || `Photo ${idx + 1}`} className="h-full w-full object-cover" loading="lazy" />
                              <span className="absolute inset-x-0 bottom-0 bg-black/55 px-0.5 py-px text-[7px] font-semibold text-white truncate text-center">{img.label}</span>
                            </div>
                          ))}
                          {normalizeRoomImages(room).length > 6 && (
                            <div className="h-12 w-14 shrink-0 rounded-md border border-stone-200 bg-stone-50 flex items-center justify-center text-[10px] font-bold text-stone-600">
                              +{normalizeRoomImages(room).length - 6}
                            </div>
                          )}
                        </div>
                      )}

                      {/* Content */}
                      <div className="p-5 space-y-3">
                        <div className="flex justify-between items-start">
                          <div>
                            <span className="text-[10px] uppercase font-bold text-amber-800 tracking-wider">
                              {room.category} Room
                            </span>
                            <h3 className="font-serif text-lg font-bold text-[#0B2B20]">{room.name}</h3>
                          </div>
                          <span className="text-[11px] text-stone-500">
                            👥 {room.capacityAdults} adults
                            {room.capacityChildren > 0 ? ` · ${room.capacityChildren} children` : ''}
                          </span>
                        </div>

                        <p className="text-xs text-stone-600 line-clamp-2 leading-relaxed">
                          {room.description}
                        </p>

                        {/* Key Amenities (Requirement 11) */}
                        <div className="pt-2 border-t border-stone-100 space-y-1.5">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400 block">
                            Included Amenities
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            {room.amenities.slice(0, 4).map((amenity, idx) => (
                              <span
                                key={idx}
                                className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-[#FAF8F5] border border-stone-200 text-stone-700"
                              >
                                {amenity}
                              </span>
                            ))}
                            {room.amenities.length > 4 && (
                              <span className="text-[10px] text-stone-500 font-semibold self-center">
                                +{room.amenities.length - 4} more
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Booking Action Button */}
                    <div className="p-5 pt-0">
                      <button
                        type="button"
                        disabled={isUnavailable && !isSelected}
                        onClick={() => {
                          if (isUnavailable) return;
                          setSelectedRoomId(room.id);
                          setIsCheckoutDrawerOpen(true);
                        }}
                        className={`w-full py-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 ${
                          isSelected
                            ? 'bg-emerald-700 text-white shadow-xs'
                            : isAvailable
                            ? 'bg-[#0B2B20] hover:bg-[#164E3D] text-white shadow-xs'
                            : 'cursor-not-allowed bg-stone-200 text-stone-600'
                        }`}
                      >
                        {isSelected ? (
                          <>
                            <span>✓ Selected for Stay</span>
                            <span>(₹{(room.pricePerNight * nights).toLocaleString('en-IN')})</span>
                          </>
                        ) : isAvailable ? (
                          <>
                            <span>Reserve This Room</span>
                            <span aria-hidden="true">→</span>
                          </>
                        ) : (
                          <span>Not available for selected dates</span>
                        )}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 2: MOUNTAIN TAXI & TRANSFERS (Requirement 1)                          */}
        {/* ========================================================================= */}
        {activeTab === 'taxi' && (
          <div className="space-y-6">
            <div className="bg-gradient-to-r from-emerald-900 to-[#0B2B20] text-white p-6 rounded-3xl space-y-2">
              <span className="text-xs font-bold text-amber-300 uppercase tracking-widest">Safe Himalayan Mountain Cabs</span>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold">Chauffeured Railway & Airport Pickups</h2>
              <p className="text-xs sm:text-sm text-emerald-100 max-w-2xl leading-relaxed">
                Experienced hill drivers with commercial permits. Direct pickup from Kathgodam Railway Station or Pantnagar Airport right to our hotel reception.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {taxiRoutes.map((route) => {
                const isSelected = selectedTaxi?.route.id === route.id;

                return (
                  <article
                    key={route.id}
                    className={`bg-white p-6 rounded-3xl border transition flex flex-col justify-between ${
                      isSelected ? 'border-emerald-700 ring-2 ring-emerald-700 shadow-md' : 'border-[#EAE5DE] hover:shadow-md'
                    }`}
                  >
                    <div className="space-y-3">
                      <div className="flex justify-between items-start">
                        <div>
                          <span className="text-[10px] uppercase font-bold text-emerald-800 tracking-wider">
                            {route.distance} • ~{route.duration}
                          </span>
                          <h3 className="font-serif text-lg font-bold text-[#0B2B20]">
                            {route.from} ➔ {route.to}
                          </h3>
                        </div>
                        <span className="text-2xl">🚕</span>
                      </div>

                      <p className="text-xs text-stone-600 leading-relaxed">
                        {route.description}
                      </p>

                      <div className="grid grid-cols-2 gap-2 pt-2">
                        <button
                          type="button"
                          onClick={() => setSelectedTaxi({ route, vehicle: 'Sedan' })}
                          className={`p-3 rounded-xl border text-left transition ${
                            isSelected && selectedTaxi?.vehicle === 'Sedan'
                              ? 'border-emerald-600 bg-emerald-50 ring-2 ring-emerald-600'
                              : 'border-stone-200 bg-stone-50 hover:bg-stone-100'
                          }`}
                        >
                          <span className="block text-[10px] font-bold uppercase text-stone-500">Hatchback / Sedan (Dzire)</span>
                          <span className="text-sm font-black text-stone-900">₹{route.priceSedan.toLocaleString('en-IN')}</span>
                          <span className="block text-[10px] text-stone-500">Up to 4 Pax</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setSelectedTaxi({ route, vehicle: 'SUV' })}
                          className={`p-3 rounded-xl border text-left transition ${
                            isSelected && selectedTaxi?.vehicle === 'SUV'
                              ? 'border-emerald-600 bg-emerald-50 ring-2 ring-emerald-600'
                              : 'border-stone-200 bg-stone-50 hover:bg-stone-100'
                          }`}
                        >
                          <span className="block text-[10px] font-bold uppercase text-stone-500">Hill SUV (Innova / Bolero)</span>
                          <span className="text-sm font-black text-stone-900">₹{route.priceSUV.toLocaleString('en-IN')}</span>
                          <span className="block text-[10px] text-stone-500">Up to 6-7 Pax + Luggage</span>
                        </button>
                      </div>
                    </div>

                    <div className="pt-4 flex justify-between items-center text-xs">
                      {isSelected ? (
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-emerald-800">✓ Added: {selectedTaxi?.vehicle}</span>
                          <button
                            type="button"
                            onClick={() => setSelectedTaxi(null)}
                            className="text-stone-400 hover:text-red-600 underline text-[11px]"
                          >
                            Remove
                          </button>
                        </div>
                      ) : (
                        <span className="text-[11px] text-stone-500">Select Sedan or SUV above to add to cart</span>
                      )}
                      
                      <button
                        type="button"
                        onClick={() => setIsCheckoutDrawerOpen(true)}
                        className="text-xs font-bold text-emerald-900 hover:underline"
                      >
                        Review Cart →
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 3: LOCAL PAHADI FOOD & SATVIK MEALS (Requirement 1)                    */}
        {/* ========================================================================= */}
        {activeTab === 'food' && (
          <div className="space-y-6">
            <div className="bg-gradient-to-r from-amber-900 to-[#184E38] text-white p-6 rounded-3xl space-y-2">
              <span className="text-xs font-bold text-amber-300 uppercase tracking-widest">Kumaoni Kitchen & Pure Satvik Cuisine</span>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold">Authentic Pahadi Flavors</h2>
              <p className="text-xs sm:text-sm text-stone-200 max-w-2xl leading-relaxed">
                Freshly prepared with mountain harvest, pure cow ghee, and organic spices. Pure Satvik (no onion, no garlic) available for fasting devotees.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {foodMenu.map((item) => {
                const qty = selectedFood[item.id] || 0;

                return (
                  <article
                    key={item.id}
                    className="bg-white rounded-3xl border border-[#EAE5DE] overflow-hidden shadow-2xs hover:shadow-xs transition flex flex-col justify-between"
                  >
                    <div>
                      <div className="relative h-44 w-full overflow-hidden bg-stone-100">
                        <Image
                          src={item.image}
                          alt={`${item.name} — ${item.category} served at Jageshwar Stays`}
                          fill
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                          className="object-cover"
                        />
                      </div>
                      <div className="p-4 space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                            🟢 100% Veg / Satvik
                          </span>
                          <span className="text-xs font-black text-stone-900">₹{item.price}</span>
                        </div>
                        <h3 className="font-serif font-bold text-base text-[#0B2B20]">{item.name}</h3>
                        <p className="text-xs text-stone-600 line-clamp-3 leading-relaxed">{item.description}</p>
                      </div>
                    </div>

                    <div className="p-4 pt-0">
                      {qty === 0 ? (
                        <button
                          type="button"
                          onClick={() => setSelectedFood({ ...selectedFood, [item.id]: 1 })}
                          className="w-full py-2 bg-[#0B2B20] hover:bg-[#164E3D] text-white font-bold rounded-xl text-xs transition"
                        >
                          + Add to Stay Order
                        </button>
                      ) : (
                        <div className="flex items-center justify-between bg-emerald-50 border border-emerald-300 rounded-xl p-1">
                          <button
                            type="button"
                            onClick={() => setSelectedFood({ ...selectedFood, [item.id]: qty - 1 })}
                            className="w-8 h-8 rounded-lg bg-white text-stone-900 font-black shadow-2xs flex items-center justify-center"
                          >
                            -
                          </button>
                          <span className="font-bold text-xs text-emerald-950">{qty} Portions</span>
                          <button
                            type="button"
                            onClick={() => setSelectedFood({ ...selectedFood, [item.id]: qty + 1 })}
                            className="w-8 h-8 rounded-lg bg-[#0B2B20] text-white font-black shadow-2xs flex items-center justify-center"
                          >
                            +
                          </button>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 4: SACRED TREKS & GUIDED HIKES (Requirement 1)                        */}
        {/* ========================================================================= */}
        {activeTab === 'treks' && (
          <div className="space-y-6">
            <div className="bg-gradient-to-r from-emerald-950 to-[#0B2B20] text-white p-6 rounded-3xl space-y-2">
              <span className="text-xs font-bold text-amber-300 uppercase tracking-widest">Sacred Deodar Groves & Peak Views</span>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold">Guided Himalayan Treks & Nature Trails</h2>
              <p className="text-xs sm:text-sm text-emerald-100 max-w-2xl leading-relaxed">
                Hike to Vridh Jageshwar summit for 360° views of Nanda Devi and Trishul peaks with our certified mountain and heritage guides.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {treks.map((trek) => {
                const participants = selectedTreks[trek.id] || 0;

                return (
                  <article
                    key={trek.id}
                    className="bg-white rounded-3xl border border-[#EAE5DE] overflow-hidden shadow-2xs hover:shadow-xs transition flex flex-col justify-between"
                  >
                    <div>
                      <div className="relative h-48 w-full overflow-hidden bg-stone-100">
                        <Image
                          src={trek.image}
                          alt={`${trek.title} — guided trek near Jageshwar Dham`}
                          fill
                          sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                          className="object-cover"
                        />
                        <span className="absolute top-3 left-3 bg-black/70 backdrop-blur-xs text-white text-[10px] font-bold px-2 py-0.5 rounded">
                          {trek.difficulty} • {trek.duration}
                        </span>
                        <span className="absolute bottom-3 right-3 bg-[#0B2B20] text-amber-300 text-xs font-black px-2.5 py-1 rounded-lg">
                          ₹{trek.pricePerPerson} / person
                        </span>
                      </div>

                      <div className="p-5 space-y-3">
                        <h3 className="font-serif font-bold text-base text-[#0B2B20]">{trek.title}</h3>
                        <p className="text-xs text-stone-600 leading-relaxed">{trek.description}</p>

                        <div className="space-y-1 pt-1">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400 block">Includes:</span>
                          <ul className="text-[11px] text-stone-600 space-y-0.5">
                            {trek.includes.map((inc, idx) => (
                              <li key={idx} className="flex items-center gap-1.5">
                                <span className="text-emerald-700 font-bold">✓</span>
                                <span>{inc}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>

                    <div className="p-5 pt-0">
                      {participants === 0 ? (
                        <button
                          type="button"
                          onClick={() => setSelectedTreks({ ...selectedTreks, [trek.id]: adults })}
                          className="w-full py-2.5 bg-[#0B2B20] hover:bg-[#164E3D] text-white font-bold rounded-xl text-xs transition"
                        >
                          + Add Trek for {adults} Pax
                        </button>
                      ) : (
                        <div className="flex items-center justify-between bg-emerald-50 border border-emerald-300 rounded-xl p-1">
                          <button
                            type="button"
                            onClick={() => setSelectedTreks({ ...selectedTreks, [trek.id]: participants - 1 })}
                            className="w-8 h-8 rounded-lg bg-white text-stone-900 font-black shadow-2xs flex items-center justify-center"
                          >
                            -
                          </button>
                          <span className="font-bold text-xs text-emerald-950">{participants} Participants</span>
                          <button
                            type="button"
                            onClick={() => setSelectedTreks({ ...selectedTreks, [trek.id]: participants + 1 })}
                            className="w-8 h-8 rounded-lg bg-[#0B2B20] text-white font-black shadow-2xs flex items-center justify-center"
                          >
                            +
                          </button>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}
      </main>

      {/* 6. GUEST FEEDBACK & RATINGS SECTION (Requirement 7) */}
      <GuestFeedback />

      {/* 7. CHECKOUT DRAWER / CART (Requirements 1, 3, 5) */}
      {isCheckoutDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs">
          <div className="bg-white w-full max-w-xl h-full shadow-2xl overflow-y-auto flex flex-col justify-between p-6 space-y-6">
            
            {/* DRAWER HEADER */}
            <div>
              <div className="flex justify-between items-center border-b border-stone-200 pb-4">
                <div>
                  <h3 className="font-serif text-xl font-bold text-[#0B2B20]">Your Booking & Services Folio</h3>
                  <p className="text-xs text-stone-500">Jageshwar Stays • Direct Guest Checkout</p>
                </div>
                <button
                  onClick={() => setIsCheckoutDrawerOpen(false)}
                  className="w-8 h-8 rounded-full bg-stone-100 hover:bg-stone-200 flex items-center justify-center text-stone-600 font-bold"
                >
                  ✕
                </button>
              </div>

              {/* DATES & SELECTED ROOM */}
              <div className="mt-4 p-4 bg-[#FAF8F5] rounded-2xl border border-stone-200 space-y-2 text-xs">
                <div className="flex justify-between font-bold text-stone-900">
                  <span>Stay: {checkIn} to {checkOut}</span>
                  <span>{nights} Night(s)</span>
                </div>
                <div className="text-stone-600">
                  Occupancy: <strong>{adults} Adults, {children} Children</strong>
                </div>

                {selectedRoom ? (
                  <div className="pt-2 border-t border-stone-200 flex justify-between items-center">
                    <div>
                      <strong className="text-stone-900 block">{selectedRoom.name}</strong>
                      <span className="text-[11px] text-stone-500">₹{selectedRoom.pricePerNight} × {nights} Nights</span>
                    </div>
                    <span className="font-bold text-sm text-stone-900">
                      ₹{roomTotal.toLocaleString('en-IN')}
                    </span>
                  </div>
                ) : (
                  <p className="text-red-600 font-bold">Please select a room from the Rooms tab.</p>
                )}

                {selectedRoom && roomIsBlocked(selectedRoom.id) && (
                  <p className="rounded-lg border border-red-300 bg-red-50 p-2 text-[11px] font-bold text-red-800">
                    This room is not available for {checkIn} → {checkOut}. Please change your dates or
                    choose another room.
                  </p>
                )}

                {/* Selected Taxi */}
                {selectedTaxi && (
                  <div className="pt-2 border-t border-stone-200 flex justify-between items-center">
                    <div>
                      <strong className="text-stone-900 block">Cab: {selectedTaxi.route.from} ({selectedTaxi.vehicle})</strong>
                      <span className="text-[11px] text-stone-500">{selectedTaxi.route.distance}</span>
                    </div>
                    <span className="font-bold text-stone-900">
                      ₹{taxiTotal.toLocaleString('en-IN')}
                    </span>
                  </div>
                )}

                {/* Selected Food */}
                {foodTotal > 0 && (
                  <div className="pt-2 border-t border-stone-200 flex justify-between items-center">
                    <div>
                      <strong className="text-stone-900 block">Pahadi & Satvik Meals</strong>
                      <span className="text-[11px] text-stone-500">
                        {Object.entries(selectedFood).filter(([, q]) => q > 0).length} meal item(s)
                      </span>
                    </div>
                    <span className="font-bold text-stone-900">
                      ₹{foodTotal.toLocaleString('en-IN')}
                    </span>
                  </div>
                )}

                {/* Selected Treks */}
                {trekTotal > 0 && (
                  <div className="pt-2 border-t border-stone-200 flex justify-between items-center">
                    <div>
                      <strong className="text-stone-900 block">Guided Himalayan Treks</strong>
                      <span className="text-[11px] text-stone-500">Certified local guides</span>
                    </div>
                    <span className="font-bold text-stone-900">
                      ₹{trekTotal.toLocaleString('en-IN')}
                    </span>
                  </div>
                )}
              </div>

              {/* GUEST DETAILS & CHECK-IN ID INSTRUCTION (Requirements 5 & 9) */}
              <div className="mt-5 space-y-3.5 text-xs">
                {/* Honeypot: hidden from humans, catches basic bots. */}
                <input
                  type="text"
                  name="website"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  className="absolute -left-[9999px] h-0 w-0 opacity-0"
                />
                <span className="font-bold text-stone-900 block text-xs uppercase tracking-wider">
                  Guest Information &amp; Verification
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="booking-name" className="block font-bold text-stone-700 mb-1">Full Name *</label>
                    <input
                      id="booking-name"
                      type="text"
                      required
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      placeholder="e.g. Ramesh Chandra Joshi"
                      className="w-full p-2.5 rounded-lg border bg-stone-50 focus:outline-emerald-800"
                    />
                  </div>

                  <div>
                    <label htmlFor="booking-phone" className="block font-bold text-stone-700 mb-1">WhatsApp Mobile *</label>
                    <input
                      id="booking-phone"
                      type="tel"
                      required
                      inputMode="tel"
                      value={guestPhone}
                      onChange={(e) => setGuestPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full p-2.5 rounded-lg border bg-stone-50 focus:outline-emerald-800"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="booking-email" className="block font-bold text-stone-700 mb-1">Email for confirmation (optional)</label>
                  <input
                    id="booking-email"
                    type="email"
                    value={guestEmail}
                    onChange={(e) => setGuestEmail(e.target.value)}
                    placeholder="yourname@gmail.com"
                    className="w-full p-2.5 rounded-lg border bg-stone-50 focus:outline-emerald-800"
                  />
                </div>

                {/* CHECK-IN ID INSTRUCTION (IDs are recorded at reception, not online) */}
                <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-[11px] leading-relaxed text-amber-900">
                  <span className="font-bold text-amber-950 block mb-1">🪪 Original photo ID required at check-in</span>
                  No ID is needed to request a booking online. Please carry an original government photo ID
                  (Aadhaar, PAN, Driving License, Passport or Voter ID) and present it at the reception desk
                  when you check in. Our staff will record your document number and a photo of the ID at that time.
                </div>

                <div>
                  <label htmlFor="booking-requests" className="block font-bold text-stone-700 mb-1">Special Stay Requests (Optional)</label>
                  <input
                    id="booking-requests"
                    type="text"
                    value={specialRequests}
                    onChange={(e) => setSpecialRequests(e.target.value)}
                    placeholder="Heater preferences, ground floor room for seniors, arrival time..."
                    className="w-full p-2.5 rounded-lg border bg-stone-50 focus:outline-emerald-800"
                  />
                </div>

                {/* Consent: must link to the policies it references. */}
                <label className="flex items-start gap-2 pt-1 cursor-pointer">
                  <input
                    type="checkbox"
                    required
                    checked={acceptedRefundPolicy}
                    onChange={(e) => setAcceptedRefundPolicy(e.target.checked)}
                    className="mt-0.5 rounded text-emerald-800 focus:ring-emerald-800"
                  />
                  <span className="text-[11px] text-stone-600 leading-tight">
                    I agree to the{' '}
                    <Link href="/privacy" target="_blank" className="font-bold text-emerald-800 underline">
                      Privacy Policy
                    </Link>
                    ,{' '}
                    <Link href="/terms" target="_blank" className="font-bold text-emerald-800 underline">
                      Terms of Stay
                    </Link>{' '}
                    and{' '}
                    <Link href="/cancellation" target="_blank" className="font-bold text-emerald-800 underline">
                      Cancellation Policy
                    </Link>
                    . I understand the premises is purely vegetarian.
                  </span>
                </label>
              </div>
            </div>

            {/* STAY ESTIMATE & BOOKING ACTION */}
            <div className="border-t border-stone-200 pt-4 space-y-3">
              <div className="space-y-1.5 text-xs text-stone-600">
                <div className="flex justify-between">
                  <span>Room charges:</span>
                  <span className="font-semibold text-stone-900">₹{roomTotal.toLocaleString('en-IN')}</span>
                </div>
                {taxiTotal > 0 && (
                  <div className="flex justify-between">
                    <span>Taxi transfer:</span>
                    <span className="font-semibold text-stone-900">₹{taxiTotal.toLocaleString('en-IN')}</span>
                  </div>
                )}
                {foodTotal > 0 && (
                  <div className="flex justify-between">
                    <span>Satvik meals:</span>
                    <span className="font-semibold text-stone-900">₹{foodTotal.toLocaleString('en-IN')}</span>
                  </div>
                )}
                {trekTotal > 0 && (
                  <div className="flex justify-between">
                    <span>Guided treks:</span>
                    <span className="font-semibold text-stone-900">₹{trekTotal.toLocaleString('en-IN')}</span>
                  </div>
                )}
                <div className="flex justify-between text-base font-bold text-stone-900 pt-1 border-t">
                  <span>Estimated stay amount:</span>
                  <span className="text-[#0B2B20]">₹{estimatedTotal.toLocaleString('en-IN')}</span>
                </div>
                <p className="text-[11px] leading-relaxed text-stone-500 bg-stone-50 p-2 rounded-lg">
                  No online payment is collected. Reception will contact you on WhatsApp or phone to confirm the booking and final charges.
                </p>
              </div>

              <TurnstileWidget onToken={setCaptchaToken} className="flex justify-center" />

              <button
                type="button"
                onClick={handleSubmitBooking}
                disabled={isSubmittingBooking}
                className="w-full py-3.5 bg-[#0B2B20] hover:bg-[#164E3D] disabled:opacity-60 text-white font-bold rounded-xl text-sm shadow-md transition flex items-center justify-center gap-2"
              >
                {isSubmittingBooking ? (
                  <>
                    <OmLoader size="xs" />
                    <span>Sending booking request…</span>
                  </>
                ) : (
                  <span>Request Booking Confirmation</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* BOOKING CONFIRMATION & CHECK-IN FOLIO */}
      {confirmedBooking && (
        <BookingSummaryModal
          booking={confirmedBooking}
          onClose={() => setConfirmedBookingId(null)}
        />
      )}

      {/* 10. DIRECT ENQUIRY TO OWNER MODAL (Requirement 8) */}
      {isEnquiryOpen && (
        <EnquiryModal
          onClose={() => setIsEnquiryOpen(false)}
          prefilledRoomName={selectedRoom?.name}
        />
      )}

      {isLookupOpen && <BookingLookupModal onClose={() => setIsLookupOpen(false)} />}

      {/* 11. FLOATING DIRECT WHATSAPP BUTTON */}
      <div className="fixed bottom-6 right-6 z-40 flex flex-col items-end gap-2">
        <a
          href={whatsappUrl("Namaste Jageshwar Stays! I have an inquiry regarding rooms and taxi pickup.")}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex items-center gap-2 bg-[#25D366] hover:bg-[#20ba59] text-white px-4 py-3 rounded-full shadow-2xl transition hover:scale-105"
          title={`Chat on WhatsApp (${CONTACT.phone})`}
        >
          <span className="text-xl" aria-hidden="true">💬</span>
          <span className="text-xs font-bold hidden sm:inline">WhatsApp: {CONTACT.phone}</span>
        </a>
      </div>

      {/* 11.5 HERITAGE TEASER */}
      <section className="border-y border-[#EAE5DE] bg-white px-4 py-16 sm:px-8">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
          <Reveal>
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#C59B27]">
              Heritage next door
            </span>
            <h2 className="mt-2 font-serif text-3xl font-bold leading-tight text-[#0B2B20] sm:text-4xl">
              1,200 years of stone, forest and faith
            </h2>
            <p className="mt-4 text-xs leading-relaxed text-stone-600 sm:text-sm">
              Our rooms sit about a 2-minute walk from the Jageshwar Dham temple complex — 125 ancient
              Shiva shrines beneath giant Deodar cedars, with the Jata Ganga stream running past.
              Read the history, see real photographs and plan a visit to the ASI museum before you
              arrive.
            </p>
            <p className="mt-3 text-xs leading-relaxed text-stone-600 sm:text-sm">
              About 125 temples stand across the valley; the Archaeological Survey of India numbers
              151 protected monuments in and around the complex.
            </p>

            <div className="mt-6 grid grid-cols-3 gap-3">
              {[
                ['125', 'ancient shrines'],
                ['1,870 m', 'valley altitude'],
                ['64', 'museum artefacts'],
              ].map(([value, label]) => (
                <div key={label} className="rounded-xl border border-[#EAE5DE] bg-[#FAF8F5] px-3 py-3">
                  <p className="font-serif text-xl font-black text-[#0B2B20]">{value}</p>
                  <p className="mt-0.5 text-[10px] leading-snug text-stone-500">{label}</p>
                </div>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/about"
                className="rounded-xl bg-[#0B2B20] px-5 py-2.5 text-xs font-bold text-white transition hover:-translate-y-0.5 hover:bg-[#164E3D]"
              >
                Explore the full guide →
              </Link>
              <Link
                href="/about#museum"
                className="rounded-xl border border-[#EAE5DE] bg-[#FAF8F5] px-5 py-2.5 text-xs font-bold text-[#0B2B20] transition hover:-translate-y-0.5 hover:border-[#C59B27]"
              >
                Museum timings & photos →
              </Link>
            </div>
          </Reveal>

          <Reveal delay={120} className="relative">
            <div className="grid grid-cols-2 gap-3">
              <div className="group relative col-span-2 aspect-[16/9] overflow-hidden rounded-3xl border border-stone-200 shadow-lg">
                <Image
                  src="/images/jageshwar/cluster.jpg"
                  alt="The Jageshwar temple cluster surrounded by Deodar forest"
                  fill
                  sizes="(max-width: 1024px) 100vw, 45vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-4 text-xs font-bold text-white">
                  The Jageshwar temple cluster
                </span>
              </div>
              <div className="group relative aspect-square overflow-hidden rounded-2xl border border-stone-200 shadow-md">
                <Image
                  src="/images/jageshwar/carvings.jpg"
                  alt="Stone carvings on a Jageshwar temple wall"
                  fill
                  sizes="(max-width: 1024px) 50vw, 22vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </div>
              <div className="group relative aspect-square overflow-hidden rounded-2xl border border-stone-200 shadow-md">
                <Image
                  src="/images/jageshwar/shikhar.jpg"
                  alt="Carved shikhara tower of a Jageshwar temple"
                  fill
                  sizes="(max-width: 1024px) 50vw, 22vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </div>
            </div>
            <div className="absolute -bottom-4 -left-2 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-amber-950 shadow-lg animate-float sm:-left-4">
              <p className="text-[10px] font-bold uppercase tracking-wider text-amber-700">
                From the hotel
              </p>
              <p className="font-serif text-xl font-black leading-none">2 min walk</p>
            </div>
          </Reveal>
        </div>
        <p className="mx-auto mt-10 max-w-7xl text-[10px] leading-relaxed text-stone-500">
          Temple photographs by Varun Shiv Kapur, Itsmalay and Sumita Roy Dutta, used under CC BY /
          CC BY-SA licences via{' '}
          <Link href="/about#gallery" className="font-semibold text-emerald-800 hover:underline">
            Wikimedia Commons — see the full gallery and credits
          </Link>
          .
        </p>
      </section>

      {seoContent}

      {/* 12. FOOTER */}
      <footer className="mt-20 bg-[#0B2B20] text-stone-300 text-xs py-12 px-4 sm:px-8 border-t border-emerald-950">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-2">
            <span className="font-serif text-lg font-bold text-white block">{SITE_BRAND}</span>
            <p className="text-stone-400 leading-relaxed">
              Jageshwar Stays · {CONTACT.address.streetAddress}, {CONTACT.address.addressLocality}, {CONTACT.address.addressRegion} {CONTACT.address.postalCode}.
            </p>
            <p className="text-stone-400">Phone: {CONTACT.phone}</p>
            <p className="text-stone-400">WhatsApp: {CONTACT.phone}</p>
            <p className="text-stone-400">Email: {CONTACT.email}</p>
            <p className="text-[11px] text-stone-500 pt-1">Independent hotel &amp; travel assistance. Not the official temple website.</p>
          </div>

          <div className="space-y-1.5">
            <h4 className="font-bold text-white text-sm">Services</h4>
            <ul className="space-y-1 text-stone-400">
              <li><Link href="/rooms" className="hover:text-amber-300">Rooms &amp; Suites Guide</Link></li>
              <li><Link href="/taxi" className="hover:text-amber-300">Kathgodam &amp; Pantnagar Cabs</Link></li>
              <li><Link href="/food" className="hover:text-amber-300">Kumaoni &amp; Satvik Kitchen</Link></li>
              <li><Link href="/treks" className="hover:text-amber-300">Vridh Jageshwar Trekking</Link></li>
              <li><Link href="/pooja" className="hover:text-amber-300">Pooja Assistance</Link></li>
            </ul>
          </div>

          <div className="space-y-1.5">
            <h4 className="font-bold text-white text-sm">Plan your visit</h4>
            <ul className="space-y-1 text-stone-400">
              <li><Link href="/about" className="hover:text-amber-300">125 Temple History &amp; Guide</Link></li>
              <li><Link href="/about#temple-timings" className="hover:text-amber-300">Aarti &amp; Darshan Timings</Link></li>
              <li><Link href="/faq" className="hover:text-amber-300">Frequently Asked Questions</Link></li>
              <li><Link href="/about" className="hover:text-amber-300">How to Reach Jageshwar</Link></li>
            </ul>

          </div>

          <div className="space-y-2">
            <h4 className="font-bold text-white text-sm">Guest Support</h4>
            <p className="text-stone-400">Direct help from the reception team.</p>
            <a
              href={telUrl()}
              className="inline-block bg-[#C59B27] hover:bg-[#d6a933] text-stone-950 font-bold px-4 py-2 rounded-xl text-xs transition"
            >
              Call Reception: {CONTACT.phone}
            </a>
            <a href={whatsappUrl("Namaste, I would like to plan my Jageshwar stay.")} target="_blank" rel="noopener noreferrer" className="block text-emerald-300 hover:underline pt-1">
              WhatsApp us →
            </a>
            <a
              href={CONTACT.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 pt-1 text-pink-300 hover:text-amber-300 hover:underline"
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="18" height="18" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.2" cy="6.8" r="0.9" fill="currentColor" stroke="none" />
              </svg>
              {CONTACT.instagramHandle}
            </a>
            <p className="pt-2 text-[11px] text-stone-500">Owner: {CONTACT.ownerName}</p>
          </div>
        </div>

        <div className="max-w-7xl mx-auto mt-10 pt-6 border-t border-emerald-900/60 text-center text-stone-500">
          <p>© {new Date().getFullYear()} {SITE_BRAND}. All rights reserved. {SITE_DOMAIN} · Jageshwar Dham, Almora, Uttarakhand.</p>
          <p className="mt-1">
            Hosted by {CONTACT.ownerName} ·{' '}
            <a href={CONTACT.instagram} target="_blank" rel="noopener noreferrer" className="text-pink-300 hover:text-amber-300 hover:underline">
              {CONTACT.instagramHandle}
            </a>
          </p>
          <div className="mt-2 flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
            <Link href="/privacy" className="text-emerald-300 hover:text-amber-300 hover:underline">Privacy Policy</Link>
            <Link href="/terms" className="text-emerald-300 hover:text-amber-300 hover:underline">Terms of Stay</Link>
            <Link href="/cancellation" className="text-emerald-300 hover:text-amber-300 hover:underline">Cancellation &amp; Refund</Link>
            <button type="button" onClick={() => setIsLookupOpen(true)} className="text-emerald-300 hover:text-amber-300 hover:underline">
              Find my booking
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
