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
    // Check if user exists
    const existing = await db
      .select()
      .from(schema.users)
      .where(eq(schema.users.nextAuthId, session.user.id))
      .limit(1);

    if (existing.length === 0) {
      // Check if user exists by email
      const byEmail = await db
        .select()
        .from(schema.users)
        .where(eq(schema.users.email, session.user.email))
        .limit(1);

      if (byEmail.length > 0) {
        // Update existing user with nextAuthId
        await db
          .update(schema.users)
          .set({ nextAuthId: session.user.id })
          .where(eq(schema.users.email, session.user.email));
      } else {
        // Create new user
        await db.insert(schema.users).values({
          email: session.user.email,
          name: session.user.name || "User",
          nextAuthId: session.user.id,
          role: "user",
        });
      }
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Error syncing user:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
