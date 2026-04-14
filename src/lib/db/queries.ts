import { db, schema } from "./index";
import { desc, eq, sql, count, gte } from "drizzle-orm";
import type { Tool, Review, Reviewer, NewsArticle, SentimentSource } from "../data";

// Reviewers are static — they're the panel personas
import { reviewers, getReviewerAvatar, getToolIcon } from "../data";
export { reviewers, getReviewerAvatar, getToolIcon };

/** Map DB review JSON back to typed Review objects */
function mapReviews(raw: unknown): Review[] {
  const arr = raw as {
    reviewerId: string;
    reviewerName: string;
    reviewerRole: string;
    reviewerAvatar: string;
    verdict: "ship" | "skip";
    take: string;
  }[];
  return arr.map((r) => ({
    reviewer: {
      id: r.reviewerId,
      name: r.reviewerName,
      role: r.reviewerRole,
      avatar: r.reviewerAvatar,
      style: "",
    },
    verdict: r.verdict,
    take: r.take,
  }));
}

/** Get latest tools (5 for hero + 20 for list) */
export async function getLatestTools(): Promise<Tool[]> {
  const all = await getTools();
  return all.slice(0, 25);
}

/** Get all tools ordered by date */
export async function getTools(): Promise<Tool[]> {
  const rows = await db
    .select()
    .from(schema.tools)
    .orderBy(desc(schema.tools.date));
  return rows.map((row) => ({
    slug: row.slug,
    name: row.name,
    tagline: row.tagline,
    url: row.url,
    category: row.category,
    date: row.date,
    summary: row.summary,
    pricing: row.pricing,
    videoUrl: row.videoUrl ?? undefined,
    aiType: row.aiType,
    sentiment: (row.sentiment as SentimentSource[] | null) ?? undefined,
    reviews: mapReviews(row.reviews),
  }));
}

/** Get a single tool by slug */
export async function getToolBySlug(slug: string): Promise<Tool | null> {
  const rows = await db
    .select()
    .from(schema.tools)
    .where(eq(schema.tools.slug, slug))
    .limit(1);
  if (rows.length === 0) return null;
  const row = rows[0];
  return {
    slug: row.slug,
    name: row.name,
    tagline: row.tagline,
    url: row.url,
    category: row.category,
    date: row.date,
    summary: row.summary,
    pricing: row.pricing,
    videoUrl: row.videoUrl ?? undefined,
    sentiment: (row.sentiment as SentimentSource[] | null) ?? undefined,
    reviews: mapReviews(row.reviews),
  };
}

/** Get tools in the same category (excluding a given slug) */
export async function getRelatedTools(category: string, excludeSlug: string): Promise<Tool[]> {
  const rows = await db
    .select()
    .from(schema.tools)
    .where(eq(schema.tools.category, category))
    .orderBy(desc(schema.tools.date));
  return rows
    .filter((r) => r.slug !== excludeSlug)
    .map((row) => ({
      slug: row.slug,
      name: row.name,
      tagline: row.tagline,
      url: row.url,
      category: row.category,
      date: row.date,
      summary: row.summary,
      pricing: row.pricing,
      reviews: mapReviews(row.reviews),
    }));
}

/** Get all news articles ordered by date */
export async function getNewsArticles(): Promise<NewsArticle[]> {
  const rows = await db
    .select()
    .from(schema.newsArticles)
    .orderBy(desc(schema.newsArticles.date));
  return rows.map((row) => mapNewsRow(row));
}

/** Get a single news article by slug */
export async function getNewsArticleBySlug(slug: string): Promise<NewsArticle | null> {
  const rows = await db
    .select()
    .from(schema.newsArticles)
    .where(eq(schema.newsArticles.slug, slug))
    .limit(1);
  if (rows.length === 0) return null;
  return mapNewsRow(rows[0]);
}

function mapNewsRow(row: typeof schema.newsArticles.$inferSelect): NewsArticle {
  const takes = row.takes as {
    reviewerId: string;
    reviewerName: string;
    reviewerRole: string;
    reviewerAvatar: string;
    take: string;
  }[];
  return {
    slug: row.slug,
    title: row.title,
    source: row.source,
    sourceUrl: row.sourceUrl,
    tag: row.tag,
    date: row.date,
    time: "", // not stored in DB, display date instead
    summary: row.summary,
    body: row.body,
    takes: takes.map((t) => ({
      reviewer: {
        id: t.reviewerId,
        name: t.reviewerName,
        role: t.reviewerRole,
        avatar: t.reviewerAvatar,
        style: "",
      },
      take: t.take,
    })),
  };
}

/** Get admin stats from real DB data */
export async function getAdminStats() {
  const [toolCount] = await db.select({ count: count() }).from(schema.tools);
  const [articleCount] = await db.select({ count: count() }).from(schema.newsArticles);
  const [userCount] = await db.select({ count: count() }).from(schema.users);
  const [commentCount] = await db.select({ count: count() }).from(schema.comments);
  const [submissionCount] = await db.select({ count: count() }).from(schema.submissions);
  const [pendingCount] = await db
    .select({ count: count() })
    .from(schema.submissions)
    .where(eq(schema.submissions.status, "pending"));

  return {
    totalTools: toolCount.count,
    totalArticles: articleCount.count,
    totalUsers: userCount.count,
    totalComments: commentCount.count,
    totalSubmissions: submissionCount.count,
    pendingSubmissions: pendingCount.count,
  };
}

