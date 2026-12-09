export type RoomCategory = 'Deluxe' | 'Suite' | 'Cottage' | 'Standard';
export type RoomStatus = 'Available' | 'On Cleaning' | 'Engaged' | 'Maintenance' | 'Vacant' | 'Booked';

export interface RoomImage {
  url: string;
  label: string;
}

export const ROOM_IMAGE_LABELS = [
  'Room view',
  'Washroom',
  'Bathroom',
  'Balcony / View',
  'Bed area',
  'Entrance',
  'Exterior',
  'Dining area',
  'Other',
] as const;

export const MAX_ROOM_IMAGES = 10;

export interface Room {
  id: string;
  name: string;
  category: RoomCategory;
  description: string;
  pricePerNight: number;
  capacityAdults: number;
  capacityChildren: number;
  distanceFromTemple: string; // TODO(owner): verify each distance claim on Google Maps before editing.
  distanceMeters: number;     // for sorting / filtering — TODO(owner): keep in sync with distanceFromTemple.
  view: string;
  image: string; // cover image (first image)
  images?: RoomImage[]; // up to MAX_ROOM_IMAGES, labeled (washroom, view, etc.)
  amenities: string[];
  status: RoomStatus;
  roomNumber?: string;
}

export function normalizeRoomImages(room: Pick<Room, 'image' | 'images'>): RoomImage[] {
  const raw = Array.isArray(room.images) ? room.images : [];
  const cleaned = raw
    .filter((img): img is RoomImage => Boolean(img) && typeof img.url === 'string' && img.url.trim().length > 0)
    .map((img, index) => ({
      url: img.url.trim(),
      label: (typeof img.label === 'string' && img.label.trim()) ? img.label.trim() : (index === 0 ? 'Room view' : 'Photo'),
    }))
    .slice(0, MAX_ROOM_IMAGES);

  if (cleaned.length > 0) return cleaned;
  if (typeof room.image === 'string' && room.image.trim()) {
    return [{ url: room.image.trim(), label: 'Room view' }];
  }
  return [];
}

export function normalizeRoom<T extends Pick<Room, 'image' | 'images'>>(room: T): T & { image: string; images: RoomImage[] } {
  const images = normalizeRoomImages(room);
  return {
    ...room,
    images,
    image: images[0]?.url || room.image || '',
  };
}

export interface TaxiRoute {
  id: string;
  from: string;
  to: string;
  distance: string;
  duration: string;
  priceSedan: number;
  priceSUV: number;
  description: string;
}

export interface FoodItem {
  id: string;
  name: string;
  category: 'Kumaoni Special' | 'Satvik' | 'Breakfast' | 'Beverages';
  description: string;
  price: number;
  isVeg: boolean;
  image: string;
}

export interface Trek {
  id: string;
  title: string;
  duration: string;
  difficulty: 'Easy' | 'Moderate' | 'Challenging';
  altitude: string;
  pricePerPerson: number;
  image: string;
  description: string;
  includes: string[];
}

export type IdProofType = 'AADHAAR' | 'PAN' | 'DRIVING_LICENSE' | 'PASSPORT' | 'VOTER_ID' | 'OTHER';

export const ID_PROOF_TYPES: { value: IdProofType; label: string; placeholder: string }[] = [
  { value: 'AADHAAR', label: 'Aadhaar Card', placeholder: '12-digit Aadhaar number' },
  { value: 'PAN', label: 'PAN Card', placeholder: '10-character PAN (e.g. ABCDE1234F)' },
  { value: 'DRIVING_LICENSE', label: 'Driving License', placeholder: 'Driving license number' },
  { value: 'PASSPORT', label: 'Passport', placeholder: 'Passport number' },
  { value: 'VOTER_ID', label: 'Voter ID (EPIC)', placeholder: 'Voter ID / EPIC number' },
  { value: 'OTHER', label: 'Other Govt. ID', placeholder: 'Document number' },
];

export function idProofTypeLabel(type?: IdProofType | string): string {
  return ID_PROOF_TYPES.find((t) => t.value === type)?.label ?? 'Govt. ID';
}

