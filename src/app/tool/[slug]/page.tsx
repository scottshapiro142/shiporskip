import { getToolBySlug, getRelatedTools, getRelatedNews, getReviewerAvatar, getShippyAwardForTool, getAllReviewVoteCounts, getLatestTools, getAllShippyAwards } from "@/lib/db/queries";
import { getReviewScore, getToolIcon } from "@/lib/data";
import { CommunitySection } from "@/components/community-section";
import { ToolBookmarkButton } from "./bookmark-button";
import { ReviewVoteButtons } from "@/components/review-vote-buttons";
import { ToolTabs } from "./tool-tabs";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Globe, Tag, CreditCard, Cpu } from "lucide-react";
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

  const year = new Date().getFullYear();
  const shipCount = tool.reviews.filter((r) => r.verdict === "ship").length;
  const verdict = shipCount > tool.reviews.length / 2 ? "Ship" : "Skip";

  // SEO-optimized title: "[Tool] Review (2026): Should You Ship It?"
  const title = award
    ? `${tool.name} Review (${year}): Shippy Award Winner — Ship or Skip`
    : `${tool.name} Review (${year}): Should You ${verdict === "Ship" ? "Ship" : "Skip"} It? — Ship or Skip`;

  // Auto-generate meta description from summary, capped at 155 chars
  const summaryText = tool.summary || tool.tagline;
  const descSuffix = " Read the full Ship or Skip panel verdict.";
  const maxSummaryLen = 155 - descSuffix.length;
  const trimmedSummary = summaryText.length > maxSummaryLen
    ? summaryText.slice(0, maxSummaryLen - 1).trim() + "\u2026"
    : summaryText;
  const description = trimmedSummary + descSuffix;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      ...(award ? { images: [{ url: `/api/og/award/${slug}`, width: 630, height: 630 }] } : {}),
    },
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
  const [related, relatedNews] = await Promise.all([
    getRelatedTools(tool.category, tool.slug),
    getRelatedNews(tool.name),
  ]);

  // Sidebar data
  const recentVerdicts = allTools.slice(0, 5).map((t) => {
    const ships = t.reviews.filter((r) => r.verdict === "ship").length;
    return { slug: t.slug, name: t.name, verdict: ships > t.reviews.length / 2 ? "Ship" : "Skip" };
  });
  const hallOfFame = allAwards.slice(0, 4);

  // JSON-LD structured data
  // Aggregate panel scores into a 0-100 rating.
  const ratingValue = tool.reviews.length > 0
    ? Math.round(tool.reviews.reduce((sum, r) => sum + getReviewScore(r), 0) / tool.reviews.length).toString()
    : "50";

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SoftwareApplication",
        name: tool.name,
        description: tool.tagline,
        url: tool.url,
        applicationCategory: tool.category,
        offers: tool.pricing ? {
          "@type": "Offer",
          price: tool.pricing.toLowerCase().includes("free") ? "0" : undefined,
          priceCurrency: "USD",
          description: tool.pricing,
        } : undefined,
        aggregateRating: {
          "@type": "AggregateRating",
          ratingValue: ratingValue,
          bestRating: "100",
          worstRating: "0",
          ratingCount: tool.reviews.length,
        },
        review: tool.reviews.map((r) => ({
          "@type": "Review",
          author: { "@type": "Person", name: r.reviewer.name },
          reviewRating: {
            "@type": "Rating",
            ratingValue: getReviewScore(r).toString(),
            bestRating: "100",
            worstRating: "0",
          },
          reviewBody: r.take,
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: "https://shiporskip.ai" },
          { "@type": "ListItem", position: 2, name: tool.category, item: `https://shiporskip.ai/tools?category=${encodeURIComponent(tool.category)}` },
          { "@type": "ListItem", position: 3, name: tool.name, item: `https://shiporskip.ai/tool/${tool.slug}` },
        ],
      },
    ],
  };

  const jsonLdString = JSON.stringify(jsonLd);

  return (
    <div className="flex flex-col lg:flex-row gap-5 items-start">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdString }}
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

        {/* ── Tabbed content: Panel Review / Videos ── */}
        <ToolTabs
          videoUrl={tool.videoUrl}
          panelContent={
            <>
              {/* ── Panel's Take (summary) ── */}
              <div className="rounded-xl border border-gray-200 bg-white p-5 sm:p-6">
                <p className="text-[11px] font-semibold text-gray-900 uppercase tracking-wider mb-4">The Panel&apos;s Take</p>
                <div className="flex items-center gap-3 mb-4">
                  <span className={`text-sm font-semibold px-4 py-1.5 rounded-full ${
                    verdict === "Ship" ? "text-[#5558e3] bg-[#eeeefe]" : "text-gray-500 bg-gray-100"
                  }`}>
                    Verdict: {verdict}
                  </span>
                  <span className="text-xs text-gray-400">{shipCount} of {tool.reviews.length} panelists say Ship</span>
                </div>
                <div className="bg-gray-50 rounded-lg p-4 border border-gray-100">
                  <p className="text-[15px] sm:text-base text-gray-700 leading-[1.8]" style={{ textWrap: "pretty" }}>{tool.summary}</p>
                </div>
                {/* Score breakdown bar */}
                <div className="mt-4 flex items-center gap-3">
                  <div className="flex-1 h-2 rounded-full bg-gray-100 overflow-hidden">
                    <div
                      className="h-full bg-[#6366f1] rounded-full transition-all"
                      style={{ width: `${Math.round((shipCount / tool.reviews.length) * 100)}%` }}
                    />
                  </div>
                  <span className="text-xs text-gray-500 font-medium shrink-0">
                    {Math.round((shipCount / tool.reviews.length) * 100)}% Ship
                  </span>
                </div>
              </div>

              {/* ── The reviews ── */}
              <p className="text-[17px] font-semibold text-gray-900 mt-4 mb-1">Individual Reviews</p>

              <div className="space-y-4">
                {tool.reviews.map((review) => {
                  const votes = voteCounts[review.reviewer.id] || { helpful: 0, not_helpful: 0 };
                  const dotColor = REVIEWER_COLORS[review.reviewer.id] || "#6b6b78";
                  return (
                    <div
                      key={review.reviewer.id}
                      className="rounded-xl border border-gray-200 bg-white p-5 sm:p-6 border-l-[3px]"
                      style={{ borderLeftColor: dotColor }}
                    >
                      {/* Header: avatar, name, verdict */}
                      <div className="flex items-center gap-3.5 mb-4">
                        <img
                          src={getReviewerAvatar(review.reviewer.avatar || review.reviewer.id, 48)}
                          alt={review.reviewer.name}
                          className="size-10 rounded-full bg-gray-100"
                        />
                        <div className="flex-1 min-w-0">
                          <span className="text-[13px] font-semibold text-gray-900">
                            {review.reviewer.name.replace("The ", "")}
                          </span>
                          <p className="text-[11px] text-gray-400">{review.reviewer.role}</p>
                        </div>
                        <span className={`text-[11px] font-semibold px-3 py-1.5 rounded-full ${
                          review.verdict === "ship" ? "text-[#5558e3] bg-[#eeeefe]" : "text-gray-500 bg-gray-100"
                        }`}>
                          {review.verdict === "ship" ? "Ship" : "Skip"} · {getReviewScore(review)}/100
                        </span>
                      </div>

                      {/* Take */}
                      <p className="text-[15px] text-gray-700 leading-[1.75] mb-4" style={{ textWrap: "pretty" }}>
                        {review.take}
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
            </>
          }
        />

        {/* ── Compare With ── */}
        {related.length > 0 && (
          <div className="rounded-xl border border-gray-200 bg-white p-5 sm:p-6">
            <p className="text-[11px] font-semibold text-gray-900 uppercase tracking-wider mb-3">Compare With</p>
            <div className="flex flex-wrap gap-2">
              {related.slice(0, 3).map((r) => (
                <Link
                  key={r.slug}
                  href={`/vs/${tool.slug}-vs-${r.slug}`}
                  className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#5558e3] bg-[#eeeefe] hover:bg-[#e0e1fc] rounded-full px-3 py-1.5 transition-colors"
                >
                  {tool.name} vs {r.name}
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* ── Related Coverage ── */}
        {relatedNews.length > 0 && (
          <div className="rounded-xl border border-gray-200 bg-white p-5 sm:p-6">
            <p className="text-[11px] font-semibold text-gray-900 uppercase tracking-wider mb-3">Related Coverage</p>
            <div className="space-y-2.5">
              {relatedNews.map((article) => (
                <Link
                  key={article.slug}
                  href={`/news/${article.slug}`}
                  className="flex items-center justify-between gap-3 group"
                >
                  <span className="text-sm text-gray-700 group-hover:text-[#6366f1] transition-colors truncate">
                    {article.title}
                  </span>
                  <span className="text-xs text-gray-400 shrink-0">{article.date}</span>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* ── Community ── */}
        <CommunitySection slug={slug} />
      </div>

      {/* ═══ RIGHT SIDEBAR ═══ */}
      <aside className="hidden lg:block w-[250px] shrink-0">
        <div className="sticky top-20 space-y-4">

          {/* About / Company Info */}
          <div className="rounded-xl border border-gray-200 bg-white p-4">
            <h3 className="text-[13px] font-bold text-gray-900 mb-3">About {tool.name}</h3>
            <div className="space-y-3">
              <div className="flex items-center gap-2.5">
                <Globe className="size-3.5 text-gray-400 shrink-0" />
                <a
                  href={tool.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-[#6366f1] hover:underline truncate"
                >
                  {(tool.url ?? "").replace("https://", "").replace("http://", "").split("/")[0]}
                </a>
              </div>
              <div className="flex items-center gap-2.5">
                <Tag className="size-3.5 text-gray-400 shrink-0" />
                <Link
                  href={`/tools?category=${encodeURIComponent(tool.category)}`}
                  className="text-sm text-gray-700 hover:text-[#6366f1] transition-colors"
                >
                  {tool.category}
                </Link>
              </div>
              <div className="flex items-center gap-2.5">
                <CreditCard className="size-3.5 text-gray-400 shrink-0" />
                <span className="text-sm text-gray-700">{tool.pricing}</span>
              </div>
              {tool.aiType && (
                <div className="flex items-center gap-2.5">
                  <Cpu className="size-3.5 text-gray-400 shrink-0" />
                  <span className="text-sm text-gray-700 capitalize">
                    {tool.aiType === "ai-native" ? "AI-Native" : tool.aiType === "ai-integrated" ? "AI-Integrated" : "Tool"}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Similar Products */}
          {related.length > 0 && (
            <div className="rounded-xl border border-gray-200 bg-white p-4">
              <h3 className="text-[13px] font-bold text-gray-900 mb-3">Similar Products</h3>
              <div className="space-y-2.5">
                {related.slice(0, 5).map((t) => {
                  const sc = t.reviews.filter((r) => r.verdict === "ship").length;
                  const rv = sc > t.reviews.length / 2 ? "Ship" : "Skip";
                  return (
                    <div key={t.slug} className="flex items-center gap-2.5">
                      <SmallToolInitial name={t.name} />
                      <Link href={`/tool/${t.slug}`} className="flex-1 text-sm text-gray-900 font-medium hover:text-[#6366f1] transition-colors truncate">
                        {t.name}
                      </Link>
                      <Link
                        href={`/vs/${tool.slug}-vs-${t.slug}`}
                        className="text-[10px] font-semibold text-[#5558e3] bg-[#eeeefe] hover:bg-[#e0e1fc] rounded-full px-2 py-0.5 transition-colors shrink-0"
                      >
                        Compare
                      </Link>
                    </div>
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
