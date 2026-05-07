import { db, schema } from "./index";
import { desc, eq, sql, count, gte, and, ilike } from "drizzle-orm";
import type { Tool, Review, Reviewer, NewsArticle, SentimentSource } from "../data";
import { getReviewScore } from "../data";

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
    score?: number;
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
    score: getReviewScore({ verdict: r.verdict, score: r.score }),
    take: r.take,
  }));
}

/** Get latest tools for homepage */
export async function getLatestTools(): Promise<Tool[]> {
  const all = await getTools();
  return all.slice(0, 45);
}

/** Get latest 12 tools for new homepage */
export async function getLatestToolsForNewHome(): Promise<Tool[]> {
  const all = await getTools();
  return all.slice(0, 12);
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
    aiType: row.aiType,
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

/** Get latest 6 news articles for new homepage */
export async function getLatestNewsForNewHome() {
  return getNewsArticles().then(articles => articles.slice(0, 6));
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

/** Get all users with their stats for admin */
export async function getUsers() {
  const users = await db
    .select({
      id: schema.users.id,
      name: schema.users.name,
      email: schema.users.email,
      avatar: schema.users.avatar,
      role: schema.users.role,
      status: schema.users.status,
      building: schema.users.building,
      createdAt: schema.users.createdAt,
      nextAuthId: schema.users.nextAuthId,
      clerkId: schema.users.clerkId,
    })
    .from(schema.users)
    .orderBy(desc(schema.users.createdAt));

  // Get comment counts for each user
  const commentCounts = await db
    .select({
      userId: schema.comments.userId,
      count: sql<number>`count(*)::int`,
    })
    .from(schema.comments)
    .groupBy(schema.comments.userId);

  // Get vote counts for each user
  const voteCounts = await db
    .select({
      userId: schema.votes.userId,
      count: sql<number>`count(*)::int`,
    })
    .from(schema.votes)
    .groupBy(schema.votes.userId);

  // Get favorite counts for each user
  const favoriteCounts = await db
    .select({
      userId: schema.userTools.userId,
      count: sql<number>`count(*)::int`,
    })
    .from(schema.userTools)
    .where(eq(schema.userTools.relationship, "favorite"))
    .groupBy(schema.userTools.userId);

  // Get tools for each user
  const userTools = await db
    .select({
      userId: schema.userTools.userId,
      toolName: schema.tools.name,
    })
    .from(schema.userTools)
    .innerJoin(schema.tools, eq(schema.userTools.toolId, schema.tools.id));

  // Create a map of user stats
  const commentMap = new Map(commentCounts.map(c => [c.userId, c.count]));
  const voteMap = new Map(voteCounts.map(v => [v.userId, v.count]));
  const favoriteMap = new Map(favoriteCounts.map(f => [f.userId, f.count]));
  const toolsMap = new Map<number, string[]>();
  userTools.forEach(ut => {
    if (!toolsMap.has(ut.userId)) {
      toolsMap.set(ut.userId, []);
    }
    toolsMap.get(ut.userId)!.push(ut.toolName);
  });

  return users.map(user => ({
    id: user.id.toString(),
    name: user.name,
    email: user.email || "",
    avatar: user.avatar || user.name,
    role: user.role as "user" | "admin" | "moderator",
    status: user.status as "active" | "banned" | "suspended",
    source: (user.nextAuthId ? "Google" : "Clerk") as "Google" | "GitHub",
    joinedAt: user.createdAt.toISOString().split('T')[0],
    lastActive: "Unknown", // We don't track this yet
    comments: commentMap.get(user.id) || 0,
    votes: voteMap.get(user.id) || 0,
    favorites: favoriteMap.get(user.id) || 0,
    tools: toolsMap.get(user.id) || [],
    building: user.building || "",
  }));
}

/** Insert a review vote (helpful/not_helpful) */
export async function insertReviewVote(vote: {
  toolSlug: string;
  reviewerId: string;
  vote: "helpful" | "not_helpful";
  userId?: number;
}) {
  return db.insert(schema.reviewVotes).values(vote);
}

/** Get vote counts for a specific review */
export async function getReviewVoteCounts(
  toolSlug: string,
  reviewerId: string
): Promise<{ helpful: number; not_helpful: number }> {
  const result = await db.execute(sql`
    SELECT
      count(*) FILTER (WHERE vote = 'helpful')::int as helpful,
      count(*) FILTER (WHERE vote = 'not_helpful')::int as not_helpful
    FROM review_votes
    WHERE tool_slug = ${toolSlug} AND reviewer_id = ${reviewerId}
  `);

  // @ts-ignore - Neon returns array with different structure
  const rows = Array.isArray(result) ? result : [result];
  const row = rows[0] || { helpful: 0, not_helpful: 0 };
  return {
    helpful: row.helpful || 0,
    not_helpful: row.not_helpful || 0,
  };
}

/** Get vote counts for all reviews of a tool */
export async function getAllReviewVoteCounts(
  toolSlug: string
): Promise<Record<string, { helpful: number; not_helpful: number }>> {
  const rows = await db.execute(sql`
    SELECT
      reviewer_id,
      vote,
      count(*)::int as count
    FROM review_votes
    WHERE tool_slug = ${toolSlug}
    GROUP BY reviewer_id, vote
  `);

  // @ts-ignore - Neon returns array with different structure
  const rowArray = Array.isArray(rows) ? rows : [rows];

  const result: Record<string, { helpful: number; not_helpful: number }> = {};
  for (const row of rowArray) {
    if (!result[row.reviewer_id]) result[row.reviewer_id] = { helpful: 0, not_helpful: 0 };
    if (row.vote === "helpful") result[row.reviewer_id].helpful = row.count;
    else result[row.reviewer_id].not_helpful = row.count;
  }
  return result;
}

/** Get analytics data for admin dashboard */
export async function getAnalyticsData() {
  // Get tool engagement stats
  const toolStatsResult = await db.execute(sql`
    SELECT
      COUNT(*)::int as total_tools,
      '0'::int as tools_last_30_days,
      '0'::int as tools_last_7_days
    FROM tools
  `);

  // Get user engagement stats
  const userStatsResult = await db.execute(sql`
    SELECT
      COUNT(*)::int as total_users,
      '0'::int as users_last_30_days,
      '0'::int as users_last_7_days
    FROM users
  `);

  // Get voting stats
  const voteStatsResult = await db.execute(sql`
    SELECT
      COUNT(*)::int as total_votes,
      COUNT(CASE WHEN vote = 'helpful' THEN 1 END)::int as helpful_votes,
      COUNT(CASE WHEN vote = 'not_helpful' THEN 1 END)::int as not_helpful_votes,
      '0'::int as votes_last_7_days
    FROM review_votes
  `);

  // Convert single results to objects
  const toolStats = Array.isArray(toolStatsResult) ? toolStatsResult[0] : toolStatsResult;
  const userStats = Array.isArray(userStatsResult) ? userStatsResult[0] : userStatsResult;
  const voteStats = Array.isArray(voteStatsResult) ? voteStatsResult[0] : voteStatsResult;

  // Get most voted tools
  const mostVotedToolsResult = await db.execute(sql`
    SELECT
      t.slug,
      t.name,
      COUNT(rv.id)::int as vote_count
    FROM tools t
    INNER JOIN review_votes rv ON t.slug = rv.tool_slug
    GROUP BY t.slug, t.name
    ORDER BY vote_count DESC
    LIMIT 10
  `);

  // Get top categories
  const topCategoriesResult = await db.execute(sql`
    SELECT
      category,
      COUNT(*)::int as tool_count,
      '0'::int as recent_count
    FROM tools
    GROUP BY category
    ORDER BY tool_count DESC
  `);

  // Get most helpful reviewers
  const mostHelpfulReviewersResult = await db.execute(sql`
    SELECT
      reviewer_id,
      COUNT(*)::int as total_reviews,
      AVG(CASE WHEN vote = 'helpful' THEN 1.0 ELSE 0.0 END)::numeric(10,2) as helpful_ratio
    FROM review_votes
    GROUP BY reviewer_id
    ORDER BY helpful_ratio DESC, total_reviews DESC
    LIMIT 10
  `);

  // Convert query results to arrays
  const mostVotedTools = Array.isArray(mostVotedToolsResult) ? mostVotedToolsResult : [mostVotedToolsResult];
  const topCategories = Array.isArray(topCategoriesResult) ? topCategoriesResult : [topCategoriesResult];
  const mostHelpfulReviewers = Array.isArray(mostHelpfulReviewersResult) ? mostHelpfulReviewersResult : [mostHelpfulReviewersResult];

  return {
    tools: toolStats,
    users: userStats,
    votes: voteStats,
    mostVotedTools: mostVotedTools || [],
    topCategories: topCategories || [],
    mostHelpfulReviewers: mostHelpfulReviewers || [],
  };
}

/** Get live hero slides from published configuration or fallback to latest tools */
export async function getLiveHeroSlides() {
  // Try to get published configuration
  const publishedConfigs = await db
    .select({
      id: schema.heroConfigurations.id,
      status: schema.heroConfigurations.status,
    })
    .from(schema.heroConfigurations)
    .where(eq(schema.heroConfigurations.status, 'published'))
    .orderBy(desc(schema.heroConfigurations.publishedAt))
    .limit(1);

  if (publishedConfigs.length > 0) {
    const configId = publishedConfigs[0].id;

    // Get hero items for this configuration
    const items = await db
      .select({
        itemType: schema.heroItems.itemType,
        itemSlug: schema.heroItems.itemSlug,
        position: schema.heroItems.position,
      })
      .from(schema.heroItems)
      .where(eq(schema.heroItems.configId, configId))
      .orderBy(schema.heroItems.position);

    if (items.length > 0) {
      // Build slides from configuration
      const slides = [];

      for (const item of items) {
        if (item.itemType === 'tool') {
          const tool = await getToolBySlug(item.itemSlug);
          if (tool) {
            const shipCount = tool.reviews.filter((r) => r.verdict === "ship").length;
            const topReview = tool.reviews[0];
            slides.push({
              type: "tool" as const,
              slug: tool.slug,
              name: tool.name,
              tagline: tool.tagline,
              summary: tool.summary,
              url: tool.url,
              category: tool.category,
              pricing: tool.pricing,
              verdict: shipCount > tool.reviews.length / 2 ? ("ship" as const) : ("skip" as const),
              shipCount,
              totalReviews: tool.reviews.length,
              iconUrl: getToolIcon(tool.url, 128),
              topQuote: topReview?.take ?? null,
              topReviewer: topReview?.reviewer.name ?? null,
            });
          }
        } else if (item.itemType === 'award') {
          const award = await getShippyAwardForTool(item.itemSlug);
          if (award) {
            const tool = await getToolBySlug(item.itemSlug);
            if (tool) {
              slides.push({
                type: "award" as const,
                slug: tool.slug,
                name: tool.name,
                tagline: tool.tagline,
                url: tool.url,
                weekStart: award.weekStart,
                year: award.year,
                displayTitle: award.displayTitle,
                panelistQuotes: award.panelistQuotes,
              });
            }
          }
        }
      }

      if (slides.length > 0) {
        return slides;
      }
    }
  }

  // Fallback: Get featured award + latest 5 tools
  const [featuredAward, latestTools] = await Promise.all([
    getFeaturedShippyAward(),
    getLatestTools(),
  ]);

  const heroTools = latestTools.slice(0, 5).map((t) => {
    const shipCount = t.reviews.filter((r) => r.verdict === "ship").length;
    const topReview = t.reviews[0];
    return {
      type: "tool" as const,
      slug: t.slug,
      name: t.name,
      tagline: t.tagline,
      summary: t.summary,
      url: t.url,
      category: t.category,
      pricing: t.pricing,
      verdict: shipCount > t.reviews.length / 2 ? ("ship" as const) : ("skip" as const),
      shipCount,
      totalReviews: t.reviews.length,
      iconUrl: getToolIcon(t.url, 128),
      topQuote: topReview?.take ?? null,
      topReviewer: topReview?.reviewer.name ?? null,
    };
  });

  // Add featured award as first slide if it exists
  return featuredAward
    ? [
        {
          type: "award" as const,
          slug: featuredAward.slug,
          name: featuredAward.name,
          tagline: featuredAward.tagline,
          url: featuredAward.url,
          weekStart: featuredAward.weekStart,
          year: featuredAward.year,
          displayTitle: featuredAward.displayTitle,
          panelistQuotes: featuredAward.panelistQuotes,
        },
        ...heroTools,
      ]
    : heroTools;
}

/** Get tools by their slugs */
export async function getToolsBySlugs(slugs: string[]): Promise<Tool[]> {
  if (slugs.length === 0) return [];

  const tools = await Promise.all(slugs.map(slug => getToolBySlug(slug)));
  return tools.filter((t): t is Tool => t !== null);
}

/** Get awards by their tool slugs */
export async function getAwardsBySlugs(slugs: string[]): Promise<{
  slug: string;
  name: string;
  tagline: string;
  category: string;
  url: string;
  weekStart: string;
  year: number;
  displayTitle: string | null;
  panelistQuotes: { reviewerName: string; quote: string }[];
}[]> {
  if (slugs.length === 0) return [];

  const results = [];

  for (const slug of slugs) {
    const tool = await getToolBySlug(slug);
    const award = await getShippyAwardForTool(slug);
    if (tool && award) {
      results.push({
        slug: tool.slug,
        name: tool.name,
        tagline: tool.tagline,
        category: tool.category,
        url: tool.url,
        weekStart: award.weekStart,
        year: award.year,
        displayTitle: award.displayTitle,
        panelistQuotes: award.panelistQuotes,
      });
    }
  }

  return results;
}

/** Get the currently published hero variant configuration */
export async function getPublishedHeroVariant(): Promise<string | null> {
  const publishedConfigs = await db
    .select({
      id: schema.heroConfigurations.id,
    })
    .from(schema.heroConfigurations)
    .where(eq(schema.heroConfigurations.status, 'published'))
    .orderBy(desc(schema.heroConfigurations.publishedAt))
    .limit(1);

  if (publishedConfigs.length === 0) {
    return null;
  }

  const configId = publishedConfigs[0].id;

  // Get variants for this configuration
  const variants = await db
    .select({
      variantType: schema.heroVariants.variantType,
      trafficPercentage: schema.heroVariants.trafficPercentage,
    })
    .from(schema.heroVariants)
    .where(eq(schema.heroVariants.configId, configId));

  if (variants.length === 0) {
    return null;
  }

  // For now, return the variant with highest traffic percentage
  // In the future, this could implement proper A/B testing distribution
  const sortedVariants = variants.sort((a, b) => b.trafficPercentage - a.trafficPercentage);
  return sortedVariants[0].variantType;
}

/** Get all tools with verdict stats for the verdicts page */
export async function getAllVerdicts() {
  const tools = await getTools();

  return tools.map((tool) => {
    const shipCount = tool.reviews.filter((r) => r.verdict === "ship").length;
    const skipCount = tool.reviews.filter((r) => r.verdict === "skip").length;
    const verdict = shipCount > skipCount ? "ship" : skipCount > shipCount ? "skip" : "split";
    const score = tool.reviews.length > 0
      ? Math.round(tool.reviews.reduce((sum, review) => sum + getReviewScore(review), 0) / tool.reviews.length)
      : 0;

    return {
      ...tool,
      verdict,
      shipCount,
      skipCount,
      score,
      totalReviews: tool.reviews.length,
      isUnanimous: shipCount === tool.reviews.length || skipCount === tool.reviews.length,
      isSplit: shipCount === skipCount,
    };
  });
}

/** Get verdict stats for the header */
export async function getVerdictStats() {
  const tools = await getAllVerdicts();
  const shipCount = tools.filter((t) => t.verdict === "ship").length;
  const skipCount = tools.filter((t) => t.verdict === "skip").length;
  const unanimousCount = tools.filter((t) => t.isUnanimous).length;
  const shipRate = tools.length > 0 ? Math.round((shipCount / tools.length) * 100) : 0;

  return {
    total: tools.length,
    shipped: shipCount,
    skipped: skipCount,
    shipRate,
    unanimous: unanimousCount,
  };
}

/** Get judge behavior stats for sidebar */
export async function getJudgeBehaviorStats() {
  const tools = await getTools();

  // Get judge info from static reviewers data
  const judgeStats = reviewers.map((judge) => {
    let shipCount = 0;
    let totalReviews = 0;

    tools.forEach((tool) => {
      const review = tool.reviews.find((r) => r.reviewer.id === judge.id);
      if (review) {
        totalReviews++;
        if (review.verdict === "ship") {
          shipCount++;
        }
      }
    });

    const shipRate = totalReviews > 0 ? Math.round((shipCount / totalReviews) * 100) : 0;

    return {
      id: judge.id,
      name: judge.name,
      role: judge.role,
      shipRate,
    };
  });

  return judgeStats;
}

/** Get category stats for sidebar */
export async function getCategoryStats() {
  const tools = await getAllVerdicts();
  const categoryMap = new Map<string, number>();

  tools.forEach((tool) => {
    const count = categoryMap.get(tool.category) || 0;
    categoryMap.set(tool.category, count + 1);
  });

  return Array.from(categoryMap.entries())
    .map(([category, count]) => ({ category, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 7);
}

/** Get most contested tools (3-1 or 2-2 splits) */
export async function getMostContested() {
  const tools = await getAllVerdicts();
  return tools
    .filter((t) => t.isSplit || (Math.abs(t.shipCount - t.skipCount) === 1 && t.totalReviews === 4))
    .sort((a, b) => {
      const aDiff = Math.abs(a.shipCount - a.skipCount);
      const bDiff = Math.abs(b.shipCount - b.skipCount);
      return aDiff - bDiff;
    })
    .slice(0, 4);
}

/** Find news articles that mention a tool by name */
export async function getRelatedNews(toolName: string): Promise<{ slug: string; title: string; date: string }[]> {
  const rows = await db
    .select({
      slug: schema.newsArticles.slug,
      title: schema.newsArticles.title,
      date: schema.newsArticles.date,
    })
    .from(schema.newsArticles)
    .where(ilike(schema.newsArticles.title, `%${toolName}%`))
    .orderBy(desc(schema.newsArticles.date))
    .limit(5);
  return rows;
}

/** Get tools in the same category for comparison page candidates */
export async function getCategoryNeighbors(category: string, excludeSlug: string, limit = 3): Promise<Tool[]> {
  const rows = await db
    .select()
    .from(schema.tools)
    .where(and(eq(schema.tools.category, category), sql`${schema.tools.slug} != ${excludeSlug}`))
    .orderBy(desc(schema.tools.createdAt))
    .limit(limit);
  return rows.map((row) => ({
    ...row,
    videoUrl: row.videoUrl ?? undefined,
    reviews: mapReviews(row.reviews),
    sentiment: (row.sentiment as SentimentSource[] | null) ?? undefined,
  }));
}
