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
  INITIAL_BOOKINGS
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
  addReview: (review: Omit<GuestReview, 'id' | 'created_at' | 'is_approved'>) => Promise<void>;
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
  addBooking: (booking: Omit<Booking, 'id' | 'bookingNumber' | 'createdAt'> & { idProofFile?: File; idProofData?: string }) => Promise<Booking>;
  updateBookingIdProof: (
    id: string,
    proof: { type: Booking['idProofType']; number?: string; file?: File | null },
  ) => Promise<void>;
  updateBookingStatus: (id: string, status: Booking['bookingStatus']) => Promise<void>;
  deleteBooking: (id: string) => Promise<void>;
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

export function HotelProvider({ children }: { children: React.ReactNode }) {
  // Always start with the deterministic defaults so the server and the first
  // client render match. Persisted values are loaded in the effect below.
  const [rooms, setRooms] = useState<Room[]>(INITIAL_ROOMS);
  const [taxiRoutes, setTaxiRoutes] = useState<TaxiRoute[]>(TAXI_ROUTES);
  const [foodMenu, setFoodMenu] = useState<FoodItem[]>(FOOD_MENU);
  const [treks, setTreks] = useState<Trek[]>(TREKS);
  const [bookings, setBookings] = useState<Booking[]>(INITIAL_BOOKINGS);
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [reviews, setReviews] = useState<GuestReview[]>(INITIAL_REVIEWS);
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
    setRooms(getLocalItem('rooms', INITIAL_ROOMS));
    setTaxiRoutes(getLocalItem('taxi', TAXI_ROUTES));
    setFoodMenu(getLocalItem('food', FOOD_MENU));
    setTreks(getLocalItem('treks', TREKS));
    setBookings(getLocalItem('bookings', INITIAL_BOOKINGS));
    setEnquiries(getLocalItem('enquiries', []));
    setReviews(getLocalItem('reviews', INITIAL_REVIEWS));
    setHydrated(true);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  // Sync to local storage whenever state changes (only after the initial load).
  useEffect(() => { if (hydrated) setLocalItem('rooms', rooms); }, [hydrated, rooms]);
  useEffect(() => { if (hydrated) setLocalItem('taxi', taxiRoutes); }, [hydrated, taxiRoutes]);
  useEffect(() => { if (hydrated) setLocalItem('food', foodMenu); }, [hydrated, foodMenu]);
  useEffect(() => { if (hydrated) setLocalItem('treks', treks); }, [hydrated, treks]);
  useEffect(() => { if (hydrated) setLocalItem('bookings', bookings); }, [hydrated, bookings]);
  useEffect(() => { if (hydrated) setLocalItem('enquiries', enquiries); }, [hydrated, enquiries]);
  useEffect(() => { if (hydrated) setLocalItem('reviews', reviews); }, [hydrated, reviews]);

  // Try to sync with Supabase or Server API if available
  useEffect(() => {
    let active = true;

    async function loadRemoteContent() {
      try {
        const res = await fetch('/api/content');
        if (res.ok) {
          const data = await res.json();
          if (active && data.rooms) {
            // Only replace local state for categories that had no saved data.
            if (!persistedAtMount.current.rooms) setRooms(data.rooms);
            if (!persistedAtMount.current.taxi) setTaxiRoutes(data.taxiRoutes);
            if (!persistedAtMount.current.food) setFoodMenu(data.foodMenu);
            if (!persistedAtMount.current.treks) setTreks(data.treks);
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
  const addRoom = async (roomData: Omit<Room, 'id'>) => {
    const newRoom: Room = {
      ...roomData,
      id: 'room-' + Date.now(),
      status: roomData.status || 'Available',
    };
    setRooms(prev => [newRoom, ...prev]);
  };

  const updateRoom = async (id: string, update: Partial<Room>) => {
    setRooms(prev => prev.map(r => r.id === id ? { ...r, ...update } : r));
  };

  const updateRoomStatus = async (id: string, status: Room['status']) => {
    await updateRoom(id, { status });
  };

  const deleteRoom = async (id: string) => {
    setRooms(prev => prev.filter(r => r.id !== id));
  };

  // TAXI CRUD
  const addTaxiRoute = async (routeData: Omit<TaxiRoute, 'id'>) => {
    const newRoute: TaxiRoute = {
      ...routeData,
      id: 'route-' + Date.now(),
    };
    setTaxiRoutes(prev => [...prev, newRoute]);
  };

  const updateTaxiRoute = async (id: string, route: Partial<TaxiRoute>) => {
    setTaxiRoutes(prev => prev.map(r => r.id === id ? { ...r, ...route } : r));
  };

  const deleteTaxiRoute = async (id: string) => {
    setTaxiRoutes(prev => prev.filter(r => r.id !== id));
  };

  // FOOD CRUD
  const addFoodItem = async (foodData: Omit<FoodItem, 'id'>) => {
    const newItem: FoodItem = {
      ...foodData,
      id: 'food-' + Date.now(),
    };
    setFoodMenu(prev => [...prev, newItem]);
  };

  const updateFoodItem = async (id: string, item: Partial<FoodItem>) => {
    setFoodMenu(prev => prev.map(f => f.id === id ? { ...f, ...item } : f));
  };

  const deleteFoodItem = async (id: string) => {
    setFoodMenu(prev => prev.filter(f => f.id !== id));
  };

  // TREK CRUD
  const addTrek = async (trekData: Omit<Trek, 'id'>) => {
    const newTrek: Trek = {
      ...trekData,
      id: 'trek-' + Date.now(),
    };
    setTreks(prev => [...prev, newTrek]);
  };

  const updateTrek = async (id: string, trek: Partial<Trek>) => {
    setTreks(prev => prev.map(t => t.id === id ? { ...t, ...trek } : t));
  };

  const deleteTrek = async (id: string) => {
    setTreks(prev => prev.filter(t => t.id !== id));
  };

  // BOOKING
  const addBooking = async (
    bookingData: Omit<Booking, 'id' | 'bookingNumber' | 'createdAt'> & { idProofFile?: File; idProofData?: string }
  ): Promise<Booking> => {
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

    const newBooking: Booking = {
      ...bookingData,
      id: 'bk-' + timestamp,
      bookingNumber,
      createdAt: new Date().toISOString(),
      idProofData: idProofDataUrl,
      idProofName: bookingData.idProofFile?.name || bookingData.idProofName,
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
            }
          : b,
      ),
    );
  };

  const updateBookingStatus = async (id: string, status: Booking['bookingStatus']) => {
    const booking = bookings.find((b) => b.id === id);
    setBookings(prev => prev.map(b => (b.id === id ? { ...b, bookingStatus: status } : b)));

    if (!booking) return;
    // Keep room inventory in sync with the reservation lifecycle.
    if (status === 'CHECKED_IN') {
      updateRoomStatus(booking.room.id, 'Engaged');
    } else if (status === 'CHECKED_OUT') {
      updateRoomStatus(booking.room.id, 'On Cleaning');
    }
  };

  const deleteBooking = async (id: string) => {
    setBookings(prev => prev.filter(b => b.id !== id));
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
  const addReview = async (reviewData: Omit<GuestReview, 'id' | 'created_at' | 'is_approved'>) => {
    const newRev: GuestReview = {
      ...reviewData,
      id: 'rev-' + Date.now(),
      created_at: new Date().toISOString(),
      is_approved: false, // submitted for staff review before public display
    };
    // Persist to API when configured; fall back to local state for demo.
    try {
      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...reviewData, website: '' }),
      });
      if (!res.ok) throw new Error('submit failed');
      // Do not add to public list until approved.
    } catch {
      setReviews(prev => [newRev, ...prev]);
    }
  };

  const moderateReview = async (id: string, approved: boolean) => {
    setReviews(prev => prev.map(r => r.id === id ? { ...r, is_approved: approved } : r));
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
