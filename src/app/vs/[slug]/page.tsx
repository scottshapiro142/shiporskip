import { getTools, getReviewerAvatar } from "@/lib/db/queries";
import { getReviewScore } from "@/lib/data";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

function toolColor(name: string) {
  const colors = ["#6c5ce7","#e17055","#00b894","#0984e3","#d63031","#a29bfe","#fd79a8","#00cec9","#e84393","#6ab04c","#f9ca24","#7158e2"];
  let hash = 0;
  for (const ch of name) hash = (hash * 31 + ch.charCodeAt(0)) | 0;
  return colors[Math.abs(hash) % colors.length];
}

function ToolInitial({ name, size = 48 }: { name: string; size?: number }) {
  const letter = (name || "?").charAt(0).toUpperCase();
  return (
    <span
      className="rounded-2xl text-white font-bold flex items-center justify-center shrink-0"
      style={{ backgroundColor: toolColor(name), width: size, height: size, fontSize: size * 0.4 }}
    >
      {letter}
    </span>
  );
}

const REVIEWER_COLORS: Record<string, string> = {
  builder: "#7c5cff", skeptic: "#f59e0b", futurist: "#10b981",
  creator: "#fdcb6e", founder: "#0984e3", pm: "#d63031", designer: "#a29bfe",
};

/** Parse slug like "cursor-vs-zed" into two tool slugs */
function parseVsSlug(slug: string): { slugA: string; slugB: string } | null {
  const parts = slug.split("-vs-");
  if (parts.length !== 2) return null;
  return { slugA: parts[0], slugB: parts[1] };
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const parsed = parseVsSlug(slug);
  if (!parsed) return {};

  const tools = await getTools();
  const toolA = tools.find((t) => t.slug === parsed.slugA);
  const toolB = tools.find((t) => t.slug === parsed.slugB);
  if (!toolA || !toolB) return {};

  const year = new Date().getFullYear();
  const title = `${toolA.name} vs ${toolB.name} (${year}): Side-by-Side Comparison — Ship or Skip`;
  const description = `${toolA.name} vs ${toolB.name}: see how our panel of seven critics rated each tool. Side-by-side verdicts, pricing, and when to pick which.`;

  return {
    title,
    description,
    openGraph: { title, description },
  };
}

