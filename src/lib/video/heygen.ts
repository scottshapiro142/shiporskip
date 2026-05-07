/**
 * HeyGen API client for generating avatar videos.
 *
 * Flow:
 * 1. Create video via POST /v3/video-agents (prompt-based) or POST /v2/video/generate (script-based)
 * 2. Poll GET /v1/video_status.get?video_id=... until completed
 * 3. Download the video URL
 */

const HEYGEN_API_KEY = process.env.HEYGEN_API_KEY!;
const HEYGEN_AVATAR_ID = process.env.HEYGEN_AVATAR_ID!;
const HEYGEN_VOICE_ID = process.env.HEYGEN_VOICE_ID;

interface VideoResult {
  videoId: string;
  status: "pending" | "processing" | "waiting" | "completed" | "failed";
  videoUrl?: string;
  thumbnailUrl?: string;
  duration?: number;
  raw?: unknown;
}

interface AvatarIvVideoInput {
  title?: string;
  avatarId?: string;
  imageUrl?: string;
  imageAssetId?: string;
  script: string;
  voiceId?: string;
  motionPrompt?: string;
  aspectRatio?: "16:9" | "9:16";
  resolution?: "1080p" | "720p";
  expressiveness?: "low" | "medium" | "high";
}

interface MotionInput {
  id: string;
  prompt?: string;
  motionType?: "expressive" | "consistent" | "consistent_gen_3" | "hailuo_2" | "veo2" | "seedance_lite" | "kling";
}

/** Generate a video using HeyGen's v2 API with explicit avatar + script */
export async function generateVideo(script: string, title?: string): Promise<VideoResult> {
  // Use v2 API for more control over avatar and script
  const res = await fetch("https://api.heygen.com/v2/video/generate", {
    method: "POST",
    headers: {
      "X-Api-Key": HEYGEN_API_KEY,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      title: title || "Ship or Skip Weekly",
      video_inputs: [
        {
          character: {
            type: "avatar",
            avatar_id: HEYGEN_AVATAR_ID,
            avatar_style: "normal",
          },
          voice: {
            type: "text",
            input_text: script,
          },
        },
      ],
      dimension: {
        width: 1920,
        height: 1080,
      },
    }),
  });

  if (!res.ok) {
    const error = await res.text();
    throw new Error(`HeyGen video generation failed: ${res.status} ${error}`);
  }

  const data = await res.json();
  const videoId = data.data?.video_id;

  if (!videoId) {
    throw new Error(`HeyGen response missing video_id: ${JSON.stringify(data)}`);
  }

  return {
    videoId,
    status: "pending",
  };
}

/** Check the status of a video generation job */
export async function getVideoStatus(videoId: string): Promise<VideoResult> {
  const res = await fetch(
    `https://api.heygen.com/v1/video_status.get?video_id=${videoId}`,
    {
      headers: {
        "X-Api-Key": HEYGEN_API_KEY,
      },
    }
  );

  if (!res.ok) {
    throw new Error(`HeyGen status check failed: ${res.status}`);
  }

  const data = await res.json();
  const videoData = data.data;

  return {
    videoId,
    status: videoData.status,
    videoUrl: videoData.video_url || undefined,
    thumbnailUrl: videoData.thumbnail_url || undefined,
    duration: videoData.duration || undefined,
    raw: data,
  };
}

/** Generate an Avatar IV video using the current /v2/videos API. */
export async function generateAvatarIvVideo(input: AvatarIvVideoInput): Promise<VideoResult> {
  const voiceId = input.voiceId || HEYGEN_VOICE_ID;
  if (!voiceId) {
    throw new Error("HEYGEN_VOICE_ID or voiceId is required for Avatar IV script videos");
  }

  const subjectCount = [input.avatarId, input.imageUrl, input.imageAssetId].filter(Boolean).length;
  if (subjectCount !== 1) {
    throw new Error("Provide exactly one of avatarId, imageUrl, or imageAssetId");
  }

  const res = await fetch("https://api.heygen.com/v2/videos", {
    method: "POST",
    headers: {
      "X-Api-Key": HEYGEN_API_KEY,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      title: input.title || "Ship or Skip Video",
      avatar_id: input.avatarId,
      image_url: input.imageUrl,
      image_asset_id: input.imageAssetId,
      script: input.script,
      voice_id: voiceId,
      motion_prompt: input.motionPrompt || undefined,
      aspect_ratio: input.aspectRatio || "16:9",
      resolution: input.resolution || "1080p",
      expressiveness: input.expressiveness || "medium",
    }),
  });

  if (!res.ok) {
    const error = await res.text();
    throw new Error(`HeyGen Avatar IV generation failed: ${res.status} ${error}`);
  }

  const data = await res.json();
  const videoId = data.video_id || data.data?.video_id;

  if (!videoId) {
    throw new Error(`HeyGen Avatar IV response missing video_id: ${JSON.stringify(data)}`);
  }

  return {
    videoId,
    status: data.status || data.data?.status || "pending",
    raw: data,
  };
}

/** Add natural motion to a photo avatar or look and return the generated motion avatar/look id. */
export async function addMotion(input: MotionInput): Promise<{ id: string; raw: unknown }> {
  const res = await fetch("https://api.heygen.com/v2/photo_avatar/add_motion", {
    method: "POST",
    headers: {
      "X-Api-Key": HEYGEN_API_KEY,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      id: input.id,
      prompt: input.prompt || undefined,
      motion_type: input.motionType || "consistent",
    }),
  });

  if (!res.ok) {
    const error = await res.text();
    throw new Error(`HeyGen add motion failed: ${res.status} ${error}`);
  }

  const data = await res.json();
  const id = data.data?.id;

  if (!id) {
    throw new Error(`HeyGen add motion response missing id: ${JSON.stringify(data)}`);
  }

  return { id, raw: data };
}

/** Poll until video is completed or failed (max 10 minutes) */
export async function waitForVideo(videoId: string, maxWaitMs = 600000): Promise<VideoResult> {
  const start = Date.now();
  const pollInterval = 15000; // 15 seconds

  while (Date.now() - start < maxWaitMs) {
    const result = await getVideoStatus(videoId);

    if (result.status === "completed" || result.status === "failed") {
      return result;
    }

    await new Promise((resolve) => setTimeout(resolve, pollInterval));
  }

  return { videoId, status: "processing" };
}
