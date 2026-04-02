# Auto-Update Cron Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a Vercel Cron Job that runs every 4 hours to discover, filter, and publish new AI news articles and tool listings using web search, RSS feeds, and AI content generation.

**Architecture:** A single API route (`/api/cron/update-content`) orchestrates a 3-phase pipeline: discover candidates via web search + RSS, filter for newsworthiness with AI dedup against existing DB entries, then generate full editorial content (reviewer takes, verdicts, sentiment) using structured output and insert into Neon Postgres.

**Tech Stack:** Next.js 16 App Router, AI SDK v6 with AI Gateway (`anthropic/claude-sonnet-4.6`), Drizzle ORM, Neon Postgres, `rss-parser` for RSS feeds, Zod for structured output schemas.

---

## File Structure

| File | Action | Responsibility |
|------|--------|----------------|
| `src/lib/cron/schemas.ts` | Create | Zod schemas for AI structured output (candidates, filtered items, generated content) |
| `src/lib/cron/discover.ts` | Create | Fetch candidates from RSS feeds + web search |
| `src/lib/cron/filter.ts` | Create | AI-powered newsworthiness filtering + semantic dedup |
| `src/lib/cron/generate.ts` | Create | AI content generation for news articles and tools |
| `src/lib/db/queries.ts` | Modify | Add insert functions + recent-items queries |
| `src/app/api/cron/update-content/route.ts` | Create | Cron endpoint orchestrating the 3-phase pipeline |
| `vercel.json` | Create | Cron schedule configuration |
| `package.json` | Modify | Add `ai`, `@ai-sdk/gateway`, `rss-parser`, `zod` dependencies |

---

### Task 1: Install Dependencies

**Files:**
- Modify: `package.json`

- [ ] **Step 1: Install AI SDK, gateway, rss-parser, and zod**

```bash
cd /Users/scottshapiro/ship-or-skip && npm install ai @ai-sdk/gateway rss-parser zod
```

Expected: packages added to `package.json` dependencies, no errors.

- [ ] **Step 2: Verify installation**

```bash
cd /Users/scottshapiro/ship-or-skip && node -e "require('ai'); require('rss-parser'); require('zod'); console.log('OK')"
```

Expected: prints `OK`.

- [ ] **Step 3: Commit**

```bash
cd /Users/scottshapiro/ship-or-skip && git add package.json package-lock.json && git commit -m "feat: add ai sdk, rss-parser, zod dependencies for cron auto-update"
```

---

### Task 2: Zod Schemas for Structured Output

**Files:**
- Create: `src/lib/cron/schemas.ts`

- [ ] **Step 1: Create the schemas file**

Create `src/lib/cron/schemas.ts` with the following content:

