import { NextResponse } from 'next/server';
import { createServerClient, isAuthorizedAdmin } from '@/lib/supabase/server';

const maxFileSize = 5 * 1024 * 1024;
const allowedTypes = new Set(['image/jpeg', 'image/png', 'image/webp']);

export async function POST(request: Request) {
  try {
    if (!await isAuthorizedAdmin(request)) {
      return NextResponse.json({ error: 'Admin access required.' }, { status: 403 });
    }
    const formData = await request.formData();
    const file = formData.get('file');
    if (!(file instanceof File) || !allowedTypes.has(file.type) || file.size > maxFileSize) {
      return NextResponse.json({ error: 'Choose a JPEG, PNG, or WebP image up to 5 MB.' }, { status: 400 });
    }

    const path = `${crypto.randomUUID()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
    const { data, error } = await createServerClient().storage
      .from('site-images')
      .upload(path, file, { contentType: file.type, upsert: false });
    if (error) throw error;
    const { data: publicUrl } = createServerClient().storage.from('site-images').getPublicUrl(data.path);
    return NextResponse.json({ url: publicUrl.publicUrl }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Unable to upload image.' },
      { status: 503 },
    );
  }
}
