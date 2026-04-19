import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db, schema } from "@/lib/db";
import { eq } from "drizzle-orm";

export async function POST() {
  const session = await auth();

  if (!session?.user?.id || !session.user.email) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  try {
    // Check if user exists by next_auth_id
    const existing = await db
      .select()
      .from(schema.users)
      .where(eq(schema.users.nextAuthId, session.user.id))
      .limit(1);

    if (existing.length > 0) {
      // User already synced, nothing to do
      return NextResponse.json({ success: true });
    }

    // Check if user exists by email (might need sync)
    const byEmail = await db
      .select()
      .from(schema.users)
      .where(eq(schema.users.email, session.user.email))
      .limit(1);

    if (byEmail.length > 0) {
      // User exists but no next_auth_id or different one
      // Only update if next_auth_id is not already set
      const user = byEmail[0];
      if (!user.nextAuthId) {
        await db
          .update(schema.users)
          .set({ nextAuthId: session.user.id })
          .where(eq(schema.users.id, user.id));
      }
      // If next_auth_id is already set to a different value, keep it (don't overwrite)
    } else {
      // Create new user
      await db.insert(schema.users).values({
        email: session.user.email,
        name: session.user.name || "User",
        nextAuthId: session.user.id,
        role: "user",
      });
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Error syncing user:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
