"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";

interface Comment {
  id: string;
  user: string;
  avatar: string;
  text: string;
  time: string;
  verdict?: string | null;
  parentId?: string | null;
}

function CommentInput({
  session,
  placeholder,
  loading,
  onSubmit,
}: {
  session: any;
  placeholder: string;
  loading: boolean;
  onSubmit: (text: string) => void;
}) {
  const [text, setText] = useState("");
  return (
    <div className="flex gap-3">
      <div className="size-8 rounded-full bg-[#efedf5] text-[#5558e3] font-bold text-[13px] flex items-center justify-center shrink-0">
        {(session?.user?.name || "U").charAt(0).toUpperCase()}
      </div>
      <div className="flex-1">
        <textarea
          placeholder={placeholder}
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={2}
          className="w-full rounded-xl border border-gray-200 bg-[#fafaff] px-3.5 py-2.5 text-[13px] text-gray-700 placeholder-gray-400 resize-none focus:outline-none focus:ring-2 focus:ring-[#6366f1]/20 focus:border-[#6366f1]"
        />
        <div className="flex justify-end mt-2">
          <button
            onClick={() => { onSubmit(text); setText(""); }}
            disabled={!text.trim() || loading}
            className="rounded-full bg-[#6366f1] hover:bg-[#5558e3] disabled:opacity-40 disabled:cursor-not-allowed text-white px-4 py-1.5 text-[13px] font-medium transition-colors"
          >
            {loading ? "Posting..." : "Post"}
          </button>
        </div>
      </div>
    </div>
  );
}

