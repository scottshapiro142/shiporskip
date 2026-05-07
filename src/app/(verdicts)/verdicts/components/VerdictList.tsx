'use client';

import Link from 'next/link';

interface Tool {
  slug: string;
  name: string;
  tagline: string;
  summary: string;
  category: string;
  date: string;
  verdict: string;
  shipCount: number;
  skipCount: number;
  score: number;
  totalReviews: number;
  isUnanimous: boolean;
  isSplit: boolean;
  reviews: Array<{
    verdict: string;
    score?: number;
    reviewer: {
      id: string;
      name: string;
    };
  }>;
}

interface VerdictListProps {
  toolsByMonth: Record<string, Tool[]>;
  stats: {
    total: number;
  };
}

export function VerdictList({ toolsByMonth, stats }: VerdictListProps) {
  const sortedMonths = Object.keys(toolsByMonth).sort().reverse();

  return (
    <>
      {/* List header */}
      <div className="grid grid-cols-[60px_1.6fr_1fr_120px_100px_90px_30px] gap-5 py-3 border-b border-[#241830] font-mono text-[10px] tracking-[0.14em] uppercase text-[#615469]">
        <div>№</div>
        <div>Tool · Summary</div>
        <div>Panel</div>
        <div>Category</div>
        <div>Score</div>
        <div className="text-right">Tally</div>
        <div></div>
      </div>

      <div className="flex flex-col">
        {sortedMonths.map((monthKey, monthIndex) => {
          const tools = toolsByMonth[monthKey];
          const [year, month] = monthKey.split('-');
          const monthName = new Date(parseInt(year), parseInt(month) - 1).toLocaleString('default', {
            month: 'long',
          });
          const monthShips = tools.filter((t) => t.verdict === 'ship').length;
          const monthSkips = tools.filter((t) => t.verdict === 'skip').length;
          const monthUnanimous = tools.filter((t) => t.isUnanimous).length;

          return (
            <div key={monthKey}>
              {/* Month marker */}
              <div className={`flex items-baseline gap-4 py-9 border-b border-[#241830] ${monthIndex > 0 ? 'mt-7 mb-3.5' : 'mt-1 mb-3.5'}`}>
                <h3 className="font-serif font-normal text-[48px] leading-none tracking-[-0.02em] m-0">
                  <em className="text-[oklch(0.72_0.28_340)] not-italic">{monthName}</em> {year}
                </h3>
                <div className="flex-1 text-right font-mono text-[10px] tracking-[0.12em] uppercase text-[#9B8FA8]">
                  {tools.length} verdicts · <span className="font-medium text-[#F2EAF5]">Ship {monthShips}</span> ·{" "}
                  <span className="font-medium text-[#F2EAF5]">Skip {monthSkips}</span> · {monthUnanimous} unanimous
                </div>
              </div>

              {/* Tools for this month */}
              {tools.map((tool, index) => {
                const globalIndex = stats.total - Object.values(toolsByMonth)
                  .slice(0, sortedMonths.indexOf(monthKey))
                  .flat()
                  .concat(tools.slice(0, index))
                  .length;

                const isFeatured = index === 0 && monthIndex === 0;

                return (
                  <Link
                    key={tool.slug}
                    href={`/tool/${tool.slug}`}
                    className={`grid grid-cols-[60px_1.6fr_1fr_120px_100px_90px_30px] gap-5 items-center py-5.5 border-b border-[#33223F] relative cursor-pointer transition-all duration-150 hover:bg-gradient-to-r hover:from-black/30 hover:to-transparent ${
                      tool.verdict === 'ship' ? 'before:bg-[oklch(0.78_0.18_150)] before:opacity-40' : tool.verdict === 'skip' ? 'before:bg-[oklch(0.68_0.22_25)] before:opacity-40' : ''
                    } before:absolute before:left-[-20px] before:top-0 before:bottom-0 before:w-[3px] before:bg-transparent hover:before:opacity-100 ${isFeatured ? 'featured-row' : ''}`}
                  >
                    {isFeatured && (
                      <span className="absolute top-5 right-15 font-mono text-[9px] tracking-[0.14em] uppercase text-[oklch(0.72_0.28_340)] flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-[oklch(0.72_0.28_340)] shadow-[0_0_10px_oklch(0.72_0.28_340)]"></span>
                        Today's drop
                      </span>
                    )}

                    <div className="font-mono text-[11px] tracking-[0.08em] text-[#615469]">
                      № {globalIndex}
                    </div>

                    <div className="flex flex-col gap-1 min-w-0">
                      <div className={`font-serif text-[28px] leading-none tracking-[-0.02em] text-[#F2EAF5] flex items-baseline gap-2.5 ${isFeatured ? 'text-[36px]' : ''} ${isFeatured ? 'flex-wrap row-gap-1.5' : ''}`}>
                        {tool.name}
                        <span
                          className={`font-mono text-[10px] tracking-[0.14em] uppercase not-italic px-1.5 py-0.5 ${
                            tool.verdict === 'ship'
                              ? 'bg-[oklch(0.78_0.18_150)] text-[oklch(0.22_0.06_150)]'
                              : 'bg-[oklch(0.68_0.22_25)] text-[#2A0707]'
                          } ${isFeatured ? 'self-center' : ''}`}
                        >
                          {tool.verdict === 'ship' ? '◆ Ship' : '✕ Skip'}
                        </span>
                      </div>
                      <div
                        className={`text-[13px] leading-[1.45] text-[#9B8FA8] max-w-[54ch] ${
                          isFeatured ? 'line-clamp-2' : 'line-clamp-1'
                        }`}
                      >
                        {tool.summary}
                      </div>
                    </div>

                    <div className="flex gap-1 items-center">
                      {tool.reviews.map((review, i) => {
                        const reviewerInitial = review.reviewer?.id?.[0]?.toUpperCase() || '?';
                        return (
                          <span
                            key={i}
                            className={`min-w-7 h-6.5 px-1 flex items-center justify-center font-mono text-[10px] font-bold border border-[#33223F] ${
                              review.verdict === 'ship'
                                ? 'bg-[oklch(0.78_0.18_150)] text-[oklch(0.22_0.06_150)] border-transparent'
                                : 'bg-[oklch(0.68_0.22_25)] text-[#2A0707] border-transparent'
                            }`}
                            title={review.reviewer?.name || 'Unknown Reviewer'}
                            data-role={review.reviewer?.id || 'unknown'}
                          >
                            {typeof review.score === "number" ? review.score : reviewerInitial}
                          </span>
                        );
                      })}
                    </div>

                    <div className="font-mono text-[10px] tracking-[0.1em] uppercase text-[#9B8FA8]">
                      {tool.category}
                      <span className="block text-[#615469] mt-1 text-[10px] tracking-[0.08em]">
                        {tool.tagline}
                      </span>
                    </div>

                    <div className="font-serif text-[28px] tracking-[-0.02em] text-[#F2EAF5] text-right leading-none">
                      {tool.score}
                      <span className="block font-mono text-[9px] tracking-[0.12em] text-[#615469] mt-1.5 not-italic uppercase">
                        / 100
                      </span>
                    </div>

                    <div className="font-serif text-[24px] tracking-[-0.02em] text-right leading-none">
                      <span className={tool.verdict === 'ship' ? 'text-[oklch(0.78_0.18_150)]' : 'text-[oklch(0.68_0.22_25)]'}>
                        {tool.shipCount}
                      </span>
                      –
                      <span className={tool.verdict === 'skip' ? 'text-[oklch(0.68_0.22_25)]' : 'text-[oklch(0.78_0.18_150)]'}>
                        {tool.skipCount}
                      </span>
                      <span className="block font-mono text-[9px] tracking-[0.12em] text-[#615469] mt-1.5 uppercase">
                        {new Date(tool.date).getDate()}
                      </span>
                    </div>

                    <div className="w-7 h-7 border border-[#33223F] flex items-center justify-center text-[#9B8FA8] font-mono text-[12px] ml-auto hover:border-[oklch(0.72_0.28_340)] hover:text-[oklch(0.72_0.28_340)] transition-colors">
                      →
                    </div>
                  </Link>
                );
              })}
            </div>
          );
        })}
      </div>

      {/* Load more */}
      <div className="mt-10 flex justify-between items-center py-5 border-t border-[#241830]">
        <button className="bg-gradient-to-br from-[oklch(0.72_0.28_340)] to-[oklch(0.55_0.24_300)] text-white border-none px-7 py-4 font-sans font-semibold text-[14px] cursor-pointer shadow-[0_10px_30px_-8px_oklch(0.60_0.28_335_/_0.7),inset_0_1px_0_rgba(255,255,255,0.15)] inline-flex items-center gap-3.5 hover:scale-105 transition-transform">
          <span>Load more verdicts</span>
          <span className="font-mono text-[11px] opacity-80 tracking-[0.08em] border-l border-white/20 pl-3.5">↓</span>
        </button>
        <div className="font-mono text-[11px] tracking-[0.12em] uppercase text-[#9B8FA8]">
          Showing <span className="font-medium text-[#F2EAF5]">{Object.values(toolsByMonth).flat().length}</span> of{" "}
          <span className="font-medium text-[#F2EAF5]">{stats.total}</span> · Page{" "}
          <span className="font-medium text-[#F2EAF5]">1 / {Math.ceil(stats.total / 20)}</span>
        </div>
      </div>
    </>
  );
}
