import { Badge } from "@/components/ui/badge";

import { getToolBySlug, getRelatedTools, getToolIcon, getReviewerAvatar, getShippyAwardForTool, getAllReviewVoteCounts } from "@/lib/db/queries";
import { ToolIcon } from "@/components/tool-icon";
import { CommunitySection } from "@/components/community-section";
import { ShippyAwardSection } from "@/components/shippy-award-section";
import { ToolBookmarkButton } from "./bookmark-button";
import { ReviewVoteButtons } from "@/components/review-vote-buttons";
import { RelatedToolTracker } from "@/components/related-tool-tracker";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ExternalLink, Globe, Rocket, XCircle, Calendar, Tag, DollarSign, BarChart3, Trophy, ThumbsUp, ThumbsDown } from "lucide-react";
import type { Metadata } from "next";
import "client-only"; // Track sentiment section views on client

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const tool = await getToolBySlug(slug);
  const award = await getShippyAwardForTool(slug);
  if (!tool) return {};
  return {
    title: `${tool.name} — ${award ? "Shippy Award Winner" : "Ship or Skip"}`,
    description: tool.tagline,
    openGraph: award
      ? { images: [{ url: `/api/og/award/${slug}`, width: 630, height: 630 }] }
      : undefined,
  };
}

export default async function ToolPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const tool = await getToolBySlug(slug);
  const award = await getShippyAwardForTool(slug);
  if (!tool) notFound();

  const shipCount = tool.reviews.filter((r) => r.verdict === "ship").length;
  const skipCount = tool.reviews.filter((r) => r.verdict === "skip").length;
  const consensus = shipCount > skipCount ? "ship" : "skip";
  const related = await getRelatedTools(tool.category, tool.slug);
  const voteCounts = await getAllReviewVoteCounts(slug);

  // Track sentiment section views (client-side)
  const SentimentTracker = () => {
    if (tool.sentiment && tool.sentiment.length > 0) {
      import("@vercel/analytics/react").then(({ track }) => {
        track("sentiment_viewed", {
          toolSlug: slug,
          platforms: tool.sentiment!.map(s => s.platform),
          platformCount: tool.sentiment!.length,
        });
      });
    }
    return null;
  };

  return (
    <div className="flex gap-10 pt-10 overflow-hidden">
      {/* ── Main content ── */}
      <div className="flex-1 min-w-0">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6"
        >
          <ArrowLeft className="size-3.5" />
          Back to reviews
        </Link>

        {/* Header: icon + name + tagline + bookmark */}
        <div className="flex items-start gap-4 mb-8">
          <ToolIcon
            url={tool.url}
            name={tool.name}
            size={128}
            className="size-12 rounded-xl bg-muted shrink-0 mt-1"
          />
          <div className="flex-1 min-w-0">
            <h1 className="text-xl font-bold tracking-tight">{tool.name}</h1>
            <p className="text-sm text-muted-foreground mt-0.5">{tool.tagline}</p>
          </div>
          <ToolBookmarkButton slug={tool.slug} name={tool.name} url={tool.url} category={tool.category} />
        </div>


        {/* Description */}
        <p className="text-sm text-muted-foreground leading-relaxed mb-6">
          {tool.summary}
        </p>


        {/* Panel Reviews */}
        <section className="mb-8">
          <h2 className="text-sm font-mono text-foreground uppercase tracking-widest mb-4">
            Panel Reviews
          </h2>
          <div className="grid md:grid-cols-4 gap-3">
            {tool.reviews.map((review) => {
              const votes = voteCounts[review.reviewer.id] || { helpful: 0, not_helpful: 0 };
              return (
                <div
                  key={review.reviewer.id}
                  className="rounded-lg border border-border bg-card p-4 flex flex-col"
                >
                  <div className="flex items-center gap-2.5 mb-3">
                    <img
                      src={getReviewerAvatar(review.reviewer.avatar, 72)}
                      alt={review.reviewer.name}
                      className="size-8 rounded-full bg-muted"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-xs text-card-foreground">
                        {review.reviewer.name}
                      </p>
                      <p className="text-[10px] text-muted-foreground">
                        {review.reviewer.role}
                      </p>
                    </div>
                    {review.verdict === "ship" ? (
                      <span className="text-[10px] font-bold uppercase tracking-wider text-ship bg-ship-bg border border-ship/20 px-2 py-0.5 rounded">
                        Ship
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold uppercase tracking-wider text-skip bg-skip-bg border border-skip/20 px-2 py-0.5 rounded">
                        Skip
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed flex-1 mb-3">
                    &ldquo;{review.take}&rdquo;
                  </p>
                  <ReviewVoteButtons
                    toolSlug={tool.slug}
                    reviewerId={review.reviewer.id}
                    helpful={votes.helpful}
                    notHelpful={votes.not_helpful}
                  />
                </div>
              );
            })}
          </div>
        </section>

        {/* Community Sentiment */}
        {tool.sentiment && tool.sentiment.length > 0 && (
          <section className="mb-8">
            <SentimentTracker />
            <h2 className="text-sm font-mono text-foreground uppercase tracking-widest mb-4">
              Community Sentiment
            </h2>
            <div className="text-xs text-muted-foreground italic mb-4">
              *AI-estimated based on web search. Not scraped from social platforms.
            </div>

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
                      {total.toLocaleString()} mentions
                    </span>
                  </div>
                  <div className="flex h-2.5 rounded-full overflow-hidden bg-muted relative">
                    <div className="bg-ship transition-all" style={{ width: `${avgPos}%` }} />
                    <div className="bg-muted-foreground/30 transition-all" style={{ width: `${avgNeutral}%` }} />
                    <div className="bg-skip transition-all" style={{ width: `${avgNeg}%` }} />
                  </div>
                  <div className="relative mt-2 text-xs text-muted-foreground h-4">
                    <span className="absolute left-0 text-ship">{avgPos}% positive</span>
                    <span className="absolute" style={{ left: `${avgPos}%`, transform: 'translateX(-50%)' }}>{avgNeutral}% neutral</span>
                    <span className="absolute right-0 text-skip">{avgNeg}% negative</span>
                  </div>
                </div>
              );
            })()}

            <div className="flex gap-3 flex-wrap">
              {tool.sentiment!.map((s) => (
                <div key={s.platform} className="rounded-lg border border-border bg-card p-4 flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">{s.platform}</span>
                    <span className="text-[10px] text-muted-foreground font-mono">{s.sampleSize} mentions</span>
                  </div>
                  <div className="flex h-1.5 rounded-full overflow-hidden bg-muted relative mb-2">
                    <div className="bg-ship" style={{ width: `${s.positive}%` }} />
                    <div className="bg-muted-foreground/30" style={{ width: `${s.neutral}%` }} />
                    <div className="bg-skip" style={{ width: `${s.negative}%` }} />
                  </div>
                  <div className="relative mb-2 text-[10px] text-muted-foreground h-3">
                    <span className="absolute left-0 text-ship">{s.positive}%</span>
                    <span className="absolute" style={{ left: `${s.positive}%`, transform: 'translateX(-50%)' }}>{s.neutral}%</span>
                    <span className="absolute right-0 text-skip">{s.negative}%</span>
                  </div>
                  <p className="text-xs text-muted-foreground italic leading-relaxed">
                    &ldquo;{s.topMention}&rdquo;
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}


        <CommunitySection slug={slug} />
      </div>

      {/* ── Right sidebar ── */}
      <aside className="hidden lg:block w-56 shrink-0">
        <div className="sticky top-20 space-y-5">
          {/* Verdict card */}
          <div className={`rounded-lg border p-4 text-center ${
            consensus === "ship"
              ? "border-ship/20 bg-ship-bg"
              : "border-skip/20 bg-skip-bg"
          }`}>
            <p className="text-xs text-muted-foreground font-mono uppercase tracking-widest mb-1">
              Panel Verdict
            </p>
            <div className="flex items-center justify-center gap-2">
              {consensus === "ship" ? (
                <Rocket className="size-5 text-ship" />
              ) : (
                <XCircle className="size-5 text-skip" />
              )}
              <span className={`text-2xl font-black uppercase ${
                consensus === "ship" ? "text-ship" : "text-skip"
              }`}>
                {consensus}
              </span>
            </div>
            <p className="text-xs text-muted-foreground font-mono mt-1">
              {shipCount} ship &middot; {skipCount} skip
            </p>
          </div>

          {/* Shippy Award (sidebar compact) — only if tool has an actual award */}
          {award && (
            <div className="rounded-lg border border-amber-500/30 bg-card p-3 space-y-3">
              <div className="flex items-center gap-1.5">
                <Trophy className="size-3.5 text-amber-500" />
                <h3 className="text-xs font-mono text-amber-500 uppercase tracking-widest">
                  Shippy Award
                </h3>
              </div>
              <img
                src={`/api/og/award/${slug}`}
                alt={`Shippy Award ${award.weekStart}`}
                className="w-full rounded-md border border-border"
              />
              <p className="text-[10px] text-muted-foreground text-center">
                Week of {award.weekStart}
              </p>
              {award.panelistQuotes && award.panelistQuotes.length > 0 && (
                <div className="pt-2 border-t border-border space-y-1">
                  {award.panelistQuotes.slice(0, 2).map((quote, idx) => (
                    <p key={idx} className="text-[10px] text-muted-foreground italic line-clamp-2">
                      &ldquo;{quote.quote}&rdquo;
                    </p>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Tool Info */}
          <div className="rounded-lg border border-border bg-card p-4 space-y-3">
            <h3 className="text-xs font-mono text-foreground uppercase tracking-widest">
              Tool Info
            </h3>
            <div className="space-y-2.5">
              <div className="flex items-center gap-2.5 text-sm">
                <Globe className="size-3.5 text-muted-foreground shrink-0" />
                <a
                  href={tool.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-muted-foreground hover:text-foreground transition-colors truncate"
                >
                  {(tool.url ?? "").replace("https://", "")}
                </a>
              </div>
              <div className="flex items-center gap-2.5 text-sm">
                <Tag className="size-3.5 text-muted-foreground shrink-0" />
                <Link href={`/tools?category=${encodeURIComponent(tool.category)}`} className="text-muted-foreground hover:text-foreground transition-colors">
                  {tool.category}
                </Link>
              </div>
              <div className="flex items-center gap-2.5 text-sm">
                <DollarSign className="size-3.5 text-muted-foreground shrink-0" />
                <span className="text-muted-foreground">{tool.pricing}</span>
              </div>
              <div className="flex items-center gap-2.5 text-sm">
                <Calendar className="size-3.5 text-muted-foreground shrink-0" />
                <span className="text-muted-foreground">Reviewed {tool.date}</span>
              </div>
              <div className="flex items-center gap-2.5 text-sm">
                <BarChart3 className="size-3.5 text-muted-foreground shrink-0" />
                <span className="text-muted-foreground">{tool.reviews.length} panel reviews</span>
              </div>
            </div>
          </div>

          {/* Similar Products */}
          {related.length > 0 && (
            <div className="rounded-lg border border-border bg-card p-4 space-y-3">
              <h3 className="text-xs font-mono text-foreground uppercase tracking-widest">
                Similar Products
              </h3>
              <div className="space-y-2.5">
                {related.slice(0, 5).map((t) => {
                  const sc = t.reviews.filter((r) => r.verdict === "ship").length;
                  const relConsensus = sc > t.reviews.length / 2 ? "ship" : "skip";
                  return (
                    <div key={t.slug} className="relative">
                      <RelatedToolTracker toolSlug={slug} relatedSlug={t.slug} />
                      <Link
                        href={`/tool/${t.slug}`}
                        className="group flex items-start gap-2.5 hover:bg-muted/50 -mx-2 px-2 py-1.5 rounded-md transition-colors"
                      >
                        <ToolIcon
                          url={t.url}
                          name={t.name}
                          size={32}
                          className="size-8 rounded-lg bg-muted shrink-0 mt-0.5"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-card-foreground group-hover:text-foreground transition-colors">
                            {t.name}
                          </p>
                          <p className="text-xs text-muted-foreground line-clamp-1">
                            {t.tagline}
                          </p>
                        </div>
                        {relConsensus === "ship" ? (
                          <span className="text-[9px] font-bold uppercase text-ship mt-1 shrink-0">Ship</span>
                        ) : (
                          <span className="text-[9px] font-bold uppercase text-skip mt-1 shrink-0">Skip</span>
                        )}
                      </Link>
                    </div>
                  );
                })}
              </div>
              {related.length > 5 && (
                <Link
                  href={`/tools?category=${encodeURIComponent(tool.category)}`}
                  className="block text-xs text-muted-foreground hover:text-foreground transition-colors pt-1"
                >
                  View all {related.length} →
                </Link>
              )}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
