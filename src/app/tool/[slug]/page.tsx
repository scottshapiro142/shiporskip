import { getToolBySlug, getRelatedTools, getReviewerAvatar, getShippyAwardForTool, getAllReviewVoteCounts, getLatestTools, getAllShippyAwards } from "@/lib/db/queries";
import { getReviewScore } from "@/lib/data";
import { CommunitySection } from "@/components/community-section";
import { ToolBookmarkButton } from "./bookmark-button";
import { ReviewVoteButtons } from "@/components/review-vote-buttons";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";

/** Stable color for a tool name */
function toolColor(name: string) {
  const colors = [
    "#6c5ce7", "#e17055", "#00b894", "#0984e3",
    "#d63031", "#a29bfe", "#fd79a8", "#00cec9",
    "#e84393", "#6ab04c", "#f9ca24", "#7158e2",
  ];
  let hash = 0;
  for (const ch of name) hash = (hash * 31 + ch.charCodeAt(0)) | 0;
  return colors[Math.abs(hash) % colors.length];
}

function ToolInitial({ name, size = 64 }: { name: string; size?: number }) {
  const letter = (name || "?").charAt(0).toUpperCase();
  const bg = toolColor(name);
  return (
    <span
      className="rounded-2xl text-white font-bold flex items-center justify-center shrink-0"
      style={{ backgroundColor: bg, width: size, height: size, fontSize: size * 0.44 }}
    >
      {letter}
    </span>
  );
}

function SmallToolInitial({ name }: { name: string }) {
  const letter = (name || "?").charAt(0).toUpperCase();
  const bg = toolColor(name);
  return (
    <span
      className="size-7 rounded-lg text-white font-bold flex items-center justify-center shrink-0"
      style={{ backgroundColor: bg, fontSize: 11 }}
    >
      {letter}
    </span>
  );
}