export interface Booking {
  id: string;
  bookingNumber: string;
  createdAt: string;
  source: 'ONLINE_GUEST' | 'FRONT_DESK_ADMIN';
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  idProofType?: IdProofType;
  idProofNumber?: string;
  idProofName?: string;
  idProofUrl?: string;
  idProofData?: string; // Base64 data URL for local storage
  aadhaarLast4?: string;
  notificationStatus?: 'sent' | 'not_configured' | 'failed' | 'pending' | 'not_applicable';
  notificationError?: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  adults: number;
  children: number;
  room: Room;
  taxi?: {
    route: TaxiRoute;
    vehicle: 'Sedan' | 'SUV';
    pickupTime?: string;
  };
  foodItems?: { item: FoodItem; quantity: number }[];
  treks?: { trek: Trek; participants: number }[];
  roomAmount: number;
  taxiAmount: number;
  foodAmount: number;
  trekAmount: number;
  subtotal: number;
  totalAmount: number;
  bookingStatus: 'CONFIRMED' | 'CHECKED_IN' | 'CHECKED_OUT' | 'CANCELLED';
  acceptedRefundPolicy: boolean;
  specialRequests?: string;
}

export interface GuestReview {
  id: string;
  name: string;
  city: string;
  rating: number;
  experience: string;
  serviceReviewed: string;
  is_approved: boolean;
  created_at: string;
}

// Initial Sample Rooms located near Jageshwar Dham
export const INITIAL_ROOMS: Room[] = [
  {
    id: 'room-1',
    name: 'Deodar Forest View Deluxe',
    category: 'Deluxe',
    status: 'Available',
    roomNumber: '101',
    description: 'Immerse in tranquility overlooking towering deodar pine trees with private balcony, 24/7 hot water geyser, electric kettle, and heated wooden floors.',
    pricePerNight: 2800,
    capacityAdults: 2,
    capacityChildren: 1,
    distanceFromTemple: '150 meters (2 mins walk)',
    distanceMeters: 150,
    view: 'Dense Deodar Pine Forest & Mountain Stream',
    image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1000&q=80',
    amenities: [
      'Free High-Speed Wi-Fi',
      '24/7 Hot Water Geyser',
      'Electric Kettle with Kumaoni Herbal Teas',
      'Heavy Room Heater',
      'Private Forest Balcony',
      'Electric Blanket',
      'Temple Darshan Assistance'
    ]
  },
  {
    id: 'room-2',
    name: 'Himalayan Heritage Suite',
    category: 'Suite',
    status: 'Engaged',
    roomNumber: '201',
    description: 'Traditional Kumaoni hand-chiseled stone architecture with luxury cedar woodwork, private temple valley balcony, and serene morning temple bell sounds.',
    pricePerNight: 4200,
    capacityAdults: 3,
    capacityChildren: 2,
    distanceFromTemple: '250 meters (3.5 mins walk)',
    distanceMeters: 250,
    view: 'Temple Valley & Jata Ganga Sacred Stream',
    image: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1000&q=80',
    amenities: [
      'Free High-Speed Wi-Fi',
      '24/7 Hot Water Geyser',
      'Electric Kettle with Kumaoni Herbal Teas',
      'Traditional Wood Heater',
      'Living Lounge Area',
      'Electric Blanket',
      'Organic Herbal Toiletries',
      'Temple Darshan Assistance'
    ]
  },
  {
    id: 'room-3',
    name: 'Pahadi Family Cottage',
    category: 'Cottage',
    status: 'Available',
    roomNumber: '301',
    description: 'Interconnected twin bedrooms with pine wood ceilings, tea kitchenette counter, dual geyser bathrooms, and panoramic Himalayan ridge views.',
    pricePerNight: 5800,
    capacityAdults: 5,
    capacityChildren: 3,
    distanceFromTemple: '450 meters (6 mins walk)',
    distanceMeters: 450,
    view: 'Trishul Peak & Cedar Valley Panoramic View',
    image: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1000&q=80',
    amenities: [
      'Free High-Speed Wi-Fi',
      '24/7 Hot Water Geyser',
      'Electric Kettle with Kumaoni Herbal Teas',
      '2 Heavy Room Heaters',
      'Two Bathrooms with Geysers',
      'Dining Table Nook',
      'Valley Balcony',
      'Private Bonfire Setup on Request'
    ]
  },
  {
    id: 'room-4',
    name: 'Pilgrim & Backpacker Nest',
    category: 'Standard',
    status: 'Available',
    roomNumber: '102',
    description: 'Serene, clean, and budget-friendly sanctuary designed for pilgrims visiting Jageshwar Dham for holy darshan, aartis, and Rudrabhishek pujas.',
    pricePerNight: 1600,
    capacityAdults: 2,
    capacityChildren: 1,
    distanceFromTemple: '100 meters (1.5 mins walk)',
    distanceMeters: 100,
    view: 'Ancient Temple Pathway',
    image: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1000&q=80',
    amenities: [
      'Free High-Speed Wi-Fi',
      '24/7 Hot Water Geyser',
      'Electric Kettle with Kumaoni Herbal Teas',
      'Room Heater',
      'Warm Himalayan Woolen Quilts',
      'Temple Darshan Assistance'
    ]
  },
  {
    id: 'room-5',
    name: 'Kumaoni Mountain Attic Suite',
    category: 'Suite',
    status: 'On Cleaning',
    roomNumber: '202',
    description: 'Cozy wooden attic room under pine gables featuring skylight windows for stargazing and clear sunrise views over the Jageshwar valley.',
    pricePerNight: 3600,
    capacityAdults: 2,
    capacityChildren: 2,
    distanceFromTemple: '280 meters (4 mins walk)',
    distanceMeters: 280,
    view: 'Pine Forest Gables & Starry Night Sky',
    image: 'https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?auto=format&fit=crop&w=1000&q=80',
    amenities: [
      'Free High-Speed Wi-Fi',
      '24/7 Hot Water Geyser',
      'Electric Kettle with Kumaoni Herbal Teas',
      'Room Heater',
      'Stargazing Attic Window',
      'Electric Blanket'
    ]
  },
  {
    id: 'room-6',
    name: 'Dandeshwar View Heritage Room',
    category: 'Deluxe',
    status: 'Available',
    roomNumber: '103',
    description: 'Spacious ground floor room adjacent to the Dandeshwar temple pathway with stone fireplace aesthetics, modern heated bathroom, and peaceful porch.',
    pricePerNight: 2600,
    capacityAdults: 2,
    capacityChildren: 1,
    distanceFromTemple: '180 meters (2.5 mins walk)',
    distanceMeters: 180,
    view: 'Dandeshwar Shrine & Cedar Trees',
    image: 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1000&q=80',
    amenities: [
      'Free High-Speed Wi-Fi',
      '24/7 Hot Water Geyser',
      'Electric Kettle with Kumaoni Herbal Teas',
      'Room Heater',
      'Porch with Garden Sitting',
      'Temple Darshan Assistance'
    ]
  }
];

