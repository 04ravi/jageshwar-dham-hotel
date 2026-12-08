import { NextResponse } from 'next/server';
import { createServerClient, isAuthorizedAdmin } from '@/lib/supabase/server';
import { CAPTCHA_ERROR, clientIp, verifyCaptcha } from '@/lib/captcha';

const maxIdSize = 5 * 1024 * 1024;
const allowedIdTypes = new Set([
  'application/pdf',
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/heic',
  'image/heif',
]);

const idBucket = 'guest-id-documents';

function safeIdFileName(name: string): string {
  return name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(-120) || 'document';
}

async function sendBookingAlert(booking: Record<string, unknown>, bookingNumber: string) {
  const to = process.env.WHATSAPP_ADMIN_TO || '917351748836';
  const token = process.env.WHATSAPP_ACCESS_TOKEN;
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const template = process.env.WHATSAPP_BOOKING_TEMPLATE;
  const version = process.env.WHATSAPP_API_VERSION;
  if (!to || !token || !phoneNumberId || !template || !version) {
    return { status: 'not_configured' as const };
  }

  try {
    const response = await fetch(`https://graph.facebook.com/${version}/${phoneNumberId}/messages`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to,
        type: 'template',
        template: {
          name: template,
          language: { code: process.env.WHATSAPP_TEMPLATE_LANGUAGE || 'en_US' },
          components: [{
            type: 'body',
            parameters: [
              { type: 'text', text: bookingNumber },
              { type: 'text', text: String(booking.guestName ?? '') },
              { type: 'text', text: String(booking.checkIn ?? '') },
              { type: 'text', text: String(booking.checkOut ?? '') },
            ],
          }],
        },
      }),
    });
    if (!response.ok) {
      const details = await response.text();
      return { status: 'failed' as const, error: details.slice(0, 500) };
    }
    return { status: 'sent' as const };
  } catch (error) {
    return {
      status: 'failed' as const,
      error: error instanceof Error ? error.message : 'WhatsApp notification failed.',
    };
  }
}

function mapBooking(row: { id: string; booking_number: string; payload: Record<string, unknown>; id_proof_path: string | null; notification_status: string; created_at: string }): Record<string, unknown> {
  return {
    ...row.payload,
    id: row.id,
    bookingNumber: row.booking_number,
    createdAt: row.created_at,
    notificationStatus: row.notification_status,
    ...(row.id_proof_path ? { idProofPath: row.id_proof_path } : {}),
  };
}

export async function GET(request: Request) {
  try {
    if (!(await isAuthorizedAdmin(request))) {
      return NextResponse.json({ error: 'Admin access required.' }, { status: 403 });
    }
    const { data, error } = await createServerClient()
      .from('bookings')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;

    const bookings = await Promise.all((data ?? []).map(async (row) => {
      const booking = mapBooking(row);
      if (row.id_proof_path) {
        const { data: signed } = await createServerClient().storage
          .from(idBucket)
          .createSignedUrl(row.id_proof_path, 60 * 60);
        if (signed?.signedUrl) booking.idProofUrl = signed.signedUrl;
      }
      return booking;
    }));
    return NextResponse.json({ bookings });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Unable to load bookings.' },
      { status: 503 },
    );
  }
}

/**
 * The browser tells us which room, cab, dishes and treks the guest picked.
 * Prices must come from the catalogue, never from the request, so a tampered
 * payload cannot store a ₹1 room or a deleted dish in the staff folio.
 */