```typescript
import { z } from "zod";

/** Raw candidate discovered from RSS or web search */
export const candidateSchema = z.object({
  title: z.string().describe("Headline of the news or tool"),
  url: z.string().url().describe("Canonical URL"),
  source: z.string().describe("Publisher or company name"),
  snippet: z.string().describe("1-2 sentence summary from the source"),
  type: z.enum(["news", "tool"]).describe("Whether this is a news article or a new tool"),
});

export type Candidate = z.infer<typeof candidateSchema>;

/** AI filter output for a single candidate */
export const filterResultSchema = z.object({
  title: z.string(),
  url: z.string(),
  source: z.string(),
  snippet: z.string(),
  type: z.enum(["news", "tool"]),
  newsworthinessScore: z.number().min(1).max(10).describe("1-10 score, only 7+ should be published"),
  reasoning: z.string().describe("Why this item is or isn't newsworthy"),
  slug: z.string().describe("URL-friendly slug, kebab-case"),
});

export type FilterResult = z.infer<typeof filterResultSchema>;

/** Reviewer take for news articles */
const newsTakeSchema = z.object({
  reviewerId: z.string(),
  reviewerName: z.string(),
  reviewerRole: z.string(),
  reviewerAvatar: z.string(),
  take: z.string().describe("2-3 sentence perspective on this news"),
});

/** Generated news article ready for DB insert */
export const generatedNewsSchema = z.object({
  slug: z.string(),
  title: z.string(),
  source: z.string(),
  sourceUrl: z.string(),
  tag: z.enum(["Launch", "Product", "Model", "Infrastructure", "Policy", "Funding"]),
  date: z.string().describe("YYYY-MM-DD format"),
  summary: z.string().describe("1-2 sentence summary"),
  body: z.string().describe("2-4 paragraph article body"),
  takes: z.array(newsTakeSchema).min(3).max(4),
});

export type GeneratedNews = z.infer<typeof generatedNewsSchema>;

/** Review verdict for tools */
const toolReviewSchema = z.object({
  reviewerId: z.string(),
  reviewerName: z.string(),
  reviewerRole: z.string(),
  reviewerAvatar: z.string(),
  verdict: z.enum(["ship", "skip"]),
  take: z.string().describe("2-3 sentence review"),
});

/** Sentiment data for tools */
const sentimentSchema = z.object({
  platform: z.string(),
  positive: z.number().min(0).max(100),
  negative: z.number().min(0).max(100),
  neutral: z.number().min(0).max(100),
  sampleSize: z.number(),
  topMention: z.string().describe("Most common positive or notable mention"),
});

/** Generated tool ready for DB insert */
export const generatedToolSchema = z.object({
  slug: z.string(),
  name: z.string(),
  tagline: z.string().describe("Short catchy description, under 80 chars"),
  url: z.string(),
  category: z.string().describe("e.g. Developer Tools, Audio & Voice, Design & Creative, Productivity, Research & Analysis"),
  date: z.string().describe("YYYY-MM-DD format"),
  summary: z.string().describe("2-3 sentence description of the tool"),
  pricing: z.string().describe("e.g. Free tier / $20/mo Pro"),
  aiType: z.enum(["ai-native", "ai-integrated", "tool"]),
  reviews: z.array(toolReviewSchema).min(3).max(4),
  sentiment: z.array(sentimentSchema).min(2).max(4),
});

export type GeneratedTool = z.infer<typeof generatedToolSchema>;
```

- [ ] **Step 2: Verify the file compiles**

```bash
cd /Users/scottshapiro/ship-or-skip && npx tsc --noEmit src/lib/cron/schemas.ts 2>&1 || echo "Check errors above"
```

Expected: no errors (or only unrelated project-level errors).

- [ ] **Step 3: Commit**

```bash
cd /Users/scottshapiro/ship-or-skip && git add src/lib/cron/schemas.ts && git commit -m "feat: add zod schemas for cron content generation"
```

---

### Task 3: Add Database Query Functions

**Files:**
- Modify: `src/lib/db/queries.ts`

- [ ] **Step 1: Add insert and recent-fetch functions to queries.ts**

Add these functions at the bottom of `src/lib/db/queries.ts`:

```typescript
import { gte } from "drizzle-orm";

/** Get news articles from the last N days (for dedup) */
export async function getRecentNewsArticles(days: number = 7): Promise<{ slug: string; title: string; date: string }[]> {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - days);
  const cutoffStr = cutoff.toISOString().split("T")[0];
  const rows = await db
    .select({ slug: schema.newsArticles.slug, title: schema.newsArticles.title, date: schema.newsArticles.date })
    .from(schema.newsArticles)
    .where(gte(schema.newsArticles.date, cutoffStr))
    .orderBy(desc(schema.newsArticles.date));
  return rows;
}

/** Get tools from the last N days (for dedup) */
export async function getRecentTools(days: number = 7): Promise<{ slug: string; name: string; date: string }[]> {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - days);
  const cutoffStr = cutoff.toISOString().split("T")[0];
  const rows = await db
    .select({ slug: schema.tools.slug, name: schema.tools.name, date: schema.tools.date })
    .from(schema.tools)
    .where(gte(schema.tools.date, cutoffStr))
    .orderBy(desc(schema.tools.date));
  return rows;
}

/** Get all existing slugs for dedup */
export async function getAllSlugs(): Promise<{ newsSlugs: string[]; toolSlugs: string[] }> {
  const newsRows = await db.select({ slug: schema.newsArticles.slug }).from(schema.newsArticles);
  const toolRows = await db.select({ slug: schema.tools.slug }).from(schema.tools);
  return {
    newsSlugs: newsRows.map((r) => r.slug),
    toolSlugs: toolRows.map((r) => r.slug),
  };
}

/** Insert a news article */
export async function insertNewsArticle(article: typeof schema.newsArticles.$inferInsert) {
  return db.insert(schema.newsArticles).values(article).onConflictDoNothing();
}

/** Insert a tool */
export async function insertTool(tool: typeof schema.tools.$inferInsert) {
  return db.insert(schema.tools).values(tool).onConflictDoNothing();
}
```

