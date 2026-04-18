import { config } from "dotenv";
import { resolve } from "path";
// Load environment variables from .env.local
config({ path: resolve(process.cwd(), ".env.local") });

import { neon } from "@neondatabase/serverless";

async function migrate() {
  console.log("Running database migrations...");

  try {
    const sql = neon(process.env.DATABASE_URL!);

    // Create the review_votes table
    await sql`
      CREATE TABLE IF NOT EXISTS "review_votes" (
        "id" serial PRIMARY KEY NOT NULL,
        "tool_slug" text NOT NULL,
        "reviewer_id" text NOT NULL,
        "vote" text NOT NULL,
        "user_id" integer,
        "created_at" timestamp DEFAULT now() NOT NULL,
        CONSTRAINT "review_votes_tool_slug_tools_slug_fk"
          FOREIGN KEY ("tool_slug")
          REFERENCES "public"."tools"("slug")
          ON DELETE no action ON UPDATE no action,
        CONSTRAINT "review_votes_user_id_users_id_fk"
          FOREIGN KEY ("user_id")
          REFERENCES "public"."users"("id")
          ON DELETE no action ON UPDATE no action
      );
    `;

    console.log("✅ Created review_votes table");
    console.log("Migration complete!");
  } catch (error) {
    console.error("Migration failed:", error);
    process.exit(1);
  }
}

migrate();
