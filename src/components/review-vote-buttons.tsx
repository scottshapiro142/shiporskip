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
    <div className="flex items-center gap-2 pt-3 border-t border-gray-100 mt-1">
      <span className="text-[11px] text-gray-400 mr-1">Helpful?</span>
      <button
        onClick={() => handleVote("helpful")}
        disabled={hasVoted || isSubmitting}
        className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs transition-colors ${
          hasVoted
            ? "bg-[#eeeefe] text-[#5558e3]/50 cursor-not-allowed"
            : "bg-gray-100 hover:bg-[#eeeefe] hover:text-[#5558e3] text-gray-500"
        }`}
      >
        <ThumbsUp className="size-3" />
        <span>{helpfulCount}</span>
      </button>
      <button
        onClick={() => handleVote("not_helpful")}
        disabled={hasVoted || isSubmitting}
        className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs transition-colors ${
          hasVoted
            ? "bg-gray-100 text-gray-400/50 cursor-not-allowed"
            : "bg-gray-100 hover:bg-gray-200 text-gray-500"
        }`}
      >
        <ThumbsDown className="size-3" />
        <span>{notHelpfulCount}</span>
      </button>
      {hasVoted && (
        <span className="text-[11px] text-[#5558e3] ml-auto font-medium">Thanks!</span>
      )}
    </div>
  );
}
