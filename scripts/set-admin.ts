import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { users } from "../src/lib/db/schema";
import { config } from "dotenv";
import { eq } from "drizzle-orm";

// Load environment variables
config({ path: ".env.local" });

const DATABASE_URL = process.env.DATABASE_URL!;
const sql = neon(DATABASE_URL);
const db = drizzle(sql);

async function setAdmin(email: string) {
  const result = await db
    .update(users)
    .set({ role: "admin" })
    .where(eq(users.email, email))
    .returning();

  if (result.length === 0) {
    console.log(`❌ User with email "${email}" not found`);
    console.log("Available users:");
    const allUsers = await db.select().from(users);
    allUsers.forEach(u => console.log(`  - ${u.email} (${u.role})`));
  } else {
    console.log(`✅ Set "${email}" as admin`);
  }
}

const email = process.argv[2];
if (!email) {
  console.log("Usage: npx tsx scripts/set-admin.ts <email>");
  process.exit(1);
}

setAdmin(email).catch(console.error);
