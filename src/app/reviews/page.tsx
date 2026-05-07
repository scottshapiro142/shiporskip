"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { reviewers, getReviewerAvatar } from "@/lib/data";
import Link from "next/link";

const reviewerBios = [
  {
    ...reviewers[0],
    angle: "Can I ship with this?",
    bio: "Practicing engineer who ships code, reads repos, and has opinions about developer experience. Gets excited about clean API design, composable primitives, and docs that assume intelligence but not prior knowledge. Tired of tools that require 6 environment variables before hello-world and README files that are marketing copy with a code block at the bottom.",
    expertise: ["API Design", "Developer Experience", "Documentation", "Performance"],
    catchphrase: "Name the primitive.",
    excited: ["Clean APIs where the right thing is the easy thing", "Composable primitives over wholesale platforms", "Performance from thinking, not hardware"],
    tiredOf: ["Landing pages that don't say what the thing does", "\"AI-powered\" as a feature, not an implementation detail", "Frameworks that wrap three API calls and call themselves a platform"],
  },
  {
    ...reviewers[1],
    angle: "Does this actually work?",
    bio: "Not a contrarian — ships a 5 when something genuinely works. Tired of wrappers around a single API call with a Tailwind UI, agent frameworks that demo beautifully and collapse on real workflows, and \"enterprise-ready\" claims from tools shipped 3 weeks ago. Names competitors by name. Predicts what kills a tool in 12 months.",
    expertise: ["Competitor Analysis", "Stress Testing", "Pricing", "Market Survival"],
    catchphrase: "What kills this in 12 months?",
    excited: ["Tools that work as advertised on the first try", "Honest pricing with no surprise gotchas", "Real benchmarks with methodology"],
    tiredOf: ["MCP servers that solve problems nobody has", "Benchmarks designed by the tool's author", "\"Enterprise-ready\" from tools shipped 3 weeks ago"],
  },
  {
    ...reviewers[2],
    angle: "Would I ship what this produces?",
    bio: "Works in content, design, and craft. Cares about what things feel like to use, what they produce, and whether the output has taste. Evaluates the editing surface — how a user refines output — not just the first generation. If the output has the AI fingerprint (em dashes, \"delve,\" uncanny symmetry), it's a skip.",
    expertise: ["Output Quality", "Creative Workflows", "Editing & Iteration", "Taste"],
    catchphrase: "Describe the artifact.",
    excited: ["Output you'd actually ship, not fix", "Defaults that are tasteful without being restrictive", "Tools that enable self-expression, not just production"],
    tiredOf: ["Output that looks like every other AI tool's output", "Templates presented as personalization", "Generated content with the AI fingerprint"],
  },
  {
    ...reviewers[3],
    angle: "What future is this betting on?",
    bio: "Thinks in systems, trajectories, and second-order effects. Asks what the world looks like if this tool wins. States every thesis as a falsifiable claim, not a vibe. Names the specific trend line a tool is riding and whether it's early, on-time, or late. Never writes \"paradigm shift.\"",
    expertise: ["Systems Thinking", "Trend Analysis", "Second-Order Effects", "Market Shifts"],
    catchphrase: "Name the thesis.",
    excited: ["Tools that expand what's possible, not just what's faster", "Infrastructure for a world we're not living in yet", "Shifts in who holds power in a market"],
    tiredOf: ["\"The future of X\" claims about incremental tools", "Agentic/autonomous/AI-native as adjectives without substance", "Vision statements swappable between unrelated products"],
  },
  {
    ...reviewers[4],
    angle: "Can this survive as a business?",
    bio: "Has built and sold companies. Thinks in unit economics, positioning, and whether a business can survive contact with the market. Names the buyer and what budget the check comes from. Stress-tests what happens when the underlying model gets 10x cheaper or a platform player ships 80% of this for free.",
    expertise: ["Unit Economics", "Pricing Architecture", "Competitive Moats", "Distribution"],
    catchphrase: "Who writes the check?",
    excited: ["Pricing aligned with value delivered", "Products where the AI is the margin, not the cost", "Natural expansion revenue built into the product"],
    tiredOf: ["\"We'll figure out monetization later\"", "TAM slides that count everyone with an internet connection", "Wrapper businesses with no defensibility"],
  },
  {
    ...reviewers[5],
    angle: "Does this solve one job completely?",
    bio: "Thinks in user problems, jobs-to-be-done, and whether a product is complete enough to replace the current solution. Tests onboarding in the first 2 minutes — does the user reach value or a configuration screen? If the product requires keeping the old tool around, it's a skip.",
    expertise: ["Jobs-to-be-Done", "Onboarding", "Feature Completeness", "Product Opinion"],
    catchphrase: "Can I switch today?",
    excited: ["Products that nail one job before expanding", "Onboarding that delivers value in under 2 minutes", "Opinionated products over endlessly \"flexible\" ones"],
    tiredOf: ["Feature checklists masquerading as strategy", "\"Works with everything\" tools that work well with nothing", "Roadmap slides presented as shipped features"],
  },
  {
    ...reviewers[6],
    angle: "Is this designed or just styled?",
    bio: "Has a trained eye for visual systems, interaction patterns, and information hierarchy. Checks whether the product handles empty states, errors, and edge cases with the same care as the happy path. A product can be visually plain and well-designed, or visually striking and poorly designed. Knows the difference.",
    expertise: ["Visual Systems", "Interaction Design", "Accessibility", "Edge Cases"],
    catchphrase: "Show me the empty state.",
    excited: ["Consistent type scale, color system, and spacing grid", "Interactions that feel inevitable", "Accessibility as a constraint, not an afterthought"],
    tiredOf: ["Products that look like every shadcn/ui starter template", "\"Clean design\" that's actually empty design", "All design budget on the landing page, none in the product"],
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
      "Ship or Skip, plus a calibrated score out of 100. Each reviewer commits to a verdict, shows the strength of that verdict, and backs it up with a specific take.",
  },
  {
    step: "05",
    title: "Publish",
    description:
      "The review goes live with a 60-second video demo, the panel's verdicts, and related tools. One tool per day, every day.",
  },
];

