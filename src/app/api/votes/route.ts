import { NextResponse } from "next/server";
import { db, schema } from "@/lib/db";
import { eq, and, sql } from "drizzle-orm";
import { auth } from "@/lib/auth";

async function ensureUser(nextAuthId: string, email?: string, name?: string) {
  const existing = await db
    .select()
    .from(schema.users)
    .where(eq(schema.users.nextAuthId, nextAuthId))
    .limit(1);
  if (existing.length > 0) return existing[0];

  // Create a new user record
  const [newUser] = await db
    .insert(schema.users)
    .values({ nextAuthId, email: email || "", name: name || "User" })
    .returning();
  return newUser;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const slug = searchParams.get("slug");

  if (!slug) {
    return NextResponse.json({ error: "slug is required" }, { status: 400 });
  }

  try {
    const tools = await db
      .select({ id: schema.tools.id })
      .from(schema.tools)
      .where(eq(schema.tools.slug, slug))
      .limit(1);

    if (tools.length === 0) {
      return NextResponse.json({ shipCount: 0, skipCount: 0, userVote: null });
    }

    const toolId = tools[0].id;

    // Get counts
    const counts = await db
      .select({
        verdict: schema.votes.verdict,
        count: sql<number>`count(*)::int`,
      })
      .from(schema.votes)
      .where(eq(schema.votes.toolId, toolId))
      .groupBy(schema.votes.verdict);

    const shipCount = counts.find((c) => c.verdict === "ship")?.count ?? 0;
    const skipCount = counts.find((c) => c.verdict === "skip")?.count ?? 0;

    // Get current user's vote
    let userVote: string | null = null;
    const session = await auth();
    if (session?.user?.id) {
      const users = await db
        .select({ id: schema.users.id })
        .from(schema.users)
        .where(eq(schema.users.nextAuthId, session.user.id))
        .limit(1);

      if (users.length > 0) {
        const existing = await db
          .select({ verdict: schema.votes.verdict })
          .from(schema.votes)
          .where(
            and(
              eq(schema.votes.toolId, toolId),
              eq(schema.votes.userId, users[0].id),
            ),
          )
          .limit(1);
        userVote = existing[0]?.verdict ?? null;
      }
    }

    return NextResponse.json({ shipCount, skipCount, userVote });
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { slug, verdict } = await request.json();
    if (!slug || !["ship", "skip"].includes(verdict)) {
      return NextResponse.json({ error: "slug and verdict (ship/skip) are required" }, { status: 400 });
    }

    // Find tool
    const tools = await db
      .select({ id: schema.tools.id })
      .from(schema.tools)
      .where(eq(schema.tools.slug, slug))
      .limit(1);
    if (tools.length === 0) {
      return NextResponse.json({ error: "Tool not found" }, { status: 404 });
    }

    // Find or create user
    const dbUser = await ensureUser(session.user.id, session.user.email || "", session.user.name || "");
    const dbUserId = dbUser.id;
    const toolId = tools[0].id;

    // Check for existing vote
    const existing = await db
      .select()
      .from(schema.votes)
      .where(
        and(
          eq(schema.votes.toolId, toolId),
          eq(schema.votes.userId, dbUserId),
        ),
      )
      .limit(1);

    if (existing.length > 0) {
      if (existing[0].verdict === verdict) {
        // Same vote — remove it (toggle off)
        await db
          .delete(schema.votes)
          .where(eq(schema.votes.id, existing[0].id));
      } else {
        // Different vote — update
        await db
          .update(schema.votes)
          .set({ verdict })
          .where(eq(schema.votes.id, existing[0].id));
      }
    } else {
      // New vote
      await db.insert(schema.votes).values({
        userId: dbUserId,
        toolId,
        verdict,
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
