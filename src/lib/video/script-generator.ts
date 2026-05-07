/**
 * Generates video scripts for Ship or Skip weekly content.
 *
 * Two video types:
 * 1. Best Tool of the Week — spotlight on the top-rated tool
 * 2. Weekly News Roundup — summary of the week's AI news and reviews
 */

import { generateText } from "ai";
import type { Tool, NewsArticle } from "@/lib/data";

interface WeeklyToolData {
  name: string;
  tagline: string;
  category: string;
  shipCount: number;
  skipCount: number;
  topTake: string;
  reviewerName: string;
}

interface WeeklyNewsData {
  title: string;
  summary: string;
  tag: string;
}

/** Generate a script for the "Best Tool of the Week" video */
export async function generateBestToolScript(
  tool: WeeklyToolData,
  runnersUp: WeeklyToolData[]
): Promise<string> {
  const { text } = await generateText({
    model: "anthropic/claude-sonnet-4.6" as any,
    prompt: `You are Scott Shapiro, host of Ship or Skip — a daily AI tool review show. You're recording a 60-90 second video announcing this week's best AI tool.

Your style: direct, opinionated, no filler. You talk like a developer who's actually used these tools. You don't say "exciting" or "game-changer" — you say what the tool actually does and why it matters.

## This week's winner:
- Tool: ${tool.name}
- What it does: ${tool.tagline}
- Category: ${tool.category}
- Panel verdict: ${tool.shipCount} Ship / ${tool.skipCount} Skip
- Top reviewer take: "${tool.topTake}" — ${tool.reviewerName}

## Runners up:
${runnersUp.map((t) => `- ${t.name}: ${t.tagline} (${t.shipCount}/${t.shipCount + t.skipCount} ship)`).join("\n")}

Write a script for me to read on camera. Requirements:
- Open with "Hey, I'm Scott from Ship or Skip" (only on the first video of a series)
- Name the winning tool and what it does in one sentence
- Give the panel verdict and quote the top reviewer
- Mention 1-2 runners up briefly
- Close with "That's the verdict — check the full review at shiporskip.io"
- Keep it to 150-200 words (60-90 seconds spoken)
- Write in first person, conversational tone
- No stage directions, just the spoken script`,
  });

  return text;
}

/** Generate a script for the "Weekly News Roundup" video */
export async function generateWeeklyRoundupScript(
  tools: WeeklyToolData[],
  news: WeeklyNewsData[],
  weekLabel: string
): Promise<string> {
  const { text } = await generateText({
    model: "anthropic/claude-sonnet-4.6" as any,
    prompt: `You are Scott Shapiro, host of Ship or Skip — a daily AI tool review show. You're recording a 2-3 minute weekly roundup video covering the top AI tools and news from this week.

Your style: direct, opinionated, no filler. You talk like a developer who's actually used these tools.

## Week of ${weekLabel}

## Tools reviewed this week (${tools.length} total):
${tools.map((t) => `- ${t.name} (${t.category}): ${t.tagline} — ${t.shipCount} Ship / ${t.skipCount} Skip`).join("\n")}

## Top news stories:
${news.map((n) => `- [${n.tag}] ${n.title}: ${n.summary}`).join("\n")}

Write a script for me to read on camera. Requirements:
- Open with "Welcome back to Ship or Skip — here's what happened in AI this week"
- Cover the top 3-4 tools briefly (name, what it does, verdict)
- Highlight 2-3 news stories with a quick take
- Name the tool of the week (highest ship ratio)
- Close with "That's the week — follow us for daily reviews at shiporskip.io"
- Keep it to 350-450 words (2-3 minutes spoken)
- Write in first person, conversational tone
- No stage directions, just the spoken script`,
  });

  return text;
}
