import { NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase/server";
import { readJson, validateFeedback, ValidationError } from "@/lib/validation";

export async function GET() {
  try {
    const { data, error } = await createServerClient()
      .from("feedback")
      .select("id, name, rating, experience, city, service_reviewed, created_at")
      .eq("is_approved", true)
      .order("created_at", { ascending: false })
      .limit(100);
    if (error) throw error;
    return NextResponse.json({ feedback: data ?? [] });
  } catch {
    return NextResponse.json({ error: "Unable to load feedback." }, { status: 503 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await readJson(request);
    const feedback = validateFeedback(body);

    const { error } = await createServerClient().from("feedback").insert({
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

