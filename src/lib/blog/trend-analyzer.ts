/**
 * Analyzes the week's reviews and news to identify blog-worthy angles.
 * Outputs editorial briefs that get sent to Arvow for full SEO article generation.
 */

import { generateText } from "ai";

interface WeekToolSummary {
  name: string;
  category: string;
  tagline: string;
  verdict: string;
  shipCount: number;
  skipCount: number;
  topTake: string;
}

interface WeekNewsSummary {
  title: string;
  tag: string;
  summary: string;
}

export interface BlogBrief {
  title: string;
  angle: string;
  outline: string;
  keywords: string[];
  toolsMentioned: string[];
}

/**
 * Analyze the week's content and generate 1-2 editorial briefs
 * for SEO blog posts that find connections and trends.
 */
export async function generateWeeklyBriefs(
  tools: WeekToolSummary[],
  news: WeekNewsSummary[],
  weekLabel: string
): Promise<BlogBrief[]> {
  const { text } = await generateText({
    model: "anthropic/claude-sonnet-4.6" as any,
    prompt: `You are the editorial strategist for Ship or Skip, an AI tool review site. Your job is to analyze this week's reviews and news, then propose 1-2 blog post ideas that find the CONNECTIONS and TRENDS — not just summarize individual reviews.

## Week of ${weekLabel}

## Tools reviewed (${tools.length}):
${tools.map((t) => `- ${t.name} (${t.category}): ${t.tagline} — ${t.verdict} (${t.shipCount}S/${t.skipCount}K). Top take: "${t.topTake}"`).join("\n")}

## News stories:
${news.map((n) => `- [${n.tag}] ${n.title}: ${n.summary}`).join("\n")}

## Your task:
Identify 1-2 blog post angles. Good angles:
- A thesis that connects 2+ tools ("Three tools this week all bet that fine-tuning replaces prompting")
- A category trend ("The IDE war just got a third front")
- A contrarian take backed by the panel's data ("Everyone shipped this week's darling — here's why the Skeptic is right to worry")
- A practical guide connecting reviews to real decisions ("If you're choosing an AI coding tool this week, here's what actually matters")

Bad angles (avoid):
- Simple roundups ("Here's what we reviewed this week")
- Single-tool deep dives (the review already does that)
- Generic AI hype ("AI is changing everything")

For each blog post, provide:
1. title — SEO-friendly, specific, under 70 chars
2. angle — one sentence explaining the thesis
3. outline — 4-6 section headings for a 2-5 minute read
4. keywords — 3-5 SEO target keywords
5. toolsMentioned — which tools from this week are referenced

Respond in JSON format:
[
  {
    "title": "...",
    "angle": "...",
    "outline": "Section 1\\nSection 2\\nSection 3\\n...",
    "keywords": ["keyword1", "keyword2"],
    "toolsMentioned": ["Tool Name 1", "Tool Name 2"]
  }
]

Return ONLY the JSON array, no markdown fencing.`,
  });

  try {
    const cleaned = text.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
    return JSON.parse(cleaned) as BlogBrief[];
  } catch {
    console.error("[trend-analyzer] Failed to parse briefs:", text);
    return [];
  }
}
