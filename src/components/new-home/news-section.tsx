import Link from "next/link";
import { Flame, ArrowRight } from "lucide-react";
import type { NewsArticle } from "@/lib/data";

interface NewsSectionProps {
  articles: NewsArticle[];
}

export function NewsSection({ articles }: NewsSectionProps) {
  return (
    <section className="bg-white py-16 lg:py-20">
      <div className="max-w-7xl mx-auto px-6">
        {/* Section heading */}
        <div className="mb-10">
          <div className="flex items-center gap-2 mb-3">
            <Flame className="size-5 text-[#ff6b6b]" />
            <h2 className="text-3xl lg:text-4xl font-bold text-[#1a1a1a]">
              Hot News
            </h2>
          </div>
          <div className="w-16 h-1 bg-[#ff6b6b] rounded-full" />
        </div>

        {/* News grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {articles.map((article, index) => (
            <Link
              key={article.slug}
              href={`/news/${article.slug}`}
              className="group bg-white rounded-lg p-5 border border-[#f1f5f9] hover:shadow-lg hover:shadow-[rgba(255,107,107,0.1)] hover:-translate-y-0.5 transition-all duration-200"
            >
              {/* NEW badge for first 3 items */}
              {index < 3 && (
                <div className="mb-3">
                  <span className="inline-block px-2 py-1 bg-[#ff6b6b] text-white text-[10px] font-bold rounded-full">
                    NEW
                  </span>
                </div>
              )}

              {/* Metadata */}
              <div className="flex items-center gap-2 mb-2">
                <span className="text-[10px] px-2 py-0.5 bg-[#f8fafc] text-[#64748b] rounded-full font-mono border border-[#f1f5f9]">
                  {article.tag}
                </span>
                <span className="text-[10px] text-[#94a3b8] font-mono">
                  {article.time || article.date}
                </span>
              </div>

              {/* Headline */}
              <h3 className="font-semibold text-[#1a1a1a] mb-2 group-hover:text-[#ff6b6b] transition-colors line-clamp-2 leading-snug">
                {article.title}
              </h3>

              {/* Description (if available) */}
              {article.summary && (
                <p className="text-sm text-[#64748b] line-clamp-2 leading-relaxed">
                  {article.summary}
                </p>
              )}
            </Link>
          ))}
        </div>

        {/* View all link */}
        <div className="mt-10 text-right">
          <Link
            href="/news"
            className="inline-flex items-center gap-2 text-sm text-[#64748b] hover:text-[#ff6b6b] transition-colors font-medium"
          >
            View all news
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
