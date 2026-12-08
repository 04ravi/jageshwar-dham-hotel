/** Small, dependency-free input validation helpers for public API routes. */

import { BOOKING_LIMITS } from "./site";

export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ValidationError";
  }
}

export function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function cleanText(
  value: unknown,
  maxLength: number,
  label: string,
  required = true,
): string {
  if (value === undefined || value === null || value === "") {
    if (required) throw new ValidationError(`${label} is required.`);
    return "";
  }
  if (typeof value !== "string") throw new ValidationError(`${label} must be text.`);
  // Strip control characters, collapse excessive whitespace and cap length.
  const cleaned = value
    .replace(/[\u0000-\u001f\u007f]/g, " ")
    .replace(/\s{3,}/g, "  ")
    .trim();
  if (cleaned.length > maxLength) {
    throw new ValidationError(`${label} must be ${maxLength} characters or fewer.`);
  }
  if (required && !cleaned) throw new ValidationError(`${label} is required.`);
  return cleaned;
}

export function isEmail(value: string): boolean {
  return /^[^\s@<>()]+@[^\s@<>]+\.[a-z]{2,}$/i.test(value);
}

export function isPhone(value: string): boolean {
  const digits = value.replace(/[^\d]/g, "");
  return digits.length >= 10 && digits.length <= 15;
}

/** Indian mobile numbers: optional +91/0 prefix followed by a 10-digit number starting 6–9. */
export function isIndianPhone(value: string): boolean {
  const digits = value.replace(/[^\d]/g, "");
  const local = digits.length === 12 && digits.startsWith("91") ? digits.slice(2) : digits;
  return /^[6-9]\d{9}$/.test(local);
}

export function isDate(value: unknown): value is string {
  return (
    typeof value === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    !Number.isNaN(Date.parse(`${value}T00:00:00Z`))
  );
}

const encoder = new TextEncoder();

export async function readJson(
  request: Request,
  maxBytes = 64 * 1024,
): Promise<Record<string, unknown>> {
  const text = await request.text();
  if (encoder.encode(text).length > maxBytes) {
    throw new ValidationError("Request is too large.");
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new ValidationError("Invalid request body.");
  }
  if (!isPlainObject(parsed)) throw new ValidationError("Invalid request body.");
  return parsed;
}

/** Hidden anti-bot field: humans never fill it, spam bots usually do. */
export function rejectHoneypot(value: unknown): void {
  if (typeof value === "string" && value.trim().length > 0) {
    throw new ValidationError("Submission rejected.");
  }
}

export function validateEnquiry(body: Record<string, unknown>) {
  rejectHoneypot(body.website);
  const name = cleanText(body.name, 100, "Name");
  const phone = cleanText(body.phone, 30, "Phone");
  if (!isPhone(phone)) throw new ValidationError("Enter a valid phone number.");

  const email = cleanText(body.email, 150, "Email", false);
  if (email && !isEmail(email)) throw new ValidationError("Enter a valid email address.");

  return {
    name,
    phone,
    email,
    dates: cleanText(body.dates, 80, "Dates", false),
    guests: cleanText(body.guests, 80, "Guests", false),
    serviceRequested: cleanText(body.serviceRequested, 120, "Service", false),
    message: cleanText(body.message, 2000, "Message", false),
  };
}

export function validateFeedback(body: Record<string, unknown>) {
  rejectHoneypot(body.website);
  const name = cleanText(body.name, 100, "Name");
  const experience = cleanText(body.experience, 1500, "Feedback");
  if (experience.length < 10) {
    throw new ValidationError("Please write at least 10 characters about your stay.");
  }
  const rating = body.rating;
  if (!Number.isInteger(rating) || (rating as number) < 1 || (rating as number) > 5) {
    throw new ValidationError("Rating must be between 1 and 5.");
  }
  return {
    name,
    rating: rating as number,
    experience,
    city: cleanText(body.city, 80, "City", false),
    serviceReviewed: cleanText(body.serviceReviewed, 120, "Service", false),
  };
}

function amount(value: unknown, label: string, max = 10_000_000): number {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0 || value > max) {
    throw new ValidationError(`Invalid ${label}.`);
  }
  return Math.round(value);
}

function safeImageUrl(value: unknown): string {
  const url = cleanText(value, 500, "Image", false);
  return /^(https:\/\/|\/)/.test(url) ? url : "";
}

const ROOM_CATEGORIES = new Set(["Deluxe", "Suite", "Cottage", "Standard"]);
const ROOM_STATUSES = new Set([
  "Available",
  "On Cleaning",
  "Engaged",
  "Maintenance",
  "Vacant",
  "Booked",
]);

