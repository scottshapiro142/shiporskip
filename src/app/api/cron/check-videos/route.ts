import { NextResponse } from "next/server";
import { db, schema } from "@/lib/db";
import { eq } from "drizzle-orm";
import { getVideoStatus } from "@/lib/video/heygen";

export const maxDuration = 60;

export async function GET(request: Request) {
  const authHeader = request.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Find videos that are still generating
  const pending = await db
    .select()
    .from(schema.videos)
    .where(eq(schema.videos.status, "generating"));

  if (pending.length === 0) {
    return NextResponse.json({ message: "No pending videos" });
  }

  const results = [];

  for (const video of pending) {
    if (!video.heygenVideoId) continue;

    try {
      const status = await getVideoStatus(video.heygenVideoId);

      if (status.status === "completed" && status.videoUrl) {
        await db
          .update(schema.videos)
          .set({
            status: "completed",
            videoUrl: status.videoUrl,
            thumbnailUrl: status.thumbnailUrl || null,
            duration: status.duration ? Math.round(status.duration) : null,
          })
          .where(eq(schema.videos.id, video.id));

        results.push({ id: video.id, title: video.title, status: "completed", videoUrl: status.videoUrl });
      } else if (status.status === "failed") {
        await db
          .update(schema.videos)
          .set({ status: "failed" })
          .where(eq(schema.videos.id, video.id));

        results.push({ id: video.id, title: video.title, status: "failed" });
      } else {
        results.push({ id: video.id, title: video.title, status: "still processing" });
      }
    } catch (error) {
      console.error(`[check-videos] Error checking ${video.heygenVideoId}:`, error);
      results.push({ id: video.id, title: video.title, status: "error", error: String(error) });
    }
  }

  return NextResponse.json({ checked: results.length, results });
}
