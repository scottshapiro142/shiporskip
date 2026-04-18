import { neon } from "@neondatabase/serverless";
import { config } from "dotenv";

config({ path: ".env.local" });

const sql = neon(process.env.DATABASE_URL!);

async function addPasswordColumn() {
  console.log("Adding password column to users table...");

  try {
    await sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS password text`;
    console.log("✅ Password column added successfully");
  } catch (error: any) {
    console.log("Note:", error.message);
  }
}

addPasswordColumn().catch(console.error);
