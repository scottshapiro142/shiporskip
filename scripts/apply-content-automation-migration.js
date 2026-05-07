const { neon } = require("@neondatabase/serverless");
require("dotenv").config({ path: ".env.local" });

const sql = neon(process.env.DATABASE_URL);

async function applyContentAutomationMigration() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not set");
  }

  await sql`
    CREATE TABLE IF NOT EXISTS "newsletter_waitlist" (
      "id" serial PRIMARY KEY NOT NULL,
      "email" text UNIQUE NOT NULL,
      "created_at" timestamp DEFAULT now() NOT NULL
    )
  `;
  console.log("✓ newsletter_waitlist ready");

  await sql`
    CREATE TABLE IF NOT EXISTS "blog_posts" (
      "id" serial PRIMARY KEY NOT NULL,
      "slug" text UNIQUE NOT NULL,
      "title" text NOT NULL,
      "content" text NOT NULL,
      "content_html" text,
      "meta_description" text,
      "focus_keyword" text,
      "tags" jsonb,
      "thumbnail_url" text,
      "thumbnail_alt" text,
      "arvow_id" text,
      "week_start" text,
      "status" text DEFAULT 'published' NOT NULL,
      "created_at" timestamp DEFAULT now() NOT NULL
    )
  `;
  console.log("✓ blog_posts ready");

  await sql`
    CREATE TABLE IF NOT EXISTS "videos" (
      "id" serial PRIMARY KEY NOT NULL,
      "type" text NOT NULL,
      "week_start" text NOT NULL,
      "title" text NOT NULL,
      "script" text NOT NULL,
      "provider" text DEFAULT 'heygen' NOT NULL,
      "generation_mode" text DEFAULT 'legacy-avatar' NOT NULL,
      "heygen_video_id" text,
      "motion_avatar_id" text,
      "source_avatar_id" text,
      "image_url" text,
      "voice_id" text,
      "prompt" text,
      "motion_prompt" text,
      "aspect_ratio" text DEFAULT '16:9' NOT NULL,
      "resolution" text DEFAULT '1080p' NOT NULL,
      "video_url" text,
      "thumbnail_url" text,
      "duration" integer,
      "status" text DEFAULT 'draft' NOT NULL,
      "provider_payload" jsonb,
      "created_at" timestamp DEFAULT now() NOT NULL,
      "updated_at" timestamp DEFAULT now() NOT NULL
    )
  `;
  console.log("✓ videos table ready");

  const columnStatements = [
    sql`ALTER TABLE "videos" ADD COLUMN IF NOT EXISTS "provider" text DEFAULT 'heygen' NOT NULL`,
    sql`ALTER TABLE "videos" ADD COLUMN IF NOT EXISTS "generation_mode" text DEFAULT 'legacy-avatar' NOT NULL`,
    sql`ALTER TABLE "videos" ADD COLUMN IF NOT EXISTS "motion_avatar_id" text`,
    sql`ALTER TABLE "videos" ADD COLUMN IF NOT EXISTS "source_avatar_id" text`,
    sql`ALTER TABLE "videos" ADD COLUMN IF NOT EXISTS "image_url" text`,
    sql`ALTER TABLE "videos" ADD COLUMN IF NOT EXISTS "voice_id" text`,
    sql`ALTER TABLE "videos" ADD COLUMN IF NOT EXISTS "prompt" text`,
    sql`ALTER TABLE "videos" ADD COLUMN IF NOT EXISTS "motion_prompt" text`,
    sql`ALTER TABLE "videos" ADD COLUMN IF NOT EXISTS "aspect_ratio" text DEFAULT '16:9' NOT NULL`,
    sql`ALTER TABLE "videos" ADD COLUMN IF NOT EXISTS "resolution" text DEFAULT '1080p' NOT NULL`,
    sql`ALTER TABLE "videos" ADD COLUMN IF NOT EXISTS "provider_payload" jsonb`,
    sql`ALTER TABLE "videos" ADD COLUMN IF NOT EXISTS "updated_at" timestamp DEFAULT now() NOT NULL`,
  ];

  for (const statement of columnStatements) {
    await statement;
  }
  console.log("✓ videos columns ready");

  console.log("\nContent automation migration completed.");
}

applyContentAutomationMigration().catch((error) => {
  console.error("Migration failed:", error);
  process.exit(1);
});