function cleanRoom(value: unknown) {
  if (!isPlainObject(value)) throw new ValidationError("Select a room to continue.");
  const category = cleanText(value.category, 30, "Room category", false);
  const status = cleanText(value.status, 30, "Room status", false);
  const amenities = Array.isArray(value.amenities)
    ? value.amenities
        .slice(0, 12)
        .map((item) => cleanText(item, 60, "Amenity", false))
        .filter(Boolean)
    : [];
  return {
    id: cleanText(value.id, 60, "Room ID", false),
    name: cleanText(value.name, 120, "Room name"),
    category: ROOM_CATEGORIES.has(category) ? category : "Deluxe",
    description: cleanText(value.description, 600, "Room description", false),
    pricePerNight: amount(value.pricePerNight, "room price"),
    capacityAdults: Math.min(Math.max(Number(value.capacityAdults) || 1, 1), 20),
    capacityChildren: Math.min(Math.max(Number(value.capacityChildren) || 0, 0), 20),
    distanceFromTemple: cleanText(value.distanceFromTemple, 80, "Temple distance", false),
    distanceMeters: Math.min(Math.max(Number(value.distanceMeters) || 0, 0), 50_000),
    view: cleanText(value.view, 120, "Room view", false),
    image: safeImageUrl(value.image),
    amenities,
    status: ROOM_STATUSES.has(status) ? status : "Available",
    roomNumber: cleanText(value.roomNumber, 20, "Room number", false) || undefined,
  };
}

function cleanTaxi(value: unknown) {
  if (!isPlainObject(value) || !isPlainObject(value.route)) return undefined;
  const route = value.route;
  const vehicle = value.vehicle === "SUV" ? "SUV" : "Sedan";
  return {
    route: {
      id: cleanText(route.id, 60, "Route ID", false),
      from: cleanText(route.from, 100, "Pickup point", false),
      to: cleanText(route.to, 100, "Drop point", false),
      distance: cleanText(route.distance, 40, "Distance", false),
      duration: cleanText(route.duration, 40, "Duration", false),
      priceSedan: amount(route.priceSedan, "sedan fare"),
      priceSUV: amount(route.priceSUV, "SUV fare"),
      description: cleanText(route.description, 400, "Route description", false),
    },
    vehicle,
    pickupTime: cleanText(value.pickupTime, 20, "Pickup time", false) || undefined,
  };
}

function cleanFoodItems(value: unknown) {
  if (!Array.isArray(value) || value.length === 0) return undefined;
  const items = value.slice(0, 30).flatMap((entry) => {
    if (!isPlainObject(entry) || !isPlainObject(entry.item)) return [];
    const item = entry.item;
    return [
      {
        item: {
          id: cleanText(item.id, 60, "Item ID", false),
          name: cleanText(item.name, 120, "Item name"),
          category: cleanText(item.category, 60, "Item category", false),
          description: cleanText(item.description, 400, "Item description", false),
          price: amount(item.price, "item price", 100_000),
          isVeg: item.isVeg !== false,
          image: safeImageUrl(item.image),
        },
        quantity: Math.min(Math.max(Math.trunc(Number(entry.quantity)) || 1, 1), 50),
      },
    ];
  });
  return items.length > 0 ? items : undefined;
}

function cleanTreks(value: unknown) {
  if (!Array.isArray(value) || value.length === 0) return undefined;
  const booked = value.slice(0, 30).flatMap((entry) => {
    if (!isPlainObject(entry) || !isPlainObject(entry.trek)) return [];
    const trek = entry.trek;
    const includes = Array.isArray(trek.includes)
      ? trek.includes
          .slice(0, 10)
          .map((item) => cleanText(item, 80, "Trek inclusion", false))
          .filter(Boolean)
      : [];
    return [
      {
        trek: {
          id: cleanText(trek.id, 60, "Trek ID", false),
          title: cleanText(trek.title, 120, "Trek title"),
          duration: cleanText(trek.duration, 40, "Trek duration", false),
          difficulty: cleanText(trek.difficulty, 30, "Trek difficulty", false),
          altitude: cleanText(trek.altitude, 40, "Trek altitude", false),
          pricePerPerson: amount(trek.pricePerPerson, "trek price", 100_000),
          image: safeImageUrl(trek.image),
          description: cleanText(trek.description, 600, "Trek description", false),
          includes,
        },
        participants: Math.min(Math.max(Math.trunc(Number(entry.participants)) || 1, 1), 50),
      },
    ];
  });
  return booked.length > 0 ? booked : undefined;
}

