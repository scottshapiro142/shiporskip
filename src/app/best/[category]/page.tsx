import { getTools, getReviewerAvatar } from "@/lib/db/queries";
import { getReviewScore } from "@/lib/data";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowRight, ArrowUp, Minus } from "lucide-react";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

function toolColor(name: string) {
  const colors = ["#6c5ce7","#e17055","#00b894","#0984e3","#d63031","#a29bfe","#fd79a8","#00cec9","#e84393","#6ab04c","#f9ca24","#7158e2"];
  let hash = 0;
  for (const ch of name) hash = (hash * 31 + ch.charCodeAt(0)) | 0;
  return colors[Math.abs(hash) % colors.length];
}

function ToolInitial({ name, size = 40 }: { name: string; size?: number }) {
  const letter = (name || "?").charAt(0).toUpperCase();
  return (
    <span
      className="rounded-xl text-white font-bold flex items-center justify-center shrink-0"
      style={{ backgroundColor: toolColor(name), width: size, height: size, fontSize: size * 0.4 }}
    >
      {letter}
    </span>
  );
}

/** Map URL slug to display name and matching categories */
const CATEGORY_MAP: Record<string, { display: string; matches: string[] }> = {
  "ai-coding-tools": { display: "AI Coding Tools", matches: ["Developer Tools", "Dev Tools", "Coding Tools", "Code Generation", "AI Coding Agents"] },
  "ai-agents": { display: "AI Agents", matches: ["AI Agents", "Agents", "Agent/Automation", "Agent Frameworks", "Browser Automation"] },
  "ai-models": { display: "AI Models", matches: ["AI Models", "Open Source Models", "Foundation Models", "Language Models", "Local AI"] },
  "productivity": { display: "Productivity Tools", matches: ["Productivity", "AI Productivity", "Business Tools"] },
  "design-creative": { display: "Design & Creative Tools", matches: ["Design & Creative", "Creative Tools", "Design Tools", "Image Generation"] },
  "infrastructure": { display: "AI Infrastructure", matches: ["Infrastructure", "AI Infrastructure", "Agent Infrastructure"] },
  "ai-assistants": { display: "AI Assistants", matches: ["AI Assistants", "Chat & Assistants", "Personal AI", "Consumer AI"] },
  "data-analytics": { display: "Data & Analytics Tools", matches: ["Data & Analytics", "Data", "Analytics", "AI Analytics"] },
  "marketing": { display: "Marketing & Sales Tools", matches: ["Marketing", "Marketing & SEO", "Sales", "Content Creation"] },
  "security": { display: "Security Tools", matches: ["Security", "AI Security", "AI Safety & Governance"] },
  "audio-voice": { display: "Audio & Voice Tools", matches: ["Audio & Voice", "Voice AI", "Audio AI"] },
  "video-media": { display: "Video & Media Tools", matches: ["Video & Media", "Video Generation", "Video AI"] },
  "research": { display: "Research Tools", matches: ["Research", "Search & Research", "AI Research", "AI Search"] },
  "education": { display: "Education Tools", matches: ["Education", "AI Education"] },
  "no-code": { display: "No-Code Tools", matches: ["No-Code", "No-Code / Low-Code"] },
};

export async function generateMetadata({ params }: { params: Promise<{ category: string }> }): Promise<Metadata> {
  const { category } = await params;
  const catInfo = CATEGORY_MAP[category];
  if (!catInfo) return {};

  const year = new Date().getFullYear();
  const title = `Best ${catInfo.display} (${year}) — Ship or Skip Rankings`;
  const description = `The best ${catInfo.display.toLowerCase()} of ${year}, ranked by our panel of seven critics. Only tools that earned a Ship verdict make the list.`;

  return { title, description, openGraph: { title, description } };
}

