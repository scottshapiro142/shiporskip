import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getIsAdmin } from "@/lib/admin-auth";
import { db, schema } from "@/lib/db";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await getIsAdmin())) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  const videoId = Number(id);

  if (!Number.isInteger(videoId)) {
    return NextResponse.json({ error: "Invalid video id" }, { status: 400 });
  }

  const body = await request.json();
  const updates: Record<string, unknown> = {
    updatedAt: new Date(),
  };

  for (const key of [
    "type",
    "weekStart",
    "title",
    "script",
    "generationMode",
    "sourceAvatarId",
    "imageUrl",
    "voiceId",
    "prompt",
    "motionPrompt",
    "aspectRatio",
    "resolution",
    "status",
  ]) {
    if (key in body) {
      updates[key] = body[key] || null;
    }
  }

  const [video] = await db
    .update(schema.videos)
    .set(updates)
    .where(eq(schema.videos.id, videoId))
    .returning();

  if (!video) {
    return NextResponse.json({ error: "Video not found" }, { status: 404 });
  }

  return NextResponse.json({ video });
}
