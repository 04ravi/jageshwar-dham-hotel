import { NextResponse } from "next/server";
import { isAuthorizedAdmin } from "@/lib/supabase/server";

export async function GET(request: Request) {
  try {
    if (!(await isAuthorizedAdmin(request))) {
      return NextResponse.json({ isAdmin: false }, { status: 403 });
    }
    return NextResponse.json({ isAdmin: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to verify admin access." },
      { status: 503 },
    );
  }
}
