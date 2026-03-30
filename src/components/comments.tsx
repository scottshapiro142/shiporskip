"use client";

import { useState, useEffect } from "react";
import { useUser, SignInButton } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { MessageSquare, Lock } from "lucide-react";

interface Comment {
  id: string;
  user: string;
  avatar: string;
  text: string;
  time: string;
}

export function Comments({ slug, type }: { slug: string; type: "tool" | "news" }) {
  const { isSignedIn, isLoaded, user } = useUser();
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState("");
  const [loading, setLoading] = useState(false);

  // Load comments from DB
  useEffect(() => {
    fetch(`/api/comments?slug=${slug}&type=${type}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.comments) setComments(data.comments);
      });
  }, [slug, type]);

  const handleSubmit = async () => {
    if (!newComment.trim() || !user) return;
    setLoading(true);

    // Optimistic add
    const optimistic: Comment = {
      id: `temp-${Date.now()}`,
      user: user.fullName || user.username || "User",
      avatar: user.imageUrl,
      text: newComment.trim(),
      time: "Just now",
    };
    setComments((prev) => [optimistic, ...prev]);
    const text = newComment.trim();
    setNewComment("");

    try {
      const res = await fetch("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, type, text }),
      });

      if (!res.ok) {
        // Remove optimistic comment on error
        setComments((prev) => prev.filter((c) => c.id !== optimistic.id));
      }
    } catch {
      setComments((prev) => prev.filter((c) => c.id !== optimistic.id));
    } finally {
      setLoading(false);
    }
  };

  if (!isLoaded) return null;

  if (!isSignedIn) {
    return (
      <div className="rounded-lg border border-border bg-card p-6 text-center">
        <Lock className="size-5 text-muted-foreground mx-auto mb-3" />
        <p className="text-sm text-muted-foreground mb-3">
          Sign in to join the discussion
        </p>
        <SignInButton mode="modal">
          <Button variant="outline" size="sm">
            Sign in to comment
          </Button>
        </SignInButton>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <MessageSquare className="size-4 text-muted-foreground" />
        <h2 className="text-sm font-mono text-muted-foreground uppercase tracking-widest">
          Discussion ({comments.length})
        </h2>
      </div>

      <div className="flex gap-3">
        <img
          src={user.imageUrl}
          alt={user.fullName || "You"}
          className="size-8 rounded-full shrink-0 mt-1"
        />
        <div className="flex-1 space-y-2">
          <Textarea
            placeholder="Share your experience with this tool..."
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            rows={2}
            className="resize-none text-sm"
          />
          <div className="flex justify-end">
            <Button
              size="sm"
              onClick={handleSubmit}
              disabled={!newComment.trim() || loading}
            >
              {loading ? "Posting..." : "Comment"}
            </Button>
          </div>
        </div>
      </div>

      {comments.length > 0 && (
        <div className="space-y-3 pt-2">
          {comments.map((comment) => (
            <div key={comment.id} className="flex gap-3">
              <img
                src={comment.avatar}
                alt={comment.user}
                className="size-7 rounded-full shrink-0 mt-0.5"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-card-foreground">
                    {comment.user}
                  </span>
                  <span className="text-[11px] text-muted-foreground font-mono">
                    {comment.time}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed mt-0.5">
                  {comment.text}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
