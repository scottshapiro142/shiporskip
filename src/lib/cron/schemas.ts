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
  score: z
    .number()
    .int()
    .min(0)
    .max(100)
    .describe("Reviewer score from 0-100. Must match verdict: 60-100 ship, 0-59 skip."),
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
