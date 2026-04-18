"use server";

import { auth } from "@/lib/auth";
import { db, schema } from "@/lib/db";
import { eq, or } from "drizzle-orm";

export async function isAdmin() {
  const session = await auth();
  if (!session?.user?.id || !session?.user?.email) return false;

  try {
    const users = await db
      .select({ role: schema.users.role })
      .from(schema.users)
      .where(
        or(
          eq(schema.users.nextAuthId, session.user.id),
          eq(schema.users.email, session.user.email)
        )
      )
      .limit(1);

    return users[0]?.role === "admin";
  } catch {
    return false;
  }
}
