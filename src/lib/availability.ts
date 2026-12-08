/**
 * Server-side availability loading.
 *
 * A room is unavailable for a requested stay when an active (CONFIRMED or
 * CHECKED_IN) booking for the same room overlaps those nights. Only the room ID
 * and dates leave the server — never the guest's name, phone or ID details.
 */

import { getOptionalServerClient } from "./supabase/server";
import type { UnavailableRange } from "./availability-core";

export type { UnavailableRange } from "./availability-core";
export { isRoomBlocked, rangesOverlap } from "./availability-core";

const ACTIVE_STATUSES = new Set(["CONFIRMED", "CHECKED_IN"]);

/** Load every occupied date range. Returns an empty list if storage is off. */
export async function getUnavailableRanges(): Promise<UnavailableRange[]> {
  const supabase = getOptionalServerClient();
  if (!supabase) return [];

  try {
    const { data, error } = await supabase.from("bookings").select("payload");
    if (error) throw error;

    return (data ?? []).flatMap((row) => {
      const payload = (row.payload ?? {}) as Record<string, unknown>;
      const room = (payload.room ?? {}) as Record<string, unknown>;
      const status = String(payload.bookingStatus ?? "");
      const checkIn = String(payload.checkIn ?? "");
      const checkOut = String(payload.checkOut ?? "");
      const roomId = String(room.id ?? "");
      if (!ACTIVE_STATUSES.has(status) || !roomId || !checkIn || !checkOut) return [];
      return [{ roomId, checkIn, checkOut }];
    });
  } catch {
    // Fail open only for the read path: the booking POST still re-checks.
    return [];
  }
}
