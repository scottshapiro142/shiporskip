import { NextRequest, NextResponse } from "next/server";
import { searchAndGetComments, analyzeSentiment } from "@/lib/social/reddit";
import { db, schema } from "@/lib/db";
import { eq } from "drizzle-orm";

const CRON_SECRET = process.env.CRON_SECRET || "";

export async function GET(req: NextRequest) {
  // Verify this is a cron job
  const authHeader = req.headers.get("authorization");
  if (authHeader !== `Bearer ${CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    // Get tools from the last 7 days that don't have real Reddit sentiment
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const recentTools = await db
      .select({
        slug: schema.tools.slug,
        name: schema.tools.name,
        sentiment: schema.tools.sentiment,
      })
      .from(schema.tools)
      .where(eq(schema.tools.date, sevenDaysAgo.toISOString().split("T")[0]));

    console.log(`Found ${recentTools.length} tools to update with Reddit sentiment`);

    let updatedCount = 0;

    for (const tool of recentTools) {
      try {
        // Search Reddit for the tool name
        const results = await searchAndGetComments(tool.name, 3, 20);

        if (results.length === 0) {
          console.log(`No Reddit results found for ${tool.name}`);
          continue;
        }

        // Collect all comments
        const allComments = results.flatMap((r) => r.comments);

        if (allComments.length === 0) {
          console.log(`No Reddit comments found for ${tool.name}`);
          continue;
        }

        // Analyze sentiment
        const sentiment = analyzeSentiment(allComments);
        const total = sentiment.positive + sentiment.negative + sentiment.neutral;

        if (total === 0) continue;

        // Calculate percentages
        const positivePct = Math.round((sentiment.positive / total) * 100);
        const negativePct = Math.round((sentiment.negative / total) * 100);
        const neutralPct = 100 - positivePct - negativePct;

        // Find a top mention (use highest-rated comment)
        const topComment = allComments
          .sort((a, b) => b.score - a.score)[0];

        // Get current sentiment array
        const currentSentiment = (tool.sentiment as any) || [];

        // Check if Reddit sentiment already exists
        const redditIndex = currentSentiment.findIndex((s: any) => s.platform === "Reddit");

        const newRedditSentiment = {
          platform: "Reddit",
          positive: positivePct,
          negative: negativePct,
          neutral: neutralPct,
          sampleSize: total,
          topMention: topComment
            ? topComment.body.substring(0, 150) + "..."
            : "Found discussion on Reddit",
        };

        let updatedSentiment;
        if (redditIndex >= 0) {
          // Update existing Reddit sentiment
          updatedSentiment = currentSentiment.map((s: any, i: number) =>
            i === redditIndex ? newRedditSentiment : s
          );
        } else {
          // Add new Reddit sentiment
          updatedSentiment = [...currentSentiment, newRedditSentiment];
        }

        // Update the tool with real Reddit sentiment
        await db
          .update(schema.tools)
          .set({ sentiment: updatedSentiment })
          .where(eq(schema.tools.slug, tool.slug));

        updatedCount++;
        console.log(
          `Updated Reddit sentiment for ${tool.name}: ${positivePct}% positive, ${negativePct}% negative, ${total} comments`
        );
      } catch (error) {
        console.error(`Error processing ${tool.name}:`, error);
        continue;
      }
    }

    return NextResponse.json({
      success: true,
      message: `Updated Reddit sentiment for ${updatedCount} tools`,
      updatedCount,
    });
  } catch (error) {
    console.error("Reddit sentiment cron error:", error);
    return NextResponse.json(
      { error: "Failed to fetch Reddit sentiment" },
      { status: 500 }
    );
  }
}
