"use client";

import { useState, useEffect } from "react";
import { Bookmark, X } from "lucide-react";
import Link from "next/link";
import { getToolIcon } from "@/lib/utils-tools";

interface BookmarkedTool {
  slug: string;
  name: string;
  url: string;
  category: string;
}

const STORAGE_KEY = "ship-or-skip-bookmarks";

export function useBookmarks() {
  const [bookmarks, setBookmarks] = useState<BookmarkedTool[]>([]);
  const [loaded, setLoaded] = useState(false);

  const refresh = async () => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        setBookmarks(JSON.parse(stored));
      }
    } catch {
      setBookmarks([]);
    } finally {
      setLoaded(true);
    }
  };

  useEffect(() => {
    refresh();
  }, []);

  const toggle = async (tool: BookmarkedTool) => {
    const wasBookmarked = bookmarks.some((b) => b.slug === tool.slug);

    // Optimistic update
    if (wasBookmarked) {
      setBookmarks((prev) => prev.filter((b) => b.slug !== tool.slug));
    } else {
      setBookmarks((prev) => [...prev, tool]);
    }

    // Save to localStorage
    const next = wasBookmarked
      ? bookmarks.filter((b) => b.slug !== tool.slug)
      : [...bookmarks, tool];

    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  };

  const isBookmarked = (slug: string) => bookmarks.some((b) => b.slug === slug);

  return { bookmarks, toggle, isBookmarked, loaded, refresh };
}

export function BookmarkButton({
  tool,
  bookmarks,
}: {
  tool: BookmarkedTool;
  bookmarks: ReturnType<typeof useBookmarks>;
}) {
  const active = bookmarks.isBookmarked(tool.slug);
  return (
    <button
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        bookmarks.toggle(tool);
      }}
      className={`p-1.5 rounded-md transition-colors ${
        active
          ? "text-foreground"
          : "text-muted-foreground/40 hover:text-muted-foreground"
      }`}
      title={active ? "Remove bookmark" : "Bookmark this tool"}
    >
      <Bookmark className={`size-4 ${active ? "fill-current" : ""}`} />
    </button>
  );
}

export function BookmarkButtonWithAuth({
  tool,
  bookmarks,
}: {
  tool: BookmarkedTool;
  bookmarks: ReturnType<typeof useBookmarks>;
}) {
  const active = bookmarks.isBookmarked(tool.slug);

  return (
    <button
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        bookmarks.toggle(tool);
      }}
      className={`p-1.5 rounded-md transition-colors ${
        active
          ? "text-foreground"
          : "text-muted-foreground/40 hover:text-muted-foreground"
      }`}
      title={active ? "Remove bookmark" : "Bookmark this tool"}
    >
      <Bookmark className={`size-4 ${active ? "fill-current" : ""}`} />
    </button>
  );
}

export function BookmarksSlideIn() {
  const [open, setOpen] = useState(false);
  const [bookmarks, setBookmarks] = useState<BookmarkedTool[]>([]);

  useEffect(() => {
    if (open) {
      try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) setBookmarks(JSON.parse(stored));
        else setBookmarks([]);
      } catch {
        setBookmarks([]);
      }
    }
  }, [open]);

  const remove = (slug: string) => {
    const next = bookmarks.filter((b) => b.slug !== slug);
    setBookmarks(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  };

  const bookmarkCount = bookmarks.length;

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="p-1.5 rounded-md text-muted-foreground hover:text-foreground transition-colors relative"
        title="Bookmarks"
      >
        <Bookmark className="size-4" />
        {bookmarkCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 size-3.5 rounded-full bg-foreground text-background text-[9px] font-bold flex items-center justify-center">
            {bookmarkCount}
          </span>
        )}
      </button>

      {/* Backdrop */}
      {open && (
        <div
          className="fixed inset-0 z-50 bg-black/50 transition-opacity"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Slide-in panel */}
      <div
        className={`fixed top-0 right-0 z-50 h-full w-80 bg-background border-l border-border shadow-2xl transition-transform duration-300 ease-in-out ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between p-4 border-b border-border">
          <h2 className="text-sm font-bold">Bookmarks</h2>
          <button
            onClick={() => setOpen(false)}
            className="p-1 rounded-md text-muted-foreground hover:text-foreground transition-colors"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="p-4 overflow-y-auto h-[calc(100%-57px)]">
          {bookmarks.length === 0 ? (
            <div className="text-center py-12">
              <Bookmark className="size-8 text-muted-foreground/30 mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">No bookmarks yet</p>
              <p className="text-xs text-muted-foreground/60 mt-1">
                Bookmark tools to save them for later
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {bookmarks.map((tool) => (
                <div
                  key={tool.slug}
                  className="flex items-center gap-3 rounded-lg border border-border p-3 group"
                >
                  <img
                    src={getToolIcon(tool.url, 32)}
                    alt={tool.name}
                    className="size-6 rounded shrink-0"
                  />
                  <Link
                    href={`/tool/${tool.slug}`}
                    onClick={() => setOpen(false)}
                    className="flex-1 min-w-0"
                  >
                    <p className="text-sm font-medium hover:text-foreground transition-colors truncate">
                      {tool.name}
                    </p>
                    <p className="text-[10px] text-muted-foreground">
                      {tool.category}
                    </p>
                  </Link>
                  <button
                    onClick={() => remove(tool.slug)}
                    className="p-1 rounded text-muted-foreground/40 hover:text-destructive transition-colors opacity-0 group-hover:opacity-100"
                  >
                    <X className="size-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
