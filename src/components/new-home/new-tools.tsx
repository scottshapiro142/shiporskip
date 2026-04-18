import Link from "next/link";
import { Rocket, XCircle, ArrowRight } from "lucide-react";
import type { Tool } from "@/lib/data";
import { ToolIcon } from "@/components/tool-icon";

interface NewToolsProps {
  tools: Tool[];
}

export function NewTools({ tools }: NewToolsProps) {
  return (
    <section className="bg-slate-50 py-16 lg:py-20">
      <div className="max-w-7xl mx-auto px-6">
        {/* Section heading */}
        <div className="mb-10">
          <h2 className="text-3xl lg:text-4xl font-bold text-nh-heading mb-3">
            Latest Reviews
          </h2>
          <div className="w-16 h-1 bg-coral rounded-full" />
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
                className="group bg-white rounded-lg p-5 border border-slate-200 hover:shadow-lg hover:shadow-coral-light/50 hover:-translate-y-0.5 transition-all duration-200"
              >
                {/* Tool icon and verdict */}
                <div className="flex items-start gap-4 mb-4">
                  <ToolIcon
                    url={tool.url}
                    name={tool.name}
                    size={64}
                    className="size-14 rounded-xl bg-slate-50 shrink-0"
                  />

                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-nh-heading text-base mb-1 group-hover:text-coral transition-colors line-clamp-1">
                      {tool.name}
                    </h3>
                    <p className="text-xs text-nh-body line-clamp-2 leading-relaxed">
                      {tool.tagline}
                    </p>
                  </div>

                  {/* Verdict badge */}
                  <div className={`shrink-0 flex flex-col items-center gap-0.5 rounded-lg border px-3 py-2 ${
                    consensus === "ship"
                      ? "border-coral/20 bg-coral/5"
                      : "border-slate-200 bg-slate-50"
                  }`}>
                    {consensus === "ship" ? (
                      <Rocket className="size-4 text-coral" />
                    ) : (
                      <XCircle className="size-4 text-nh-body" />
                    )}
                    <span className={`text-xs font-bold font-mono ${
                      consensus === "ship" ? "text-coral" : "text-nh-body"
                    }`}>
                      {shipCount}
                    </span>
                  </div>
                </div>

                {/* Metadata */}
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-slate-400 font-mono">{tool.category}</span>
                  <span className="text-slate-200">•</span>
                  <span className="text-slate-400 font-mono">{tool.date}</span>
                  {tool.aiType === "ai-native" && (
                    <>
                      <span className="text-slate-200">•</span>
                      <span className="text-coral font-mono font-semibold">AI</span>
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
            className="inline-flex items-center gap-2 text-sm text-nh-body hover:text-coral transition-colors font-medium"
          >
            View all reviews
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
