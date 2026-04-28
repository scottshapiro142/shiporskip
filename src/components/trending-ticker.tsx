"use client";

import Link from "next/link";

interface TickerItem {
  slug: string;
  title: string;
  subtitle: string;
}

export function TrendingTicker({ items }: { items: TickerItem[] }) {
  // Duplicate items for seamless loop
  const doubled = [...items, ...items];

  return (
    <div className="rounded-xl border border-gray-200 bg-white px-6 py-3 flex items-center gap-6 overflow-hidden relative">
      {/* Label */}
      <span className="text-[11px] font-bold text-[#6c5ce7] uppercase tracking-widest shrink-0 z-10 bg-white pr-2">
        Trending
      </span>

      {/* Fade edges */}
      <div className="absolute left-[100px] top-0 bottom-0 w-12 bg-gradient-to-r from-white to-transparent z-[1] pointer-events-none" />
      <div className="absolute right-0 top-0 bottom-0 w-16 bg-gradient-to-l from-white to-transparent z-[1] pointer-events-none" />

      {/* Scrolling track */}
      <div className="overflow-hidden flex-1">
        <div className="animate-ticker flex items-center">
          {doubled.map((item, i) => (
            <Link
              key={`${item.slug}-${i}`}
              href={`/news/${item.slug}`}
              className="flex items-center gap-5 shrink-0 group"
            >
              {/* Divider between items */}
              {i > 0 && <span className="w-px h-8 bg-gray-200 shrink-0 mx-4" />}
              <div className="shrink-0">
                <p className="text-sm font-semibold text-gray-800 group-hover:text-[#6c5ce7] transition-colors whitespace-nowrap">
                  {item.title}
                </p>
                <p className="text-xs text-gray-400 whitespace-nowrap">
                  {item.subtitle}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
