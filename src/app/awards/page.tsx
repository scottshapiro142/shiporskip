import { getAllShippyAwards } from "@/lib/db/queries";
import { ToolIcon } from "@/components/tool-icon";
import Link from "next/link";
import { Trophy, Calendar } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Shippy Awards — Ship or Skip",
  description: "Weekly awards given by our panel to the best and brightest AI tools.",
};

export default async function AwardsPage() {
  const awards = await getAllShippyAwards();

  // Group by year
  const byYear = new Map<number, typeof awards>();
  for (const award of awards) {
    if (!byYear.has(award.year)) {
      byYear.set(award.year, []);
    }
    byYear.get(award.year)!.push(award);
  }

  // Sort years descending
  const years = Array.from(byYear.keys()).sort((a, b) => b - a);

  return (
    <div className="pt-10">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <Trophy className="size-6 text-amber-500" />
          <h1 className="text-2xl font-bold tracking-tight">Shippy Awards</h1>
        </div>
        <p className="text-sm text-muted-foreground">
          Weekly awards given by our panel to the best and brightest AI tools.
          {" "}{awards.length} awards given.
        </p>
      </div>

      {years.length === 0 ? (
        <div className="rounded-lg border border-border bg-card p-8 text-center">
          <p className="text-sm text-muted-foreground">
            No Shippy Awards have been given yet. Check back soon!
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          {years.map((year) => (
            <div key={year}>
              <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                {year}
                <span className="text-xs font-normal text-muted-foreground">
                  ({byYear.get(year)!.length} awards)
                </span>
              </h2>
              <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
                {byYear.get(year)!.map((award) => (
                  <Link
                    key={`${award.slug}-${award.weekStart}`}
                    href={`/tool/${award.slug}`}
                    className="group rounded-lg border border-amber-500/20 bg-card p-4 hover:border-amber-500/40 transition-all flex flex-col"
                  >
                    <div className="flex items-start gap-3 mb-2">
                      <ToolIcon
                        url={award.url}
                        name={award.name}
                        size={64}
                        className="size-10 rounded-lg bg-muted shrink-0 mt-0.5"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold text-sm text-card-foreground group-hover:text-foreground transition-colors truncate">
                            {award.name}
                          </h3>
                          {award.featured && (
                            <span className="text-[9px] font-bold uppercase text-amber-500 border border-amber-500/30 px-1.5 py-0.5 rounded shrink-0">
                              Featured
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] text-muted-foreground">
                          {award.category}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <Trophy className="size-3.5 text-amber-500" />
                        <span className="text-[9px] font-bold text-amber-500">
                          {year}
                        </span>
                      </div>
                    </div>

                    <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2 flex-1 mb-2">
                      {award.tagline}
                    </p>

                    {award.displayTitle && (
                      <p className="text-xs text-amber-500 italic line-clamp-1 mb-2">
                        &ldquo;{award.displayTitle}&rdquo;
                      </p>
                    )}

                    {award.panelistQuotes && award.panelistQuotes.length > 0 && (
                      <div className="pt-2 border-t border-border space-y-1 mb-3">
                        {award.panelistQuotes.slice(0, 2).map((quote, idx) => (
                          <p key={idx} className="text-[10px] text-muted-foreground line-clamp-1">
                            <span className="font-medium">{quote.reviewerName}:</span> {quote.quote}
                          </p>
                        ))}
                      </div>
                    )}

                    <div className="pt-2 border-t border-border flex items-center justify-between">
                      <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                        <Calendar className="size-3" />
                        Week of {award.weekStart}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
