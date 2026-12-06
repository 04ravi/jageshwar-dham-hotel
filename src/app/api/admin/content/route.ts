import { NextResponse } from 'next/server';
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

    const { error } = await createServerClient()
      .from('site_content')
      .upsert({ key, value, updated_at: new Date().toISOString() });
    if (error) throw error;
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Unable to save hotel content.' },
      { status: 503 },
    );
  }
}
