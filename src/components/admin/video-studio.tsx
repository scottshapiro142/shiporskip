"use client";

import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { Clapperboard, Play, Plus, RefreshCw, Save, Sparkles } from "lucide-react";

type VideoRecord = {
  id: number;
  type: string;
  weekStart: string;
  title: string;
  script: string;
  provider: string;
  generationMode: string;
  heygenVideoId: string | null;
  motionAvatarId: string | null;
  sourceAvatarId: string | null;
  imageUrl: string | null;
  voiceId: string | null;
  prompt: string | null;
  motionPrompt: string | null;
  aspectRatio: string;
  resolution: string;
  videoUrl: string | null;
  thumbnailUrl: string | null;
  duration: number | null;
  status: string;
  createdAt: string;
  updatedAt: string;
};

const emptyDraft = {
  type: "custom",
  title: "",
  script: "",
  generationMode: "avatar-iv",
  sourceAvatarId: "",
  imageUrl: "",
  voiceId: "",
  motionPrompt: "",
  aspectRatio: "16:9",
  resolution: "1080p",
};

function statusClass(status: string) {
  switch (status) {
    case "completed":
      return "border-ship/30 text-ship";
    case "failed":
      return "border-skip/30 text-skip";
    case "generating":
      return "border-yellow-500/30 text-yellow-600";
    default:
      return "border-border text-muted-foreground";
  }
}

