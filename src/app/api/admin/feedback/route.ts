import { NextResponse } from 'next/server';
import { createServerClient, isAuthorizedAdmin } from '@/lib/supabase/server';

export async function GET(request: Request) {
  try {
    if (!await isAuthorizedAdmin(request)) {
      return NextResponse.json({ error: 'Admin access required.' }, { status: 403 });
    }
    const { data, error } = await createServerClient()
      .from('feedback')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return NextResponse.json({ feedback: data ?? [] });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Unable to load feedback.' },
      { status: 503 },
    );
  }
}

export async function PATCH(request: Request) {
  try {
    if (!await isAuthorizedAdmin(request)) {
      return NextResponse.json({ error: 'Admin access required.' }, { status: 403 });
    }
    const { id, approved } = await request.json() as { id?: string; approved?: boolean };
    if (!id || typeof approved !== 'boolean') {
      return NextResponse.json({ error: 'Invalid moderation request.' }, { status: 400 });
    }
    const { error } = await createServerClient().from('feedback').update({ is_approved: approved }).eq('id', id);
    if (error) throw error;
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Unable to moderate feedback.' },
      { status: 503 },
    );
  }
}
