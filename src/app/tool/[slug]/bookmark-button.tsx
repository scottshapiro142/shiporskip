"use client";

import { useBookmarks, BookmarkButtonWithAuth } from "@/components/bookmarks";

export function ToolBookmarkButton({
  slug,
  name,
  url,
  category,
}: {
  slug: string;
  name: string;
  url: string;
  category: string;
}) {
  const bookmarks = useBookmarks();
  return (
    <div className="shrink-0 mt-1">
      <BookmarkButtonWithAuth
        tool={{ slug, name, url, category }}
        bookmarks={bookmarks}
      />
    </div>
  );
}
