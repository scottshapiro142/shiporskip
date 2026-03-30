import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { reviewers, getReviewerAvatar } from "@/lib/data";
import Link from "next/link";

const reviewerBios = [
  {
    ...reviewers[0],
    bio: "10 years shipping production software. Former startup CTO turned indie hacker. Evaluates every tool through one lens: can I build something real with this, or is it just a demo? Cares about DX, docs, and whether the thing actually works at 2am when you're debugging.",
    expertise: ["Developer Tools", "APIs", "Infrastructure", "DevOps"],
    catchphrase: "Show me the docs.",
  },
  {
    ...reviewers[1],
    bio: "Ex-product analyst who's seen too many hype cycles. Spent 5 years reviewing enterprise software before AI ate the world. Tests every claim, reads the fine print, and checks if the demo matches reality. The reviewer your marketing team fears.",
    expertise: ["Product Analysis", "Benchmarks", "Pricing", "Fine Print"],
    catchphrase: "But does it actually work?",
  },
  {
    ...reviewers[2],
    bio: "Full-time content creator and designer running a one-person studio. Evaluates tools based on how they fit into creative workflows — video, audio, design, writing. If it saves an hour of editing, it ships. If it adds complexity, it skips.",
    expertise: ["Content Creation", "Design", "Audio & Video", "Workflows"],
    catchphrase: "Time saved is money earned.",
  },
  {
    ...reviewers[3],
    bio: "AI researcher and strategist who thinks in 5-year timelines. Looks at every tool as a signal of where the industry is heading. Cares less about today's features and more about what this means for the ecosystem. Connects dots others miss.",
    expertise: ["AI Strategy", "Market Trends", "Platform Plays", "Research"],
    catchphrase: "Zoom out.",
  },
];

const processSteps = [
  {
    step: "01",
    title: "Discovery",
    description:
      "We scan Product Hunt, Hacker News, GitHub Trending, AI newsletters, and community submissions daily to find the most interesting new AI tools.",
  },
  {
    step: "02",
    title: "Hands-on Testing",
    description:
      "Every tool gets tested with real use cases — not just the happy-path demo. We sign up, build something, hit the edges, and check what breaks.",
  },
  {
    step: "03",
    title: "Panel Review",
    description:
      "Each reviewer evaluates the tool from their unique angle. No group consensus required — disagreements are the point. You get multiple honest perspectives.",
  },
  {
    step: "04",
    title: "Verdict",
    description:
      "Ship or Skip. No 7/10 scores, no \"it depends\" hedging. Each reviewer commits to a verdict and backs it up with a specific take.",
  },
  {
    step: "05",
    title: "Publish",
    description:
      "The review goes live with a 60-second video demo, the panel's verdicts, and related tools. One tool per day, every day.",
  },
];

export default function ReviewsPage() {
  return (
    <div className="max-w-3xl mx-auto space-y-16">
      <section className="pt-8">
        <p className="text-sm font-mono text-muted-foreground uppercase tracking-widest mb-3">
          Our Process
        </p>
        <h1 className="text-4xl font-bold tracking-tight leading-tight">
          How we review AI tools
        </h1>
        <p className="mt-4 text-lg text-muted-foreground leading-relaxed max-w-xl">
          No sponsorships. No affiliate links. No scores out of 10. Just four
          perspectives and a binary verdict — Ship or Skip.
        </p>
      </section>

      <section>
        <h2 className="text-sm font-mono text-muted-foreground uppercase tracking-widest mb-8">
          The Process
        </h2>
        <div className="space-y-6">
          {processSteps.map((step) => (
            <div key={step.step} className="flex gap-5">
              <div className="shrink-0">
                <span className="text-2xl font-bold text-muted-foreground/30 font-mono">
                  {step.step}
                </span>
              </div>
              <div>
                <h3 className="font-semibold text-foreground">{step.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground leading-relaxed">
                  {step.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <Separator />

      <section>
        <h2 className="text-sm font-mono text-muted-foreground uppercase tracking-widest mb-8">
          Meet the Panel
        </h2>
        <div className="space-y-6">
          {reviewerBios.map((reviewer) => (
            <div
              key={reviewer.id}
              className="rounded-lg border border-border bg-card p-6"
            >
              <div className="flex items-start gap-4">
                <img
                  src={getReviewerAvatar(reviewer.avatar, 128)}
                  alt={reviewer.name}
                  className="size-16 rounded-full bg-muted shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3">
                    <h3 className="font-semibold text-lg text-card-foreground">
                      {reviewer.name}
                    </h3>
                    <Badge variant="secondary" className="text-xs">
                      {reviewer.role}
                    </Badge>
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground italic font-mono">
                    &ldquo;{reviewer.catchphrase}&rdquo;
                  </p>
                  <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
                    {reviewer.bio}
                  </p>
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {reviewer.expertise.map((tag) => (
                      <Badge
                        key={tag}
                        variant="outline"
                        className="text-[10px]"
                      >
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <Separator />

      <section>
        <h2 className="text-sm font-mono text-muted-foreground uppercase tracking-widest mb-4">
          What We Look For
        </h2>
        <div className="grid md:grid-cols-2 gap-4">
          {[
            {
              label: "Ship signals",
              color: "text-ship",
              items: [
                "Solves a real problem, not a demo problem",
                "Works on the first try without hand-holding",
                "Pricing makes sense for the value",
                "Good docs and developer experience",
                "Active development and responsive team",
              ],
            },
            {
              label: "Skip signals",
              color: "text-skip",
              items: [
                "Demo looks great, real use breaks down",
                "Solves a problem nobody actually has",
                "Pricing assumes VC funding",
                "\"AI-powered\" wrapper around an API call",
                "No updates in 3+ months",
              ],
            },
          ].map((col) => (
            <div
              key={col.label}
              className="rounded-lg border border-border bg-card p-5"
            >
              <h3 className={`font-semibold text-sm ${col.color} mb-3`}>
                {col.label}
              </h3>
              <ul className="space-y-2">
                {col.items.map((item) => (
                  <li
                    key={item}
                    className="text-sm text-muted-foreground flex items-start gap-2"
                  >
                    <span className={`${col.color} mt-1 text-xs`}>
                      {col.color.includes("ship") ? "+" : "-"}
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <Separator />

      <section className="text-center space-y-4 pb-8">
        <h2 className="text-2xl font-bold tracking-tight">
          Know a tool worth reviewing?
        </h2>
        <p className="text-muted-foreground max-w-md mx-auto">
          Submit it and our panel will give their honest verdict. The most
          requested tools get reviewed first.
        </p>
        <Link href="/submit">
          <Button size="lg" className="mt-2">
            Submit a tool for review
          </Button>
        </Link>
      </section>
    </div>
  );
}
