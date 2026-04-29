import { getTools, getNewsArticles } from "@/lib/db/queries";

export const dynamic = "force-dynamic";

function escapeXml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET() {
  const [tools, news] = await Promise.all([getTools(), getNewsArticles()]);

  const siteUrl = "https://shiporskip.io";

  // Combine tools and news into one feed, sorted by date descending
  const items: { title: string; link: string; date: string; description: string; category: string }[] = [];

  for (const tool of tools) {
    const shipCount = tool.reviews.filter((r) => r.verdict === "ship").length;
    const skipCount = tool.reviews.length - shipCount;
    const verdict = shipCount > skipCount ? "Ship" : "Skip";
    items.push({
      title: `${tool.name} — ${verdict} (${shipCount}/${tool.reviews.length})`,
      link: `${siteUrl}/tool/${tool.slug}`,
      date: tool.date,
      description: tool.tagline,
      category: tool.category,
    });
  }

  for (const article of news) {
    items.push({
      title: article.title,
      link: `${siteUrl}/news/${article.slug}`,
      date: article.date,
      description: article.summary,
      category: article.tag,
    });
  }

  items.sort((a, b) => b.date.localeCompare(a.date));

  const rssItems = items.slice(0, 50).map((item) => `    <item>
      <title>${escapeXml(item.title)}</title>
      <link>${item.link}</link>
      <guid>${item.link}</guid>
      <pubDate>${new Date(item.date + "T12:00:00Z").toUTCString()}</pubDate>
      <description>${escapeXml(item.description)}</description>
      <category>${escapeXml(item.category)}</category>
    </item>`).join("\n");

  const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Ship or Skip — Daily AI Tool Reviews</title>
    <link>${siteUrl}</link>
    <description>Opinionated AI tool reviews by a panel of expert critics. One tool. Multiple perspectives. Ship or Skip.</description>
    <language>en-us</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="${siteUrl}/feed.xml" rel="self" type="application/rss+xml"/>
${rssItems}
  </channel>
</rss>`;

  return new Response(rss, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "s-maxage=3600, stale-while-revalidate",
    },
  });
}