export function validateBooking(body: Record<string, unknown>) {
  rejectHoneypot(body.website);
  const guestName = cleanText(body.guestName, 100, "Guest name");
  const guestPhone = cleanText(body.guestPhone, 30, "Phone");
  if (!isIndianPhone(guestPhone)) {
    throw new ValidationError("Enter a valid 10-digit Indian mobile number.");
  }

  // Email is optional, but must be valid when supplied.
  const guestEmail = cleanText(body.guestEmail, 150, "Email", false);
  if (guestEmail && !isEmail(guestEmail)) throw new ValidationError("Enter a valid email address.");

  const checkIn = body.checkIn;
  const checkOut = body.checkOut;
  if (!isDate(checkIn) || !isDate(checkOut)) {
    throw new ValidationError("Enter valid stay dates.");
  }
  if (Date.parse(`${checkOut}T00:00:00Z`) <= Date.parse(`${checkIn}T00:00:00Z`)) {
    throw new ValidationError("Check-out must be after check-in.");
  }

  // Reject obviously stale requests, allowing one day of timezone slack.
  const todayUtc = Date.parse(`${new Date().toISOString().slice(0, 10)}T00:00:00Z`);
  if (Date.parse(`${checkIn}T00:00:00Z`) < todayUtc - 86_400_000) {
    throw new ValidationError("Check-in date cannot be in the past.");
  }

  const nights = body.nights;
  const nightsFromDates = Math.round(
    (Date.parse(`${checkOut}T00:00:00Z`) - Date.parse(`${checkIn}T00:00:00Z`)) / 86_400_000,
  );
  const adults = body.adults;
  const children = body.children;
  if (
    !Number.isInteger(nights) || (nights as number) < 1 || (nights as number) > BOOKING_LIMITS.maxNights ||
    !Number.isInteger(adults) || (adults as number) < 1 || (adults as number) > BOOKING_LIMITS.maxAdults ||
    !Number.isInteger(children) || (children as number) < 0 || (children as number) > BOOKING_LIMITS.maxChildren
  ) {
    throw new ValidationError(
      `Stay details are invalid. Bookings are limited to ${BOOKING_LIMITS.maxNights} nights.`,
    );
  }
  if (nights !== nightsFromDates) {
    throw new ValidationError("Stay dates and number of nights do not match.");
  }
  const stayNights = nights as number;

  const amountFields = ["roomAmount", "taxiAmount", "foodAmount", "trekAmount", "subtotal", "totalAmount"];
  for (const field of amountFields) {
    const value = body[field];
    if (typeof value !== "number" || !Number.isFinite(value) || value < 0 || value > 10_000_000) {
      throw new ValidationError("Invalid stay estimate.");
    }
  }

  const room = cleanRoom(body.room);
  const taxi = cleanTaxi(body.taxi);
  const foodItems = cleanFoodItems(body.foodItems);
  const treks = cleanTreks(body.treks);

  // Recompute the estimate from the itemised selection so a tampered client
  // cannot store misleading totals in the staff folio.
  const roomAmount = room.pricePerNight * stayNights;
  const taxiAmount = taxi
    ? taxi.vehicle === "SUV"
      ? taxi.route.priceSUV
      : taxi.route.priceSedan
    : 0;
  const foodAmount = (foodItems ?? []).reduce(
    (sum, entry) => sum + entry.item.price * entry.quantity,
    0,
  );
  const trekAmount = (treks ?? []).reduce(
    (sum, entry) => sum + entry.trek.pricePerPerson * entry.participants,
    0,
  );
  const subtotal = roomAmount + taxiAmount + foodAmount + trekAmount;
  const totalAmount = subtotal;

  if (body.source !== "ONLINE_GUEST" && body.source !== "FRONT_DESK_ADMIN") {
    throw new ValidationError("Invalid booking source.");
  }
  if (body.bookingStatus !== "CONFIRMED" && body.bookingStatus !== "CHECKED_IN") {
    throw new ValidationError("Invalid booking status.");
  }

  const aadhaarLast4 = cleanText(body.aadhaarLast4, 4, "ID last digits", false);
  if (aadhaarLast4 && !/^\d{4}$/.test(aadhaarLast4)) {
    throw new ValidationError("ID last digits must be four numbers.");
  }

  const idProofType = cleanText(body.idProofType, 30, "ID document type", false).toUpperCase();
  const allowedIdProofTypes = new Set([
    "AADHAAR",
    "PAN",
    "DRIVING_LICENSE",
    "PASSPORT",
    "VOTER_ID",
    "OTHER",
  ]);
  if (idProofType && !allowedIdProofTypes.has(idProofType)) {
    throw new ValidationError("Select a valid ID document type.");
  }
  const idProofNumber = cleanText(body.idProofNumber, 40, "ID document number", false);

  // Keep an explicit allowlist; never store arbitrary client-supplied keys.
  return {
    source: body.source,
    guestName,
    guestEmail,
    guestPhone,
    idProofType: idProofType || undefined,
    idProofNumber: idProofNumber || undefined,
    idProofName: cleanText(body.idProofName, 200, "ID document name", false),
    aadhaarLast4,
    checkIn,
    checkOut,
    nights: stayNights,
    adults: adults as number,
    children: children as number,
    room,
    taxi,
    foodItems,
    treks,
    roomAmount,
    taxiAmount,
    foodAmount,
    trekAmount,
    subtotal,
    totalAmount,
    bookingStatus: body.bookingStatus,
    acceptedRefundPolicy: body.acceptedRefundPolicy === true,
    specialRequests: cleanText(body.specialRequests, 1000, "Special requests", false),
  };
}