Also add `gte` to the existing import from `drizzle-orm` at the top of the file:

```typescript
import { desc, eq, sql, count, gte } from "drizzle-orm";
```

- [ ] **Step 2: Verify compilation**

```bash
cd /Users/scottshapiro/ship-or-skip && npx tsc --noEmit 2>&1 | head -20
```

Expected: no new errors.

- [ ] **Step 3: Commit**

```bash
cd /Users/scottshapiro/ship-or-skip && git add src/lib/db/queries.ts && git commit -m "feat: add insert and recent-fetch queries for cron pipeline"
```

---

### Task 4: Discovery Module (RSS + Web Search)

**Files:**
- Create: `src/lib/cron/discover.ts`

- [ ] **Step 1: Create the discovery module**

Create `src/lib/cron/discover.ts`:

```typescript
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
```

- [ ] **Step 2: Verify compilation**

```bash
cd /Users/scottshapiro/ship-or-skip && npx tsc --noEmit 2>&1 | head -20
```

Expected: no errors related to discover.ts.

- [ ] **Step 3: Commit**

```bash
cd /Users/scottshapiro/ship-or-skip && git add src/lib/cron/discover.ts && git commit -m "feat: add discovery module for RSS feeds, HN, and AI search"
```

---

### Task 5: Filter Module (AI Newsworthiness + Dedup)

**Files:**
- Create: `src/lib/cron/filter.ts`

- [ ] **Step 1: Create the filter module**

Create `src/lib/cron/filter.ts`:

```typescript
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
```

- [ ] **Step 2: Verify compilation**

```bash
cd /Users/scottshapiro/ship-or-skip && npx tsc --noEmit 2>&1 | head -20
```

- [ ] **Step 3: Commit**

```bash
cd /Users/scottshapiro/ship-or-skip && git add src/lib/cron/filter.ts && git commit -m "feat: add AI filter module with newsworthiness scoring and dedup"
```

---

### Task 6: Generate Module (AI Content Creation)

**Files:**
- Create: `src/lib/cron/generate.ts`

- [ ] **Step 1: Create the generate module**

Create `src/lib/cron/generate.ts`:

```typescript
import { generateText, Output } from "ai";
import { generatedNewsSchema, generatedToolSchema, type FilterResult, type GeneratedNews, type GeneratedTool } from "./schemas";
import { z } from "zod";

const REVIEWER_POOL = [
  { id: "builder", name: "The Builder", role: "Developer Perspective", avatar: "builder-dev-2026" },
  { id: "skeptic", name: "The Skeptic", role: "Reality Check", avatar: "skeptic-critic-2026" },
  { id: "creator", name: "The Creator", role: "Content & Design", avatar: "creator-artist-2026" },
  { id: "futurist", name: "The Futurist", role: "Big Picture", avatar: "futurist-vision-2026" },
];

const REVIEWER_CONTEXT = REVIEWER_POOL.map(
  (r) => `- ${r.name} (${r.id}): ${r.role}. Avatar: "${r.avatar}"`
).join("\n");

/** Generate a full news article from a filtered candidate */
export async function generateNewsArticle(candidate: FilterResult): Promise<GeneratedNews | null> {
  try {
    const { experimental_output } = await generateText({
      model: "anthropic/claude-sonnet-4.6" as any,
      prompt: `You are a tech journalist writing for "Ship or Skip", a site that covers AI tools and news with opinionated reviewer perspectives.

Write a news article about this:
- Title: ${candidate.title}
- Source: ${candidate.source}
- URL: ${candidate.url}
- Summary: ${candidate.snippet}

