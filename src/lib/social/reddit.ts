interface RedditComment {
  id: string;
  author: string;
  body: string;
  score: number;
  created_utc: number;
  permalink: string;
}

interface RedditPost {
  id: string;
  title: string;
  selftext: string;
  score: number;
  num_comments: number;
  permalink: string;
  subreddit: string;
}

interface RedditSearchResponse {
  data: {
    children: {
      data: RedditPost;
    }[];
  };
}

interface RedditCommentsResponse {
  data: {
    children: {
      data: RedditComment;
    }[];
  };
}

const REDDIT_USER_AGENT = "ShipOrSkip/1.0";
const REDDIT_BASE_URL = "https://www.reddit.com";

/**
 * Search Reddit for posts mentioning a specific tool or keyword
 */
export async function searchReddit(query: string, limit: number = 10): Promise<RedditPost[]> {
  try {
    const searchUrl = `${REDDIT_BASE_URL}/search.json?q=${encodeURIComponent(query)}&sort=relevance&limit=${limit}`;
    const response = await fetch(searchUrl, {
      headers: {
        "User-Agent": REDDIT_USER_AGENT,
      },
    });

    if (!response.ok) {
      console.error(`Reddit search failed: ${response.status}`);
      return [];
    }

    const data: RedditSearchResponse = await response.json();
    return data.data.children.map((child) => child.data);
  } catch (error) {
    console.error("Error searching Reddit:", error);
    return [];
  }
}

/**
 * Get comments for a specific Reddit post
 */
export async function getPostComments(postId: string, limit: number = 20): Promise<RedditComment[]> {
  try {
    const commentsUrl = `${REDDIT_BASE_URL}/comments/${postId}.json?limit=${limit}`;
    const response = await fetch(commentsUrl, {
      headers: {
        "User-Agent": REDDIT_USER_AGENT,
      },
    });

    if (!response.ok) {
      console.error(`Reddit comments fetch failed: ${response.status}`);
      return [];
    }

    const data = await response.json();
    // The second element contains the comments
    if (Array.isArray(data) && data.length > 1) {
      const commentsData: RedditCommentsResponse = data[1];
      return commentsData.data.children.map((child) => child.data);
    }

    return [];
  } catch (error) {
    console.error("Error fetching Reddit comments:", error);
    return [];
  }
}

/**
 * Search for posts and get comments for each post
 */
export async function searchAndGetComments(
  query: string,
  postLimit: number = 5,
  commentLimit: number = 10
): Promise<{ post: RedditPost; comments: RedditComment[] }[]> {
  const posts = await searchReddit(query, postLimit);
  const results = await Promise.all(
    posts.map(async (post) => {
      const comments = await getPostComments(post.id, commentLimit);
      return { post, comments };
    })
  );
  return results;
}

/**
 * Count sentiment from a batch of comments using simple keyword analysis
 * In production, this would use Claude API for more accurate sentiment
 */
export function analyzeSentiment(comments: RedditComment[]): {
  positive: number;
  negative: number;
  neutral: number;
} {
  let positive = 0;
  let negative = 0;
  let neutral = 0;

  const positiveKeywords = [
    "great",
    "awesome",
    "love",
    "best",
    "amazing",
    "excellent",
    "good",
    "helpful",
    "recommend",
    "useful",
    "fantastic",
    "perfect",
  ];
  const negativeKeywords = [
    "bad",
    "terrible",
    "awful",
    "worst",
    "hate",
    "sucks",
    "useless",
    "waste",
    "disappointed",
    "broken",
    "slow",
    "expensive",
    "overpriced",
  ];

  for (const comment of comments) {
    const body = comment.body.toLowerCase();
    const hasPositive = positiveKeywords.some((keyword) => body.includes(keyword));
    const hasNegative = negativeKeywords.some((keyword) => body.includes(keyword));

    if (hasPositive && !hasNegative) {
      positive++;
    } else if (hasNegative && !hasPositive) {
      negative++;
    } else {
      neutral++;
    }
  }

  return { positive, negative, neutral };
}
