"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";

interface PollOption {
  name: string;
  slug: string;
}

function toolColor(name: string) {
  const colors = ["#6c5ce7","#e17055","#00b894","#0984e3","#d63031","#a29bfe","#fd79a8","#00cec9","#e84393","#6ab04c","#f9ca24","#7158e2"];
  let hash = 0;
  for (const ch of name) hash = (hash * 31 + ch.charCodeAt(0)) | 0;
  return colors[Math.abs(hash) % colors.length];
}

function ToolInitial({ name }: { name: string }) {
  const letter = (name || "?").charAt(0).toUpperCase();
  return (
    <span
      className="size-7 rounded-xl text-white font-bold flex items-center justify-center shrink-0"
      style={{ backgroundColor: toolColor(name), fontSize: 11 }}
    >
      {letter}
    </span>
  );
}

export function CommunityPoll({ options }: { options: PollOption[] }) {
  const { status } = useSession();
  const [selected, setSelected] = useState<string | null>(null);
  const [voted, setVoted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [counts, setCounts] = useState<Record<string, number>>({});

  const allChoices = [...options.map((o) => o.slug), "other"];
  const totalVotes = allChoices.reduce((a, c) => a + (counts[c] || 0), 0);

  // Load existing poll state
  useEffect(() => {
    fetch("/api/poll")
      .then((r) => r.json())
      .then((data) => {
        if (data.counts) setCounts(data.counts);
        if (data.userChoice) {
          setSelected(data.userChoice);
          setVoted(true);
        }
      })
      .catch(() => {});
  }, []);

  const handleVote = async () => {
    if (!selected || voted || status !== "authenticated") return;
    setLoading(true);

    try {
      const res = await fetch("/api/poll", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ choice: selected }),
      });
      if (res.ok) {
        setCounts((prev) => ({ ...prev, [selected]: (prev[selected] || 0) + 1 }));
        setVoted(true);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  const getPct = (slug: string) => {
    if (totalVotes === 0) return 0;
    return Math.round(((counts[slug] || 0) / totalVotes) * 100);
  };

  const renderRow = (slug: string, name: string, isOther = false) => {
    const pct = getPct(slug);
    const isSelected = selected === slug;

    return (
      <button
        key={slug}
        onClick={() => !voted && setSelected(slug)}
        disabled={voted}
        className={`flex items-center gap-3 w-full text-left transition-all ${voted ? "" : "cursor-pointer"}`}
      >
        {!voted ? (
          <span className={`size-7 rounded-xl flex items-center justify-center shrink-0 transition-all ${
            isSelected ? "ring-2 ring-[#6366f1] ring-offset-1" : ""
          }`}>
            {isOther ? (
              <span className="size-7 rounded-xl bg-gray-300 text-white font-bold text-[11px] flex items-center justify-center">...</span>
            ) : (
              <ToolInitial name={name} />
            )}
          </span>
        ) : isOther ? (
          <span className="size-7 rounded-xl bg-gray-300 text-white font-bold text-[11px] flex items-center justify-center shrink-0">...</span>
        ) : (
          <ToolInitial name={name} />
        )}

        <div className="flex-1 min-w-0">
          {voted ? (
            <div className="relative rounded-lg overflow-hidden bg-gray-100 h-8">
              <div
                className="absolute inset-y-0 left-0 bg-[#e0e1fc] transition-all duration-500"
                style={{ width: `${pct}%` }}
              />
              <span className="relative z-10 flex items-center h-full px-2.5 text-[13px] text-gray-700">
                {name}
              </span>
            </div>
          ) : (
            <span className={`text-sm transition-colors ${isSelected ? "text-gray-900 font-medium" : "text-gray-700"}`}>
              {name}
            </span>
          )}
        </div>

        {voted && (
          <span className="text-xs text-gray-500 font-medium tabular-nums w-8 text-right shrink-0">{pct}%</span>
        )}
      </button>
    );
  };

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5">
      <h3 className="text-sm font-bold text-gray-900 mb-1">Community Poll</h3>
      <p className="text-xs text-gray-500 mb-4">Which tool are you most excited about?</p>

      <div className="space-y-2.5">
        {options.map((o) => renderRow(o.slug, o.name))}
        {renderRow("other", "Other", true)}
      </div>

      {/* Vote button / status */}
      {voted ? (
        <p className="text-center text-[13px] text-[#5558e3] font-medium mt-4">Thanks for voting</p>
      ) : status !== "authenticated" ? (
        <p className="text-center text-[13px] text-gray-500 mt-4">
          <Link href="/sign-in" className="text-[#6366f1] font-medium hover:underline">Sign in</Link> to vote
        </p>
      ) : (
        <button
          onClick={handleVote}
          disabled={!selected || loading}
          className={`w-full mt-4 rounded-full text-sm font-medium py-2 transition-colors ${
            selected
              ? "bg-[#6366f1] text-white hover:bg-[#5558e3]"
              : "border border-gray-200 text-gray-400 cursor-not-allowed"
          }`}
        >
          {loading ? "Voting..." : "Vote"}
        </button>
      )}

      <div className="flex items-center justify-between mt-3">
        <span className="text-[10px] text-gray-400">{totalVotes} votes</span>
        <span className="text-[10px] text-gray-400">Closes Fri, May 2</span>
      </div>
    </div>
  );
}