async function withCatalogPrices(
  payload: ReturnType<Awaited<typeof import('@/lib/validation')>['validateBooking']>,
) {
  const { getSiteContent } = await import('@/lib/site-content');
  const { ValidationError } = await import('@/lib/validation');
  const content = await getSiteContent();

  if (!payload.room.id) {
    throw new ValidationError('Select a room to continue.');
  }
  const room = content.rooms.find((entry) => entry.id === payload.room.id);
  if (!room) {
    throw new ValidationError('That room is not available. Please choose another room.');
  }
  if (room.status === 'Maintenance') {
    throw new ValidationError('That room is temporarily unavailable. Please choose another room.');
  }
  payload.room = room as typeof payload.room;

  // Occupancy is checked against the catalogue, never the request.
  if (payload.adults > room.capacityAdults) {
    throw new ValidationError(
      `${room.name} accommodates up to ${room.capacityAdults} adults. Please adjust guests or choose a larger room.`,
    );
  }
  if (payload.children > room.capacityChildren) {
    throw new ValidationError(
      `${room.name} accommodates up to ${room.capacityChildren} ${
        room.capacityChildren === 1 ? "child" : "children"
      }. Please adjust guests or choose a larger room.`,
    );
  }

  if (payload.taxi) {
    const route = content.taxiRoutes.find((entry) => entry.id === payload.taxi?.route.id);
    if (route) payload.taxi = { ...payload.taxi, route };
  }

  if (payload.foodItems) {
    const items = payload.foodItems.flatMap((entry) => {
      const item = content.foodMenu.find((dish) => dish.id === entry.item.id);
      return item ? [{ ...entry, item }] : [];
    });
    payload.foodItems = items.length > 0 ? items : undefined;
  }

  if (payload.treks) {
    const treks = payload.treks.flatMap((entry) => {
      const trek = content.treks.find((option) => option.id === entry.trek.id);
      return trek ? [{ ...entry, trek }] : [];
    });
    payload.treks = treks.length > 0 ? treks : undefined;
  }

  payload.roomAmount = payload.room.pricePerNight * payload.nights;
  payload.taxiAmount = payload.taxi
    ? payload.taxi.vehicle === 'SUV'
      ? payload.taxi.route.priceSUV
      : payload.taxi.route.priceSedan
    : 0;
  payload.foodAmount = (payload.foodItems ?? []).reduce(
    (sum, entry) => sum + entry.item.price * entry.quantity,
    0,
  );
  payload.trekAmount = (payload.treks ?? []).reduce(
    (sum, entry) => sum + entry.trek.pricePerPerson * entry.participants,
    0,
  );
  payload.subtotal =
    payload.roomAmount + payload.taxiAmount + payload.foodAmount + payload.trekAmount;
  payload.totalAmount = payload.subtotal;
  return payload;
}

