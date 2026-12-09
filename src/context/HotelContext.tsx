'use client';

import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import {
  Room,
  Booking,
  TaxiRoute,
  FoodItem,
  Trek,
  GuestReview,
  INITIAL_ROOMS,
  TAXI_ROUTES,
  FOOD_MENU,
  TREKS,
  INITIAL_REVIEWS,
  INITIAL_BOOKINGS,
  normalizeRoom,
} from '@/data/mockData';

export interface Enquiry {
  id: string;
  name: string;
  email: string;
  phone: string;
  dates: string;
  guests: string;
  message: string;
  serviceRequested: string;
  createdAt: string;
}

interface HotelContextType {
  rooms: Room[];
  taxiRoutes: TaxiRoute[];
  foodMenu: FoodItem[];
  treks: Trek[];
  bookings: Booking[];
  enquiries: Enquiry[];
  reviews: GuestReview[];
  isAdminAuthenticated: boolean;
  isAdminAuthLoading: boolean;
  adminLogin: (email: string, pass: string) => Promise<{ ok: boolean; error?: string }>;
  adminLogout: () => Promise<void>;
  moderateReview: (id: string, approved: boolean) => Promise<void>;
  addReview: (review: Omit<GuestReview, 'id' | 'created_at' | 'is_approved'> & { website?: string; turnstileToken?: string }) => Promise<void>;
  addRoom: (room: Omit<Room, 'id'>) => Promise<void>;
  updateRoom: (id: string, room: Partial<Room>) => Promise<void>;
  updateRoomStatus: (id: string, status: Room['status']) => Promise<void>;
  deleteRoom: (id: string) => Promise<void>;
  addTaxiRoute: (route: Omit<TaxiRoute, 'id'>) => Promise<void>;
  updateTaxiRoute: (id: string, route: Partial<TaxiRoute>) => Promise<void>;
  deleteTaxiRoute: (id: string) => Promise<void>;
  addFoodItem: (item: Omit<FoodItem, 'id'>) => Promise<void>;
  updateFoodItem: (id: string, item: Partial<FoodItem>) => Promise<void>;
  deleteFoodItem: (id: string) => Promise<void>;
  addTrek: (trek: Omit<Trek, 'id'>) => Promise<void>;
  updateTrek: (id: string, trek: Partial<Trek>) => Promise<void>;
  deleteTrek: (id: string) => Promise<void>;
  addBooking: (booking: Omit<Booking, 'id' | 'bookingNumber' | 'createdAt'> & { idProofFile?: File; idProofData?: string; turnstileToken?: string; website?: string }) => Promise<Booking>;
  updateBookingIdProof: (
    id: string,
    proof: { type: Booking['idProofType']; number?: string; file?: File | null },
  ) => Promise<void>;
  updateBookingStatus: (id: string, status: Booking['bookingStatus']) => Promise<void>;
  deleteBooking: (id: string) => Promise<void>;
  refreshBookings: () => Promise<void>;
  refreshReviews: () => Promise<void>;
  addEnquiry: (enquiry: Omit<Enquiry, 'id' | 'createdAt'>) => Promise<void>;
}

const HotelContext = createContext<HotelContextType | undefined>(undefined);

// Local storage helper
const STORAGE_PREFIX = 'jageshwar_hotel_';
function getLocalItem<T>(key: string, defaultValue: T): T {
  if (typeof window === 'undefined') return defaultValue;
  try {
    const item = localStorage.getItem(STORAGE_PREFIX + key);
    return item ? JSON.parse(item) : defaultValue;
  } catch {
    return defaultValue;
  }
}

function setLocalItem<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value));
  } catch (e) {
    console.warn('LocalStorage save failed:', e);
  }
}

// When Supabase is configured the API routes persist data server-side. The
// public URL is inlined at build time, so this flag is safe in the browser.
const SERVER_PERSISTENCE = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL);

// Sample reviews exist only for local/demo mode. With server persistence the
// database is the single source of truth (no invented testimonials).
const DEFAULT_REVIEWS: GuestReview[] = SERVER_PERSISTENCE ? [] : INITIAL_REVIEWS;

