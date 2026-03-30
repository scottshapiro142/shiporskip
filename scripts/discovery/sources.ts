/**
 * AI Tool Discovery — Multi-source scraper
 * Finds new AI tools from GitHub, Hacker News, X/Twitter, and Product Hunt.
 * Deduplicates against existing tools in Neon.
 */

export interface DiscoveredTool {
  name: string;
  url: string;
  description: string;
  source: string;
  sourceUrl: string;
  score: number; // normalized buzz score 0-100
  discoveredAt: string;
}

// --- GitHub Trending ---
export async function discoverFromGitHub(): Promise<DiscoveredTool[]> {
  const tools: DiscoveredTool[] = [];

  try {
    // Search for trending AI/ML repos created in the last 7 days
    const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
      .toISOString()
      .split("T")[0];
    const queries = [
      `ai+tool created:>${since} stars:>50`,
      `llm+agent created:>${since} stars:>30`,
      `ai+app created:>${since} stars:>50`,
      `machine+learning+tool created:>${since} stars:>30`,
    ];

    for (const q of queries) {
      const res = await fetch(
        `https://api.github.com/search/repositories?q=${encodeURIComponent(q)}&sort=stars&order=desc&per_page=10`,
        {
          headers: { Accept: "application/vnd.github.v3+json" },
        },
      );

      if (!res.ok) continue;
      const data = await res.json();

      for (const repo of data.items || []) {
        if (!repo.description) continue;
        const desc = repo.description.toLowerCase();
        if (
          !desc.includes("ai") &&
          !desc.includes("llm") &&
          !desc.includes("gpt") &&
          !desc.includes("machine learning") &&
          !desc.includes("neural") &&
          !desc.includes("model")
        )
          continue;

        tools.push({
          name: repo.name,
          url: repo.homepage || repo.html_url,
          description: repo.description,
          source: "GitHub",
          sourceUrl: repo.html_url,
          score: Math.min(100, Math.round((repo.stargazers_count / 500) * 100)),
          discoveredAt: new Date().toISOString(),
        });
      }
    }
  } catch (err) {
    console.error("GitHub discovery error:", err);
  }

  return dedup(tools);
}

// --- Hacker News ---
export async function discoverFromHackerNews(): Promise<DiscoveredTool[]> {
  const tools: DiscoveredTool[] = [];

  try {
    // Search HN for AI tool posts
    const queries = ["AI tool", "Show HN AI", "LLM tool", "AI app launch"];

    for (const q of queries) {
      const res = await fetch(
        `https://hn.algolia.com/api/v1/search?query=${encodeURIComponent(q)}&tags=story&numericFilters=points>20,created_at_i>${Math.floor(Date.now() / 1000) - 7 * 86400}&hitsPerPage=10`,
      );

      if (!res.ok) continue;
      const data = await res.json();

      for (const hit of data.hits || []) {
        if (!hit.title || !hit.url) continue;

        tools.push({
          name: extractToolName(hit.title),
          url: hit.url,
          description: hit.title,
          source: "Hacker News",
          sourceUrl: `https://news.ycombinator.com/item?id=${hit.objectID}`,
          score: Math.min(100, Math.round((hit.points / 200) * 100)),
          discoveredAt: new Date().toISOString(),
        });
      }
    }
  } catch (err) {
    console.error("HN discovery error:", err);
  }

  return dedup(tools);
}