export async function POST(request: Request) {
  let uploadedPath: string | undefined;
  try {
    const formData = await request.formData();
    const rawBooking = formData.get('booking');
    const idFile = formData.get('idProof');
    if (typeof rawBooking !== 'string') {
      return NextResponse.json({ error: 'Booking details are required.' }, { status: 400 });
    }
    if (rawBooking.length > 64 * 1024) {
      return NextResponse.json({ error: 'Booking request is too large.' }, { status: 400 });
    }
    let parsed: unknown;
    try {
      parsed = JSON.parse(rawBooking);
    } catch {
      return NextResponse.json({ error: 'Invalid booking details.' }, { status: 400 });
    }
    const { isPlainObject, rejectHoneypot, validateBooking } = await import('@/lib/validation');
    if (!isPlainObject(parsed)) {
      return NextResponse.json({ error: 'Invalid booking details.' }, { status: 400 });
    }
    rejectHoneypot(parsed.website);
    if (!(await verifyCaptcha(parsed.turnstileToken, clientIp(request)))) {
      return NextResponse.json({ error: CAPTCHA_ERROR }, { status: 400 });
    }
    const payload = await withCatalogPrices(validateBooking(parsed));

    // Dates already held by an active booking cannot be double-booked.
    const { getUnavailableRanges, isRoomBlocked } = await import('@/lib/availability');
    const blocked = isRoomBlocked(
      payload.room.id,
      payload.checkIn,
      payload.checkOut,
      await getUnavailableRanges(),
    );
    if (blocked) {
      return NextResponse.json(
        {
          error:
            'Those dates are no longer available for this room. Please choose different dates or call reception.',
        },
        { status: 409 },
      );
    }

    // Public (guest) submissions are constrained server-side; only an
    // authenticated staff session may create front-desk bookings, mark a
    // booking as checked-in, or attach an identity document.
    const isStaff = await isAuthorizedAdmin(request);
    if (!isStaff) {
      if (idFile instanceof File) {
        return NextResponse.json(
          { error: 'Identity documents are collected at reception, not online.' },
          { status: 400 },
        );
      }
      if (!payload.acceptedRefundPolicy) {
        return NextResponse.json(
          { error: 'Please accept the hotel guidelines and cancellation policy.' },
          { status: 400 },
        );
      }
      payload.source = 'ONLINE_GUEST';
      payload.bookingStatus = 'CONFIRMED';
      payload.aadhaarLast4 = '';
      payload.idProofType = undefined;
      payload.idProofNumber = undefined;
      payload.idProofName = '';
    }

    if (idFile instanceof File) {
      if (!allowedIdTypes.has(idFile.type) || idFile.size > maxIdSize) {
        return NextResponse.json({ error: 'Identity document must be a PDF or image up to 5 MB.' }, { status: 400 });
      }
      const safeName = safeIdFileName(idFile.name);
      uploadedPath = `${crypto.randomUUID()}-${safeName}`;
      const { error: uploadError } = await createServerClient().storage
        .from(idBucket)
        .upload(uploadedPath, idFile, { contentType: idFile.type, upsert: false });
      if (uploadError) throw uploadError;
    }

    const supabase = createServerClient();
    const { data: bookingNumber, error: numberError } = await supabase.rpc('next_booking_number');
    if (numberError) throw numberError;
    const { data, error } = await supabase
      .from('bookings')
      .insert({
        booking_number: bookingNumber,
        payload: { ...payload, idProofName: idFile instanceof File ? idFile.name.replace(/[^a-zA-Z0-9._ -]/g, '_').slice(-120) : payload.idProofName },
        id_proof_path: uploadedPath,
        aadhaar_last4: payload.aadhaarLast4 || null,
        notification_status: 'pending',
      })
      .select('*')
      .single();
    if (error) throw error;

    const alert = await sendBookingAlert(payload as unknown as Record<string, unknown>, bookingNumber);
    const { error: notificationUpdateError } = await supabase
      .from('bookings')
      .update({ notification_status: alert.status })
      .eq('id', data.id);
    if (notificationUpdateError) throw notificationUpdateError;

    const created = mapBooking(data);
    if (uploadedPath) {
      const { data: signed } = await supabase.storage.from(idBucket).createSignedUrl(uploadedPath, 60 * 60);
      if (signed?.signedUrl) created.idProofUrl = signed.signedUrl;
    }

    return NextResponse.json({
      booking: {
        ...created,
        notificationStatus: alert.status,
        ...(alert.status === 'failed' ? { notificationError: alert.error } : {}),
      },
    }, { status: 201 });
  } catch (error) {
    if (uploadedPath) {
      await createServerClient().storage.from('guest-id-documents').remove([uploadedPath]).catch(() => null);
    }
    if (error instanceof Error && error.name === 'ValidationError') {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    return NextResponse.json(
      { error: 'Unable to create booking right now. Please call or WhatsApp us.' },
      { status: 503 },
    );
  }
}

export async function PATCH(request: Request) {
  try {
    if (!(await isAuthorizedAdmin(request))) {
      return NextResponse.json({ error: 'Admin access required.' }, { status: 403 });
    }
    const { id, status } = await request.json() as { id?: string; status?: string };
    const allowed = new Set(['CONFIRMED','CHECKED_IN','CHECKED_OUT','CANCELLED']);
    if (!id || !status || !allowed.has(status)) return NextResponse.json({ error: 'Valid booking ID and status are required.' }, { status: 400 });

    const supabase = createServerClient();
    const { data: row, error: readError } = await supabase.from('bookings').select('payload').eq('id', id).single();
    if (readError) throw readError;
    const { error } = await supabase.from('bookings').update({
      payload: { ...row.payload, bookingStatus: status },
    }).eq('id', id);
    if (error) throw error;
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Unable to update booking.' },
      { status: 503 },
    );
  }
}