type ContentKey = 'rooms' | 'taxi' | 'food' | 'treks';

async function persistContent(key: ContentKey, value: unknown): Promise<void> {
  if (!SERVER_PERSISTENCE) return;
  const res = await fetch('/api/admin/content', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'same-origin',
    body: JSON.stringify({ key, value }),
  });
  if (!res.ok) {
    const data = (await res.json().catch(() => null)) as { error?: string } | null;
    throw new Error(
      data?.error ||
        'We could not save this change to the server. Check your connection and try again.',
    );
  }
}

interface ServerReviewRow {
  id: string;
  name: string;
  rating: number;
  experience: string;
  city: string | null;
  service_reviewed: string | null;
  is_approved: boolean;
  created_at: string;
}

function mapServerReview(row: ServerReviewRow): GuestReview {
  return {
    id: row.id,
    name: row.name,
    rating: row.rating,
    experience: row.experience,
    city: row.city || 'Uttarakhand Pilgrim',
    serviceReviewed: row.service_reviewed || 'Room Stay & Temple Darshan',
    is_approved: row.is_approved,
    created_at: row.created_at,
  };
}

export function HotelProvider({ children }: { children: React.ReactNode }) {
  const normalizeRooms = (list: Room[]) => (Array.isArray(list) ? list : []).map((r) => normalizeRoom(r));

  // Always start with the deterministic defaults so the server and the first
  // client render match. Persisted values are loaded in the effect below.
  const [rooms, setRooms] = useState<Room[]>(normalizeRooms(INITIAL_ROOMS));
  const [taxiRoutes, setTaxiRoutes] = useState<TaxiRoute[]>(TAXI_ROUTES);
  const [foodMenu, setFoodMenu] = useState<FoodItem[]>(FOOD_MENU);
  const [treks, setTreks] = useState<Trek[]>(TREKS);
  const [bookings, setBookings] = useState<Booking[]>(
    SERVER_PERSISTENCE ? [] : INITIAL_BOOKINGS,
  );
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [reviews, setReviews] = useState<GuestReview[]>(DEFAULT_REVIEWS);
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(false);
  const [isAdminAuthLoading, setIsAdminAuthLoading] = useState<boolean>(true);
  const [hydrated, setHydrated] = useState(false);
  const persistedAtMount = useRef({ rooms: false, taxi: false, food: false, treks: false });

  // Load persisted browser state once after hydration.
  useEffect(() => {
    persistedAtMount.current = {
      rooms: localStorage.getItem(STORAGE_PREFIX + 'rooms') !== null,
      taxi: localStorage.getItem(STORAGE_PREFIX + 'taxi') !== null,
      food: localStorage.getItem(STORAGE_PREFIX + 'food') !== null,
      treks: localStorage.getItem(STORAGE_PREFIX + 'treks') !== null,
    };
    /* eslint-disable react-hooks/set-state-in-effect -- One-time read from localStorage must happen after hydration to avoid SSR/client mismatches. */
    setRooms(normalizeRooms(getLocalItem('rooms', INITIAL_ROOMS)));
    setTaxiRoutes(getLocalItem('taxi', TAXI_ROUTES));
    setFoodMenu(getLocalItem('food', FOOD_MENU));
    setTreks(getLocalItem('treks', TREKS));
    if (SERVER_PERSISTENCE) {
      // Guest data belongs on the server, never in a shared reception browser.
      localStorage.removeItem(STORAGE_PREFIX + 'bookings');
      localStorage.removeItem(STORAGE_PREFIX + 'enquiries');
      localStorage.removeItem(STORAGE_PREFIX + 'reviews');
    } else {
      setBookings(getLocalItem('bookings', INITIAL_BOOKINGS));
      setEnquiries(getLocalItem('enquiries', []));
    }
    setReviews(SERVER_PERSISTENCE ? [] : getLocalItem('reviews', DEFAULT_REVIEWS));
    setHydrated(true);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  // Sync to local storage whenever state changes (only after the initial load).
  useEffect(() => { if (hydrated) setLocalItem('rooms', rooms); }, [hydrated, rooms]);
  useEffect(() => { if (hydrated) setLocalItem('taxi', taxiRoutes); }, [hydrated, taxiRoutes]);
  useEffect(() => { if (hydrated) setLocalItem('food', foodMenu); }, [hydrated, foodMenu]);
  useEffect(() => { if (hydrated) setLocalItem('treks', treks); }, [hydrated, treks]);
  // Bookings, enquiries and reviews can contain personal data. Cache them only
  // in browser-only demo mode, never when the server is the source of truth.
  useEffect(() => {
    if (hydrated && !SERVER_PERSISTENCE) setLocalItem('bookings', bookings);
  }, [hydrated, bookings]);
  useEffect(() => {
    if (hydrated && !SERVER_PERSISTENCE) setLocalItem('enquiries', enquiries);
  }, [hydrated, enquiries]);
  useEffect(() => {
    if (hydrated && !SERVER_PERSISTENCE) setLocalItem('reviews', reviews);
  }, [hydrated, reviews]);

  // Try to sync with Supabase or Server API if available
  useEffect(() => {
    let active = true;

    async function loadRemoteContent() {
      try {
        const res = await fetch('/api/content', { cache: 'no-store' });
        if (res.ok) {
          const data = await res.json();
          if (active && data.rooms) {
            // With server persistence the server copy is authoritative, so an
            // admin edit made on reception reaches every visitor. Without it,
            // never overwrite edits saved in this browser.
            const apply = (key: ContentKey) => SERVER_PERSISTENCE || !persistedAtMount.current[key];
            if (apply('rooms')) setRooms(normalizeRooms(data.rooms));
            if (apply('taxi')) setTaxiRoutes(data.taxiRoutes);
            if (apply('food')) setFoodMenu(data.foodMenu);
            if (apply('treks')) setTreks(data.treks);
          }
        }
      } catch {
        // Safe fallback to local state
      }
    }

    void loadRemoteContent();

    return () => {
      active = false;
    };
  }, []);

  // Verify server session on load (httpOnly cookie, not localStorage).
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch('/api/admin/verify', { credentials: 'same-origin' });
        if (active) setIsAdminAuthenticated(res.ok);
      } catch {
        if (active) setIsAdminAuthenticated(false);
      } finally {
        if (active) setIsAdminAuthLoading(false);
      }
    })();
    return () => { active = false; };
  }, []);

  // Load server-persisted reviews (approved for guests, all for staff) and
  // bookings (staff only) once the session state is known.
  useEffect(() => {
    if (!hydrated || isAdminAuthLoading) return;
    let active = true;

    (async () => {
      try {
        const res = await fetch(`/api/feedback${isAdminAuthenticated ? '?all=1' : ''}`, {
          credentials: 'same-origin',
          cache: 'no-store',
        });
        if (res.ok) {
          const data = (await res.json()) as { feedback?: ServerReviewRow[]; configured?: boolean };
          if (active && data.configured && Array.isArray(data.feedback)) {
            setReviews(data.feedback.map(mapServerReview));
          }
        }
      } catch {
        // Keep the local/demo reviews when the server is unreachable.
      }

      if (!isAdminAuthenticated) return;

      try {
        const res = await fetch('/api/bookings', { credentials: 'same-origin', cache: 'no-store' });
        if (res.ok) {
          const data = (await res.json()) as { bookings?: Booking[] };
          if (active && Array.isArray(data.bookings)) setBookings(data.bookings);
        }
      } catch {
        // Keep the current list when the server is unreachable.
      }

      try {
        const res = await fetch('/api/enquiries', { credentials: 'same-origin', cache: 'no-store' });
        if (res.ok) {
          const data = (await res.json()) as { enquiries?: Enquiry[] };
          if (active && Array.isArray(data.enquiries)) setEnquiries(data.enquiries);
        }
      } catch {
        // Keep the current list when the server is unreachable.
      }
    })();

    return () => { active = false; };
  }, [hydrated, isAdminAuthLoading, isAdminAuthenticated]);

  // Staff login goes through the server so the session cookie is httpOnly.
  const adminLogin = async (
    email: string,
    pass: string,
  ): Promise<{ ok: boolean; error?: string }> => {
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ email: email.trim(), password: pass }),
      });
      if (!res.ok) {
        let message = 'Invalid credentials, or this account is not authorised for staff access.';
        try {
          const data: unknown = await res.json();
          if (data && typeof data === 'object' && 'error' in data) {
            const value = (data as { error?: unknown }).error;
            if (typeof value === 'string' && value) message = value;
          }
        } catch {
          /* keep the generic message */
        }
        return { ok: false, error: message };
      }
      setIsAdminAuthenticated(true);
      return { ok: true };
    } catch {
      return { ok: false, error: 'Unable to reach the server. Please try again.' };
    }
  };

  const adminLogout = async () => {
    try {
      await fetch('/api/admin/logout', { method: 'POST', credentials: 'same-origin' });
    } catch { /* ignore */ }
    setIsAdminAuthenticated(false);
  };

  // ROOM CRUD
  // Every mutation is optimistic, then written to site_content. If the write
  // fails the local state rolls back and the admin sees the error.
  const addRoom = async (roomData: Omit<Room, 'id'>) => {
    const newRoom: Room = {
      ...roomData,
      id: 'room-' + Date.now(),
      status: roomData.status || 'Available',
    };
    const previous = rooms;
    const next = [newRoom, ...rooms];
    setRooms(next);
    try {
      await persistContent('rooms', next);
    } catch (error) {
      setRooms(previous);
      throw error;
    }
  };

  const updateRoom = async (id: string, update: Partial<Room>) => {
    const previous = rooms;
    const next = rooms.map(r => r.id === id ? { ...r, ...update } : r);
    setRooms(next);
    try {
      await persistContent('rooms', next);
    } catch (error) {
      setRooms(previous);
      throw error;
    }
  };

  const updateRoomStatus = async (id: string, status: Room['status']) => {
    await updateRoom(id, { status });
  };

  const deleteRoom = async (id: string) => {
    const previous = rooms;
    const next = rooms.filter(r => r.id !== id);
    setRooms(next);
    try {
      await persistContent('rooms', next);
    } catch (error) {
      setRooms(previous);
      throw error;
    }
  };

  // TAXI CRUD
  const addTaxiRoute = async (routeData: Omit<TaxiRoute, 'id'>) => {
    const newRoute: TaxiRoute = {
      ...routeData,
      id: 'route-' + Date.now(),
    };
    const previous = taxiRoutes;
    const next = [...taxiRoutes, newRoute];
    setTaxiRoutes(next);
    try {
      await persistContent('taxi', next);
    } catch (error) {
      setTaxiRoutes(previous);
      throw error;
    }
  };

  const updateTaxiRoute = async (id: string, route: Partial<TaxiRoute>) => {
    const previous = taxiRoutes;
    const next = taxiRoutes.map(r => r.id === id ? { ...r, ...route } : r);
    setTaxiRoutes(next);
    try {
      await persistContent('taxi', next);
    } catch (error) {
      setTaxiRoutes(previous);
      throw error;
    }
  };

  const deleteTaxiRoute = async (id: string) => {
    const previous = taxiRoutes;
    const next = taxiRoutes.filter(r => r.id !== id);
    setTaxiRoutes(next);
    try {
      await persistContent('taxi', next);
    } catch (error) {
      setTaxiRoutes(previous);
      throw error;
    }
  };

  // FOOD CRUD
  const addFoodItem = async (foodData: Omit<FoodItem, 'id'>) => {
    const newItem: FoodItem = {
      ...foodData,
      id: 'food-' + Date.now(),
    };
    const previous = foodMenu;
    const next = [...foodMenu, newItem];
    setFoodMenu(next);
    try {
      await persistContent('food', next);
    } catch (error) {
      setFoodMenu(previous);
      throw error;
    }
  };

  const updateFoodItem = async (id: string, item: Partial<FoodItem>) => {
    const previous = foodMenu;
    const next = foodMenu.map(f => f.id === id ? { ...f, ...item } : f);
    setFoodMenu(next);
    try {
      await persistContent('food', next);
    } catch (error) {
      setFoodMenu(previous);
      throw error;
    }
  };

  const deleteFoodItem = async (id: string) => {
    const previous = foodMenu;
    const next = foodMenu.filter(f => f.id !== id);
    setFoodMenu(next);
    try {
      await persistContent('food', next);
    } catch (error) {
      setFoodMenu(previous);
      throw error;
    }
  };

  // TREK CRUD
  const addTrek = async (trekData: Omit<Trek, 'id'>) => {
    const newTrek: Trek = {
      ...trekData,
      id: 'trek-' + Date.now(),
    };
    const previous = treks;
    const next = [...treks, newTrek];
    setTreks(next);
    try {
      await persistContent('treks', next);
    } catch (error) {
      setTreks(previous);
      throw error;
    }
  };

  const updateTrek = async (id: string, trek: Partial<Trek>) => {
    const previous = treks;
    const next = treks.map(t => t.id === id ? { ...t, ...trek } : t);
    setTreks(next);
    try {
      await persistContent('treks', next);
    } catch (error) {
      setTreks(previous);
      throw error;
    }
  };

  const deleteTrek = async (id: string) => {
    const previous = treks;
    const next = treks.filter(t => t.id !== id);
    setTreks(next);
    try {
      await persistContent('treks', next);
    } catch (error) {
      setTreks(previous);
      throw error;
    }
  };

  // BOOKING
  const addBooking = async (
    bookingData: Omit<Booking, 'id' | 'bookingNumber' | 'createdAt'> & { idProofFile?: File; idProofData?: string; turnstileToken?: string; website?: string }
  ): Promise<Booking> => {
    // Persist to Supabase through the API when configured (works across devices).
    if (SERVER_PERSISTENCE) {
      let failure = 'We could not reach our booking system. Please call or WhatsApp +91 7351748836 to confirm your stay.';
      try {
        const { idProofFile, ...bookingPayload } = bookingData;
        const form = new FormData();
        form.append('booking', JSON.stringify(bookingPayload));
        if (idProofFile) form.append('idProof', idProofFile);

        const res = await fetch('/api/bookings', { method: 'POST', body: form });
        const data = (await res.json().catch(() => null)) as { booking?: Booking; error?: string } | null;
        if (res.ok && data?.booking) {
          const saved = data.booking;
          setBookings(prev => [saved, ...prev]);
          if (saved.bookingStatus === 'CHECKED_IN') {
            updateRoomStatus(saved.room.id, 'Engaged');
          }
          return saved;
        }
        if ((res.status === 400 || res.status === 409) && data?.error) failure = data.error;
      } catch {
        // Keep the friendly failure message; do not silently create a
        // browser-only booking when the server is the source of truth.
      }
      throw new Error(failure);
    }

    const timestamp = Date.now();
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const bookingNumber = `JAG-${new Date().getFullYear()}-${randomSuffix}`;

    // Read ID proof data URL if file provided
    let idProofDataUrl = bookingData.idProofData;
    if (bookingData.idProofFile && !idProofDataUrl) {
      try {
        idProofDataUrl = await new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result as string);
          reader.readAsDataURL(bookingData.idProofFile!);
        });
      } catch {
        // fallback
      }
    }

    const localBookingData: Record<string, unknown> = { ...bookingData };
    const idProofFile = bookingData.idProofFile;
    delete localBookingData.website;
    delete localBookingData.turnstileToken;
    delete localBookingData.idProofFile;
    const newBooking: Booking = {
      ...(localBookingData as Omit<Booking, 'id' | 'bookingNumber' | 'createdAt'>),
      id: 'bk-' + timestamp,
      bookingNumber,
      createdAt: new Date().toISOString(),
      idProofData: idProofDataUrl,
      idProofName: idProofFile?.name || bookingData.idProofName,
      notificationStatus: 'sent',
    };

    setBookings(prev => [newBooking, ...prev]);

    // If room was booked, update room status to Engaged if check-in is today
    if (newBooking.bookingStatus === 'CHECKED_IN') {
      updateRoomStatus(newBooking.room.id, 'Engaged');
    }

    return newBooking;
  };

  const updateBookingIdProof = async (
    id: string,
    proof: { type: Booking['idProofType']; number?: string; file?: File | null },
  ) => {
    // Persist to Supabase (document goes to private storage) when configured.
    if (SERVER_PERSISTENCE) {
      let failure = 'Unable to save the ID document. Please check your connection and try again.';
      try {
        const form = new FormData();
        form.append('id', id);
        form.append('idProofType', proof.type ?? 'OTHER');
        if (proof.number) form.append('idProofNumber', proof.number);
        if (proof.file) form.append('idProof', proof.file);

        const res = await fetch('/api/bookings', { method: 'PUT', body: form });
        const data = (await res.json().catch(() => null)) as { booking?: Booking; error?: string } | null;
        if (res.ok && data?.booking) {
          const saved = data.booking;
          setBookings(prev => prev.map(b => (b.id === id ? saved : b)));
          if (saved.bookingStatus === 'CHECKED_IN') {
            updateRoomStatus(saved.room.id, 'Engaged');
          }
          return;
        }
        if ((res.status === 400 || res.status === 409) && data?.error) failure = data.error;
      } catch {
        // Keep the friendly failure message; the server is the source of truth.
      }
      throw new Error(failure);
    }

    let dataUrl: string | undefined;
    if (proof.file) {
      try {
        dataUrl = await new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result as string);
          reader.readAsDataURL(proof.file!);
        });
      } catch {
        // Keep any previously stored document if the new read fails.
      }
    }

    const digits = (proof.number || '').replace(/\s+/g, '');
    const aadhaarLast4 = proof.type === 'AADHAAR' && digits.length >= 4 ? digits.slice(-4) : undefined;
    const current = bookings.find((b) => b.id === id);

    setBookings(prev =>
      prev.map(b =>
        b.id === id
          ? {
              ...b,
              idProofType: proof.type ?? b.idProofType,
              idProofNumber: proof.number?.trim() || b.idProofNumber,
              idProofName: proof.file?.name || b.idProofName,
              idProofData: dataUrl ?? b.idProofData,
              aadhaarLast4: aadhaarLast4 ?? b.aadhaarLast4,
              bookingStatus: b.bookingStatus === 'CONFIRMED' ? 'CHECKED_IN' : b.bookingStatus,
            }
          : b,
      ),
    );

    if (current?.bookingStatus === 'CONFIRMED') {
      updateRoomStatus(current.room.id, 'Engaged');
    }
  };

  const updateBookingStatus = async (id: string, status: Booking['bookingStatus']) => {
    const booking = bookings.find((b) => b.id === id);
    const previous = bookings;
    setBookings(prev => prev.map(b => (b.id === id ? { ...b, bookingStatus: status } : b)));

    if (SERVER_PERSISTENCE) {
      try {
        const res = await fetch('/api/bookings', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'same-origin',
          body: JSON.stringify({ id, status }),
        });
        if (!res.ok) throw new Error('update failed');
      } catch {
        setBookings(previous);
        throw new Error('Unable to update this reservation on the server. Please try again.');
      }
    }

    if (!booking) return;
    // Keep room inventory in sync with the reservation lifecycle.
    if (status === 'CHECKED_IN') {
      await updateRoomStatus(booking.room.id, 'Engaged').catch(() => null);
    } else if (status === 'CHECKED_OUT') {
      await updateRoomStatus(booking.room.id, 'On Cleaning').catch(() => null);
    }
  };

  const deleteBooking = async (id: string) => {
    const previous = bookings;
    setBookings(prev => prev.filter(b => b.id !== id));
    if (SERVER_PERSISTENCE) {
      try {
        const res = await fetch('/api/bookings', {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'same-origin',
          body: JSON.stringify({ id }),
        });
        if (!res.ok) throw new Error('delete failed');
      } catch {
        setBookings(previous);
        throw new Error('Unable to delete this reservation on the server. Please try again.');
      }
    }
  };

  const refreshBookings = async () => {
    if (!SERVER_PERSISTENCE) return;
    const res = await fetch('/api/bookings', { credentials: 'same-origin', cache: 'no-store' });
    if (!res.ok) throw new Error('Unable to load reservations.');
    const data = (await res.json()) as { bookings?: Booking[] };
    if (Array.isArray(data.bookings)) setBookings(data.bookings);
  };

  // ENQUIRY
  const addEnquiry = async (enquiryData: Omit<Enquiry, 'id' | 'createdAt'>) => {
    const newEnquiry: Enquiry = {
      ...enquiryData,
      id: 'enq-' + Date.now(),
      createdAt: new Date().toISOString(),
    };
    setEnquiries(prev => [newEnquiry, ...prev]);
  };

  // REVIEWS & RATINGS
  const addReview = async (
    reviewInput: Omit<GuestReview, 'id' | 'created_at' | 'is_approved'> & { website?: string; turnstileToken?: string },
  ) => {
    const { website, turnstileToken, ...reviewData } = reviewInput;
    const newRev: GuestReview = {
      ...reviewData,
      id: 'rev-' + Date.now(),
      created_at: new Date().toISOString(),
      is_approved: false,
    };

    if (SERVER_PERSISTENCE) {
      let failure = 'We could not submit your review right now. Please try again shortly.';
      try {
        const res = await fetch('/api/feedback', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...reviewData, website: website ?? '', turnstileToken: turnstileToken ?? '' }),
        });
        if (res.ok) return;
        const data = (await res.json().catch(() => null)) as { error?: string } | null;
        if ((res.status === 400 || res.status === 409) && data?.error) failure = data.error;
      } catch {
        // Keep the friendly failure message; the server is the source of truth.
      }
      throw new Error(failure);
    }

    // Demo mode (no Supabase): show the review immediately on this browser.
    setReviews(prev => [{ ...newRev, is_approved: true }, ...prev]);
  };

  const moderateReview = async (id: string, approved: boolean) => {
    const previous = reviews;
    setReviews(prev => prev.map(r => r.id === id ? { ...r, is_approved: approved } : r));

    if (!SERVER_PERSISTENCE) return;

    try {
      const res = await fetch('/api/feedback', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, isApproved: approved }),
      });
      if (!res.ok) throw new Error('update failed');
    } catch {
      setReviews(previous);
      throw new Error('Unable to update this review. Please try again.');
    }
  };

  const refreshReviews = async () => {
    const res = await fetch(`/api/feedback${isAdminAuthenticated ? '?all=1' : ''}`, {
      credentials: 'same-origin',
      cache: 'no-store',
    });
    if (!res.ok) throw new Error('Unable to load reviews.');
    const data = (await res.json()) as { feedback?: ServerReviewRow[]; configured?: boolean };
    if (data.configured && Array.isArray(data.feedback)) {
      setReviews(data.feedback.map(mapServerReview));
    }
  };

  return (
    <HotelContext.Provider value={{
      rooms,
      taxiRoutes,
      foodMenu,
      treks,
      bookings,
      enquiries,
      reviews,
      isAdminAuthenticated,
      isAdminAuthLoading,
      adminLogin,
      adminLogout,
      moderateReview,
      addReview,
      addRoom,
      updateRoom,
      updateRoomStatus,
      deleteRoom,
      addTaxiRoute,
      updateTaxiRoute,
      deleteTaxiRoute,
      addFoodItem,
      updateFoodItem,
      deleteFoodItem,
      addTrek,
      updateTrek,
      deleteTrek,
      addBooking,
      updateBookingIdProof,
      updateBookingStatus,
      deleteBooking,
      refreshBookings,
      refreshReviews,
      addEnquiry,
    }}>
      {children}
    </HotelContext.Provider>
  );
}

export function useHotel() {
  const context = useContext(HotelContext);
  if (!context) throw new Error('useHotel must be used within a HotelProvider');
  return context;
}
