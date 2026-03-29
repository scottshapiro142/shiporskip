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
}

export const reviewers: Reviewer[] = [
  {
    id: "builder",
    name: "The Builder",
    role: "Developer Perspective",
    avatar: "B",
    style: "Evaluates from a developer's perspective. Can I ship with this?",
  },
  {
    id: "skeptic",
    name: "The Skeptic",
    role: "Reality Check",
    avatar: "S",
    style: "Cuts through the hype. Does this actually work?",
  },
  {
    id: "creator",
    name: "The Creator",
    role: "Content & Design",
    avatar: "C",
    style: "Evaluates from a creator's angle. Will this save me time?",
  },
  {
    id: "futurist",
    name: "The Futurist",
    role: "Big Picture",
    avatar: "F",
    style: "Where does this fit in the AI landscape?",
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
    category: "No-Code / Low-Code",
    date: "2026-03-28",
    summary:
      "Bolt.new by StackBlitz lets you describe an app in natural language and generates a full working prototype — frontend, backend, database — all in a browser-based dev environment.",
    pricing: "Free tier / $20/mo Pro",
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
];
