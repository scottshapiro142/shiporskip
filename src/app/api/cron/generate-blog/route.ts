import { NextResponse } from "next/server";
import { db, schema } from "@/lib/db";
import { desc, gte } from "drizzle-orm";
import { generateWeeklyBriefs } from "@/lib/blog/trend-analyzer";

export const maxDuration = 120;

function getWeekStart(): string {
  const now = new Date();
  const day = now.getDay();
  const diff = now.getDate() - day + (day === 0 ? -6 : 1);
  const monday = new Date(now.setDate(diff));
  return monday.toISOString().split("T")[0];
}

/**
 * Weekly cron: Analyze the week's reviews + news, generate editorial briefs,
 * and feed them to Arvow's RSS/autoblog pipeline for full SEO article generation.
 *
 * The briefs are stored in blog_posts as "draft" status with the outline,
 * and also returned so they can be manually added to Arvow's content queue
 * or triggered via Zapier.
 */
export async function GET(request: Request) {
  const authHeader = request.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const weekStart = getWeekStart();
  console.log(`[generate-blog] Analyzing week of ${weekStart}`);

  try {
    // Get this week's tools
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - 7);
    const cutoffStr = cutoff.toISOString().split("T")[0];

    const weekTools = await db
      .select()
      .from(schema.tools)
      .where(gte(schema.tools.date, cutoffStr))
      .orderBy(desc(schema.tools.date));

    const weekNews = await db
      .select()
      .from(schema.newsArticles)
      .where(gte(schema.newsArticles.date, cutoffStr))
      .orderBy(desc(schema.newsArticles.date));

    if (weekTools.length === 0) {
      return NextResponse.json({ message: "No tools this week" });
    }

    // Build summaries
    const toolSummaries = weekTools.map((t) => {
      const reviews = t.reviews as { verdict: string; take: string; reviewerName: string }[];
      const shipCount = reviews.filter((r) => r.verdict === "ship").length;
      const skipCount = reviews.length - shipCount;
      return {
        name: t.name,
        category: t.category,
        tagline: t.tagline,
        verdict: shipCount > skipCount ? "Ship" : "Skip",
        shipCount,
        skipCount,
        topTake: reviews[0]?.take || "",
      };
    });

    const newsSummaries = weekNews.slice(0, 10).map((n) => ({
      title: n.title,
      tag: n.tag,
      summary: n.summary,
    }));

    // Generate editorial briefs
    const briefs = await generateWeeklyBriefs(toolSummaries, newsSummaries, weekStart);
    console.log(`[generate-blog] Generated ${briefs.length} blog briefs`);

    // Store briefs as drafts
    const stored = [];
    for (const brief of briefs) {
      const slug = brief.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
        .slice(0, 120);

      // Store as draft — the full article comes back from Arvow via webhook
      try {
        await db.insert(schema.blogPosts).values({
          slug,
          title: brief.title,
          content: `## ${brief.angle}\n\n${brief.outline.split("\n").map((s) => `### ${s}`).join("\n\n")}`,
          metaDescription: brief.angle,
          focusKeyword: brief.keywords[0] || null,
          tags: brief.keywords,
          weekStart,
          status: "draft",
        });
        stored.push({ slug, title: brief.title, keywords: brief.keywords });
      } catch (err: any) {
        if (err?.code === "23505") {
          console.log(`[generate-blog] Brief "${brief.title}" already exists, skipping`);
        } else {
          throw err;
        }
      }
    }

    // If Arvow webhook URL is configured, push the briefs
    if (process.env.ARVOW_WEBHOOK_URL) {
      for (const brief of briefs) {
        try {
          await fetch(process.env.ARVOW_WEBHOOK_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              title: brief.title,
              description: brief.angle,
              outline: brief.outline,
              keywords: brief.keywords,
              tools_mentioned: brief.toolsMentioned,
              source: "shiporskip-weekly",
              week: weekStart,
            }),
          });
        } catch (err) {
          console.error(`[generate-blog] Failed to push brief to Arvow:`, err);
        }
      }
    }

    return NextResponse.json({
      message: `Generated ${briefs.length} blog briefs`,
      weekStart,
      briefs: stored,
    });
  } catch (error) {
    console.error("[generate-blog] Error:", error);
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
