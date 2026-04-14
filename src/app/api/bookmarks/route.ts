import { NextResponse } from "next/server";
import { db, schema } from "@/lib/db";
import { eq, and } from "drizzle-orm";
import { auth } from "@clerk/nextjs/server";

export async function GET(request: Request) {
  const { userId } = await auth();
  console.log("Bookmarks GET - userId:", userId);

  if (!userId) {
    return NextResponse.json({ bookmarks: [] });
  }

  try {
    const users = await db
      .select({ id: schema.users.id })
      .from(schema.users)
      .where(eq(schema.users.clerkId, userId))
      .limit(1);

    console.log("Bookmarks GET - users found:", users.length);

    if (users.length === 0) {
      return NextResponse.json({ bookmarks: [] });
    }

    const userTools = await db
      .select({
        slug: schema.tools.slug,
        name: schema.tools.name,
        url: schema.tools.url,
        category: schema.tools.category,
      })
      .from(schema.userTools)
      .innerJoin(schema.tools, eq(schema.userTools.toolId, schema.tools.id))
      .where(
        and(
          eq(schema.userTools.userId, users[0].id),
          eq(schema.userTools.relationship, "bookmark"),
        )
      );

    console.log("Bookmarks GET - userTools:", userTools.length);
    return NextResponse.json({ bookmarks: userTools });
  } catch (error) {
    console.error("Bookmarks GET error:", error);
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { slug, relationship } = await request.json();
    if (!slug || !["bookmark", "watching", "favorite"].includes(relationship)) {
      return NextResponse.json({ error: "slug and relationship are required" }, { status: 400 });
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
    let users = await db
      .select()
      .from(schema.users)
      .where(eq(schema.users.clerkId, userId))
      .limit(1);
    if (users.length === 0) {
      const [newUser] = await db
        .insert(schema.users)
        .values({ clerkId: userId, name: "User" })
        .returning();
      users = [newUser];
    }

    const dbUserId = users[0].id;
    const toolId = tools[0].id;

    // Check for existing bookmark
    const existing = await db
      .select()
      .from(schema.userTools)
      .where(
        and(
          eq(schema.userTools.userId, dbUserId),
          eq(schema.userTools.toolId, toolId),
        ),
      )
      .limit(1);

    if (existing.length > 0) {
      // Remove bookmark
      await db
        .delete(schema.userTools)
        .where(eq(schema.userTools.id, existing[0].id));
    } else {
      // Add bookmark
      await db.insert(schema.userTools).values({
        userId: dbUserId,
        toolId,
        relationship: "bookmark",
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { slug } = await request.json();
    if (!slug) {
      return NextResponse.json({ error: "slug is required" }, { status: 400 });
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

    // Find user
    const users = await db
      .select({ id: schema.users.id })
      .from(schema.users)
      .where(eq(schema.users.clerkId, userId))
      .limit(1);

    if (users.length === 0) {
      return NextResponse.json({ success: true });
    }

    const toolId = tools[0].id;

    // Delete bookmark
    await db
      .delete(schema.userTools)
      .where(
        and(
          eq(schema.userTools.userId, users[0].id),
          eq(schema.userTools.toolId, toolId),
        ),
      );

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
