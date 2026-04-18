import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db, schema } from "@/lib/db";
import { eq, or } from "drizzle-orm";

export async function GET() {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Not logged in", session: null });
  }

  try {
    const conditions = [eq(schema.users.nextAuthId, session.user.id)];

    if (session.user.email) {
      conditions.push(eq(schema.users.email, session.user.email));
    }

    const users = await db
      .select({ id: schema.users.id, email: schema.users.email, role: schema.users.role, nextAuthId: schema.users.nextAuthId })
      .from(schema.users)
      .where(or(...conditions))
      .limit(1);

    return NextResponse.json({
      sessionUserId: session.user.id,
      sessionEmail: session.user.email,
      dbUser: users[0] || null,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message, sessionUserId: session.user.id });
  }
}
