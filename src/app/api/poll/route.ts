import { NextResponse } from "next/server";
import { db, schema } from "@/lib/db";
import { eq, or, sql } from "drizzle-orm";
import { auth } from "@/lib/auth";

/** Find user by session ID — handles both credentials (DB id) and OAuth (nextAuthId) */
async function findUser(sessionUserId: string) {
  const idAsInt = parseInt(sessionUserId, 10);
  const rows = await db
    .select({ id: schema.users.id })
    .from(schema.users)
    .where(
      or(
        eq(schema.users.nextAuthId, sessionUserId),
        ...(Number.isFinite(idAsInt) ? [eq(schema.users.id, idAsInt)] : [])
      )
    )
    .limit(1);
  return rows[0] ?? null;
}

export async function GET() {
  const session = await auth();

  // Get vote counts
  const rows = await db
    .select({
      choice: schema.pollVotes.choice,
      count: sql<number>`count(*)::int`,
    })
    .from(schema.pollVotes)
    .groupBy(schema.pollVotes.choice);

  const counts: Record<string, number> = {};
  for (const r of rows) counts[r.choice] = r.count;

  // Check if current user has voted
  let userChoice: string | null = null;
  if (session?.user?.id) {
    const user = await findUser(session.user.id);
    if (user) {
      const existing = await db
        .select({ choice: schema.pollVotes.choice })
        .from(schema.pollVotes)
        .where(eq(schema.pollVotes.userId, user.id))
        .limit(1);
      if (existing.length > 0) userChoice = existing[0].choice;
    }
  }

  return NextResponse.json({ counts, userChoice });
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { choice } = await request.json();
  if (!choice) {
    return NextResponse.json({ error: "choice is required" }, { status: 400 });
  }

  // Find user
  const user = await findUser(session.user.id);
  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  // Check if already voted
  const existing = await db
    .select({ id: schema.pollVotes.id })
    .from(schema.pollVotes)
    .where(eq(schema.pollVotes.userId, user.id))
    .limit(1);

  if (existing.length > 0) {
    return NextResponse.json({ error: "Already voted" }, { status: 409 });
  }

  await db.insert(schema.pollVotes).values({
    userId: user.id,
    choice,
  });

  return NextResponse.json({ success: true });
}
