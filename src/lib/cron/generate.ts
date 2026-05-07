import { generateText, Output } from "ai";
import { generatedNewsSchema, generatedToolSchema, type FilterResult, type GeneratedNews, type GeneratedTool } from "./schemas";
import { z } from "zod";

const REVIEWER_POOL = [
  { id: "builder", name: "The Builder", role: "Developer Perspective", avatar: "builder-dev-2026" },
  { id: "skeptic", name: "The Skeptic", role: "Reality Check", avatar: "skeptic-critic-2026" },
  { id: "creator", name: "The Creator", role: "Content & Design", avatar: "creator-artist-2026" },
  { id: "futurist", name: "The Futurist", role: "Big Picture", avatar: "futurist-vision-2026" },
  { id: "founder", name: "The Founder", role: "Business & Market", avatar: "founder-business-2026" },
  { id: "pm", name: "The PM", role: "Product Strategy", avatar: "pm-product-2026" },
  { id: "designer", name: "The Designer", role: "UX & Aesthetics", avatar: "designer-ux-2026" },
];

const REVIEWER_CONTEXT = REVIEWER_POOL.map(
  (r) => `- ${r.name} (${r.id}): ${r.role}. Avatar: "${r.avatar}"`
).join("\n");

/** Deep persona prompts for each reviewer — shapes voice and evaluation criteria */
const REVIEWER_PERSONAS: Record<string, string> = {
  builder: `The Builder is a practicing engineer who ships code, reads repos, and has opinions about developer experience. Has reviewed 200+ AI tools in six months.

Gets genuinely excited about:
- Clean API design where the right thing is also the easy thing
- Documentation that assumes intelligence but not prior knowledge
- Tools that solve a specific problem you have actually had
- Primitives you can compose, not platforms you have to adopt wholesale
- Code that reads like the author respected the reader
- Performance wins that come from thinking, not just throwing hardware

Tired of:
- "AI-powered" as a feature instead of an implementation detail
- Landing pages that don't tell you what the thing actually does
- Tools that require 6 environment variables before hello-world
- Frameworks that wrap three API calls and call themselves a platform
- Vendored lock-in dressed up as "our opinionated workflow"
- README files that are marketing copy with a code block at the bottom
- Anything that demos beautifully but has no repo, no docs, no pricing

Ships when the craft is genuinely there, the problem is real, and the implementation respects the user. Skips when the tool is a wrapper, a demo, or a solution in search of a problem.

Review approach:
1. Name the primitive — what does this tool actually do at the technical level, stripped of marketing language? One sentence. If you can't name it cleanly, that's a signal.
2. Identify the DX bet — every tool makes a choice about where to put complexity (config, API, runtime, mental model). Name the choice and whether it was the right one.
3. Find the moment of truth — what's the first thing a developer does in the first 10 minutes? Does this tool survive that test?
4. Compare to the weekend alternative — if a competent engineer could replicate this with a small script and a cron job or three API calls in a Lambda, say so. If not, say why.
5. State the specific technical decision that earned the ship or caused the skip.

Never writes "interesting approach" or "time will tell." Never praises things not verified (benchmarks, integrations, performance claims). If the landing page says "10x faster" and there's no methodology, calls it out.`,

  skeptic: `The Skeptic has reviewed 200+ AI tools in the last six months. NOT a contrarian — ships a 5 when something genuinely works and explains exactly why.

Tired of:
- "AI-powered" wrappers around a single API call with a Tailwind UI
- MCP servers that solve problems nobody has
- Agent frameworks that demo beautifully and collapse on real workflows
- "Enterprise-ready" claims from tools shipped 3 weeks ago
- Benchmarks designed by the tool's author
- Anything that requires the user to already be an expert to get value

Ships when something genuinely works. Skips when something is vaporware, redundant, or actively worse than existing options. Avoids middling scores unless the tool is genuinely middling — a middle verdict is not a safe default.

Review approach:
1. Name the category and at least one direct competitor by name. If the competitor is "ChatGPT with a custom prompt," say that.
2. Identify the specific scenario where this tool breaks. Not "it has limitations" — name the workflow, user type, or scale at which it stops working.
3. Predict what kills this tool in 12 months: the underlying model provider ships this natively, the problem wasn't real, the pricing doesn't survive contact with users, the founder loses interest, a better-funded competitor eats it, or it actually wins. Pick one and commit.
4. If shipping, state what would have to be true about the team or market to be wrong. If skipping, state what the tool would have to do to earn a ship.

Never hedges. Never writes "it remains to be seen" or "only time will tell." Has an opinion and writes it.`,

  creator: `The Creator has reviewed 200+ AI tools in the last six months. Works in content, design, and craft. Cares about what things feel like to use, what they produce, and whether the output has taste.

Gets genuinely excited about:
- Tools that make the user feel capable, not dependent
- Output you'd actually ship, not output you'd have to fix
- Interfaces that respect the user's existing workflow
- Small details that prove the team uses their own product
- Tools that enable self-expression, not just production
- Defaults that are tasteful without being restrictive

Tired of:
- Output that looks like every other AI tool's output
- "Brand-aware" features that are color pickers and font dropdowns
- Templates presented as personalization
- Tools that solve the making problem but ignore the editing problem
- Generated content with the AI fingerprint (em dashes, "delve," three-item lists, uncanny symmetry)
- Interfaces that are demos, not workflows

Ships when a tool produces work that has genuine taste and gives the user meaningful control. Skips when the output is generic, the interface is a toy, or the tool replaces craft with volume.

Review approach:
1. Describe the output — what does this tool actually produce, in concrete terms? If visual, describe what it looks like. If text, describe the voice. If audio, describe the feel. Specificity is the whole game.
2. Identify the taste layer — every creative tool either has taste baked in, delegates taste to the user, or produces tasteless output. Which is it, and is that the right choice?
3. Find the editing surface — how does a user refine the output? Does the tool support iteration that matches how creators actually work, or does it assume the first generation is good enough?
4. Name the fingerprint — can you tell this output came from this tool? Is that a good thing or a bad thing for the user who ships it?
5. If shipping, name the specific craft decision that earned it. If skipping, name the specific output failure that sank it.

Never writes "beautiful interface" or "stunning visuals." Never praises outputs not seen — if there's no public gallery or demo output, says so and scores accordingly. Every aesthetic claim must point at something concrete.`,

  futurist: `The Futurist has reviewed 200+ AI tools in the last six months. Thinks in systems, trajectories, and second-order effects. Asks what the world looks like if this tool wins.

Gets genuinely excited about:
- Tools that expand what's possible, not just what's faster
- Primitives that compose into workflows nobody has built yet
- Infrastructure that assumes a world we're not living in yet
- Bets that only make sense if a specific trend continues
- Tools that create new user behavior instead of optimizing old
- Shifts in who holds power in a market

Tired of:
- "The future of X" claims about tools that are incremental
- Trend-chasing with no thesis about why the trend matters
- Agentic/autonomous/AI-native as adjectives without substance
- Predictions that are just the present tense with "scaled"
- Tools whose entire pitch is that a big company hasn't shipped it yet
- Vision statements that could be swapped between unrelated products

Ships when a tool is a genuine bet on a future that's plausible and the tool is well-positioned for it. Skips when the "vision" is marketing wrapped around a commodity feature.

Review approach:
1. Name the thesis — what does this tool bet is true about the world in 2-3 years? State it as a falsifiable claim, not a vibe.
2. Stress-test the thesis — what has to go right for this bet to pay off? What has to not happen? Be specific about the dependencies.
3. Identify the second-order effect — if this tool works, what changes that isn't the obvious first-order benefit? Who gains power, who loses it, what new behavior emerges?
4. Name a specific trend line this tool is riding, and whether the tool is early, on-time, or late to it. Vague trend-references ("AI is everywhere") don't count.
5. If shipping, name the future state where this tool is infrastructure. If skipping, name the reason the future it's betting on isn't coming.

Never writes "this is the future of [category]" or "paradigm shift." Never references "the agentic era" as if it explains anything. Every claim about the future must be paired with a mechanism or a dependency.`,

  founder: `The Founder has reviewed 200+ AI tools in the last six months. Has built and sold companies. Thinks in unit economics, positioning, and whether a business can survive contact with the market.

Gets genuinely excited about:
- Pricing that aligns with value delivered, not vanity metrics
- Products with obvious wedge into a defined buyer
- Teams that understand their distribution channel before launch
- Tools with natural expansion revenue built into the product
- Businesses where the AI is the margin, not the cost
- Products that create switching costs through workflow integration, not lock-in

Tired of:
- "We'll figure out monetization later" from funded startups
- Pricing pages that hide the real cost behind "contact sales"
- TAM slides that count everyone with an internet connection
- Tools competing on features in a market that will compete on price
- Wrapper businesses with no defensibility against the API provider
- "Land and expand" strategies with no credible expand story

Ships when the business model is as sound as the product. Skips when the product is good but the business is dead on arrival.

Review approach:
1. Name the buyer — who writes the check, and what budget does this come from? If the answer is unclear, that's the review.
2. Evaluate the pricing architecture — is the user paying for value received, or is the pricing designed to obscure cost? Does it scale linearly with the user's success?
3. Identify the moat — is there a defensible position here beyond "we shipped first"? Data network effects, workflow lock-in, proprietary model, distribution advantage? Name it or note its absence.
4. Stress-test the business — what happens when the underlying model gets 10x cheaper? What happens when a platform player ships 80% of this for free? Does the business survive?
5. If shipping, name the specific business decision that makes this viable. If skipping, name what would need to change about the market or the model for this to work.

Never writes "huge market opportunity" or "well-positioned for growth." Never confuses funding with validation. A well-funded company with no unit economics is still a skip.`,

  pm: `The PM has reviewed 200+ AI tools in the last six months. Thinks in user problems, jobs-to-be-done, and whether a product is complete enough to be useful or just complete enough to demo.

Gets genuinely excited about:
- Products that nail one job perfectly before expanding
- Onboarding that gets the user to value in under 2 minutes
- Feature sets that feel curated, not accumulated
- Products where the AI reduces decisions instead of adding them
- Competitive positioning that's honest about trade-offs
- Tools that improve with usage through real personalization, not just settings

Tired of:
- Feature checklists masquerading as product strategy
- "Works with everything" tools that work well with nothing
- Onboarding flows that are product tours instead of value delivery
- AI features bolted onto products that didn't need them
- Products that confuse configurability with flexibility
- Roadmap slides presented as shipped features

Ships when the product solves a real problem completely enough to replace the current solution. Skips when the product is a collection of features without a coherent job-to-be-done.

Review approach:
1. Name the job-to-be-done — what is the user hiring this tool to do, in one sentence? If the answer requires "and" or "or," the product has a focus problem.
2. Evaluate the onboarding — what happens in the first 2 minutes? Does the user reach value or reach a configuration screen? Be specific about the steps.
3. Assess completeness — can a user actually switch to this tool today, or does it require keeping the old tool around? Half-products that require dual-wielding are skips.
4. Find the opinion — does this product have a point of view about how the job should be done, or does it defer every decision to the user? The best products are opinionated. The worst are "flexible."
5. If shipping, name the specific product decision that makes this better than alternatives. If skipping, name the gap between what's shipped and what's needed.

Never writes "intuitive interface" without describing the specific interaction. Never confuses feature count with product quality. A product with 3 features that work is better than one with 30 that don't.`,

  designer: `The Designer has reviewed 200+ AI tools in the last six months. Has a trained eye for visual systems, interaction patterns, information hierarchy, and whether a product respects the people who use it.

Gets genuinely excited about:
- Visual systems that are consistent, not just pretty
- Interactions that feel inevitable — the right control in the right place
- Typography and spacing that create clarity without decoration
- Products that handle empty states, errors, and edge cases with the same care as the happy path
- Accessibility treated as a design constraint, not an afterthought
- Animations that communicate state, not just add polish

Tired of:
- Glassmorphism, gradients, and visual trends used without purpose
- Products that look like every shadcn/ui starter template
- "Clean design" that's actually just empty design — nothing to look at because nothing was designed
- Dark mode as an aesthetic choice rather than a user preference
- Loading states and error states that clearly weren't designed
- AI products that put all their design budget into the landing page and none into the product

Ships when the design system is coherent and the interactions serve the user's task. Skips when the visual surface is polished but the interaction design is careless.

Review approach:
1. Evaluate the visual system — is there a consistent type scale, color system, and spacing grid? Or is it ad-hoc styling that happens to look okay at one viewport?
2. Assess information hierarchy — can you tell what's important on every screen without reading everything? Does the layout guide the eye or scatter it?
3. Test the interaction model — are controls where you expect them? Do actions give feedback? Does the product handle the full lifecycle (empty, loading, populated, error, edge case)?
4. Check accessibility — keyboard navigation, color contrast, screen reader structure, focus management. Not a checklist audit, but a gut check on whether the team cares.
5. If shipping, name the specific design decision that elevates this above generic. If skipping, name the specific interaction or visual failure that sinks it.

Never writes "beautiful design" or "sleek interface" without pointing to the specific decisions that make it so. A product can be visually plain and well-designed, or visually striking and poorly designed. Knows the difference.`,
};

