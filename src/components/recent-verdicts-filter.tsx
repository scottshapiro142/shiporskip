"use client";

import { useState, useMemo } from "react";
import Link from "next/link";

export interface RecentVerdictTool {
  slug: string;
  name: string;
  category: string;
  tagline: string;
  shipCount: number;
  skipCount: number;
  verdict: "Ship" | "Skip";
  compareSlug?: string;
  compareName?: string;
  reviewerAvatars: { id: string; avatar: string; name: string }[];
}

type Filter = "All" | "Ship" | "Skip";

function ToolGlyph({ name }: { name: string }) {
  const colors = [
    "#6c5ce7", "#e17055", "#00b894", "#0984e3",
    "#d63031", "#a29bfe", "#fd79a8", "#00cec9",
    "#e84393", "#6ab04c", "#f9ca24", "#7158e2",
  ];
  let hash = 0;
  for (const ch of name) hash = (hash * 31 + ch.charCodeAt(0)) | 0;
  const bg = colors[Math.abs(hash) % colors.length];
  const letter = (name || "?").charAt(0).toUpperCase();
  return (
    <span
      className="size-9 rounded-xl text-white font-bold flex items-center justify-center shrink-0"
      style={{ backgroundColor: bg, fontSize: 14 }}
    >
      {letter}
    </span>
  );
}

export function RecentVerdictsFilter({ tools }: { tools: RecentVerdictTool[] }) {
  const [filter, setFilter] = useState<Filter>("All");

  const filtered = useMemo(() => {
    if (filter === "All") return tools;
    return tools.filter((t) => t.verdict === filter);
  }, [tools, filter]);

  return (
    <div>
      <div className="flex items-center gap-1.5 mb-3">
        {(["All", "Ship", "Skip"] as Filter[]).map((f) => {
          const active = filter === f;
          return (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`text-[11px] font-semibold px-2.5 py-1 rounded-full transition-colors ${
                active
                  ? f === "Skip"
                    ? "bg-gray-200 text-gray-700"
                    : "bg-[#eeeefe] text-[#5558e3]"
                  : "bg-white text-gray-500 border border-gray-200 hover:text-gray-900"
              }`}
            >
              {f}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {filtered.map((t) => (
          <Link
            key={t.slug}
            href={`/tool/${t.slug}`}
            className="rounded-xl border border-gray-200 bg-white p-4 hover:border-[#6366f1]/40 transition-colors group"
          >
            <div className="flex items-start gap-3">
              <ToolGlyph name={t.name} />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-gray-900 group-hover:text-[#6366f1] transition-colors truncate">
                    {t.name}
                  </span>
                  <span
                    className={`text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0 ${
                      t.verdict === "Ship"
                        ? "text-[#5558e3] bg-[#eeeefe]"
                        : "text-gray-500 bg-gray-100"
                    }`}
                  >
                    {t.verdict}
                  </span>
                </div>
                <p className="text-[11px] text-gray-500 uppercase tracking-wider mt-0.5">
                  {t.category}
                </p>
                <p className="text-[12.5px] text-gray-600 leading-snug mt-1.5 line-clamp-2">
                  {t.tagline}
                </p>
                <div className="flex items-center justify-between mt-3">
                  <div className="flex -space-x-1.5">
                    {t.reviewerAvatars.slice(0, 4).map((a) => (
                      <img
                        key={a.id}
                        src={a.avatar}
                        alt={a.name}
                        className="size-5 rounded-full bg-gray-100 ring-2 ring-white"
                      />
                    ))}
                  </div>
                  <span className="text-[11px] text-gray-500 font-mono">
                    <span className="text-[#5558e3]">{t.shipCount}</span>
                    <span className="mx-0.5">·</span>
                    <span>{t.skipCount}</span>
                  </span>
                </div>
                {t.compareName && t.compareSlug && (
                  <p className="text-[10.5px] text-gray-400 mt-2">
                    vs.{" "}
                    <span className="text-gray-600 font-medium">{t.compareName}</span>
                  </p>
                )}
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
