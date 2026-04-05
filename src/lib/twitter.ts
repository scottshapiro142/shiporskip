import { TwitterApi } from "twitter-api-v2";

export function getTwitterClient() {
  return new TwitterApi({
    appKey: process.env.X_API_KEY!,
    appSecret: process.env.X_API_SECRET!,
    accessToken: process.env.X_ACCESS_TOKEN!,
    accessSecret: process.env.X_ACCESS_TOKEN_SECRET!,
  });
}

/** Post a single tweet */
export async function postTweet(text: string) {
  const client = getTwitterClient();
  return client.v2.tweet(text);
}

/** Post a thread (array of tweets) */
export async function postThread(tweets: string[]) {
  const client = getTwitterClient();
  let lastTweetId: string | undefined;

  for (const text of tweets) {
    const result = await client.v2.tweet(text, lastTweetId ? { reply: { in_reply_to_tweet_id: lastTweetId } } : undefined);
    lastTweetId = result.data.id;
  }

  return lastTweetId;
}
