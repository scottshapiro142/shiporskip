"use client";

import { useState, useMemo } from "react";
import Link from "next/link";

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
  takes: { reviewer: { id: string; name: string } }[];
}

const TAG_COLORS: Record<string, { bg: string; fg: string }> = {
  Launch:         { bg: "#eeeefe", fg: "#5558e3" },
  Product:        { bg: "#eeeefe", fg: "#5558e3" },
  Model:          { bg: "#fef3c7", fg: "#92400e" },
  Infrastructure: { bg: "#dcfce7", fg: "#15803d" },
  Policy:         { bg: "#efedf5", fg: "#3a3a44" },
  Funding:        { bg: "#e0f7ec", fg: "#047857" },
};

const AUTHOR_COLORS: Record<string, string> = {
  builder: "#7c5cff",
  skeptic: "#f59e0b",
  futurist: "#10b981",
  creator: "#fdcb6e",
  founder: "#0984e3",
  pm: "#d63031",
  designer: "#a29bfe",
};

function NewsTag({ tag }: { tag: string }) {
  const c = TAG_COLORS[tag] || TAG_COLORS.Product;
  return (
    <span
      className="inline-flex px-2.5 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wider shrink-0"
      style={{ background: c.bg, color: c.fg }}
    >
      {tag}
    </span>
  );
}

function ByLine({ author, date }: { author: string; date: string }) {
  const authorId = author.replace("The ", "").toLowerCase();
  const dotColor = AUTHOR_COLORS[authorId] || "#6b6b78";
  return (
    <div className="flex items-center gap-3 text-xs text-gray-500">
      <span className="inline-flex items-center gap-1.5">
        <span className="size-1.5 rounded-full" style={{ backgroundColor: dotColor }} />
        <span className="text-gray-900 font-medium">{author}</span>
      </span>
      <span>{date}</span>
    </div>
  );
}

export function NewsList({ articles }: { articles: Article[] }) {
  const [filter, setFilter] = useState("All");
  const allTags = ["All", "Launch", "Product", "Model", "Infrastructure", "Policy", "Funding"];

  const lead = articles[0];
  const rest = useMemo(() => {
    const others = articles.slice(1);
    if (filter === "All") return others;
    return others.filter((a) => a.tag === filter);
  }, [articles, filter]);

  return (
    <div>
      {/* Lead story */}
      {lead && (
        <Link
          href={`/news/${lead.slug}`}
          className="block rounded-2xl border border-gray-200 bg-white p-8 mb-8 hover:shadow-md hover:border-gray-300 transition-all group"
        >
          <NewsTag tag={lead.tag} />
          <h2 className="text-2xl sm:text-4xl font-bold text-gray-900 tracking-tight leading-tight mt-3.5 mb-3 group-hover:text-[#6366f1] transition-colors" style={{ textWrap: "balance" }}>
            {lead.title}
          </h2>
          <p className="text-base text-gray-600 leading-relaxed mb-4 max-w-[720px]" style={{ textWrap: "pretty" }}>
            {lead.summary}
          </p>
          <div className="flex items-center gap-4">
            <ByLine author={lead.takes?.[0]?.reviewer?.name || "The Builder"} date={lead.date} />
            <span className="ml-auto text-[#6366f1] font-semibold text-sm">Read story →</span>
          </div>
        </Link>
      )}

      {/* Tag filter pills */}
      <div className="flex gap-1.5 flex-wrap mb-6 mt-8">
        {allTags.map((t) => (
          <button
            key={t}
            onClick={() => setFilter(t)}
            className="px-3 py-1.5 rounded-full text-[11px] font-semibold uppercase tracking-wider transition-colors"
            style={{
              background: filter === t ? "#6366f1" : "#efedf5",
              color: filter === t ? "#fff" : "#6b6b78",
            }}
          >
            {t}
          </button>
        ))}
      </div>

      {/* News rows */}
      <div className="space-y-2">
        {rest.map((article) => (
          <Link
            key={article.slug}
            href={`/news/${article.slug}`}
            className="group flex flex-col sm:grid items-baseline gap-3 sm:gap-6 px-4 sm:px-5 py-3 sm:py-4 bg-white border border-gray-200 rounded-xl hover:border-gray-300 hover:shadow-md transition-all"
            style={{ gridTemplateColumns: "110px 1fr 200px" }}
          >
            <NewsTag tag={article.tag} />
            <div className="min-w-0">
              <h3 className="text-base sm:text-lg font-semibold text-gray-900 leading-snug mb-1 group-hover:text-[#6366f1] transition-colors" style={{ textWrap: "pretty" }}>
                {article.title}
              </h3>
              <p className="text-sm text-gray-500 leading-relaxed hidden sm:block" style={{ textWrap: "pretty" }}>
                {article.summary}
              </p>
            </div>
            <div className="sm:text-right">
              <ByLine
                author={article.takes?.[0]?.reviewer?.name || "The Builder"}
                date={article.date}
              />
            </div>
          </Link>
        ))}
      </div>

      {rest.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-500">No articles match this filter.</p>
          <button
            onClick={() => setFilter("All")}
            className="mt-2 text-sm text-[#6366f1] hover:underline"
          >
            Show all
          </button>
        </div>
      )}
    </div>
  );
}
