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

/** Generate a full news article from a filtered candidate */
export async function generateNewsArticle(candidate: FilterResult): Promise<GeneratedNews | null> {
  try {
    const { experimental_output } = await generateText({
      model: "anthropic/claude-sonnet-4.6" as any,
      prompt: `You are a tech journalist writing for "Ship or Skip", a site that covers AI tools and news with opinionated reviewer perspectives.

Write a news article about this:
- Title: ${candidate.title}
- Source: ${candidate.source}
- URL: ${candidate.url}
- Summary: ${candidate.snippet}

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
  Each take should be 2-3 sentences from that persona's unique angle. Use the exact reviewerId, reviewerName, reviewerRole, and reviewerAvatar values. Pick 3-4 of the 7 reviewers — not all are required.`,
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
      prompt: `You are a tech reviewer writing for "Ship or Skip", a site where AI tools get reviewed by a panel of opinionated personas who vote "ship" (recommend) or "skip" (don't recommend).

Write a tool review for:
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
- reviews: 3-4 reviewer verdicts from these personas:
${REVIEWER_CONTEXT}
  Each reviewer gives a "ship" or "skip" verdict and a 2-3 sentence take explaining why. Use the exact reviewerId, reviewerName, reviewerRole, and reviewerAvatar values. Pick 3-4 of the 7 reviewers — not all are required.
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