export const TAXI_ROUTES: TaxiRoute[] = [
  {
    id: 'route-1',
    from: 'Kathgodam Railway Station',
    to: 'Jageshwar Dham',
    distance: '120 km',
    duration: '4 hours',
    priceSedan: 3200,
    priceSUV: 4500,
    description: 'Direct railway pickup for New Delhi/Lucknow Shatabdi/Ranikhet Express via Bhimtal & Almora.'
  },
  {
    id: 'route-2',
    from: 'Pantnagar Airport',
    to: 'Jageshwar Dham',
    distance: '150 km',
    duration: '5 hours',
    priceSedan: 3800,
    priceSUV: 5200,
    description: 'Chauffeured airport transfer with luggage assistance and scenic Kumaon mountain highway route.'
  },
  {
    id: 'route-3',
    from: 'Almora Mall Road / Kasar Devi',
    to: 'Jageshwar Dham',
    distance: '36 km',
    duration: '1.2 hours',
    priceSedan: 1400,
    priceSUV: 2000,
    description: 'Local connection from Almora hill town or Kasar Devi meditation ridge.'
  },
  {
    id: 'route-4',
    from: 'Jageshwar Circuit',
    to: 'Binsar & Kasar Devi Day Excursion',
    distance: '85 km round-trip',
    duration: 'Full Day (8 hrs)',
    priceSedan: 2900,
    priceSUV: 3900,
    description: 'Visit Kasar Devi meditation caves, Chitai Golu Devta bell temple, and Binsar Zero Point Himalayan view.'
  }
];