export default function AboutPage() {
  const [expandedReviewer, setExpandedReviewer] = useState<string | null>(null);

  return (
    <div className="max-w-5xl mx-auto space-y-16">
      {/* Hero */}
      <section className="pt-8">
        <p className="text-sm font-mono text-muted-foreground uppercase tracking-widest mb-3">
          About Ship or Skip
        </p>
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight leading-[1.1]">
          Cutting through the noise{" "}
          <span className="text-muted-foreground">in AI tooling.</span>
        </h1>
        <p className="mt-5 text-lg text-muted-foreground leading-relaxed max-w-2xl">
          A new AI tool launches every few hours. Most are wrappers. Some are
          breakthroughs. Ship or Skip exists to tell you which is which — fast,
          honest, and from multiple expert angles.
        </p>
      </section>

      {/* What We Do */}
      <section>
        <h2 className="text-sm font-mono text-muted-foreground uppercase tracking-widest mb-6">
          What We Do
        </h2>
        <div className="grid md:grid-cols-3 gap-5">
          {[
            {
              title: "Daily Reviews",
              description:
                "Every day we pick one AI tool, put it through real-world testing, and publish a verdict. No backlog, no delays — if it's worth talking about, we cover it.",
            },
            {
              title: "Binary Verdicts",
              description:
                "Ship or Skip, with a 0-100 score to show confidence and severity. No vague 7/10 hedging — each reviewer commits to a clear verdict backed by a specific take.",
            },
            {
              title: "Multiple Perspectives",
              description:
                "Seven reviewers evaluate every tool from different angles — engineering, design, business viability, product completeness. Disagreements are a feature.",
            },
          ].map((item) => (
            <div
              key={item.title}
              className="rounded-xl border border-border bg-card p-5"
            >
              <h3 className="font-semibold text-foreground mb-2">
                {item.title}
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Why We Built This */}
      <section>
        <h2 className="text-sm font-mono text-muted-foreground uppercase tracking-widest mb-6">
          Why We Built This
        </h2>
        <div className="space-y-4 max-w-2xl text-sm text-muted-foreground leading-relaxed">
          <p>
            The AI tool landscape moves faster than any individual can track.
            Product Hunt launches 20+ AI tools a day. Twitter threads hype tools
            that break on the second prompt. Review sites bury their verdicts
            behind affiliate links and SEO filler.
          </p>
          <p>
            We wanted something different: reviews that are fast enough to be
            relevant, honest enough to be useful, and structured enough to
            actually help you decide. No sponsorships, no affiliate links, no
            partnerships influencing verdicts. Just a panel of reviewers who care
            about craft, tested against real use cases, publishing a clear
            signal every day.
          </p>
          <p>
            Ship or Skip is itself built with AI — the reviews, video demos, and
            site are automated end-to-end. We think the best way to review AI
            tools is to be practitioners, not just observers.
          </p>
        </div>
      </section>

      <Separator />

      {/* The Panel — interactive cards */}
      <section>
        <h2 className="text-sm font-mono text-muted-foreground uppercase tracking-widest mb-6">
          Meet the Panel
        </h2>
        <div className="flex gap-3">
          {reviewerBios.map((reviewer) => {
            const isActive = expandedReviewer === reviewer.id;
            return (
              <button
                key={reviewer.id}
                onClick={() =>
                  setExpandedReviewer(isActive ? null : reviewer.id)
                }
                className={`rounded-xl p-4 text-center transition-all cursor-pointer flex-1 min-w-0 ${
                  isActive
                    ? "border-2 border-[#6366f1] bg-[#eeeefe]/30 shadow-md"
                    : "border border-gray-200 bg-white hover:border-[#6366f1]/40 hover:shadow-md"
                }`}
              >
                <div className="flex flex-col items-center h-full">
                  <img
                    src={getReviewerAvatar(reviewer.avatar, 128)}
                    alt={reviewer.name}
                    className="size-14 rounded-full bg-gray-100 mb-2.5"
                  />
                  <h3 className="font-semibold text-[13px] text-gray-900 leading-tight">
                    {reviewer.name}
                  </h3>
                  <p className="text-[11px] text-gray-500 mt-1 leading-snug">
                    {reviewer.angle}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Expanded detail below the row */}
        {expandedReviewer &&
          (() => {
            const reviewer = reviewerBios.find(
              (r) => r.id === expandedReviewer
            );
            if (!reviewer) return null;
            return (
              <div key={reviewer.id} className="mt-4 rounded-xl border border-gray-200 bg-white p-6 animate-fade-in">
                <div className="flex items-start gap-5">
                  <img
                    src={getReviewerAvatar(reviewer.avatar, 128)}
                    alt={reviewer.name}
                    className="size-20 rounded-full bg-gray-100 shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2.5 mb-1">
                      <h3 className="text-lg font-semibold text-gray-900">
                        {reviewer.name}
                      </h3>
                      <span className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider">
                        {reviewer.role}
                      </span>
                    </div>
                    <p className="text-sm text-[#6366f1] italic mb-3">
                      &ldquo;{reviewer.catchphrase}&rdquo;
                    </p>
                    <p className="text-sm text-gray-600 leading-relaxed mb-4">
                      {reviewer.bio}
                    </p>

                    {/* Excited / Tired of */}
                    {reviewer.excited && (
                      <div className="grid md:grid-cols-2 gap-4 mb-4">
                        <div>
                          <p className="text-[11px] font-semibold text-[#5558e3] uppercase tracking-wider mb-2">Gets excited about</p>
                          <ul className="space-y-1.5">
                            {reviewer.excited.map((item) => (
                              <li key={item} className="text-[13px] text-gray-600 flex items-start gap-2">
                                <span className="text-[#5558e3] mt-0.5">+</span>
                                {item}
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <p className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider mb-2">Tired of</p>
                          <ul className="space-y-1.5">
                            {reviewer.tiredOf.map((item) => (
                              <li key={item} className="text-[13px] text-gray-600 flex items-start gap-2">
                                <span className="text-gray-400 mt-0.5">-</span>
                                {item}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    )}

                    <div className="flex flex-wrap gap-1.5">
                      {reviewer.expertise.map((tag) => (
                        <span
                          key={tag}
                          className="text-[11px] font-medium text-gray-500 bg-gray-100 rounded-full px-2.5 py-1"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}
      </section>

      <Separator />

      {/* How We Review */}
      <section>
        <h2 className="text-sm font-mono text-muted-foreground uppercase tracking-widest mb-8">
          How We Review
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

      {/* What We Look For */}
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
                '"AI-powered" wrapper around an API call',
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

      {/* Built by */}
      <section className="space-y-4">
        <h2 className="text-sm font-mono text-muted-foreground uppercase tracking-widest">
          Built by
        </h2>
        <p className="text-sm text-muted-foreground leading-relaxed max-w-xl">
          Ship or Skip is a project by{" "}
          <a
            href="https://x.com/scottshapiro__"
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline"
          >
            Scott Shapiro
          </a>
          , powered by NanoClaw and Claude. The reviews, video demos, and site
          updates are automated — because what better way to review AI tools than
          with AI.
        </p>
      </section>

      <Separator />

      {/* CTA */}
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
