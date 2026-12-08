import { NextResponse } from "next/server";
import { getOptionalServerClient, isAuthorizedAdmin } from "@/lib/supabase/server";
import { cleanText, readJson, validateFeedback, ValidationError } from "@/lib/validation";
import { CAPTCHA_ERROR, clientIp, verifyCaptcha } from "@/lib/captcha";

/**
 * Guest reviews.
 *
 * GET  /api/feedback            -> approved reviews for the public site
 * GET  /api/feedback?all=1      -> every review (staff only, for moderation)
 * POST /api/feedback            -> submit a review (pending approval)
 * PATCH /api/feedback           -> approve / hide a review (staff only)
 * DELETE /api/feedback          -> remove a review (staff only)
 */

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(request: Request) {
  const supabase = getOptionalServerClient();
  if (!supabase) {
    // The client falls back to its local/demo review list.
    return NextResponse.json(
      { feedback: [], configured: false },
      { headers: { "Cache-Control": "no-store" } },
    );
  }

  const wantsAll = new URL(request.url).searchParams.get("all") === "1";
  if (wantsAll && !(await isAuthorizedAdmin(request))) {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  try {
    let query = supabase
      .from("feedback")
      .select("id, name, rating, experience, city, service_reviewed, is_approved, created_at")
      .order("created_at", { ascending: false })
      .limit(wantsAll ? 200 : 100);

    if (!wantsAll) query = query.eq("is_approved", true);

    const { data, error } = await query;
    if (error) throw error;

    return NextResponse.json(
      { feedback: data ?? [], configured: true },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return NextResponse.json({ error: "Unable to load feedback." }, { status: 503 });
  }
}

export async function POST(request: Request) {
  const supabase = getOptionalServerClient();
  if (!supabase) {
    return NextResponse.json({ error: "Feedback storage is not configured." }, { status: 503 });
  }

  try {
    const body = await readJson(request);
    if (!(await verifyCaptcha(body.turnstileToken, clientIp(request)))) {
      return NextResponse.json({ error: CAPTCHA_ERROR }, { status: 400 });
    }
    const feedback = validateFeedback(body);

    const { error } = await supabase.from("feedback").insert({
      name: feedback.name,
      rating: feedback.rating,
      experience: feedback.experience,
      city: feedback.city || null,
      service_reviewed: feedback.serviceReviewed || null,
      is_approved: false,
    });
    if (error) throw error;

    return NextResponse.json(
      { message: "Thank you! Your feedback has been submitted for review." },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof ValidationError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    return NextResponse.json({ error: "Unable to submit feedback right now." }, { status: 503 });
  }
}

export async function PATCH(request: Request) {
  if (!(await isAuthorizedAdmin(request))) {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }
  const supabase = getOptionalServerClient();
  if (!supabase) {
    return NextResponse.json({ error: "Feedback storage is not configured." }, { status: 503 });
  }

  try {
    const body = await readJson(request);
    const id = cleanText(body.id, 80, "Review ID");
    if (!UUID_RE.test(id)) {
      return NextResponse.json({ error: "Review not found." }, { status: 404 });
    }
    const isApproved = body.isApproved === true;

    const { data: updated, error } = await supabase
      .from("feedback")
      .update({ is_approved: isApproved })
      .eq("id", id)
      .select("id");
    if (error) throw error;
    if (!updated || updated.length === 0) {
      return NextResponse.json({ error: "Review not found." }, { status: 404 });
    }

    return NextResponse.json({ success: true, isApproved });
  } catch (error) {
    if (error instanceof ValidationError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    return NextResponse.json({ error: "Unable to update feedback." }, { status: 503 });
  }
}

export async function DELETE(request: Request) {
  if (!(await isAuthorizedAdmin(request))) {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }
  const supabase = getOptionalServerClient();
  if (!supabase) {
    return NextResponse.json({ error: "Feedback storage is not configured." }, { status: 503 });
  }

  try {
    const body = await readJson(request);
    const id = cleanText(body.id, 80, "Review ID");
    if (!UUID_RE.test(id)) {
      return NextResponse.json({ error: "Review not found." }, { status: 404 });
    }

    const { error } = await supabase.from("feedback").delete().eq("id", id);
    if (error) throw error;

    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof ValidationError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    return NextResponse.json({ error: "Unable to delete feedback." }, { status: 503 });
  }
}
