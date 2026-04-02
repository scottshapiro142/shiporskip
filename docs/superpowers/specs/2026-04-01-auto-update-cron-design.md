# Auto-Updating News & Tools via Cron

## Overview

Add a Vercel Cron Job that runs every 4 hours to automatically discover, evaluate, and publish new AI news articles and tool listings. Content is discovered via web search and RSS feeds, filtered for newsworthiness by AI, and generated in the site's exact editorial format (4 reviewer personas, ship/skip verdicts, sentiment data).

## Architecture

```
Vercel Cron (every 4h, CRON_SECRET-protected)
  └─ POST /api/cron/update-content
       ├─ Phase 1: Discover — web search + RSS feeds for recent AI news/tools
       ├─ Phase 2: Filter — AI evaluates newsworthiness, deduplicates against DB
       └─ Phase 3: Generate & Insert — AI writes full entries, inserts to Neon
```

## Phase 1 — Discovery

### Web Search
- Use AI Gateway (`anthropic/claude-sonnet-4-6`) with `generateText` to identify recent notable AI/dev tool news from the last 24 hours
- Prompt focuses on: new product launches, major version releases, funding rounds for AI tools, significant policy/API changes

### RSS/API Feeds
- **Hacker News**: Algolia API (`http://hn.algolia.com/api/v1/search_by_date`) filtered for AI/ML keywords
- **Product Hunt**: Daily top AI/dev tool launches
- **TechCrunch AI**: RSS feed
- **The Verge AI**: RSS feed
- **Official blogs**: OpenAI, Anthropic, Google AI, Meta AI (RSS where available)

### Output
Array of raw candidates:
```typescript
interface Candidate {
  title: string
  url: string
  source: string
  snippet: string
  discoveredVia: "web-search" | "rss"
  type: "news" | "tool" | "unknown"
}
```

## Phase 2 — Filter & Deduplicate

### Inputs
- Raw candidates from Phase 1
- Recent DB entries (last 7 days of news articles + tools)

### Process
1. **Slug dedup**: Generate candidate slugs, skip any that already exist in DB
2. **AI semantic filter**: Pass candidates + recent entries to AI with instructions to:
   - Score newsworthiness (1-10). Only items scoring 7+ proceed.
   - Check semantic overlap with existing entries (e.g., "GPT-5 pricing update" is too close to existing "GPT-5 launch" article)
   - Classify each as `news`, `tool`, or `skip`
3. Use `Output.object()` with a Zod schema for structured filtering output

### Output
```typescript
interface FilteredCandidate {
  title: string
  url: string
  source: string
  snippet: string
  type: "news" | "tool"
  newsworthinessScore: number
  reasoning: string
}
```

## Phase 3 — Generate & Insert

For each approved candidate, generate the full data shape using AI Gateway.

### News Articles
AI generates all fields matching the `newsArticles` DB schema:
- `slug`: kebab-case from title
- `title`: headline (may be refined from source)
- `source`: publisher name (e.g., "OpenAI", "TechCrunch")
- `sourceUrl`: canonical URL
- `tag`: one of "Launch", "Product", "Model", "Infrastructure", "Policy", "Funding"
- `date`: ISO date string (YYYY-MM-DD)
- `summary`: 1-2 sentence summary
- `body`: 2-4 paragraph article body
- `takes`: array of 4 reviewer perspectives:
  - **The Builder** (builder / Developer Perspective)
  - **The Skeptic** (skeptic / Critical Analysis)
  - **The Creator** (creator / Creative Perspective)
  - **The Futurist** (futurist / Future Implications)

### Tools
AI generates all fields matching the `tools` DB schema:
- `slug`, `name`, `tagline`, `url`, `category`, `date`, `summary`, `pricing`
- `aiType`: one of "ai-native", "ai-integrated", "tool"
- `reviews`: array of 4 reviewer verdicts:
  - Each has `reviewerId`, `reviewerName`, `reviewerRole`, `reviewerAvatar`, `verdict` ("ship"|"skip"), `take`
- `sentiment`: array of platform sentiment objects:
  - Each has `platform`, `positive`, `negative`, `neutral`, `sampleSize`, `topMention`
  - AI estimates these based on available information (clearly labeled as AI-estimated)

### Structured Output
All generation uses `generateText` + `Output.object()` with Zod schemas that exactly match the DB insert types. This ensures type safety end-to-end.

### Database Insert
- Wrap all inserts in a single Drizzle transaction
- If any insert fails, the entire batch rolls back (no partial state)
- Return count of inserted news articles and tools

## API Route

**Endpoint**: `POST /api/cron/update-content`

**Authentication**: Vercel Cron sends `Authorization: Bearer <CRON_SECRET>`. The route verifies this header before proceeding.

**Response**:
```json
{
  "ok": true,
  "discovered": 12,
  "filtered": 3,
  "inserted": { "news": 2, "tools": 1 },
  "skipped": 9,
  "timestamp": "2026-04-01T08:00:00Z"
}
```

**Error handling**: Logs errors, returns 500 with error message. No partial inserts.

## Cron Configuration

In `vercel.json`:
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

Runs at: 00:00, 04:00, 08:00, 12:00, 16:00, 20:00 UTC daily.

## Environment Variables

| Variable | Purpose | Source |
|----------|---------|--------|
| `CRON_SECRET` | Protects cron endpoint | Vercel env vars |
| AI Gateway OIDC | Model access | Already provisioned via `vercel env pull` |
| `DATABASE_URL` | Neon Postgres | Already provisioned |

## Files to Create/Modify

| File | Action | Purpose |
|------|--------|---------|
| `src/app/api/cron/update-content/route.ts` | Create | Main cron handler — orchestrates 3 phases |
| `src/lib/cron/discover.ts` | Create | Web search + RSS feed fetching |
| `src/lib/cron/filter.ts` | Create | AI-powered filtering and deduplication |
| `src/lib/cron/generate.ts` | Create | AI content generation with structured output |
| `src/lib/cron/schemas.ts` | Create | Zod schemas for AI output validation |
| `src/lib/db/queries.ts` | Modify | Add `insertNewsArticle()`, `insertTool()`, `getRecentNews()`, `getRecentTools()` |
| `vercel.json` | Create/Modify | Add cron schedule |
| `package.json` | Modify | Add `ai`, `rss-parser` dependencies |

## Model Usage

- **Provider**: AI Gateway with `anthropic/claude-sonnet-4-6`
- **Estimated tokens per run**: ~10-20K input + ~5-10K output (depends on candidate count)
- **Cost**: Minimal at 6 runs/day with editorial filtering reducing most candidates to 0-3 items

## Constraints

- Max function execution time: 300s (Vercel default) — sufficient for the pipeline
- RSS feeds may be rate-limited; implement basic retry with backoff
- AI-generated sentiment data is estimated, not scraped — the site should ideally note this
