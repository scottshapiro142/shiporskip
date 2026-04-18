import RSSParser from "rss-parser";
import { generateText, Output } from "ai";
import { z } from "zod";
import { candidateSchema, type Candidate } from "./schemas";

const rssParser = new RSSParser();

const RSS_FEEDS = [
  { name: "TechCrunch AI", url: "https://techcrunch.com/category/artificial-intelligence/feed/" },
  { name: "The Verge AI", url: "https://www.theverge.com/rss/ai-artificial-intelligence/index.xml" },
  { name: "Ars Technica AI", url: "https://feeds.arstechnica.com/arstechnica/technology-lab" },
];

const HN_API = "https://hn.algolia.com/api/v1/search_by_date";
const HN_KEYWORDS = ["AI", "LLM", "GPT", "Claude", "Gemini", "machine learning", "developer tools"];

/** Fetch candidates from RSS feeds */
async function fetchRSS(): Promise<Candidate[]> {
  const candidates: Candidate[] = [];

  for (const feed of RSS_FEEDS) {
    try {
      const parsed = await rssParser.parseURL(feed.url);
      const recent = (parsed.items || []).slice(0, 5);
      for (const item of recent) {
        if (!item.title || !item.link) continue;
        candidates.push({
          title: item.title,
          url: item.link,
          source: feed.name,
          snippet: item.contentSnippet?.slice(0, 200) || item.title,
          type: "news",
        });
      }
    } catch (err) {
      console.error(`[discover] RSS fetch failed for ${feed.name}:`, err);
    }
  }

  return candidates;
}

/** Fetch recent AI stories from Hacker News */
async function fetchHackerNews(): Promise<Candidate[]> {
  const candidates: Candidate[] = [];
  const query = HN_KEYWORDS.join(" OR ");
  const url = `${HN_API}?query=${encodeURIComponent(query)}&tags=story&numericFilters=points>50&hitsPerPage=10`;

  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HN API ${res.status}`);
    const data = await res.json();
    for (const hit of data.hits || []) {
      if (!hit.title || !hit.url) continue;
      candidates.push({
        title: hit.title,
        url: hit.url,
        source: "Hacker News",
        snippet: hit.title,
        type: "news",
      });
    }
  } catch (err) {
    console.error("[discover] HN fetch failed:", err);
  }

  return candidates;
}

/** Use AI to discover recent AI tool launches and news via web search knowledge */
async function discoverWithAI(): Promise<Candidate[]> {
  const today = new Date().toISOString().split("T")[0];

  const { experimental_output } = await generateText({
    model: "anthropic/claude-sonnet-4.6" as any,
    prompt: `You are a tech journalist covering AI and developer tools. List the most notable AI product launches, tool releases, and major updates from the last 24 hours (today is ${today}).

For each item, provide the title, URL, source/company, a brief snippet, and whether it's "news" (an event/announcement) or "tool" (a new or updated product people can use).

Focus on: new AI models, developer tools, major version releases, significant funding rounds, and notable API/platform changes. Skip minor updates, opinion pieces, and tutorials.

Return 5-10 items maximum — only genuinely notable ones.`,
    experimental_output: Output.object({
      schema: z.object({
        candidates: z.array(candidateSchema),
      }),
    }),
  });

  return experimental_output?.candidates ?? [];
}

/** Run all discovery sources and merge candidates */
export async function discoverCandidates(): Promise<Candidate[]> {
  const [rss, hn, ai] = await Promise.all([
    fetchRSS(),
    fetchHackerNews(),
    discoverWithAI(),
  ]);

  // Deduplicate by URL
  const seen = new Set<string>();
  const all: Candidate[] = [];
  for (const c of [...ai, ...rss, ...hn]) {
    const normalized = c.url.replace(/\/$/, "").toLowerCase();
    if (!seen.has(normalized)) {
      seen.add(normalized);
      all.push(c);
    }
  }

  console.log(`[discover] Found ${all.length} unique candidates (RSS: ${rss.length}, HN: ${hn.length}, AI: ${ai.length})`);
  return all;
}

/** Fetch Hacker News comments for a URL and analyze sentiment */
export async function getHNSentiment(toolUrl: string): Promise<{
  positive: number;
  negative: number;
  neutral: number;
  sampleSize: number;
  topMention: string;
} | null> {
  try {
    // Search HN for discussions about this tool
    const domain = new URL(toolUrl).hostname;
    const searchUrl = `https://hn.algolia.com/api/v1/search?query=${encodeURIComponent(domain)}&tags=comment,story&restrictSearchableAttributes=url`;

    const res = await fetch(searchUrl);
    if (!res.ok) throw new Error(`HN Search API ${res.status}`);
    const data = await res.json();

    if (!data.hits || data.hits.length === 0) {
      console.log(`[sentiment] No HN discussions found for ${domain}`);
      return null;
    }

    // Get unique story IDs that have comments
    const storyIds = [...new Set(data.hits.map((h: any) => h.objectID).slice(0, 5))];

    // Fetch comments for these stories
    const comments: string[] = [];
    for (const storyId of storyIds) {
      const itemUrl = `https://hn.algolia.com/api/v1/items/${storyId}`;
      const itemRes = await fetch(itemUrl);
      if (!itemRes.ok) continue;
      const itemData = await itemRes.json();

      // Extract comment text recursively
      const extractComments = (children: any[]) => {
        for (const child of children) {
          if (child.text && child.text.length > 20) {
            comments.push(child.text);
          }
          if (child.children) {
            extractComments(child.children);
          }
        }
      };

      if (itemData.children) {
        extractComments(itemData.children);
      }
    }

    if (comments.length === 0) {
      console.log(`[sentiment] No HN comments found for ${domain}`);
      return null;
    }

    // Use Claude to analyze sentiment
    const { text } = await generateText({
      model: "anthropic/claude-sonnet-4.6" as any,
      prompt: `Analyze the sentiment of these ${comments.length} Hacker News comments about ${domain}.
Comments:
${comments.slice(0, 20).map((c, i) => `${i + 1}. ${c.slice(0, 300)}`).join("\n")}

Respond ONLY with a JSON object:
{
  "positive": <percentage>,
  "negative": <percentage>,
  "neutral": <percentage>,
  "sampleSize": ${comments.length},
  "topMention": "<most interesting or representative quote from comments, under 100 chars>"
}

Positive = enthusiastic, praising, recommending.
Negative = critical, warning, dismissing.
Neutral = factual, questioning, mixed.
Ensure positive + negative + neutral = 100.`,
    });

    const sentiment = JSON.parse(text);
    console.log(`[sentiment] HN sentiment for ${domain}:`, sentiment);

    return sentiment;
  } catch (err) {
    console.error(`[sentiment] Failed to get HN sentiment for ${toolUrl}:`, err);
    return null;
  }
}
