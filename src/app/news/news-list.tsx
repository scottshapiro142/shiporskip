"use client";

import { useState, useMemo } from "react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { getToolIcon } from "@/lib/utils-tools";
import Link from "next/link";
import { Search } from "lucide-react";

interface Article {
  slug: string;
  title: string;
  source: string;
  sourceUrl: string;
  tag: string;
  date: string;
  time: string;
  summary: string;
  body: string;
}

export function NewsList({ articles }: { articles: Article[] }) {
  const [search, setSearch] = useState("");

  // Group articles by date
  const groupedByDate = useMemo(() => {
    const filtered = search
      ? articles.filter(
          (article) =>
            article.title.toLowerCase().includes(search.toLowerCase()) ||
            article.summary.toLowerCase().includes(search.toLowerCase()) ||
            article.tag.toLowerCase().includes(search.toLowerCase()) ||
            article.source.toLowerCase().includes(search.toLowerCase())
        )
      : articles;

    return filtered.reduce((acc, article) => {
      if (!acc[article.date]) {
        acc[article.date] = [];
      }
      acc[article.date].push(article);
      return acc;
    }, {} as Record<string, Article[]>);
  }, [articles, search]);

  const resultCount = Object.values(groupedByDate).flat().length;

  return (
    <>
      {/* Search bar */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
        <Input
          placeholder="Search news..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>

      {/* Results count */}
      {search && (
        <p className="text-sm text-muted-foreground">
          Found {resultCount} {resultCount === 1 ? "article" : "articles"}
        </p>
      )}

      {/* Articles grouped by date */}
      <div className="space-y-8">
        {Object.entries(groupedByDate).map(([date, dateArticles]) => (
          <div key={date}>
            <h2 className="text-sm font-mono text-muted-foreground uppercase tracking-widest mb-3">
              {date}
            </h2>
            <div className="space-y-3">
              {dateArticles.map((article) => (
                <Link
                  key={article.slug}
                  href={`/news/${article.slug}`}
                  className="group flex items-start gap-4 p-4 rounded-lg border border-border hover:bg-card/50 transition-all duration-200"
                >
                  <img
                    src={getToolIcon(article.sourceUrl, 32)}
                    alt={article.source}
                    className="size-8 rounded-lg bg-muted shrink-0 mt-0.5"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-card-foreground group-hover:text-foreground transition-colors line-clamp-2">
                      {article.title}
                    </p>
                    <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                      {article.summary}
                    </p>
                    <div className="flex items-center gap-2 mt-2">
                      <Badge variant="outline" className="text-[10px] px-1.5 py-0">
                        {article.tag}
                      </Badge>
                      <span className="text-[11px] text-muted-foreground">
                        {article.source}
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        ))}

        {search && resultCount === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No articles match your search.</p>
            <button
              onClick={() => setSearch("")}
              className="mt-2 text-sm text-foreground hover:underline"
            >
              Clear search
            </button>
          </div>
        )}
      </div>
    </>
  );
}