export const FOOD_MENU: FoodItem[] = [
  {
    id: 'food-1',
    name: 'Traditional Kumaoni Thali',
    category: 'Kumaoni Special',
    description: 'Bhatt ki Churkani (organic black soybean curry), Aloo ke Gutke, Madua (finger millet) Roti, Pahadi Raita, Gahat Soup & Singori sweet.',
    price: 350,
    isVeg: true,
    image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 'food-2',
    name: 'Pure Satvik Pilgrim Meal',
    category: 'Satvik',
    description: 'Prepared without onion or garlic strictly for temple devotees. Yellow moong dal, seasonal hill subzi, fresh phulkas, jeera rice & kheer.',
    price: 280,
    isVeg: true,
    image: 'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 'food-3',
    name: 'Pahadi Chai & Hot Pakora Basket',
    category: 'Beverages',
    description: 'Fresh ginger-cardamom mountain tea served with crispy mountain potato and onion fritters with mint-coriander chutney.',
    price: 150,
    isVeg: true,
    image: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 'food-4',
    name: 'Madua Halwa & Kumaoni Badam Kheer',
    category: 'Kumaoni Special',
    description: 'Wholesome Pahadi dessert cooked in pure desi ghee with crushed mountain walnuts and roasted saffron milk.',
    price: 180,
    isVeg: true,
    image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=600&q=80'
  }
];

export const TREKS: Trek[] = [
  {
    id: 'trek-1',
    title: 'Vridh Jageshwar 360° Himalayan Vista Hike',
    duration: '4 Hours',
    difficulty: 'Moderate',
    altitude: '2,200m (7,200 ft)',
    pricePerPerson: 750,
    image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1000&q=80',
    description: 'Walk through sacred deodar groves to Vridh Jageshwar summit with breathtaking panoramic views of Trishul and Nanda Devi peaks.',
    includes: ['Certified Mountain Guide', 'Trekking Poles', 'Packed Energy Snacks & Spring Water', 'Temple Legend Briefing']
  },
  {
    id: 'trek-2',
    title: 'Dandeshwar & Jageshwar Heritage Temple Walk',
    duration: '2.5 Hours',
    difficulty: 'Easy',
    altitude: '1,870m (6,135 ft)',
    pricePerPerson: 500,
    image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1000&q=80',
    description: 'Explore 8th-century monolithic stone sanctuaries, ancient inscriptions, and sacred water springs with an authentic native priest.',
    includes: ['Native Priest / Historian Guide', 'Special Darshan Assistance', 'Heritage Guidebook']
  },
  {
    id: 'trek-3',
    title: 'Jhanker Sam Temple & Pine Forest Meditation Trail',
    duration: '3 Hours',
    difficulty: 'Easy',
    altitude: '1,950m (6,400 ft)',
    pricePerPerson: 600,
    image: 'https://images.unsplash.com/photo-1473448912268-2022ce9509d8?auto=format&fit=crop&w=1000&q=80',
    description: 'A serene nature trail deep into the cedar forest where Lord Shiva is believed to have performed penance. Ideal for bird watching and meditation.',
    includes: ['Nature Guide', 'Herbal Refreshment Tea', 'Quiet Meditation Zone Access']
  }
];

export const INITIAL_REVIEWS: GuestReview[] = [
  {
    id: 'rev-1',
    name: 'Dr. Alok Joshi',
    city: 'Dehradun, Uttarakhand',
    rating: 5,
    serviceReviewed: 'Room Stay & Temple Darshan',
    experience: 'Outstanding peaceful stay just 2 minutes walk from the Jageshwar temple complex. The room heater and 24-hour geyser were godsend in the chilly mountain mornings. The staff arranged our morning Rudrabhishek puja seamlessly!',
    is_approved: true,
    created_at: '2026-11-15T09:30:00Z'
  },
  {
    id: 'rev-2',
    name: 'Meenakshi Sundaram',
    city: 'Bengaluru, Karnataka',
    rating: 5,
    serviceReviewed: 'Satvik Food & Mountain Cab',
    experience: 'Travelled from Bengaluru with elderly parents. The Kathgodam cab pickup was punctual and the driver was gentle on mountain turns. The pure Satvik food without onion/garlic was delicious and authentic. Highly recommend!',
    is_approved: true,
    created_at: '2026-11-12T14:20:00Z'
  },
  {
    id: 'rev-3',
    name: 'Vikram & Sneha Singhal',
    city: 'Noida, UP',
    rating: 5,
    serviceReviewed: 'Vridh Jageshwar Trek',
    experience: 'The Vridh Jageshwar hike through the ancient cedar trees was magical. Clear views of Trishul and Nanda Devi peaks. The local guide was knowledgeable about temple history and botany.',
    is_approved: true,
    created_at: '2026-11-08T18:45:00Z'
  }
];

