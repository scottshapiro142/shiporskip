import { insertReviewVote } from "@/lib/db/queries";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { toolSlug, reviewerId, vote } = body;

    if (!toolSlug || !reviewerId || !vote) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    if (!["helpful", "not_helpful"].includes(vote)) {
      return NextResponse.json({ error: "Invalid vote type" }, { status: 400 });
    }

    await insertReviewVote({
      toolSlug,
      reviewerId,
      vote,
      // userId: session.user.id // TODO: Add auth when available
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error inserting vote:", error);
    return NextResponse.json({ error: "Failed to record vote" }, { status: 500 });
  }
}
