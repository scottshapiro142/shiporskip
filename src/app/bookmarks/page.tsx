"use client";

import { useState, useEffect } from "react";
import { Bookmark, X, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { getToolIcon } from "@/lib/utils-tools";

interface BookmarkedTool {
  slug: string;
  name: string;
  url: string;
  category: string;
}

const STORAGE_KEY = "ship-or-skip-bookmarks";

export default function BookmarksPage() {
  const [bookmarks, setBookmarks] = useState<BookmarkedTool[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) setBookmarks(JSON.parse(stored));
    } catch {}
    setLoaded(true);
  }, []);

  const remove = (slug: string) => {
    const next = bookmarks.filter((b) => b.slug !== slug);
    setBookmarks(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  };

  if (!loaded) return null;

  return (
    <div className="max-w-2xl mx-auto pt-8">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6"
      >
        <ArrowLeft className="size-3.5" />
        Back to reviews
      </Link>

      <div className="flex items-center gap-3 mb-8">
        <Bookmark className="size-5 text-foreground" />
        <h1 className="text-2xl font-bold tracking-tight">My Bookmarks</h1>
        {bookmarks.length > 0 && (
          <span className="text-sm text-muted-foreground font-mono">
            ({bookmarks.length})
          </span>
        )}
      </div>

      {bookmarks.length === 0 ? (
        <div className="rounded-lg border border-border bg-card p-12 text-center">
          <Bookmark className="size-10 text-muted-foreground/20 mx-auto mb-4" />
          <h2 className="text-lg font-semibold mb-1">No bookmarks yet</h2>
          <p className="text-sm text-muted-foreground mb-4">
            Bookmark tools from any review page to save them here for later.
          </p>
          <Link
            href="/tools"
            className="inline-flex items-center justify-center rounded-md bg-foreground text-background px-4 py-2 text-sm font-medium hover:bg-foreground/90 transition-colors"
          >
            Browse tools
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {bookmarks.map((tool) => (
            <div
              key={tool.slug}
              className="group relative rounded-lg border border-border bg-card p-5 hover:border-border/80 hover:bg-card/80 transition-all"
            >
              <Link href={`/tool/${tool.slug}`} className="absolute inset-0 z-0">
                <span className="sr-only">View {tool.name}</span>
              </Link>
              <div className="flex items-center gap-4">
                <img
                  src={getToolIcon(tool.url, 64)}
                  alt={tool.name}
                  className="size-10 rounded-lg bg-muted shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-card-foreground group-hover:text-foreground transition-colors">
                    {tool.name}
                  </h3>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {tool.category}
                  </p>
                </div>
                <a
                  href={tool.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="relative z-10 text-xs text-muted-foreground hover:text-foreground transition-colors shrink-0"
                >
                  {(tool.url ?? "").replace("https://", "").replace(/\/$/, "")}
                </a>
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    remove(tool.slug);
                  }}
                  className="relative z-10 p-1.5 rounded-md text-muted-foreground/40 hover:text-destructive transition-colors opacity-0 group-hover:opacity-100 shrink-0"
                  title="Remove bookmark"
                >
                  <X className="size-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