## Requirements:
- slug: "${candidate.slug}"
- title: Refine the headline to be clear and informative (under 80 chars)
- source: The company or publisher name
- sourceUrl: The canonical domain URL (e.g., "https://openai.com", not the article URL)
- tag: One of: Launch, Product, Model, Infrastructure, Policy, Funding
- date: Today's date in YYYY-MM-DD format (${new Date().toISOString().split("T")[0]})
- summary: 1-2 sentence summary
- body: 2-4 paragraphs covering what happened, why it matters, and key details. Informative, not hype.
- takes: 3-4 reviewer perspectives from these personas:
${REVIEWER_CONTEXT}
  Each take should be 2-3 sentences from that persona's unique angle. Use the exact reviewerId, reviewerName, reviewerRole, and reviewerAvatar values. Pick 3-4 of the 4 reviewers — not all are required.`,
      experimental_output: Output.object({ schema: generatedNewsSchema }),
    });

    return experimental_output ?? null;
  } catch (err) {
    console.error(`[generate] Failed to generate news article for "${candidate.title}":`, err);
    return null;
  }
}

/** Generate a full tool entry from a filtered candidate */
export async function generateToolEntry(candidate: FilterResult): Promise<GeneratedTool | null> {
  try {
    const { experimental_output } = await generateText({
      model: "anthropic/claude-sonnet-4.6" as any,
      prompt: `You are a tech reviewer writing for "Ship or Skip", a site where AI tools get reviewed by a panel of opinionated personas who vote "ship" (recommend) or "skip" (don't recommend).

Write a tool review for:
- Name: ${candidate.title}
- URL: ${candidate.url}
- Source: ${candidate.source}
- Summary: ${candidate.snippet}

## Requirements:
- slug: "${candidate.slug}"
- name: The tool's actual name
- tagline: Short catchy description (under 80 chars)
- url: The tool's homepage URL
- category: One of: Developer Tools, Audio & Voice, Design & Creative, Productivity, Research & Analysis, Communication, Marketing, Education, Finance, Healthcare
- date: Today's date in YYYY-MM-DD format (${new Date().toISOString().split("T")[0]})
- summary: 2-3 sentence description of what the tool does
- pricing: Pricing tiers (e.g., "Free tier / $20/mo Pro / $40/mo Business")
- aiType: "ai-native" (built around AI), "ai-integrated" (AI added to existing product), or "tool" (not primarily AI)
- reviews: 3-4 reviewer verdicts from these personas:
${REVIEWER_CONTEXT}
  Each reviewer gives a "ship" or "skip" verdict and a 2-3 sentence take explaining why. Use the exact reviewerId, reviewerName, reviewerRole, and reviewerAvatar values.
- sentiment: Estimated platform sentiment for 2-4 platforms (Reddit, Twitter/X, Hacker News, Product Hunt). positive + negative + neutral should roughly equal 100. sampleSize is an estimate. Note: this is AI-estimated, not scraped.`,
      experimental_output: Output.object({ schema: generatedToolSchema }),
    });

    return experimental_output ?? null;
  } catch (err) {
    console.error(`[generate] Failed to generate tool entry for "${candidate.title}":`, err);
    return null;
  }
}
```

- [ ] **Step 2: Verify compilation**

```bash
cd /Users/scottshapiro/ship-or-skip && npx tsc --noEmit 2>&1 | head -20
```

- [ ] **Step 3: Commit**

```bash
cd /Users/scottshapiro/ship-or-skip && git add src/lib/cron/generate.ts && git commit -m "feat: add AI content generation module for news and tools"
```

---

### Task 7: Cron API Route

**Files:**
- Create: `src/app/api/cron/update-content/route.ts`

- [ ] **Step 1: Create the cron route**

Create `src/app/api/cron/update-content/route.ts`:

```typescript
import { NextRequest, NextResponse } from "next/server";
import { discoverCandidates } from "@/lib/cron/discover";
import { filterCandidates } from "@/lib/cron/filter";
import { generateNewsArticle, generateToolEntry } from "@/lib/cron/generate";
import { insertNewsArticle, insertTool } from "@/lib/db/queries";

