import { NextResponse } from 'next/server';
import { FOOD_MENU, INITIAL_ROOMS, TAXI_ROUTES, TREKS } from '@/data/mockData';
import { getOptionalServerClient } from '@/lib/supabase/server';

export async function GET() {
  try {
    const supabase = getOptionalServerClient();
    if (!supabase) {
      return NextResponse.json({
        rooms: INITIAL_ROOMS,
        taxiRoutes: TAXI_ROUTES,
        foodMenu: FOOD_MENU,
        treks: TREKS,
      });
    }

    const { data, error } = await supabase.from('site_content').select('key, value');
    if (error) throw error;

    const content = new Map((data ?? []).map((entry) => [entry.key, entry.value]));
    return NextResponse.json({
      rooms: content.get('rooms') ?? INITIAL_ROOMS,
      taxiRoutes: content.get('taxi') ?? TAXI_ROUTES,
      foodMenu: content.get('food') ?? FOOD_MENU,
      treks: content.get('treks') ?? TREKS,
    });
  } catch {
    // Graceful fallback to initial data
    return NextResponse.json({
      rooms: INITIAL_ROOMS,
      taxiRoutes: TAXI_ROUTES,
      foodMenu: FOOD_MENU,
      treks: TREKS,
    });
  }
}
