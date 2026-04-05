import type { Tool, NewsArticle } from "./data";

const SITE_URL = "https://ship-or-skip-kappa.vercel.app";

/** Generate a tool review tweet thread */
export function generateToolThread(tool: Tool): string[] {
  const shipCount = tool.reviews.filter((r) => r.verdict === "ship").length;
  const skipCount = tool.reviews.length - shipCount;
  const consensus = shipCount > skipCount ? "SHIP" : "SKIP";
  const emoji = consensus === "SHIP" ? "🚀" : "⏭️";

  const topReview = tool.reviews[0];

  const tweet1 = `${emoji} ${tool.name} — ${consensus}

${tool.tagline}

Panel verdict: ${shipCount} Ship / ${skipCount} Skip

${SITE_URL}/tool/${tool.slug}`;

  const tweets = [tweet1];

  if (topReview) {
    const tweet2 = `"${truncate(topReview.take, 200)}"

— ${topReview.reviewer.name}, Ship or Skip Panel`;
    tweets.push(tweet2);
  }

  // Add a second reviewer quote if available and different verdict
  const dissent = tool.reviews.find((r) => r.verdict !== topReview?.verdict);
  if (dissent) {
    const tweet3 = `The other side:

"${truncate(dissent.take, 200)}"

— ${dissent.reviewer.name}`;
    tweets.push(tweet3);
  }

  return tweets;
}

/** Generate a news take tweet */
export function generateNewsTweet(article: NewsArticle): string {
  const topTake = article.takes[0];
  return `📰 ${article.title}

${truncate(article.summary, 150)}

${topTake ? `"${truncate(topTake.take, 120)}" — ${topTake.reviewer.name}` : ""}

${SITE_URL}/news/${article.slug}`.trim();
}

/** Generate a "vs" engagement tweet */
export function generateVsTweet(tool1: Tool, tool2: Tool): string {
  const verdict1 = getConsensus(tool1);
  const verdict2 = getConsensus(tool2);
  const emoji1 = verdict1 === "SHIP" ? "🚀" : "⏭️";
  const emoji2 = verdict2 === "SHIP" ? "🚀" : "⏭️";

  return `${tool1.name} vs ${tool2.name} — which do you use?

${emoji1} ${tool1.name}: ${verdict1}
${emoji2} ${tool2.name}: ${verdict2}

Our panel weighed in 👇
${SITE_URL}/tool/${tool1.slug}`;
}

/** Generate a daily digest tweet */
export function generateDailyDigest(tools: Tool[], news: NewsArticle[]): string {
  const toolNames = tools.slice(0, 3).map((t) => {
    const c = getConsensus(t);
    return `${c === "SHIP" ? "🚀" : "⏭️"} ${t.name} — ${c}`;
  });

  return `Today on Ship or Skip:

${toolNames.join("\n")}

${news.length > 0 ? `📰 Plus: ${news[0].title}` : ""}

${SITE_URL}`.trim();
}

function getConsensus(tool: Tool): string {
  const shipCount = tool.reviews.filter((r) => r.verdict === "ship").length;
  return shipCount > tool.reviews.length / 2 ? "SHIP" : "SKIP";
}

function truncate(text: string, max: number): string {
  if (text.length <= max) return text;
  return text.slice(0, max - 1).trimEnd() + "…";
}