/** Get pending submissions for admin */
export async function getPendingSubmissions() {
  return db
    .select()
    .from(schema.submissions)
    .where(eq(schema.submissions.status, "pending"))
    .orderBy(desc(schema.submissions.createdAt))
    .limit(20);
}

/** Get recent comments for admin */
export async function getRecentComments() {
  return db
    .select()
    .from(schema.comments)
    .orderBy(desc(schema.comments.createdAt))
    .limit(20);
}

/** Get community vote counts for all tools, keyed by tool slug */
export async function getAllVoteCounts(): Promise<Record<string, { shipCount: number; skipCount: number }>> {
  const rows = await db
    .select({
      slug: schema.tools.slug,
      verdict: schema.votes.verdict,
      count: sql<number>`count(*)::int`,
    })
    .from(schema.votes)
    .innerJoin(schema.tools, eq(schema.votes.toolId, schema.tools.id))
    .groupBy(schema.tools.slug, schema.votes.verdict);

  const result: Record<string, { shipCount: number; skipCount: number }> = {};
  for (const row of rows) {
    if (!result[row.slug]) result[row.slug] = { shipCount: 0, skipCount: 0 };
    if (row.verdict === "ship") result[row.slug].shipCount = row.count;
    else result[row.slug].skipCount = row.count;
  }
  return result;
}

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

/** Get Shippy Award for a specific tool by slug */
export async function getShippyAwardForTool(slug: string): Promise<{
  id: number;
  weekStart: string;
  year: number;
  displayTitle: string | null;
  panelistQuotes: { reviewerName: string; quote: string }[];
  featured: boolean;
} | null> {
  const rows = await db
    .select({
      id: schema.shippyAwards.id,
      weekStart: schema.shippyAwards.weekStart,
      year: schema.shippyAwards.year,
      displayTitle: schema.shippyAwards.displayTitle,
      panelistQuotes: schema.shippyAwards.panelistQuotes,
      featured: schema.shippyAwards.featured,
    })
    .from(schema.shippyAwards)
    .innerJoin(schema.tools, eq(schema.shippyAwards.toolId, schema.tools.id))
    .where(eq(schema.tools.slug, slug))
    .limit(1);
  if (rows.length === 0) return null;
  return {
    ...rows[0],
    panelistQuotes: rows[0].panelistQuotes as { reviewerName: string; quote: string }[],
  };
}

/** Get featured (current week's) Shippy Award */
export async function getFeaturedShippyAward(): Promise<{
  slug: string;
  name: string;
  tagline: string;
  category: string;
  url: string;
  weekStart: string;
  year: number;
  displayTitle: string | null;
  panelistQuotes: { reviewerName: string; quote: string }[];
} | null> {
  const rows = await db
    .select({
      slug: schema.tools.slug,
      name: schema.tools.name,
      tagline: schema.tools.tagline,
      category: schema.tools.category,
      url: schema.tools.url,
      weekStart: schema.shippyAwards.weekStart,
      year: schema.shippyAwards.year,
      displayTitle: schema.shippyAwards.displayTitle,
      panelistQuotes: schema.shippyAwards.panelistQuotes,
    })
    .from(schema.shippyAwards)
    .innerJoin(schema.tools, eq(schema.shippyAwards.toolId, schema.tools.id))
    .where(eq(schema.shippyAwards.featured, true))
    .orderBy(desc(schema.shippyAwards.weekStart))
    .limit(1);
  if (rows.length === 0) return null;
  return {
    ...rows[0],
    panelistQuotes: rows[0].panelistQuotes as { reviewerName: string; quote: string }[],
  };
}

/** Get all Shippy Awards (for awards page) */
export async function getAllShippyAwards(): Promise<{
  slug: string;
  name: string;
  tagline: string;
  category: string;
  url: string;
  reviews: Review[];
  weekStart: string;
  year: number;
  displayTitle: string | null;
  panelistQuotes: { reviewerName: string; quote: string }[];
  featured: boolean;
}[]> {
  const rows = await db
    .select({
      slug: schema.tools.slug,
      name: schema.tools.name,
      tagline: schema.tools.tagline,
      category: schema.tools.category,
      url: schema.tools.url,
      reviews: schema.tools.reviews,
      weekStart: schema.shippyAwards.weekStart,
      year: schema.shippyAwards.year,
      displayTitle: schema.shippyAwards.displayTitle,
      panelistQuotes: schema.shippyAwards.panelistQuotes,
      featured: schema.shippyAwards.featured,
    })
    .from(schema.shippyAwards)
    .innerJoin(schema.tools, eq(schema.shippyAwards.toolId, schema.tools.id))
    .orderBy(desc(schema.shippyAwards.weekStart));
  return rows.map((row) => ({
    ...row,
    reviews: mapReviews(row.reviews),
    panelistQuotes: row.panelistQuotes as { reviewerName: string; quote: string }[],
  }));
}
