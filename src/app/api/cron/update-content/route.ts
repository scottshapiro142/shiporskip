import { NextRequest, NextResponse } from "next/server";
import { discoverCandidates, getHNSentiment } from "@/lib/cron/discover";
import { filterCandidates } from "@/lib/cron/filter";
import { generateNewsArticle, generateToolEntry } from "@/lib/cron/generate";
import { insertNewsArticle, insertTool } from "@/lib/db/queries";

export const maxDuration = 120; // 2 minutes - parallel processing should be much faster

export async function POST(request: NextRequest) {
  // Verify cron secret
  const authHeader = request.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const startTime = Date.now();

  try {
    // Phase 1: Discover
    console.log("[cron] Phase 1: Discovering candidates...");
    const candidates = await discoverCandidates();

    // Phase 2: Filter
    console.log("[cron] Phase 2: Filtering candidates...");
    const approved = await filterCandidates(candidates);

    if (approved.length === 0) {
      console.log("[cron] No newsworthy items found. Done.");
      return NextResponse.json({
        ok: true,
        discovered: candidates.length,
        filtered: 0,
        inserted: { news: 0, tools: 0 },
        skipped: candidates.length,
        durationMs: Date.now() - startTime,
        timestamp: new Date().toISOString(),
      });
    }

    // Phase 3: Generate & Insert (Parallel processing)
    console.log(`[cron] Phase 3: Generating content for ${approved.length} items in parallel...`);

    // Process all items in parallel for maximum speed
    const results = await Promise.all(
      approved.map(async (item) => {
        try {
          if (item.type === "news") {
            const article = await generateNewsArticle(item);
            if (article) {
              await insertNewsArticle(article);
              console.log(`[cron] Inserted news: "${article.title}"`);
              return { type: "news", success: true };
            }
          } else {
            // Fetch real HN sentiment for tools
            const hnSentiment = await getHNSentiment(item.url);

            const tool = await generateToolEntry(item, hnSentiment);
            if (tool) {
              await insertTool({
                slug: tool.slug,
                name: tool.name,
                tagline: tool.tagline,
                url: tool.url,
                category: tool.category,
                date: tool.date,
                summary: tool.summary,
                pricing: tool.pricing,
                aiType: tool.aiType,
                reviews: tool.reviews,
                sentiment: tool.sentiment,
              });
              console.log(`[cron] Inserted tool: "${tool.name}"`);
              return { type: "tool", success: true };
            }
          }
          return { type: item.type, success: false };
        } catch (error) {
          console.error(`[cron] Failed to process ${item.type}:`, error);
          return { type: item.type, success: false };
        }
      })
    );

    const newsInserted = results.filter(r => r.type === "news" && r.success).length;
    const toolsInserted = results.filter(r => r.type === "tool" && r.success).length;

    const result = {
      ok: true,
      discovered: candidates.length,
      filtered: approved.length,
      inserted: { news: newsInserted, tools: toolsInserted },
      skipped: candidates.length - approved.length,
      durationMs: Date.now() - startTime,
      timestamp: new Date().toISOString(),
    };

    console.log("[cron] Complete:", result);
    return NextResponse.json(result);
  } catch (err) {
    console.error("[cron] Pipeline failed:", err);
    return NextResponse.json(
      { error: "Pipeline failed", message: err instanceof Error ? err.message : "Unknown error" },
      { status: 500 }
    );
  }
}
