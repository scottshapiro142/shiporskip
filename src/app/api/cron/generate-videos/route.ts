import { NextResponse } from "next/server";
import { db, schema } from "@/lib/db";
import { desc, gte, and } from "drizzle-orm";
import { generateBestToolScript, generateWeeklyRoundupScript } from "@/lib/video/script-generator";
import { generateVideo } from "@/lib/video/heygen";

export const maxDuration = 300;

/** Get Monday of the current week */
function getWeekStart(): string {
  const now = new Date();
  const day = now.getDay();
  const diff = now.getDate() - day + (day === 0 ? -6 : 1);
  const monday = new Date(now.setDate(diff));
  return monday.toISOString().split("T")[0];
}

export async function GET(request: Request) {
  // Verify cron secret
  const authHeader = request.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const weekStart = getWeekStart();
  console.log(`[generate-videos] Generating videos for week of ${weekStart}`);

  try {
    // Get this week's tools (last 7 days)
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - 7);
    const cutoffStr = cutoff.toISOString().split("T")[0];

    const weekTools = await db
      .select()
      .from(schema.tools)
      .where(gte(schema.tools.date, cutoffStr))
      .orderBy(desc(schema.tools.date));

    // Get this week's news
    const weekNews = await db
      .select()
      .from(schema.newsArticles)
      .where(gte(schema.newsArticles.date, cutoffStr))
      .orderBy(desc(schema.newsArticles.date));

    if (weekTools.length === 0) {
      return NextResponse.json({ message: "No tools this week, skipping video generation" });
    }

    // Score tools by ship ratio
    const scored = weekTools.map((t) => {
      const reviews = t.reviews as { verdict: string; reviewerName: string; take: string }[];
      const shipCount = reviews.filter((r) => r.verdict === "ship").length;
      const skipCount = reviews.length - shipCount;
      const topReview = reviews[0];
      return {
        name: t.name,
        tagline: t.tagline,
        category: t.category,
        shipCount,
        skipCount,
        topTake: topReview?.take || "",
        reviewerName: topReview?.reviewerName || "The Builder",
        shipRatio: reviews.length > 0 ? shipCount / reviews.length : 0,
      };
    }).sort((a, b) => b.shipRatio - a.shipRatio || b.shipCount - a.shipCount);

    const bestTool = scored[0];
    const runnersUp = scored.slice(1, 4);

    const results = [];

    // ── VIDEO 1: Best Tool of the Week ──
    console.log(`[generate-videos] Best tool: ${bestTool.name}`);
    const bestToolScript = await generateBestToolScript(bestTool, runnersUp);
    console.log(`[generate-videos] Script generated (${bestToolScript.length} chars)`);

    const bestToolVideo = await generateVideo(
      bestToolScript,
      `Ship or Skip — Tool of the Week: ${bestTool.name}`
    );
    console.log(`[generate-videos] HeyGen video created: ${bestToolVideo.videoId}`);

    await db.insert(schema.videos).values({
      type: "best-tool",
      weekStart,
      title: `Tool of the Week: ${bestTool.name}`,
      script: bestToolScript,
      heygenVideoId: bestToolVideo.videoId,
      status: "generating",
    });
    results.push({ type: "best-tool", tool: bestTool.name, videoId: bestToolVideo.videoId });

    // ── VIDEO 2: Weekly News Roundup ──
    const newsData = weekNews.slice(0, 5).map((n) => ({
      title: n.title,
      summary: n.summary,
      tag: n.tag,
    }));

    const roundupScript = await generateWeeklyRoundupScript(
      scored.slice(0, 6),
      newsData,
      weekStart
    );
    console.log(`[generate-videos] Roundup script generated (${roundupScript.length} chars)`);

    const roundupVideo = await generateVideo(
      roundupScript,
      `Ship or Skip — Weekly Roundup: ${weekStart}`
    );
    console.log(`[generate-videos] HeyGen roundup video created: ${roundupVideo.videoId}`);

    await db.insert(schema.videos).values({
      type: "news-roundup",
      weekStart,
      title: `Weekly Roundup: ${weekStart}`,
      script: roundupScript,
      heygenVideoId: roundupVideo.videoId,
      status: "generating",
    });
    results.push({ type: "news-roundup", videoId: roundupVideo.videoId });

    return NextResponse.json({
      message: "Video generation started",
      weekStart,
      results,
    });
  } catch (error) {
    console.error("[generate-videos] Error:", error);
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
