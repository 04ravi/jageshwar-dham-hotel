import { NextResponse } from 'next/server';
import { createServerClient, isAuthorizedAdmin } from '@/lib/supabase/server';

const maxIdSize = 5 * 1024 * 1024;
const allowedIdTypes = new Set(['application/pdf', 'image/jpeg', 'image/png']);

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
          .from('guest-id-documents')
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
    const payload = validateBooking(parsed);

    if (idFile instanceof File) {
      if (!allowedIdTypes.has(idFile.type) || idFile.size > maxIdSize) {
        return NextResponse.json({ error: 'Identity document must be a PDF, JPEG, or PNG up to 5 MB.' }, { status: 400 });
      }
      const safeName = idFile.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(-120) || 'document';
      uploadedPath = `${crypto.randomUUID()}-${safeName}`;
      const { error: uploadError } = await createServerClient().storage
        .from('guest-id-documents')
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

    return NextResponse.json({
      booking: {
        ...mapBooking(data),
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
      const { error: storageError } = await supabase.storage.from('guest-id-documents').remove([row.id_proof_path]);
      if (storageError) throw storageError;
    }
    const { error } = await supabase.from('bookings').delete().eq('id', id);
    if (error) throw error;
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Unable to delete booking.' }, { status: 503 });
  }
}