export const INITIAL_BOOKINGS: Booking[] = [
  {
    id: 'bk-101',
    bookingNumber: 'JAG-2026-8801',
    createdAt: '2026-11-10T10:30:00Z',
    source: 'ONLINE_GUEST',
    guestName: 'Amit Verma',
    guestEmail: 'amit.verma@example.com',
    guestPhone: '+91 98111 22334',
    idProofType: 'AADHAAR',
    idProofNumber: '1234 5678 4512',
    idProofName: 'aadhaar_amit_verma.pdf',
    aadhaarLast4: '4512',
    checkIn: '2026-11-20',
    checkOut: '2026-11-22',
    nights: 2,
    adults: 2,
    children: 1,
    room: INITIAL_ROOMS[0],
    taxi: {
      route: TAXI_ROUTES[0],
      vehicle: 'SUV',
      pickupTime: '11:30 AM (Kathgodam Shatabdi)'
    },
    foodItems: [{ item: FOOD_MENU[0], quantity: 2 }],
    treks: [{ trek: TREKS[0], participants: 2 }],
    roomAmount: 5600,
    taxiAmount: 4500,
    foodAmount: 700,
    trekAmount: 1500,
    subtotal: 12300,
    totalAmount: 12300,
    bookingStatus: 'CONFIRMED',
    acceptedRefundPolicy: true,
    specialRequests: 'Quiet room on upper floor. Extra heater if possible.'
  },
  {
    id: 'bk-102',
    bookingNumber: 'JAG-2026-8802',
    createdAt: '2026-11-11T14:15:00Z',
    source: 'FRONT_DESK_ADMIN',
    guestName: 'Pooja Sharma',
    guestEmail: 'pooja.sharma@example.com',
    guestPhone: '+91 99222 33445',
    idProofType: 'PASSPORT',
    idProofNumber: 'M1234567',
    idProofName: 'passport_pooja.jpg',
    checkIn: '2026-11-18',
    checkOut: '2026-11-21',
    nights: 3,
    adults: 3,
    children: 0,
    room: INITIAL_ROOMS[1],
    roomAmount: 12600,
    taxiAmount: 0,
    foodAmount: 840,
    trekAmount: 0,
    subtotal: 13440,
    totalAmount: 13440,
    bookingStatus: 'CHECKED_IN',
    acceptedRefundPolicy: true,
    specialRequests: 'Temple puja timings coordination needed.'
  }
];

// Hotel Owner Contact Configuration
export const OWNER_CONFIG = {
  name: 'Jageshwar Stays',
  ownerName: 'Gokul Parsad',
  phone: '+91 7351748836',
  whatsAppDigits: '917351748836',
  instagram: 'https://www.instagram.com/jageshwar_vasi/',
  email: 'jageshwarstays@gmail.com',
  address: 'Main Temple Road, Near Dandeshwar Shrine, Jageshwar Dham, Almora, Uttarakhand 263623'
};

// Helper to format WhatsApp message string for owner alert
export function formatOwnerWhatsAppMessage(booking: Booking): string {
  const taxiDetails = booking.taxi ? `\n🚕 *Cab Pickup:* ${booking.taxi.route.from} ➔ ${booking.taxi.route.to} (${booking.taxi.vehicle})` : '';
  const foodDetails = booking.foodItems && booking.foodItems.length > 0 
    ? `\n🍲 *Food:* ${booking.foodItems.map(f => `${f.item.name} (x${f.quantity})`).join(', ')}`
    : '';
  const trekDetails = booking.treks && booking.treks.length > 0
    ? `\n🥾 *Trek:* ${booking.treks.map(t => `${t.trek.title} (${t.participants} Pax)`).join(', ')}`
    : '';

  return `🔔 *NEW BOOKING - Jageshwar Stays*
━━━━━━━━━━━━━━━━━━━━
📌 *Booking ID:* ${booking.bookingNumber}
👤 *Guest Name:* ${booking.guestName}
📱 *Phone:* ${booking.guestPhone}
✉️ *Email:* ${booking.guestEmail}
📅 *Dates:* ${booking.checkIn} to ${booking.checkOut} (${booking.nights} Night${booking.nights > 1 ? 's' : ''})
👥 *Guests:* ${booking.adults} Adults, ${booking.children} Children
🛏️ *Room:* ${booking.room.name} (₹${booking.room.pricePerNight}/night)${taxiDetails}${foodDetails}${trekDetails}
━━━━━━━━━━━━━━━━━━━━
💰 *Estimated Stay Amount:* ₹${booking.totalAmount.toLocaleString('en-IN')}
${booking.specialRequests ? `📝 *Special Requests:* ${booking.specialRequests}\n` : ''}━━━━━━━━━━━━━━━━━━━━
*Status:* ${booking.bookingStatus} (${booking.source === 'FRONT_DESK_ADMIN' ? 'Walk-In Check-In' : 'Direct Website Booking'})
*Note:* No online payment was collected on the website.`;
}

