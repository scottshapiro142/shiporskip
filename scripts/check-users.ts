import { neon } from "@neondatabase/serverless";
import { config } from "dotenv";

config({ path: ".env.local" });

const sql = neon(process.env.DATABASE_URL!);

async function checkUsers() {
  const result = await sql`SELECT email, role, next_auth_id FROM users`;
  console.table(result);
}

checkUsers().catch(console.error);
