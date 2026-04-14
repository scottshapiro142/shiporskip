"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Rocket, XCircle, Lock, MessageSquare } from "lucide-react";

interface Comment {
  id: string;
  user: string;
  avatar: string;
  text: string;
  time: string;
  verdict?: string | null;
}

export function CommunitySection({ slug }: { slug: string }) {
  const { data: session, status } = useSession();

  // Vote state
  const [shipCount, setShipCount] = useState(0);
  const [skipCount, setSkipCount] = useState(0);
  const [userVote, setUserVote] = useState<string | null>(null);
  const [voteLoading, setVoteLoading] = useState(false);

  // Comment state
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState("");
  const [commentLoading, setCommentLoading] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [hasSubmitted, setHasSubmitted] = useState(false);

  // Load votes + comments
  useEffect(() => {
    fetch(`/api/votes?slug=${slug}`)
      .then((r) => r.json())
      .then((data) => {
        setShipCount(data.shipCount);
        setSkipCount(data.skipCount);
        setUserVote(data.userVote);
      });
    fetch(`/api/comments?slug=${slug}&type=tool`)
      .then((r) => r.json())
      .then((data) => {
        if (data.comments) setComments(data.comments);
      });
  }, [slug]);

  const handleVote = async (verdict: "ship" | "skip") => {
    if (status !== "authenticated") return;
    setVoteLoading(true);

    const wasVote = userVote;
    if (wasVote === verdict) {
      setUserVote(null);
      if (verdict === "ship") setShipCount((c) => c - 1);
      else setSkipCount((c) => c - 1);
    } else {
      setUserVote(verdict);
      if (verdict === "ship") {
        setShipCount((c) => c + 1);
        if (wasVote === "skip") setSkipCount((c) => c - 1);
      } else {
        setSkipCount((c) => c + 1);
        if (wasVote === "ship") setShipCount((c) => c - 1);
      }
    }

    try {
      await fetch("/api/votes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, verdict }),
      });
    } catch {
      setUserVote(wasVote);
      const data = await fetch(`/api/votes?slug=${slug}`).then((r) => r.json());
      setShipCount(data.shipCount);
      setSkipCount(data.skipCount);
      setUserVote(data.userVote);
    } finally {
      setVoteLoading(false);
    }
  };

  const handleComment = async () => {
    if (!newComment.trim() || status !== "authenticated") return;
    setCommentLoading(true);

    const optimistic: Comment = {
      id: `temp-${Date.now()}`,
      user: session?.user?.name || "User",
      avatar: session?.user?.image || "",
      text: newComment.trim(),
      time: "Just now",
      verdict: userVote,
    };
    setComments((prev) => [optimistic, ...prev]);
    const text = newComment.trim();
    setNewComment("");
    setShowComments(true);
    setHasSubmitted(true);

    try {
      const res = await fetch("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, type: "tool", text }),
      });
      if (!res.ok) setComments((prev) => prev.filter((c) => c.id !== optimistic.id));
    } catch {
      setComments((prev) => prev.filter((c) => c.id !== optimistic.id));
    } finally {
      setCommentLoading(false);
    }
  };

  const total = shipCount + skipCount;

  if (status === "loading") return null;

  return (
    <section>
      <h2 className="text-sm font-mono text-foreground uppercase tracking-widest mb-4">
        Community
      </h2>

      {/* Vote + comment in one card */}
      <div className="rounded-lg border border-border bg-card p-5">
        {status !== "authenticated" ? (
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Lock className="size-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">
                <Link href="/sign-in" className="text-foreground hover:underline cursor-pointer font-medium">
                  Sign in
                </Link>
                {" "}to vote and comment
              </span>
            </div>
            {total > 0 && (
              <div className="flex items-center gap-2 text-xs font-mono">
                <Rocket className="size-3.5 text-ship" />
                <span className="text-ship">{shipCount}</span>
                <span className="text-muted-foreground/40">/</span>
                <XCircle className="size-3.5 text-skip" />
                <span className="text-skip">{skipCount}</span>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {/* Vote row */}
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">
                {userVote ? "Your verdict:" : "What\u2019s your verdict?"}
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleVote("ship")}
                  disabled={voteLoading}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all ${
                    userVote === "ship"
                      ? "bg-ship/15 text-ship border border-ship/30"
                      : "text-muted-foreground hover:text-ship border border-transparent hover:border-ship/20"
                  }`}
                >
                  <Rocket className="size-3.5" />
                  Ship
                  {shipCount > 0 && <span className="font-mono font-normal">{shipCount}</span>}
                </button>
                <button
                  onClick={() => handleVote("skip")}
                  disabled={voteLoading}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all ${
                    userVote === "skip"
                      ? "bg-skip/15 text-skip border border-skip/30"
                      : "text-muted-foreground hover:text-skip border border-transparent hover:border-skip/20"
                  }`}
                >
                  <XCircle className="size-3.5" />
                  Skip
                  {skipCount > 0 && <span className="font-mono font-normal">{skipCount}</span>}
                </button>
              </div>
            </div>

            {/* Progress bar */}
            {total > 0 && (
              <div className="flex h-1.5 rounded-full overflow-hidden bg-muted">
                <div
                  className="bg-ship transition-all"
                  style={{ width: `${Math.round((shipCount / total) * 100)}%` }}
                />
                <div
                  className="bg-skip transition-all"
                  style={{ width: `${Math.round((skipCount / total) * 100)}%` }}
                />
              </div>
            )}

            {/* Comment input */}
            <div className="flex gap-3 pt-2 border-t border-border">
              <img
                src={session?.user?.image || ""}
                alt=""
                className="size-7 rounded-full shrink-0 mt-1"
              />
              <div className="flex-1">
                <Textarea
                  placeholder="Share your take..."
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  rows={1}
                  className="resize-none text-sm min-h-[36px]"
                />
                <div className="flex items-center justify-between mt-2">
                  <button
                    onClick={() => setShowComments(!showComments)}
                    className="text-xs text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1"
                  >
                    <MessageSquare className="size-3" />
                    {comments.length} {comments.length === 1 ? "comment" : "comments"}
                  </button>
                  <Button
                    size="sm"
                    onClick={handleComment}
                    disabled={!newComment.trim() || commentLoading}
                    className="h-7 text-xs px-3"
                  >
                    {commentLoading ? "Posting..." : "Post"}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Comments list (collapsible) */}
      {showComments && comments.length > 0 && (
        <div className="mt-4 space-y-3">
          {comments.map((comment) => (
            <div key={comment.id} className="flex gap-3 pl-2">
              <img
                src={comment.avatar}
                alt={comment.user}
                className="size-6 rounded-full shrink-0 mt-0.5"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-card-foreground">
                    {comment.user}
                  </span>
                  {comment.verdict && (
                    comment.verdict === "ship" ? (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase text-ship">
                        <Rocket className="size-2.5" /> Ship
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase text-skip">
                        <XCircle className="size-2.5" /> Skip
                      </span>
                    )
                  )}
                  <span className="text-[10px] text-muted-foreground font-mono">
                    {comment.time}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed mt-0.5">
                  {comment.text}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
