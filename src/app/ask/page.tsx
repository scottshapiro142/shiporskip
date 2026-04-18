import { AIRecommender } from "@/components/ai-recommender";
import { Sparkles } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Ask AI — Tool Recommendations",
  description:
    "Get personalized AI tool recommendations. Ask our AI assistant which tool is best for your needs.",
};

export default function AskPage() {
  return (
    <div className="max-w-3xl mx-auto pt-10">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-2">
          <Sparkles className="size-5 text-ship" />
          <h1 className="text-2xl font-bold tracking-tight">Ask Our AI</h1>
        </div>
        <p className="text-muted-foreground text-sm">
          Get personalized tool recommendations from our AI assistant. It knows
          every tool on Ship or Skip and can help you find the perfect match.
        </p>
      </div>

      {/* Example questions */}
      <div className="mb-6 p-4 rounded-lg bg-muted/50 border border-border">
        <p className="text-xs font-mono text-muted-foreground uppercase tracking-widest mb-3">
          Try asking
        </p>
        <div className="grid md:grid-cols-2 gap-2 text-xs text-muted-foreground">
          <div className="p-3 rounded-md bg-background border border-border">
            &quot;Which tool is best for coding?&quot;
          </div>
          <div className="p-3 rounded-md bg-background border border-border">
            &quot;Compare Cursor vs Claude Code&quot;
          </div>
          <div className="p-3 rounded-md bg-background border border-border">
            &quot;What&apos;s good for video editing?&quot;
          </div>
          <div className="p-3 rounded-md bg-background border border-border">
            &quot;Show me AI design tools&quot;
          </div>
        </div>
      </div>

      {/* Chat interface */}
      <div className="rounded-lg border border-border bg-card p-4 h-[600px]">
        <AIRecommender />
      </div>

      {/* Info */}
      <div className="mt-6 p-4 rounded-lg bg-ship/10 border border-ship/20">
        <p className="text-xs text-muted-foreground leading-relaxed">
          <span className="font-semibold text-ship">Powered by Claude Sonnet 4.6</span>
          {" — "}
          Our AI assistant has access to all tools on Ship or Skip, including
          panel reviews, pricing, and categories. Recommendations are based on
          real data from our database, not general knowledge.
        </p>
      </div>
    </div>
  );
}
