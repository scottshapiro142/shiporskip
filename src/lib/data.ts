export interface Reviewer {
  id: string;
  name: string;
  role: string;
  avatar: string;
  style: string;
}

export interface Review {
  reviewer: Reviewer;
  verdict: "ship" | "skip";
  take: string;
}

export interface SentimentSource {
  platform: string;
  positive: number;
  negative: number;
  neutral: number;
  sampleSize: number;
  topMention: string;
}

export interface Tool {
  slug: string;
  name: string;
  tagline: string;
  url: string;
  category: string;
  date: string;
  heroImage?: string;
  reviews: Review[];
  summary: string;
  pricing: string;
  videoUrl?: string;
  aiType?: string;
  sentiment?: SentimentSource[];
}

/** Get a favicon/logo URL for any domain */
export function getToolIcon(url: string, size = 32): string {
  if (!url) return `https://www.google.com/s2/favicons?domain=example.com&sz=${size}`;
  const domain = url.replace(/^https?:\/\//, "").split("/")[0];
  if (size > 48) {
    // icon.horse returns the highest resolution icon available (apple-touch-icon, etc.)
    return `https://icon.horse/icon/${domain}`;
  }
  return `https://www.google.com/s2/favicons?domain=${domain}&sz=${size}`;
}

export interface NewsArticle {
  slug: string;
  title: string;
  source: string;
  sourceUrl: string;
  tag: string;
  date: string;
  time: string;
  summary: string;
  takes: { reviewer: Reviewer; take: string }[];
  body: string;
}

/** Generate a DiceBear Adventurer avatar URL */
export function getReviewerAvatar(seed: string, size = 64): string {
  return `https://api.dicebear.com/9.x/adventurer/svg?seed=${encodeURIComponent(seed)}&size=${size}`;
}

/**
 * Compute a 0-100 conviction score for a single review.
 *
 * The score reflects how strongly the reviewer feels about the verdict, derived
 * from the language in their take. 100 = strongest endorsement, 50 = neutral /
 * hedged, 0 = strongest rejection. Ship verdicts land above 50, skip verdicts
 * below — but a hedged ship can score lower than a vehement skip, by design.
 *
 * Signals:
 *   - Verdict sets the baseline (ship → 70, skip → 30).
 *   - Positive/negative phrases push the score outward.
 *   - Hedging language ("but", "depends", "if you…") pulls toward 50.
 *   - Very short takes are softened toward neutral (less conviction).
 */
const POSITIVE_PHRASES = [
  "love", "best", "amazing", "excellent", "perfect", "fantastic", "great",
  "brilliant", "incredible", "essential", "indispensable", "powerful",
  "useful", "reliable", "solid", "smooth", "delightful", "no-brainer",
  "underrated", "killer", "winner", "saves me", "saved me", "saves hours",
  "10x", "game changer", "game-changer", "impressive", "shockingly good",
  "genuinely useful", "actually works",
];

const NEGATIVE_PHRASES = [
  "worst", "terrible", "awful", "horrible", "broken", "buggy", "overpriced",
  "disappointing", "avoid", "abandoned", "garbage", "useless", "hype",
  "over-engineered", "bloat", "dealbreaker", "deal-breaker", "falls apart",
  "not worth", "wouldn't recommend", "can't trust", "burned by",
  "lopsided", "concerning", "concerns", "risky", "fragile",
];

const HEDGE_PHRASES = [
  "but ", "however", "although", "depends", "maybe", "kinda", " if you",
  "caveat", "trade-off", "tradeoff", "mixed", "depends on", "for now",
  "we'll see", "jury's still out", "it's not", "not yet",
];

export function getReviewScore(review: Review): number {
  const text = (review.take ?? "").toLowerCase();
  let score = review.verdict === "ship" ? 70 : 30;

  let posHits = 0;
  for (const phrase of POSITIVE_PHRASES) if (text.includes(phrase)) posHits++;
  let negHits = 0;
  for (const phrase of NEGATIVE_PHRASES) if (text.includes(phrase)) negHits++;
  let hedgeHits = 0;
  for (const phrase of HEDGE_PHRASES) if (text.includes(phrase)) hedgeHits++;

  score += Math.min(posHits * 4, 20);
  score -= Math.min(negHits * 4, 20);

  // Hedging pulls the score toward 50 (less conviction).
  const pull = Math.min(hedgeHits * 3, 12);
  if (score > 50) score = Math.max(50, score - pull);
  else if (score < 50) score = Math.min(50, score + pull);

  // Very short takes carry less weight — soften toward 50.
  if (text.length > 0 && text.length < 80) {
    score = Math.round(score * 0.85 + 50 * 0.15);
  }

  return Math.max(1, Math.min(99, Math.round(score)));
}

export const reviewers: Reviewer[] = [
  {
    id: "builder",
    name: "The Builder",
    role: "Developer Perspective",
    avatar: "builder-dev-2026",
    style: "Evaluates from a developer's perspective. Can I ship with this?",
  },
  {
    id: "skeptic",
    name: "The Skeptic",
    role: "Reality Check",
    avatar: "skeptic-critic-2026",
    style: "Cuts through the hype. Does this actually work?",
  },
  {
    id: "creator",
    name: "The Creator",
    role: "Content & Design",
    avatar: "creator-artist-2026",
    style: "Evaluates from a creator's angle. Will this save me time?",
  },
  {
    id: "futurist",
    name: "The Futurist",
    role: "Big Picture",
    avatar: "futurist-vision-2026",
    style: "Where does this fit in the AI landscape?",
  },
  {
    id: "founder",
    name: "The Founder",
    role: "Business & Market",
    avatar: "founder-business-2026",
    style: "Evaluates market fit, pricing, and business viability. Would users pay for this?",
  },
  {
    id: "pm",
    name: "The PM",
    role: "Product Strategy",
    avatar: "pm-product-2026",
    style: "Analyzes user experience, feature quality, and competitive differentiation. Does this solve real user problems?",
  },
  {
    id: "designer",
    name: "The Designer",
    role: "UX & Aesthetics",
    avatar: "designer-ux-2026",
    style: "Judges interface quality, visual polish, and user experience. Is this delightful to use?",
  },
];

export const sampleTools: Tool[] = [
  {
    slug: "cursor",
    name: "Cursor",
    tagline: "The AI code editor that writes code for you",
    url: "https://cursor.com",
    category: "Developer Tools",
    date: "2026-03-29",
    summary:
      "Cursor is a fork of VS Code with deep AI integration. It can write, edit, and debug code using natural language. Tab-complete on steroids with full codebase context.",
    pricing: "Free tier / $20/mo Pro / $40/mo Business",
    sentiment: [
      { platform: "Reddit", positive: 78, negative: 12, neutral: 10, sampleSize: 1240, topMention: "Tab completions are genuinely useful — not just autocomplete with extra steps" },
      { platform: "X/Twitter", positive: 82, negative: 8, neutral: 10, sampleSize: 3400, topMention: "Switched from VS Code in a day and never looked back" },
      { platform: "Product Hunt", positive: 91, negative: 4, neutral: 5, sampleSize: 890, topMention: "Best developer tool launch of the year" },
      { platform: "Hacker News", positive: 65, negative: 22, neutral: 13, sampleSize: 780, topMention: "Good but the privacy implications of sending code to a cloud model concern me" },
    ],
    reviews: [
      {
        reviewer: reviewers[0],
        verdict: "ship",
        take: "Replaced my entire VS Code setup in a day. The codebase-aware completions are genuinely useful, not just autocomplete with extra steps.",
      },
      {
        reviewer: reviewers[1],
        verdict: "ship",
        take: "I was ready to be unimpressed. I wasn't. It actually understands project context and the multi-file edits work. Rare for an AI tool to deliver on the promise.",
      },
      {
        reviewer: reviewers[3],
        verdict: "ship",
        take: "This is what the IDE of 2030 looks like, shipped in 2024. Every code editor will work this way within 2 years. Early adopters win.",
      },
    ],
  },
  {
    slug: "bolt-new",
    name: "Bolt.new",
    tagline: "Prompt to full-stack app in your browser",
    url: "https://bolt.new",
    category: "Developer Tools",
    date: "2026-03-28",
    summary:
      "Bolt.new by StackBlitz lets you describe an app in natural language and generates a full working prototype — frontend, backend, database — all in a browser-based dev environment.",
    pricing: "Free tier / $20/mo Pro",
    sentiment: [
      { platform: "Reddit", positive: 62, negative: 24, neutral: 14, sampleSize: 640, topMention: "Great for prototyping but the generated code quality needs work" },
      { platform: "X/Twitter", positive: 71, negative: 15, neutral: 14, sampleSize: 1800, topMention: "Built a landing page in 3 minutes flat" },
      { platform: "Product Hunt", positive: 85, negative: 8, neutral: 7, sampleSize: 1200, topMention: "The future of app development is here" },
    ],
    reviews: [
      {
        reviewer: reviewers[0],
        verdict: "ship",
        take: "Perfect for prototyping. I described a dashboard and had a working app in 3 minutes. Not production-ready, but unbeatable for speed-to-demo.",
      },
      {
        reviewer: reviewers[1],
        verdict: "skip",
        take: "Impressive demo, but the generated code is messy and you'll rewrite most of it. If you can't code, you can't fix what it breaks. Know what you're getting into.",
      },
      {
        reviewer: reviewers[2],
        verdict: "ship",
        take: "As a creator who needs quick landing pages and MVPs, this is a game-changer. I built a waitlist page with email capture in under 5 minutes.",
      },
    ],
  },
  {
    slug: "elevenlabs",
    name: "ElevenLabs",
    tagline: "AI voice cloning and text-to-speech that sounds human",
    url: "https://elevenlabs.io",
    category: "Audio & Voice",
    date: "2026-03-27",
    summary:
      "ElevenLabs offers hyper-realistic text-to-speech, voice cloning, and dubbing. Used by content creators, game studios, and enterprises for voiceover at scale.",
    pricing: "Free tier / $5/mo Starter / $22/mo Creator / $99/mo Pro",
    sentiment: [
      { platform: "Reddit", positive: 85, negative: 8, neutral: 7, sampleSize: 920, topMention: "Best TTS on the market, nothing else comes close" },
      { platform: "X/Twitter", positive: 88, negative: 5, neutral: 7, sampleSize: 2600, topMention: "Cloned my voice in 30 seconds and it's indistinguishable" },
      { platform: "YouTube", positive: 90, negative: 4, neutral: 6, sampleSize: 450, topMention: "Using this for all my video narration now" },
      { platform: "Hacker News", positive: 72, negative: 18, neutral: 10, sampleSize: 380, topMention: "Impressive tech but the ethical implications are concerning" },
    ],
    reviews: [
      {
        reviewer: reviewers[2],
        verdict: "ship",
        take: "I cloned my voice in 30 seconds and now my AI narrates my YouTube videos while I sleep. The quality is indistinguishable from me. Terrifyingly good.",
      },
      {
        reviewer: reviewers[1],
        verdict: "ship",
        take: "The voice quality is legitimately best-in-class. My only concern is the ethical implications, but as a product, it simply works.",
      },
      {
        reviewer: reviewers[3],
        verdict: "ship",
        take: "Voice becomes an API. Every app will have a voice layer within 18 months. ElevenLabs is the Stripe of audio AI — the infrastructure play.",
      },
    ],
  },
  {
    slug: "v0",
    name: "v0",
    tagline: "AI-powered UI generation from prompts — by Vercel",
    url: "https://v0.dev",
    category: "Developer Tools",
    date: "2026-03-27",
    summary: "v0 by Vercel generates production-ready React components from natural language prompts. It outputs shadcn/ui + Tailwind code that you can copy directly into your Next.js project. Supports visual input from Figma, screenshots, and sketches.",
    pricing: "Free tier / $20/mo Premium",
    sentiment: [
      { platform: "X/Twitter", positive: 79, negative: 11, neutral: 10, sampleSize: 4200, topMention: "v0 just generated a better dashboard than I could design in a week" },
      { platform: "Reddit", positive: 68, negative: 20, neutral: 12, sampleSize: 980, topMention: "Great for starting points but you still need to customize heavily" },
    ],
    reviews: [
      { reviewer: reviewers[0], verdict: "ship", take: "The code quality is surprisingly good — real shadcn components, not generic divs with inline styles. Saves me 2-3 hours per UI component." },
      { reviewer: reviewers[1], verdict: "ship", take: "Does one thing extremely well: turning ideas into working UI. It won't replace a designer, but it eliminates the blank canvas problem." },
      { reviewer: reviewers[2], verdict: "ship", take: "As a creator, I can now prototype landing pages in minutes instead of hours. The Figma-to-code flow is a game changer for my workflow." },
    ],
  },
  {
    slug: "midjourney",
    name: "Midjourney",
    tagline: "AI image generation with unmatched aesthetic quality",
    url: "https://midjourney.com",
    category: "Design & Creative",
    date: "2026-03-26",
    summary: "Midjourney generates images from text prompts with a distinctive artistic quality that competitors struggle to match. Now available via web app and API, no longer Discord-only. V7 added 3D generation and real-time editing.",
    pricing: "$10/mo Basic / $30/mo Standard / $60/mo Pro",
    sentiment: [
      { platform: "Reddit", positive: 82, negative: 10, neutral: 8, sampleSize: 3200, topMention: "Still the best for aesthetic quality, nothing else comes close for concept art" },
      { platform: "X/Twitter", positive: 86, negative: 7, neutral: 7, sampleSize: 5800, topMention: "V7 3D generation is mind-blowing" },
    ],
    reviews: [
      { reviewer: reviewers[2], verdict: "ship", take: "The aesthetic quality is unmatched. When clients ask for 'make it look premium,' Midjourney is the only tool that consistently delivers." },
      { reviewer: reviewers[1], verdict: "ship", take: "Finally moved off Discord. The web app is clean and the API opens up real integration possibilities. They listened to feedback and executed." },
      { reviewer: reviewers[3], verdict: "ship", take: "Midjourney proved that AI-generated imagery can have a distinctive style, not just generic outputs. They're building a creative brand, not just a model." },
    ],
  },
  {
    slug: "claude-code",
    name: "Claude Code",
    tagline: "Anthropic's agentic coding tool that lives in your terminal",
    url: "https://claude.ai/code",
    category: "Developer Tools",
    date: "2026-03-28",
    summary: "Claude Code is Anthropic's CLI for coding with Claude. It reads your entire codebase, makes multi-file edits, runs tests, and handles git operations. Built for complex engineering tasks that require understanding project context.",
    pricing: "Included with Claude Pro ($20/mo) / Max ($100-200/mo)",
    sentiment: [
      { platform: "Reddit", positive: 84, negative: 8, neutral: 8, sampleSize: 1800, topMention: "Replaced my entire workflow — it understands my codebase better than I do" },
      { platform: "Hacker News", positive: 76, negative: 14, neutral: 10, sampleSize: 920, topMention: "The sub-agent architecture is the right approach — each task gets proper isolation" },
      { platform: "X/Twitter", positive: 88, negative: 5, neutral: 7, sampleSize: 3600, topMention: "Claude Code + Opus is the most capable coding setup available today" },
    ],
    reviews: [
      { reviewer: reviewers[0], verdict: "ship", take: "This is my daily driver. The codebase awareness is unreal — it understands project structure, conventions, and dependencies without being told. Multi-file refactors just work." },
      { reviewer: reviewers[1], verdict: "ship", take: "Rate limits are the only downside. When it's running smoothly, it's the best coding assistant available. When you hit limits, you're stuck waiting. Plan for that." },
      { reviewer: reviewers[3], verdict: "ship", take: "The terminal-first approach was the right call. Developers live in their terminal. This isn't an IDE plugin — it's an AI-native development environment." },
    ],
  },
  {
    slug: "lovable",
    name: "Lovable",
    tagline: "Full-stack app builder with visual editing and one-click deploy",
    url: "https://lovable.dev",
    category: "Developer Tools",
    date: "2026-03-25",
    summary: "Lovable (formerly GPT Engineer) lets you describe an app and get a deployable full-stack application. Features visual editing, Supabase backend integration, GitHub sync, and one-click deployment to Vercel or Netlify.",
    pricing: "Free tier / $20/mo Starter / $50/mo Pro",
    sentiment: [
      { platform: "Product Hunt", positive: 88, negative: 6, neutral: 6, sampleSize: 1400, topMention: "Shipped my MVP in 45 minutes — this is the future of prototyping" },
      { platform: "X/Twitter", positive: 74, negative: 16, neutral: 10, sampleSize: 2100, topMention: "Great for demos but the code needs serious cleanup for production" },
    ],
    reviews: [
      { reviewer: reviewers[0], verdict: "ship", take: "Best MVP builder on the market right now. The Supabase integration means you get a real database, not just a frontend. GitHub sync seals the deal." },
      { reviewer: reviewers[1], verdict: "skip", take: "The demos are impressive but dig deeper and you'll find spaghetti code, missing error handling, and no tests. Fine for demos, dangerous for production." },
      { reviewer: reviewers[2], verdict: "ship", take: "I built a client project prototype in under an hour. They were blown away. Even if I rewrite the code later, the speed-to-wow is worth the subscription alone." },
    ],
  },
  {
    slug: "suno",
    name: "Suno",
    tagline: "AI music generation — full songs from a text prompt",
    url: "https://suno.com",
    category: "Audio & Voice",
    date: "2026-03-24",
    summary: "Suno generates complete songs — vocals, instruments, arrangement — from text descriptions. V5 added real instrument rendering, multi-track editing, and stem separation. Used by creators for content music, jingles, and experimentation.",
    pricing: "Free tier / $10/mo Pro / $30/mo Premier",
    sentiment: [
      { platform: "Reddit", positive: 76, negative: 14, neutral: 10, sampleSize: 1100, topMention: "The quality jump from V4 to V5 is insane — it actually sounds like real instruments now" },
      { platform: "X/Twitter", positive: 80, negative: 10, neutral: 10, sampleSize: 2800, topMention: "Made a jingle for my podcast in 2 minutes that would have cost $500 from a musician" },
      { platform: "YouTube", positive: 72, negative: 18, neutral: 10, sampleSize: 600, topMention: "Musicians are torn — the quality is impressive but the implications are concerning" },
    ],
    reviews: [
      { reviewer: reviewers[2], verdict: "ship", take: "For content creators who need background music, jingles, or intro tracks, this eliminates a $200-500 expense per project. The quality is production-ready for digital content." },
      { reviewer: reviewers[1], verdict: "ship", take: "V5 crossed the quality threshold. Previous versions sounded AI-generated. This one sounds like a band recorded it. Whether that's good for the music industry is another question." },
      { reviewer: reviewers[3], verdict: "ship", take: "Suno is doing to music what Midjourney did to images — making creation accessible to everyone. The cultural implications are massive. We'll see AI-human collaborative albums within a year." },
    ],
  },
  {
    slug: "perplexity",
    name: "Perplexity",
    tagline: "AI-powered search engine with cited sources",
    url: "https://perplexity.ai",
    category: "Search & Research",
    date: "2026-03-23",
    summary: "Perplexity replaces Google for research by answering questions directly with cited sources. Pro Search does multi-step research, and the Spaces feature lets you build persistent research projects with shared context.",
    pricing: "Free / $20/mo Pro",
    sentiment: [
      { platform: "Reddit", positive: 80, negative: 12, neutral: 8, sampleSize: 2400, topMention: "Replaced Google as my first search for anything technical or research-heavy" },
      { platform: "X/Twitter", positive: 83, negative: 9, neutral: 8, sampleSize: 4100, topMention: "Pro Search is the killer feature — it actually does the research for you" },
    ],
    reviews: [
      { reviewer: reviewers[0], verdict: "ship", take: "For developer research — comparing libraries, understanding APIs, debugging — Perplexity is faster and more accurate than Google + Stack Overflow combined." },
      { reviewer: reviewers[1], verdict: "ship", take: "The citations are the key differentiator. You can verify every claim. Unlike ChatGPT, you know WHERE the information came from. Trust but verify, made easy." },
      { reviewer: reviewers[3], verdict: "ship", take: "Perplexity is proving that the search paradigm is changing. Google's 25-year reign of blue links is ending. The question is whether Google can adapt fast enough." },
    ],
  },
  {
    slug: "runway",
    name: "Runway",
    tagline: "AI video generation and editing for creators",
    url: "https://runwayml.com",
    category: "Design & Creative",
    date: "2026-03-22",
    summary: "Runway Gen-4 generates video from text and images with unprecedented quality and consistency. Used by Hollywood studios and YouTube creators alike. Features include text-to-video, image-to-video, video-to-video, and motion brush.",
    pricing: "Free tier / $15/mo Standard / $35/mo Pro / $95/mo Unlimited",
    sentiment: [
      { platform: "X/Twitter", positive: 77, negative: 13, neutral: 10, sampleSize: 3200, topMention: "Gen-4 quality is a massive leap — coherent motion and consistent characters finally" },
      { platform: "Reddit", positive: 70, negative: 20, neutral: 10, sampleSize: 1500, topMention: "Still struggles with hands and text in video but everything else is impressive" },
    ],
    reviews: [
      { reviewer: reviewers[2], verdict: "ship", take: "Gen-4 changed my content workflow. B-roll that used to take a day to shoot now takes 30 seconds to generate. The consistency improvements make it actually usable." },
      { reviewer: reviewers[1], verdict: "ship", take: "Still not perfect — you'll get weird artifacts and the occasional uncanny valley moment. But for 80% of use cases, it's good enough. And 'good enough' keeps getting better." },
      { reviewer: reviewers[3], verdict: "ship", take: "Video was the last holdout of 'AI can't do this well enough.' Runway just broke through. The implications for content creation, advertising, and filmmaking are seismic." },
    ],
  },
  {
    slug: "replit",
    name: "Replit",
    tagline: "AI-powered cloud IDE with instant deployment",
    url: "https://replit.com",
    category: "Developer Tools",
    date: "2026-03-21",
    summary: "Replit Agent builds full applications from natural language. The cloud IDE means no local setup — code, deploy, and scale from your browser. Built-in databases, auth, and hosting make it a complete platform for shipping apps.",
    pricing: "Free tier / $25/mo Hacker / $40/mo Pro",
    sentiment: [
      { platform: "Reddit", positive: 65, negative: 22, neutral: 13, sampleSize: 890, topMention: "Great for learning and prototyping but the performance can be sluggish for larger projects" },
      { platform: "X/Twitter", positive: 72, negative: 16, neutral: 12, sampleSize: 1900, topMention: "Replit Agent is the easiest way to go from idea to deployed app" },
    ],
    reviews: [
      { reviewer: reviewers[0], verdict: "skip", take: "The browser-based IDE is convenient but the performance lag kills flow state. For serious development, local tools are still faster. Agent is good for quick prototypes though." },
      { reviewer: reviewers[2], verdict: "ship", take: "As someone who doesn't want to manage dev environments, Replit is perfect. I can build and deploy without touching a terminal. The Agent handles everything." },
      { reviewer: reviewers[3], verdict: "ship", take: "Replit is betting that cloud-native development is the future. No local setup, no deployment pipeline, no DevOps. For the next generation of developers, this IS the IDE." },
    ],
  },
  {
    slug: "github-copilot",
    name: "GitHub Copilot",
    tagline: "AI pair programmer from GitHub — code suggestions in your editor",
    url: "https://github.com/features/copilot",
    category: "Developer Tools",
    date: "2026-03-20",
    summary: "GitHub Copilot provides real-time code suggestions, chat, and now agentic capabilities with Copilot Workspace. Deeply integrated with VS Code and JetBrains. Uses GPT-5.4 and Claude models for suggestions.",
    pricing: "Free tier / $10/mo Individual / $19/mo Business",
    sentiment: [
      { platform: "Reddit", positive: 68, negative: 20, neutral: 12, sampleSize: 2800, topMention: "Solid baseline but Cursor has surpassed it for anything beyond simple completions" },
      { platform: "Hacker News", positive: 62, negative: 25, neutral: 13, sampleSize: 1200, topMention: "The enterprise features are good but individual developers are moving to Cursor" },
    ],
    reviews: [
      { reviewer: reviewers[0], verdict: "skip", take: "Was the best in 2024, but Cursor leapfrogged it. Copilot suggestions feel generic compared to Cursor's codebase-aware completions. The gap widens with every Cursor update." },
      { reviewer: reviewers[1], verdict: "ship", take: "For teams already on GitHub Enterprise, the integration is seamless. Not the best individual tool anymore, but the ecosystem play — PR reviews, Actions, Workspace — is strong." },
      { reviewer: reviewers[3], verdict: "skip", take: "GitHub waited too long to go agentic. Cursor and Claude Code own that space now. Copilot risks becoming the 'good enough' default rather than the tool developers actually choose." },
    ],
  },
  {
    slug: "notion-ai",
    name: "Notion AI",
    tagline: "AI built into your workspace — write, summarize, and organize",
    url: "https://notion.so",
    category: "Productivity",
    date: "2026-03-19",
    summary: "Notion AI is deeply integrated into the Notion workspace. It writes, summarizes, translates, brainstorms, and auto-fills databases. The Q&A feature searches across all your workspace content to answer questions instantly.",
    pricing: "Included with Notion Plus ($10/mo) and Business ($18/mo)",
    sentiment: [
      { platform: "Reddit", positive: 70, negative: 18, neutral: 12, sampleSize: 1400, topMention: "The Q&A feature is great when it works but sometimes hallucinates from old docs" },
      { platform: "X/Twitter", positive: 74, negative: 14, neutral: 12, sampleSize: 2200, topMention: "Finally an AI feature that doesn't feel bolted on — it's woven into the product" },
    ],
    reviews: [
      { reviewer: reviewers[2], verdict: "ship", take: "If you already live in Notion, the AI is a no-brainer upgrade. Summarizing meeting notes, drafting project briefs, auto-filling databases — it saves me 30+ minutes daily." },
      { reviewer: reviewers[1], verdict: "ship", take: "One of the few 'AI added to existing product' stories that actually works. The Q&A across workspace content is the killer feature — beats searching through pages manually." },
      { reviewer: reviewers[0], verdict: "skip", take: "The AI features are fine but not a reason to switch to Notion. If you're already on Linear + Docs, there's no compelling technical reason to migrate for AI summaries." },
    ],
  },
  {
    slug: "windsurf",
    name: "Windsurf",
    tagline: "AI-native IDE by Codeium — Cascade agentic flow",
    url: "https://codeium.com/windsurf",
    category: "Developer Tools",
    date: "2026-03-18",
    summary: "Windsurf is Codeium's AI IDE featuring Cascade — a multi-step agentic coding flow that reads your codebase, plans changes, and executes across files. Positioned as the free alternative to Cursor with competitive quality.",
    pricing: "Free / $15/mo Pro",
    sentiment: [
      { platform: "Reddit", positive: 72, negative: 16, neutral: 12, sampleSize: 680, topMention: "Surprisingly good for a free tool — the Cascade agent is competitive with Cursor's agent" },
      { platform: "X/Twitter", positive: 70, negative: 18, neutral: 12, sampleSize: 1100, topMention: "The free tier is unbeatable — same quality as Cursor for $0" },
    ],
    reviews: [
      { reviewer: reviewers[0], verdict: "ship", take: "The free tier is absurdly generous. Cascade handles multi-file refactors well and the codebase indexing is fast. If you can't justify $20/mo for Cursor, Windsurf is the answer." },
      { reviewer: reviewers[1], verdict: "skip", take: "Close but not quite Cursor-level. The agent sometimes loses context on larger codebases and the autocomplete is a step behind. You get what you pay for — and free has limits." },
      { reviewer: reviewers[3], verdict: "ship", take: "Codeium is playing the distribution game — get developers hooked for free, then upsell. It's working. They're building the Firefox to Cursor's Chrome." },
    ],
  },
  {
    slug: "devin",
    name: "Devin",
    tagline: "Autonomous AI software engineer by Cognition",
    url: "https://devin.ai",
    category: "Developer Tools",
    date: "2026-03-17",
    summary: "Devin is an autonomous AI agent that can plan, code, debug, and deploy entire features independently. It operates in its own sandboxed environment with terminal, editor, and browser. Targets long-running, complex engineering tasks.",
    pricing: "$500/mo Team",
    sentiment: [
      { platform: "Reddit", positive: 45, negative: 38, neutral: 17, sampleSize: 720, topMention: "The demos are impressive but real-world usage is hit or miss — works great on simple tasks, struggles with ambiguity" },
      { platform: "Hacker News", positive: 40, negative: 42, neutral: 18, sampleSize: 950, topMention: "At $500/mo it needs to reliably handle tasks a junior dev could do — it doesn't, yet" },
    ],
    reviews: [
      { reviewer: reviewers[0], verdict: "skip", take: "At $500/mo it needs to replace at least 10 hours of developer time per month. In my testing, I spent more time reviewing and fixing its output than I saved. Not there yet." },
      { reviewer: reviewers[1], verdict: "skip", take: "The marketing writes checks the product can't cash. 'Autonomous software engineer' implies reliability that doesn't exist. It's a talented intern that needs constant supervision." },
      { reviewer: reviewers[3], verdict: "ship", take: "Devin is early but directionally correct. The autonomous agent approach will win eventually. Cognition has the best shot at getting there first. Invest in the future, not the present." },
    ],
  },
  {
    slug: "chatgpt",
    name: "ChatGPT",
    tagline: "OpenAI's flagship AI assistant — the one that started it all",
    url: "https://chatgpt.com",
    category: "AI Assistants",
    date: "2026-03-29",
    summary: "ChatGPT is the most widely used AI assistant with 400M+ users. GPT-5.4 powers the latest version with native image generation, computer use, and 1M token context. Features include memory, custom GPTs, Canvas for editing, and voice mode.",
    pricing: "Free / $20/mo Plus / $200/mo Pro",
    sentiment: [
      { platform: "Reddit", positive: 72, negative: 16, neutral: 12, sampleSize: 8400, topMention: "GPT-5.4 is a massive upgrade but Claude is still better for coding and long documents" },
      { platform: "X/Twitter", positive: 76, negative: 12, neutral: 12, sampleSize: 12000, topMention: "Still the default AI for most people — the brand recognition is unmatched" },
    ],
    reviews: [
      { reviewer: reviewers[0], verdict: "ship", take: "GPT-5.4 is genuinely excellent. The computer use feature and 1M context window close the gaps with Claude. For general-purpose AI, it's the safe bet." },
      { reviewer: reviewers[1], verdict: "ship", take: "The product keeps getting better but the pricing tiers are confusing. Free, Plus, Pro, Team, Enterprise — just simplify it. The tool itself delivers." },
      { reviewer: reviewers[2], verdict: "ship", take: "Canvas mode changed how I write. Real-time editing suggestions, tone adjustment, and formatting — it's like having a co-writer. Voice mode is great for brainstorming on walks." },
    ],
  },
  {
    slug: "claude",
    name: "Claude",
    tagline: "Anthropic's AI assistant — the thinking model",
    url: "https://claude.ai",
    category: "AI Assistants",
    date: "2026-03-29",
    summary: "Claude by Anthropic is the leading AI for coding, analysis, and long-form reasoning. Opus 4.6 offers 1M context, Claude Code for terminal-based development, and the strongest benchmark performance on coding and math tasks.",
    pricing: "Free / $20/mo Pro / $100/mo Max 5x / $200/mo Max 20x",
    sentiment: [
      { platform: "Reddit", positive: 86, negative: 7, neutral: 7, sampleSize: 4200, topMention: "Claude is simply the best for coding — nothing else understands large codebases like this" },
      { platform: "Hacker News", positive: 82, negative: 10, neutral: 8, sampleSize: 2800, topMention: "Switched from GPT-4 and never looked back — the reasoning quality is noticeably better" },
      { platform: "X/Twitter", positive: 84, negative: 8, neutral: 8, sampleSize: 6400, topMention: "Claude Code + Opus is the most productive setup I've ever used for development" },
    ],
    reviews: [
      { reviewer: reviewers[0], verdict: "ship", take: "The best coding AI, period. Claude Code changed how I work. Opus understands entire codebases, writes clean code, and the 1M context means no more 'forgot the earlier context' problems." },
      { reviewer: reviewers[1], verdict: "ship", take: "Rate limits on Max are the biggest pain point. When it's available, it's the best. When you're throttled, you're stuck. Anthropic needs to solve the capacity problem." },
      { reviewer: reviewers[3], verdict: "ship", take: "Anthropic's safety-first approach is paying off. Claude feels more trustworthy than competitors. In a world where AI trust matters, that's a durable competitive advantage." },
    ],
  },
  {
    slug: "descript",
    name: "Descript",
    tagline: "Edit video by editing text — AI-powered video and podcast editor",
    url: "https://descript.com",
    category: "Video & Podcasts",
    date: "2026-03-18",
    summary: "Descript lets you edit video and audio by editing a transcript. Delete a word from the text, it disappears from the video. Overdub generates speech in your voice to fix mistakes. Features include screen recording, filler word removal, and AI summaries.",
    pricing: "Free tier / $12/mo Creator / $24/mo Pro",
    sentiment: [
      { platform: "Reddit", positive: 80, negative: 12, neutral: 8, sampleSize: 1100, topMention: "Text-based editing is the most intuitive way to edit video — once you try it you can't go back" },
      { platform: "YouTube", positive: 85, negative: 8, neutral: 7, sampleSize: 600, topMention: "My entire podcast workflow is Descript now — record, auto-edit, publish" },
    ],
    reviews: [
      { reviewer: reviewers[2], verdict: "ship", take: "The text-based editing paradigm is brilliant. I edit my podcast by reading the transcript and deleting the bad parts. 3-hour workflow reduced to 30 minutes." },
      { reviewer: reviewers[1], verdict: "ship", take: "Overdub voice cloning is eerily good. The filler word removal alone is worth the subscription. Occasionally glitches on complex multi-speaker edits but improving fast." },
      { reviewer: reviewers[0], verdict: "ship", take: "The API and integrations are solid. We automated our entire content pipeline: record → Descript auto-edit → publish to YouTube + podcast platforms. Zero manual editing." },
    ],
  },
  {
    slug: "fireflies",
    name: "Fireflies.ai",
    tagline: "AI meeting assistant — records, transcribes, and summarizes",
    url: "https://fireflies.ai",
    category: "Productivity",
    date: "2026-03-17",
    summary: "Fireflies joins your Zoom, Google Meet, and Teams calls automatically, generating searchable transcripts with AI summaries, action items, and sentiment analysis. Integrates with CRMs and project management tools.",
    pricing: "Free tier / $18/mo Pro / $29/mo Business",
    sentiment: [
      { platform: "Reddit", positive: 72, negative: 18, neutral: 10, sampleSize: 680, topMention: "Better than Otter for team use — the CRM integrations save hours of manual note-taking" },
      { platform: "X/Twitter", positive: 76, negative: 14, neutral: 10, sampleSize: 1200, topMention: "Never take meeting notes again — Fireflies catches everything including action items" },
    ],
    reviews: [
      { reviewer: reviewers[2], verdict: "ship", take: "I run 8+ client calls per week. Fireflies transcribes, summarizes, and sends action items to my project management tool automatically. Saves me 5+ hours weekly." },
      { reviewer: reviewers[1], verdict: "ship", take: "Transcription accuracy is 95%+ for clear English. Drops to ~80% with heavy accents or crosstalk. The sentiment analysis feature is a nice touch for sales teams." },
      { reviewer: reviewers[0], verdict: "skip", take: "The integrations are solid but the API is limited. If you want custom workflows beyond their pre-built integrations, you'll hit walls. Fine for standard use cases." },
    ],
  },
  {
    slug: "zapier",
    name: "Zapier",
    tagline: "Connect 8,000+ apps with AI-powered workflow automation",
    url: "https://zapier.com",
    category: "Automation",
    date: "2026-03-16",
    summary: "Zapier connects apps and automates workflows without code. The AI features include natural language Zap creation, AI-powered data transformation, and intelligent error handling. 8,000+ app integrations make it the universal connector.",
    pricing: "Free tier / $20/mo Starter / $49/mo Professional",
    sentiment: [
      { platform: "Reddit", positive: 74, negative: 16, neutral: 10, sampleSize: 1800, topMention: "The go-to for non-technical automation — nothing else has the app coverage" },
      { platform: "X/Twitter", positive: 78, negative: 12, neutral: 10, sampleSize: 2400, topMention: "Built my entire business ops on Zapier — 50+ Zaps running 24/7" },
    ],
    reviews: [
      { reviewer: reviewers[2], verdict: "ship", take: "As a solo creator, Zapier IS my operations team. New subscriber → welcome email → add to CRM → notify Slack. All automatic, zero code." },
      { reviewer: reviewers[0], verdict: "ship", take: "The natural language Zap builder is genuinely useful. Describe what you want and it builds the workflow. The 8,000+ integrations mean it connects to everything." },
      { reviewer: reviewers[1], verdict: "ship", take: "Pricing can get expensive at scale — complex workflows with many steps add up fast. But the reliability is excellent. In 3 years of use, I've had maybe 5 failures." },
    ],
  },
  {
    slug: "n8n",
    name: "n8n",
    tagline: "Open-source workflow automation with AI agent capabilities",
    url: "https://n8n.io",
    category: "Automation",
    date: "2026-03-15",
    summary: "n8n is a self-hostable, open-source alternative to Zapier with deeper technical capabilities. Features AI agent nodes, code execution, branching logic, and 500+ integrations. Popular with developers who want full control over their automation.",
    pricing: "Free (self-hosted) / $24/mo Starter / $60/mo Pro (cloud)",
    sentiment: [
      { platform: "Reddit", positive: 82, negative: 10, neutral: 8, sampleSize: 920, topMention: "The developer's Zapier — way more powerful if you know what you're doing" },
      { platform: "Hacker News", positive: 84, negative: 8, neutral: 8, sampleSize: 640, topMention: "Self-hosting means your data stays on your servers — critical for enterprise" },
    ],
    reviews: [
      { reviewer: reviewers[0], verdict: "ship", take: "This is what Zapier should have been for developers. Code nodes, branching, error handling, self-hosting — it respects the fact that automation gets complex." },
      { reviewer: reviewers[1], verdict: "ship", take: "The AI agent nodes are powerful — chain LLM calls with tool use inside your workflows. The learning curve is steeper than Zapier but the ceiling is much higher." },
      { reviewer: reviewers[3], verdict: "ship", take: "Open-source automation with AI agents is a powerful combination. n8n is building the infrastructure layer for the agentic future — workflows that think, not just execute." },
    ],
  },
  {
    slug: "framer",
    name: "Framer",
    tagline: "AI-powered website builder with real design control",
    url: "https://framer.com",
    category: "Design & Creative",
    date: "2026-03-14",
    summary: "Framer generates full websites from text prompts with animations, responsive layouts, and CMS integration. Unlike generic AI builders, Framer gives designers real control over every pixel while handling the code automatically.",
    pricing: "Free tier / $15/mo Mini / $25/mo Pro",
    sentiment: [
      { platform: "X/Twitter", positive: 84, negative: 8, neutral: 8, sampleSize: 2800, topMention: "Framer killed Webflow for me — same power, 10x faster with AI generation" },
      { platform: "Reddit", positive: 78, negative: 14, neutral: 8, sampleSize: 1200, topMention: "Best for landing pages and marketing sites — not for complex web apps" },
    ],
    reviews: [
      { reviewer: reviewers[2], verdict: "ship", take: "I build client landing pages in 20 minutes now. The AI generates a beautiful starting point and the visual editor lets me perfect every detail. Clients can't tell it's AI-built." },
      { reviewer: reviewers[0], verdict: "ship", take: "The CMS integration and component system are well-designed. For marketing sites and portfolios, Framer is the fastest path from idea to deployed site." },
      { reviewer: reviewers[1], verdict: "ship", take: "Limitations show up when you need custom functionality beyond what's built in. But for 90% of websites — marketing, portfolio, blog — it's better and faster than coding from scratch." },
    ],
  },
  {
    slug: "figma",
    name: "Figma",
    tagline: "Collaborative design tool with AI-powered features",
    url: "https://figma.com",
    category: "Design & Creative",
    date: "2026-03-13",
    summary: "Figma is the industry standard for product design. AI features include auto-layout suggestions, component variant generation, intelligent prototyping, and Figma Make for generating designs from prompts. Dev Mode bridges design to code.",
    pricing: "Free tier / $15/mo Professional / $45/mo Organization",
    sentiment: [
      { platform: "Reddit", positive: 82, negative: 10, neutral: 8, sampleSize: 3400, topMention: "Still the undisputed king of product design — nothing else comes close for team collaboration" },
      { platform: "X/Twitter", positive: 80, negative: 12, neutral: 8, sampleSize: 4800, topMention: "Dev Mode saved our team 10+ hours per week on design handoff" },
    ],
    reviews: [
      { reviewer: reviewers[2], verdict: "ship", take: "Figma is non-negotiable for product design. The AI features are catching up to standalone tools. Make is promising but still needs refinement for complex layouts." },
      { reviewer: reviewers[0], verdict: "ship", take: "Dev Mode is the killer feature for developers. Inspect designs, copy CSS, export assets — all without asking the designer. The MCP integration with Claude Code is next-level." },
      { reviewer: reviewers[3], verdict: "ship", take: "Figma's platform play is smart — become the OS for design, then add AI on top. Code Connect, Dev Mode, Make — they're building the bridge between design and code." },
    ],
  },
  {
    slug: "linear",
    name: "Linear",
    tagline: "Issue tracking built for speed — the anti-Jira",
    url: "https://linear.app",
    category: "Productivity",
    date: "2026-03-12",
    summary: "Linear is a fast, opinionated project management tool for software teams. AI features include auto-triage, duplicate detection, and natural language issue creation. Known for its keyboard-first design and sub-50ms interactions.",
    pricing: "Free tier / $8/mo Standard / $14/mo Plus",
    sentiment: [
      { platform: "Reddit", positive: 88, negative: 6, neutral: 6, sampleSize: 1600, topMention: "Switched from Jira and my team's velocity literally doubled — not exaggerating" },
      { platform: "Hacker News", positive: 86, negative: 8, neutral: 6, sampleSize: 1100, topMention: "The best-designed SaaS product I've ever used, period" },
    ],
    reviews: [
      { reviewer: reviewers[0], verdict: "ship", take: "Linear is what happens when developers build a project management tool for developers. Every interaction is sub-50ms. Keyboard shortcuts for everything. No bloat." },
      { reviewer: reviewers[1], verdict: "ship", take: "The AI auto-triage is surprisingly useful — it assigns priority, labels, and team based on the issue content. Saves 5+ minutes per issue when you're processing a backlog." },
      { reviewer: reviewers[2], verdict: "ship", take: "The design quality sets the bar for all SaaS products. Using Linear makes Jira feel like using Internet Explorer after discovering Chrome." },
    ],
  },
  {
    slug: "stripe",
    name: "Stripe",
    tagline: "Payment infrastructure with AI-powered fraud detection and revenue tools",
    url: "https://stripe.com",
    category: "Infrastructure",
    date: "2026-03-11",
    summary: "Stripe processes payments for millions of businesses. AI features include Radar for fraud detection, Revenue Recognition, billing optimization, and Atlas for company incorporation. The developer experience remains best-in-class.",
    pricing: "2.9% + $0.30 per transaction / Custom enterprise pricing",
    sentiment: [
      { platform: "Hacker News", positive: 86, negative: 8, neutral: 6, sampleSize: 2200, topMention: "The gold standard for payment APIs — nothing else comes close for developer experience" },
      { platform: "Reddit", positive: 82, negative: 10, neutral: 8, sampleSize: 1800, topMention: "Radar's fraud detection saved us $50k in chargebacks last year alone" },
    ],
    reviews: [
      { reviewer: reviewers[0], verdict: "ship", take: "The API design is a masterclass. Documentation is the best in the industry. If you're building anything that takes payments, Stripe is the default choice and for good reason." },
      { reviewer: reviewers[1], verdict: "ship", take: "Pricing is higher than competitors but the reliability and feature set justify it. The AI fraud detection alone pays for the premium. You can't put a price on not dealing with chargebacks." },
      { reviewer: reviewers[3], verdict: "ship", take: "Stripe is quietly becoming the financial infrastructure for the internet. Atlas, Treasury, Issuing — they're building the operating system for internet businesses." },
    ],
  },
  {
    slug: "supabase",
    name: "Supabase",
    tagline: "Open-source Firebase alternative with Postgres, auth, and AI",
    url: "https://supabase.com",
    category: "Infrastructure",
    date: "2026-03-10",
    summary: "Supabase provides a Postgres database, authentication, storage, edge functions, and vector embeddings out of the box. The AI features include pgvector for RAG, AI SQL editor, and auto-generated APIs. Popular with indie hackers and startups.",
    pricing: "Free tier / $25/mo Pro / $599/mo Team",
    sentiment: [
      { platform: "Reddit", positive: 84, negative: 8, neutral: 8, sampleSize: 2100, topMention: "The best developer experience for getting a backend up and running in minutes" },
      { platform: "Hacker News", positive: 80, negative: 12, neutral: 8, sampleSize: 1400, topMention: "Open source, Postgres-native, and the free tier is genuinely useful — rare combination" },
    ],
    reviews: [
      { reviewer: reviewers[0], verdict: "ship", take: "Auth, database, storage, edge functions, and vector search in one platform. For side projects and MVPs, Supabase eliminates the need for 5 different services." },
      { reviewer: reviewers[1], verdict: "ship", take: "The free tier is one of the most generous in the industry. The AI SQL editor is surprisingly good for non-SQL developers. Only concern: vendor lock-in on their specific Postgres extensions." },
      { reviewer: reviewers[3], verdict: "ship", take: "Supabase proves that open-source alternatives can match and exceed proprietary platforms. They're building Firebase, but better, and you can self-host if you want." },
    ],
  },
  {
    slug: "resend",
    name: "Resend",
    tagline: "Email API for developers — beautiful emails, simple API",
    url: "https://resend.com",
    category: "Infrastructure",
    date: "2026-03-09",
    summary: "Resend is an email API built for developers. Features React Email for designing emails with components, high deliverability, webhooks, and a clean dashboard. Founded by the creator of React Email.",
    pricing: "Free (100 emails/day) / $20/mo Pro / Custom Enterprise",
    sentiment: [
      { platform: "Reddit", positive: 86, negative: 6, neutral: 8, sampleSize: 540, topMention: "Finally an email API that doesn't feel like it was built in 2010 — the DX is incredible" },
      { platform: "Hacker News", positive: 88, negative: 4, neutral: 8, sampleSize: 420, topMention: "React Email + Resend is the email stack I've been waiting for" },
    ],
    reviews: [
      { reviewer: reviewers[0], verdict: "ship", take: "The API is clean, the React Email integration is brilliant, and deliverability is excellent. Replaced SendGrid in 20 minutes and never looked back." },
      { reviewer: reviewers[1], verdict: "ship", take: "Young company with a smaller scale than SendGrid or Postmark. But the developer experience is so much better that it's worth the risk for startups. Monitor deliverability closely." },
      { reviewer: reviewers[2], verdict: "ship", take: "Building beautiful transactional emails used to be painful. React Email components make it feel like building a web page. Game changer for my client projects." },
    ],
  },
  {
    slug: "vercel",
    name: "Vercel",
    tagline: "Frontend cloud platform — deploy Next.js and more with zero config",
    url: "https://vercel.com",
    category: "Infrastructure",
    date: "2026-03-08",
    summary: "Vercel deploys frontend frameworks with zero configuration. Features include AI Gateway for model routing, Edge Functions, Fluid Compute, preview deployments, and speed insights. The team behind Next.js and Turborepo.",
    pricing: "Free tier / $20/mo Pro / Custom Enterprise",
    sentiment: [
      { platform: "Reddit", positive: 76, negative: 16, neutral: 8, sampleSize: 2800, topMention: "Best deployment experience for Next.js — git push and it's live in 30 seconds" },
      { platform: "Hacker News", positive: 72, negative: 18, neutral: 10, sampleSize: 1600, topMention: "The DX is unmatched but pricing at scale can get expensive — monitor your usage" },
    ],
    reviews: [
      { reviewer: reviewers[0], verdict: "ship", take: "The deployment experience is unmatched. Git push → preview URL → merge → production. AI Gateway is a smart addition — route between AI providers without changing code." },
      { reviewer: reviewers[1], verdict: "ship", take: "At small scale it's nearly free and incredible. At high scale, costs can surprise you. Know your usage patterns and set budget alerts. The product itself is excellent." },
      { reviewer: reviewers[3], verdict: "ship", take: "Vercel is building the cloud for the AI era — AI Gateway, Workflow DevKit, Edge Functions. They're not just a hosting platform, they're the application platform." },
    ],
  },
  {
    slug: "tailwind-css",
    name: "Tailwind CSS",
    tagline: "Utility-first CSS framework — build UIs without leaving your HTML",
    url: "https://tailwindcss.com",
    category: "Developer Tools",
    date: "2026-03-07",
    summary: "Tailwind CSS is a utility-first CSS framework that lets you build custom designs directly in your markup. V4 added a Rust-based engine, CSS-first configuration, and automatic content detection. The default choice for modern web development.",
    pricing: "Free (open source) / Tailwind UI $299 one-time",
    sentiment: [
      { platform: "Reddit", positive: 78, negative: 14, neutral: 8, sampleSize: 4200, topMention: "Love it or hate it, Tailwind won the CSS framework war — it's everywhere now" },
      { platform: "Hacker News", positive: 72, negative: 20, neutral: 8, sampleSize: 2400, topMention: "V4 is a massive improvement — the Rust engine makes builds nearly instant" },
    ],
    reviews: [
      { reviewer: reviewers[0], verdict: "ship", take: "V4 is the fastest CSS framework to build with. No context switching between files, instant builds, and the design system constraints prevent spaghetti CSS. Industry standard for a reason." },
      { reviewer: reviewers[1], verdict: "ship", take: "The 'ugly HTML' argument is dead. With component extraction and proper tooling, Tailwind codebases are more maintainable than traditional CSS. The ecosystem (shadcn, daisyUI) seals it." },
      { reviewer: reviewers[2], verdict: "ship", take: "AI tools generate Tailwind better than any other CSS approach. When v0 or Claude writes UI code, it's Tailwind. That alone makes it the right choice for AI-assisted development." },
    ],
  },
  {
    slug: "grammarly",
    name: "Grammarly",
    tagline: "AI writing assistant for grammar, tone, and clarity",
    url: "https://grammarly.com",
    category: "Writing",
    date: "2026-03-06",
    summary: "Grammarly checks grammar, spelling, tone, and clarity across every app and website. The AI writing features include full paragraph rewrites, tone detection, and context-aware suggestions. Used by 30M+ daily users.",
    pricing: "Free tier / $12/mo Premium / $15/mo Business",
    sentiment: [
      { platform: "Reddit", positive: 74, negative: 16, neutral: 10, sampleSize: 2200, topMention: "The browser extension is essential — catches errors everywhere from emails to Slack" },
      { platform: "X/Twitter", positive: 72, negative: 18, neutral: 10, sampleSize: 1800, topMention: "Still the best for grammar and tone — ChatGPT can write but Grammarly polishes" },
    ],
    reviews: [
      { reviewer: reviewers[2], verdict: "ship", take: "Grammarly lives in my browser and catches mistakes before anyone else sees them. The tone detection feature has saved me from sending passive-aggressive emails more times than I'd like to admit." },
      { reviewer: reviewers[1], verdict: "ship", take: "In the age of ChatGPT, Grammarly's value is in-context editing, not generation. It fixes your writing in place — emails, docs, code comments. Different tool, different job." },
      { reviewer: reviewers[0], verdict: "skip", take: "For developers, the code comment corrections are annoying and the VS Code extension adds latency. I disabled it for coding but keep it for emails and docs." },
    ],
  },
  {
    slug: "jasper",
    name: "Jasper",
    tagline: "AI marketing platform for brand-consistent content at scale",
    url: "https://jasper.ai",
    category: "Writing",
    date: "2026-03-05",
    summary: "Jasper is an AI content platform for marketing teams. Features include brand voice training, campaign generation, content repurposing, and team workflows. Integrates with Google Docs, Webflow, and marketing tools.",
    pricing: "$49/mo Creator / $69/mo Pro / Custom Business",
    sentiment: [
      { platform: "Reddit", positive: 58, negative: 28, neutral: 14, sampleSize: 680, topMention: "Used to be the leader but ChatGPT can do most of what Jasper does for $20/mo" },
      { platform: "X/Twitter", positive: 62, negative: 24, neutral: 14, sampleSize: 1100, topMention: "The brand voice feature is the differentiator — ChatGPT can't match your brand's tone" },
    ],
    reviews: [
      { reviewer: reviewers[2], verdict: "skip", take: "At $49/mo minimum, it's hard to justify when Claude and ChatGPT exist. The brand voice feature is nice but not $29/mo-nicer than what free tools offer." },
      { reviewer: reviewers[1], verdict: "skip", take: "Jasper was first-mover in AI writing. That advantage is gone. The enterprise features (brand voice, team workflows) are decent but the pricing assumes no alternatives exist. They do." },
      { reviewer: reviewers[3], verdict: "skip", take: "Jasper is the cautionary tale of building a wrapper product. When the underlying models improve, the wrapper loses its moat. They need to become a platform, not a prompt layer." },
    ],
  },
  {
    slug: "opus-clip",
    name: "Opus Clip",
    tagline: "AI clips long videos into viral shorts automatically",
    url: "https://opus.pro",
    category: "Video & Podcasts",
    date: "2026-03-04",
    summary: "Opus Clip analyzes long-form videos and automatically clips the most engaging moments into vertical Shorts. Features a Virality Score that predicts which clips will perform best, auto-captions, and multi-platform publishing.",
    pricing: "Free tier / $19/mo Starter / $49/mo Pro",
    sentiment: [
      { platform: "Reddit", positive: 74, negative: 16, neutral: 10, sampleSize: 780, topMention: "The Virality Score actually works — my highest-scoring clips consistently get the most views" },
      { platform: "YouTube", positive: 80, negative: 12, neutral: 8, sampleSize: 420, topMention: "Cut my Shorts workflow from 2 hours to 10 minutes per batch" },
    ],
    reviews: [
      { reviewer: reviewers[2], verdict: "ship", take: "This is exactly what I need for the AI Tips In Clips pipeline. Upload a long video, get 10 viral-ready Shorts with captions. The Virality Score helps me pick winners." },
      { reviewer: reviewers[1], verdict: "ship", take: "The AI clip detection is better than I expected — it actually finds the interesting moments, not just random segments. Auto-captions save another hour per video." },
      { reviewer: reviewers[0], verdict: "ship", take: "The API is clean and the batch processing works well for automation. We integrated it into our content pipeline with n8n and it runs fully hands-off now." },
    ],
  },
  {
    slug: "canva",
    name: "Canva",
    tagline: "Visual design platform with AI-powered everything",
    url: "https://canva.com",
    category: "Design & Creative",
    date: "2026-03-03",
    summary: "Canva makes design accessible to everyone with drag-and-drop templates, now supercharged with AI. Magic Studio generates images, removes backgrounds, resizes for every platform, and creates presentations from prompts. 190M+ monthly active users.",
    pricing: "Free tier / $15/mo Pro / $30/mo Teams",
    sentiment: [
      { platform: "Reddit", positive: 76, negative: 14, neutral: 10, sampleSize: 3600, topMention: "The AI features turned Canva from a template tool into a genuine design platform" },
      { platform: "X/Twitter", positive: 78, negative: 12, neutral: 10, sampleSize: 4200, topMention: "Magic Studio is shockingly good for social media graphics — professional results in seconds" },
    ],
    reviews: [
      { reviewer: reviewers[2], verdict: "ship", take: "For non-designers who need professional graphics daily — social posts, thumbnails, presentations — Canva with AI is unbeatable. I create a week's worth of content in an hour." },
      { reviewer: reviewers[1], verdict: "ship", take: "It's not Figma and it's not trying to be. For the 95% of visual tasks that don't need pixel-perfect precision, Canva is faster and good enough. The AI features amplify that." },
      { reviewer: reviewers[0], verdict: "skip", take: "From a developer perspective, Canva's export quality and code generation are poor. If you need to implement designs in code, start in Figma or v0 instead." },
    ],
  },
  {
    slug: "gamma",
    name: "Gamma",
    tagline: "AI-powered presentations — no more blank slides",
    url: "https://gamma.app",
    category: "Productivity",
    date: "2026-03-02",
    summary: "Gamma generates beautiful presentations, documents, and websites from prompts. Features include one-click redesign, brand templates, embedded media, and analytics. Positioned as the AI-native alternative to PowerPoint and Google Slides.",
    pricing: "Free tier / $10/mo Plus / $20/mo Pro",
    sentiment: [
      { platform: "Reddit", positive: 78, negative: 14, neutral: 8, sampleSize: 540, topMention: "Made a client deck in 5 minutes that would have taken me 3 hours in Google Slides" },
      { platform: "Product Hunt", positive: 84, negative: 8, neutral: 8, sampleSize: 620, topMention: "The best AI presentation tool available — the designs actually look professional" },
    ],
    reviews: [
      { reviewer: reviewers[2], verdict: "ship", take: "Death to PowerPoint. Gamma generates presentations that look like a designer made them. The one-click redesign feature is clutch when clients want 'something different.'" },
      { reviewer: reviewers[1], verdict: "ship", take: "For internal decks and investor updates, Gamma saves hours. The output quality is genuinely good. For keynotes at major events, you'll still want custom design work." },
      { reviewer: reviewers[0], verdict: "ship", take: "The embed system is powerful — live charts, Figma embeds, code blocks. It's more like an interactive document than a slide deck. The API for programmatic generation is useful for reports." },
    ],
  },
  {
    slug: "superhuman",
    name: "Superhuman",
    tagline: "The fastest email experience with AI triage and drafting",
    url: "https://superhuman.com",
    category: "Productivity",
    date: "2026-03-01",
    summary: "Superhuman is a premium email client built for speed. AI features include instant replies, email triage, follow-up reminders, and tone adjustment. Known for its keyboard-first design and split-second load times.",
    pricing: "$30/mo Growth / $45/mo Enterprise",
    sentiment: [
      { platform: "Reddit", positive: 72, negative: 18, neutral: 10, sampleSize: 960, topMention: "Expensive but it genuinely makes email 2x faster — the AI instant replies are addictive" },
      { platform: "X/Twitter", positive: 78, negative: 14, neutral: 8, sampleSize: 1400, topMention: "Superhuman + AI made me actually enjoy email for the first time" },
    ],
    reviews: [
      { reviewer: reviewers[2], verdict: "ship", take: "At $30/mo it's a luxury, but email is where I spend 2+ hours daily. Superhuman cuts that to 45 minutes. The AI triage alone — auto-sorting important vs noise — is worth it." },
      { reviewer: reviewers[1], verdict: "skip", take: "$30/mo for an email client is hard to justify when Gmail is free and has AI features too. The speed is nice but not $360/year nice. A productivity tax for the sake of aesthetics." },
      { reviewer: reviewers[0], verdict: "skip", take: "Great product but the closed ecosystem is a problem. No Linux support, limited API, no plugins. If you're in the Apple ecosystem it's fine. Otherwise, look elsewhere." },
    ],
  },
];

export const newsArticles: NewsArticle[] = [
  {
    slug: "gemini-3-deep-think-goes-live",
    title: "Gemini 3 Deep Think goes live for Ultra subscribers with early API access",
    source: "Google",
    sourceUrl: "https://blog.google/technology/google-deepmind/gemini-3-deep-think/",
    tag: "Launch",
    date: "2026-03-28",
    time: "1d ago",
    summary:
      "Google's most capable reasoning model is now available to Gemini Ultra subscribers, with API access rolling out to researchers and enterprises. Positioned for hard technical problems — science, engineering, and multi-step analysis — not casual chat.",
    body: `Google just made its biggest play in the reasoning model race. Gemini 3 Deep Think isn't another chatbot upgrade — it's a dedicated reasoning engine built for problems that require sustained, multi-step thinking.

The model is live today in the Gemini app for Ultra subscribers ($20/mo), with API access opening to researchers, engineers, and enterprise customers over the coming weeks.

What makes Deep Think different from standard Gemini? It uses extended "thinking time" — similar to OpenAI's o-series approach — where the model reasons through complex problems before responding. Google claims significant improvements on math, coding, and scientific benchmarks.

The positioning is deliberate: this isn't for writing emails or summarizing articles. Google is targeting the hardest problems — drug discovery, chip design, theorem proving, and complex engineering calculations.

For developers, the API pricing hasn't been announced yet, but early access is available through Google AI Studio. The model supports the same function calling and multimodal inputs as other Gemini models.`,
    takes: [
      {
        reviewer: reviewers[0],
        take: "Finally, a reasoning model with multimodal support. Being able to feed it diagrams, code screenshots, and technical documents while it reasons through problems is a genuine unlock. The API can't come fast enough.",
      },
      {
        reviewer: reviewers[1],
        take: "Google keeps shipping models that benchmark well but feel different in practice. I'll reserve judgment until I've actually used it on real engineering problems. The o-series set a high bar.",
      },
      {
        reviewer: reviewers[3],
        take: "This is the beginning of specialized AI models for specific cognitive tasks. We're moving from 'one model does everything' to a toolkit of reasoning specialists. The implications for scientific research alone are enormous.",
      },
    ],
  },
  {
    slug: "claude-desktop-control",
    title: "Claude now controls your desktop — points, clicks, and scrolls to complete tasks",
    source: "Anthropic",
    sourceUrl: "https://www.anthropic.com",
    tag: "Product",
    date: "2026-03-27",
    time: "2d ago",
    summary:
      "Anthropic's Claude can now take over your mouse and keyboard to complete tasks on your desktop. When no API or integration exists, it navigates your screen directly — opening files, clicking buttons, and filling forms.",
    body: `Anthropic just crossed a line that most AI companies have been dancing around: Claude can now physically control your computer.

The feature, rolling out to Claude desktop app users, lets Claude point, click, scroll, and type on your screen when there's no direct integration available. Need to fill out a form in an app that doesn't have an API? Claude will navigate it for you.

Key details:
- Asks permission before every action sequence
- You can watch everything it does in real-time
- Can be assigned tasks from your phone to handle on desktop
- Works with any application — not just browsers

The permission model is critical here. Claude doesn't just start clicking around — it proposes an action plan, you approve it, and then it executes while you watch. You can interrupt at any time.

This is essentially Anthropic's answer to "computer use" that they've been developing since 2024, but now productized and polished for everyday use.

The implications for workflows are massive. Instead of building integrations for every app, Claude becomes a universal adapter that can operate any software through the same interface you use.`,
    takes: [
      {
        reviewer: reviewers[2],
        take: "I've been waiting for this. I spend hours doing repetitive tasks across apps that don't talk to each other. If Claude can handle the copy-paste-click workflow between tools, it saves me 2+ hours daily.",
      },
      {
        reviewer: reviewers[1],
        take: "Impressive tech, but I'm concerned about reliability. One misclick on the wrong button and you've got a problem. The permission model is good, but fatigue will set in — people will start auto-approving everything.",
      },
      {
        reviewer: reviewers[3],
        take: "This is the bridge between AI agents and the real world of software. Most business software will never have AI integrations. Desktop control makes every existing app AI-accessible overnight. Game-changing infrastructure play.",
      },
    ],
  },
  {
    slug: "shopify-agentic-storefronts",
    title: "Shopify merchants can now sell directly inside ChatGPT, Gemini, and Copilot",
    source: "Shopify",
    sourceUrl: "https://www.shopify.com",
    tag: "Integration",
    date: "2026-03-26",
    time: "3d ago",
    summary:
      "Shopify launches Agentic Storefronts — merchants can sell products directly inside ChatGPT, Google's AI Mode, Microsoft Copilot, and the Gemini app. Pricing, checkout, and inventory all sync from Shopify admin.",
    body: `Shopify just made every AI assistant a sales channel.

"Agentic Storefronts" is Shopify's new feature that lets merchants sell products directly inside AI chatbots — ChatGPT, Google's AI Mode, Microsoft Copilot, and the Gemini app. No separate integration needed. If you're on Shopify, your products can now appear when someone asks an AI assistant "where can I buy..."

How it works:
- Shopify syncs product catalog, pricing, and inventory to AI platforms
- When users ask AI assistants about products, your listings can surface
- Checkout happens inline — users never leave the AI interface
- Orders sync back to your Shopify admin like any other sale

This is fundamentally different from SEO or paid ads. You're not optimizing for search rankings — you're optimizing for AI recommendations. The products that surface depend on how well your catalog data matches the user's natural language query.

For the 250M+ businesses already on Shopify's ecosystem, this is free distribution through a channel that didn't exist six months ago.`,
    takes: [
      {
        reviewer: reviewers[0],
        take: "Smart infrastructure play by Shopify. They're positioning themselves as the commerce layer for AI — the same way Stripe became the payments layer for the internet. Developers building AI shopping experiences will default to Shopify.",
      },
      {
        reviewer: reviewers[2],
        take: "This changes content creation for e-commerce. Instead of optimizing product photos and descriptions for Google, you're now writing for AI comprehension. Product descriptions need to be conversational, not keyword-stuffed.",
      },
      {
        reviewer: reviewers[3],
        take: "We're watching the birth of AI-native commerce. Within 2 years, 'AI-influenced purchases' will be a standard attribution category alongside organic search and paid social. Shopify just got first-mover advantage.",
      },
    ],
  },
  {
    slug: "mistral-voxtral-tts",
    title: "Mistral drops Voxtral TTS — open-weight text-to-speech enters the race",
    source: "Mistral AI",
    sourceUrl: "https://mistral.ai",
    tag: "Launch",
    date: "2026-03-26",
    time: "3d ago",
    summary:
      "Mistral AI releases Voxtral TTS, an open-weight text-to-speech model. Their first major move into audio generation, directly challenging ElevenLabs and OpenAI's TTS offerings with an open-source alternative.",
    body: `Mistral just opened a new front in the AI model wars: voice.

Voxtral TTS is Mistral's first text-to-speech model, and it's open-weight — meaning anyone can download, modify, and deploy it without paying per-token fees. This directly challenges the two incumbents: ElevenLabs (closed, API-based) and OpenAI's TTS (closed, API-based).

Early benchmarks show Voxtral competing with ElevenLabs on naturalness while supporting 17 languages out of the box. The model handles emotional nuance, breathing patterns, and pacing in a way that's noticeably better than previous open-source TTS options.

Why this matters:
- Self-hosting means zero per-character costs at scale
- Open weights enable fine-tuning for custom voices
- No vendor lock-in or usage restrictions
- Privacy-sensitive applications can run entirely on-premise

The catch? Running it locally requires significant GPU resources. But for companies already running inference infrastructure, adding TTS to the stack is now essentially free.

Mistral continues their strategy of releasing competitive open-weight models that pressure closed providers on pricing. If Voxtral reaches ElevenLabs quality with fine-tuning, the TTS market's pricing dynamics shift dramatically.`,
    takes: [
      {
        reviewer: reviewers[0],
        take: "Open-weight TTS changes the economics completely. I was paying $50/mo for ElevenLabs API. If I can self-host this on a $20/mo GPU instance and get 80% of the quality, that's a no-brainer for most use cases.",
      },
      {
        reviewer: reviewers[1],
        take: "It's good but it's not ElevenLabs good. The gap is maybe 15-20% on naturalness. For podcasts and polished content, you'll still want ElevenLabs. For app notifications, IVR, and internal tools? Voxtral is more than enough.",
      },
      {
        reviewer: reviewers[3],
        take: "Mistral is systematically commoditizing every modality. Text, code, vision, and now voice — all open-weight. They're betting that the value moves to the application layer, not the model layer. This accelerates that shift.",
      },
    ],
  },
  {
    slug: "gemini-flash-lite",
    title: "Gemini 3.1 Flash-Lite: 2.5x faster at $0.25/M tokens",
    source: "Google",
    sourceUrl: "https://ai.google.dev",
    tag: "Model",
    date: "2026-03-25",
    time: "4d ago",
    summary:
      "Google introduces Gemini 3.1 Flash-Lite — an efficiency-focused model delivering 2.5x faster responses and 45% faster output generation at just $0.25 per million input tokens.",
    body: `Google just made the "fast and cheap" tier of AI models even more aggressive.

Gemini 3.1 Flash-Lite is a new efficiency variant designed for high-volume, latency-sensitive applications. At $0.25 per million input tokens, it's one of the cheapest frontier-adjacent models available — and it's fast.

The numbers:
- 2.5x faster response times vs. Flash standard
- 45% faster output generation (tokens per second)
- $0.25/M input tokens, $1.00/M output tokens
- Supports text, image, and video inputs
- 1M token context window

This is Google's play for the "embedded AI" market — the millions of apps that need AI responses in under 200ms. Think autocomplete, real-time suggestions, in-app assistants, and IoT devices.

For developers currently using GPT-4o-mini or Claude Haiku for fast, cheap inference, Flash-Lite is now a serious contender. The multimodal support at this price point is particularly compelling — you can process images and video at costs that make batch processing practical.`,
    takes: [
      {
        reviewer: reviewers[0],
        take: "At $0.25/M tokens with multimodal support, this is my new default for any feature that needs fast, cheap AI. Autocomplete, classification, summarization — Flash-Lite handles all of it at a price point where I don't even need to think about costs.",
      },
      {
        reviewer: reviewers[1],
        take: "Fast and cheap, but how smart? The benchmarks look decent for simple tasks, but I've been burned by 'lite' models that fall apart on anything requiring nuance. Test it on YOUR use case before committing.",
      },
      {
        reviewer: reviewers[3],
        take: "This is how AI becomes invisible infrastructure. At these speeds and prices, every text field, every search bar, every notification can be AI-enhanced. We're approaching the point where NOT using AI in your product is a competitive disadvantage.",
      },
    ],
  },
  {
    slug: "meta-small-business-ai",
    title: "Meta launches Small Business AI program for 250M+ businesses on its platforms",
    source: "Meta",
    sourceUrl: "https://about.meta.com",
    tag: "Platform",
    date: "2026-03-24",
    time: "5d ago",
    summary:
      "Meta announces Small Business — a new AI program targeting 250M+ small businesses on Facebook, Instagram, and WhatsApp. AI tools that give small operators the same advantages as their larger competitors.",
    body: `Meta just made its clearest bet yet: AI for the 250 million small businesses already on its platforms.

The "Small Business" program gives small operators access to AI tools that were previously only available to enterprises with dedicated marketing teams. We're talking automated ad creation, AI customer service, inventory optimization, and personalized marketing — all built into the tools they already use.

Key features:
- AI-generated ad creative from product photos
- Automated customer responses on Messenger and WhatsApp
- Smart inventory alerts and reorder suggestions
- Personalized email and social campaigns
- Business insights and competitor analysis

The genius of this play is distribution. Meta doesn't need to convince small businesses to adopt new software — they're already on Facebook, Instagram, and WhatsApp. The AI features just appear in the tools they already use daily.

For the broader AI ecosystem, this is significant. When 250M+ businesses start using AI daily (even simple AI), it normalizes the technology and creates demand for more sophisticated solutions. The businesses that outgrow Meta's built-in tools become customers for the startups building vertical AI solutions.`,
    takes: [
      {
        reviewer: reviewers[2],
        take: "As someone who helps small businesses with their online presence, this is huge. Most of my clients can't afford marketing tools. If Meta's AI can generate decent ad creative from a phone photo, it democratizes quality marketing.",
      },
      {
        reviewer: reviewers[1],
        take: "Free AI tools from Meta means your data trains their models. Small businesses rarely read terms of service. The value exchange here is lopsided — Meta gets training data from 250M businesses, businesses get basic automation.",
      },
      {
        reviewer: reviewers[3],
        take: "This is the 'AI for everyone' moment. Not the splashy launches from OpenAI or Google, but the quiet integration into tools that hundreds of millions of people use daily. Five years from now, we'll point to moves like this as when AI truly went mainstream.",
      },
    ],
  },
];