export const maxDuration = 300;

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

    // Phase 3: Generate & Insert
    console.log(`[cron] Phase 3: Generating content for ${approved.length} items...`);
    let newsInserted = 0;
    let toolsInserted = 0;

    for (const item of approved) {
      if (item.type === "news") {
        const article = await generateNewsArticle(item);
        if (article) {
          await insertNewsArticle(article);
          newsInserted++;
          console.log(`[cron] Inserted news: "${article.title}"`);
        }
      } else {
        const tool = await generateToolEntry(item);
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
          toolsInserted++;
          console.log(`[cron] Inserted tool: "${tool.name}"`);
        }
      }
    }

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
```

- [ ] **Step 2: Verify compilation**

```bash
cd /Users/scottshapiro/ship-or-skip && npx tsc --noEmit 2>&1 | head -20
```

- [ ] **Step 3: Commit**

```bash
cd /Users/scottshapiro/ship-or-skip && git add src/app/api/cron/update-content/route.ts && git commit -m "feat: add cron API route for auto-updating news and tools"
```

---

### Task 8: Vercel Cron Configuration

**Files:**
- Create: `vercel.json`

- [ ] **Step 1: Create vercel.json with cron schedule**

Create `vercel.json` at the project root:

```json
{
  "crons": [
    {
      "path": "/api/cron/update-content",
      "schedule": "0 */4 * * *"
    }
  ]
}
```

- [ ] **Step 2: Set up CRON_SECRET environment variable**

```bash
cd /Users/scottshapiro/ship-or-skip && npx vercel env add CRON_SECRET
```

When prompted, enter a random secret value (e.g., generate one with `openssl rand -hex 32`). Select all environments (Production, Preview, Development).

Then pull it locally:

```bash
cd /Users/scottshapiro/ship-or-skip && npx vercel env pull .env.local
```

- [ ] **Step 3: Commit**

```bash
cd /Users/scottshapiro/ship-or-skip && git add vercel.json && git commit -m "feat: add vercel cron config for 4-hourly content updates"
```

---

### Task 9: Local Smoke Test

- [ ] **Step 1: Start the dev server**

```bash
cd /Users/scottshapiro/ship-or-skip && npm run dev
```

- [ ] **Step 2: Test the cron endpoint locally**

In a separate terminal, call the endpoint with the CRON_SECRET from `.env.local`:

```bash
source /Users/scottshapiro/ship-or-skip/.env.local && curl -s -X POST http://localhost:3000/api/cron/update-content -H "Authorization: Bearer $CRON_SECRET" | jq .
```

Expected: JSON response with `ok: true`, showing discovered/filtered/inserted counts.

- [ ] **Step 3: Verify new items appear on the site**

Open `http://localhost:3000` and `http://localhost:3000/news` — any newly inserted items should appear at the top.

- [ ] **Step 4: Test auth rejection**

```bash
curl -s -X POST http://localhost:3000/api/cron/update-content -H "Authorization: Bearer wrong-secret" | jq .
```

Expected: `{ "error": "Unauthorized" }` with 401 status.

- [ ] **Step 5: Commit any fixes**

If any fixes were needed during testing, commit them:

```bash
cd /Users/scottshapiro/ship-or-skip && git add -A && git commit -m "fix: address issues found during cron smoke test"
```

---

### Task 10: Deploy and Verify

- [ ] **Step 1: Deploy to Vercel**

```bash
cd /Users/scottshapiro/ship-or-skip && npx vercel --prod
```

- [ ] **Step 2: Verify cron is registered**

Check the Vercel dashboard under Project > Settings > Cron Jobs. The `/api/cron/update-content` endpoint should appear with a `0 */4 * * *` schedule.

- [ ] **Step 3: Manually trigger the cron**

From the Vercel dashboard, use the "Run" button on the cron job to trigger it manually and check the function logs for output.

- [ ] **Step 4: Final commit**

```bash
cd /Users/scottshapiro/ship-or-skip && git add -A && git commit -m "feat: auto-update cron pipeline complete"
```
