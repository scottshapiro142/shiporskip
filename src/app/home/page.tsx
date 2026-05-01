import { getLatestTools, getNewsArticles, getFeaturedShippyAward, getAllShippyAwards, getVerdictStats, getMostContested, getCategoryStats, reviewers, getReviewerAvatar } from "@/lib/db/queries";
import Link from "next/link";
import { ArrowRight, ArrowUp, Minus } from "lucide-react";
import { TrendingTicker } from "@/components/trending-ticker";
import { NewsletterSignup } from "@/components/newsletter-signup";
import { RecentVerdictsFilter } from "@/components/recent-verdicts-filter";
import { getReviewScore } from "@/lib/data";

export const dynamic = "force-dynamic";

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

/** Colored circle with first letter of tool name */
function ToolInitial({ name, size = "size-10" }: { name: string; size?: string }) {
  const letter = (name || "?").charAt(0).toUpperCase();
  const bg = toolColor(name);
  return (
    <span
      className={`${size} rounded-xl text-white font-bold flex items-center justify-center shrink-0`}
      style={{ backgroundColor: bg, fontSize: size === "size-8" ? 12 : size === "size-7" ? 11 : 14 }}
    >
      {letter}
    </span>
  );
}

/** Reviewer dot color */
function reviewerColor(id: string) {
  const map: Record<string, string> = {
    builder: "#6c5ce7",
    skeptic: "#e17055",
    futurist: "#00b894",
    creator: "#fdcb6e",
    founder: "#0984e3",
    pm: "#d63031",
    designer: "#a29bfe",
  };
  return map[id] || "#6c5ce7";
}

