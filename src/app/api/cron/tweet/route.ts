import { NextResponse } from "next/server";
import { getTools, getNewsArticles } from "@/lib/db/queries";
import { postThread, postTweet } from "@/lib/twitter";
import { generateToolThread, generateNewsTweet, generateDailyDigest, generateVsTweet } from "@/lib/tweet-generator";

export async function GET(request: Request) {
  // Verify cron secret
  const authHeader = request.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const [tools, news] = await Promise.all([getTools(), getNewsArticles()]);

    // Get today's date
    const today = new Date().toISOString().split("T")[0];

    // Find tools reviewed today (or most recent)
    const todaysTools = tools.filter((t) => t.date === today);
    const latestTools = todaysTools.length > 0 ? todaysTools : tools.slice(0, 1);

    // Find today's news
    const todaysNews = news.filter((n) => n.date === today);
    const latestNews = todaysNews.length > 0 ? todaysNews : news.slice(0, 1);

    const posted: string[] = [];

    // 1. Post tool review thread for the latest tool
    if (latestTools.length > 0) {
      const thread = generateToolThread(latestTools[0]);
      await postThread(thread);
      posted.push(`Tool thread: ${latestTools[0].name}`);
    }

    // 2. Post news take if there's fresh news
    if (latestNews.length > 0 && todaysNews.length > 0) {
      const tweet = generateNewsTweet(latestNews[0]);
      await postTweet(tweet);
      posted.push(`News: ${latestNews[0].title}`);
    }

    // 3. Post a vs tweet if we have 2+ tools in same category today
    if (latestTools.length >= 2 && latestTools[0].category === latestTools[1].category) {
      const vs = generateVsTweet(latestTools[0], latestTools[1]);
      await postTweet(vs);
      posted.push(`VS: ${latestTools[0].name} vs ${latestTools[1].name}`);
    }

    return NextResponse.json({ success: true, posted });
  } catch (error) {
    console.error("Tweet cron error:", error);
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
