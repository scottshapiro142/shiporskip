import Link from "next/link";
import { Rocket, XCircle, ArrowRight } from "lucide-react";
import type { Tool } from "@/lib/data";
import { ToolIcon } from "@/components/tool-icon";

interface NewToolsProps {
  tools: Tool[];
}

export function NewTools({ tools }: NewToolsProps) {
  return (
    <section className="bg-[#f8fafc] py-16 lg:py-20">
      <div className="max-w-7xl mx-auto px-6">
        {/* Section heading */}
        <div className="mb-10">
          <h2 className="text-3xl lg:text-4xl font-bold text-[#1a1a1a] mb-3">
            Latest Reviews
          </h2>
          <div className="w-16 h-1 bg-[#ff6b6b] rounded-full" />
        </div>

        {/* Tools grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tools.map((tool) => {
            const shipCount = tool.reviews.filter((r) => r.verdict === "ship").length;
            const skipCount = tool.reviews.length - shipCount;
            const consensus = shipCount > skipCount ? "ship" : "skip";

            return (
              <Link
                key={tool.slug}
                href={`/tool/${tool.slug}`}
                className="group bg-white rounded-lg p-5 border border-[#f1f5f9] hover:shadow-lg hover:shadow-[rgba(255,107,107,0.1)] hover:-translate-y-0.5 transition-all duration-200"
              >
                {/* Tool icon and verdict */}
                <div className="flex items-start gap-4 mb-4">
                  <ToolIcon
                    url={tool.url}
                    name={tool.name}
                    size={64}
                    className="size-14 rounded-xl bg-[#f8fafc] shrink-0"
                  />

                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-[#1a1a1a] text-lg mb-1 group-hover:text-[#ff6b6b] transition-colors line-clamp-1">
                      {tool.name}
                    </h3>
                    <p className="text-sm text-[#64748b] line-clamp-2 leading-relaxed">
                      {tool.tagline}
                    </p>
                  </div>

                  {/* Verdict badge */}
                  <div className={`shrink-0 flex flex-col items-center gap-0.5 rounded-lg border px-3 py-2 ${
                    consensus === "ship"
                      ? "border-[rgba(255,107,107,0.2)] bg-[rgba(255,107,107,0.05)]"
                      : "border-[#e2e8f0] bg-[#f8fafc]"
                  }`}>
                    {consensus === "ship" ? (
                      <Rocket className="size-4 text-[#ff6b6b]" />
                    ) : (
                      <XCircle className="size-4 text-[#64748b]" />
                    )}
                    <span className={`text-xs font-bold font-mono ${
                      consensus === "ship" ? "text-[#ff6b6b]" : "text-[#64748b]"
                    }`}>
                      {shipCount}
                    </span>
                  </div>
                </div>

                {/* Metadata */}
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-[#94a3b8] font-mono">{tool.category}</span>
                  <span className="text-[#e2e8f0]">•</span>
                  <span className="text-[#94a3b8] font-mono">{tool.date}</span>
                  {tool.aiType === "ai-native" && (
                    <>
                      <span className="text-[#e2e8f0]">•</span>
                      <span className="text-[#ff6b6b] font-mono font-semibold">AI</span>
                    </>
                  )}
                </div>
              </Link>
            );
          })}
        </div>

        {/* View all link */}
        <div className="mt-10 text-right">
          <Link
            href="/tools"
            className="inline-flex items-center gap-2 text-sm text-[#64748b] hover:text-[#ff6b6b] transition-colors font-medium"
          >
            View all reviews
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
