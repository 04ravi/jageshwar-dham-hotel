import { NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase/server";
import { cleanText, readJson, ValidationError } from "@/lib/validation";

/**
 * Guest booking lookup.
 *
 * Requires the booking reference AND the phone number or email used at the time
 * of booking. Any mismatch (wrong reference or wrong contact) returns the same
 * generic 404 so the endpoint cannot be used to enumerate reservations.
 *
 * The reference is sequential for reception's convenience; the internal record
 * ID is a UUID and the phone/email acts as the secret. The route is rate limited
 * in proxy.ts.
 */

const BOOKING_NUMBER_RE = /^JAG-\d{4}-\d{3,6}$/i;

function normalisePhone(value: string): string {
  const digits = value.replace(/[^\d]/g, "");
  return digits.length === 12 && digits.startsWith("91") ? digits.slice(2) : digits;
}

export async function POST(request: Request) {
  try {
    const body = await readJson(request, 8 * 1024);
    const bookingNumber = cleanText(body.bookingNumber, 24, "Booking reference").toUpperCase();
    const contact = cleanText(body.contact, 150, "Phone or email");

    if (!BOOKING_NUMBER_RE.test(bookingNumber)) {
      return NextResponse.json({ error: "We could not find a booking with those details." }, { status: 404 });
    }

    const supabase = createServerClient();
    const { data, error } = await supabase
      .from("bookings")
      .select("booking_number, payload, created_at, notification_status")
      .eq("booking_number", bookingNumber)
      .maybeSingle();

    if (error) throw error;

    const payload = (data?.payload ?? {}) as Record<string, unknown>;
    const phoneMatches =
      normalisePhone(String(payload.guestPhone ?? "")) === normalisePhone(contact) &&
      normalisePhone(contact).length >= 10;
    const emailMatches =
      contact.includes("@") &&
      String(payload.guestEmail ?? "").trim().toLowerCase() === contact.trim().toLowerCase();

    if (!data || (!phoneMatches && !emailMatches)) {
      return NextResponse.json({ error: "We could not find a booking with those details." }, { status: 404 });
    }

    const room = (payload.room ?? {}) as Record<string, unknown>;
    return NextResponse.json(
      {
        booking: {
          bookingNumber: data.booking_number,
          guestName: payload.guestName ?? "",
          checkIn: payload.checkIn ?? "",
          checkOut: payload.checkOut ?? "",
          nights: payload.nights ?? 0,
          adults: payload.adults ?? 0,
          children: payload.children ?? 0,
          roomName: room.name ?? "",
          roomCategory: room.category ?? "",
          bookingStatus: payload.bookingStatus ?? "CONFIRMED",
          totalAmount: payload.totalAmount ?? 0,
          createdAt: data.created_at,
          notificationStatus: data.notification_status,
        },
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    if (error instanceof ValidationError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    return NextResponse.json(
      { error: "Unable to look up your booking right now. Please call or WhatsApp reception." },
      { status: 503 },
    );
  }
}
