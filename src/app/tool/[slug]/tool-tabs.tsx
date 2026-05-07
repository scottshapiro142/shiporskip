"use client";

import { useState } from "react";

interface ToolTabsProps {
  panelContent: React.ReactNode;
  videoUrl?: string;
}

/** Convert a YouTube watch/short URL to an embeddable URL */
function toEmbedUrl(url: string): string | null {
  try {
    const u = new URL(url);
    // youtube.com/watch?v=ID
    if (u.hostname.includes("youtube.com") && u.searchParams.get("v")) {
      return `https://www.youtube.com/embed/${u.searchParams.get("v")}`;
    }
    // youtu.be/ID
    if (u.hostname === "youtu.be") {
      return `https://www.youtube.com/embed${u.pathname}`;
    }
    // already an embed URL
    if (u.pathname.startsWith("/embed/")) {
      return url;
    }
    // Other video URLs (e.g. HeyGen, direct mp4) — return as-is for <video> tag
    return url;
  } catch {
    return null;
  }
}

function isYouTube(url: string): boolean {
  return url.includes("youtube.com") || url.includes("youtu.be");
}

export function ToolTabs({ panelContent, videoUrl }: ToolTabsProps) {
  const [tab, setTab] = useState<"review" | "videos">("review");
  const embedUrl = videoUrl ? toEmbedUrl(videoUrl) : null;
  const hasVideo = !!embedUrl;

  // No video — just render panel content directly, no tabs
  if (!hasVideo) {
    return <>{panelContent}</>;
  }

  return (
    <div>
      {/* Tab bar */}
      <div className="flex gap-1 mb-4 border-b border-gray-200">
        <button
          onClick={() => setTab("review")}
          className={`px-4 py-2.5 text-sm font-semibold transition-colors relative ${
            tab === "review"
              ? "text-[#6366f1]"
              : "text-gray-500 hover:text-gray-700"
          }`}
        >
          Panel Review
          {tab === "review" && (
            <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#6366f1] rounded-t" />
          )}
        </button>
        <button
          onClick={() => setTab("videos")}
          className={`px-4 py-2.5 text-sm font-semibold transition-colors relative ${
            tab === "videos"
              ? "text-[#6366f1]"
              : "text-gray-500 hover:text-gray-700"
          }`}
        >
          Videos
          {tab === "videos" && (
            <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#6366f1] rounded-t" />
          )}
        </button>
      </div>

      {/* Tab content */}
      {tab === "review" ? (
        panelContent
      ) : (
        <div className="space-y-4">
          <div className="rounded-xl border border-gray-200 bg-white p-5 sm:p-6">
            <p className="text-[11px] font-semibold text-gray-900 uppercase tracking-wider mb-4">Video Review</p>
            <div className="aspect-video rounded-lg overflow-hidden bg-gray-100">
              {isYouTube(videoUrl!) ? (
                <iframe
                  src={embedUrl!}
                  title="Video review"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="w-full h-full"
                />
              ) : (
                <video
                  src={embedUrl!}
                  controls
                  className="w-full h-full object-contain"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
