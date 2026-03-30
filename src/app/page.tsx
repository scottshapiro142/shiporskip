import { Badge } from "@/components/ui/badge";
import { getTools, getNewsArticles, getToolIcon, getReviewerAvatar } from "@/lib/db/queries";
import { Flame } from "lucide-react";
import Link from "next/link";
import { ToolViews } from "@/components/tool-views";

export default async function Home() {
  const [tools, newsArticles] = await Promise.all([
    getTools(),
    getNewsArticles(),
  ]);

  return (
    <div className="space-y-16">
      <section className="pt-8">
        <p className="text-sm font-mono text-text-tertiary uppercase tracking-widest mb-3">
          Daily AI Tool Reviews
        </p>
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight leading-[1.1] max-w-2xl">
          One tool. Multiple perspectives.{" "}
          <span className="text-text-tertiary">Ship or Skip.</span>
        </h1>
        <p className="mt-4 text-lg text-text-secondary max-w-xl leading-relaxed">
          A panel of AI critics reviews the latest tools so you don&apos;t have
          to. Opinionated, fast, no fluff.
        </p>
        <div className="flex gap-3 mt-6">
          <Link
            href="/submit"
            className="inline-flex items-center justify-center rounded-md bg-foreground text-background px-4 py-2 text-sm font-medium hover:bg-foreground/90 transition-colors"
          >
            Submit a tool
          </Link>
        </div>
      </section>

      <section>
        <div className="flex items-center gap-2 mb-4">
          <Flame className="size-4 text-orange-500" />
          <h2 className="text-sm font-mono text-text-tertiary uppercase tracking-widest">
            Hot News
          </h2>
        </div>
        <div className="grid gap-2 md:grid-cols-2 lg:grid-cols-3">
          {newsArticles.map((article) => (
            <Link
              key={article.slug}
              href={`/news/${article.slug}`}
              className="group flex items-start gap-3 rounded-lg border border-border bg-card p-3 hover:border-border/80 hover:bg-card/80 transition-all"
            >
              <img
                src={getToolIcon(article.sourceUrl, 32)}
                alt={article.source}
                className="size-5 rounded mt-0.5 shrink-0"
              />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-card-foreground group-hover:text-foreground transition-colors leading-snug line-clamp-2">
                  {article.title}
                </p>
                <div className="flex items-center gap-2 mt-1.5">
                  <Badge variant="outline" className="text-[10px] px-1.5 py-0">
                    {article.tag}
                  </Badge>
                  <span className="text-[11px] text-muted-foreground">
                    {article.source}
                  </span>
                  <span className="text-[11px] text-muted-foreground font-mono">
                    {article.time || article.date}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <ToolViews tools={tools} />

      <section className="border-t border-border pt-12">
        <h2 className="text-sm font-mono text-text-tertiary uppercase tracking-widest mb-6">
          The Panel
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            {
              seed: "builder-dev-2026",
              name: "The Builder",
              angle: "Can I ship with this?",
            },
            {
              seed: "skeptic-critic-2026",
              name: "The Skeptic",
              angle: "Does this actually work?",
            },
            {
              seed: "creator-artist-2026",
              name: "The Creator",
              angle: "Will this save me time?",
            },
            {
              seed: "futurist-vision-2026",
              name: "The Futurist",
              angle: "Where does this fit?",
            },
          ].map((r) => (
            <div
              key={r.name}
              className="rounded-lg border border-border bg-card p-4"
            >
              <img
                src={getReviewerAvatar(r.seed, 80)}
                alt={r.name}
                className="size-12 rounded-full bg-muted mb-3"
              />
              <p className="font-medium text-sm text-card-foreground">
                {r.name}
              </p>
              <p className="text-xs text-muted-foreground mt-1">{r.angle}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
