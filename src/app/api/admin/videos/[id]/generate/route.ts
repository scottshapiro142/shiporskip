import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getIsAdmin } from "@/lib/admin-auth";
import { db, schema } from "@/lib/db";
import { addMotion, generateAvatarIvVideo, generateVideo, getVideoStatus } from "@/lib/video/heygen";

type GenerationMode = "legacy-avatar" | "avatar-iv" | "motion-avatar";

function asAspectRatio(value: string | null): "16:9" | "9:16" {
  return value === "9:16" ? "9:16" : "16:9";
}

function asResolution(value: string | null): "1080p" | "720p" {
  return value === "720p" ? "720p" : "1080p";
}

function mapHeyGenStatus(status: string) {
  if (status === "completed" || status === "failed") return status;
  return "generating";
}

export async function POST(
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

  const body = await request.json().catch(() => ({}));
  const action = body.action || "generate";

  const [video] = await db
    .select()
    .from(schema.videos)
    .where(eq(schema.videos.id, videoId))
    .limit(1);

  if (!video) {
    return NextResponse.json({ error: "Video not found" }, { status: 404 });
  }

  try {
    if (action === "refresh-status") {
      if (!video.heygenVideoId) {
        return NextResponse.json({ error: "Video has no HeyGen video id" }, { status: 400 });
      }

      const status = await getVideoStatus(video.heygenVideoId);
      const [updated] = await db
        .update(schema.videos)
        .set({
          status: mapHeyGenStatus(status.status),
          videoUrl: status.videoUrl || video.videoUrl,
          thumbnailUrl: status.thumbnailUrl || video.thumbnailUrl,
          duration: status.duration ? Math.round(status.duration) : video.duration,
          providerPayload: status.raw,
          updatedAt: new Date(),
        })
        .where(eq(schema.videos.id, video.id))
        .returning();

      return NextResponse.json({ video: updated });
    }

    const mode = (body.generationMode || video.generationMode) as GenerationMode;

    if (mode === "motion-avatar") {
      const sourceAvatarId = body.sourceAvatarId || video.sourceAvatarId;
      if (!sourceAvatarId) {
        return NextResponse.json(
          { error: "sourceAvatarId is required to add motion" },
          { status: 400 }
        );
      }

      const motion = await addMotion({
        id: sourceAvatarId,
        prompt: body.motionPrompt || video.motionPrompt || undefined,
        motionType: body.motionType || "consistent",
      });

      const [updated] = await db
        .update(schema.videos)
        .set({
          generationMode: mode,
          sourceAvatarId,
          motionAvatarId: motion.id,
          status: "pending",
          providerPayload: motion.raw,
          updatedAt: new Date(),
        })
        .where(eq(schema.videos.id, video.id))
        .returning();

      return NextResponse.json({ video: updated, motionAvatarId: motion.id });
    }

    const result =
      mode === "avatar-iv"
        ? await generateAvatarIvVideo({
            title: video.title,
            avatarId: body.sourceAvatarId || video.sourceAvatarId || undefined,
            imageUrl: body.imageUrl || video.imageUrl || undefined,
            script: video.script,
            voiceId: body.voiceId || video.voiceId || undefined,
            motionPrompt: body.motionPrompt || video.motionPrompt || undefined,
            aspectRatio: asAspectRatio(body.aspectRatio || video.aspectRatio),
            resolution: asResolution(body.resolution || video.resolution),
          })
        : await generateVideo(video.script, video.title);

    const [updated] = await db
      .update(schema.videos)
      .set({
        generationMode: mode,
        heygenVideoId: result.videoId,
        status: mapHeyGenStatus(result.status),
        providerPayload: result.raw || null,
        updatedAt: new Date(),
      })
      .where(eq(schema.videos.id, video.id))
      .returning();

    return NextResponse.json({ video: updated });
  } catch (error) {
    console.error("[admin/videos/generate] Error:", error);
    await db
      .update(schema.videos)
      .set({
        status: "failed",
        providerPayload: { error: String(error) },
        updatedAt: new Date(),
      })
      .where(eq(schema.videos.id, video.id));

    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
