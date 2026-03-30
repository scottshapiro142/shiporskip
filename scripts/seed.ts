import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { tools, newsArticles as newsTable } from "../src/lib/db/schema";
import { sampleTools, newsArticles, reviewers } from "../src/lib/data";

const DATABASE_URL = process.env.DATABASE_URL!;
const sql = neon(DATABASE_URL);
const db = drizzle(sql);

async function seed() {
  console.log("Seeding tools...");

  for (const tool of sampleTools) {
    try {
      await db.insert(tools).values({
        slug: tool.slug,
        name: tool.name,
        tagline: tool.tagline,
        url: tool.url,
        category: tool.category,
        date: tool.date,
        summary: tool.summary,
        pricing: tool.pricing,
        sentiment: tool.sentiment || null,
        reviews: tool.reviews.map((r) => ({
          reviewerId: r.reviewer.id,
          reviewerName: r.reviewer.name,
          reviewerRole: r.reviewer.role,
          reviewerAvatar: r.reviewer.avatar,
          verdict: r.verdict,
          take: r.take,
        })),
      }).onConflictDoNothing();
      console.log(`  ✓ ${tool.name}`);
    } catch (err: any) {
      console.log(`  ✗ ${tool.name}: ${err.message?.slice(0, 80)}`);
    }
  }

  console.log("\nSeeding news articles...");

  for (const article of newsArticles) {
    try {
      await db.insert(newsTable).values({
        slug: article.slug,
        title: article.title,
        source: article.source,
        sourceUrl: article.sourceUrl,
        tag: article.tag,
        date: article.date,
        summary: article.summary,
        body: article.body,
        takes: article.takes.map((t) => ({
          reviewerId: t.reviewer.id,
          reviewerName: t.reviewer.name,
          reviewerRole: t.reviewer.role,
          reviewerAvatar: t.reviewer.avatar,
          take: t.take,
        })),
      }).onConflictDoNothing();
      console.log(`  ✓ ${article.title.slice(0, 60)}`);
    } catch (err: any) {
      console.log(`  ✗ ${article.title.slice(0, 40)}: ${err.message?.slice(0, 80)}`);
    }
  }

  console.log(`\nDone! Seeded ${sampleTools.length} tools and ${newsArticles.length} articles.`);
}

seed().catch(console.error);
