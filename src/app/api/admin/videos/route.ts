import { NextResponse } from "next/server";
import { desc } from "drizzle-orm";
import { getIsAdmin } from "@/lib/admin-auth";
import { db, schema } from "@/lib/db";

function getWeekStart(): string {
  const now = new Date();
  const day = now.getDay();
  const diff = now.getDate() - day + (day === 0 ? -6 : 1);
  const monday = new Date(now);
  monday.setDate(diff);
  return monday.toISOString().split("T")[0];
}

export async function GET() {
  if (!(await getIsAdmin())) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const videos = await db
    .select()
    .from(schema.videos)
    .orderBy(desc(schema.videos.createdAt));

  return NextResponse.json({ videos });
}

export async function POST(request: Request) {
  if (!(await getIsAdmin())) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const title = String(body.title || "").trim();
  const script = String(body.script || "").trim();

  if (!title || !script) {
    return NextResponse.json({ error: "title and script are required" }, { status: 400 });
  }

  const [video] = await db
    .insert(schema.videos)
    .values({
      type: body.type || "custom",
      weekStart: body.weekStart || getWeekStart(),
      title,
      script,
      provider: "heygen",
      generationMode: body.generationMode || "avatar-iv",
      sourceAvatarId: body.sourceAvatarId || null,
      imageUrl: body.imageUrl || null,
      voiceId: body.voiceId || null,
      prompt: body.prompt || null,
      motionPrompt: body.motionPrompt || null,
      aspectRatio: body.aspectRatio || "16:9",
      resolution: body.resolution || "1080p",
      status: "draft",
      providerPayload: null,
      updatedAt: new Date(),
    })
    .returning();

  return NextResponse.json({ video }, { status: 201 });
}
