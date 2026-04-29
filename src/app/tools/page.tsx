import { getTools, getAllVoteCounts, getLatestTools, getAllShippyAwards } from "@/lib/db/queries";
import Link from "next/link";
import { ToolsIndex } from "./tools-index";

export const dynamic = "force-dynamic";

function toolColor(name: string) {
  const colors = ["#6c5ce7","#e17055","#00b894","#0984e3","#d63031","#a29bfe","#fd79a8","#00cec9","#e84393","#6ab04c","#f9ca24","#7158e2"];
  let hash = 0;
  for (const ch of name) hash = (hash * 31 + ch.charCodeAt(0)) | 0;
  return colors[Math.abs(hash) % colors.length];
}

function SmallToolInitial({ name }: { name: string }) {
  const letter = (name || "?").charAt(0).toUpperCase();
  return (
    <span className="size-7 rounded-lg text-white font-bold flex items-center justify-center shrink-0" style={{ backgroundColor: toolColor(name), fontSize: 11 }}>
      {letter}
    </span>
  );
}

export default async function AllToolsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;
  const [tools, allTools, allAwards] = await Promise.all([getTools(), getLatestTools(), getAllShippyAwards()]);

  const recentVerdicts = allTools.slice(0, 5).map((t) => {
    const ships = t.reviews.filter((r) => r.verdict === "ship").length;
    return { slug: t.slug, name: t.name, verdict: ships > t.reviews.length / 2 ? "Ship" : "Skip" };
  });
  const hallOfFame = allAwards.slice(0, 4);

  const serialized = tools.map((t) => ({
    slug: t.slug,
    name: t.name,
    tagline: t.tagline,
    url: t.url,
    category: t.category,
    date: t.date,
    shipCount: t.reviews.filter((r) => r.verdict === "ship").length,
    skipCount: t.reviews.filter((r) => r.verdict === "skip").length,
    hasAward: false,
  }));

  return (
    <div className="flex flex-col lg:flex-row gap-5 items-start">
      {/* Main */}
      <div className="flex-1 min-w-0">
        <div className="mb-6">
          <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest mb-1.5">Browse</p>
          <h1 className="text-2xl sm:text-4xl font-bold text-gray-900 tracking-tight">AI Tools & Apps</h1>
          <p className="text-[15px] text-gray-500 mt-2 max-w-[640px]">
            Every tool the panel has reviewed — sortable by verdict, category, and freshness. {tools.length} tools and counting.
          </p>
        </div>
        <ToolsIndex tools={serialized} initialCategory={category ?? null} />
      </div>

      {/* Sidebar */}
      <aside className="hidden lg:block w-[250px] shrink-0">
        <div className="sticky top-20 space-y-4">
          <div className="rounded-xl border border-gray-200 bg-white p-4">
            <h3 className="text-[13px] font-bold text-gray-900 mb-3">Recent Verdicts</h3>
            <div className="space-y-2.5">
              {recentVerdicts.map((v, i) => (
                <Link key={v.slug} href={`/tool/${v.slug}`} className="flex items-center gap-2.5 group"
                  style={{ paddingBottom: i < recentVerdicts.length - 1 ? 8 : 0, borderBottom: i < recentVerdicts.length - 1 ? "1px solid #eeedf2" : "none" }}>
                  <SmallToolInitial name={v.name} />
                  <span className="flex-1 text-sm text-gray-900 font-medium group-hover:text-[#6366f1] transition-colors truncate">{v.name}</span>
                  <span className={`text-[11px] font-semibold px-2 py-0.5 rounded ${v.verdict === "Ship" ? "text-[#5558e3] bg-[#eeeefe]" : "text-gray-500 bg-gray-100"}`}>{v.verdict}</span>
                </Link>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-4">
            <h3 className="text-[13px] font-bold text-gray-900 mb-2">&#127942; Shippy Hall of Fame</h3>
            <div className="space-y-1.5">
              {hallOfFame.map((a, i) => (
                <Link key={a.slug} href={`/tool/${a.slug}`} className="flex items-center justify-between py-1.5 group">
                  <span className="text-[13px] text-gray-500">{i === 0 ? "This week" : a.weekStart}</span>
                  <span className={`text-[13px] text-gray-900 group-hover:text-[#6366f1] transition-colors ${i === 0 ? "font-semibold" : "font-medium"}`}>{a.name}</span>
                </Link>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-5 text-center">
            <p className="text-sm font-semibold text-gray-900 mb-1.5">Know a tool worth reviewing?</p>
            <p className="text-xs text-gray-500 mb-3.5 leading-relaxed">Submit it and our panel will put it through the gauntlet.</p>
            <Link href="/submit" className="block w-full rounded-full bg-[#6366f1] hover:bg-[#5558e3] text-white text-sm font-semibold py-3 transition-colors">
              Submit a Tool
            </Link>
          </div>
        </div>
      </aside>
    </div>
  );
}
