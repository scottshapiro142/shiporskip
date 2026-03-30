import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { getToolBySlug, getRelatedTools, getToolIcon, getReviewerAvatar } from "@/lib/db/queries";
import type { SentimentSource } from "@/lib/data";
import { Globe, Search, MessageSquare as MsgIcon, BarChart3, Lightbulb } from "lucide-react";
import { Comments } from "@/components/comments";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { UserVote } from "@/components/user-vote";

export default async function ToolPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const tool = await getToolBySlug(slug);
  if (!tool) notFound();

  const shipCount = tool.reviews.filter((r) => r.verdict === "ship").length;
  const skipCount = tool.reviews.filter((r) => r.verdict === "skip").length;
  const consensus = shipCount > skipCount ? "ship" : "skip";
  const related = await getRelatedTools(tool.category, tool.slug);

  return (
    <div className="flex gap-8">
      {/* Main content */}
      <div className="flex-1 min-w-0 space-y-10">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="size-3.5" />
          Back
        </Link>

        <section>
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-3">
                <img
                  src={getToolIcon(tool.url, 128)}
                  alt={tool.name}
                  width={40}
                  height={40}
                  className="size-10 rounded-lg"
                />
                <h1 className="text-3xl font-bold tracking-tight">
                  {tool.name}
                </h1>
                <Badge variant="secondary">{tool.category}</Badge>
              </div>
              <p className="mt-2 text-lg text-muted-foreground">
                {tool.tagline}
              </p>
            </div>
            <div className="shrink-0 text-right">
              {consensus === "ship" ? (
                <div className="inline-flex items-center gap-2 rounded-lg bg-ship-bg border border-ship/20 px-4 py-2">
                  <span className="text-2xl font-bold text-ship">SHIP</span>
                </div>
              ) : (
                <div className="inline-flex items-center gap-2 rounded-lg bg-skip-bg border border-skip/20 px-4 py-2">
                  <span className="text-2xl font-bold text-skip">SKIP</span>
                </div>
              )}
              <p className="text-xs text-muted-foreground font-mono mt-1.5">
                {shipCount} ship / {skipCount} skip
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 mt-4">
            <a
              href={tool.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm text-primary hover:underline"
            >
              {tool.url.replace("https://", "")}
              <ExternalLink className="size-3" />
            </a>
            <span className="text-xs text-muted-foreground font-mono">
              Last updated on: {tool.date}
            </span>
            <span className="text-xs text-muted-foreground">
              {tool.pricing}
            </span>
          </div>
        </section>

        <section>
          <p className="text-sm text-muted-foreground leading-relaxed">
            {tool.summary}
          </p>
        </section>

        {/* User Vote */}
        <UserVote slug={slug} />

        <Separator />

        <section>
          <h2 className="text-sm font-mono text-muted-foreground uppercase tracking-widest mb-6">
            Panel Reviews
          </h2>
          <div className="space-y-4">
            {tool.reviews.map((review) => (
              <div
                key={review.reviewer.id}
                className="rounded-lg border border-border bg-card p-5"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <img
                      src={getReviewerAvatar(review.reviewer.avatar, 72)}
                      alt={review.reviewer.name}
                      className="size-9 rounded-full bg-muted"
                    />
                    <div>
                      <p className="font-medium text-sm text-card-foreground">
                        {review.reviewer.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {review.reviewer.role}
                      </p>
                    </div>
                  </div>
                  {review.verdict === "ship" ? (
                    <span className="text-xs font-bold uppercase tracking-wider text-ship bg-ship-bg border border-ship/20 px-2.5 py-1 rounded-md">
                      Ship
                    </span>
                  ) : (
                    <span className="text-xs font-bold uppercase tracking-wider text-skip bg-skip-bg border border-skip/20 px-2.5 py-1 rounded-md">
                      Skip
                    </span>
                  )}
                </div>
                <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
                  &ldquo;{review.take}&rdquo;
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Community Sentiment */}
        {tool.sentiment && tool.sentiment.length > 0 && (
          <>
            <Separator />

            <section>
              <h2 className="text-sm font-mono text-muted-foreground uppercase tracking-widest mb-6">
                Community Sentiment
              </h2>

              {/* Overall bar */}
              {(() => {
                const total = tool.sentiment!.reduce((a, s) => a + s.sampleSize, 0);
                const avgPos = Math.round(
                  tool.sentiment!.reduce((a, s) => a + s.positive * s.sampleSize, 0) / total,
                );
                const avgNeg = Math.round(
                  tool.sentiment!.reduce((a, s) => a + s.negative * s.sampleSize, 0) / total,
                );
                const avgNeutral = 100 - avgPos - avgNeg;
                return (
                  <div className="rounded-lg border border-border bg-card p-4 mb-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium">Overall</span>
                      <span className="text-xs text-muted-foreground font-mono">
                        {total.toLocaleString()} mentions analyzed
                      </span>
                    </div>
                    <div className="flex h-3 rounded-full overflow-hidden bg-muted">
                      <div
                        className="bg-ship transition-all"
                        style={{ width: `${avgPos}%` }}
                      />
                      <div
                        className="bg-muted-foreground/30 transition-all"
                        style={{ width: `${avgNeutral}%` }}
                      />
                      <div
                        className="bg-skip transition-all"
                        style={{ width: `${avgNeg}%` }}
                      />
                    </div>
                    <div className="flex justify-between mt-2 text-xs text-muted-foreground">
                      <span className="text-ship">{avgPos}% positive</span>
                      <span>{avgNeutral}% neutral</span>
                      <span className="text-skip">{avgNeg}% negative</span>
                    </div>
                  </div>
                );
              })()}

              {/* Per-platform */}
              <div className="grid md:grid-cols-2 gap-3">
                {tool.sentiment!.map((s) => (
                  <div
                    key={s.platform}
                    className="rounded-lg border border-border bg-card p-4"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium">{s.platform}</span>
                      <span className="text-[10px] text-muted-foreground font-mono">
                        {s.sampleSize} mentions
                      </span>
                    </div>
                    <div className="flex h-2 rounded-full overflow-hidden bg-muted mb-2">
                      <div
                        className="bg-ship"
                        style={{ width: `${s.positive}%` }}
                      />
                      <div
                        className="bg-muted-foreground/30"
                        style={{ width: `${s.neutral}%` }}
                      />
                      <div
                        className="bg-skip"
                        style={{ width: `${s.negative}%` }}
                      />
                    </div>
                    <p className="text-xs text-muted-foreground italic leading-relaxed">
                      &ldquo;{s.topMention}&rdquo;
                    </p>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}

        {/* How We Review */}
        <Separator />

        <section>
          <h2 className="text-sm font-mono text-muted-foreground uppercase tracking-widest mb-6">
            How This Review Was Made
          </h2>
          <div className="grid md:grid-cols-2 gap-3">
            <div className="rounded-lg border border-border bg-card p-4">
              <div className="flex items-center gap-2 mb-2">
                <Search className="size-4 text-muted-foreground" />
                <span className="text-sm font-medium">Data Collection</span>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                We scan Reddit, X/Twitter, Hacker News, Product Hunt, and YouTube for real user
                opinions. No cherry-picking — we analyze all mentions within the past 30 days.
              </p>
            </div>
            <div className="rounded-lg border border-border bg-card p-4">
              <div className="flex items-center gap-2 mb-2">
                <BarChart3 className="size-4 text-muted-foreground" />
                <span className="text-sm font-medium">Sentiment Analysis</span>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Each mention is classified as positive, negative, or neutral using AI sentiment
                analysis. The top quotes are surfaced as representative samples.
              </p>
            </div>
            <div className="rounded-lg border border-border bg-card p-4">
              <div className="flex items-center gap-2 mb-2">
                <Globe className="size-4 text-muted-foreground" />
                <span className="text-sm font-medium">Hands-on Testing</span>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Every tool is tested with real use cases — sign up, build something, hit the
                edges. We don&apos;t just watch the demo, we use the product.
              </p>
            </div>
            <div className="rounded-lg border border-border bg-card p-4">
              <div className="flex items-center gap-2 mb-2">
                <Lightbulb className="size-4 text-muted-foreground" />
                <span className="text-sm font-medium">Panel Deliberation</span>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Each reviewer evaluates independently — community sentiment, hands-on testing,
                and their domain expertise all inform the verdict. Disagreements stay in.
              </p>
            </div>
          </div>
        </section>

        <Separator />

        <Comments slug={slug} type="tool" />
      </div>

      {/* Right sidebar */}
      <aside className="hidden lg:block w-64 shrink-0">
        <div className="sticky top-20 space-y-6">
          {/* Quick info */}
          <div className="rounded-lg border border-border bg-card p-4 space-y-3">
            <h3 className="text-xs font-mono text-muted-foreground uppercase tracking-widest">
              Quick Info
            </h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Category</span>
                <span className="text-card-foreground">{tool.category}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Pricing</span>
                <span className="text-card-foreground text-right text-xs">
                  {tool.pricing.split(" / ")[0]}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Reviewed</span>
                <span className="text-card-foreground font-mono text-xs">
                  {tool.date}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Verdict</span>
                {consensus === "ship" ? (
                  <span className="text-xs font-bold text-ship">SHIP</span>
                ) : (
                  <span className="text-xs font-bold text-skip">SKIP</span>
                )}
              </div>
            </div>
            <a
              href={tool.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-1.5 w-full rounded-md bg-foreground text-background px-3 py-1.5 text-xs font-medium hover:bg-foreground/90 transition-colors mt-2"
            >
              Visit site
              <ExternalLink className="size-3" />
            </a>
          </div>

          {/* Related tools */}
          {related.length > 0 && (
            <div className="rounded-lg border border-border bg-card p-4 space-y-3">
              <h3 className="text-xs font-mono text-muted-foreground uppercase tracking-widest">
                More in {tool.category}
              </h3>
              <div className="space-y-2">
                {related.map((t) => {
                  const sc = t.reviews.filter(
                    (r) => r.verdict === "ship",
                  ).length;
                  const relConsensus =
                    sc > t.reviews.length / 2 ? "ship" : "skip";
                  return (
                    <Link
                      key={t.slug}
                      href={`/tool/${t.slug}`}
                      className="group block rounded-md border border-border p-3 hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <img
                            src={getToolIcon(t.url, 32)}
                            alt={t.name}
                            width={16}
                            height={16}
                            className="size-4 rounded"
                          />
                        <p className="text-sm font-medium text-card-foreground group-hover:text-foreground transition-colors">
                          {t.name}
                        </p>
                        </div>
                        {relConsensus === "ship" ? (
                          <span className="text-[10px] font-bold uppercase text-ship">
                            Ship
                          </span>
                        ) : (
                          <span className="text-[10px] font-bold uppercase text-skip">
                            Skip
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
                        {t.tagline}
                      </p>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
