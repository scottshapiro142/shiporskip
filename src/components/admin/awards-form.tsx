"use client";

import { useState } from "react";
import { Trophy, Sparkles } from "lucide-react";

interface AwardsFormProps {
  tools: any[];
  awards: any[];
  defaultWeekStart: string;
  defaultYear: number;
  reviewers: { id: string; name: string }[];
}

export function AwardsForm({ tools, awards, defaultWeekStart, defaultYear, reviewers }: AwardsFormProps) {
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<any>(null);
  const [selectedTool, setSelectedTool] = useState("");
  const [manualToolSlug, setManualToolSlug] = useState("");
  const [quotes, setQuotes] = useState<Record<number, string>>({});

  const getSuggestions = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/award-suggestions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ weekStart: defaultWeekStart }),
      });
      const data = await res.json();
      if (data.error) {
        alert("Error: " + data.error);
      } else {
        setSuggestions(data);
        // Pre-fill form with winner
        if (data.winner) {
          setManualToolSlug(data.winner.slug);
        }
        // Pre-fill quotes from consensus result
        const newQuotes: Record<number, string> = {};
        for (const q of data.winner.quotes || []) {
          const reviewerIdx = reviewers.findIndex((r) => r.id === q.panelistId);
          if (reviewerIdx >= 0) {
            newQuotes[reviewerIdx] = q.quote;
          }
        }
        setQuotes(newQuotes);
      }
    } catch (err) {
      alert("Failed to get suggestions");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    // Add quotes to form data
    Object.entries(quotes).forEach(([idx, quote]) => {
      formData.append(`reviewer_${idx}_id`, reviewers[parseInt(idx)].id);
      formData.append(`reviewer_${idx}_name`, reviewers[parseInt(idx)].name);
      formData.append(`reviewer_${idx}_quote`, quote);
    });
    // Remove empty quotes
    for (let i = reviewers.length; i < 10; i++) {
      formData.append(`reviewer_${i}_id`, "");
      formData.append(`reviewer_${i}_name`, "");
      formData.append(`reviewer_${i}_quote`, "");
    }

    try {
      const res = await fetch("/api/admin/awards", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        console.error("Create award failed:", data);
        alert(`Failed to create award: ${data.error || data.details || 'Unknown error'}`);
        return;
      }

      // Success! Reload the page
      window.location.reload();
    } catch (err) {
      console.error("Create award error:", err);
      alert("Failed to create award: " + String(err));
    }
  };

  return (
    <div className="space-y-8">
      {/* Panelist Suggestions */}
      {suggestions && (
        <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="size-4 text-amber-500" />
              <h3 className="font-semibold text-amber-500">Panelist Recommendations</h3>
            </div>
            <button
              onClick={() => setSuggestions(null)}
              className="text-xs text-muted-foreground hover:text-foreground"
            >
              Clear
            </button>
          </div>
          {suggestions.winner && (
            <div className="bg-background rounded-md p-3">
              <p className="text-sm font-medium mb-1">
                Panelists Reached Consensus: <span className="text-amber-500">{suggestions.winner.name}</span>
              </p>
              <p className="text-xs text-muted-foreground">{suggestions.winner.tagline}</p>
            </div>
          )}
          <div className="space-y-2">
            {suggestions.winner?.quotes?.map((q: any) => (
              <div key={q.panelistId} className="text-sm bg-background rounded-md p-2">
                <span className="font-medium">{q.panelistName}:</span> {q.quote}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Create Award Form */}
      <div className="rounded-lg border border-border bg-card p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Create Weekly Award</h2>
          <button
            onClick={getSuggestions}
            disabled={loading}
            className="flex items-center gap-1.5 text-xs bg-amber-500 text-background px-3 py-1.5 rounded-md hover:bg-amber-500/90 disabled:opacity-50"
          >
            <Sparkles className="size-3" />
            {loading ? "Asking panelists..." : "Get panelist suggestions"}
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            {/* Tool selection - text input */}
            <div>
              <label className="block text-sm font-medium mb-1">Winning Tool Slug</label>
              <input
                type="text"
                name="toolSlug"
                value={manualToolSlug}
                onChange={(e) => setManualToolSlug(e.target.value)}
                placeholder="e.g., cursor, v0-dev, bolt-new"
                required
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Enter the tool slug (e.g., "cursor" for https://shiporskip.ai/tool/cursor)
              </p>
            </div>

            {/* Week start date */}
            <div>
              <label className="block text-sm font-medium mb-1">Week Start (Monday)</label>
              <input
                type="date"
                name="weekStart"
                defaultValue={defaultWeekStart}
                required
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              />
            </div>

            {/* Year */}
            <div>
              <label className="block text-sm font-medium mb-1">Year</label>
              <input
                type="number"
                name="year"
                defaultValue={defaultYear}
                required
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              />
            </div>

            {/* Display title (optional) */}
            <div>
              <label className="block text-sm font-medium mb-1">Display Title (optional)</label>
              <input
                type="text"
                name="displayTitle"
                placeholder='e.g., "Week 12: Best AI Coding Assistant"'
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              />
            </div>
          </div>

          {/* Panelist Quotes */}
          <div>
            <label className="block text-sm font-medium mb-2">Panelist Reasoning</label>
            <div className="space-y-3">
              {reviewers.map((reviewer, idx) => (
                <div key={reviewer.id} className="flex gap-3 items-start">
                  <span className="text-sm text-muted-foreground w-28 shrink-0 pt-2">{reviewer.name}</span>
                  <input
                    type="text"
                    value={quotes[idx] || ""}
                    onChange={(e) => setQuotes({ ...quotes, [idx]: e.target.value })}
                    placeholder="Why did they pick this tool?"
                    className="flex-1 rounded-md border border-input bg-background px-3 py-2 text-sm"
                  />
                </div>
              ))}
            </div>
          </div>

          <button
            type="submit"
            className="rounded-md bg-foreground text-background px-4 py-2 text-sm font-medium hover:bg-foreground/90"
          >
            Create Award
          </button>
        </form>
      </div>

      {/* Past Awards */}
      <div>
        <h2 className="text-lg font-semibold mb-4">Award History</h2>
        {awards.length === 0 ? (
          <p className="text-sm text-muted-foreground">No awards created yet.</p>
        ) : (
          <div className="space-y-3">
            {awards.map((award) => (
              <div key={award.id} className="rounded-lg border border-border bg-card p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold">{award.toolName}</span>
                      {award.featured && (
                        <span className="text-[9px] font-bold uppercase text-amber-500 border border-amber-500/30 px-1.5 py-0.5 rounded">
                          Featured
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">{award.toolTagline}</p>
                    <p className="text-xs text-muted-foreground font-mono mt-1">
                      Week of {award.weekStart}
                    </p>
                    {award.displayTitle && (
                      <p className="text-xs text-amber-500 mt-0.5 italic">&ldquo;{award.displayTitle}&rdquo;</p>
                    )}
                  </div>
                  <a
                    href={`/tool/${award.toolSlug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-muted-foreground hover:text-foreground"
                  >
                    View →
                  </a>
                </div>
                {(() => {
                  const quotes = award.panelistQuotes as { reviewerName: string; quote: string }[] | null;
                  return quotes && quotes.length > 0;
                })() && (
                  <div className="mt-3 pt-3 border-t border-border space-y-1">
                    {(award.panelistQuotes as { reviewerName: string; quote: string }[])?.map((quote, idx) => (
                      <p key={idx} className="text-xs text-muted-foreground">
                        <span className="font-medium">{quote.reviewerName}:</span> {quote.quote}
                      </p>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
