"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { Rocket, XCircle, Lock } from "lucide-react";

export function UserVote({ slug }: { slug: string }) {
  const { data: session, status } = useSession();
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
    if (status !== "authenticated") return;
    setLoading(true);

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
      setLoading(false);
    }
  };

  const total = shipCount + skipCount;

  if (status === "loading") return null;

  if (status !== "authenticated") {
    return (
      <div className="flex items-center gap-3 text-sm">
        <Lock className="size-3.5 text-muted-foreground" />
        <span className="text-muted-foreground">
          <Link href="/sign-in" className="text-foreground hover:underline cursor-pointer">
            Sign in
          </Link>
          {" "}to vote
        </span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-4">
      {/* Ship button */}
      <button
        onClick={() => handleVote("ship")}
        disabled={loading}
        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all ${
          userVote === "ship"
            ? "bg-ship/15 text-ship border border-ship/30"
            : "text-muted-foreground hover:text-ship border border-transparent hover:border-ship/20"
        }`}
      >
        <Rocket className="size-3.5" />
        Ship
        <span className="font-mono font-normal">{shipCount}</span>
      </button>

      {/* Skip button */}
      <button
        onClick={() => handleVote("skip")}
        disabled={loading}
        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all ${
          userVote === "skip"
            ? "bg-skip/15 text-skip border border-skip/30"
            : "text-muted-foreground hover:text-skip border border-transparent hover:border-skip/20"
        }`}
      >
        <XCircle className="size-3.5" />
        Skip
        <span className="font-mono font-normal">{skipCount}</span>
      </button>

      {/* Progress bar */}
      {total > 0 && (
        <div className="flex-1 flex h-1 rounded-full overflow-hidden bg-muted max-w-32">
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
  );
}
