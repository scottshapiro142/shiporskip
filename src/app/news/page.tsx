import { getNewsArticles, getLatestTools, getAllShippyAwards } from "@/lib/db/queries";
import Link from "next/link";
import { NewsList } from "./news-list";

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

function ToolInitial({ name, size = "size-7" }: { name: string; size?: string }) {
  const letter = (name || "?").charAt(0).toUpperCase();
  const bg = toolColor(name);
  return (
    <span
      className={`${size} rounded-lg text-white font-bold flex items-center justify-center shrink-0`}
      style={{ backgroundColor: bg, fontSize: size === "size-7" ? 11 : 12 }}
    >
      {letter}
    </span>
  );
}

export default async function AllNewsPage() {
  const [articles, tools, allAwards] = await Promise.all([
    getNewsArticles(),
    getLatestTools(),
    getAllShippyAwards(),
  ]);

  const recentVerdicts = tools.slice(0, 5).map((t) => {
    const ships = t.reviews.filter((r) => r.verdict === "ship").length;
    return { slug: t.slug, name: t.name, verdict: ships > t.reviews.length / 2 ? "Ship" : "Skip" };
  });

  const hallOfFame = allAwards.slice(0, 4);

  return (
    <div className="flex flex-col lg:flex-row gap-5 items-start">
      {/* Main column */}
      <div className="flex-1 min-w-0">
        <div className="mb-6">
          <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest mb-1.5">News</p>
          <h1 className="text-2xl sm:text-4xl font-bold text-gray-900 tracking-tight">What happened in AI today</h1>
          <p className="text-[15px] text-gray-500 mt-2 max-w-[640px]">
            Editorial reporting from the Ship or Skip panel — opinionated, dated, and signed.
          </p>
        </div>

        <NewsList articles={articles} />
      </div>

      {/* Right sidebar */}
      <aside className="hidden lg:block w-[250px] shrink-0">
        <div className="sticky top-20 space-y-4">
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
                  <ToolInitial name={v.name} />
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

          {/* Community Poll */}
          <div className="rounded-xl border border-gray-200 bg-white p-4">
            <h3 className="text-[13px] font-bold text-gray-900 mb-1">Community Poll</h3>
            <p className="text-sm text-gray-600 mb-3">Which tool are you most excited about?</p>
            <div className="space-y-2">
              {tools.slice(0, 3).map((t, i) => {
                const pcts = [42, 31, 18];
                return (
                  <div key={t.slug} className="flex items-center gap-2.5">
                    <ToolInitial name={t.name} size="size-6" />
                    <span className="flex-1 text-[13px] text-gray-600 bg-[#efedf5] rounded-lg px-2.5 py-1.5 truncate">{t.name}</span>
                    <span className="text-xs text-gray-500 tabular-nums w-8 text-right">{pcts[i]}%</span>
                  </div>
                );
              })}
              <div className="flex items-center gap-2.5">
                <span className="size-6 rounded-lg bg-gray-400 text-white font-bold text-[10px] flex items-center justify-center shrink-0">+</span>
                <span className="flex-1 text-[13px] text-gray-600 bg-[#efedf5] rounded-lg px-2.5 py-1.5">Other</span>
                <span className="text-xs text-gray-500 tabular-nums w-8 text-right">9%</span>
              </div>
            </div>
            <button className="w-full mt-3 rounded-full border border-[#6366f1] text-[#6366f1] text-[13px] font-medium py-2 hover:bg-[#6366f1]/5 transition-colors">
              Vote
            </button>
            <div className="flex items-center justify-between mt-2.5 text-[11px] text-gray-400">
              <span>328 votes</span>
              <span>Closes Fri, May 2</span>
            </div>
          </div>

          {/* Daily Verdict */}
          <div className="rounded-xl border border-gray-200 bg-white p-4">
            <h3 className="text-[13px] font-bold text-gray-900 mb-1">Daily Verdict</h3>
            <p className="text-[13px] text-gray-500 leading-snug mb-3">
              Get the Ship or Skip verdict in your inbox every morning.
            </p>
            <input
              type="email"
              placeholder="you@email.com"
              className="w-full rounded-full border border-gray-200 bg-[#fafaff] px-3.5 py-2 text-[13px] text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#6366f1]/20 focus:border-[#6366f1] mb-2"
            />
            <button className="w-full rounded-full bg-[#6366f1] hover:bg-[#5558e3] text-white px-4 py-2 text-[13px] font-medium transition-colors">
              Subscribe
            </button>
          </div>

          {/* Shippy Hall of Fame */}
          <div className="rounded-xl border border-gray-200 bg-white p-4">
            <h3 className="text-[13px] font-bold text-gray-900 mb-2">&#127942; Shippy Hall of Fame</h3>
            <div className="space-y-1.5">
              {hallOfFame.map((award, i) => (
                <Link
                  key={award.slug}
                  href={`/tool/${award.slug}`}
                  className="flex items-center justify-between py-1.5 group"
                >
                  <span className="text-[13px] text-gray-500">{i === 0 ? "This week" : award.weekStart}</span>
                  <span className={`text-[13px] text-gray-900 group-hover:text-[#6366f1] transition-colors ${i === 0 ? "font-semibold" : "font-medium"}`}>
                    {award.name}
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