export default async function BestOfPage({ params }: { params: Promise<{ category: string }> }) {
  const { category } = await params;
  const catInfo = CATEGORY_MAP[category];
  if (!catInfo) notFound();

  const allTools = await getTools();
  const year = new Date().getFullYear();

  // Filter tools matching this category
  const categoryTools = allTools.filter((t) =>
    catInfo.matches.some((m) => t.category.toLowerCase() === m.toLowerCase())
  );

  if (categoryTools.length === 0) notFound();

  // Sort: Ships first (by rating desc), then Skips
  const ranked = categoryTools
    .map((t) => {
      const shipCount = t.reviews.filter((r) => r.verdict === "ship").length;
      const skipCount = t.reviews.length - shipCount;
      const rating = t.reviews.length > 0
        ? Math.round(t.reviews.reduce((s, r) => s + getReviewScore(r), 0) / t.reviews.length)
        : 0;
      return { ...t, shipCount, skipCount, rating, verdict: shipCount > skipCount ? "Ship" as const : "Skip" as const };
    })
    .sort((a, b) => b.rating - a.rating);

  const shipped = ranked.filter((t) => t.verdict === "Ship");
  const skipped = ranked.filter((t) => t.verdict === "Skip");

  // JSON-LD ItemList
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `Best ${catInfo.display} ${year}`,
    description: `Top ${catInfo.display.toLowerCase()} ranked by the Ship or Skip review panel.`,
    numberOfItems: shipped.length,
    itemListElement: shipped.map((t, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: t.name,
      url: `https://shiporskip.ai/tool/${t.slug}`,
    })),
  };
  const jsonLdScript = JSON.stringify(jsonLd);

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript }}
      />

      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-[12px] text-gray-500">
        <Link href="/" className="hover:text-[#6366f1] transition-colors">Home</Link>
        <span>/</span>
        <Link href="/tools" className="hover:text-[#6366f1] transition-colors">Tools</Link>
        <span>/</span>
        <span className="text-gray-900">Best {catInfo.display}</span>
      </div>

      {/* Hero */}
      <section>
        <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-2">Best of {year}</p>
        <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 tracking-tight">
          Best {catInfo.display}
        </h1>
        <p className="mt-3 text-[15px] text-gray-500 leading-relaxed max-w-2xl">
          {categoryTools.length} tools reviewed by our panel of seven critics. Only tools that earn a majority Ship verdict make the ranked list below. Updated as new tools are reviewed.
        </p>
      </section>

      {/* Shipped — ranked list */}
      {shipped.length > 0 && (
        <section>
          <h2 className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-4">
            Shipped — Panel Recommended
          </h2>
          <div className="space-y-3">
            {shipped.map((tool, i) => {
              const neighbor = shipped.find((t) => t.slug !== tool.slug);
              return (
              <div
                key={tool.slug}
                className="flex items-center gap-4 rounded-xl border border-gray-200 bg-white p-4 sm:p-5 hover:shadow-md hover:border-gray-300 transition-all"
              >
                <span className="text-2xl font-bold text-gray-200 w-8 text-right shrink-0 font-mono">
                  {i + 1}
                </span>
                <ToolInitial name={tool.name} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <Link href={`/tool/${tool.slug}`} className="text-[15px] font-semibold text-gray-900 hover:text-[#6c5ce7] transition-colors truncate">
                      {tool.name}
                    </Link>
                    <span className="text-[10px] font-bold text-[#5558e3] bg-[#eeeefe] rounded-full px-2 py-0.5 shrink-0">
                      {tool.rating}/100
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5 truncate hidden sm:block">{tool.tagline}</p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-green-600">
                    <ArrowUp className="size-3" /> {tool.shipCount}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs text-gray-400">
                    <Minus className="size-3" /> {tool.skipCount}
                  </span>
                </div>
                {neighbor && (
                  <Link
                    href={`/vs/${tool.slug}-vs-${neighbor.slug}`}
                    className="hidden sm:inline-flex text-[10px] font-semibold text-[#5558e3] bg-[#eeeefe] hover:bg-[#e0e1fc] rounded-full px-2.5 py-1 transition-colors shrink-0"
                  >
                    vs {neighbor.name}
                  </Link>
                )}
                <div className="hidden sm:flex items-center -space-x-1.5 shrink-0">
                  {tool.reviews.slice(0, 3).map((r) => (
                    <img
                      key={r.reviewer.id}
                      src={getReviewerAvatar(r.reviewer.avatar || r.reviewer.id, 32)}
                      alt={r.reviewer.name}
                      className="size-6 rounded-full bg-gray-100"
                    />
                  ))}
                </div>
              </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Skipped */}
      {skipped.length > 0 && (
        <section>
          <h2 className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-4">
            Skipped — Not Recommended
          </h2>
          <div className="space-y-2">
            {skipped.map((tool) => (
              <Link
                key={tool.slug}
                href={`/tool/${tool.slug}`}
                className="group flex items-center gap-4 rounded-xl border border-gray-200 bg-white p-3 sm:p-4 hover:shadow-sm hover:border-gray-300 transition-all opacity-70 hover:opacity-100"
              >
                <ToolInitial name={tool.name} size={32} />
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-medium text-gray-700 group-hover:text-[#6c5ce7] transition-colors truncate">
                    {tool.name}
                  </h3>
                </div>
                <span className="text-[11px] font-semibold text-gray-400 bg-gray-100 rounded-full px-2.5 py-0.5 shrink-0">
                  Skip
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Other categories */}
      <section>
        <h2 className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-3">Other Categories</h2>
        <div className="flex flex-wrap gap-2">
          {Object.entries(CATEGORY_MAP)
            .filter(([slug]) => slug !== category)
            .slice(0, 8)
            .map(([slug, info]) => (
              <Link
                key={slug}
                href={`/best/${slug}`}
                className="text-[11px] font-semibold text-gray-500 bg-gray-100 hover:bg-[#eeeefe] hover:text-[#5558e3] rounded-full px-3 py-1.5 transition-colors"
              >
                {info.display}
              </Link>
            ))}
        </div>
      </section>

      {/* CTA */}
      <section className="text-center pb-4">
        <Link
          href="/tools"
          className="inline-flex items-center gap-2 text-sm text-[#6c5ce7] hover:text-[#5a4bd1] font-medium transition-colors"
        >
          Browse all reviewed tools <ArrowRight className="size-3.5" />
        </Link>
      </section>
    </div>
  );
}
