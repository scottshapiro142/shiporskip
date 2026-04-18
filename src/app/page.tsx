import { Badge } from "@/components/ui/badge";
import { getLatestTools, getNewsArticles, getFeaturedShippyAward, getToolIcon } from "@/lib/db/queries";
import { Flame, ArrowRight, Rocket, XCircle } from "lucide-react";
import Link from "next/link";
// import { HeroBanner } from "@/components/hero-banner"; // Preserved for rollback
import { HeroVariants } from "@/components/hero/hero-variants";
import { ToolIcon } from "@/components/tool-icon";

// Force dynamic rendering to fetch fresh data on each request
export const dynamic = 'force-dynamic';

export default async function Home() {
  const [tools, newsArticles, featuredAward] = await Promise.all([
    getLatestTools(),
    getNewsArticles(),
    getFeaturedShippyAward(),
  ]);

  // Prepare hero data from the 5 most recent tools
  const heroTools = tools.slice(0, 5).map((t) => {
    const shipCount = t.reviews.filter((r) => r.verdict === "ship").length;
    const topReview = t.reviews[0];
    return {
      type: "tool" as const,
      slug: t.slug,
      name: t.name,
      tagline: t.tagline,
      summary: t.summary,
      url: t.url,
      category: t.category,
      pricing: t.pricing,
      verdict: shipCount > t.reviews.length / 2 ? ("ship" as const) : ("skip" as const),
      shipCount,
      totalReviews: t.reviews.length,
      iconUrl: getToolIcon(t.url, 128),
      topQuote: topReview?.take ?? null,
      topReviewer: topReview?.reviewer.name ?? null,
    };
  });

  // Add featured award as first slide if it exists
  const heroSlides = featuredAward
    ? [
        {
          type: "award" as const,
          slug: featuredAward.slug,
          name: featuredAward.name,
          tagline: featuredAward.tagline,
          url: featuredAward.url,
          weekStart: featuredAward.weekStart,
          year: featuredAward.year,
          displayTitle: featuredAward.displayTitle,
          panelistQuotes: featuredAward.panelistQuotes,
        },
        ...heroTools,
      ]
    : heroTools;

  const latestTools = tools.filter((t) => !heroTools.some((h) => h.slug === t.slug && h.type === "tool"));

  return (
    <div className="space-y-6">
      <HeroVariants slides={heroSlides} />

      <hr className="border-border" />

      <div className="flex gap-8">
        {/* ── Main column ── */}
        <div className="flex-1 min-w-0">
          <h2 className="text-lg font-bold tracking-tight mb-4">
            Latest Reviews
          </h2>

          <div className="space-y-3">
            {latestTools.map((tool, i) => {
              const shipCount = tool.reviews.filter((r) => r.verdict === "ship").length;
              const skipCount = tool.reviews.length - shipCount;
              const consensus = shipCount > skipCount ? "ship" : "skip";
              return (
                <Link
                  key={tool.slug}
                  href={`/tool/${tool.slug}`}
                  className="group flex items-start gap-4 p-4 hover:bg-card/50 rounded-lg border border-border transition-all duration-200"
                >
                  <ToolIcon
                    url={tool.url}
                    name={tool.name}
                    size={64}
                    className="size-12 rounded-xl bg-muted shrink-0 mt-0.5"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-card-foreground group-hover:text-foreground transition-colors">
                        {tool.name}
                      </h3>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1 line-clamp-1">
                      {tool.tagline}
                    </p>
                    <div className="flex items-center gap-2 mt-1.5">
                      {tool.reviews.slice(0, 3).map((r) => (
                        <Badge key={r.reviewer.id} variant="outline" className="text-[10px] px-1.5 py-0">
                          {(r.reviewer?.name || "").replace("The ", "")}
                        </Badge>
                      ))}
                      <span className="text-[10px] text-muted-foreground font-mono">
                        {tool.category}
                      </span>
                      <span className="text-[10px] text-muted-foreground/60 font-mono">
                        Reviewed {tool.date}
                      </span>
                      {tool.aiType === "ai-native" && (
                        <span className="text-[9px] text-ship font-mono">AI</span>
                      )}
                      {tool.aiType === "ai-integrated" && (
                        <span className="text-[9px] text-muted-foreground font-mono">AI+</span>
                      )}
                    </div>
                  </div>
                  <div className="shrink-0 flex items-center gap-3 mt-1">
                    <div className={`flex flex-col items-center gap-0.5 rounded-lg border px-3 py-2 ${
                      consensus === "ship"
                        ? "border-ship/20 hover:bg-ship-bg"
                        : "border-skip/20 hover:bg-skip-bg"
                    }`}>
                      {consensus === "ship" ? (
                        <Rocket className="size-4 text-ship" />
                      ) : (
                        <XCircle className="size-4 text-skip" />
                      )}
                      <span className={`text-xs font-bold font-mono ${
                        consensus === "ship" ? "text-ship" : "text-skip"
                      }`}>
                        {shipCount}
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>

          <div className="mt-6 text-right">
            <Link
              href="/tools"
              className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              View all reviews
              <ArrowRight className="size-3.5" />
            </Link>
          </div>
        </div>

        {/* ── Right sidebar ── */}
        <aside className="hidden lg:block w-64 shrink-0">
          <div className="sticky top-20 space-y-6">
            {/* Hot News */}
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Flame className="size-4 text-orange-500" />
                <h3 className="text-sm font-bold">Hot News</h3>
              </div>
              <div className="space-y-4">
                {newsArticles.slice(0, 5).map((article) => (
                  <Link
                    key={article.slug}
                    href={`/news/${article.slug}`}
                    className="group block"
                  >
                    <div className="flex items-center gap-1.5 mb-1">
                      <Badge variant="outline" className="text-[9px] px-1.5 py-0">
                        {article.tag}
                      </Badge>
                      <span className="text-[10px] text-muted-foreground font-mono">
                        {article.time || article.date}
                      </span>
                    </div>
                    <p className="text-sm font-medium text-card-foreground group-hover:text-foreground transition-colors leading-snug line-clamp-2">
                      {article.title}
                    </p>
                  </Link>
                ))}
              </div>
              <Link
                href="/news"
                className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors mt-4"
              >
                View all
                <ArrowRight className="size-3" />
              </Link>
            </div>

            {/* Submit CTA */}
            <div className="rounded-lg border border-border bg-card p-4">
              <p className="text-sm font-medium mb-1">Know a tool worth reviewing?</p>
              <p className="text-xs text-muted-foreground mb-3">
                Submit it and our panel will give their verdict.
              </p>
              <Link
                href="/submit"
                className="flex items-center justify-center w-full rounded-md bg-foreground text-background px-3 py-2 text-xs font-medium hover:bg-foreground/90 transition-colors"
              >
                Submit a tool
              </Link>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
