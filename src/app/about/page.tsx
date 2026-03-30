import { Separator } from "@/components/ui/separator";

export default function AboutPage() {
  return (
    <div className="max-w-xl mx-auto space-y-10">
      <section className="pt-8">
        <p className="text-sm font-mono text-muted-foreground uppercase tracking-widest mb-3">
          About
        </p>
        <h1 className="text-3xl font-bold tracking-tight">
          Cut through the AI hype.
        </h1>
        <p className="mt-4 text-muted-foreground leading-relaxed">
          Every day, a new AI tool launches. Most are noise. Ship or Skip exists
          to separate signal from noise with fast, opinionated reviews from
          multiple perspectives.
        </p>
      </section>

      <Separator />

      <section className="space-y-4">
        <h2 className="font-semibold">How it works</h2>
        <div className="space-y-3 text-sm text-muted-foreground leading-relaxed">
          <p>
            <span className="text-foreground font-medium">1. We find tools</span>{" "}
            — trending on Product Hunt, Hacker News, GitHub, AI newsletters, and
            community submissions.
          </p>
          <p>
            <span className="text-foreground font-medium">
              2. Our panel reviews them
            </span>{" "}
            — four AI critics with different perspectives: The Builder, The
            Skeptic, The Creator, and The Futurist.
          </p>
          <p>
            <span className="text-foreground font-medium">
              3. Each gives a verdict
            </span>{" "}
            — Ship (worth your time) or Skip (don&apos;t bother). No scores, no
            stars, no hedging.
          </p>
          <p>
            <span className="text-foreground font-medium">
              4. You decide
            </span>{" "}
            — read the takes, watch the 60-second demo, make your own call.
          </p>
        </div>
      </section>

      <Separator />

      <section className="space-y-4">
        <h2 className="font-semibold">Built by</h2>
        <p className="text-sm text-muted-foreground leading-relaxed">
          Ship or Skip is a project by{" "}
          <a
            href="https://x.com/scottshapiro__"
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline"
          >
            Scott Shapiro
          </a>
          , powered by NanoClaw and Claude. The reviews, video demos, and
          site updates are automated — because what better way to review AI
          tools than with AI.
        </p>
      </section>
    </div>
  );
}
