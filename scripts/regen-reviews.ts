/**
 * Re-generate reviews for tools from a specific date using the updated reviewer personas.
 *
 * Usage: npx tsx scripts/regen-reviews.ts [YYYY-MM-DD]
 * Defaults to today's date if no argument given.
 */

import { db, schema } from "../src/lib/db/index";
import { eq } from "drizzle-orm";
import { generateText, Output } from "ai";
import { z } from "zod";

// Import the generate function's internals — we need the updated personas
// Re-declare the schema here to avoid circular deps
const toolReviewSchema = z.object({
  reviewerId: z.string(),
  reviewerName: z.string(),
  reviewerRole: z.string(),
  reviewerAvatar: z.string(),
  verdict: z.enum(["ship", "skip"]),
  take: z.string(),
});

const reviewsOutputSchema = z.object({
  reviews: z.array(toolReviewSchema).min(3).max(4),
});

// We import the full generate module to get the personas
async function main() {
  const targetDate = process.argv[2] || new Date().toISOString().split("T")[0];
  console.log(`\nRegenerating reviews for date: ${targetDate}\n`);

  // Get tools for this date
  const tools = await db
    .select()
    .from(schema.tools)
    .where(eq(schema.tools.date, targetDate));

  if (tools.length === 0) {
    console.log("No tools found for this date.");
    process.exit(0);
  }

  console.log(`Found ${tools.length} tool(s) to regenerate:\n`);
  for (const tool of tools) {
    console.log(`  - ${tool.name} (${tool.slug})`);
  }
  console.log("");

  // Load the generate module to get persona text
  const { generateToolEntry } = await import("../src/lib/cron/generate");

  for (const tool of tools) {
    console.log(`Regenerating reviews for: ${tool.name}...`);

    // Re-generate the full tool entry using the existing metadata
    const result = await generateToolEntry({
      title: tool.name,
      url: tool.url,
      source: tool.name,
      snippet: tool.summary,
      type: "tool",
      newsworthinessScore: 8,
      reasoning: "Re-generation with updated personas",
      slug: tool.slug,
    });

    if (!result) {
      console.log(`  FAILED — skipping ${tool.name}`);
      continue;
    }

    // Update only the reviews column
    await db
      .update(schema.tools)
      .set({ reviews: result.reviews })
      .where(eq(schema.tools.slug, tool.slug));

    const ships = result.reviews.filter((r) => r.verdict === "ship").length;
    const skips = result.reviews.length - ships;
    console.log(`  Updated: ${ships} ship / ${skips} skip`);
    for (const r of result.reviews) {
      console.log(`    ${r.reviewerName}: ${r.verdict} — "${r.take.slice(0, 80)}..."`);
    }
    console.log("");
  }

  console.log("Done.");
  process.exit(0);
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
