import { generateText, Output } from "ai";
import { z } from "zod";
import { filterResultSchema, type Candidate, type FilterResult } from "./schemas";
import { getRecentNewsArticles, getRecentTools, getAllSlugs } from "../db/queries";

/** Filter candidates for newsworthiness and deduplicate against DB */
export async function filterCandidates(candidates: Candidate[]): Promise<FilterResult[]> {
  if (candidates.length === 0) return [];

  // Fetch existing items for dedup
  const [recentNews, recentTools, { newsSlugs, toolSlugs }] = await Promise.all([
    getRecentNewsArticles(7),
    getRecentTools(7),
    getAllSlugs(),
  ]);

  const allExistingSlugs = new Set([...newsSlugs, ...toolSlugs]);

  const existingContext = [
    ...recentNews.map((n) => `[NEWS] ${n.title} (${n.date})`),
    ...recentTools.map((t) => `[TOOL] ${t.name} (${t.date})`),
  ].join("\n");

  const { experimental_output } = await generateText({
    model: "anthropic/claude-sonnet-4.6" as any,
    prompt: `You are an editorial filter for an AI tools and news site called "Ship or Skip". Your job is to decide which candidates are newsworthy enough to publish.

## Existing recent content (last 7 days):
${existingContext || "(none)"}

## Candidates to evaluate:
${candidates.map((c, i) => `${i + 1}. [${c.type.toUpperCase()}] "${c.title}" — ${c.source}\n   URL: ${c.url}\n   ${c.snippet}`).join("\n\n")}

## Rules:
1. Score each candidate 1-10 for newsworthiness. Only items scoring 7+ should be published.
2. Skip items that are semantically similar to existing content (e.g., a follow-up article about something already covered).
3. Skip opinion pieces, tutorials, listicles, and minor updates.
4. Prefer: new product launches, major model releases, significant funding, platform changes, tool launches.
5. Generate a URL-friendly slug (kebab-case) for each item.
6. Classify each as "news" or "tool" — tools are products people can sign up for and use.

Return ALL candidates with their scores and reasoning, even if you'd skip them.`,
    experimental_output: Output.object({
      schema: z.object({
        results: z.array(filterResultSchema),
      }),
    }),
  });

  const results = experimental_output?.results ?? [];

  // Filter: score >= 7 and slug not already in DB
  const approved = results.filter((r) => {
    if (r.newsworthinessScore < 7) return false;
    if (allExistingSlugs.has(r.slug)) {
      console.log(`[filter] Skipping "${r.title}" — slug "${r.slug}" already exists`);
      return false;
    }
    return true;
  });

  console.log(`[filter] ${approved.length}/${candidates.length} candidates approved (${results.filter((r) => r.newsworthinessScore < 7).length} below threshold, ${results.filter((r) => allExistingSlugs.has(r.slug)).length} already exist)`);
  return approved;
}
