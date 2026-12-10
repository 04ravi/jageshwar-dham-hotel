'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useHotel } from '@/context/HotelContext';
import { Room, RoomImage, TaxiRoute, FoodItem, Trek, Booking, IdProofType, ID_PROOF_TYPES, idProofTypeLabel, getOwnerWhatsAppAlertUrl, getOwnerEmailAlertUrl, normalizeRoomImages, ROOM_IMAGE_LABELS, MAX_ROOM_IMAGES } from '@/data/mockData';
import { CONTACT } from '@/lib/site';
import BookingSummaryModal from '@/components/BookingSummaryModal';
import ImageUploadField from '@/components/ImageUploadField';
import ThemeToggle from '@/components/ThemeToggle';
import OmLoader from '@/components/OmLoader';

export default function AdminDashboardClient() {
  const router = useRouter();
  const {
    rooms,
    taxiRoutes,
    foodMenu,
    treks,
    bookings,
    enquiries,
    reviews,
    isAdminAuthenticated,
    isAdminAuthLoading,
    adminLogout,
    moderateReview,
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
  } = useHotel();

  // Navigation tab
  const [activeTab, setActiveTab] = useState<'rooms' | 'walkin' | 'bookings' | 'taxi' | 'food' | 'treks' | 'enquiries' | 'reviews' | 'notifications'>('rooms');

  // Search in Bookings
  const [bookingSearch, setBookingSearch] = useState('');

  // Booking summary modal
  const [selectedBookingSummary, setSelectedBookingSummary] = useState<Booking | null>(null);

  // Check-in ID capture modal (staff records the document at reception)
  const [idModalBooking, setIdModalBooking] = useState<Booking | null>(null);
  const [idFormType, setIdFormType] = useState<IdProofType>('AADHAAR');
  const [idFormNumber, setIdFormNumber] = useState('');
  const [idFormFile, setIdFormFile] = useState<File | null>(null);
  const [isSavingId, setIsSavingId] = useState(false);

  // Reviews moderation feedback
  const [isRefreshingReviews, setIsRefreshingReviews] = useState(false);
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [reviewFilter, setReviewFilter] = useState<'pending' | 'approved' | 'all'>('all');
  const [reviewBusyId, setReviewBusyId] = useState<string | null>(null);

  // Bookings refresh (server-persisted reservations)
  const [isRefreshingBookings, setIsRefreshingBookings] = useState(false);
  const [bookingsError, setBookingsError] = useState<string | null>(null);

  // 1. Room Modal State (Add/Edit)
  const [isRoomModalOpen, setIsRoomModalOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState<Room | null>(null);
  const [roomName, setRoomName] = useState('');
  const [roomCategory, setRoomCategory] = useState<Room['category']>('Deluxe');
  const [roomPrice, setRoomPrice] = useState(2800);
  const [roomAdults, setRoomAdults] = useState(2);
  const [roomChildren, setRoomChildren] = useState(1);
  const [roomDistance, setRoomDistance] = useState('150 meters (2 mins walk)');
  const [roomMeters, setRoomMeters] = useState(150);
  const [roomView, setRoomView] = useState('Dense Deodar Forest View');
  const [roomImage, setRoomImage] = useState('https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1000&q=80');
  const [roomImages, setRoomImages] = useState<RoomImage[]>([{ url: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1000&q=80', label: 'Room view' }]);
  const [roomDesc, setRoomDesc] = useState('Peaceful mountain room with pine views, heavy heater, electric kettle, and 24x7 geyser hot water.');
  const [roomStatus, setRoomStatus] = useState<Room['status']>('Available');
  const [roomNumber, setRoomNumber] = useState('101');
  const [roomAmenitiesText, setRoomAmenitiesText] = useState('Free High-Speed Wi-Fi, 24/7 Hot Water Geyser, Electric Kettle with Kumaoni Teas, Heavy Room Heater, Balcony');

  // 2. Taxi Modal State (Add/Edit)
  const [isTaxiModalOpen, setIsTaxiModalOpen] = useState(false);
  const [editingTaxi, setEditingTaxi] = useState<TaxiRoute | null>(null);
  const [taxiFrom, setTaxiFrom] = useState('');
  const [taxiTo, setTaxiTo] = useState('Jageshwar Dham');
  const [taxiDistance, setTaxiDistance] = useState('120 km');
  const [taxiDuration, setTaxiDuration] = useState('4 hours');
  const [taxiPriceSedan, setTaxiPriceSedan] = useState(3200);
  const [taxiPriceSUV, setTaxiPriceSUV] = useState(4500);
  const [taxiDesc, setTaxiDesc] = useState('Direct scenic mountain cab transfer with verified hill driver.');

  // 3. Food Modal State (Add/Edit)
  const [isFoodModalOpen, setIsFoodModalOpen] = useState(false);
  const [editingFood, setEditingFood] = useState<FoodItem | null>(null);
  const [foodName, setFoodName] = useState('');
  const [foodCategory, setFoodCategory] = useState<FoodItem['category']>('Kumaoni Special');
  const [foodPrice, setFoodPrice] = useState(350);
  const [foodIsVeg, setFoodIsVeg] = useState(true);
  const [foodImage, setFoodImage] = useState('https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=80');
  const [foodDesc, setFoodDesc] = useState('Authentic pahadi preparation cooked with organic local ingredients.');

  // 4. Trek Modal State (Add/Edit)
  const [isTrekModalOpen, setIsTrekModalOpen] = useState(false);
  const [editingTrek, setEditingTrek] = useState<Trek | null>(null);
  const [trekTitle, setTrekTitle] = useState('');
  const [trekDuration, setTrekDuration] = useState('4 Hours');
  const [trekDifficulty, setTrekDifficulty] = useState<Trek['difficulty']>('Moderate');
  const [trekAltitude, setTrekAltitude] = useState('2,200m (7,200 ft)');
  const [trekPrice, setTrekPrice] = useState(750);
  const [trekImage, setTrekImage] = useState('https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1000&q=80');
  const [trekDesc, setTrekDesc] = useState('Scenic forest trail hike through deodar pine woods with panoramic Himalayan peak views.');
  const [trekIncludesText, setTrekIncludesText] = useState('Certified Mountain Guide, Trekking Poles, Packed Energy Snacks, Temple Briefing');

  // 5. On-Site Walk-In Check-In Form State (Requirement 4)
  const [walkinRoomId, setWalkinRoomId] = useState(rooms[0]?.id || '');
  const [walkinName, setWalkinName] = useState('');
  const [walkinPhone, setWalkinPhone] = useState('');
  const [walkinEmail, setWalkinEmail] = useState('');
  const [walkinIdType, setWalkinIdType] = useState<IdProofType>('AADHAAR');
  const [walkinIdNumber, setWalkinIdNumber] = useState('');
  const [walkinIdFile, setWalkinIdFile] = useState<File | null>(null);
  const [walkinCheckIn, setWalkinCheckIn] = useState(() => new Date().toLocaleDateString('en-CA'));
  const [walkinCheckOut, setWalkinCheckOut] = useState(() =>
    new Date(Date.now() + 86_400_000).toLocaleDateString('en-CA'),
  );
  const [walkinAdults, setWalkinAdults] = useState(2);
  const [walkinChildren, setWalkinChildren] = useState(0);
  const [walkinTaxiRouteId, setWalkinTaxiRouteId] = useState('');
  const [walkinTaxiVehicle, setWalkinTaxiVehicle] = useState<'Sedan' | 'SUV'>('Sedan');
  const [walkinFoodItemId, setWalkinFoodItemId] = useState('');
  const [walkinFoodQty, setWalkinFoodQty] = useState(2);
  const [walkinTrekId, setWalkinTrekId] = useState('');
  const [walkinTrekPax, setWalkinTrekPax] = useState(2);

  const [walkinSpecialNotes, setWalkinSpecialNotes] = useState('On-site walk-in reception check-in');

  // Auth Guard
  useEffect(() => {
    if (!isAdminAuthLoading && !isAdminAuthenticated) {
      router.push('/admin/login');
    }
  }, [isAdminAuthLoading, isAdminAuthenticated, router]);

  // Server writes can fail (offline, session expired, Supabase down). Always
  // show the reason instead of letting an unhandled promise fail silently.
  const reportSaveError = (error: unknown) => {
    alert(
      error instanceof Error && error.message
        ? error.message
        : 'Unable to save this change. Please check your connection and try again.',
    );
  };

  // Derive a valid walk-in room even before the user picks one (rooms can load
  // asynchronously from the server/local storage).
  const defaultWalkinRoom =
    rooms.find(r => r.status === 'Available' || r.status === 'Vacant') ?? rooms[0];
  const selectedWalkinRoom =
    rooms.find(r => r.id === walkinRoomId) ?? defaultWalkinRoom;

  // ---------------------------------------------------------------------------
  // HANDLERS: ROOM MODAL
  // ---------------------------------------------------------------------------
  const handleOpenRoomModal = (room?: Room) => {
    if (room) {
      const imgs = normalizeRoomImages(room);
      setEditingRoom(room);
      setRoomName(room.name);
      setRoomCategory(room.category);
      setRoomPrice(room.pricePerNight);
      setRoomAdults(room.capacityAdults);
      setRoomChildren(room.capacityChildren);
      setRoomDistance(room.distanceFromTemple);
      setRoomMeters(room.distanceMeters);
      setRoomView(room.view);
      setRoomImage(imgs[0]?.url || room.image || '');
      setRoomImages(imgs.length > 0 ? imgs : [{ url: room.image, label: 'Room view' }]);
      setRoomDesc(room.description);
      setRoomStatus(room.status);
      setRoomNumber(room.roomNumber || '101');
      setRoomAmenitiesText(room.amenities.join(', '));
    } else {
      const defaultImg = 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1000&q=80';
      setEditingRoom(null);
      setRoomName('');
      setRoomCategory('Deluxe');
      setRoomPrice(2800);
      setRoomAdults(2);
      setRoomChildren(1);
      setRoomDistance('150 meters (2 mins walk)');
      setRoomMeters(150);
      setRoomView('Dense Deodar Pine Forest View');
      setRoomImage(defaultImg);
      setRoomImages([{ url: defaultImg, label: 'Room view' }]);
      setRoomDesc('Peaceful mountain room with pine views, heavy heater, electric kettle, and 24x7 geyser hot water.');
      setRoomStatus('Available');
      setRoomNumber(`10${rooms.length + 1}`);
      setRoomAmenitiesText('Free High-Speed Wi-Fi, 24/7 Hot Water Geyser, Electric Kettle with Kumaoni Teas, Heavy Room Heater, Balcony');
    }
    setIsRoomModalOpen(true);
  };

  const updateRoomImage = (index: number, patch: Partial<RoomImage>) => {
    setRoomImages((prev) => {
      const next = prev.map((img, i) => (i === index ? { ...img, ...patch } : img));
      if (index === 0 && typeof patch.url === 'string') setRoomImage(patch.url);
      return next;
    });
  };

  const addRoomImageSlot = () => {
    setRoomImages((prev) => {
      if (prev.length >= MAX_ROOM_IMAGES) return prev;
      return [...prev, { url: '', label: 'Washroom' }];
    });
  };

  const removeRoomImageSlot = (index: number) => {
    setRoomImages((prev) => {
      const next = prev.filter((_, i) => i !== index);
      const safe = next.length > 0 ? next : [{ url: '', label: 'Room view' }];
      setRoomImage(safe[0]?.url || '');
      return safe;
    });
  };

  const moveRoomImage = (index: number, dir: -1 | 1) => {
    setRoomImages((prev) => {
      const j = index + dir;
      if (j < 0 || j >= prev.length) return prev;
      const next = [...prev];
      [next[index], next[j]] = [next[j], next[index]];
      setRoomImage(next[0]?.url || '');
      return next;
    });
  };

  const handleSaveRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    const amenities = roomAmenitiesText.split(',').map(s => s.trim()).filter(Boolean);
    const cleanedImages = roomImages
      .map((img, index) => ({ url: img.url.trim(), label: (img.label || '').trim() || (index === 0 ? 'Room view' : 'Photo') }))
      .filter((img) => img.url.length > 0)
      .slice(0, MAX_ROOM_IMAGES);
    const cover = cleanedImages[0]?.url || roomImage.trim();
    if (!cover) {
      alert('Please add at least one room photo (cover image).');
      return;
    }
    const finalImages = cleanedImages.length > 0 ? cleanedImages : [{ url: cover, label: 'Room view' }];
    const roomData: Omit<Room, 'id'> = {
      name: roomName,
      category: roomCategory,
      description: roomDesc,
      pricePerNight: Number(roomPrice),
      capacityAdults: Number(roomAdults),
      capacityChildren: Number(roomChildren),
      distanceFromTemple: roomDistance,
      distanceMeters: Number(roomMeters),
      view: roomView,
      image: cover,
      images: finalImages,
      amenities,
      status: roomStatus,
      roomNumber,
    };

    try {
      if (editingRoom) {
        await updateRoom(editingRoom.id, roomData);
      } else {
        await addRoom(roomData);
      }
      setIsRoomModalOpen(false);
    } catch (error) {
      reportSaveError(error);
    }
  };

  // ---------------------------------------------------------------------------
  // HANDLERS: TAXI MODAL
  // ---------------------------------------------------------------------------
  const handleOpenTaxiModal = (taxi?: TaxiRoute) => {
    if (taxi) {
      setEditingTaxi(taxi);
      setTaxiFrom(taxi.from);
      setTaxiTo(taxi.to);
      setTaxiDistance(taxi.distance);
      setTaxiDuration(taxi.duration);
      setTaxiPriceSedan(taxi.priceSedan);
      setTaxiPriceSUV(taxi.priceSUV);
      setTaxiDesc(taxi.description);
    } else {
      setEditingTaxi(null);
      setTaxiFrom('');
      setTaxiTo('Jageshwar Dham');
      setTaxiDistance('120 km');
      setTaxiDuration('4 hours');
      setTaxiPriceSedan(3200);
      setTaxiPriceSUV(4500);
      setTaxiDesc('Direct scenic mountain cab transfer with verified hill driver.');
    }
    setIsTaxiModalOpen(true);
  };

  const handleSaveTaxi = async (e: React.FormEvent) => {
    e.preventDefault();
    const taxiData: Omit<TaxiRoute, 'id'> = {
      from: taxiFrom,
      to: taxiTo,
      distance: taxiDistance,
      duration: taxiDuration,
      priceSedan: Number(taxiPriceSedan),
      priceSUV: Number(taxiPriceSUV),
      description: taxiDesc,
    };

    try {
      if (editingTaxi) {
        await updateTaxiRoute(editingTaxi.id, taxiData);
      } else {
        await addTaxiRoute(taxiData);
      }
      setIsTaxiModalOpen(false);
    } catch (error) {
      reportSaveError(error);
    }
  };

  // ---------------------------------------------------------------------------
  // HANDLERS: FOOD MODAL
  // ---------------------------------------------------------------------------
  const handleOpenFoodModal = (food?: FoodItem) => {
    if (food) {
      setEditingFood(food);
      setFoodName(food.name);
      setFoodCategory(food.category);
      setFoodPrice(food.price);
      setFoodIsVeg(food.isVeg);
      setFoodImage(food.image);
      setFoodDesc(food.description);
    } else {
      setEditingFood(null);
      setFoodName('');
      setFoodCategory('Kumaoni Special');
      setFoodPrice(350);
      setFoodIsVeg(true);
      setFoodImage('https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=80');
      setFoodDesc('Authentic pahadi preparation cooked with organic local ingredients.');
    }
    setIsFoodModalOpen(true);
  };

  const handleSaveFood = async (e: React.FormEvent) => {
    e.preventDefault();
    const foodData: Omit<FoodItem, 'id'> = {
      name: foodName,
      category: foodCategory,
      price: Number(foodPrice),
      isVeg: foodIsVeg,
      image: foodImage,
      description: foodDesc,
    };

    try {
      if (editingFood) {
        await updateFoodItem(editingFood.id, foodData);
      } else {
        await addFoodItem(foodData);
      }
      setIsFoodModalOpen(false);
    } catch (error) {
      reportSaveError(error);
    }
  };

  // ---------------------------------------------------------------------------
  // HANDLERS: TREK MODAL
  // ---------------------------------------------------------------------------
  const handleOpenTrekModal = (trek?: Trek) => {
    if (trek) {
      setEditingTrek(trek);
      setTrekTitle(trek.title);
      setTrekDuration(trek.duration);
      setTrekDifficulty(trek.difficulty);
      setTrekAltitude(trek.altitude);
      setTrekPrice(trek.pricePerPerson);
      setTrekImage(trek.image);
      setTrekDesc(trek.description);
      setTrekIncludesText(trek.includes.join(', '));
    } else {
      setEditingTrek(null);
      setTrekTitle('');
      setTrekDuration('4 Hours');
      setTrekDifficulty('Moderate');
      setTrekAltitude('2,200m (7,200 ft)');
      setTrekPrice(750);
      setTrekImage('https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1000&q=80');
      setTrekDesc('Scenic forest trail hike through deodar pine woods with panoramic Himalayan peak views.');
      setTrekIncludesText('Certified Mountain Guide, Trekking Poles, Packed Energy Snacks, Temple Briefing');
    }
    setIsTrekModalOpen(true);
  };

  const handleSaveTrek = async (e: React.FormEvent) => {
    e.preventDefault();
    const includes = trekIncludesText.split(',').map(s => s.trim()).filter(Boolean);
    const trekData: Omit<Trek, 'id'> = {
      title: trekTitle,
      duration: trekDuration,
      difficulty: trekDifficulty,
      altitude: trekAltitude,
      pricePerPerson: Number(trekPrice),
      image: trekImage,
      description: trekDesc,
      includes,
    };

    try {
      if (editingTrek) {
        await updateTrek(editingTrek.id, trekData);
      } else {
        await addTrek(trekData);
      }
      setIsTrekModalOpen(false);
    } catch (error) {
      reportSaveError(error);
    }
  };

  // ---------------------------------------------------------------------------
  // HANDLER: ON-SITE WALK-IN CHECK-IN (Requirement 4)
  // ---------------------------------------------------------------------------
  const handleWalkInCheckIn = async (e: React.FormEvent) => {
    e.preventDefault();

    const targetRoom = selectedWalkinRoom;
    if (!targetRoom) {
      alert('Please select a valid room.');
      return;
    }
    if (!walkinName.trim()) {
      alert('Please enter guest full name.');
      return;
    }
    if (!walkinIdNumber.trim() && !walkinIdFile) {
      alert('Please enter the guest ID number or attach a photo of the ID document.');
      return;
    }

    const d1 = new Date(walkinCheckIn);
    const d2 = new Date(walkinCheckOut);
    if (!Number.isFinite(d1.getTime()) || !Number.isFinite(d2.getTime()) || d2 <= d1) {
      alert('Check-out date must be after the check-in date.');
      return;
    }
    const nights = Math.max(1, Math.round((d2.getTime() - d1.getTime()) / (1000 * 60 * 60 * 24)));

    const roomAmt = targetRoom.pricePerNight * nights;

    // Optional Taxi
    const targetTaxi = taxiRoutes.find(t => t.id === walkinTaxiRouteId);
    const taxiAmt = targetTaxi
      ? (walkinTaxiVehicle === 'SUV' ? targetTaxi.priceSUV : targetTaxi.priceSedan)
      : 0;

    // Optional Food
    const targetFood = foodMenu.find(f => f.id === walkinFoodItemId);
    const foodAmt = targetFood ? targetFood.price * walkinFoodQty : 0;
    const foodItems = targetFood ? [{ item: targetFood, quantity: walkinFoodQty }] : undefined;

    // Optional Trek
    const targetTrek = treks.find(t => t.id === walkinTrekId);
    const trekAmt = targetTrek ? targetTrek.pricePerPerson * walkinTrekPax : 0;
    const trekItems = targetTrek ? [{ trek: targetTrek, participants: walkinTrekPax }] : undefined;

    const subtotal = roomAmt + taxiAmt + foodAmt + trekAmt;

    const cleanIdNumber = walkinIdNumber.replace(/\s+/g, '');
    const aadhaarLast4 =
      walkinIdType === 'AADHAAR' && cleanIdNumber.length >= 4 ? cleanIdNumber.slice(-4) : undefined;

    let booking;
    try {
      booking = await addBooking({
        source: 'FRONT_DESK_ADMIN',
        guestName: walkinName,
        guestEmail: walkinEmail || 'reception-walkin@jageshwarstays.com',
        guestPhone: walkinPhone || '+91 98765 00000',
        idProofType: walkinIdType,
        idProofNumber: walkinIdNumber.trim() || undefined,
        idProofName: walkinIdFile?.name || `${idProofTypeLabel(walkinIdType)} verified at reception`,
        idProofFile: walkinIdFile || undefined,
        aadhaarLast4,
        checkIn: walkinCheckIn,
        checkOut: walkinCheckOut,
        nights,
        adults: walkinAdults,
        children: walkinChildren,
        room: targetRoom,
        taxi: targetTaxi ? { route: targetTaxi, vehicle: walkinTaxiVehicle } : undefined,
        foodItems,
        treks: trekItems,
        roomAmount: roomAmt,
        taxiAmount: taxiAmt,
        foodAmount: foodAmt,
        trekAmount: trekAmt,
        subtotal,
        totalAmount: subtotal,
        bookingStatus: 'CHECKED_IN',
        acceptedRefundPolicy: true,
        specialRequests: walkinSpecialNotes,
      });
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Unable to complete check-in. Please try again.');
      return;
    }

    // Reset walk-in form
    setWalkinName('');
    setWalkinPhone('');
    setWalkinEmail('');
    setWalkinIdNumber('');
    setWalkinIdType('AADHAAR');
    setWalkinIdFile(null);

    // Open booking summary immediately
    setSelectedBookingSummary(booking);
  };

  // CHECK-IN ID DOCUMENT (recorded by staff at reception)
  const handleOpenIdModal = (booking: Booking) => {
    setIdModalBooking(booking);
    setIdFormType(booking.idProofType ?? 'AADHAAR');
    setIdFormNumber(booking.idProofNumber ?? '');
    setIdFormFile(null);
  };

  const handleSaveIdProof = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!idModalBooking) return;
    if (!idFormNumber.trim() && !idFormFile) {
      alert('Please enter the ID number or attach a photo of the document.');
      return;
    }

    setIsSavingId(true);
    try {
      await updateBookingIdProof(idModalBooking.id, {
        type: idFormType,
        number: idFormNumber,
        file: idFormFile,
      });
      // Recording the ID at reception is part of check-in; the context marks
      // a CONFIRMED booking as CHECKED_IN in both local and server modes.
      setIdModalBooking(null);
    } catch (error) {
      alert(
        error instanceof Error && error.message
          ? error.message
          : 'Unable to save the ID document. Please try again.',
      );
    } finally {
      setIsSavingId(false);
    }
  };

  const handleRefreshBookings = async () => {
    setIsRefreshingBookings(true);
    setBookingsError(null);
    try {
      await refreshBookings();
    } catch {
      setBookingsError('Could not refresh reservations from the server. Please try again.');
    } finally {
      setIsRefreshingBookings(false);
    }
  };

  const handleRefreshReviews = async () => {
    setIsRefreshingReviews(true);
    setReviewError(null);
    try {
      await refreshReviews();
    } catch {
      setReviewError('Could not refresh reviews from the server. Please try again.');
    } finally {
      setIsRefreshingReviews(false);
    }
  };

  const handleModerateReview = async (id: string, approved: boolean) => {
    setReviewError(null);
    setReviewBusyId(id);
    try {
      await moderateReview(id, approved);
    } catch (error) {
      setReviewError(
        error instanceof Error && error.message
          ? error.message
          : 'Unable to update this review. Please try again.',
      );
    } finally {
      setReviewBusyId(null);
    }
  };

  // Filtered Bookings for search
  const filteredBookings = bookings.filter(b => {
    if (!bookingSearch) return true;
    const q = bookingSearch.toLowerCase();
    return (
      b.guestName.toLowerCase().includes(q) ||
      b.bookingNumber.toLowerCase().includes(q) ||
      b.guestPhone.includes(q) ||
      b.room.name.toLowerCase().includes(q)
    );
  });

  const pendingReviewCount = reviews.filter((r) => !r.is_approved).length;
  const approvedReviewCount = reviews.filter((r) => r.is_approved).length;
  const visibleReviews = reviews.filter((r) =>
    reviewFilter === 'all' ? true : reviewFilter === 'pending' ? !r.is_approved : r.is_approved,
  );

  if (isAdminAuthLoading) {
    return (
      <div className="min-h-screen bg-[#F4EFEA] flex items-center justify-center px-4">
        <OmLoader size="lg" label="Loading admin dashboard…" />
      </div>
    );
  }

  if (!isAdminAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-[#F4EFEA] text-stone-900 font-sans selection:bg-amber-100 selection:text-emerald-950">
      
      {/* 1. TOP BAR */}
      <header className="sticky top-0 z-40 bg-[#0B2B20] text-white px-4 sm:px-8 py-3.5 shadow-md flex justify-between items-center border-b border-emerald-950">
        <div className="flex items-center gap-3">
          <span className="text-2xl">🌲</span>
          <div>
            <h1 className="font-serif text-lg sm:text-xl font-bold tracking-tight">
              Jageshwar Stays PMS
            </h1>
            <span className="text-[10px] text-emerald-300 block">
              Front Desk & Property Management System
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3 text-xs font-semibold">
          <ThemeToggle />
          <Link
            href="/"
            className="hidden sm:inline-block text-amber-200 hover:text-white transition"
          >
            ← View Guest Website
          </Link>
          <button
            onClick={adminLogout}
            className="bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded-lg text-white transition"
          >
            Sign Out
          </button>
        </div>
      </header>

      {/* 2. STATS & QUICK ACTIONS OVERVIEW */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8 pt-6">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-2xs">
            <span className="text-[10px] uppercase font-bold text-stone-400 block">Total Rooms</span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-2xl font-black text-[#0B2B20]">{rooms.length}</span>
              <span className="text-xs text-emerald-700 font-bold">
                ({rooms.filter(r => r.status === 'Available' || r.status === 'Vacant').length} Available)
              </span>
            </div>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-2xs">
            <span className="text-[10px] uppercase font-bold text-stone-400 block">Total Bookings</span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-2xl font-black text-[#0B2B20]">{bookings.length}</span>
              <span className="text-xs text-amber-700 font-bold">
                ({bookings.filter(b => b.bookingStatus === 'CHECKED_IN').length} In-House)
              </span>
            </div>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-2xs">
            <span className="text-[10px] uppercase font-bold text-stone-400 block">Services Configured</span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-2xl font-black text-[#0B2B20]">
                {taxiRoutes.length + foodMenu.length + treks.length}
              </span>
              <span className="text-xs text-stone-500 font-medium">Cabs, Food & Treks</span>
            </div>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-2xs">
            <span className="text-[10px] uppercase font-bold text-stone-400 block">Direct Inquiries</span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-2xl font-black text-[#0B2B20]">{enquiries.length}</span>
              <span className="text-xs text-blue-700 font-bold">New Messages</span>
            </div>
          </div>
        </div>
      </div>

      {/* 3. PMS NAVIGATION TABS */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8 mt-6">
        <div className="bg-white rounded-2xl p-1.5 border border-stone-200 shadow-2xs flex overflow-x-auto gap-1 text-xs font-bold scrollbar-none">
          <button
            onClick={() => setActiveTab('rooms')}
            className={`px-4 py-2 rounded-xl whitespace-nowrap transition ${
              activeTab === 'rooms' ? 'bg-[#0B2B20] text-white shadow-xs' : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            🛏️ Rooms & Live Status ({rooms.length})
          </button>

          <button
            onClick={() => setActiveTab('walkin')}
            className={`px-4 py-2 rounded-xl whitespace-nowrap transition ${
              activeTab === 'walkin' ? 'bg-[#C59B27] text-stone-950 shadow-xs' : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            ⚡ On-Site Walk-In Check-In Desk
          </button>

          <button
            onClick={() => setActiveTab('bookings')}
            className={`px-4 py-2 rounded-xl whitespace-nowrap transition ${
              activeTab === 'bookings' ? 'bg-[#0B2B20] text-white shadow-xs' : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            📋 Bookings & Folios ({bookings.length})
          </button>

          <button
            onClick={() => setActiveTab('taxi')}
            className={`px-4 py-2 rounded-xl whitespace-nowrap transition ${
              activeTab === 'taxi' ? 'bg-[#0B2B20] text-white shadow-xs' : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            🚖 Mountain Cabs ({taxiRoutes.length})
          </button>

          <button
            onClick={() => setActiveTab('food')}
            className={`px-4 py-2 rounded-xl whitespace-nowrap transition ${
              activeTab === 'food' ? 'bg-[#0B2B20] text-white shadow-xs' : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            🍲 Pahadi Food Menu ({foodMenu.length})
          </button>

          <button
            onClick={() => setActiveTab('treks')}
            className={`px-4 py-2 rounded-xl whitespace-nowrap transition ${
              activeTab === 'treks' ? 'bg-[#0B2B20] text-white shadow-xs' : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            🥾 Guided Treks ({treks.length})
          </button>

          <button
            onClick={() => setActiveTab('enquiries')}
            className={`px-4 py-2 rounded-xl whitespace-nowrap transition ${
              activeTab === 'enquiries' ? 'bg-[#0B2B20] text-white shadow-xs' : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            ✉️ Inquiries ({enquiries.length})
          </button>

          <button
            onClick={() => setActiveTab('reviews')}
            className={`px-4 py-2 rounded-xl whitespace-nowrap transition ${
              activeTab === 'reviews' ? 'bg-[#0B2B20] text-white shadow-xs' : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            ⭐ Reviews ({reviews.length})
          </button>

          <button
            onClick={() => setActiveTab('notifications')}
            className={`px-4 py-2 rounded-xl whitespace-nowrap transition ${
              activeTab === 'notifications' ? 'bg-[#0B2B20] text-amber-300 shadow-xs' : 'text-emerald-800 hover:text-emerald-950 font-black'
            }`}
          >
            🔔 Notifications & Owner Alerts
          </button>
        </div>
      </div>

      {/* 4. MAIN BODY PANELS */}
      <main className="max-w-7xl mx-auto px-4 sm:px-8 py-6">
        
        {/* ===================================================================== */}
        {/* TAB 1: ROOMS INVENTORY & LIVE STATUS (Requirements 2, 6, 10, 11)       */}
        {/* ===================================================================== */}
        {activeTab === 'rooms' && (
          <div className="space-y-6">
            <div className="flex flex-wrap justify-between items-center gap-4 bg-white p-5 rounded-2xl border border-stone-200">
              <div>
                <h2 className="font-serif text-xl font-bold text-[#0B2B20]">Room Inventory & Live Availability</h2>
                <p className="text-xs text-stone-500">
                  Toggle live status (Available, On Cleaning, Engaged, Maintenance) to instantly update guest website.
                </p>
              </div>

              <button
                type="button"
                onClick={() => handleOpenRoomModal()}
                className="bg-[#0B2B20] hover:bg-[#164E3D] text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-xs transition flex items-center gap-1.5"
              >
                <span>+ Add New Room</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {rooms.map((room) => (
                <div
                  key={room.id}
                  className="bg-white rounded-3xl border border-stone-200 overflow-hidden shadow-2xs hover:shadow-xs transition flex flex-col justify-between"
                >
                  <div>
                    <div className="relative h-44 w-full bg-stone-100">
                      <img src={room.image} alt={room.name} className="w-full h-full object-cover" />
                      <span className="absolute top-3 left-3 bg-[#0B2B20] text-white text-[10px] font-bold px-2 py-0.5 rounded">
                        Room #{room.roomNumber || '101'}
                      </span>
                      {normalizeRoomImages(room).length > 1 && (
                        <span className="absolute top-3 right-3 bg-black/70 text-white text-[10px] font-bold px-2 py-0.5 rounded">
                          {normalizeRoomImages(room).length} photos
                        </span>
                      )}
                      <span className="absolute bottom-3 right-3 bg-black/75 text-amber-300 text-xs font-black px-2.5 py-1 rounded-lg">
                        ₹{room.pricePerNight} / night
                      </span>
                    </div>

                    <div className="p-5 space-y-3">
                      <div>
                        <span className="text-[10px] uppercase font-bold text-amber-800">{room.category}</span>
                        <h3 className="font-serif text-lg font-bold text-[#0B2B20]">{room.name}</h3>
                        <p className="text-xs text-stone-500">📍 {room.distanceFromTemple}</p>
                      </div>

                      {/* 1-CLICK STATUS SWITCHER (Requirement 10) */}
                      <div className="p-3 bg-[#FAF8F5] rounded-xl border border-stone-200 space-y-1">
                        <label className="block text-[10px] font-bold uppercase text-stone-500">
                          Live Room Status:
                        </label>
                        <select
                          value={room.status}
                          onChange={(e) => updateRoomStatus(room.id, e.target.value as Room['status'])}
                          className={`w-full p-2 rounded-lg text-xs font-bold border ${
                            room.status === 'Available' || room.status === 'Vacant'
                              ? 'bg-emerald-50 text-emerald-900 border-emerald-300'
                              : room.status === 'On Cleaning'
                              ? 'bg-amber-50 text-amber-900 border-amber-300'
                              : room.status === 'Engaged' || room.status === 'Booked'
                              ? 'bg-stone-100 text-stone-900 border-stone-300'
                              : 'bg-red-50 text-red-900 border-red-300'
                          }`}
                        >
                          <option value="Available">🟢 Available (Vacant)</option>
                          <option value="On Cleaning">🧹 On Cleaning (Housekeeping)</option>
                          <option value="Engaged">🔒 Engaged (In-House Guest)</option>
                          <option value="Maintenance">🛠️ Under Maintenance</option>
                        </select>
                      </div>

                      <div className="text-[11px] text-stone-600 line-clamp-2">
                        {room.description}
                      </div>
                    </div>
                  </div>

                  <div className="p-5 pt-0 flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleOpenRoomModal(room)}
                      className="w-1/2 py-2 border border-stone-300 hover:bg-stone-50 text-stone-800 font-bold rounded-xl text-xs transition"
                    >
                      ✏️ Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (confirm(`Delete "${room.name}"?`)) void deleteRoom(room.id).catch(reportSaveError);
                      }}
                      className="w-1/2 py-2 border border-red-200 hover:bg-red-50 text-red-700 font-bold rounded-xl text-xs transition"
                    >
                      🗑️ Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ===================================================================== */}
        {/* TAB 2: ON-SITE WALK-IN CHECK-IN DESK (Requirements 3, 4, 5)            */}
        {/* ===================================================================== */}
        {activeTab === 'walkin' && (
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-stone-200 shadow-sm max-w-4xl mx-auto space-y-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#C59B27] block">
                Reception Desk Check-In
              </span>
              <h2 className="font-serif text-2xl font-bold text-[#0B2B20]">
                On-Site Guest Walk-In & Instant Booking
              </h2>
              <p className="text-xs text-stone-500 mt-0.5">
                Check in walk-in pilgrims, record any government photo ID (Aadhaar, PAN, DL, Passport or Voter ID), book cabs/meals, and print an instant booking summary.
              </p>
            </div>

            <form onSubmit={handleWalkInCheckIn} className="space-y-5 text-xs">
              
              {/* ROOM SELECTION */}
              <div>
                <label className="block font-bold text-stone-700 mb-1">Select Room to Assign *</label>
                <select
                  value={selectedWalkinRoom?.id ?? ''}
                  onChange={(e) => setWalkinRoomId(e.target.value)}
                  className="w-full p-3 rounded-xl border border-stone-300 bg-stone-50 text-xs font-bold focus:outline-emerald-800"
                >
                  {rooms.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name} (Room #{r.roomNumber || '101'}) — ₹{r.pricePerNight}/night [{r.status}]
                    </option>
                  ))}
                </select>
              </div>

              {/* GUEST BASIC DETAILS */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Primary Guest Full Name *</label>
                  <input
                    type="text"
                    required
                    value={walkinName}
                    onChange={(e) => setWalkinName(e.target.value)}
                    placeholder="e.g. Anand Joshi"
                    className="w-full p-2.5 rounded-lg border bg-stone-50"
                  />
                </div>

                <div>
                  <label className="block font-bold text-stone-700 mb-1">WhatsApp / Phone *</label>
                  <input
                    type="tel"
                    required
                    value={walkinPhone}
                    onChange={(e) => setWalkinPhone(e.target.value)}
                    placeholder="+91 98765 XXXXX"
                    className="w-full p-2.5 rounded-lg border bg-stone-50"
                  />
                </div>

                <div>
                  <label className="block font-bold text-stone-700 mb-1">Email (Optional)</label>
                  <input
                    type="email"
                    value={walkinEmail}
                    onChange={(e) => setWalkinEmail(e.target.value)}
                    placeholder="guest@gmail.com"
                    className="w-full p-2.5 rounded-lg border bg-stone-50"
                  />
                </div>
              </div>

              {/* DATES & GUESTS */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Check-In Date</label>
                  <input
                    type="date"
                    value={walkinCheckIn}
                    onChange={(e) => setWalkinCheckIn(e.target.value)}
                    className="w-full p-2.5 rounded-lg border bg-stone-50 font-bold"
                  />
                </div>

                <div>
                  <label className="block font-bold text-stone-700 mb-1">Check-Out Date</label>
                  <input
                    type="date"
                    value={walkinCheckOut}
                    onChange={(e) => setWalkinCheckOut(e.target.value)}
                    className="w-full p-2.5 rounded-lg border bg-stone-50 font-bold"
                  />
                </div>

                <div>
                  <label className="block font-bold text-stone-700 mb-1">Adults</label>
                  <select
                    value={walkinAdults}
                    onChange={(e) => setWalkinAdults(Number(e.target.value))}
                    className="w-full p-2.5 rounded-lg border bg-stone-50 font-bold"
                  >
                    {[1, 2, 3, 4, 5, 6].map(n => <option key={n} value={n}>{n} Adults</option>)}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-stone-700 mb-1">Children</label>
                  <select
                    value={walkinChildren}
                    onChange={(e) => setWalkinChildren(Number(e.target.value))}
                    className="w-full p-2.5 rounded-lg border bg-stone-50 font-bold"
                  >
                    {[0, 1, 2, 3].map(n => <option key={n} value={n}>{n} Children</option>)}
                  </select>
                </div>
              </div>

              {/* ID PROOF VERIFICATION AT RECEPTION (Requirement 5) */}
              <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-200 space-y-3">
                <span className="font-bold text-emerald-950 block text-xs">
                  🪪 Guest Identity Verification (recorded at reception)
                </span>
                <p className="text-[11px] text-emerald-900/80">
                  Select the document type, enter the ID number and attach a photo. Guests can show any
                  government photo ID; staff can reveal the full number from the Bookings tab.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block font-bold text-stone-700 mb-1">Document Type</label>
                    <select
                      value={walkinIdType}
                      onChange={(e) => setWalkinIdType(e.target.value as IdProofType)}
                      className="w-full p-2 rounded-lg border bg-white font-bold"
                    >
                      {ID_PROOF_TYPES.map((t) => (
                        <option key={t.value} value={t.value}>{t.label}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-stone-700 mb-1">{idProofTypeLabel(walkinIdType)} Number</label>
                    <input
                      type="text"
                      maxLength={24}
                      value={walkinIdNumber}
                      onChange={(e) => setWalkinIdNumber(e.target.value)}
                      placeholder={ID_PROOF_TYPES.find(t => t.value === walkinIdType)?.placeholder}
                      className="w-full p-2 rounded-lg border bg-white font-mono"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-stone-700 mb-1">Attach ID Photo / PDF</label>
                    <input
                      type="file"
                      accept="application/pdf,image/*"
                      capture="environment"
                      onChange={(e) => setWalkinIdFile(e.target.files?.[0] || null)}
                      className="w-full text-[11px] file:mr-2 file:py-1 file:px-2 file:rounded-md file:border-0 file:text-[10px] file:font-bold file:bg-[#0B2B20] file:text-white"
                    />
                  </div>
                </div>

                {walkinIdFile && (
                  <p className="text-[11px] font-semibold text-emerald-800">
                    ✓ ID document attached: {walkinIdFile.name}
                  </p>
                )}
              </div>

              {/* ON-SITE ADD-ON SERVICES (Requirement 1 & 4) */}
              <div className="p-4 bg-[#FAF8F5] rounded-2xl border border-stone-200 space-y-3">
                <span className="font-bold text-stone-800 block text-xs">
                  ➕ Add-On Services for Stay (Optional)
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {/* Taxi */}
                  <div>
                    <label className="block font-bold text-stone-700 mb-1">Mountain Taxi Transfer</label>
                    <select
                      value={walkinTaxiRouteId}
                      onChange={(e) => setWalkinTaxiRouteId(e.target.value)}
                      className="w-full p-2 rounded-lg border bg-white"
                    >
                      <option value="">No Taxi Needed</option>
                      {taxiRoutes.map(t => (
                        <option key={t.id} value={t.id}>
                          {t.from} (₹{t.priceSedan})
                        </option>
                      ))}
                    </select>
                    <select
                      value={walkinTaxiVehicle}
                      onChange={(e) => setWalkinTaxiVehicle(e.target.value as 'Sedan' | 'SUV')}
                      className="w-full p-2 rounded-lg border bg-white mt-2"
                    >
                      <option value="Sedan">Sedan (Dzire)</option>
                      <option value="SUV">Hill SUV (Innova / Bolero)</option>
                    </select>
                  </div>

                  {/* Food */}
                  <div>
                    <label className="block font-bold text-stone-700 mb-1">Pahadi Meal Arrangement</label>
                    <select
                      value={walkinFoodItemId}
                      onChange={(e) => setWalkinFoodItemId(e.target.value)}
                      className="w-full p-2 rounded-lg border bg-white"
                    >
                      <option value="">No Food Pre-booked</option>
                      {foodMenu.map(f => (
                        <option key={f.id} value={f.id}>
                          {f.name} (₹{f.price})
                        </option>
                      ))}
                    </select>
                    <input
                      type="number"
                      min={1}
                      value={walkinFoodQty}
                      onChange={(e) => setWalkinFoodQty(Number(e.target.value))}
                      placeholder="Quantity"
                      className="w-full p-2 rounded-lg border bg-white mt-2"
                    />
                  </div>

                  {/* Trek */}
                  <div>
                    <label className="block font-bold text-stone-700 mb-1">Guided Himalayan Trek</label>
                    <select
                      value={walkinTrekId}
                      onChange={(e) => setWalkinTrekId(e.target.value)}
                      className="w-full p-2 rounded-lg border bg-white"
                    >
                      <option value="">No Trek</option>
                      {treks.map(tr => (
                        <option key={tr.id} value={tr.id}>
                          {tr.title} (₹{tr.pricePerPerson}/pax)
                        </option>
                      ))}
                    </select>
                    <input
                      type="number"
                      min={1}
                      value={walkinTrekPax}
                      onChange={(e) => setWalkinTrekPax(Number(e.target.value))}
                      placeholder="Participants"
                      className="w-full p-2 rounded-lg border bg-white mt-2"
                    />
                  </div>
                </div>
              </div>

              <div className="p-4 bg-stone-50 rounded-2xl border border-stone-200 space-y-3">
                <span className="font-bold text-stone-800 block text-xs">
                  Reception Notes
                </span>

                <div>
                  <label className="block font-bold text-stone-700 mb-1">Special Requests / Reception Notes</label>
                  <textarea
                    rows={2}
                    value={walkinSpecialNotes}
                    onChange={(e) => setWalkinSpecialNotes(e.target.value)}
                    className="w-full p-2.5 rounded-lg border bg-white"
                    placeholder="On-site walk-in reception check-in"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-4 bg-[#0B2B20] hover:bg-[#164E3D] text-white font-bold rounded-2xl text-sm shadow-md transition"
              >
                ✓ Complete Check-In & Print Booking Summary
              </button>
            </form>
          </div>
        )}

        {/* ===================================================================== */}
        {/* TAB 3: BOOKINGS & GUEST FOLIO MANAGEMENT (Requirements 3, 5, 9)       */}
        {/* ===================================================================== */}
        {activeTab === 'bookings' && (
          <div className="space-y-6">
            <div className="flex flex-wrap justify-between items-center gap-4 bg-white p-5 rounded-2xl border border-stone-200">
              <div>
                <h2 className="font-serif text-xl font-bold text-[#0B2B20]">Guest Reservations & Folios</h2>
                <p className="text-xs text-stone-500">
                  Track guest check-in, ID verification, stay estimates and printable booking summaries.
                </p>
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <input
                  type="text"
                  value={bookingSearch}
                  onChange={(e) => setBookingSearch(e.target.value)}
                  placeholder="Search guest, phone, or booking ID..."
                  className="p-2.5 rounded-xl border border-stone-300 text-xs w-full sm:w-64 bg-stone-50"
                />
                <button
                  type="button"
                  onClick={handleRefreshBookings}
                  disabled={isRefreshingBookings}
                  className="px-3 py-2.5 rounded-xl border border-stone-300 text-xs font-bold text-stone-700 hover:bg-stone-50 disabled:opacity-60 whitespace-nowrap"
                >
                  {isRefreshingBookings ? 'Refreshing…' : '↻ Refresh'}
                </button>
              </div>
            </div>

            {bookingsError && (
              <div role="alert" className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-xs font-semibold text-red-800">
                {bookingsError}
              </div>
            )}

            <div className="bg-white rounded-3xl border border-stone-200 overflow-hidden shadow-2xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#FAF8F5] text-stone-600 font-bold uppercase text-[10px] border-b border-stone-200">
                    <tr>
                      <th className="p-4">Booking Ref</th>
                      <th className="p-4">Guest Details</th>
                      <th className="p-4">Room & Dates</th>
                      <th className="p-4">ID Proof / Document</th>
                      <th className="p-4 text-right">Stay Amount</th>
                      <th className="p-4 text-center">Status</th>
                      <th className="p-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100 text-stone-700">
                    {filteredBookings.map((bk) => (
                      <tr key={bk.id} className="hover:bg-stone-50/70 transition">
                        <td className="p-4 font-mono font-bold text-stone-900">
                          {bk.bookingNumber}
                          <span className="block text-[10px] font-normal text-stone-400">
                            {new Date(bk.createdAt).toLocaleDateString('en-IN')}
                          </span>
                        </td>

                        <td className="p-4">
                          <strong className="text-stone-900 block">{bk.guestName}</strong>
                          <span className="text-[11px] text-stone-500 block">📱 {bk.guestPhone}</span>
                          <span className="text-[11px] text-stone-500 block">✉️ {bk.guestEmail}</span>
                        </td>

                        <td className="p-4">
                          <strong className="text-stone-900 block">{bk.room.name}</strong>
                          <span className="text-[11px] text-stone-500">
                            {bk.checkIn} to {bk.checkOut} ({bk.nights}N)
                          </span>
                        </td>

                        <td className="p-4">
                          {bk.idProofType || bk.idProofNumber || bk.idProofName ? (
                            <div className="space-y-1">
                              <span className="bg-stone-100 text-stone-800 px-2 py-0.5 rounded text-[10px] font-bold block w-fit">
                                {idProofTypeLabel(bk.idProofType)}
                              </span>
                              {bk.idProofNumber ? (
                                <details className="text-[10px] text-stone-700">
                                  <summary className="cursor-pointer font-mono font-bold">
                                    •••• {bk.idProofNumber.replace(/\s+/g, '').slice(-4)}{' '}
                                    <span className="text-[9px] font-normal text-stone-400">show</span>
                                  </summary>
                                  <span className="font-mono break-all">{bk.idProofNumber}</span>
                                </details>
                              ) : null}
                              {bk.idProofData ? (
                                <a
                                  href={bk.idProofData}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-[11px] text-blue-700 hover:underline font-bold block"
                                >
                                  🔍 View ID photo
                                </a>
                              ) : (
                                <span className="text-[10px] text-stone-400 block">
                                  {bk.idProofName || 'No photo attached'}
                                </span>
                              )}
                            </div>
                          ) : (
                            <span className="text-[10px] text-amber-700 font-semibold">
                              ⏳ ID pending — collect at check-in
                            </span>
                          )}
                        </td>

                        <td className="p-4 text-right">
                          <div className="font-bold text-stone-900">₹{bk.totalAmount.toLocaleString('en-IN')}</div>
                          <div className="text-[10px] text-stone-400">Estimated stay amount</div>
                        </td>

                        <td className="p-4 text-center">
                          <select
                            value={bk.bookingStatus}
                            onChange={(e) => {
                              void updateBookingStatus(bk.id, e.target.value as Booking['bookingStatus']).catch(reportSaveError);
                            }}
                            className="text-[11px] font-bold p-1 rounded border bg-white"
                          >
                            <option value="CONFIRMED">CONFIRMED</option>
                            <option value="CHECKED_IN">CHECKED_IN</option>
                            <option value="CHECKED_OUT">CHECKED_OUT</option>
                            <option value="CANCELLED">CANCELLED</option>
                          </select>
                        </td>

                        <td className="p-4 text-right space-y-1">
                          <button
                            type="button"
                            onClick={() => handleOpenIdModal(bk)}
                            className="bg-amber-600 text-white px-2.5 py-1 rounded-md text-[11px] font-bold hover:bg-amber-700 block ml-auto"
                          >
                            🪪 {bk.idProofNumber || bk.idProofData ? 'Update ID' : 'Add Check-In ID'}
                          </button>

                          <button
                            type="button"
                            onClick={() => setSelectedBookingSummary(bk)}
                            className="bg-[#0B2B20] text-white px-2.5 py-1 rounded-md text-[11px] font-bold hover:bg-[#164E3D] block ml-auto"
                          >
                            📄 Summary
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              if (window.confirm(`Delete booking ${bk.bookingNumber}? This cannot be undone.`)) {
                                void deleteBooking(bk.id).catch(reportSaveError);
                              }
                            }}
                            className="text-[10px] text-red-600 hover:underline font-bold block ml-auto"
                          >
                            🗑️ Delete
                          </button>

                          <a
                            href={getOwnerWhatsAppAlertUrl(bk)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[10px] text-[#25D366] hover:underline font-bold block"
                            title="Alert Owner on WhatsApp (+91 7351748836)"
                          >
                            📱 WhatsApp ({CONTACT.phone})
                          </a>

                          <a
                            href={getOwnerEmailAlertUrl(bk)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[10px] text-amber-700 hover:underline font-bold block"
                            title="Alert Owner on Email (jageshwarstays@gmail.com)"
                          >
                            ✉️ Email Owner
                          </a>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ===================================================================== */}
        {/* TAB 4: MOUNTAIN CAB MANAGEMENT (Requirements 1, 2)                     */}
        {/* ===================================================================== */}
        {activeTab === 'taxi' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center bg-white p-5 rounded-2xl border border-stone-200">
              <div>
                <h2 className="font-serif text-xl font-bold text-[#0B2B20]">Mountain Taxi Routes & Pricing</h2>
                <p className="text-xs text-stone-500">Configure transfer rates for Kathgodam, Pantnagar, and day trips.</p>
              </div>
              <button
                type="button"
                onClick={() => handleOpenTaxiModal()}
                className="bg-[#0B2B20] text-white font-bold text-xs px-4 py-2.5 rounded-xl hover:bg-[#164E3D]"
              >
                + Add Taxi Route
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {taxiRoutes.map((route) => (
                <div key={route.id} className="bg-white p-5 rounded-3xl border border-stone-200 space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-emerald-800">{route.distance} • ~{route.duration}</span>
                      <h3 className="font-serif text-base font-bold text-[#0B2B20]">{route.from} ➔ {route.to}</h3>
                    </div>
                    <span className="text-xl">🚕</span>
                  </div>

                  <p className="text-xs text-stone-600">{route.description}</p>

                  <div className="flex justify-between text-xs font-bold pt-2 border-t">
                    <span>Sedan Rate: ₹{route.priceSedan}</span>
                    <span>SUV Rate: ₹{route.priceSUV}</span>
                  </div>

                  <div className="pt-2 flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleOpenTaxiModal(route)}
                      className="w-1/2 py-1.5 border rounded-lg font-bold text-xs hover:bg-stone-50"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => { if (window.confirm('Delete this cab route?')) void deleteTaxiRoute(route.id).catch(reportSaveError); }}
                      className="w-1/2 py-1.5 border border-red-200 text-red-600 rounded-lg font-bold text-xs hover:bg-red-50"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ===================================================================== */}
        {/* TAB 5: PAHADI FOOD MENU (Requirements 1, 2, 6)                        */}
        {/* ===================================================================== */}
        {activeTab === 'food' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center bg-white p-5 rounded-2xl border border-stone-200">
              <div>
                <h2 className="font-serif text-xl font-bold text-[#0B2B20]">Kumaoni & Satvik Kitchen Menu</h2>
                <p className="text-xs text-stone-500">Manage traditional dishes, prices, and food photos.</p>
              </div>
              <button
                type="button"
                onClick={() => handleOpenFoodModal()}
                className="bg-[#0B2B20] text-white font-bold text-xs px-4 py-2.5 rounded-xl hover:bg-[#164E3D]"
              >
                + Add Food Item
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {foodMenu.map((item) => (
                <div key={item.id} className="bg-white rounded-3xl border border-stone-200 overflow-hidden space-y-2">
                  <img src={item.image} alt={item.name} className="w-full h-36 object-cover" />
                  <div className="p-4 space-y-2">
                    <div className="flex justify-between">
                      <span className="text-[10px] font-bold text-emerald-800">{item.category}</span>
                      <span className="text-xs font-black text-stone-900">₹{item.price}</span>
                    </div>
                    <h3 className="font-serif font-bold text-sm text-[#0B2B20]">{item.name}</h3>
                    <p className="text-xs text-stone-500 line-clamp-2">{item.description}</p>
                    <div className="flex gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => handleOpenFoodModal(item)}
                        className="w-1/2 py-1 border rounded-lg text-xs font-bold"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => { if (window.confirm('Delete this menu item?')) void deleteFoodItem(item.id).catch(reportSaveError); }}
                        className="w-1/2 py-1 border border-red-200 text-red-600 rounded-lg text-xs font-bold"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ===================================================================== */}
        {/* TAB 6: GUIDED TREKS & TRACKING (Requirements 1, 2, 6)                  */}
        {/* ===================================================================== */}
        {activeTab === 'treks' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center bg-white p-5 rounded-2xl border border-stone-200">
              <div>
                <h2 className="font-serif text-xl font-bold text-[#0B2B20]">Trekking & Himalayan Guide Packages</h2>
                <p className="text-xs text-stone-500">Configure trail packages, difficulty ratings, and guide inclusions.</p>
              </div>
              <button
                type="button"
                onClick={() => handleOpenTrekModal()}
                className="bg-[#0B2B20] text-white font-bold text-xs px-4 py-2.5 rounded-xl hover:bg-[#164E3D]"
              >
                + Add Trek Package
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {treks.map((trek) => (
                <div key={trek.id} className="bg-white rounded-3xl border border-stone-200 overflow-hidden space-y-2">
                  <img src={trek.image} alt={trek.title} className="w-full h-40 object-cover" />
                  <div className="p-4 space-y-2">
                    <div className="flex justify-between">
                      <span className="text-[10px] font-bold text-emerald-800">{trek.difficulty} • {trek.duration}</span>
                      <span className="text-xs font-black text-stone-900">₹{trek.pricePerPerson}/pax</span>
                    </div>
                    <h3 className="font-serif font-bold text-sm text-[#0B2B20]">{trek.title}</h3>
                    <p className="text-xs text-stone-500 line-clamp-2">{trek.description}</p>
                    <div className="flex gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => handleOpenTrekModal(trek)}
                        className="w-1/2 py-1 border rounded-lg text-xs font-bold"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => { if (window.confirm('Delete this trek?')) void deleteTrek(trek.id).catch(reportSaveError); }}
                        className="w-1/2 py-1 border border-red-200 text-red-600 rounded-lg text-xs font-bold"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ===================================================================== */}
        {/* TAB 7: ENQUIRIES & DIRECT MESSAGES (Requirement 8)                    */}
        {/* ===================================================================== */}
        {activeTab === 'enquiries' && (
          <div className="space-y-4">
            <div className="bg-white p-5 rounded-2xl border border-stone-200">
              <h2 className="font-serif text-xl font-bold text-[#0B2B20]">Direct Guest Inquiries</h2>
              <p className="text-xs text-stone-500">Inquiries submitted by travelers seeking custom packages and temple darshan.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {enquiries.length === 0 ? (
                <p className="text-xs text-stone-500 p-8 text-center col-span-2">No inquiries yet.</p>
              ) : (
                enquiries.map((enq) => (
                  <div key={enq.id} className="bg-white p-5 rounded-2xl border border-stone-200 space-y-2 text-xs">
                    <div className="flex justify-between items-start">
                      <div>
                        <strong className="text-sm text-stone-900 block">{enq.name}</strong>
                        <span className="text-stone-500">📱 {enq.phone} • ✉️ {enq.email || 'No email'}</span>
                      </div>
                      <span className="text-[10px] text-stone-400">
                        {new Date(enq.createdAt).toLocaleDateString('en-IN')}
                      </span>
                    </div>

                    <div className="p-2.5 bg-[#FAF8F5] rounded-xl border border-stone-200 space-y-1">
                      <div className="font-semibold text-emerald-950">Interest: {enq.serviceRequested}</div>
                      <div className="text-stone-600">Dates: {enq.dates || 'Flexible'} • Guests: {enq.guests}</div>
                      {enq.message && <div className="text-stone-700 italic mt-1">&ldquo;{enq.message}&rdquo;</div>}
                    </div>

                    <a
                      href={`https://wa.me/${enq.phone.replace(/\D/g, '')}?text=Namaste%20${encodeURIComponent(enq.name)}!%20Replying%20to%20your%20inquiry%20regarding%20Jageshwar%20Stays.`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#25D366] text-white font-bold rounded-lg text-xs"
                    >
                      <span>💬 Reply via WhatsApp</span>
                    </a>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* ===================================================================== */}
        {/* TAB 8: REVIEWS & RATINGS MODERATION (Requirement 7)                   */}
        {/* ===================================================================== */}
        {activeTab === 'reviews' && (
          <div className="space-y-4">
            <div className="bg-white p-5 rounded-2xl border border-stone-200 flex flex-wrap items-start justify-between gap-4">
              <div>
                <h2 className="font-serif text-xl font-bold text-[#0B2B20]">Guest Reviews & Ratings Moderation</h2>
                <p className="text-xs text-stone-500">
                  Approve or hide reviews submitted by pilgrims. Approved reviews appear on the website instantly.
                </p>
              </div>
              <button
                type="button"
                onClick={handleRefreshReviews}
                disabled={isRefreshingReviews}
                className="px-4 py-2 rounded-xl border border-stone-300 text-xs font-bold text-stone-700 hover:bg-stone-50 disabled:opacity-60"
              >
                {isRefreshingReviews ? 'Refreshing…' : '↻ Refresh from server'}
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              {([
                { key: 'all', label: `All (${reviews.length})` },
                { key: 'pending', label: `Pending approval (${pendingReviewCount})` },
                { key: 'approved', label: `Approved (${approvedReviewCount})` },
              ] as const).map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setReviewFilter(tab.key)}
                  className={`px-3.5 py-1.5 rounded-full font-bold border transition ${
                    reviewFilter === tab.key
                      ? 'bg-[#0B2B20] text-white border-[#0B2B20]'
                      : 'bg-white text-stone-700 border-stone-300 hover:bg-stone-50'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {reviewError && (
              <div role="alert" className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-xs font-semibold text-red-800">
                {reviewError}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {visibleReviews.length === 0 && (
                <div className="md:col-span-2 rounded-2xl border border-dashed border-stone-300 bg-white p-10 text-center">
                  <span className="text-3xl">⭐</span>
                  <h3 className="mt-2 font-serif text-base font-bold text-[#0B2B20]">
                    {reviewFilter === 'pending' ? 'No reviews waiting for approval' : 'No reviews in this view'}
                  </h3>
                  <p className="mt-1 text-xs text-stone-500">
                    Guest reviews submitted from the website will appear here.
                  </p>
                </div>
              )}
              {visibleReviews.map((rev) => (
                <div key={rev.id} className="bg-white p-5 rounded-2xl border border-stone-200 space-y-2 text-xs">
                  <div className="flex justify-between items-start">
                    <div>
                      <strong className="text-sm text-stone-900 block">{rev.name}</strong>
                      <span className="text-stone-500">📍 {rev.city} • {rev.serviceReviewed}</span>
                    </div>
                    <span className="text-amber-500 font-bold text-sm">
                      {'★'.repeat(rev.rating)}
                    </span>
                  </div>

                  <p className="text-stone-700 italic">&ldquo;{rev.experience}&rdquo;</p>

                  <div className="flex justify-between items-center gap-3 pt-2 border-t">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                      rev.is_approved ? 'bg-emerald-100 text-emerald-900' : 'bg-amber-100 text-amber-900'
                    }`}>
                      {rev.is_approved ? 'Approved & Visible on Website' : 'Pending approval'}
                    </span>

                    <button
                      type="button"
                      onClick={() => handleModerateReview(rev.id, !rev.is_approved)}
                      disabled={reviewBusyId === rev.id}
                      className={`text-xs font-bold hover:underline disabled:opacity-50 ${
                        rev.is_approved ? 'text-stone-600' : 'text-emerald-800'
                      }`}
                    >
                      {reviewBusyId === rev.id
                        ? 'Saving…'
                        : rev.is_approved
                          ? 'Hide Review'
                          : 'Approve Review'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ===================================================================== */}
        {/* TAB 9: NOTIFICATION DIAGNOSTICS & OWNER ALERTS (Requirements 8, 9)     */}
        {/* ===================================================================== */}
        {activeTab === 'notifications' && (
          <div className="space-y-6 max-w-4xl mx-auto">
            <div className="bg-white p-6 rounded-3xl border border-stone-200 shadow-sm space-y-2">
              <span className="text-xs uppercase font-bold tracking-widest text-[#C59B27] block">
                Live Alert Verification & Diagnostics
              </span>
              <h2 className="font-serif text-2xl font-bold text-[#0B2B20]">
                Owner Notifications (WhatsApp & Gmail)
              </h2>
              <p className="text-xs text-stone-600 leading-relaxed">
                Verify and test that booking alerts and guest confirmations reach the owner immediately via WhatsApp and Email.
              </p>
            </div>

            {/* LIVE CONFIGURATION RECAP CARD */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-white p-5 rounded-2xl border border-emerald-200 shadow-2xs space-y-2">
                <div className="flex items-center gap-2">
                  <span className="text-xl">📱</span>
                  <span className="font-bold text-sm text-stone-900">Owner WhatsApp</span>
                </div>
                <div className="text-lg font-black text-emerald-900">{CONTACT.phone}</div>
                <p className="text-[11px] text-stone-500">
                  Target for instant booking alerts, customer queries, and pickup schedules.
                </p>
                <div className="pt-2">
                  <a
                    href={`https://wa.me/${CONTACT.whatsAppDigits}?text=${encodeURIComponent(
                      `🔔 *TEST ALERT - Jageshwar Stays*\n\nThis is a test notification to verify that WhatsApp alerts are working properly for +91 7351748836.\n\nSample Booking Ref: JAG-2026-TEST\nStatus: System Operational`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 w-full py-2.5 bg-[#25D366] hover:bg-[#20ba59] text-white font-bold rounded-xl text-xs transition shadow-xs"
                  >
                    <span>💬 Test Owner WhatsApp Alert Now</span>
                  </a>
                </div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-amber-200 shadow-2xs space-y-2">
                <div className="flex items-center gap-2">
                  <span className="text-xl">✉️</span>
                  <span className="font-bold text-sm text-stone-900">Owner Gmail</span>
                </div>
                <div className="text-base font-black text-stone-900 truncate">{CONTACT.email}</div>
                <p className="text-[11px] text-stone-500">
                  Target for official booking folios, guest confirmations, and reception alerts.
                </p>
                <div className="pt-2">
                  <a
                    href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(CONTACT.email)}&su=${encodeURIComponent('🔔 TEST NOTIFICATION: Jageshwar Dham Booking System')}&body=${encodeURIComponent(
                      `Namaste Gokul Ji,\n\nThis is a verification test email confirming that booking notifications can be received at jageshwarstays@gmail.com.\n\nSystem: Jageshwar Stays PMS\nOwner Phone: +91 7351748836\nStatus: Ready`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 w-full py-2.5 bg-[#0B2B20] hover:bg-[#164E3D] text-white font-bold rounded-xl text-xs transition shadow-xs"
                  >
                    <span>✉️ Test Owner Gmail Alert Now</span>
                  </a>
                </div>
              </div>
            </div>

            {/* STEP-BY-STEP VERIFICATION GUIDE */}
            <div className="bg-white p-6 rounded-3xl border border-stone-200 shadow-sm space-y-4 text-xs">
              <h3 className="font-serif text-lg font-bold text-[#0B2B20] flex items-center gap-2">
                <span>🔍</span>
                <span>How to Verify that Notifications are Working (Step-by-Step)</span>
              </h3>

              <div className="space-y-3 text-stone-700">
                <div className="p-3.5 bg-[#FAF8F5] rounded-xl border border-stone-200 space-y-1">
                  <span className="font-bold text-stone-900 block">Step 1: Test Direct WhatsApp Click-to-Chat</span>
                  <p className="text-[11px] text-stone-600">
                    Click the green <strong>&ldquo;Test Owner WhatsApp Alert Now&rdquo;</strong> button above, or click the floating WhatsApp button in the bottom-right corner. It will immediately open WhatsApp Web or the WhatsApp app on your phone with a pre-filled booking message addressed directly to <strong>+91 7351748836</strong>.
                  </p>
                </div>

                <div className="p-3.5 bg-[#FAF8F5] rounded-xl border border-stone-200 space-y-1">
                  <span className="font-bold text-stone-900 block">Step 2: Complete a Test Guest Booking</span>
                  <p className="text-[11px] text-stone-600">
                    Go to the website homepage <a href="/" target="_blank" className="text-emerald-800 font-bold underline">here</a>, select any room (e.g. Deodar Forest Deluxe), fill in the guest details, and click &ldquo;Request Booking Confirmation&rdquo;.
                  </p>
                </div>

                <div className="p-3.5 bg-[#FAF8F5] rounded-xl border border-stone-200 space-y-1">
                  <span className="font-bold text-stone-900 block">Step 3: Check the Generated Booking Summary</span>
                  <p className="text-[11px] text-stone-600">
                    As soon as the booking request is submitted, the official booking summary appears with dedicated notification buttons:
                    <br />• <strong>&ldquo;📱 Alert Owner (WhatsApp: +91 7351748836)&rdquo;</strong> — sends the complete breakdown to the owner.
                    <br />• <strong>&ldquo;✉️ Email Alert to Owner&rdquo;</strong> — sends the folio directly to <strong>jageshwarstays@gmail.com</strong>.
                    <br />The folio also instructs the guest to alert the owner so room, meal, cab and trek arrangements can be made.
                  </p>
                </div>

                <div className="p-3.5 bg-[#FAF8F5] rounded-xl border border-stone-200 space-y-1">
                  <span className="font-bold text-stone-900 block">Step 4: Check the Admin Bookings Table</span>
                  <p className="text-[11px] text-stone-600">
                    Under the <strong>&ldquo;📋 Bookings &amp; Folios&rdquo;</strong> tab in this admin dashboard, every reservation has a 1-click <strong>&ldquo;📱 WhatsApp (+91 7351748836)&rdquo;</strong> and <strong>&ldquo;✉️ Email Owner&rdquo;</strong> link so reception staff can re-alert the owner at any time.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* ======================================================================= */}
      {/* MODAL 1: ADD / EDIT ROOM (Requirement 6 - Camera / Gallery Upload)       */}
      {/* ======================================================================= */}
      {isRoomModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 p-3 sm:p-4">
          <div className="flex min-h-full items-start justify-center sm:items-center">
          <div className="my-4 w-full max-w-2xl rounded-3xl border border-stone-200 bg-white p-4 sm:p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between gap-3 border-b pb-3">
              <h3 className="font-serif font-bold text-lg text-[#0B2B20]">
                {editingRoom ? 'Edit Room' : 'Add New Room'}
              </h3>
              <button onClick={() => setIsRoomModalOpen(false)} className="grid h-9 w-9 place-items-center rounded-full border border-stone-200 font-bold text-stone-500 hover:bg-stone-50" aria-label="Close">✕</button>
            </div>

            <form onSubmit={handleSaveRoom} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1">Room Name *</label>
                  <input
                    type="text"
                    required
                    value={roomName}
                    onChange={(e) => setRoomName(e.target.value)}
                    placeholder="e.g. Pine Forest Deluxe Room"
                    className="w-full p-2.5 rounded-lg border bg-stone-50"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">Room #</label>
                  <input
                    type="text"
                    value={roomNumber}
                    onChange={(e) => setRoomNumber(e.target.value)}
                    placeholder="101"
                    className="w-full p-2.5 rounded-lg border bg-stone-50"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1">Category</label>
                  <select
                    value={roomCategory}
                    onChange={(e) => setRoomCategory(e.target.value as Room['category'])}
                    className="w-full p-2.5 rounded-lg border bg-stone-50 font-bold"
                  >
                    <option value="Deluxe">Deluxe</option>
                    <option value="Suite">Suite</option>
                    <option value="Cottage">Cottage</option>
                    <option value="Standard">Standard</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold mb-1">Price per Night (₹) *</label>
                  <input
                    type="number"
                    required
                    value={roomPrice}
                    onChange={(e) => setRoomPrice(Number(e.target.value))}
                    className="w-full p-2.5 rounded-lg border bg-stone-50 font-bold"
                  />
                </div>
              </div>

              {/* ROOM PHOTOS (up to 10, labeled: washroom, view, etc.) */}
              <div className="space-y-3 rounded-2xl border border-stone-200 bg-[#FAF8F5] p-4">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold text-[#0B2B20]">Room Photos (max {MAX_ROOM_IMAGES})</p>
                    <p className="text-[11px] text-stone-500">Add labeled photos like washroom, view, balcony, bed area. First photo is the cover image. ({roomImages.filter(i=>i.url.trim()).length}/{MAX_ROOM_IMAGES} added)</p>
                  </div>
                  <button
                    type="button"
                    onClick={addRoomImageSlot}
                    disabled={roomImages.length >= MAX_ROOM_IMAGES}
                    className="shrink-0 self-start rounded-lg bg-[#0B2B20] px-3 py-2 text-[11px] font-bold text-white disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    + Add photo
                  </button>
                </div>

                <div className="space-y-4">
                  {roomImages.map((img, index) => (
                    <div key={index} className="rounded-xl border border-stone-200 bg-white p-3 space-y-2">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-emerald-100 px-2 text-[10px] font-bold text-emerald-900">
                            {index === 0 ? 'Cover' : `#${index + 1}`}
                          </span>
                          <label className="text-[11px] font-bold text-stone-700">Photo label</label>
                        </div>
                        <div className="flex flex-wrap items-center gap-1">
                          <button type="button" onClick={() => moveRoomImage(index, -1)} disabled={index === 0} className="px-2 py-1 text-[10px] font-bold rounded border border-stone-200 disabled:opacity-30">↑</button>
                          <button type="button" onClick={() => moveRoomImage(index, 1)} disabled={index === roomImages.length - 1} className="px-2 py-1 text-[10px] font-bold rounded border border-stone-200 disabled:opacity-30">↓</button>
                          <button type="button" onClick={() => removeRoomImageSlot(index)} className="px-2 py-1 text-[10px] font-bold rounded border border-red-200 text-red-700 hover:bg-red-50">Remove</button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <div className="sm:col-span-1">
                          <select
                            value={(ROOM_IMAGE_LABELS as readonly string[]).includes(img.label) ? img.label : 'Other'}
                            onChange={(e) => updateRoomImage(index, { label: e.target.value })}
                            className="w-full p-2.5 rounded-lg border bg-stone-50 text-xs font-semibold"
                          >
                            {ROOM_IMAGE_LABELS.map((label) => (
                              <option key={label} value={label}>{label}</option>
                            ))}
                          </select>
                          {(!(ROOM_IMAGE_LABELS as readonly string[]).includes(img.label) || img.label === 'Other') && (
                            <input
                              type="text"
                              value={img.label === 'Other' ? '' : img.label}
                              onChange={(e) => updateRoomImage(index, { label: e.target.value || 'Other' })}
                              placeholder="Custom label (e.g. Mountain view)"
                              className="mt-2 w-full p-2.5 rounded-lg border bg-stone-50 text-xs"
                            />
                          )}
                        </div>
                        <div className="sm:col-span-2">
                          <ImageUploadField
                            label={index === 0 ? 'Cover photo' : `Photo ${index + 1}`}
                            value={img.url}
                            onChange={(url) => updateRoomImage(index, { url })}
                            categoryFilter="room"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <p className="text-[10px] text-stone-500">Tip: add washroom, view, bed, and entrance photos so guests know exactly what to expect.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1">Distance from Temple (Text)</label>
                  <input
                    type="text"
                    value={roomDistance}
                    onChange={(e) => setRoomDistance(e.target.value)}
                    placeholder="150 meters (2 mins walk)"
                    className="w-full p-2.5 rounded-lg border bg-stone-50"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">Distance (Meters, for filtering)</label>
                  <input
                    type="number"
                    value={roomMeters}
                    onChange={(e) => setRoomMeters(Number(e.target.value))}
                    className="w-full p-2.5 rounded-lg border bg-stone-50"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <div>
                  <label className="block font-bold mb-1">Max Adults</label>
                  <input
                    type="number"
                    value={roomAdults}
                    onChange={(e) => setRoomAdults(Number(e.target.value))}
                    className="w-full p-2 rounded-lg border bg-stone-50"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">Max Kids</label>
                  <input
                    type="number"
                    value={roomChildren}
                    onChange={(e) => setRoomChildren(Number(e.target.value))}
                    className="w-full p-2 rounded-lg border bg-stone-50"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">Status</label>
                  <select
                    value={roomStatus}
                    onChange={(e) => setRoomStatus(e.target.value as Room['status'])}
                    className="w-full p-2 rounded-lg border bg-stone-50 font-bold"
                  >
                    <option value="Available">Available</option>
                    <option value="On Cleaning">On Cleaning</option>
                    <option value="Engaged">Engaged</option>
                    <option value="Maintenance">Maintenance</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold mb-1">Amenities (Comma separated)</label>
                <input
                  type="text"
                  value={roomAmenitiesText}
                  onChange={(e) => setRoomAmenitiesText(e.target.value)}
                  className="w-full p-2.5 rounded-lg border bg-stone-50"
                />
              </div>

              <div>
                <label className="block font-bold mb-1">Description</label>
                <textarea
                  rows={3}
                  value={roomDesc}
                  onChange={(e) => setRoomDesc(e.target.value)}
                  className="w-full p-2.5 rounded-lg border bg-stone-50"
                ></textarea>
              </div>

              <div className="pt-2 flex flex-col-reverse sm:flex-row justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsRoomModalOpen(false)}
                  className="px-4 py-2.5 border rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-[#0B2B20] text-white font-bold rounded-xl"
                >
                  Save Room
                </button>
              </div>
            </form>
          </div>
          </div>
        </div>
      )}

      {/* ======================================================================= */}
      {/* MODAL 2: ADD / EDIT TAXI ROUTE                                          */}
      {/* ======================================================================= */}
      {isTaxiModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 p-3 sm:p-4">
          <div className="flex min-h-full items-start sm:items-center justify-center">
          <div className="my-4 w-full max-w-md rounded-3xl bg-white p-4 sm:p-6 space-y-4 shadow-2xl">
            <h3 className="font-serif font-bold text-lg text-[#0B2B20]">
              {editingTaxi ? 'Edit Taxi Route' : 'Add Taxi Route'}
            </h3>
            <form onSubmit={handleSaveTaxi} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold mb-1">Pickup Location (From) *</label>
                <input
                  type="text"
                  required
                  value={taxiFrom}
                  onChange={(e) => setTaxiFrom(e.target.value)}
                  placeholder="e.g. Kathgodam Railway Station"
                  className="w-full p-2.5 border rounded-lg bg-stone-50"
                />
              </div>

              <div>
                <label className="block font-bold mb-1">Drop Location (To)</label>
                <input
                  type="text"
                  value={taxiTo}
                  onChange={(e) => setTaxiTo(e.target.value)}
                  className="w-full p-2.5 border rounded-lg bg-stone-50"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold mb-1">Distance (e.g. 120 km)</label>
                  <input
                    type="text"
                    value={taxiDistance}
                    onChange={(e) => setTaxiDistance(e.target.value)}
                    className="w-full p-2 border rounded-lg bg-stone-50"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">Duration (e.g. 4 hrs)</label>
                  <input
                    type="text"
                    value={taxiDuration}
                    onChange={(e) => setTaxiDuration(e.target.value)}
                    className="w-full p-2 border rounded-lg bg-stone-50"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold mb-1">Sedan Price (₹)</label>
                  <input
                    type="number"
                    value={taxiPriceSedan}
                    onChange={(e) => setTaxiPriceSedan(Number(e.target.value))}
                    className="w-full p-2 border rounded-lg bg-stone-50 font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">SUV Price (₹)</label>
                  <input
                    type="number"
                    value={taxiPriceSUV}
                    onChange={(e) => setTaxiPriceSUV(Number(e.target.value))}
                    className="w-full p-2 border rounded-lg bg-stone-50 font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold mb-1">Description</label>
                <textarea
                  rows={2}
                  value={taxiDesc}
                  onChange={(e) => setTaxiDesc(e.target.value)}
                  className="w-full p-2.5 border rounded-lg bg-stone-50"
                ></textarea>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button type="button" onClick={() => setIsTaxiModalOpen(false)} className="px-4 py-2 border rounded-xl">Cancel</button>
                <button type="submit" className="px-5 py-2 bg-[#0B2B20] text-white font-bold rounded-xl">Save Route</button>
              </div>
            </form>
          </div>
          </div>
        </div>
      )}

      {/* ======================================================================= */}
      {/* MODAL 3: ADD / EDIT FOOD ITEM (Camera / Gallery Upload)                  */}
      {/* ======================================================================= */}
      {isFoodModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 p-3 sm:p-4">
          <div className="flex min-h-full items-start sm:items-center justify-center">
          <div className="my-4 w-full max-w-md rounded-3xl bg-white p-4 sm:p-6 space-y-4 shadow-2xl">
            <h3 className="font-serif font-bold text-lg text-[#0B2B20]">
              {editingFood ? 'Edit Food Item' : 'Add Food Item'}
            </h3>
            <form onSubmit={handleSaveFood} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold mb-1">Dish Name *</label>
                <input
                  type="text"
                  required
                  value={foodName}
                  onChange={(e) => setFoodName(e.target.value)}
                  placeholder="e.g. Traditional Kumaoni Thali"
                  className="w-full p-2.5 border rounded-lg bg-stone-50"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold mb-1">Category</label>
                  <select
                    value={foodCategory}
                    onChange={(e) => setFoodCategory(e.target.value as FoodItem['category'])}
                    className="w-full p-2 rounded-lg border bg-stone-50 font-bold"
                  >
                    <option value="Kumaoni Special">Kumaoni Special</option>
                    <option value="Satvik">Satvik (Temple Satvik)</option>
                    <option value="Breakfast">Breakfast</option>
                    <option value="Beverages">Beverages</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold mb-1">Price (₹) *</label>
                  <input
                    type="number"
                    required
                    value={foodPrice}
                    onChange={(e) => setFoodPrice(Number(e.target.value))}
                    className="w-full p-2 border rounded-lg bg-stone-50 font-bold"
                  />
                </div>
              </div>

              {/* CAMERA / GALLERY IMAGE UPLOAD (Requirement 6) */}
              <ImageUploadField
                label="Food Photo (Camera or Gallery)"
                value={foodImage}
                onChange={setFoodImage}
                categoryFilter="food"
              />

              <div>
                <label className="block font-bold mb-1">Description</label>
                <textarea
                  rows={2}
                  value={foodDesc}
                  onChange={(e) => setFoodDesc(e.target.value)}
                  className="w-full p-2.5 border rounded-lg bg-stone-50"
                ></textarea>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button type="button" onClick={() => setIsFoodModalOpen(false)} className="px-4 py-2 border rounded-xl">Cancel</button>
                <button type="submit" className="px-5 py-2 bg-[#0B2B20] text-white font-bold rounded-xl">Save Item</button>
              </div>
            </form>
          </div>
          </div>
        </div>
      )}

      {/* ======================================================================= */}
      {/* MODAL 4: ADD / EDIT TREK (Camera / Gallery Upload)                       */}
      {/* ======================================================================= */}
      {isTrekModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl w-full max-w-md p-6 space-y-4 shadow-2xl">
            <h3 className="font-serif font-bold text-lg text-[#0B2B20]">
              {editingTrek ? 'Edit Trek Package' : 'Add Trek Package'}
            </h3>
            <form onSubmit={handleSaveTrek} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold mb-1">Trek / Hike Title *</label>
                <input
                  type="text"
                  required
                  value={trekTitle}
                  onChange={(e) => setTrekTitle(e.target.value)}
                  placeholder="e.g. Vridh Jageshwar 360° Peak Hike"
                  className="w-full p-2.5 border rounded-lg bg-stone-50"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block font-bold mb-1">Duration</label>
                  <input
                    type="text"
                    value={trekDuration}
                    onChange={(e) => setTrekDuration(e.target.value)}
                    placeholder="4 Hours"
                    className="w-full p-2 border rounded-lg bg-stone-50"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">Difficulty</label>
                  <select
                    value={trekDifficulty}
                    onChange={(e) => setTrekDifficulty(e.target.value as Trek['difficulty'])}
                    className="w-full p-2 rounded-lg border bg-stone-50 font-bold"
                  >
                    <option value="Easy">Easy</option>
                    <option value="Moderate">Moderate</option>
                    <option value="Challenging">Challenging</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold mb-1">Rate / Pax (₹)</label>
                  <input
                    type="number"
                    value={trekPrice}
                    onChange={(e) => setTrekPrice(Number(e.target.value))}
                    className="w-full p-2 border rounded-lg bg-stone-50 font-bold"
                  />
                </div>
              </div>

              {/* CAMERA / GALLERY IMAGE UPLOAD (Requirement 6) */}
              <ImageUploadField
                label="Trek Photo (Camera or Gallery)"
                value={trekImage}
                onChange={setTrekImage}
                categoryFilter="trek"
              />

              <div>
                <label className="block font-bold mb-1">Includes (Comma separated)</label>
                <input
                  type="text"
                  value={trekIncludesText}
                  onChange={(e) => setTrekIncludesText(e.target.value)}
                  className="w-full p-2.5 border rounded-lg bg-stone-50"
                />
              </div>

              <div>
                <label className="block font-bold mb-1">Description</label>
                <textarea
                  rows={2}
                  value={trekDesc}
                  onChange={(e) => setTrekDesc(e.target.value)}
                  className="w-full p-2.5 border rounded-lg bg-stone-50"
                ></textarea>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button type="button" onClick={() => setIsTrekModalOpen(false)} className="px-4 py-2 border rounded-xl">Cancel</button>
                <button type="submit" className="px-5 py-2 bg-[#0B2B20] text-white font-bold rounded-xl">Save Trek</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================================= */}
      {/* MODAL 5: CHECK-IN ID DOCUMENT (STAFF RECORDS AT RECEPTION)                */}
      {/* ======================================================================= */}
      {idModalBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl border border-stone-200">
            <div className="flex items-start justify-between gap-3 border-b border-stone-200 bg-[#0B2B20] px-5 py-4 rounded-t-2xl text-white">
              <div>
                <h3 className="font-serif text-lg font-bold">🪪 Record Guest ID at Check-In</h3>
                <p className="text-[11px] text-emerald-200">
                  {idModalBooking.bookingNumber} • {idModalBooking.guestName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIdModalBooking(null)}
                className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 text-xs font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveIdProof} className="space-y-4 p-5 text-xs">
              <div>
                <label className="block font-bold text-stone-700 mb-1">Document Type *</label>
                <select
                  value={idFormType}
                  onChange={(e) => setIdFormType(e.target.value as IdProofType)}
                  className="w-full p-2.5 rounded-lg border bg-stone-50 font-bold"
                >
                  {ID_PROOF_TYPES.map((t) => (
                    <option key={t.value} value={t.value}>{t.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1">
                  {idProofTypeLabel(idFormType)} Number
                </label>
                <input
                  type="text"
                  maxLength={24}
                  value={idFormNumber}
                  onChange={(e) => setIdFormNumber(e.target.value)}
                  placeholder={ID_PROOF_TYPES.find(t => t.value === idFormType)?.placeholder}
                  className="w-full p-2.5 rounded-lg border bg-stone-50 font-mono"
                />
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1">ID Photo / PDF (camera or file)</label>
                <input
                  type="file"
                  accept="application/pdf,image/*"
                  capture="environment"
                  onChange={(e) => setIdFormFile(e.target.files?.[0] || null)}
                  className="w-full text-[11px] file:mr-2 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-[10px] file:font-bold file:bg-[#0B2B20] file:text-white"
                />
                {idFormFile && (
                  <p className="mt-1 text-[11px] font-semibold text-emerald-800">
                    ✓ Ready to attach: {idFormFile.name}
                  </p>
                )}
                <p className="mt-1 text-[10px] text-stone-500">
                  The document is stored with this booking. Guests can present Aadhaar, PAN, Driving License,
                  Passport or Voter ID.
                </p>
              </div>

              {idModalBooking.bookingStatus === 'CONFIRMED' && (
                <div className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-[11px] text-amber-900">
                  Saving the ID will also mark this reservation as <strong>CHECKED_IN</strong>.
                </div>
              )}

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setIdModalBooking(null)}
                  className="px-4 py-2 rounded-xl border border-stone-300 font-bold text-stone-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingId}
                  className="px-5 py-2 rounded-xl bg-[#0B2B20] text-white font-bold disabled:opacity-60"
                >
                  {isSavingId ? 'Saving…' : 'Save ID & Check In'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================================= */}
      {/* MODAL 6: BOOKING SUMMARY & PRINTABLE FOLIO                                */}
      {/* ======================================================================= */}
      {selectedBookingSummary && (
        <BookingSummaryModal
          booking={selectedBookingSummary}
          onClose={() => setSelectedBookingSummary(null)}
        />
      )}
    </div>
  );
}
