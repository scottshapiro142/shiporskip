"use client";

import { useState, useEffect } from "react";
import { useUser, SignInButton } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";

export function UserVote({ slug }: { slug: string }) {
  const { isSignedIn, isLoaded } = useUser();
  const [shipCount, setShipCount] = useState(0);
  const [skipCount, setSkipCount] = useState(0);
  const [userVote, setUserVote] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch(`/api/votes?slug=${slug}`)
      .then((r) => r.json())
      .then((data) => {
        setShipCount(data.shipCount);
        setSkipCount(data.skipCount);
        setUserVote(data.userVote);
      });
  }, [slug]);

  const handleVote = async (verdict: "ship" | "skip") => {
    if (!isSignedIn) return;
    setLoading(true);

    // Optimistic update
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
      // Revert on error
      setUserVote(wasVote);
      // Refetch
      const data = await fetch(`/api/votes?slug=${slug}`).then((r) => r.json());
      setShipCount(data.shipCount);
      setSkipCount(data.skipCount);
      setUserVote(data.userVote);
    } finally {
      setLoading(false);
    }
  };

  const total = shipCount + skipCount;

  if (!isLoaded) return null;

  return (
    <div className="rounded-lg border border-border bg-card p-5">
      <h3 className="text-sm font-mono text-muted-foreground uppercase tracking-widest mb-4">
        Your Verdict
      </h3>

      {!isSignedIn ? (
        <div className="text-center py-2">
          <p className="text-sm text-muted-foreground mb-3">
            Sign in to cast your vote
          </p>
          <SignInButton mode="modal">
            <Button variant="outline" size="sm">
              Sign in to vote
            </Button>
          </SignInButton>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex gap-3">
            <button
              onClick={() => handleVote("ship")}
              disabled={loading}
              className={`flex-1 rounded-lg border-2 px-4 py-3 text-sm font-bold uppercase tracking-wider transition-all ${
                userVote === "ship"
                  ? "border-ship bg-ship-bg text-ship"
                  : "border-border text-muted-foreground hover:border-ship/50 hover:text-ship"
              }`}
            >
              Ship
              <span className="block text-xs font-normal mt-0.5 font-mono">
                {shipCount} votes
              </span>
            </button>
            <button
              onClick={() => handleVote("skip")}
              disabled={loading}
              className={`flex-1 rounded-lg border-2 px-4 py-3 text-sm font-bold uppercase tracking-wider transition-all ${
                userVote === "skip"
                  ? "border-skip bg-skip-bg text-skip"
                  : "border-border text-muted-foreground hover:border-skip/50 hover:text-skip"
              }`}
            >
              Skip
              <span className="block text-xs font-normal mt-0.5 font-mono">
                {skipCount} votes
              </span>
            </button>
          </div>

          {total > 0 && (
            <div className="flex h-2 rounded-full overflow-hidden bg-muted">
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
        </div>
      )}
    </div>
  );
}
