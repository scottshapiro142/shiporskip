import { pgTable, text, timestamp, integer, boolean, jsonb, serial, uniqueIndex } from "drizzle-orm/pg-core";

// Hero schema exports
export * from './schema/hero';

export const tools = pgTable("tools", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  tagline: text("tagline").notNull(),
  url: text("url").notNull(),
  category: text("category").notNull(),
  date: text("date").notNull(),
  summary: text("summary").notNull(),
  pricing: text("pricing").notNull(),
  videoUrl: text("video_url"),
  aiType: text("ai_type").notNull().default("tool"), // 'ai-native', 'ai-integrated', 'tool'
  sentiment: jsonb("sentiment"),
  reviews: jsonb("reviews").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  clerkId: text("clerk_id").unique(),
  nextAuthId: text("next_auth_id").unique(),
  name: text("name").notNull(),
  email: text("email"),
  password: text("password"),
  avatar: text("avatar"),
  role: text("role").notNull().default("user"),
  status: text("status").notNull().default("active"),
  building: text("building"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const userTools = pgTable("user_tools", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  toolId: integer("tool_id").references(() => tools.id).notNull(),
  relationship: text("relationship").notNull(), // 'uses', 'watching', 'favorite'
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const comments = pgTable("comments", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  toolId: integer("tool_id").references(() => tools.id),
  articleSlug: text("article_slug"),
  parentId: integer("parent_id"),
  text: text("text").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const votes = pgTable("votes", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  toolId: integer("tool_id").references(() => tools.id).notNull(),
  verdict: text("verdict").notNull(), // 'ship' or 'skip'
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const reviewVotes = pgTable("review_votes", {
  id: serial("id").primaryKey(),
  toolSlug: text("tool_slug").notNull().references(() => tools.slug),
  reviewerId: text("reviewer_id").notNull(), // 'builder', 'skeptic', 'creator', 'futurist'
  vote: text("vote").notNull(), // 'helpful' or 'not_helpful'
  userId: integer("user_id").references(() => users.id), // Optional, null for anonymous
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const pollVotes = pgTable("poll_votes", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  choice: text("choice").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const newsletterWaitlist = pgTable("newsletter_waitlist", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const blogPosts = pgTable("blog_posts", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  content: text("content").notNull(), // markdown
  contentHtml: text("content_html"), // HTML from Arvow
  metaDescription: text("meta_description"),
  focusKeyword: text("focus_keyword"),
  tags: jsonb("tags"), // string[]
  thumbnailUrl: text("thumbnail_url"),
  thumbnailAlt: text("thumbnail_alt"),
  arvowId: text("arvow_id"),
  weekStart: text("week_start"),
  status: text("status").notNull().default("published"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const videos = pgTable("videos", {
  id: serial("id").primaryKey(),
  type: text("type").notNull(), // 'best-tool', 'news-roundup', 'custom'
  weekStart: text("week_start").notNull(),
  title: text("title").notNull(),
  script: text("script").notNull(),
  provider: text("provider").notNull().default("heygen"),
  generationMode: text("generation_mode").notNull().default("legacy-avatar"), // legacy-avatar, avatar-iv, motion-avatar
  heygenVideoId: text("heygen_video_id"),
  motionAvatarId: text("motion_avatar_id"),
  sourceAvatarId: text("source_avatar_id"),
  imageUrl: text("image_url"),
  voiceId: text("voice_id"),
  prompt: text("prompt"),
  motionPrompt: text("motion_prompt"),
  aspectRatio: text("aspect_ratio").notNull().default("16:9"),
  resolution: text("resolution").notNull().default("1080p"),
  videoUrl: text("video_url"),
  thumbnailUrl: text("thumbnail_url"),
  duration: integer("duration"),
  status: text("status").notNull().default("draft"), // draft, pending, generating, completed, failed
  providerPayload: jsonb("provider_payload"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const submissions = pgTable("submissions", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  url: text("url").notNull(),
  category: text("category"),
  reason: text("reason"),
  email: text("email"),
  status: text("status").notNull().default("pending"), // 'pending', 'reviewed', 'dismissed'
  votes: integer("votes").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const newsArticles = pgTable("news_articles", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  source: text("source").notNull(),
  sourceUrl: text("source_url").notNull(),
  tag: text("tag").notNull(),
  date: text("date").notNull(),
  summary: text("summary").notNull(),
  body: text("body").notNull(),
  takes: jsonb("takes").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const shippyAwards = pgTable("shippy_awards", {
  id: serial("id").primaryKey(),
  weekStart: text("week_start").notNull(), // ISO date string for Monday of the award week
  year: integer("year").notNull(),
  toolId: integer("tool_id").references(() => tools.id).notNull(),
  displayTitle: text("display_title"), // Optional: "Week 12: Best AI Coding Assistant"
  panelistQuotes: jsonb("panelist_quotes").notNull(), // Array of { reviewerId, quote, reviewerName }
  featured: boolean("featured").notNull().default(true), // Show on homepage
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
