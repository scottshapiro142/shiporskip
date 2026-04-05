import { NextResponse } from "next/server";
import { db, schema } from "@/lib/db";
import { eq, and, desc, sql } from "drizzle-orm";
import { auth } from "@clerk/nextjs/server";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const slug = searchParams.get("slug");
  const type = searchParams.get("type"); // "tool" or "news"

  if (!slug || !type) {
    return NextResponse.json({ error: "slug and type are required" }, { status: 400 });
  }

  try {
    let rows;
    if (type === "tool") {
      // Find tool ID by slug
      const tools = await db
        .select({ id: schema.tools.id })
        .from(schema.tools)
        .where(eq(schema.tools.slug, slug))
        .limit(1);
      if (tools.length === 0) {
        return NextResponse.json({ comments: [] });
      }
      rows = await db
        .select({
          id: schema.comments.id,
          text: schema.comments.text,
          createdAt: schema.comments.createdAt,
          userName: schema.users.name,
          userAvatar: schema.users.avatar,
          verdict: schema.votes.verdict,
        })
        .from(schema.comments)
        .innerJoin(schema.users, eq(schema.comments.userId, schema.users.id))
        .leftJoin(
          schema.votes,
          and(
            eq(schema.votes.userId, schema.comments.userId),
            eq(schema.votes.toolId, tools[0].id),
          ),
        )
        .where(eq(schema.comments.toolId, tools[0].id))
        .orderBy(desc(schema.comments.createdAt))
        .limit(50);
    } else {
      rows = await db
        .select({
          id: schema.comments.id,
          text: schema.comments.text,
          createdAt: schema.comments.createdAt,
          userName: schema.users.name,
          userAvatar: schema.users.avatar,
        })
        .from(schema.comments)
        .innerJoin(schema.users, eq(schema.comments.userId, schema.users.id))
        .where(eq(schema.comments.articleSlug, slug))
        .orderBy(desc(schema.comments.createdAt))
        .limit(50);
    }

    return NextResponse.json({
      comments: rows.map((r) => ({
        id: String(r.id),
        user: r.userName,
        avatar: r.userAvatar || "",
        text: r.text,
        time: formatTimeAgo(r.createdAt),
        verdict: ("verdict" in r ? r.verdict : null) as string | null,
      })),
    });
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { slug, type, text } = await request.json();
    if (!slug || !type || !text?.trim()) {
      return NextResponse.json({ error: "slug, type, and text are required" }, { status: 400 });
    }

    // Find or create user record
    const dbUser = await ensureUser(userId);

    if (type === "tool") {
      const tools = await db
        .select({ id: schema.tools.id })
        .from(schema.tools)
        .where(eq(schema.tools.slug, slug))
        .limit(1);
      if (tools.length === 0) {
        return NextResponse.json({ error: "Tool not found" }, { status: 404 });
      }
      await db.insert(schema.comments).values({
        userId: dbUser.id,
        toolId: tools[0].id,
        text: text.trim(),
      });
    } else {
      await db.insert(schema.comments).values({
        userId: dbUser.id,
        articleSlug: slug,
        text: text.trim(),
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}

async function ensureUser(clerkId: string) {
  const existing = await db
    .select()
    .from(schema.users)
    .where(eq(schema.users.clerkId, clerkId))
    .limit(1);
  if (existing.length > 0) return existing[0];

  // Create a new user record — Clerk profile data will be updated via webhook later
  const [newUser] = await db
    .insert(schema.users)
    .values({ clerkId, name: "User" })
    .returning();
  return newUser;
}

function formatTimeAgo(date: Date): string {
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (seconds < 60) return "Just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}
