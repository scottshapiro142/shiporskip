import { getLatestTools, getNewsArticles, getFeaturedShippyAward, getAllShippyAwards, reviewers, getReviewerAvatar } from "@/lib/db/queries";
import Link from "next/link";
import { ArrowRight, ArrowUp, Minus } from "lucide-react";
import { TrendingTicker } from "@/components/trending-ticker";
import { CommunityPoll } from "@/components/community-poll";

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

/** Group tools by date label */
function groupByDate(tools: Awaited<ReturnType<typeof getLatestTools>>) {
  const groups: { label: string; tools: typeof tools }[] = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const fmt = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });

  for (const tool of tools) {
    const d = new Date(tool.date + "T00:00:00");
    let label: string;
    if (d.getTime() >= today.getTime()) {
      label = `Today — ${fmt.format(d)}`;
    } else if (d.getTime() >= yesterday.getTime()) {
      label = `Yesterday — ${fmt.format(d)}`;
    } else {
      const weekday = new Intl.DateTimeFormat("en-US", { weekday: "short" }).format(d);
      label = `${weekday} — ${fmt.format(d)}`;
    }
    const existing = groups.find((g) => g.label === label);
    if (existing) existing.tools.push(tool);
    else groups.push({ label, tools: [tool] });
  }
  return groups;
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

/** Reviewer badge bg class */
function reviewerBadgeBg(id: string) {
  const map: Record<string, string> = {
    builder: "bg-blue-500",
    skeptic: "bg-orange-500",
    futurist: "bg-emerald-500",
    creator: "bg-yellow-500",
    founder: "bg-sky-500",
    pm: "bg-red-500",
    designer: "bg-purple-400",
  };
  return map[id] || "bg-gray-500";
}