// --- X/Twitter ---
export async function discoverFromTwitter(): Promise<DiscoveredTool[]> {
  const tools: DiscoveredTool[] = [];

  const appKey = process.env.X_API_KEY;
  const appSecret = process.env.X_API_SECRET;
  const accessToken = process.env.X_ACCESS_TOKEN;
  const accessSecret = process.env.X_ACCESS_TOKEN_SECRET;

  if (!appKey || !appSecret || !accessToken || !accessSecret) {
    console.log("X/Twitter: credentials not set, skipping");
    return tools;
  }

  try {
    // Use bearer token for search
    const bearerToken = process.env.X_BEARER_TOKEN;
    if (!bearerToken) {
      console.log("X/Twitter: bearer token not set, skipping search");
      return tools;
    }

    const queries = [
      '"just launched" AI tool',
      '"new AI tool" -is:retweet',
      '"AI app" "just shipped" -is:retweet',
    ];

    for (const q of queries) {
      const res = await fetch(
        `https://api.x.com/2/tweets/search/recent?query=${encodeURIComponent(q)}&max_results=10&tweet.fields=public_metrics,created_at`,
        {
          headers: { Authorization: `Bearer ${bearerToken}` },
        },
      );

      if (!res.ok) continue;
      const data = await res.json();

      for (const tweet of data.data || []) {
        const urls = extractUrls(tweet.text);
        if (urls.length === 0) continue;

        const metrics = tweet.public_metrics || {};
        const engagement =
          (metrics.like_count || 0) +
          (metrics.retweet_count || 0) * 2 +
          (metrics.reply_count || 0);

        tools.push({
          name: extractToolName(tweet.text),
          url: urls[0],
          description: tweet.text.slice(0, 200),
          source: "X/Twitter",
          sourceUrl: `https://x.com/i/status/${tweet.id}`,
          score: Math.min(100, Math.round((engagement / 100) * 100)),
          discoveredAt: new Date().toISOString(),
        });
      }
    }
  } catch (err) {
    console.error("X/Twitter discovery error:", err);
  }

  return dedup(tools);
}

// --- Product Hunt (scrape front page) ---
export async function discoverFromProductHunt(): Promise<DiscoveredTool[]> {
  const tools: DiscoveredTool[] = [];

  try {
    // Use the unofficial API endpoint
    const res = await fetch("https://www.producthunt.com/frontend/graphql", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        query: `{
          posts(order: RANKING, first: 20) {
            edges {
              node {
                name
                tagline
                url
                website
                votesCount
                topics {
                  edges {
                    node {
                      name
                    }
                  }
                }
              }
            }
          }
        }`,
      }),
    });

    if (res.ok) {
      const data = await res.json();
      const posts = data?.data?.posts?.edges || [];

      for (const edge of posts) {
        const post = edge.node;
        const topics = (post.topics?.edges || []).map(
          (e: any) => e.node.name.toLowerCase(),
        );
        const isAI = topics.some(
          (t: string) =>
            t.includes("artificial intelligence") ||
            t.includes("machine learning") ||
            t.includes("ai") ||
            t.includes("chatgpt") ||
            t.includes("developer tools"),
        );

        if (!isAI && !post.tagline?.toLowerCase().includes("ai")) continue;

        tools.push({
          name: post.name,
          url: post.website || post.url,
          description: post.tagline,
          source: "Product Hunt",
          sourceUrl: post.url,
          score: Math.min(100, Math.round((post.votesCount / 300) * 100)),
          discoveredAt: new Date().toISOString(),
        });
      }
    }
  } catch (err) {
    console.error("Product Hunt discovery error:", err);
  }

  return dedup(tools);
}

// --- Helpers ---
function extractToolName(text: string): string {
  // Try to extract a proper name from the beginning of text
  const match = text.match(
    /^(?:Show HN:\s*)?(?:Launch:\s*)?(?:Introducing\s+)?([A-Z][a-zA-Z0-9.\-_ ]{1,30})/,
  );
  if (match) return match[1].trim();

  // Fallback: first capitalized word
  const words = text.split(/\s+/);
  for (const w of words) {
    if (/^[A-Z][a-zA-Z0-9.]+$/.test(w) && w.length > 2) return w;
  }

  return text.slice(0, 30).trim();
}

function extractUrls(text: string): string[] {
  const matches = text.match(/https?:\/\/[^\s)]+/g) || [];
  return matches.filter(
    (u) =>
      !u.includes("twitter.com") &&
      !u.includes("x.com") &&
      !u.includes("t.co"),
  );
}

function dedup(tools: DiscoveredTool[]): DiscoveredTool[] {
  const seen = new Map<string, DiscoveredTool>();
  for (const tool of tools) {
    const key = tool.url.replace(/\/$/, "").toLowerCase();
    const existing = seen.get(key);
    if (!existing || tool.score > existing.score) {
      seen.set(key, tool);
    }
  }
  return Array.from(seen.values());
}
