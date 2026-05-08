import { auth } from "./auth";
import { db, schema } from "./db";
import { eq } from "drizzle-orm";

export async function getIsAdmin(): Promise<boolean> {
  try {
    const session = await auth();
    if (!session?.user?.email) return false;

    const [user] = await db
      .select({ role: schema.users.role })
      .from(schema.users)
      .where(eq(schema.users.email, session.user.email))
      .limit(1);

    return user?.role === "admin";
  } catch {
    return false;
  }
}