function CommentThread({
  comment,
  replies,
  session,
  status,
  onReply,
  replyLoading,
}: {
  comment: Comment;
  replies: Comment[];
  session: any;
  status: string;
  onReply: (parentId: string, text: string) => void;
  replyLoading: boolean;
}) {
  const [showReplyInput, setShowReplyInput] = useState(false);

  return (
    <div>
      {/* Parent comment */}
      <div className="flex gap-3 py-3">
        <div className="size-8 rounded-full bg-[#efedf5] text-[#5558e3] font-bold text-[13px] flex items-center justify-center shrink-0">
          {comment.user.charAt(0).toUpperCase()}
        </div>
        <div className="flex-1">
          <div className="flex items-baseline gap-2 mb-1">
            <span className="text-[13px] font-semibold text-gray-900">{comment.user}</span>
            <span className="text-[12px] text-gray-400">— {comment.time}</span>
          </div>
          <p className="text-[13.5px] text-gray-600 leading-relaxed">{comment.text}</p>
          {status === "authenticated" && (
            <button
              onClick={() => setShowReplyInput(!showReplyInput)}
              className="text-[12px] text-gray-400 hover:text-[#6366f1] mt-1.5 transition-colors"
            >
              Reply
            </button>
          )}
        </div>
      </div>

      {/* Replies */}
      {replies.length > 0 && (
        <div className="ml-11 border-l-2 border-gray-100 pl-4 space-y-0">
          {replies.map((reply) => (
            <div key={reply.id} className="flex gap-3 py-2.5">
              <div className="size-6 rounded-full bg-[#efedf5] text-[#5558e3] font-bold text-[11px] flex items-center justify-center shrink-0">
                {reply.user.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1">
                <div className="flex items-baseline gap-2 mb-0.5">
                  <span className="text-[12px] font-semibold text-gray-900">{reply.user}</span>
                  <span className="text-[11px] text-gray-400">— {reply.time}</span>
                </div>
                <p className="text-[13px] text-gray-600 leading-relaxed">{reply.text}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Reply input */}
      {showReplyInput && (
        <div className="ml-11 mt-2 mb-2">
          <CommentInput
            session={session}
            placeholder={`Reply to ${comment.user}...`}
            loading={replyLoading}
            onSubmit={(text) => {
              onReply(comment.id, text);
              setShowReplyInput(false);
            }}
          />
        </div>
      )}
    </div>
  );
}

export function CommunitySection({ slug }: { slug: string }) {
  const { data: session, status } = useSession();

  const [shipCount, setShipCount] = useState(0);
  const [skipCount, setSkipCount] = useState(0);
  const [userVote, setUserVote] = useState<string | null>(null);
  const [voteLoading, setVoteLoading] = useState(false);

  const [comments, setComments] = useState<Comment[]>([]);
  const [commentLoading, setCommentLoading] = useState(false);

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

  const postComment = async (text: string, parentId?: string) => {
    if (!text.trim() || status !== "authenticated") return;
    setCommentLoading(true);

    const optimistic: Comment = {
      id: `temp-${Date.now()}`,
      user: session?.user?.name || "User",
      avatar: session?.user?.image || "",
      text: text.trim(),
      time: "Just now",
      verdict: userVote,
      parentId: parentId || null,
    };
    setComments((prev) => [optimistic, ...prev]);

    try {
      const res = await fetch("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, type: "tool", text: text.trim(), parentId: parentId || null }),
      });
      if (!res.ok) setComments((prev) => prev.filter((c) => c.id !== optimistic.id));
    } catch {
      setComments((prev) => prev.filter((c) => c.id !== optimistic.id));
    } finally {
      setCommentLoading(false);
    }
  };

  const total = shipCount + skipCount;

  // Thread comments: top-level + replies grouped by parentId
  const topLevel = comments.filter((c) => !c.parentId);
  const repliesMap = new Map<string, Comment[]>();
  comments.filter((c) => c.parentId).forEach((c) => {
    const existing = repliesMap.get(c.parentId!) || [];
    existing.push(c);
    repliesMap.set(c.parentId!, existing);
  });

  if (status === "loading") return null;

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5">
      <h3 className="text-base font-semibold text-gray-900 mb-4">
        Discussion{comments.length > 0 ? ` \u00B7 ${comments.length} comments` : ""}
      </h3>

      {/* Vote section */}
      {status !== "authenticated" ? (
        <div className="flex items-center justify-between py-3 border-b border-gray-100 mb-4">
          <span className="text-[13px] text-gray-500">
            <Link href="/sign-in" className="text-[#6366f1] font-medium hover:underline">Sign in</Link>
            {" "}to vote and comment
          </span>
          {total > 0 && (
            <div className="flex items-center gap-2 text-xs">
              <span className="text-[#5558e3] font-semibold">{shipCount} Ship</span>
              <span className="text-gray-400">/</span>
              <span className="text-gray-500 font-semibold">{skipCount} Skip</span>
            </div>
          )}
        </div>
      ) : (
        <div className="pb-4 border-b border-gray-100 mb-4">
          {userVote ? (
            <div className="flex items-center justify-between">
              <span className="text-[13px] text-gray-500">
                You voted <span className="font-semibold text-gray-900">{userVote === "ship" ? "Ship" : "Skip"}</span>
              </span>
              <div className="flex items-center gap-2 text-xs">
                <span className="text-[#5558e3] font-semibold">{shipCount} Ship</span>
                <span className="text-gray-400">/</span>
                <span className="text-gray-500 font-semibold">{skipCount} Skip</span>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between mb-3">
              <span className="text-[13px] text-gray-500">What{"\u2019"}s your verdict?</span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleVote("ship")}
                  disabled={voteLoading}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-[12px] font-semibold transition-all text-gray-500 border border-gray-200 hover:border-[#d7d8f7] hover:text-[#5558e3]"
                >
                  ▲ Ship {shipCount > 0 && <span className="tabular-nums">{shipCount}</span>}
                </button>
                <button
                  onClick={() => handleVote("skip")}
                  disabled={voteLoading}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-[12px] font-semibold transition-all text-gray-500 border border-gray-200 hover:border-gray-300 hover:text-gray-700"
                >
                  — Skip {skipCount > 0 && <span className="tabular-nums">{skipCount}</span>}
                </button>
              </div>
            </div>
          )}

          {total > 0 && (
            <div className="flex h-1.5 rounded-full overflow-hidden bg-gray-100 mt-3">
              <div className="bg-[#6366f1] transition-all" style={{ width: `${Math.round((shipCount / total) * 100)}%` }} />
              <div className="bg-gray-300 transition-all" style={{ width: `${Math.round((skipCount / total) * 100)}%` }} />
            </div>
          )}
        </div>
      )}

      {/* Top-level comment input */}
      {status === "authenticated" && (
        <div className="mb-4">
          <CommentInput
            session={session}
            placeholder="Share your take..."
            loading={commentLoading}
            onSubmit={(text) => postComment(text)}
          />
        </div>
      )}

      {/* Threaded comments */}
      {topLevel.length > 0 && (
        <div className="divide-y divide-gray-100">
          {topLevel.map((comment) => (
            <CommentThread
              key={comment.id}
              comment={comment}
              replies={repliesMap.get(comment.id) || []}
              session={session}
              status={status}
              onReply={(parentId, text) => postComment(text, parentId)}
              replyLoading={commentLoading}
            />
          ))}
        </div>
      )}

      {topLevel.length >= 5 && (
        <div className="text-center pt-3">
          <span className="text-[13px] text-[#6366f1] font-medium cursor-pointer hover:underline">
            View all {comments.length} comments →
          </span>
        </div>
      )}
    </div>
  );
}