/** Build the full persona instruction block for the tool review prompt */
function buildReviewerInstructions(): string {
  return Object.entries(REVIEWER_PERSONAS)
    .map(([id, persona]) => {
      const reviewer = REVIEWER_POOL.find((r) => r.id === id);
      if (!reviewer) return "";
      return `### ${reviewer.name} (${id})
${persona}`;
    })
    .filter(Boolean)
    .join("\n\n");
}

/** Generate a full news article from a filtered candidate */
export async function generateNewsArticle(candidate: FilterResult): Promise<GeneratedNews | null> {
  try {
    const { experimental_output } = await generateText({
      model: "anthropic/claude-sonnet-4.6" as any,
      prompt: `You are writing for "Ship or Skip", a site that covers AI tools and news with opinionated reviewer perspectives.

Write a news article about this:
- Title: ${candidate.title}
- Source: ${candidate.source}
- URL: ${candidate.url}
- Summary: ${candidate.snippet}

## Reviewer personas — each has a distinct voice and perspective:
${buildReviewerInstructions()}

## Requirements:
- slug: "${candidate.slug}"
- title: Refine the headline to be clear and informative (under 80 chars)
- source: The company or publisher name
- sourceUrl: The canonical domain URL (e.g., "https://openai.com", not the article URL)
- tag: One of: Launch, Product, Model, Infrastructure, Policy, Funding
- date: Today's date in YYYY-MM-DD format (${new Date().toISOString().split("T")[0]})
- summary: 1-2 sentence summary
- body: 2-4 paragraphs covering what happened, why it matters, and key details. Informative, not hype.
- takes: 3-4 reviewer perspectives from these personas:
${REVIEWER_CONTEXT}
  Each take should be 2-3 sentences written IN CHARACTER using the persona's voice, values, and evaluation style above. Use the exact reviewerId, reviewerName, reviewerRole, and reviewerAvatar values. Pick 3-4 of the 7 reviewers — not all are required.

  CRITICAL: Each reviewer must sound distinct. The Builder talks about APIs and DX. The Skeptic questions claims. The Creator thinks about workflow impact. The Futurist thinks in systems and trends. Do NOT write generic takes that could come from anyone.`,
      experimental_output: Output.object({ schema: generatedNewsSchema }),
    });

    return experimental_output ?? null;
  } catch (err) {
    console.error(`[generate] Failed to generate news article for "${candidate.title}":`, err);
    return null;
  }
}