// Helper to generate direct WhatsApp alert URL to owner
export function getOwnerWhatsAppAlertUrl(booking: Booking): string {
  const text = formatOwnerWhatsAppMessage(booking);
  return `https://wa.me/${OWNER_CONFIG.whatsAppDigits}?text=${encodeURIComponent(text)}`;
}

// Helper to generate direct Gmail alert URL to owner
export function getOwnerEmailAlertUrl(booking: Booking): string {
  const subject = `🔔 NEW BOOKING ALERT: ${booking.bookingNumber} - ${booking.guestName} (${booking.room.name})`;
  const body = `Namaste Gokul Ji,\n\nA new booking has been recorded for Jageshwar Stays:\n\n` +
    `--- GUEST & BOOKING DETAILS ---\n` +
    `Booking ID: ${booking.bookingNumber}\n` +
    `Guest Name: ${booking.guestName}\n` +
    `Phone: ${booking.guestPhone}\n` +
    `Email: ${booking.guestEmail}\n` +
    `Check-In: ${booking.checkIn} (12:00 PM)\n` +
    `Check-Out: ${booking.checkOut} (10:00 AM) - ${booking.nights} Night(s)\n` +
    `Room: ${booking.room.name} (${booking.room.category})\n` +
    `Occupancy: ${booking.adults} Adults, ${booking.children} Children\n\n` +
    `--- STAY ESTIMATE ---\n` +
    `Estimated Stay Amount: ₹${booking.totalAmount.toLocaleString('en-IN')}\n\n` +
    `Source: ${booking.source === 'FRONT_DESK_ADMIN' ? 'Front Desk Walk-In' : 'Direct Website Booking'}\n` +
    `Special Requests: ${booking.specialRequests || 'None'}\n\n` +
    `No online payment was collected on the website. Please coordinate room readiness, final charges and check-in assistance.\n\nHar Har Mahadev!`;

  return `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(OWNER_CONFIG.email)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

// Curated high quality presets for quick admin image selection
export const HIMALAYAN_IMAGE_PRESETS = [
  {
    label: 'Pine Forest Deluxe Room',
    url: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1000&q=80',
    category: 'room'
  },
  {
    label: 'Cedar Wood Heritage Suite',
    url: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1000&q=80',
    category: 'room'
  },
  {
    label: 'Mountain Ridge Family Cottage',
    url: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1000&q=80',
    category: 'room'
  },
  {
    label: 'Pilgrim Standard Room',
    url: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1000&q=80',
    category: 'room'
  },
  {
    label: 'Cozy Attic Wooden Suite',
    url: 'https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?auto=format&fit=crop&w=1000&q=80',
    category: 'room'
  },
  {
    label: 'Traditional Kumaoni Thali',
    url: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=80',
    category: 'food'
  },
  {
    label: 'Satvik Temple Meal',
    url: 'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=600&q=80',
    category: 'food'
  },
  {
    label: 'Pahadi Masala Chai & Snacks',
    url: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=600&q=80',
    category: 'food'
  },
  {
    label: 'Himalayan Trek & Trishul Peaks',
    url: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1000&q=80',
    category: 'trek'
  },
  {
    label: 'Ancient Deodar Forest Trail',
    url: 'https://images.unsplash.com/photo-1473448912268-2022ce9509d8?auto=format&fit=crop&w=1000&q=80',
    category: 'trek'
  },
  {
    label: 'Ancient Stone Temple Complex',
    url: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1000&q=80',
    category: 'trek'
  }
];