export async function PUT(request: Request) {
  let uploadedPath: string | undefined;
  try {
    if (!(await isAuthorizedAdmin(request))) {
      return NextResponse.json({ error: 'Admin access required.' }, { status: 403 });
    }

    const form = await request.formData();
    const id = form.get('id');
    const rawType = form.get('idProofType');
    const rawNumber = form.get('idProofNumber');
    const idFile = form.get('idProof');
    if (typeof id !== 'string' || !id) {
      return NextResponse.json({ error: 'Booking ID is required.' }, { status: 400 });
    }

    const { cleanText } = await import('@/lib/validation');
    const allowedTypes = new Set(['AADHAAR', 'PAN', 'DRIVING_LICENSE', 'PASSPORT', 'VOTER_ID', 'OTHER']);
    const idProofType = cleanText(rawType, 30, 'ID document type').toUpperCase();
    if (!allowedTypes.has(idProofType)) {
      return NextResponse.json({ error: 'Select a valid ID document type.' }, { status: 400 });
    }
    const idProofNumber = cleanText(rawNumber, 40, 'ID document number', false);

    const supabase = createServerClient();
    const { data: row, error: readError } = await supabase
      .from('bookings')
      .select('payload, id_proof_path')
      .eq('id', id)
      .single();
    if (readError) throw readError;

    if (idFile instanceof File) {
      if (!allowedIdTypes.has(idFile.type) || idFile.size > maxIdSize) {
        return NextResponse.json({ error: 'Identity document must be a PDF or image up to 5 MB.' }, { status: 400 });
      }
      uploadedPath = `${crypto.randomUUID()}-${safeIdFileName(idFile.name)}`;
      const { error: uploadError } = await supabase.storage
        .from(idBucket)
        .upload(uploadedPath, idFile, { contentType: idFile.type, upsert: false });
      if (uploadError) throw uploadError;
    }

    const existingPayload = (row.payload ?? {}) as Record<string, unknown>;
    const payload: Record<string, unknown> = {
      ...existingPayload,
      idProofType,
      idProofNumber: idProofNumber || existingPayload.idProofNumber,
    };

    // Recording the ID at reception is the check-in step for a confirmed stay.
    if (existingPayload.bookingStatus === 'CONFIRMED') {
      payload.bookingStatus = 'CHECKED_IN';
    }

    const digits = idProofNumber.replace(/\D/g, '');
    const aadhaarLast4 = idProofType === 'AADHAAR' && digits.length >= 4 ? digits.slice(-4) : undefined;
    if (aadhaarLast4) {
      payload.aadhaarLast4 = aadhaarLast4;
    } else {
      delete payload.aadhaarLast4;
    }

    if (idFile instanceof File) {
      payload.idProofName = safeIdFileName(idFile.name);
    }

    const update: Record<string, unknown> = { payload, aadhaar_last4: aadhaarLast4 ?? null };
    if (uploadedPath) update.id_proof_path = uploadedPath;

    const { data: updated, error: updateError } = await supabase
      .from('bookings')
      .update(update)
      .eq('id', id)
      .select('*')
      .single();
    if (updateError) throw updateError;

    if (uploadedPath && row.id_proof_path && row.id_proof_path !== uploadedPath) {
      await supabase.storage.from(idBucket).remove([row.id_proof_path]).catch(() => null);
    }

    const booking = mapBooking(updated);
    if (uploadedPath) {
      const { data: signed } = await supabase.storage.from(idBucket).createSignedUrl(uploadedPath, 60 * 60);
      if (signed?.signedUrl) booking.idProofUrl = signed.signedUrl;
    }

    return NextResponse.json({ booking });
  } catch (error) {
    if (uploadedPath) {
      await createServerClient().storage.from(idBucket).remove([uploadedPath]).catch(() => null);
    }
    if (error instanceof Error && error.name === 'ValidationError') {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    return NextResponse.json({ error: 'Unable to save the ID document.' }, { status: 503 });
  }
}

export async function DELETE(request: Request) {
  try {
    if (!(await isAuthorizedAdmin(request))) {
      return NextResponse.json({ error: 'Admin access required.' }, { status: 403 });
    }
    const { id } = await request.json() as { id?: string };
    if (!id) return NextResponse.json({ error: 'Booking ID is required.' }, { status: 400 });
    const supabase = createServerClient();
    const { data: row, error: readError } = await supabase.from('bookings').select('id_proof_path').eq('id', id).single();
    if (readError) throw readError;
    if (row.id_proof_path) {
      const { error: storageError } = await supabase.storage.from(idBucket).remove([row.id_proof_path]);
      if (storageError) throw storageError;
    }
    const { error } = await supabase.from('bookings').delete().eq('id', id);
    if (error) throw error;
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Unable to delete booking.' }, { status: 503 });
  }
}
