import { NextResponse } from "next/server";
import { db, schema } from "@/lib/db";
import { eq } from "drizzle-orm";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();

    const toolSlug = formData.get("toolSlug") as string;
    const weekStart = formData.get("weekStart") as string;
    const yearStr = formData.get("year") as string;
    const displayTitle = formData.get("displayTitle") as string;

    console.log("=== Creating Award ===");
    console.log("Tool slug:", toolSlug);
    console.log("Week start:", weekStart);
    console.log("Year:", yearStr);

    // Validate required fields
    if (!toolSlug || !weekStart || !yearStr) {
      return NextResponse.json(
        { error: "Missing required fields: toolSlug, weekStart, and year are required" },
        { status: 400 }
      );
    }

    const year = parseInt(yearStr);
    if (isNaN(year)) {
      return NextResponse.json(
        { error: "Invalid year: must be a number" },
        { status: 400 }
      );
    }

    // Look up tool by slug to get the database id
    const tools = await db
      .select({ id: schema.tools.id })
      .from(schema.tools)
      .where(eq(schema.tools.slug, toolSlug))
      .limit(1);

    if (tools.length === 0) {
      return NextResponse.json(
        { error: `Tool not found with slug: ${toolSlug}` },
        { status: 404 }
      );
    }

    const toolId = tools[0].id;
    console.log("Tool ID:", toolId);

    // Collect panelist quotes from form
    const panelistQuotes: { reviewerId: string; quote: string; reviewerName: string }[] = [];
    for (let i = 0; i < 10; i++) {
      const reviewerId = formData.get(`reviewer_${i}_id`) as string;
      const quote = formData.get(`reviewer_${i}_quote`) as string;
      const reviewerName = formData.get(`reviewer_${i}_name`) as string;
      if (reviewerId && quote && quote.trim()) {
        panelistQuotes.push({ reviewerId, quote: quote.trim(), reviewerName });
      }
    }

    console.log("Panelist quotes:", panelistQuotes.length);

    if (panelistQuotes.length === 0) {
      return NextResponse.json(
        { error: "At least one panelist quote is required" },
        { status: 400 }
      );
    }

    await db.insert(schema.shippyAwards).values({
      toolId,
      weekStart,
      year,
      displayTitle: displayTitle || null,
      panelistQuotes,
      featured: true,
    });

    console.log("Award created successfully");

    return NextResponse.json({
      success: true,
      message: "Award created successfully",
    });
  } catch (error) {
    console.error("=== CREATE AWARD ERROR ===");
    console.error(error);
    return NextResponse.json(
      {
        error: "Failed to create award",
        details: error instanceof Error ? error.message : String(error)
      },
      { status: 500 }
    );
  }
}