export default async function ComparisonPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const parsed = parseVsSlug(slug);
  if (!parsed) notFound();

  const tools = await getTools();
  const toolA = tools.find((t) => t.slug === parsed.slugA);
  const toolB = tools.find((t) => t.slug === parsed.slugB);
  if (!toolA || !toolB) notFound();

  const statsA = {
    shipCount: toolA.reviews.filter((r) => r.verdict === "ship").length,
    skipCount: toolA.reviews.filter((r) => r.verdict === "skip").length,
  };
  const statsB = {
    shipCount: toolB.reviews.filter((r) => r.verdict === "ship").length,
    skipCount: toolB.reviews.filter((r) => r.verdict === "skip").length,
  };
  const verdictA = statsA.shipCount > statsA.skipCount ? "Ship" : "Skip";
  const verdictB = statsB.shipCount > statsB.skipCount ? "Ship" : "Skip";

  const ratingA = toolA.reviews.length > 0
    ? (toolA.reviews.reduce((s, r) => s + (r.verdict === "ship" ? 5 : 1), 0) / toolA.reviews.length).toFixed(1)
    : "—";
  const ratingB = toolB.reviews.length > 0
    ? (toolB.reviews.reduce((s, r) => s + (r.verdict === "ship" ? 5 : 1), 0) / toolB.reviews.length).toFixed(1)
    : "—";

  const year = new Date().getFullYear();

  // JSON-LD
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: `${toolA.name} vs ${toolB.name} — Ship or Skip Comparison`,
    description: `Side-by-side comparison of ${toolA.name} and ${toolB.name} by the Ship or Skip review panel.`,
    breadcrumb: {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://shiporskip.ai" },
        { "@type": "ListItem", position: 2, name: "Comparisons", item: "https://shiporskip.ai/vs" },
        { "@type": "ListItem", position: 3, name: `${toolA.name} vs ${toolB.name}` },
      ],
    },
  };

  // Find all reviewers who reviewed both tools
  const sharedReviewerIds = toolA.reviews
    .map((r) => r.reviewer.id)
    .filter((id) => toolB.reviews.some((r) => r.reviewer.id === id));

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-[12px] text-gray-500">
        <Link href="/" className="hover:text-[#6366f1] transition-colors">Home</Link>
        <span>/</span>
        <Link href="/tools" className="hover:text-[#6366f1] transition-colors">Tools</Link>
        <span>/</span>
        <span className="text-gray-900">{toolA.name} vs {toolB.name}</span>
      </div>

      {/* Hero */}
      <section className="text-center">
        <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-2">
          Comparison — {year}
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 tracking-tight">
          {toolA.name} <span className="text-gray-300">vs</span> {toolB.name}
        </h1>
        <p className="mt-2 text-[15px] text-gray-500 max-w-xl mx-auto">
          How does the Ship or Skip panel rate each tool? Here&apos;s the side-by-side breakdown.
        </p>
      </section>

      {/* Side-by-side overview */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[
          { tool: toolA, stats: statsA, verdict: verdictA, rating: ratingA },
          { tool: toolB, stats: statsB, verdict: verdictB, rating: ratingB },
        ].map(({ tool, stats, verdict, rating }) => (
          <div key={tool.slug} className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6">
            <div className="flex items-center gap-3 mb-3">
              <ToolInitial name={tool.name} size={40} />
              <div>
                <Link href={`/tool/${tool.slug}`} className="text-lg font-bold text-gray-900 hover:text-[#6366f1] transition-colors">
                  {tool.name}
                </Link>
                <p className="text-[11px] text-gray-400 uppercase tracking-wider">{tool.category}</p>
              </div>
            </div>
            <p className="text-sm text-gray-500 leading-relaxed mb-4">{tool.tagline}</p>

            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Verdict</span>
                <span className={`font-semibold ${verdict === "Ship" ? "text-[#5558e3]" : "text-gray-500"}`}>
                  {verdict}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Panel Score</span>
                <span className="font-semibold text-gray-900">{rating} / 5</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Ships / Skips</span>
                <span className="text-gray-700">{stats.shipCount} / {stats.skipCount}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Pricing</span>
                <span className="text-gray-700 text-right max-w-[60%] truncate">{tool.pricing}</span>
              </div>
            </div>

            {/* Verdict bar */}
            <div className="flex h-2.5 rounded-full overflow-hidden bg-gray-200 mt-4">
              <div
                className="bg-[#6c5ce7] transition-all"
                style={{ width: `${(stats.shipCount / (stats.shipCount + stats.skipCount)) * 100}%` }}
              />
            </div>

            <Link
              href={`/tool/${tool.slug}`}
              className="inline-flex items-center gap-1.5 text-xs text-[#6c5ce7] font-medium mt-3 hover:text-[#5a4bd1] transition-colors"
            >
              Full review <ArrowRight className="size-3" />
            </Link>
          </div>
        ))}
      </section>

      {/* Panel-by-panel comparison */}
      <section>
        <h2 className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-4">
          Reviewer-by-Reviewer
        </h2>
        <div className="space-y-3">
          {sharedReviewerIds.map((id) => {
            const reviewA = toolA.reviews.find((r) => r.reviewer.id === id)!;
            const reviewB = toolB.reviews.find((r) => r.reviewer.id === id)!;
            const color = REVIEWER_COLORS[id] || "#6b6b78";
            return (
              <div key={id} className="rounded-xl border border-gray-200 bg-white p-4 sm:p-5 border-l-[3px]" style={{ borderLeftColor: color }}>
                <div className="flex items-center gap-2.5 mb-3">
                  <img
                    src={getReviewerAvatar(reviewA.reviewer.avatar || id, 32)}
                    alt={reviewA.reviewer.name}
                    className="size-8 rounded-full bg-gray-100"
                  />
                  <span className="text-[13px] font-semibold text-gray-900">
                    {reviewA.reviewer.name.replace("The ", "")}
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[
                    { tool: toolA, review: reviewA },
                    { tool: toolB, review: reviewB },
                  ].map(({ tool, review }) => (
                    <div key={tool.slug}>
                      <div className="flex items-center gap-2 mb-1.5">
                        <span className="text-[11px] font-semibold text-gray-500">{tool.name}</span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          review.verdict === "ship" ? "text-[#5558e3] bg-[#eeeefe]" : "text-gray-500 bg-gray-100"
                        }`}>
                          {review.verdict === "ship" ? "Ship" : "Skip"} · {getReviewScore(review)}/100
                        </span>
                      </div>
                      <p className="text-[13px] text-gray-600 leading-relaxed">
                        {review.take}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* When to pick which */}
      <section className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6">
        <h2 className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-4">
          When to Pick Which
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {[
            { tool: toolA, verdict: verdictA, stats: statsA },
            { tool: toolB, verdict: verdictB, stats: statsB },
          ].map(({ tool, verdict, stats }) => (
            <div key={tool.slug}>
              <h3 className="text-sm font-semibold text-gray-900 mb-2">
                Pick {tool.name} if&hellip;
              </h3>
              <ul className="space-y-1.5 text-[13px] text-gray-600">
                {verdict === "Ship" ? (
                  <>
                    <li className="flex items-start gap-2"><span className="text-[#5558e3] mt-0.5">+</span> The panel shipped it with a {stats.shipCount}–{stats.skipCount} verdict</li>
                    <li className="flex items-start gap-2"><span className="text-[#5558e3] mt-0.5">+</span> You need a tool in the {tool.category} space</li>
                    <li className="flex items-start gap-2"><span className="text-[#5558e3] mt-0.5">+</span> Pricing works for you: {tool.pricing}</li>
                  </>
                ) : (
                  <>
                    <li className="flex items-start gap-2"><span className="text-gray-400 mt-0.5">-</span> The panel skipped it ({stats.shipCount}–{stats.skipCount}) but you disagree</li>
                    <li className="flex items-start gap-2"><span className="text-gray-400 mt-0.5">-</span> Your use case is niche and the panel didn&apos;t test for it</li>
                    <li className="flex items-start gap-2"><span className="text-gray-400 mt-0.5">-</span> You want to try it anyway: {tool.pricing}</li>
                  </>
                )}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="text-center pb-4">
        <Link
          href="/tools"
          className="inline-flex items-center gap-2 text-sm text-[#6c5ce7] hover:text-[#5a4bd1] font-medium transition-colors"
        >
          Browse all {tools.length} reviewed tools <ArrowRight className="size-3.5" />
        </Link>
      </section>
    </div>
  );
}