export default async function Home() {
  const [tools, newsArticles, featuredAward, allAwards, verdictStats, mostContested, categoryStats] = await Promise.all([
    getLatestTools(),
    getNewsArticles(),
    getFeaturedShippyAward(),
    getAllShippyAwards(),
    getVerdictStats(),
    getMostContested(),
    getCategoryStats(),
  ]);

  // Featured tool (today's verdict)
  const featuredSlug = featuredAward?.slug || tools[0]?.slug;
  const featuredTool = tools.find((t) => t.slug === featuredSlug) || tools[0];
  const featuredShipCount = featuredTool?.reviews.filter((r) => r.verdict === "ship").length ?? 0;
  const featuredSkipCount = (featuredTool?.reviews.length ?? 0) - featuredShipCount;
  const featuredVerdict = featuredShipCount > featuredSkipCount ? "Ship" : "Skip";

  // Most contrarian reviewer on featured tool
  const contrarianReview = featuredTool?.reviews.find((r) =>
    (featuredVerdict === "Ship" && r.verdict === "skip") ||
    (featuredVerdict === "Skip" && r.verdict === "ship")
  ) || featuredTool?.reviews[0];

  // Recent verdicts for grid (latest 12)
  const recentTools = tools.slice(0, 12).map((t) => {
    const ships = t.reviews.filter((r) => r.verdict === "ship").length;
    const skips = t.reviews.length - ships;
    const neighbor = tools.find((n) => n.slug !== t.slug && n.category === t.category);
    return {
      slug: t.slug,
      name: t.name,
      category: t.category,
      tagline: t.tagline,
      shipCount: ships,
      skipCount: skips,
      verdict: ships > skips ? "Ship" as const : "Skip" as const,
      reviews: t.reviews,
      compareSlug: neighbor?.slug,
      compareName: neighbor?.name,
    };
  });

  // This week's most contested
  const weekControversy = mostContested[0];

  // Trending news
  const trendingNews = newsArticles.slice(0, 6).map((a) => ({
    slug: a.slug,
    title: a.title.length > 30 ? a.title.slice(0, 30).trim() + "..." : a.title,
    subtitle: a.summary.length > 45 ? a.summary.slice(0, 45).trim() + "..." : a.summary,
  }));

  // Top category with its latest Ship
  const topCategorySample = tools.find((t) =>
    categoryStats[0] && t.category === categoryStats[0].category &&
    t.reviews.filter((r) => r.verdict === "ship").length > t.reviews.length / 2
  );

  return (
    <div className="space-y-8">

      {/* ═══════════════════════════════════════════
          1. HERO
          ═══════════════════════════════════════════ */}
      <section className="rounded-2xl border border-gray-200 bg-white p-6 sm:p-8">
        <div className="flex flex-col md:flex-row gap-6 md:gap-10 items-start">
          <div className="flex-1 min-w-0">
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 tracking-tight leading-[1.15]">
              Should you use that AI tool? Seven critics weigh in daily.
            </h1>
            <p className="mt-3 text-[15px] text-gray-500 leading-relaxed max-w-xl">
              We test AI tools so you don&apos;t have to. Every day our panel puts a new tool through real-world testing and tells you whether it&apos;s worth your time — ship it or skip it. {tools.length.toLocaleString()} tools reviewed and counting.
            </p>
            <div className="mt-5 flex flex-col sm:flex-row gap-3 sm:items-center">
              <div className="flex-1 max-w-sm">
                <NewsletterSignup />
              </div>
              <Link
                href="/tools"
                className="inline-flex items-center gap-1.5 text-sm text-[#6c5ce7] hover:text-[#5a4bd1] font-medium transition-colors whitespace-nowrap"
              >
                Browse all reviews <ArrowRight className="size-3.5" />
              </Link>
            </div>
          </div>
          {/* Live counter — today's verdict */}
          <div className="md:w-[260px] shrink-0 rounded-xl border border-gray-200 bg-gray-50/60 p-4">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Today&apos;s Verdict</p>
            <Link href={`/tool/${featuredTool?.slug}`} className="group">
              <div className="flex items-center gap-3 mb-2">
                <ToolInitial name={featuredTool?.name ?? ""} />
                <div className="min-w-0">
                  <h3 className="text-lg font-bold text-gray-900 group-hover:text-[#6c5ce7] transition-colors truncate">
                    {featuredTool?.name}
                  </h3>
                  <span className="text-[11px] text-gray-500">{featuredTool?.category}</span>
                </div>
              </div>
            </Link>
            <div className="flex items-center gap-2 mb-3">
              <span className={`text-sm font-bold px-3 py-1 rounded-full ${
                featuredVerdict === "Ship" ? "text-[#5558e3] bg-[#eeeefe]" : "text-gray-500 bg-gray-100"
              }`}>
                {featuredVerdict}
              </span>
              <span className="text-xs text-green-600 font-semibold">
                <ArrowUp className="size-3 inline" /> {featuredShipCount}
              </span>
              <span className="text-xs text-gray-400">
                <Minus className="size-3 inline" /> {featuredSkipCount}
              </span>
            </div>
            {/* Verdict bar */}
            <div className="flex h-2 rounded-full overflow-hidden bg-gray-200">
              <div
                className="bg-[#6c5ce7] transition-all"
                style={{ width: `${(featuredShipCount / (featuredShipCount + featuredSkipCount)) * 100}%` }}
              />
              <div className="bg-gray-300 flex-1" />
            </div>
            <Link
              href={`/tool/${featuredTool?.slug}`}
              className="inline-flex items-center gap-1.5 text-xs text-[#6c5ce7] font-medium mt-3 hover:text-[#5a4bd1] transition-colors"
            >
              Read full review <ArrowRight className="size-3" />
            </Link>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          2. THE PANEL STRIP
          ═══════════════════════════════════════════ */}
      <section>
        <h2 className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-3">The Panel</h2>
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-7 gap-3">
          {reviewers.map((r) => (
            <Link
              key={r.id}
              href="/reviews"
              className="group flex flex-col items-center text-center rounded-xl border border-gray-200 bg-white p-3 hover:border-[#6c5ce7]/40 hover:shadow-md transition-all"
            >
              <img
                src={getReviewerAvatar(r.avatar, 64)}
                alt={r.name}
                className="size-12 rounded-full bg-gray-100 mb-2"
              />
              <p className="text-[12px] font-semibold text-gray-900 group-hover:text-[#6c5ce7] transition-colors leading-tight">
                {r.name.replace("The ", "")}
              </p>
              <p className="text-[10px] text-gray-400 mt-0.5 line-clamp-2 leading-snug">
                {r.style}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          3. TODAY'S VERDICT — expanded
          ═══════════════════════════════════════════ */}
      <section className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6">
        <div className="flex items-center gap-2 mb-4">
          <h2 className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">Today&apos;s Verdict</h2>
          {featuredAward && (
            <span className="text-[10px] font-bold text-amber-600 bg-amber-50 rounded-full px-2.5 py-0.5">
              &#127942; SHIPPY AWARD
            </span>
          )}
        </div>
        <div className="flex flex-col md:flex-row gap-5">
          {/* Tool info */}
          <div className="md:w-[280px] shrink-0">
            <Link href={`/tool/${featuredTool?.slug}`} className="group">
              <h3 className="text-2xl font-bold text-gray-900 group-hover:text-[#6c5ce7] transition-colors">
                {featuredTool?.name}
              </h3>
            </Link>
            <p className="text-sm text-gray-500 mt-1 leading-relaxed">{featuredTool?.tagline}</p>
            {/* Panel split bar */}
            <div className="mt-4">
              <div className="flex h-3 rounded-full overflow-hidden">
                {featuredTool?.reviews.map((r) => (
                  <div
                    key={r.reviewer.id}
                    className="flex-1 first:rounded-l-full last:rounded-r-full"
                    style={{ backgroundColor: r.verdict === "ship" ? reviewerColor(r.reviewer.id) : "#e5e5e5" }}
                    title={`${r.reviewer.name}: ${r.verdict}`}
                  />
                ))}
              </div>
              <div className="flex justify-between mt-1.5">
                <span className="text-[11px] font-semibold text-[#5558e3]">{featuredShipCount} Ships</span>
                <span className="text-[11px] text-gray-400">{featuredSkipCount} Skips</span>
              </div>
            </div>
            <Link
              href={`/tool/${featuredTool?.slug}`}
              className="inline-flex items-center gap-2 rounded-lg bg-[#6c5ce7] hover:bg-[#5a4bd1] text-white px-5 py-2.5 text-sm font-medium transition-colors mt-4"
            >
              Read Review <ArrowRight className="size-3.5" />
            </Link>
          </div>

          {/* Contrarian pull-quote + reviewer takes */}
          <div className="flex-1 min-w-0 flex flex-col gap-2.5">
            {/* Contrarian callout */}
            {contrarianReview && (
              <div className="rounded-xl bg-[#fafaff] border border-[#eeeefe] p-4 mb-1">
                <div className="flex items-center gap-2.5 mb-2">
                  <img
                    src={getReviewerAvatar(contrarianReview.reviewer.avatar || contrarianReview.reviewer.id, 32)}
                    alt={contrarianReview.reviewer.name}
                    className="size-8 rounded-full bg-gray-100"
                  />
                  <div>
                    <span className="text-[11px] font-bold text-[#5558e3] uppercase tracking-wider">
                      {contrarianReview.reviewer.name.replace("The ", "")}
                    </span>
                    <span className={`ml-2 text-[10px] font-bold ${
                      contrarianReview.verdict === "ship" ? "text-green-600" : "text-gray-400"
                    }`}>
                      {contrarianReview.verdict === "ship" ? "Ship" : "Skip"} · {getReviewScore(contrarianReview)}/100
                    </span>
                  </div>
                </div>
                <p className="text-[14px] text-gray-700 leading-relaxed italic">
                  &ldquo;{contrarianReview.take}&rdquo;
                </p>
              </div>
            )}
            {/* Other reviewer takes */}
            {featuredTool?.reviews
              .filter((r) => r.reviewer.id !== contrarianReview?.reviewer.id)
              .slice(0, 3)
              .map((review) => (
                <div key={review.reviewer.id} className="flex items-center gap-2.5 rounded-lg bg-gray-50/80 px-3 py-2">
                  <img
                    src={getReviewerAvatar(review.reviewer.avatar || review.reviewer.id, 32)}
                    alt={review.reviewer.name}
                    className="size-7 rounded-full bg-gray-100 shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                      {review.reviewer.name.replace("The ", "")}
                    </span>
                    <p className="text-[12px] text-gray-600 leading-snug line-clamp-1">
                      {review.take}
                    </p>
                  </div>
                  <span className={`text-[10px] font-bold shrink-0 ${
                    review.verdict === "ship" ? "text-green-600" : "text-gray-400"
                  }`}>
                    {getReviewScore(review)}/100
                  </span>
                </div>
              ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          TRENDING TICKER
          ═══════════════════════════════════════════ */}
      <TrendingTicker items={trendingNews} />

      {/* ═══════════════════════════════════════════
          4. THIS WEEK'S SIGNAL
          ═══════════════════════════════════════════ */}
      <section>
        <h2 className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-3">This Week&apos;s Signal</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Ship rate */}
          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Ship Rate</p>
            <p className="text-3xl font-bold text-gray-900">{verdictStats.shipRate}%</p>
            <p className="text-xs text-gray-500 mt-1">
              {verdictStats.shipped} shipped, {verdictStats.skipped} skipped of {verdictStats.total} tools
            </p>
          </div>
          {/* Most contested */}
          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Most Contested</p>
            {weekControversy ? (
              <Link href={`/tool/${weekControversy.slug}`} className="group">
                <p className="text-lg font-bold text-gray-900 group-hover:text-[#6c5ce7] transition-colors truncate">
                  {weekControversy.name}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {weekControversy.shipCount}–{weekControversy.skipCount} split
                </p>
              </Link>
            ) : (
              <p className="text-sm text-gray-500">No split verdicts this week</p>
            )}
          </div>
          {/* Category leader */}
          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Top Category</p>
            {categoryStats[0] && (
              <>
                <p className="text-lg font-bold text-gray-900">{categoryStats[0].category}</p>
                <p className="text-xs text-gray-500 mt-1">
                  {categoryStats[0].count} tools reviewed
                  {topCategorySample && <> — latest ship: {topCategorySample.name}</>}
                </p>
              </>
            )}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          5. RECENT VERDICTS GRID
          ═══════════════════════════════════════════ */}
      <section>
        <h2 className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-3">Recent Verdicts</h2>
        <RecentVerdictsFilter
          tools={recentTools.map((t) => ({
            slug: t.slug,
            name: t.name,
            category: t.category,
            tagline: t.tagline,
            shipCount: t.shipCount,
            skipCount: t.skipCount,
            verdict: t.verdict,
            compareSlug: t.compareSlug,
            compareName: t.compareName,
            reviewerAvatars: t.reviews.slice(0, 3).map((r) => ({
              id: r.reviewer.id,
              avatar: getReviewerAvatar(r.reviewer.avatar || r.reviewer.id, 32),
              name: r.reviewer.name,
            })),
          }))}
        />
      </section>

      {/* ═══════════════════════════════════════════
          6. BROWSE BY CATEGORY
          ═══════════════════════════════════════════ */}
      <section>
        <h2 className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-3">Browse by Category</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {categoryStats.map((cat) => {
            const sample = tools.find((t) => t.category === cat.category);
            return (
              <Link
                key={cat.category}
                href={`/tools?category=${encodeURIComponent(cat.category)}`}
                className="group rounded-xl border border-gray-200 bg-white p-4 hover:border-[#6c5ce7]/40 hover:shadow-md transition-all"
              >
                <h3 className="text-sm font-semibold text-gray-900 group-hover:text-[#6c5ce7] transition-colors">
                  {cat.category}
                </h3>
                <p className="text-[11px] text-gray-400 mt-0.5">{cat.count} tools</p>
                {sample && (
                  <p className="text-[11px] text-gray-500 mt-2 truncate">
                    Latest: {sample.name}
                  </p>
                )}
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
