/**
 * Discovery Pipeline Runner
 * Scans all sources, deduplicates against existing DB, and saves new discoveries.
 */

import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { submissions } from "../../src/lib/db/schema";
import {
  discoverFromGitHub,
  discoverFromHackerNews,
  discoverFromTwitter,
  discoverFromProductHunt,
  type DiscoveredTool,
} from "./sources";

const DATABASE_URL = process.env.DATABASE_URL!;
const sqlClient = neon(DATABASE_URL);
const db = drizzle(sqlClient);

async function getExistingUrls(): Promise<Set<string>> {
  const tools = await sqlClient`SELECT url FROM tools`;
  const subs = await sqlClient`SELECT url FROM submissions`;
  const urls = new Set<string>();
  for (const row of [...tools, ...subs]) {
    urls.add((row.url as string).replace(/\/$/, "").toLowerCase());
  }
  return urls;
}

async function run() {
  console.log("=== AI Tool Discovery Pipeline ===\n");

  // Discover from all sources in parallel
  const [github, hn, twitter, ph] = await Promise.allSettled([
    discoverFromGitHub(),
    discoverFromHackerNews(),
    discoverFromTwitter(),
    discoverFromProductHunt(),
  ]);

  const allTools: DiscoveredTool[] = [];

  if (github.status === "fulfilled") {
    console.log(`GitHub: found ${github.value.length} tools`);
    allTools.push(...github.value);
  } else {
    console.log(`GitHub: failed — ${github.reason}`);
  }

  if (hn.status === "fulfilled") {
    console.log(`Hacker News: found ${hn.value.length} tools`);
    allTools.push(...hn.value);
  } else {
    console.log(`Hacker News: failed — ${hn.reason}`);
  }

  if (twitter.status === "fulfilled") {
    console.log(`X/Twitter: found ${twitter.value.length} tools`);
    allTools.push(...twitter.value);
  } else {
    console.log(`X/Twitter: failed — ${twitter.reason}`);
  }

  if (ph.status === "fulfilled") {
    console.log(`Product Hunt: found ${ph.value.length} tools`);
    allTools.push(...ph.value);
  } else {
    console.log(`Product Hunt: failed — ${ph.reason}`);
  }

  console.log(`\nTotal discovered: ${allTools.length}`);

  // Deduplicate against existing DB
  const existingUrls = await getExistingUrls();
  const newTools = allTools.filter(
    (t) => !existingUrls.has(t.url.replace(/\/$/, "").toLowerCase()),
  );

  // Also deduplicate within the batch
  const seen = new Map<string, DiscoveredTool>();
  for (const t of newTools) {
    const key = t.url.replace(/\/$/, "").toLowerCase();
    if (!seen.has(key) || t.score > (seen.get(key)?.score || 0)) {
      seen.set(key, t);
    }
  }
  const unique = Array.from(seen.values());

  console.log(`After dedup: ${unique.length} new tools\n`);

  if (unique.length === 0) {
    console.log("No new tools found.");
    return;
  }

  // Sort by score (highest buzz first)
  unique.sort((a, b) => b.score - a.score);

  // Save as submissions for review
  let saved = 0;
  for (const tool of unique) {
    try {
      await db.insert(submissions).values({
        name: tool.name,
        url: tool.url,
        category: tool.source,
        reason: `Auto-discovered from ${tool.source} (score: ${tool.score}/100). ${tool.description}`,
        email: null,
        status: "pending",
        votes: tool.score,
      });
      saved++;
      console.log(
        `  ✓ [${tool.source}] ${tool.name} (score: ${tool.score}) — ${tool.url}`,
      );
    } catch (err: any) {
      if (!err.message?.includes("duplicate")) {
        console.log(`  ✗ ${tool.name}: ${err.message?.slice(0, 60)}`);
      }
    }
  }

  console.log(`\nSaved ${saved} new tools as pending submissions.`);

  // Summary
  const totalResult = await sqlClient`SELECT COUNT(*) as count FROM tools`;
  const subsResult =
    await sqlClient`SELECT COUNT(*) as count FROM submissions WHERE status = 'pending'`;
  console.log(`\nDatabase: ${totalResult[0].count} reviewed tools, ${subsResult[0].count} pending submissions`);
}

run().catch(console.error);