const REVIEWER_COLORS: Record<string, string> = {
  builder: "#7c5cff",
  skeptic: "#f59e0b",
  futurist: "#10b981",
  creator: "#fdcb6e",
  founder: "#0984e3",
  pm: "#d63031",
  designer: "#a29bfe",
};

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
  const [tool, award, voteCounts, allTools, allAwards] = await Promise.all([
    getToolBySlug(slug),
    getShippyAwardForTool(slug),
    getAllReviewVoteCounts(slug),
    getLatestTools(),
    getAllShippyAwards(),
  ]);
  if (!tool) notFound();

  const shipCount = tool.reviews.filter((r) => r.verdict === "ship").length;
  const skipCount = tool.reviews.length - shipCount;
  const verdict = shipCount > skipCount ? "Ship" : "Skip";
  const related = await getRelatedTools(tool.category, tool.slug);

  const reviewScores = tool.reviews.map((r) => getReviewScore(r));
  const aggregateScore = reviewScores.length
    ? Math.round(reviewScores.reduce((a, b) => a + b, 0) / reviewScores.length)
    : 50;
  const productSchema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: tool.name,
    description: tool.tagline,
    url: tool.url,
    category: tool.category,
    offers: { "@type": "Offer", priceCurrency: "USD", price: tool.pricing },
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: aggregateScore,
      bestRating: 100,
      worstRating: 0,
      ratingCount: tool.reviews.length,
    },
    review: tool.reviews.map((r, i) => ({
      "@type": "Review",
      author: { "@type": "Person", name: r.reviewer.name },
      reviewRating: {
        "@type": "Rating",
        ratingValue: reviewScores[i],
        bestRating: 100,
        worstRating: 0,
      },
      reviewBody: r.take,
    })),
  };

  // Sidebar data
  const recentVerdicts = allTools.slice(0, 5).map((t) => {
    const ships = t.reviews.filter((r) => r.verdict === "ship").length;
    return { slug: t.slug, name: t.name, verdict: ships > t.reviews.length / 2 ? "Ship" : "Skip" };
  });
  const hallOfFame = allAwards.slice(0, 4);

  return (
    <div className="flex flex-col lg:flex-row gap-5 items-start">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }}
      />
      {/* ═══ MAIN COLUMN ═══ */}
      <div className="flex-1 min-w-0 space-y-4">

        {/* ── Hero card ── */}
        <div className="rounded-2xl border border-gray-200 bg-white p-4 sm:p-7">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-[12.5px] text-gray-500 mb-4">
            <Link href="/" className="hover:text-[#6366f1] transition-colors">Reviews</Link>
            <span>/</span>
            <Link href={`/tools?category=${encodeURIComponent(tool.category)}`} className="hover:text-[#6366f1] transition-colors">{tool.category.toUpperCase()}</Link>
            <span>/</span>
            <span className="text-gray-900">{tool.name}</span>
          </div>

          <div className="flex flex-col sm:flex-row items-start gap-4 sm:gap-5">
            <ToolInitial name={tool.name} />
            <div className="flex-1 min-w-0 w-full">
              <div className="flex gap-2 items-center mb-2 flex-wrap">
                {award && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#5558e3] bg-[#efecff] rounded-full px-2.5 py-1 uppercase tracking-wider">
                    &#127942; SHIPPY AWARD WINNER
                  </span>
                )}
                <span className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider">
                  {tool.category}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl sm:text-4xl font-bold text-gray-900 tracking-tight">{tool.name}</h1>
                <ToolBookmarkButton slug={tool.slug} name={tool.name} url={tool.url} category={tool.category} />
              </div>
              <p className="text-base text-gray-600 mt-1.5 leading-relaxed">{tool.tagline}</p>
              <div className="flex flex-wrap gap-3 sm:gap-6 mt-3 sm:mt-4 text-[12px] sm:text-[13px] text-gray-500">
                <span><b className="text-gray-900 font-semibold">Price</b> — {tool.pricing}</span>
                <span><b className="text-gray-900 font-semibold">Reviewed</b> — {tool.date}</span>
              </div>
            </div>
            <div className="flex flex-row sm:flex-col gap-2 sm:gap-2.5 shrink-0 items-start sm:items-end flex-wrap">
              <span className={`text-sm font-semibold px-4 py-1.5 rounded-full ${
                verdict === "Ship" ? "text-[#5558e3] bg-[#eeeefe]" : "text-gray-500 bg-gray-100"
              }`}>
                Verdict — {verdict}
              </span>
              <div className="flex gap-2">
                <span className="text-xs font-semibold text-[#5558e3] bg-[#eeeefe] rounded-full px-3 py-1">
                  ▲ {shipCount} Ships
                </span>
                <span className="text-xs font-semibold text-gray-500 bg-gray-100 rounded-full px-3 py-1">
                  — {skipCount} Skips
                </span>
              </div>
              <a
                href={tool.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[#6366f1] hover:bg-[#5558e3] text-white px-5 py-2.5 text-sm font-semibold transition-colors"
              >
                Visit {(tool.url ?? "").replace("https://", "").split("/")[0]} <ArrowRight className="size-3.5" />
              </a>
            </div>
          </div>
        </div>

        {/* ── Panel's Take (summary) ── */}
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-[11px] font-semibold text-gray-900 uppercase tracking-wider mb-2.5">The Panel&apos;s Take</p>
          <p className="text-base text-gray-600 leading-relaxed" style={{ textWrap: "pretty" }}>{tool.summary}</p>
        </div>

        {/* ── The reviews ── */}
        <p className="text-[17px] font-semibold text-gray-900 mt-2">The reviews</p>

        {tool.reviews.map((review) => {
          const votes = voteCounts[review.reviewer.id] || { helpful: 0, not_helpful: 0 };
          const dotColor = REVIEWER_COLORS[review.reviewer.id] || "#6b6b78";
          return (
            <div key={review.reviewer.id} className="rounded-xl border border-gray-200 bg-white p-5">
              {/* Header: avatar, name, verdict */}
              <div className="flex items-center gap-3.5 mb-3.5">
                <img
                  src={getReviewerAvatar(review.reviewer.avatar || review.reviewer.id, 48)}
                  alt={review.reviewer.name}
                  className="size-9 rounded-full bg-gray-100"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="size-1.5 rounded-full" style={{ backgroundColor: dotColor }} />
                    <span className="text-[11px] font-semibold text-gray-900 uppercase tracking-wider">
                      {review.reviewer.name.replace("The ", "")}
                    </span>
                  </div>
                </div>
                <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full ${
                  review.verdict === "ship" ? "text-[#5558e3] bg-[#eeeefe]" : "text-gray-500 bg-gray-100"
                }`}>
                  {review.verdict === "ship" ? "Ship" : "Skip"} · {getReviewScore(review)}/100
                </span>
              </div>

              {/* Take */}
              <p className="text-sm text-gray-600 leading-relaxed mb-3" style={{ textWrap: "pretty" }}>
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

        {/* ── Community ── */}
        <CommunitySection slug={slug} />
      </div>

      {/* ═══ RIGHT SIDEBAR ═══ */}
      <aside className="hidden lg:block w-[250px] shrink-0">
        <div className="sticky top-20 space-y-4">

          {/* Similar Products */}
          {related.length > 0 && (
            <div className="rounded-xl border border-gray-200 bg-white p-4">
              <h3 className="text-[13px] font-bold text-gray-900 mb-3">Similar Products</h3>
              <div className="space-y-2.5">
                {related.slice(0, 5).map((t) => {
                  const sc = t.reviews.filter((r) => r.verdict === "ship").length;
                  const rv = sc > t.reviews.length / 2 ? "Ship" : "Skip";
                  return (
                    <Link key={t.slug} href={`/tool/${t.slug}`} className="flex items-center gap-2.5 group">
                      <SmallToolInitial name={t.name} />
                      <span className="flex-1 text-sm text-gray-900 font-medium group-hover:text-[#6366f1] transition-colors truncate">
                        {t.name}
                      </span>
                      <span className={`text-[11px] font-semibold px-2 py-0.5 rounded ${
                        rv === "Ship" ? "text-[#5558e3] bg-[#eeeefe]" : "text-gray-500 bg-gray-100"
                      }`}>
                        {rv}
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}

          {/* Recent Verdicts */}
          <div className="rounded-xl border border-gray-200 bg-white p-4">
            <h3 className="text-[13px] font-bold text-gray-900 mb-3">Recent Verdicts</h3>
            <div className="space-y-2.5">
              {recentVerdicts.map((v, i) => (
                <Link
                  key={v.slug}
                  href={`/tool/${v.slug}`}
                  className="flex items-center gap-2.5 group"
                  style={{ paddingBottom: i < recentVerdicts.length - 1 ? 8 : 0, borderBottom: i < recentVerdicts.length - 1 ? "1px solid #eeedf2" : "none" }}
                >
                  <SmallToolInitial name={v.name} />
                  <span className="flex-1 text-sm text-gray-900 font-medium group-hover:text-[#6366f1] transition-colors truncate">
                    {v.name}
                  </span>
                  <span className={`text-[11px] font-semibold px-2 py-0.5 rounded ${
                    v.verdict === "Ship" ? "text-[#5558e3] bg-[#eeeefe]" : "text-gray-500 bg-gray-100"
                  }`}>
                    {v.verdict}
                  </span>
                </Link>
              ))}
            </div>
          </div>

          {/* Shippy Hall of Fame */}
          <div className="rounded-xl border border-gray-200 bg-white p-4">
            <h3 className="text-[13px] font-bold text-gray-900 mb-2">&#127942; Shippy Hall of Fame</h3>
            <div className="space-y-1.5">
              {hallOfFame.map((a, i) => (
                <Link key={a.slug} href={`/tool/${a.slug}`} className="flex items-center justify-between py-1.5 group">
                  <span className="text-[13px] text-gray-500">{i === 0 ? "This week" : a.weekStart}</span>
                  <span className={`text-[13px] text-gray-900 group-hover:text-[#6366f1] transition-colors ${i === 0 ? "font-semibold" : "font-medium"}`}>
                    {a.name}
                  </span>
                </Link>
              ))}
            </div>
          </div>

          {/* Submit CTA */}
          <div className="rounded-xl border border-gray-200 bg-white p-5 text-center">
            <p className="text-sm font-semibold text-gray-900 mb-1.5">Know a tool worth reviewing?</p>
            <p className="text-xs text-gray-500 mb-3.5 leading-relaxed">
              Submit it and our panel will put it through the gauntlet.
            </p>
            <Link
              href="/submit"
              className="block w-full rounded-full bg-[#6366f1] hover:bg-[#5558e3] text-white text-sm font-semibold py-3 transition-colors"
            >
              Submit a Tool
            </Link>
          </div>
        </div>
      </aside>
    </div>
  );
}