function wordCount(text: string) {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

export function VideoStudio({ initialVideos }: { initialVideos: VideoRecord[] }) {
  const [videos, setVideos] = useState(initialVideos);
  const [selectedId, setSelectedId] = useState<number | null>(initialVideos[0]?.id ?? null);
  const selected = videos.find((video) => video.id === selectedId) || null;
  const [draft, setDraft] = useState(emptyDraft);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const active = selected
    ? {
        type: selected.type,
        title: selected.title,
        script: selected.script,
        generationMode: selected.generationMode,
        sourceAvatarId: selected.sourceAvatarId || "",
        imageUrl: selected.imageUrl || "",
        voiceId: selected.voiceId || "",
        motionPrompt: selected.motionPrompt || "",
        aspectRatio: selected.aspectRatio || "16:9",
        resolution: selected.resolution || "1080p",
      }
    : draft;

  const activeWords = useMemo(() => wordCount(active.script), [active.script]);

  function updateActive(key: keyof typeof emptyDraft, value: string) {
    setError(null);
    if (!selected) {
      setDraft((current) => ({ ...current, [key]: value }));
      return;
    }
    setVideos((current) =>
      current.map((video) =>
        video.id === selected.id ? { ...video, [key]: value } : video
      )
    );
  }

  async function request(path: string, init: RequestInit) {
    setError(null);
    const res = await fetch(path, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...(init.headers || {}),
      },
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || "Request failed");
    }
    return data;
  }

  async function createVideo() {
    setBusy("create");
    try {
      const data = await request("/api/admin/videos", {
        method: "POST",
        body: JSON.stringify(draft),
      });
      setVideos((current) => [data.video, ...current]);
      setSelectedId(data.video.id);
      setDraft(emptyDraft);
    } catch (err) {
      setError(String(err));
    } finally {
      setBusy(null);
    }
  }

  async function saveVideo() {
    if (!selected) return;
    setBusy("save");
    try {
      const data = await request(`/api/admin/videos/${selected.id}`, {
        method: "PATCH",
        body: JSON.stringify(active),
      });
      setVideos((current) =>
        current.map((video) => (video.id === data.video.id ? data.video : video))
      );
    } catch (err) {
      setError(String(err));
    } finally {
      setBusy(null);
    }
  }

  async function generateVideo(action = "generate") {
    if (!selected) return;
    setBusy(action);
    try {
      const data = await request(`/api/admin/videos/${selected.id}/generate`, {
        method: "POST",
        body: JSON.stringify({ action, ...active }),
      });
      setVideos((current) =>
        current.map((video) => (video.id === data.video.id ? data.video : video))
      );
    } catch (err) {
      setError(String(err));
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-base">
            <Clapperboard className="size-4" />
            Video Jobs
          </CardTitle>
          <Button
            type="button"
            size="sm"
            variant={!selected ? "default" : "outline"}
            onClick={() => setSelectedId(null)}
          >
            <Plus className="size-4" />
            New
          </Button>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-border">
            {videos.map((video) => (
              <button
                key={video.id}
                type="button"
                onClick={() => setSelectedId(video.id)}
                className={cn(
                  "block w-full p-4 text-left transition-colors hover:bg-muted/40",
                  selectedId === video.id && "bg-muted"
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{video.title}</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {video.type} · {video.generationMode}
                    </p>
                  </div>
                  <Badge variant="outline" className={cn("shrink-0", statusClass(video.status))}>
                    {video.status}
                  </Badge>
                </div>
              </button>
            ))}
            {videos.length === 0 && (
              <div className="p-6 text-sm text-muted-foreground">
                No video jobs yet.
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="space-y-6">
        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <CardTitle className="text-base">
                  {selected ? "Edit Video" : "New Video"}
                </CardTitle>
                <p className="mt-1 text-xs text-muted-foreground">
                  {activeWords} words · roughly {Math.max(1, Math.round(activeWords / 145))} min spoken
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {selected ? (
                  <>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={saveVideo}
                      disabled={busy !== null}
                    >
                      <Save className="size-4" />
                      Save
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => generateVideo("refresh-status")}
                      disabled={busy !== null || !selected.heygenVideoId}
                    >
                      <RefreshCw className="size-4" />
                      Status
                    </Button>
                    <Button
                      type="button"
                      onClick={() => generateVideo()}
                      disabled={busy !== null}
                    >
                      <Play className="size-4" />
                      Generate
                    </Button>
                  </>
                ) : (
                  <Button type="button" onClick={createVideo} disabled={busy !== null}>
                    <Plus className="size-4" />
                    Create
                  </Button>
                )}
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-5">
            {error && (
              <div className="rounded-md border border-skip/20 bg-skip/5 px-3 py-2 text-sm text-skip">
                {error.replace(/^Error: /, "")}
              </div>
            )}

            <div className="grid gap-4 md:grid-cols-2">
              <label className="space-y-2">
                <span className="text-xs font-medium text-muted-foreground">Title</span>
                <Input
                  value={active.title}
                  onChange={(event) => updateActive("title", event.target.value)}
                  placeholder="Ship or Skip - Weekly Roundup"
                />
              </label>
              <label className="space-y-2">
                <span className="text-xs font-medium text-muted-foreground">Type</span>
                <Input
                  value={active.type}
                  onChange={(event) => updateActive("type", event.target.value)}
                  placeholder="custom"
                />
              </label>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <label className="space-y-2">
                <span className="text-xs font-medium text-muted-foreground">Mode</span>
                <select
                  value={active.generationMode}
                  onChange={(event) => updateActive("generationMode", event.target.value)}
                  className="h-8 w-full rounded-lg border border-input bg-background px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <option value="avatar-iv">Avatar IV video</option>
                  <option value="legacy-avatar">Legacy avatar video</option>
                  <option value="motion-avatar">Add motion only</option>
                </select>
              </label>
              <label className="space-y-2">
                <span className="text-xs font-medium text-muted-foreground">Aspect</span>
                <select
                  value={active.aspectRatio}
                  onChange={(event) => updateActive("aspectRatio", event.target.value)}
                  className="h-8 w-full rounded-lg border border-input bg-background px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <option value="16:9">16:9</option>
                  <option value="9:16">9:16</option>
                </select>
              </label>
              <label className="space-y-2">
                <span className="text-xs font-medium text-muted-foreground">Resolution</span>
                <select
                  value={active.resolution}
                  onChange={(event) => updateActive("resolution", event.target.value)}
                  className="h-8 w-full rounded-lg border border-input bg-background px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <option value="1080p">1080p</option>
                  <option value="720p">720p</option>
                </select>
              </label>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <label className="space-y-2">
                <span className="text-xs font-medium text-muted-foreground">Avatar or Look ID</span>
                <Input
                  value={active.sourceAvatarId}
                  onChange={(event) => updateActive("sourceAvatarId", event.target.value)}
                  placeholder="HeyGen avatar/look id"
                />
              </label>
              <label className="space-y-2">
                <span className="text-xs font-medium text-muted-foreground">Image URL</span>
                <Input
                  value={active.imageUrl}
                  onChange={(event) => updateActive("imageUrl", event.target.value)}
                  placeholder="https://..."
                />
              </label>
              <label className="space-y-2">
                <span className="text-xs font-medium text-muted-foreground">Voice ID</span>
                <Input
                  value={active.voiceId}
                  onChange={(event) => updateActive("voiceId", event.target.value)}
                  placeholder="Defaults to HEYGEN_VOICE_ID"
                />
              </label>
            </div>

            <label className="space-y-2">
              <span className="flex items-center gap-1 text-xs font-medium text-muted-foreground">
                <Sparkles className="size-3" />
                Motion Prompt
              </span>
              <Input
                value={active.motionPrompt}
                onChange={(event) => updateActive("motionPrompt", event.target.value)}
                placeholder="Natural hand gestures, confident delivery, slight head movement"
              />
            </label>

            <label className="space-y-2">
              <span className="text-xs font-medium text-muted-foreground">Script</span>
              <Textarea
                value={active.script}
                onChange={(event) => updateActive("script", event.target.value)}
                placeholder="Hey, I'm Scott from Ship or Skip..."
                className="min-h-[300px] resize-y font-mono text-sm leading-6"
              />
            </label>
          </CardContent>
        </Card>

        {selected && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Output</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="grid gap-3 md:grid-cols-3">
                <div>
                  <p className="text-xs text-muted-foreground">HeyGen Video ID</p>
                  <p className="mt-1 break-all font-mono">{selected.heygenVideoId || "-"}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Motion Avatar ID</p>
                  <p className="mt-1 break-all font-mono">{selected.motionAvatarId || "-"}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Duration</p>
                  <p className="mt-1">{selected.duration ? `${selected.duration}s` : "-"}</p>
                </div>
              </div>
              {selected.videoUrl && (
                <video
                  src={selected.videoUrl}
                  poster={selected.thumbnailUrl || undefined}
                  controls
                  className="aspect-video w-full rounded-md border border-border bg-black"
                />
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
