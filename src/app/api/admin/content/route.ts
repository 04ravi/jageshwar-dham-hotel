import { NextResponse } from 'next/server';
import { revalidateTag } from 'next/cache';
import { isAuthorizedAdmin, createServerClient } from '@/lib/supabase/server';

const allowedKeys = new Set(['rooms', 'taxi', 'food', 'treks']);

export async function PUT(request: Request) {
  try {
    if (!await isAuthorizedAdmin(request)) {
      return NextResponse.json({ error: 'Admin access required.' }, { status: 403 });
    }

    const { key, value } = await request.json() as { key?: string; value?: unknown };
    if (!key || !allowedKeys.has(key) || value === undefined) {
      return NextResponse.json({ error: 'Invalid content payload.' }, { status: 400 });
    }
    if (!Array.isArray(value)) {
      return NextResponse.json({ error: 'Invalid content payload.' }, { status: 400 });
    }
    // Rooms, cabs, dishes and treks are small lists; cap them so a compromised
    // staff session cannot turn site_content into unbounded storage.
    // Room galleries (up to 10 image URLs per room) need a bit more headroom.
    if (JSON.stringify(value).length > 768 * 1024) {
      return NextResponse.json({ error: 'Content is too large to save. Use image uploads/URLs instead of very large images.' }, { status: 413 });
    }

    const { error } = await createServerClient()
      .from('site_content')
      .upsert({ key, value, updated_at: new Date().toISOString() });
    if (error) throw error;
    // Refresh the cached public pages right away instead of waiting for the
    // 5-minute window, so a price or room change is visible immediately.
    revalidateTag('site-content', { expire: 0 });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Unable to save hotel content.' },
      { status: 503 },
    );
  }
}
