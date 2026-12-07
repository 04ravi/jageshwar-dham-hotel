/** Small, dependency-free input validation helpers for public API routes. */

export class ValidationError extends Error {}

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

export function validateBooking(body: Record<string, unknown>) {
  rejectHoneypot(body.website);
  const guestName = cleanText(body.guestName, 100, "Guest name");
  const guestPhone = cleanText(body.guestPhone, 30, "Phone");
  if (!isPhone(guestPhone)) throw new ValidationError("Enter a valid phone number.");

  const guestEmail = cleanText(body.guestEmail, 150, "Email");
  if (!isEmail(guestEmail)) throw new ValidationError("Enter a valid email address.");

  const checkIn = body.checkIn;
  const checkOut = body.checkOut;
  if (!isDate(checkIn) || !isDate(checkOut)) {
    throw new ValidationError("Enter valid stay dates.");
  }
  if (Date.parse(`${checkOut}T00:00:00Z`) <= Date.parse(`${checkIn}T00:00:00Z`)) {
    throw new ValidationError("Check-out must be after check-in.");
  }

  const nights = body.nights;
  const adults = body.adults;
  const children = body.children;
  if (
    !Number.isInteger(nights) || (nights as number) < 1 || (nights as number) > 60 ||
    !Number.isInteger(adults) || (adults as number) < 1 || (adults as number) > 20 ||
    !Number.isInteger(children) || (children as number) < 0 || (children as number) > 20
  ) {
    throw new ValidationError("Invalid stay details.");
  }

  const amountFields = ["roomAmount", "taxiAmount", "foodAmount", "trekAmount", "subtotal", "totalAmount"];
  for (const field of amountFields) {
    const amount = body[field];
    if (typeof amount !== "number" || !Number.isFinite(amount) || amount < 0 || amount > 10_000_000) {
      throw new ValidationError("Invalid stay estimate.");
    }
  }

  if (!isPlainObject(body.room) || typeof body.room.name !== "string") {
    throw new ValidationError("Select a room to continue.");
  }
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
    nights,
    adults,
    children,
    room: body.room,
    taxi: isPlainObject(body.taxi) ? body.taxi : undefined,
    foodItems: Array.isArray(body.foodItems) ? body.foodItems.slice(0, 30) : undefined,
    treks: Array.isArray(body.treks) ? body.treks.slice(0, 30) : undefined,
    roomAmount: body.roomAmount,
    taxiAmount: body.taxiAmount,
    foodAmount: body.foodAmount,
    trekAmount: body.trekAmount,
    subtotal: body.subtotal,
    totalAmount: body.totalAmount,
    bookingStatus: body.bookingStatus,
    acceptedRefundPolicy: body.acceptedRefundPolicy === true,
    specialRequests: cleanText(body.specialRequests, 1000, "Special requests", false),
  };
}
