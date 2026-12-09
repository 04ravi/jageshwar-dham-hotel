import { unstable_cache } from "next/cache";
import { getOptionalServerClient } from "./supabase/server";
import {
  FOOD_MENU,
  INITIAL_ROOMS,
  TAXI_ROUTES,
  TREKS,
  normalizeRoom,
  type FoodItem,
  type Room,
  type TaxiRoute,
  type Trek,
} from "@/data/mockData";

export type SiteContent = {
  rooms: Room[];
  taxiRoutes: TaxiRoute[];
  foodMenu: FoodItem[];
  treks: Trek[];
};

const FALLBACK: SiteContent = {
  rooms: INITIAL_ROOMS.map((r) => normalizeRoom(r)),
  taxiRoutes: TAXI_ROUTES,
  foodMenu: FOOD_MENU,
  treks: TREKS,
};

function asArray<T>(value: unknown, fallback: T[]): T[] {
  return Array.isArray(value) && value.length > 0 ? (value as T[]) : fallback;
}

async function loadSiteContent(): Promise<SiteContent> {
  const supabase = getOptionalServerClient();
  if (!supabase) return FALLBACK;

  try {
    const { data, error } = await supabase.from("site_content").select("key, value");
    if (error) throw error;
    const entries = new Map((data ?? []).map((row) => [row.key, row.value]));
    return {
      rooms: asArray<Room>(entries.get("rooms"), FALLBACK.rooms).map((r) => normalizeRoom(r)),
      taxiRoutes: asArray(entries.get("taxi"), FALLBACK.taxiRoutes),
      foodMenu: asArray(entries.get("food"), FALLBACK.foodMenu),
      treks: asArray(entries.get("treks"), FALLBACK.treks),
    };
  } catch {
    return FALLBACK;
  }
}

/**
 * Content edited from the staff dashboard, cached for 5 minutes and tagged so
 * /api/admin/content can invalidate it immediately after a save.
 */
export const getSiteContent = unstable_cache(loadSiteContent, ["site-content"], {
  tags: ["site-content"],
  revalidate: 300,
});