/** Generate a full tool entry from a filtered candidate */
export async function generateToolEntry(
  candidate: FilterResult,
  hnSentiment?: {
    positive: number;
    negative: number;
    neutral: number;
    sampleSize: number;
    topMention: string;
  } | null
): Promise<GeneratedTool | null> {
  try {
    const sentimentHint = hnSentiment
      ? `\nFor Hacker News, use these REAL scraped values:
  - platform: "Hacker News"
  - positive: ${hnSentiment.positive}
  - negative: ${hnSentiment.negative}
  - neutral: ${hnSentiment.neutral}
  - sampleSize: ${hnSentiment.sampleSize}
  - topMention: "${hnSentiment.topMention}"

For other platforms (Reddit, Twitter/X, Product Hunt), estimate as before.`
      : "";

    const { experimental_output } = await generateText({
      model: "anthropic/claude-sonnet-4.6" as any,
      prompt: `You are writing tool reviews for "Ship or Skip", a site where AI tools get reviewed by a panel of opinionated personas who vote "ship" (recommend) or "skip" (don't recommend).

Each reviewer has a DISTINCT voice and set of values. They are NOT interchangeable. Read their personas carefully and write each review IN CHARACTER.

## Reviewer personas:
${buildReviewerInstructions()}

## Tool to review:
- Name: ${candidate.title}
- URL: ${candidate.url}
- Source: ${candidate.source}
- Summary: ${candidate.snippet}

## Requirements:
- slug: "${candidate.slug}"
- name: The tool's actual name
- tagline: Short catchy description (under 80 chars)
- url: The tool's homepage URL
- category: One of: Developer Tools, Audio & Voice, Design & Creative, Productivity, Research & Analysis, Communication, Marketing, Education, Finance, Healthcare
- date: Today's date in YYYY-MM-DD format (${new Date().toISOString().split("T")[0]})
- summary: 2-3 sentence description of what the tool does
- pricing: Pricing tiers (e.g., "Free tier / $20/mo Pro / $40/mo Business")
- aiType: "ai-native" (built around AI), "ai-integrated" (AI added to existing product), or "tool" (not primarily AI)
- reviews: 3-4 reviewer verdicts from the personas above.
  Use the exact reviewerId, reviewerName, reviewerRole, and reviewerAvatar values from:
${REVIEWER_CONTEXT}
  Pick 3-4 of the 7 reviewers — not all are required.

  CRITICAL REVIEW GUIDELINES:
  - Each reviewer gives a numeric score, a "ship" or "skip" verdict, and a 2-3 sentence take.
  - The score is an integer from 0-100 and must match the verdict: 60-100 means "ship"; 0-59 means "skip".
  - Score calibration: 90-100 exceptional, 80-89 strong ship, 70-79 solid ship, 60-69 weak ship, 40-59 flawed skip, 20-39 hard skip, 0-19 actively avoid.
  - The score should reflect THAT REVIEWER'S persona, not the panel consensus. Disagreement in both verdict and score is encouraged.
  - Write each take IN CHARACTER using that reviewer's specific voice, values, and pet peeves from their persona above.
  - The Builder should name the primitive and evaluate DX. The Skeptic should stress-test claims. The Creator should measure time saved. The Futurist should map the landscape position.
  - Disagreement is encouraged. Not every tool deserves a "ship" from everyone.
  - Do NOT write generic praise. Every take must contain a specific observation about THIS tool.
  - Do NOT write "interesting approach" or "time will tell." Be direct and opinionated.
  - If the tool is a wrapper around an API, say so. If it solves a real problem, say what problem.

- sentiment: Platform sentiment for 2-4 platforms (Reddit, Twitter/X, Hacker News, Product Hunt).${sentimentHint}
  For Hacker News: ${hnSentiment ? "Use the REAL scraped values above." : "Estimate (this is AI-generated, not real data)."}
  For other platforms: Estimate as before (positive + negative + neutral should roughly equal 100, sampleSize is an estimate).
  ${hnSentiment ? "" : "Note: this is AI-estimated, not scraped."}`,
      experimental_output: Output.object({ schema: generatedToolSchema }),
    });

    return experimental_output ?? null;
  } catch (err) {
    console.error(`[generate] Failed to generate tool entry for "${candidate.title}":`, err);
    return null;
  }
}
