import { NextResponse } from "next/server";
import { createServerClient, isAuthorizedAdmin } from "@/lib/supabase/server";
import { readJson, validateEnquiry, ValidationError } from "@/lib/validation";
import { CAPTCHA_ERROR, clientIp, verifyCaptcha } from "@/lib/captcha";

export async function POST(request: Request) {
  try {
    const body = await readJson(request);
    if (!(await verifyCaptcha(body.turnstileToken, clientIp(request)))) {
      return NextResponse.json({ error: CAPTCHA_ERROR }, { status: 400 });
    }
    const payload = validateEnquiry(body);
    const { error } = await createServerClient()
      .from("enquiries")
      .insert({ payload: { ...payload, createdAt: new Date().toISOString() } });
    if (error) throw error;
    return NextResponse.json({ success: true }, { status: 201 });
  } catch (error) {
    if (error instanceof ValidationError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    return NextResponse.json(
      { error: "Unable to submit enquiry right now. Please call or WhatsApp us." },
      { status: 503 },
    );
  }
}

export async function GET(request: Request) {
  try {
    if (!(await isAuthorizedAdmin(request))) {
      return NextResponse.json({ error: "Admin access required." }, { status: 403 });
    }
    const { data, error } = await createServerClient()
      .from("enquiries")
      .select("id, payload, created_at")
      .order("created_at", { ascending: false })
      .limit(500);
    if (error) throw error;
    return NextResponse.json({
      enquiries: (data ?? []).map((entry) => ({
        ...(entry.payload as Record<string, unknown>),
        id: entry.id,
        createdAt: entry.created_at,
      })),
    });
  } catch {
    return NextResponse.json({ error: "Unable to load enquiries." }, { status: 503 });
  }
}

