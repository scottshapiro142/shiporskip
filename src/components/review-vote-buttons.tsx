"use client";

import { useState } from "react";
import { ThumbsUp, ThumbsDown } from "lucide-react";
import { track } from "@vercel/analytics/react";

interface ReviewVoteButtonsProps {
  toolSlug: string;
  reviewerId: string;
  helpful: number;
  notHelpful: number;
}

export function ReviewVoteButtons({
  toolSlug,
  reviewerId,
  helpful,
  notHelpful,
}: ReviewVoteButtonsProps) {
  const [hasVoted, setHasVoted] = useState(false);
  const [helpfulCount, setHelpfulCount] = useState(helpful);
  const [notHelpfulCount, setNotHelpfulCount] = useState(notHelpful);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleVote = async (vote: "helpful" | "not_helpful") => {
    if (hasVoted || isSubmitting) return;

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/review-vote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ toolSlug, reviewerId, vote }),
      });

      if (response.ok) {
        // Track the vote event
        track("review_vote", {
          toolSlug,
          reviewerId,
          verdict: vote,
          vote: vote === "helpful" ? "helpful" : "not_helpful",
        });

        setHasVoted(true);
        if (vote === "helpful") {
          setHelpfulCount((prev) => prev + 1);
        } else {
          setNotHelpfulCount((prev) => prev + 1);
        }
      }
    } catch (error) {
      console.error("Failed to submit vote:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex items-center gap-2 pt-2 border-t border-border/50 mt-2">
      <button
        onClick={() => handleVote("helpful")}
        disabled={hasVoted || isSubmitting}
        className={`flex items-center gap-1.5 px-2 py-1 rounded-md text-xs transition-colors ${
          hasVoted
            ? "bg-ship/10 text-ship/50 cursor-not-allowed"
            : "bg-muted hover:bg-ship/10 hover:text-ship text-muted-foreground"
        }`}
      >
        <ThumbsUp className="size-3" />
        <span>{helpfulCount}</span>
      </button>
      <button
        onClick={() => handleVote("not_helpful")}
        disabled={hasVoted || isSubmitting}
        className={`flex items-center gap-1.5 px-2 py-1 rounded-md text-xs transition-colors ${
          hasVoted
            ? "bg-skip/10 text-skip/50 cursor-not-allowed"
            : "bg-muted hover:bg-skip/10 hover:text-skip text-muted-foreground"
        }`}
      >
        <ThumbsDown className="size-3" />
        <span>{notHelpfulCount}</span>
      </button>
      {hasVoted && (
        <span className="text-[10px] text-muted-foreground ml-auto">Thanks!</span>
      )}
    </div>
  );
}
