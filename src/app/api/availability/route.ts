import { NextResponse } from "next/server";
import { getUnavailableRanges } from "@/lib/availability";
import { isServerSupabaseConfigured } from "@/lib/supabase/server";

/**
 * Public, privacy-safe availability feed.
 *
 * Returns only room IDs and blocked date ranges. It exists so the home page can
 * label rooms correctly for the selected dates without exposing any booking or
 * guest data. The booking POST repeats the overlap check server-side.
 */
export async function GET() {
  try {
    const unavailable = await getUnavailableRanges();
    return NextResponse.json(
      { unavailable, configured: isServerSupabaseConfigured() },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return NextResponse.json(
      { unavailable: [], configured: false },
      { status: 200, headers: { "Cache-Control": "no-store" } },
    );
  }
}