export default async function Home() {
  const [tools, newsArticles, featuredAward, allAwards] = await Promise.all([
    getLatestTools(),
    getNewsArticles(),
    getFeaturedShippyAward(),
    getAllShippyAwards(),
  ]);

  // Featured tool
  const featuredSlug = featuredAward?.slug || tools[0]?.slug;
  const featuredTool = tools.find((t) => t.slug === featuredSlug) || tools[0];
  const featuredShipCount = featuredTool?.reviews.filter((r) => r.verdict === "ship").length ?? 0;
  const featuredSkipCount = (featuredTool?.reviews.length ?? 0) - featuredShipCount;

  // Tools for featured reviews (10 days x 4 tools)
  const reviewTools = tools.filter((t) => t.slug !== featuredSlug).slice(0, 40);
  const dateGroups = groupByDate(reviewTools);

  // Recent verdicts (latest 5)
  const recentVerdicts = tools.slice(0, 5).map((t) => {
    const ships = t.reviews.filter((r) => r.verdict === "ship").length;
    return { slug: t.slug, name: t.name, verdict: ships > t.reviews.length / 2 ? "Ship" : "Skip" };
  });

  // Hall of fame (latest 4 awards)
  const hallOfFame = allAwards.slice(0, 4);

  // Reviewer spotlight
  const spotlightReviewer = reviewers.find((r) => r.id === "builder") || reviewers[0];
  const spotlightReview = featuredTool?.reviews.find((r) => r.reviewer.id === spotlightReviewer.id);

  // Trending news
  const trendingNews = newsArticles.slice(0, 6).map((a) => ({
    slug: a.slug,
    title: a.title.length > 30 ? a.title.slice(0, 30).trim() + "..." : a.title,
    subtitle: a.summary.length > 45 ? a.summary.slice(0, 45).trim() + "..." : a.summary,
  }));

  return (
    <div className="flex flex-col lg:flex-row gap-6">
      {/* ═══════════════════════════════════════════
          LEFT COLUMN — main content
          ═══════════════════════════════════════════ */}
      <div className="flex-1 min-w-0 space-y-6">

        {/* ── HERO: Featured Award Winner ── */}
        <div className="rounded-xl border border-gray-200 bg-white p-4 sm:p-6">
          <div className="flex flex-col lg:flex-row gap-4 sm:gap-6">
            {/* Left: Award info */}
            <div className="lg:w-[240px] shrink-0">
              {featuredAward && (
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-amber-600 bg-amber-50 rounded-full px-3 py-1 mb-3">
                  &#127942; SHIPPY AWARD WINNER
                </span>
              )}
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mt-1">
                {featuredTool?.name}
              </h1>
              <p className="text-sm text-gray-500 mt-1.5 leading-relaxed">
                {featuredTool?.tagline}
                {featuredTool?.pricing ? ` — ${featuredTool.pricing.split("/")[0].trim()}` : ""}
              </p>
              <div className="flex items-center gap-3 mt-4">
                <span className="inline-flex items-center gap-1.5 text-sm font-medium text-green-600 border border-green-200 rounded-full px-3 py-1">
                  <ArrowUp className="size-3" />
                  {featuredShipCount} Ships
                </span>
                <span className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-500 border border-gray-200 rounded-full px-3 py-1">
                  <Minus className="size-3" />
                  {featuredSkipCount} Skips
                </span>
              </div>
            </div>

            {/* Desktop: Full reviewer quote cards */}
            <div className="flex-1 hidden sm:grid grid-cols-1 md:grid-cols-3 gap-3">
              {featuredTool?.reviews.slice(0, 3).map((review) => (
                <div key={review.reviewer.id} className="rounded-lg border border-gray-100 bg-gray-50/60 p-3 sm:p-4">
                  <div className="flex items-center gap-2 mb-2.5">
                    <span
                      className="size-2 rounded-full"
                      style={{ backgroundColor: reviewerColor(review.reviewer.id) }}
                    />
                    <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                      {review.reviewer.name.replace("The ", "")}
                    </span>
                  </div>
                  <p className="text-[13px] text-gray-600 leading-relaxed line-clamp-3">
                    &ldquo;{review.take}&rdquo;
                  </p>
                </div>
              ))}
            </div>

            {/* Mobile: Compact verdict teaser row */}
            <div className="flex sm:hidden flex-wrap gap-3 mt-1">
              {featuredTool?.reviews.slice(0, 3).map((review) => (
                <span key={review.reviewer.id} className="inline-flex items-center gap-1.5">
                  <span
                    className="size-2 rounded-full"
                    style={{ backgroundColor: reviewerColor(review.reviewer.id) }}
                  />
                  <span className="text-[12px] font-semibold text-gray-500">
                    {review.reviewer.name.replace("The ", "")}
                  </span>
                  <span className={`text-[11px] font-bold ${
                    review.verdict === "ship" ? "text-[#5558e3]" : "text-gray-400"
                  }`}>
                    {review.verdict === "ship" ? "Ship" : "Skip"}
                  </span>
                </span>
              ))}
            </div>
          </div>
          <div className="flex items-center justify-between mt-4">
            <Link
              href={`/tool/${featuredTool?.slug}`}
              className="inline-flex items-center gap-2 rounded-lg bg-[#6c5ce7] hover:bg-[#5a4bd1] text-white px-5 sm:px-6 py-2.5 text-sm font-medium transition-colors sm:ml-auto"
            >
              Read Review <ArrowRight className="size-3.5" />
            </Link>
          </div>
        </div>

        {/* ── TRENDING TICKER ── */}
        <TrendingTicker items={trendingNews} />

        {/* ── REVIEWER SPOTLIGHT ── */}
        <div className="rounded-xl border border-gray-200 bg-white px-4 sm:px-6 py-4 sm:py-5 flex flex-col md:flex-row items-start md:items-center gap-4 sm:gap-5">
          <div className="flex items-center gap-4 shrink-0">
            <img
              src={getReviewerAvatar(spotlightReviewer.avatar, 64)}
              alt={spotlightReviewer.name}
              className="size-12 rounded-full bg-gray-100 shrink-0"
            />
            <div>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                Reviewer Spotlight — This Week
              </p>
              <p className="text-sm font-bold text-gray-900">{spotlightReviewer.name}</p>
              <p className="text-xs text-gray-500 leading-relaxed max-w-[260px]">
                {spotlightReviewer.style}
              </p>
            </div>
          </div>
          {spotlightReview && (
            <p className="text-[13px] text-gray-500 italic md:ml-auto md:max-w-[50%] leading-relaxed">
              &ldquo;{spotlightReview.take}&rdquo;
            </p>
          )}
        </div>

        {/* ── FEATURED REVIEWS ── */}
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-4 sm:mb-5">Featured Reviews</h2>

          {dateGroups.map((group) => (
            <div key={group.label} className="mb-8">
              <h3 className="text-sm font-medium text-gray-500 mb-3 pb-2 border-b border-gray-100">
                {group.label}
              </h3>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                {group.tools.slice(0, 4).map((tool) => {
                  const shipCount = tool.reviews.filter((r) => r.verdict === "ship").length;
                  const skipCount = tool.reviews.length - shipCount;
                  return (
                    <Link
                      key={tool.slug}
                      href={`/tool/${tool.slug}`}
                      className="group rounded-xl border border-gray-200 bg-white p-3 sm:p-4 hover:shadow-md hover:border-gray-300 transition-all"
                    >
                      <div className="flex items-start gap-2 sm:gap-3 mb-2 sm:mb-3">
                        <ToolInitial name={tool.name} />
                        <div className="min-w-0">
                          <h4 className="text-xs sm:text-sm font-bold text-gray-900 group-hover:text-[#6c5ce7] transition-colors truncate">
                            {tool.name}
                          </h4>
                          <span className="text-[9px] sm:text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                            {tool.category}
                          </span>
                        </div>
                      </div>
                      <p className="text-[11px] sm:text-xs text-gray-500 leading-relaxed line-clamp-2 mb-2 sm:mb-3 hidden sm:block">
                        {tool.tagline}
                      </p>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-green-600">
                            <ArrowUp className="size-3" />
                            {shipCount}
                          </span>
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-gray-400">
                            <Minus className="size-3" />
                            {skipCount}
                          </span>
                        </div>
                        <div className="flex items-center -space-x-1.5">
                          {tool.reviews.slice(0, 3).map((r) => (
                            <img
                              key={r.reviewer.id}
                              src={getReviewerAvatar(r.reviewer.avatar || r.reviewer.id, 32)}
                              alt={r.reviewer.name}
                              title={r.reviewer.name}
                              className="size-6 rounded-full bg-gray-100"
                            />
                          ))}
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}

          <div className="text-center mt-2 mb-4">
            <Link
              href="/tools"
              className="inline-flex items-center gap-1.5 text-sm text-[#6c5ce7] hover:text-[#5a4bd1] font-medium transition-colors"
            >
              View all reviews <ArrowRight className="size-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* ═══════════════════════════════════════════
          RIGHT COLUMN — sidebar (full height)
          ═══════════════════════════════════════════ */}
      <aside className="hidden lg:block w-[250px] shrink-0">
        <div className="sticky top-20 space-y-6">

          {/* Recent Verdicts */}
          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <h3 className="text-sm font-bold text-gray-900 mb-4">Recent Verdicts</h3>
            <div className="space-y-3.5">
              {recentVerdicts.map((v) => (
                <Link key={v.slug} href={`/tool/${v.slug}`} className="flex items-center gap-3 group">
                  <ToolInitial name={v.name} size="size-8" />
                  <span className="flex-1 text-sm text-gray-700 group-hover:text-[#6366f1] transition-colors truncate">
                    {v.name}
                  </span>
                  <span className={`text-xs font-semibold ${
                    v.verdict === "Ship" ? "text-[#6c5ce7]" : "text-gray-400"
                  }`}>
                    {v.verdict}
                  </span>
                </Link>
              ))}
            </div>
          </div>

          {/* Community Poll */}
          <CommunityPoll options={tools.slice(0, 3).map((t) => ({ name: t.name, slug: t.slug }))} />

          {/* Daily Verdict */}
          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <h3 className="text-sm font-bold text-gray-900 mb-1">Daily Verdict</h3>
            <p className="text-xs text-gray-500 mb-3">Get the Ship or Skip verdict in your inbox every morning.</p>
            <input
              type="email"
              placeholder="you@email.com"
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#6c5ce7]/20 focus:border-[#6c5ce7] mb-2"
            />
            <button className="w-full rounded-lg bg-[#6c5ce7] hover:bg-[#5a4bd1] text-white px-3 py-2 text-sm font-medium transition-colors">
              Subscribe
            </button>
          </div>

          {/* Shippy Hall of Fame */}
          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <h3 className="text-sm font-bold text-gray-900 mb-4 flex items-center gap-1.5">
              &#127942; Shippy Hall of Fame
            </h3>
            <div className="space-y-3">
              {hallOfFame.map((award, i) => (
                <Link
                  key={award.slug}
                  href={`/tool/${award.slug}`}
                  className="flex items-center justify-between group"
                >
                  <span className="text-xs text-gray-400">
                    {i === 0 ? "This week" : award.weekStart}
                  </span>
                  <span className="text-sm text-gray-700 group-hover:text-[#6c5ce7] font-semibold transition-colors">
                    {award.name}
                  </span>
                </Link>
              ))}
            </div>
          </div>

          {/* Submit CTA */}
          <div className="rounded-xl border border-gray-200 bg-gray-50 p-5 text-center">
            <p className="text-sm font-bold text-gray-900 mb-1">Know a tool worth reviewing?</p>
            <p className="text-xs text-gray-500 mb-4">Submit it and our panel will put it through the gauntlet.</p>
            <Link
              href="/submit"
              className="block w-full rounded-full bg-[#6c5ce7] hover:bg-[#5a4bd1] text-white text-sm font-semibold py-3 transition-colors"
            >
              Submit a Tool
            </Link>
          </div>

        </div>
      </aside>
    </div>
  );
}
